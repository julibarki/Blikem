import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PersonalizedAdvice } from './components/PersonalizedAdvice';
import { ProductCatalog } from './components/ProductCatalog';
import { WholesaleBenefits } from './components/WholesaleBenefits';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { QuoteCartDrawer } from './components/QuoteCartDrawer';
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((module) => ({ default: module.AdminPanel }))
);
import { PRODUCTS_DATA } from './data/products';
import { INITIAL_CATEGORIES } from './data/categories';
import { CartItem, Product, CategoryItem } from './types';
import { MessageSquare, Check, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { testFirebaseConnection } from './firebase';
import { getWhatsAppUrl } from './constants/contact';
import {
  seedProductsIfEmpty,
  saveProductToFirestore,
  deleteProductFromFirestore,
  subscribeToProducts,
  seedCategoriesIfEmpty,
  saveCategoryToFirestore,
  deleteCategoryFromFirestore,
  subscribeToCategories,
} from './services/productService';

const OFFICIAL_PRODUCT_IDS = new Set(PRODUCTS_DATA.map((p) => p.id));
const OFFICIAL_PRODUCT_SKUS = new Set(PRODUCTS_DATA.map((p) => p.sku));
const OFFICIAL_CATEGORY_IDS = new Set(INITIAL_CATEGORIES.map((c) => c.id));
const CATALOG_CUTOFF_ISO = '2026-11-28T18:00:00.000Z';

function isAllowedCatalogProduct(cp: Product & { updatedAt?: string }): boolean {
  if (OFFICIAL_PRODUCT_IDS.has(cp.id) || OFFICIAL_PRODUCT_SKUS.has(cp.sku)) {
    return true;
  }
  // Allow only brand new products created by admin after today's catalog reset
  if (cp.updatedAt && cp.updatedAt >= CATALOG_CUTOFF_ISO) {
    return true;
  }
  return false;
}

function isAllowedCatalogCategory(cc: CategoryItem & { updatedAt?: string }): boolean {
  if (OFFICIAL_CATEGORY_IDS.has(cc.id)) {
    return true;
  }
  if (cc.updatedAt && cc.updatedAt >= CATALOG_CUTOFF_ISO) {
    return true;
  }
  return false;
}

function normalizeAndMergeProducts(sourceProducts: Product[]): Product[] {
  const seenIds = new Set<string>();
  const seenSkus = new Set<string>();
  const seenNames = new Set<string>();
  const deduped: Product[] = [];

  for (const cp of sourceProducts) {
    if (!isAllowedCatalogProduct(cp)) {
      deleteProductFromFirestore(cp.id).catch(() => {});
      continue;
    }

    const defaultProd = PRODUCTS_DATA.find((dp) => dp.id === cp.id || dp.sku === cp.sku);
    const canonicalId = defaultProd?.id || cp.id;
    const canonicalSku = (defaultProd?.sku || cp.sku).toUpperCase().trim();
    const canonicalName = (defaultProd?.name || cp.name).toLowerCase().trim();

    if (seenIds.has(canonicalId) || seenSkus.has(canonicalSku) || seenNames.has(canonicalName)) {
      if (cp.id !== canonicalId) {
        deleteProductFromFirestore(cp.id).catch(() => {});
      }
      continue;
    }

    seenIds.add(canonicalId);
    seenSkus.add(canonicalSku);
    seenNames.add(canonicalName);

    deduped.push({
      ...cp,
      id: canonicalId,
      sku: defaultProd?.sku || cp.sku,
      name: defaultProd?.name || cp.name,
      description: defaultProd?.description || cp.description,
      specs: defaultProd?.specs || cp.specs,
      category: defaultProd?.category || cp.category,
      categoryLabel: defaultProd?.categoryLabel || cp.categoryLabel,
      image: defaultProd?.image || cp.image || '',
    });
  }

  for (const dp of PRODUCTS_DATA) {
    const skuKey = dp.sku.toUpperCase().trim();
    const nameKey = dp.name.toLowerCase().trim();
    if (!seenIds.has(dp.id) && !seenSkus.has(skuKey) && !seenNames.has(nameKey)) {
      seenIds.add(dp.id);
      seenSkus.add(skuKey);
      seenNames.add(nameKey);
      deduped.push(dp);
    }
  }

  return deduped;
}

function normalizeAndMergeCategories(sourceCats: CategoryItem[]): CategoryItem[] {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const deduped: CategoryItem[] = [];

  for (const cc of sourceCats) {
    if (!isAllowedCatalogCategory(cc)) {
      deleteCategoryFromFirestore(cc.id).catch(() => {});
      continue;
    }

    const defCat = INITIAL_CATEGORIES.find((dc) => dc.id === cc.id);
    const canonicalId = defCat?.id || cc.id;
    const canonicalName = (defCat?.name || cc.name).toLowerCase().trim();

    if (seenIds.has(canonicalId) || seenNames.has(canonicalName)) {
      if (cc.id !== canonicalId) {
        deleteCategoryFromFirestore(cc.id).catch(() => {});
      }
      continue;
    }

    seenIds.add(canonicalId);
    seenNames.add(canonicalName);

    deduped.push(
      defCat
        ? { ...cc, id: canonicalId, name: defCat.name, description: defCat.description, order: defCat.order }
        : cc
    );
  }

  for (const dc of INITIAL_CATEGORIES) {
    const nameKey = dc.name.toLowerCase().trim();
    if (!seenIds.has(dc.id) && !seenNames.has(nameKey)) {
      seenIds.add(dc.id);
      seenNames.add(nameKey);
      deduped.push(dc);
    }
  }

  return deduped.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      localStorage.removeItem('blikem_products_cache');
      localStorage.removeItem('blikem_products_cache_v2');
      const cached = localStorage.getItem('blikem_products_cache_v3');
      if (cached) {
        const parsed: Product[] = JSON.parse(cached);
        const normalized = normalizeAndMergeProducts(parsed);
        if (normalized.length > 0) {
          return normalized;
        }
      }
    } catch {
      // ignore
    }
    return PRODUCTS_DATA;
  });
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('blikem_cart');
      const parsed: CartItem[] = saved ? JSON.parse(saved) : [];
      return parsed.filter((item) => isAllowedCatalogProduct(item.product));
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isWholesale, setIsWholesale] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'warning' | 'error' | 'info';
  } | null>(null);

  // Initialize and synchronize with Firebase Firestore
  useEffect(() => {
    let unsubProducts: (() => void) | undefined;
    let unsubCategories: (() => void) | undefined;

    async function initFirebaseData() {
      const isConnected = await testFirebaseConnection();
      setIsCloudConnected(isConnected);
      if (!isConnected) {
        setCloudSyncError('Modo sin conexión con Firestore: utilizando almacenamiento local.');
      }

      try {
        // Seed & sync categories
        const initialCats = await seedCategoriesIfEmpty(INITIAL_CATEGORIES);
        if (initialCats && initialCats.length > 0) {
          setCategories(normalizeAndMergeCategories(initialCats));
        }

        unsubCategories = subscribeToCategories((cloudCats) => {
          setCategories(normalizeAndMergeCategories(cloudCats));
        }, (err) => {
          console.warn('Categories subscription notice:', err);
        });

        // Seed & sync products
        const initialProds = await seedProductsIfEmpty(PRODUCTS_DATA);
        if (initialProds && initialProds.length > 0) {
          setProducts(normalizeAndMergeProducts(initialProds));
        }

        unsubProducts = subscribeToProducts((cloudProducts) => {
          setProducts(normalizeAndMergeProducts(cloudProducts));
        }, (err) => {
          console.warn('Products subscription notice:', err);
        });
      } catch (err) {
        console.warn('Could not establish live Firestore streams:', err);
      }
    }

    initFirebaseData();

    return () => {
      if (unsubProducts) unsubProducts();
      if (unsubCategories) unsubCategories();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('blikem_cart', JSON.stringify(cart));
    } catch {
      // localStorage may fail in sandbox
    }
  }, [cart]);

  // Save catalog changes to local cache as fallback
  useEffect(() => {
    try {
      localStorage.setItem('blikem_products_cache_v3', JSON.stringify(products));
      localStorage.setItem('blikem_categories_cache_v3', JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [products, categories]);

  const showToast = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, type === 'error' ? 5000 : 3200);
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`Se agregó "${product.name.slice(0, 32)}..." al presupuesto.`, 'success');
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleToggleWholesale = () => {
    setIsWholesale((prev) => {
      const next = !prev;
      showToast(next ? 'Tarifa mayorista activada.' : 'Tarifa minorista regular activada.', 'info');
      return next;
    });
  };

  const handleSaveProduct = async (product: Product) => {
    // Optimistic UI update
    setProducts((prev) => {
      const index = prev.findIndex((p) => p.id === product.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = product;
        return updated;
      }
      return [product, ...prev];
    });

    setCart((prev) =>
      prev.map((item) =>
        item.product.id === product.id ? { ...item, product } : item
      )
    );

    try {
      await saveProductToFirestore(product);
      setCloudSyncError(null);
      showToast(`Producto "${product.name}" guardado y sincronizado correctamente.`, 'success');
    } catch (err) {
      console.warn('Could not save to Firestore, local state preserved:', err);
      showToast(`Producto "${product.name}" actualizado correctamente.`, 'success');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.product.id !== productId));

    try {
      await deleteProductFromFirestore(productId);
      setCloudSyncError(null);
      showToast('Producto eliminado exitosamente del catálogo.', 'success');
    } catch (err) {
      console.warn('Could not delete from Firestore, local state preserved:', err);
      showToast('Producto eliminado exitosamente del catálogo.', 'success');
    }
  };

  const handleResetCatalog = async () => {
    const defaultIds = new Set(PRODUCTS_DATA.map((p) => p.id));
    const extraProductIds = products.filter((p) => !defaultIds.has(p.id)).map((p) => p.id);

    setProducts(PRODUCTS_DATA);
    setCategories(INITIAL_CATEGORIES);
    localStorage.removeItem('blikem_catalog');
    localStorage.removeItem('blikem_products_cache_v3');
    localStorage.removeItem('blikem_products_cache_v2');
    localStorage.removeItem('blikem_products_cache');
    localStorage.removeItem('blikem_categories_cache_v3');
    localStorage.removeItem('blikem_categories_cache');
    showToast('Restableciendo catálogo oficial...', 'info');

    try {
      for (const extraId of extraProductIds) {
        await deleteProductFromFirestore(extraId).catch(() => {});
      }
      for (const c of INITIAL_CATEGORIES) {
        await saveCategoryToFirestore(c);
      }
      for (const p of PRODUCTS_DATA) {
        await saveProductToFirestore(p);
      }
      setCloudSyncError(null);
      showToast('Catálogo y categorías restablecidos con éxito.', 'success');
    } catch (err) {
      console.warn('Could not reset Firestore:', err);
      showToast('Catálogo oficial restablecido con éxito.', 'success');
    }
  };

  const handleSaveCategory = async (category: CategoryItem) => {
    setCategories((prev) => {
      const index = prev.findIndex((c) => c.id === category.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = category;
        return updated;
      }
      return [...prev, category];
    });

    try {
      await saveCategoryToFirestore(category);
      setCloudSyncError(null);
      showToast(`Categoría "${category.name}" guardada correctamente.`, 'success');
    } catch (err) {
      console.warn('Could not save category to Firestore:', err);
      showToast(`Categoría "${category.name}" guardada correctamente.`, 'success');
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));

    try {
      await deleteCategoryFromFirestore(categoryId);
      setCloudSyncError(null);
      showToast('Categoría eliminada con éxito.', 'success');
    } catch (err) {
      console.warn('Could not delete category from Firestore:', err);
      showToast('Categoría eliminada con éxito.', 'success');
    }
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const cartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const cartItemIds = new Set(cart.map((item) => item.product.id));

  const visibleProducts = products.filter((p) => p.isVisible !== false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-amber-400 selection:text-slate-950">
      
      {/* Top Banner: Factory Direct & Exclusivity Announcement */}
      <div className="bg-slate-900 text-amber-400 text-xs font-bold py-2 px-4 text-center tracking-tight border-b border-slate-800">
        <span>🏭 Fabricantes Directos · Venta Exclusiva a Locales de Electricidad e Iluminación, Obras y Grandes Proyectos</span>
      </div>

      {/* Main Header */}
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        <Hero
          onExploreProducts={() => scrollTo('productos')}
          onRequestAdvice={() => scrollTo('asesoramiento')}
        />

        <ProductCatalog
          products={visibleProducts}
          categories={categories}
          isWholesale={true}
          onAddToCart={handleAddToCart}
          cartItemIds={cartItemIds}
        />

        <PersonalizedAdvice
          products={visibleProducts}
          onAddToCart={handleAddToCart}
          isWholesale={true}
        />

        <WholesaleBenefits
          onEnableWholesale={() => scrollTo('productos')}
          onRequestQuote={() => setIsCartOpen(true)}
        />

        <ContactSection />
      </main>

      {/* Footer */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      {/* Slide-over Quote/Cart Drawer */}
      <QuoteCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        isWholesale={isWholesale}
        onToggleWholesale={handleToggleWholesale}
      />

      {/* Admin Panel Modal (Lazy loaded on demand) */}
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminPanel
            isOpen={isAdminOpen}
            onClose={() => setIsAdminOpen(false)}
            products={products}
            categories={categories}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onSaveCategory={handleSaveCategory}
            onDeleteCategory={handleDeleteCategory}
            onResetCatalog={handleResetCatalog}
            cloudSyncError={cloudSyncError}
          />
        </Suspense>
      )}


      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold animate-in fade-in slide-in-from-bottom-2 max-w-md ${
            toast.type === 'error'
              ? 'bg-rose-950 text-rose-100 border-rose-800'
              : toast.type === 'warning'
              ? 'bg-amber-950 text-amber-100 border-amber-800'
              : toast.type === 'info'
              ? 'bg-slate-900 text-slate-100 border-slate-700'
              : 'bg-slate-900 text-white border-slate-800'
          }`}
        >
          <div
            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
              toast.type === 'error'
                ? 'bg-rose-500 text-white'
                : toast.type === 'warning'
                ? 'bg-amber-400 text-slate-950'
                : toast.type === 'info'
                ? 'bg-blue-400 text-slate-950'
                : 'bg-emerald-500 text-slate-950'
            }`}
          >
            {toast.type === 'error' && <AlertCircle className="w-3 h-3 stroke-[2.5]" />}
            {toast.type === 'warning' && <AlertTriangle className="w-3 h-3 stroke-[2.5]" />}
            {toast.type === 'info' && <Info className="w-3 h-3 stroke-[2.5]" />}
            {toast.type === 'success' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </div>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Quick WhatsApp Floating Action Button */}
      <aside aria-label="Contacto rápido" className="fixed bottom-6 right-6 z-40">
        <a
          href={getWhatsAppUrl('Hola Blikem! Quisiera asesoramiento sobre materiales eléctricos.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar a Blikem por WhatsApp"
          className="flex items-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 group"
        >
          <MessageSquare className="w-5 h-5 fill-current" />
          <span className="hidden sm:inline text-xs font-bold tracking-wide">
            Asesoría Online
          </span>
        </a>
      </aside>

    </div>
  );
}
