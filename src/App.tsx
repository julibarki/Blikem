import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PersonalizedAdvice } from './components/PersonalizedAdvice';
import { ProductCatalog } from './components/ProductCatalog';
import { WholesaleBenefits } from './components/WholesaleBenefits';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { QuoteCartDrawer } from './components/QuoteCartDrawer';
import { AdminPanel } from './components/AdminPanel';
import { PRODUCTS_DATA } from './data/products';
import { INITIAL_CATEGORIES } from './data/categories';
import { CartItem, Product, CategoryItem } from './types';
import { MessageSquare, Check, Cloud, AlertTriangle, AlertCircle, Info } from 'lucide-react';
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
  getReadableFirestoreErrorMessage,
} from './services/productService';

export default function App() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS_DATA);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('blikem_cart');
      return saved ? JSON.parse(saved) : [];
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
          setCategories(initialCats);
        }

        unsubCategories = subscribeToCategories((cloudCats) => {
          if (cloudCats.length > 0) {
            setCategories(cloudCats);
          }
        }, (err) => {
          console.warn('Categories subscription notice:', err);
          setCloudSyncError(getReadableFirestoreErrorMessage(err));
        });

        // Seed & sync products
        const initialProds = await seedProductsIfEmpty(PRODUCTS_DATA);
        if (initialProds && initialProds.length > 0) {
          const merged = initialProds.map((cp) => {
            const defaultProd = PRODUCTS_DATA.find((dp) => dp.id === cp.id);
            return {
              ...cp,
              stockQuantity: typeof cp.stockQuantity === 'number' ? cp.stockQuantity : (defaultProd?.stockQuantity ?? (cp.inStock ? 25 : 0)),
            };
          });
          setProducts(merged);
        }

        unsubProducts = subscribeToProducts((cloudProducts) => {
          if (cloudProducts.length > 0) {
            const merged = cloudProducts.map((cp) => {
              const defaultProd = PRODUCTS_DATA.find((dp) => dp.id === cp.id);
              return {
                ...cp,
                stockQuantity: typeof cp.stockQuantity === 'number' ? cp.stockQuantity : (defaultProd?.stockQuantity ?? (cp.inStock ? 25 : 0)),
              };
            });
            setProducts(merged);
          }
        }, (err) => {
          console.warn('Products subscription notice:', err);
          setCloudSyncError(getReadableFirestoreErrorMessage(err));
        });
      } catch (err) {
        console.warn('Could not establish live Firestore streams:', err);
        setCloudSyncError(getReadableFirestoreErrorMessage(err));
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
      localStorage.setItem('blikem_products_cache', JSON.stringify(products));
      localStorage.setItem('blikem_categories_cache', JSON.stringify(categories));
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

    showToast(`Guardando "${product.name.slice(0, 24)}..." en la nube...`, 'info');

    try {
      await saveProductToFirestore(product);
      setCloudSyncError(null);
      showToast(`Producto "${product.name}" guardado y sincronizado en la nube.`, 'success');
    } catch (err) {
      console.warn('Could not save to Firestore, local state preserved:', err);
      const friendlyErr = getReadableFirestoreErrorMessage(err);
      setCloudSyncError(friendlyErr);
      showToast(`Aviso al guardar en la nube: ${friendlyErr}`, 'warning');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Eliminando de la base de datos...', 'info');

    try {
      await deleteProductFromFirestore(productId);
      setCloudSyncError(null);
      showToast('Producto eliminado exitosamente de la base de datos.', 'success');
    } catch (err) {
      console.warn('Could not delete from Firestore, local state preserved:', err);
      const friendlyErr = getReadableFirestoreErrorMessage(err);
      setCloudSyncError(friendlyErr);
      showToast(`Aviso al eliminar en la nube: ${friendlyErr}`, 'warning');
    }
  };

  const handleResetCatalog = async () => {
    setProducts(PRODUCTS_DATA);
    setCategories(INITIAL_CATEGORIES);
    localStorage.removeItem('blikem_catalog');
    showToast('Restableciendo catálogo y categorías en Firestore...', 'info');

    try {
      for (const c of INITIAL_CATEGORIES) {
        await saveCategoryToFirestore(c);
      }
      for (const p of PRODUCTS_DATA) {
        await saveProductToFirestore(p);
      }
      setCloudSyncError(null);
      showToast('Catálogo y categorías restablecidos en la nube con éxito.', 'success');
    } catch (err) {
      console.warn('Could not reset Firestore:', err);
      const friendlyErr = getReadableFirestoreErrorMessage(err);
      setCloudSyncError(friendlyErr);
      showToast(`Aviso de restablecimiento: ${friendlyErr}`, 'warning');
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

    showToast(`Guardando categoría "${category.name}" en la nube...`, 'info');

    try {
      await saveCategoryToFirestore(category);
      setCloudSyncError(null);
      showToast(`Categoría "${category.name}" guardada en Firestore.`, 'success');
    } catch (err) {
      console.warn('Could not save category to Firestore:', err);
      const friendlyErr = getReadableFirestoreErrorMessage(err);
      setCloudSyncError(friendlyErr);
      showToast(`Aviso de categoría: ${friendlyErr}`, 'warning');
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    showToast('Eliminando categoría en la nube...', 'info');

    try {
      await deleteCategoryFromFirestore(categoryId);
      setCloudSyncError(null);
      showToast('Categoría eliminada con éxito de la base de datos.', 'success');
    } catch (err) {
      console.warn('Could not delete category from Firestore:', err);
      const friendlyErr = getReadableFirestoreErrorMessage(err);
      setCloudSyncError(friendlyErr);
      showToast(`Aviso al eliminar categoría: ${friendlyErr}`, 'warning');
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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-amber-400 selection:text-slate-950">
      
      {/* Top Banner for Wholesale announcement */}
      <div className="bg-amber-400 text-slate-950 text-xs font-bold py-1.5 px-4 text-center tracking-tight border-b border-amber-500">
        <span className="inline-block mr-2">⚡ Atención a Empresas, Constructoras e Instaladores:</span>
        <button
          type="button"
          onClick={handleToggleWholesale}
          className="underline hover:text-slate-800 font-extrabold cursor-pointer"
        >
          {isWholesale ? 'Ver Precios Minoristas' : 'Activar Lista de Precios Mayorista'}
        </button>
      </div>

      {/* Main Header */}
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        isWholesale={isWholesale}
        onToggleWholesale={handleToggleWholesale}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        <Hero
          onExploreProducts={() => scrollTo('productos')}
          onRequestAdvice={() => scrollTo('asesoramiento')}
        />

        <ProductCatalog
          products={products}
          categories={categories}
          isWholesale={isWholesale}
          onAddToCart={handleAddToCart}
          cartItemIds={cartItemIds}
        />

        <PersonalizedAdvice />

        <WholesaleBenefits
          onEnableWholesale={() => {
            setIsWholesale(true);
            scrollTo('productos');
            showToast('Tarifa mayorista habilitada en el catálogo.');
          }}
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

      {/* Admin Panel Modal */}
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
