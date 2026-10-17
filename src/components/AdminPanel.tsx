import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Lock,
  LogOut,
  Upload,
  Download,
  RotateCcw,
  Check,
  Search,
  Eye,
  Cpu,
  PackageCheck,
  Tag,
  DollarSign,
  AlertCircle,
  AlertTriangle,
  FolderTree,
  Boxes,
  Star,
  PackageX,
  Layers,
  ArrowUpDown,
  SlidersHorizontal,
  Info,
  Sparkles,
} from 'lucide-react';
import { Product, CategoryItem } from '../types';
import { formatCurrency } from '../utils/quotation';
import { normalizeSearchText, slugifyId } from '../utils/sanitize';
import { compressImageFile } from '../utils/imageCompressor';
import { ConfirmationModal, ConfirmationVariant } from './ConfirmationModal';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  categories: CategoryItem[];
  onSaveProduct: (product: Product) => Promise<void> | void;
  onDeleteProduct: (productId: string) => Promise<void> | void;
  onSaveCategory: (category: CategoryItem) => Promise<void> | void;
  onDeleteCategory: (categoryId: string) => Promise<void> | void;
  onResetCatalog: () => Promise<void> | void;
  initialEditingProductId?: string | null;
  onClearInitialEditingProduct?: () => void;
  cloudSyncError?: string | null;
}

interface FeedbackState {
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  products,
  categories,
  onSaveProduct,
  onDeleteProduct,
  onSaveCategory,
  onDeleteCategory,
  onResetCatalog,
  initialEditingProductId,
  onClearInitialEditingProduct,
  cloudSyncError,
}) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('blikem_admin_auth') === 'true';
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Tab State: 'products' | 'categories'
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');

  // Products Management State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [selectedStockFilter, setSelectedStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock' | 'low_stock'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [imageMeta, setImageMeta] = useState<{ sizeKb?: number; resolution?: string } | null>(null);
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Confirmation Modal State (replaces window.confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    variant: ConfirmationVariant;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'danger',
    onConfirm: () => {},
  });

  // Form Field Validation Errors
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    sku?: string;
    priceRetail?: string;
    priceWholesale?: string;
    stockQuantity?: string;
    general?: string;
  }>({});

  // Categories Management State
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryNameInput, setCategoryNameInput] = useState('');
  const [categoryDescInput, setCategoryDescInput] = useState('');
  const [categoryError, setCategoryError] = useState<string | null>(null);

  // Inline quick category creator inside product form
  const [isInlineCategoryOpen, setIsInlineCategoryOpen] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');
  const [inlineCatError, setInlineCatError] = useState<string | null>(null);

  // Product Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    sku: '',
    brand: 'Blikem Pro',
    category: categories[0]?.id || 'switches',
    categoryLabel: categories[0]?.name || 'Llaves y Tomas',
    description: '',
    priceRetail: 0,
    priceWholesale: 0,
    minWholesaleQty: 5,
    inStock: true,
    stockQuantity: 50,
    isFeatured: false,
    image: '',
    specs: [
      { label: 'Tensión', value: '220V CA' },
      { label: 'Norma', value: 'IRAM' },
    ],
  });

  // Handle external trigger to edit a specific product (e.g. from catalog)
  useEffect(() => {
    if (initialEditingProductId && products.length > 0) {
      const prod = products.find((p) => p.id === initialEditingProductId);
      if (prod) {
        handleOpenEditForm(prod);
        setActiveTab('products');
        if (onClearInitialEditingProduct) {
          onClearInitialEditingProduct();
        }
      }
    }
  }, [initialEditingProductId, products]);

  if (!isOpen) return null;

  const showFeedback = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'success') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim().toLowerCase();
    if (
      (cleanEmail === 'admin@blikem.com' || cleanEmail === 'admin') &&
      loginPassword === 'admin123'
    ) {
      setIsAuthenticated(true);
      sessionStorage.setItem('blikem_admin_auth', 'true');
      setLoginError(null);
    } else {
      setLoginError('Credenciales incorrectas. Verifique usuario o contraseña.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('blikem_admin_auth');
    setIsProductFormOpen(false);
    setIsCategoryModalOpen(false);
    setEditingProduct(null);
  };

  // Product Handlers
  const handleOpenCreateForm = () => {
    setEditingProduct(null);
    setImagePreview('');
    setImageMeta(null);
    setFormErrors({});
    const defaultCat = categories[0] || { id: 'general', name: 'General' };
    setFormData({
      id: slugifyId('blk-prod', `nuevo-${Date.now()}`),
      name: '',
      sku: 'BLK-' + Math.floor(1000 + Math.random() * 9000),
      brand: 'Blikem Pro',
      category: defaultCat.id,
      categoryLabel: defaultCat.name,
      description: '',
      priceRetail: 5000,
      priceWholesale: 4000,
      minWholesaleQty: 10,
      inStock: true,
      stockQuantity: 50,
      isFeatured: false,
      image: '',
      fallbackGradient: 'from-amber-500/10 to-orange-500/10',
      specs: [
        { label: 'Tensión', value: '230V CA' },
        { label: 'Certificación', value: 'IRAM' },
      ],
    });
    setIsProductFormOpen(true);
  };

  const handleOpenEditForm = (prod: Product) => {
    setEditingProduct(prod);
    setImagePreview(prod.image || '');
    setImageMeta(null);
    setFormErrors({});
    const currentStock = typeof prod.stockQuantity === 'number' ? prod.stockQuantity : (prod.inStock ? 20 : 0);
    setFormData({
      ...prod,
      stockQuantity: currentStock,
      inStock: prod.inStock ?? (currentStock > 0),
      specs: prod.specs ? [...prod.specs] : [{ label: 'Norma', value: 'IRAM' }],
    });
    setIsProductFormOpen(true);
  };

  const handleDuplicateProduct = (prod: Product) => {
    const duplicated: Product = {
      ...prod,
      id: slugifyId('blk-prod', `${prod.sku}-copia-${Date.now().toString().slice(-4)}`),
      sku: prod.sku + '-COPY',
      name: prod.name + ' (Copia)',
      stockQuantity: typeof prod.stockQuantity === 'number' ? prod.stockQuantity : 10,
      inStock: true,
    };
    onSaveProduct(duplicated);
    showFeedback(`Producto duplicado como "${duplicated.name}".`);
  };

  const handleToggleStock = (prod: Product) => {
    const currentStock = typeof prod.stockQuantity === 'number' ? prod.stockQuantity : (prod.inStock ? 10 : 0);
    const newInStock = !prod.inStock;
    const newStockQuantity = newInStock && currentStock === 0 ? 10 : currentStock;

    const updated: Product = {
      ...prod,
      inStock: newInStock,
      stockQuantity: newStockQuantity,
    };
    onSaveProduct(updated);
    showFeedback(
      `Stock de "${prod.name}": marcado como ${newInStock ? `Disponible (${newStockQuantity} un.)` : 'Agotado'}.`
    );
  };

  const handleQuickAdjustStock = (prod: Product, delta: number) => {
    const currentStock = typeof prod.stockQuantity === 'number' ? prod.stockQuantity : (prod.inStock ? 10 : 0);
    const updatedStock = Math.max(0, currentStock + delta);
    const updated: Product = {
      ...prod,
      stockQuantity: updatedStock,
      inStock: updatedStock > 0,
    };
    onSaveProduct(updated);
    showFeedback(`Stock de "${prod.sku}" actualizado a ${updatedStock} unidades (${updated.inStock ? 'Disponible' : 'Agotado'}).`);
  };

  const handleToggleFeatured = (prod: Product) => {
    const updated = { ...prod, isFeatured: !prod.isFeatured };
    onSaveProduct(updated);
    showFeedback(`Producto ${updated.isFeatured ? 'destacado' : 'retirado de destacados'}.`);
  };

  // Safe client-side image compression handler
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showFeedback('Por favor seleccione un archivo de imagen válido (JPG, PNG, WebP).', 'error');
      return;
    }

    try {
      setIsCompressingImage(true);
      const compressed = await compressImageFile(file, 800, 800, 0.82);
      setImagePreview(compressed.base64);
      setImageMeta({
        sizeKb: compressed.sizeKb,
        resolution: `${compressed.width}x${compressed.height} px`,
      });
      setFormData((prev) => ({ ...prev, image: compressed.base64 }));
      showFeedback(`Imagen optimizada exitosamente (${compressed.sizeKb} KB).`, 'success');
    } catch (err) {
      console.error('Image compression error:', err);
      showFeedback('No se pudo procesar la imagen seleccionada.', 'error');
    } finally {
      setIsCompressingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Live warnings inside the form
  const wholesalePriceExceedsRetail =
    Number(formData.priceWholesale || 0) > Number(formData.priceRetail || 0);

  const duplicateSkuWarning = (() => {
    const currentSku = formData.sku?.trim().toUpperCase();
    if (!currentSku) return null;
    const match = products.find(
      (p) => p.sku.toUpperCase() === currentSku && p.id !== (editingProduct?.id || formData.id)
    );
    return match ? match.name : null;
  })();

  const stockZeroAvailableMismatch =
    formData.inStock && Number(formData.stockQuantity || 0) === 0;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: typeof formErrors = {};

    const trimmedName = formData.name?.trim() || '';
    const trimmedSku = formData.sku?.trim().toUpperCase() || '';

    if (!trimmedName) {
      errors.name = 'El nombre del producto es obligatorio.';
    } else if (trimmedName.length > 200) {
      errors.name = 'El nombre no puede exceder 200 caracteres.';
    }

    if (!trimmedSku) {
      errors.sku = 'El código SKU o modelo es obligatorio.';
    } else if (trimmedSku.length > 50) {
      errors.sku = 'El SKU no puede superar 50 caracteres.';
    }

    const priceRetail = Number(formData.priceRetail);
    if (isNaN(priceRetail) || priceRetail < 0) {
      errors.priceRetail = 'El precio minorista debe ser mayor o igual a 0.';
    }

    const priceWholesale = Number(formData.priceWholesale);
    if (isNaN(priceWholesale) || priceWholesale < 0) {
      errors.priceWholesale = 'El precio mayorista debe ser mayor o igual a 0.';
    }

    const stockQty = Number(formData.stockQuantity);
    if (isNaN(stockQty) || stockQty < 0) {
      errors.stockQuantity = 'El stock debe ser un número entero mayor o igual a 0.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showFeedback('Revise los campos señalados antes de guardar.', 'warning');
      return;
    }

    setFormErrors({});

    const matchedCat = categories.find((c) => c.id === formData.category);
    const categoryLabel = matchedCat ? matchedCat.name : formData.categoryLabel || 'General';

    const safeStock = Math.max(0, parseInt(String(formData.stockQuantity), 10) || 0);
    const isInStock = formData.inStock !== undefined ? Boolean(formData.inStock) : safeStock > 0;

    const productId = editingProduct
      ? editingProduct.id
      : formData.id || slugifyId('blk-prod', `${trimmedSku}-${Date.now().toString().slice(-4)}`);

    const finalizedProduct: Product = {
      id: productId,
      name: trimmedName,
      category: formData.category || (categories[0]?.id || 'switches'),
      categoryLabel: categoryLabel,
      sku: trimmedSku,
      brand: formData.brand?.trim() || 'Blikem Pro',
      description: formData.description?.trim() || '',
      specs: formData.specs && formData.specs.length > 0 ? formData.specs : [{ label: 'Norma', value: 'IRAM' }],
      priceRetail: priceRetail,
      priceWholesale: priceWholesale,
      minWholesaleQty: Math.max(1, Number(formData.minWholesaleQty) || 1),
      image: formData.image || imagePreview || '',
      fallbackGradient: formData.fallbackGradient || 'from-slate-500/10 to-zinc-500/10',
      inStock: isInStock,
      stockQuantity: safeStock,
      isFeatured: Boolean(formData.isFeatured),
    };

    onSaveProduct(finalizedProduct);
    setIsProductFormOpen(false);
    showFeedback(
      editingProduct
        ? `Producto "${finalizedProduct.name}" actualizado correctamente (Stock: ${finalizedProduct.stockQuantity} un., ${finalizedProduct.inStock ? 'Disponible' : 'Agotado'}).`
        : `Nuevo producto "${finalizedProduct.name}" incorporado al catálogo.`
    );
  };

  const handleAddSpecRow = () => {
    setFormData((prev) => ({
      ...prev,
      specs: [...(prev.specs || []), { label: '', value: '' }],
    }));
  };

  const handleUpdateSpecRow = (index: number, field: 'label' | 'value', text: string) => {
    setFormData((prev) => {
      const updated = [...(prev.specs || [])];
      updated[index] = { ...updated[index], [field]: text };
      return { ...prev, specs: updated };
    });
  };

  const handleRemoveSpecRow = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      specs: (prev.specs || []).filter((_, i) => i !== index),
    }));
  };

  // Category Handlers
  const handleOpenCreateCategory = () => {
    setEditingCategory(null);
    setCategoryNameInput('');
    setCategoryDescInput('');
    setCategoryError(null);
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCategoryNameInput(cat.name);
    setCategoryDescInput(cat.description || '');
    setCategoryError(null);
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = categoryNameInput.trim();
    if (!cleanName) {
      setCategoryError('El nombre de la categoría es obligatorio.');
      return;
    }

    const catId = editingCategory
      ? editingCategory.id
      : slugifyId('cat', cleanName);

    const newCategory: CategoryItem = {
      id: catId,
      name: cleanName,
      description: categoryDescInput.trim(),
      order: editingCategory ? editingCategory.order : categories.length + 1,
    };

    onSaveCategory(newCategory);
    setIsCategoryModalOpen(false);
    showFeedback(editingCategory ? 'Categoría actualizada.' : 'Nueva categoría creada con éxito.');
  };

  const handleCreateInlineCategory = () => {
    const clean = inlineCatName.trim();
    if (!clean) {
      setInlineCatError('Escriba un nombre para la categoría.');
      return;
    }
    const catId = slugifyId('cat', clean);
    const newCat: CategoryItem = {
      id: catId,
      name: clean,
      order: categories.length + 1,
    };
    onSaveCategory(newCat);
    setFormData((prev) => ({
      ...prev,
      category: catId,
      categoryLabel: newCat.name,
    }));
    setInlineCatName('');
    setInlineCatError(null);
    setIsInlineCategoryOpen(false);
    showFeedback(`Categoría "${newCat.name}" creada y seleccionada.`);
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `blikem-catalogo-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showFeedback('Catálogo exportado exitosamente en formato JSON.');
  };

  // Filter products list based on category, search with normalized text, and stock status
  const normalizedQuery = normalizeSearchText(searchQuery);
  const filteredList = products.filter((p) => {
    const matchesCat = selectedCat === 'all' || p.category === selectedCat;

    const matchesQuery =
      !normalizedQuery ||
      normalizeSearchText(p.name).includes(normalizedQuery) ||
      normalizeSearchText(p.sku).includes(normalizedQuery) ||
      normalizeSearchText(p.brand || '').includes(normalizedQuery) ||
      normalizeSearchText(p.categoryLabel || '').includes(normalizedQuery);

    const stock = typeof p.stockQuantity === 'number' ? p.stockQuantity : (p.inStock ? 1 : 0);
    let matchesStock = true;
    if (selectedStockFilter === 'in_stock') {
      matchesStock = p.inStock && stock > 0;
    } else if (selectedStockFilter === 'out_of_stock') {
      matchesStock = !p.inStock || stock === 0;
    } else if (selectedStockFilter === 'low_stock') {
      matchesStock = stock > 0 && stock <= 10;
    }

    return matchesCat && matchesQuery && matchesStock;
  });

  const totalInStock = products.filter((p) => p.inStock && (p.stockQuantity ?? 1) > 0).length;
  const totalOutOfStock = products.filter((p) => !p.inStock || (p.stockQuantity ?? 0) === 0).length;
  const totalLowStock = products.filter((p) => (p.stockQuantity ?? 0) > 0 && (p.stockQuantity ?? 0) <= 10).length;

  return (
    <>
      <div
        className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
      >
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden relative">
          
          {/* Header Bar */}
          <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 rounded-lg bg-amber-400 text-slate-950">
                <Lock className="w-4 h-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="admin-title" className="text-base font-bold">
                    Panel de Administración · Blikem
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 bg-emerald-950/80 rounded-full border border-emerald-700/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Base de Datos en Vivo (Firestore)</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Gestión integral de catálogo, stock, listas de precios minorista/mayorista y categorías.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                  title="Cerrar sesión de administrador"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Cerrar Sesión</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar panel de administración"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Feedback & Alert Banners */}
          {feedback && (
            <div
              className={`px-6 py-2.5 border-b flex items-center justify-between gap-2 text-xs font-semibold animate-in fade-in ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : feedback.type === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : feedback.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedback.type === 'success' && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                {feedback.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />}
                {feedback.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                {feedback.type === 'info' && <Info className="w-4 h-4 text-blue-600 shrink-0" />}
                <span>{feedback.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Cloud Sync Warning Banner */}
          {cloudSyncError && (
            <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-xs text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Aviso de sincronización:</strong> {cloudSyncError}
              </span>
            </div>
          )}

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {!isAuthenticated ? (
              /* Login Form */
              <div className="max-w-md mx-auto py-8">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-amber-400/20 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Ingreso de Administrador</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Acceda para cargar stock, editar productos existentes (disponibles o agotados), crear categorías y ajustar precios.
                  </p>
                </div>

                {loginError && (
                  <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Usuario / Correo Electrónico
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="admin@blikem.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-slate-700">
                    <span className="font-bold text-amber-900 block mb-0.5">Credenciales de acceso:</span>
                    <span>Usuario: <strong className="font-mono">admin@blikem.com</strong></span><br />
                    <span>Contraseña: <strong className="font-mono">admin123</strong></span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Iniciar Sesión
                  </button>
                </form>
              </div>
            ) : (
              /* Dashboard View */
              <div className="space-y-6">
                
                {/* Navigation Tabs (Products vs Categories) */}
                <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      activeTab === 'products'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Boxes className="w-4 h-4" />
                    <span>Gestión de Productos y Stock ({products.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('categories')}
                    className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      activeTab === 'categories'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <FolderTree className="w-4 h-4" />
                    <span>Gestión de Categorías ({categories.length})</span>
                  </button>
                </div>

                {activeTab === 'products' ? (
                  /* PRODUCTS TAB */
                  <div className="space-y-5">
                    {/* Summary Metrics & Actions Toolbar */}
                    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                        <div className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs shadow-2xs">
                          <span className="text-slate-500">Total: </span>
                          <strong className="text-slate-900 font-mono-numbers">{products.length} ítems</strong>
                        </div>

                        <div className="px-3 py-1.5 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-800">
                          <span className="text-emerald-600">Disponibles: </span>
                          <strong className="font-mono-numbers font-bold">{totalInStock}</strong>
                        </div>

                        <div className="px-3 py-1.5 bg-rose-50 rounded-lg border border-rose-200 text-xs text-rose-800">
                          <span className="text-rose-600">Agotados / 0 un: </span>
                          <strong className="font-mono-numbers font-bold">{totalOutOfStock}</strong>
                        </div>

                        {totalLowStock > 0 && (
                          <div className="px-3 py-1.5 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800">
                            <span className="text-amber-600">Bajo Stock (≤ 10 un): </span>
                            <strong className="font-mono-numbers font-bold">{totalLowStock}</strong>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={handleOpenCreateForm}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-xs transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Cargar Nuevo Producto</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleExportJSON}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                          title="Exportar archivo de catálogo en formato JSON"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Exportar JSON</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setConfirmModal({
                              isOpen: true,
                              title: '¿Restablecer catálogo a valores de fábrica?',
                              message:
                                'Esta acción sobreescribirá todos los productos y categorías actuales con el catálogo original precargado de Blikem en Firestore.',
                              confirmLabel: 'Restablecer Catálogo',
                              variant: 'warning',
                              onConfirm: () => {
                                onResetCatalog();
                                setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                showFeedback('Catálogo restablecido al estado original.', 'info');
                              },
                            });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Restablecer catálogo por defecto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Restablecer</span>
                        </button>
                      </div>
                    </div>

                    {/* Informative Guidance Banner on Editing Available/Out-of-Stock */}
                    <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start sm:items-center gap-2.5 text-xs text-blue-900">
                      <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
                      <span>
                        <strong>Edición integral:</strong> Puede modificar cualquier producto en cualquier momento pulsando <strong>"Editar"</strong>, esté <strong>Disponible</strong> o <strong>Agotado</strong>. El sistema valida automáticamente márgenes de precio, unicidad de SKU y optimiza fotos para que no superen los límites de almacenamiento.
                      </span>
                    </div>

                    {/* Filters in Admin: Category, Search & Stock Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Buscar por nombre, SKU, marca (ignora tildes)..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 whitespace-nowrap">Categoría:</span>
                        <select
                          value={selectedCat}
                          onChange={(e) => setSelectedCat(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="all">Todas las Categorías</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 whitespace-nowrap">Stock:</span>
                        <select
                          value={selectedStockFilter}
                          onChange={(e) => setSelectedStockFilter(e.target.value as any)}
                          className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="all">Todos los Estados ({products.length})</option>
                          <option value="in_stock">Solo Disponibles ({totalInStock})</option>
                          <option value="out_of_stock">Solo Agotados / Sin Stock ({totalOutOfStock})</option>
                          <option value="low_stock">Bajo Stock ≤ 10 un. ({totalLowStock})</option>
                        </select>
                      </div>
                    </div>

                    {/* Products Table with Direct Edit and Actions */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs bg-white">
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                            <tr>
                              <th className="py-3 px-3">Foto</th>
                              <th className="py-3 px-3">Modelo / SKU</th>
                              <th className="py-3 px-3">Nombre del Producto</th>
                              <th className="py-3 px-3">Categoría</th>
                              <th className="py-3 px-3 text-right">P. Minorista</th>
                              <th className="py-3 px-3 text-right">P. Mayorista</th>
                              <th className="py-3 px-3 text-center min-w-[170px]">Stock e Inventario</th>
                              <th className="py-3 px-2 text-center">Destacado</th>
                              <th className="py-3 px-4 text-right">Acciones</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredList.length === 0 ? (
                              <tr>
                                <td colSpan={9} className="py-8 text-center text-slate-500">
                                  No se encontraron productos con los filtros seleccionados.
                                </td>
                              </tr>
                            ) : (
                              filteredList.map((item) => {
                                const stockCount = typeof item.stockQuantity === 'number' ? item.stockQuantity : (item.inStock ? 10 : 0);
                                const isAvailable = item.inStock && stockCount > 0;

                                return (
                                  <tr
                                    key={item.id}
                                    className={`hover:bg-slate-50/80 transition-colors ${
                                      !isAvailable ? 'bg-rose-50/20' : ''
                                    }`}
                                  >
                                    {/* Photo */}
                                    <td className="py-2.5 px-3">
                                      <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center">
                                        {item.image ? (
                                          <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-contain mix-blend-multiply"
                                          />
                                        ) : (
                                          <Cpu className="w-5 h-5 text-slate-400" />
                                        )}
                                      </div>
                                    </td>

                                    {/* SKU */}
                                    <td className="py-2.5 px-3 font-mono font-bold text-amber-700 whitespace-nowrap">
                                      {item.sku}
                                    </td>

                                    {/* Name */}
                                    <td className="py-2.5 px-3 font-semibold text-slate-900 max-w-xs truncate" title={item.name}>
                                      <div>{item.name}</div>
                                      <div className="text-[10px] text-slate-400 font-normal">{item.brand}</div>
                                    </td>

                                    {/* Category */}
                                    <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">
                                        {item.categoryLabel}
                                      </span>
                                    </td>

                                    {/* Prices */}
                                    <td className="py-2.5 px-3 text-right font-mono-numbers font-bold text-slate-900 whitespace-nowrap">
                                      {formatCurrency(item.priceRetail)}
                                    </td>
                                    <td className="py-2.5 px-3 text-right font-mono-numbers font-medium text-emerald-700 whitespace-nowrap">
                                      {formatCurrency(item.priceWholesale)}
                                    </td>

                                    {/* Stock & Quick Modifier Controls */}
                                    <td className="py-2.5 px-3 text-center">
                                      <div className="inline-flex flex-col items-center gap-1.5">
                                        {/* Status Badge (Clickable to toggle) */}
                                        <button
                                          type="button"
                                          onClick={() => handleToggleStock(item)}
                                          title="Hacer clic para cambiar entre Disponible y Agotado"
                                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-bold rounded-full cursor-pointer transition-colors border ${
                                            isAvailable
                                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                              : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                                          }`}
                                        >
                                          <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                          <span>{isAvailable ? 'Disponible' : 'Agotado'}</span>
                                          <span className="font-mono-numbers">({stockCount} un.)</span>
                                        </button>

                                        {/* Quick Stock Buttons */}
                                        <div className="flex items-center gap-1 text-[10px]">
                                          <button
                                            type="button"
                                            onClick={() => handleQuickAdjustStock(item, -10)}
                                            disabled={stockCount === 0}
                                            title="Restar 10 unidades de stock"
                                            className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded text-slate-700 font-mono font-bold cursor-pointer"
                                          >
                                            -10
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleQuickAdjustStock(item, -1)}
                                            disabled={stockCount === 0}
                                            title="Restar 1 unidad"
                                            className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed rounded text-slate-700 font-mono font-bold cursor-pointer"
                                          >
                                            -1
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleQuickAdjustStock(item, 1)}
                                            title="Sumar 1 unidad"
                                            className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-mono font-bold cursor-pointer"
                                          >
                                            +1
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleQuickAdjustStock(item, 10)}
                                            title="Sumar 10 unidades de stock"
                                            className="px-1.5 py-0.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded font-mono font-bold cursor-pointer"
                                          >
                                            +10
                                          </button>
                                        </div>
                                      </div>
                                    </td>

                                    {/* Featured */}
                                    <td className="py-2.5 px-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleFeatured(item)}
                                        aria-label={item.isFeatured ? 'Quitar de destacados' : 'Marcar como destacado'}
                                        className={`p-1.5 rounded transition-colors cursor-pointer ${
                                          item.isFeatured ? 'text-amber-500 hover:text-amber-600' : 'text-slate-300 hover:text-slate-500'
                                        }`}
                                      >
                                        <Star className={`w-4 h-4 ${item.isFeatured ? 'fill-amber-400' : ''}`} />
                                      </button>
                                    </td>

                                    {/* Actions: Always visible and functional for BOTH available and out-of-stock items */}
                                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                      <div className="flex items-center justify-end gap-1.5">
                                        {/* Main Edit Button */}
                                        <button
                                          type="button"
                                          onClick={() => handleOpenEditForm(item)}
                                          aria-label={`Editar ${item.name}`}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors cursor-pointer"
                                          title={`Editar producto ${item.sku} (Disponible u Agotado)`}
                                        >
                                          <Pencil className="w-3.5 h-3.5" />
                                          <span>Editar</span>
                                        </button>

                                        {/* Duplicate Button */}
                                        <button
                                          type="button"
                                          onClick={() => handleDuplicateProduct(item)}
                                          aria-label={`Duplicar ${item.name}`}
                                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                          title="Duplicar para crear variante"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                        </button>

                                        {/* Delete Button (Opens Confirmation Modal) */}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setConfirmModal({
                                              isOpen: true,
                                              title: `¿Eliminar "${item.name}"?`,
                                              message: `Esta acción quitará permanentemente el producto con SKU ${item.sku} de la base de datos de Blikem.`,
                                              confirmLabel: 'Eliminar Producto',
                                              variant: 'danger',
                                              onConfirm: () => {
                                                onDeleteProduct(item.id);
                                                setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                                showFeedback(`Producto "${item.name}" eliminado correctamente.`);
                                              },
                                            });
                                          }}
                                          aria-label={`Eliminar ${item.name}`}
                                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                          title="Eliminar producto"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* CATEGORIES TAB */
                  <div className="space-y-6">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Categorías del Catálogo de Productos
                        </h3>
                        <p className="text-xs text-slate-500">
                          Organice las líneas de materiales. Cada nueva categoría se refleja de inmediato en los filtros de la tienda.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleOpenCreateCategory}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-xs transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Nueva Categoría</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {categories.map((cat) => {
                        const count = products.filter((p) => p.category === cat.id).length;
                        return (
                          <div
                            key={cat.id}
                            className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-3 hover:border-slate-300 transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900">{cat.name}</h4>
                                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                                  {count} productos
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 line-clamp-2">
                                {cat.description || 'Sin descripción adicional.'}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleOpenEditCategory(cat)}
                                aria-label={`Editar categoría ${cat.name}`}
                                className="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                                title="Editar categoría"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (count > 0) {
                                    setConfirmModal({
                                      isOpen: true,
                                      title: `No se puede eliminar la categoría "${cat.name}"`,
                                      message: `Existen ${count} productos asociados a esta categoría. Debe reasignarlos o eliminarlos antes de suprimirla.`,
                                      confirmLabel: 'Entendido',
                                      variant: 'info',
                                      onConfirm: () => {
                                        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                      },
                                    });
                                    return;
                                  }

                                  setConfirmModal({
                                    isOpen: true,
                                    title: `¿Eliminar la categoría "${cat.name}"?`,
                                    message: 'Esta categoría será eliminada de la base de datos y de los filtros de la tienda.',
                                    confirmLabel: 'Eliminar Categoría',
                                    variant: 'danger',
                                    onConfirm: () => {
                                      onDeleteCategory(cat.id);
                                      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                                      showFeedback(`Categoría "${cat.name}" eliminada.`);
                                    },
                                  });
                                }}
                                aria-label={`Eliminar categoría ${cat.name}`}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Eliminar categoría"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>

        </div>

        {/* Product Edit / Create Modal Form */}
        {isProductFormOpen && (
          <div
            className="fixed inset-0 z-60 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6 sm:p-8 relative">
              <button
                type="button"
                onClick={() => setIsProductFormOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Title and Edit Status Indicator */}
              <div className="mb-6">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="text-xl font-bold text-slate-900">
                    {editingProduct ? 'Editar Producto Cargado' : 'Cargar Nuevo Producto al Catálogo'}
                  </h3>
                  {editingProduct && (
                    <span
                      className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                        editingProduct.inStock && (editingProduct.stockQuantity ?? 1) > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      Estado actual: {editingProduct.inStock && (editingProduct.stockQuantity ?? 1) > 0 ? 'Disponible' : 'Agotado'} ({editingProduct.stockQuantity ?? 0} un.)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {editingProduct
                    ? `Modifique cualquier propiedad del producto existente (descripción, fotos, precios o cantidad en stock), esté disponible o agotado.`
                    : 'Complete los datos técnicos, stock disponible, imagen y precios minorista y mayorista.'}
                </p>
              </div>

              {/* LIVE COMMERCIAL WARNING BANNERS */}
              <div className="space-y-2 mb-4">
                {wholesalePriceExceedsRetail && (
                  <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">Alerta de Margen Comercial:</strong>
                      El precio mayorista ({formatCurrency(Number(formData.priceWholesale))}) es superior al minorista ({formatCurrency(Number(formData.priceRetail))}). Asegúrese de que los importes no estén invertidos antes de guardar.
                    </div>
                  </div>
                )}

                {duplicateSkuWarning && (
                  <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-2.5 text-xs text-rose-900">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">Aviso de SKU Duplicado:</strong>
                      El código SKU <span className="font-mono font-bold">{formData.sku}</span> ya está asignado al producto "{duplicateSkuWarning}". Para evitar errores de inventario, utilice un código único.
                    </div>
                  </div>
                )}

                {stockZeroAvailableMismatch && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block">Aviso de Inventario:</strong>
                      El stock físico está indicado en 0 unidades pero el estado está fijado como "Disponible". Si el producto no tiene stock para entrega inmediata, se sugiere marcarlo como "Agotado".
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-5">
                
                {/* Product Image Section */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-800">
                      Fotografía del Producto
                    </label>
                    {imageMeta && (
                      <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        ✓ {imageMeta.sizeKb} KB ({imageMeta.resolution})
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* Image Preview Box */}
                    <div className="w-24 h-24 rounded-lg bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs relative">
                      {isCompressingImage ? (
                        <div className="flex flex-col items-center justify-center gap-1 text-slate-500">
                          <span className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                          <span className="text-[9px] font-semibold">Optimizando...</span>
                        </div>
                      ) : imagePreview || formData.image ? (
                        <img
                          src={imagePreview || formData.image}
                          alt="Vista previa"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Cpu className="w-8 h-8 text-slate-300" />
                      )}
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isCompressingImage}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{isCompressingImage ? 'Procesando...' : 'Subir Imagen desde mi Dispositivo'}</span>
                        </button>

                        {(imagePreview || formData.image) && (
                          <button
                            type="button"
                            onClick={() => {
                              setImagePreview('');
                              setImageMeta(null);
                              setFormData((prev) => ({ ...prev, image: '' }));
                            }}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            Quitar Imagen
                          </button>
                        )}
                      </div>

                      <div>
                        <input
                          type="text"
                          placeholder="O pegue una URL directa de imagen (/src/assets/... o https://...)"
                          value={formData.image || ''}
                          onChange={(e) => {
                            setFormData({ ...formData, image: e.target.value });
                            setImagePreview(e.target.value);
                          }}
                          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                          Las imágenes subidas se optimizan automáticamente al instante para garantizar velocidad de carga y cumplir con Firestore.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Name & SKU / Model */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nombre del Producto *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Interruptor Termomagnético Bipolar 2x20A"
                      value={formData.name || ''}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      className={`w-full px-3 py-2 text-xs bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white ${
                        formErrors.name ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                      }`}
                    />
                    {formErrors.name && (
                      <span className="text-[11px] text-rose-600 mt-1 block">{formErrors.name}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Modelo / Código SKU *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. BLK-DIN-220C"
                      value={formData.sku || ''}
                      onChange={(e) => {
                        setFormData({ ...formData, sku: e.target.value.toUpperCase() });
                        if (formErrors.sku) setFormErrors((prev) => ({ ...prev, sku: undefined }));
                      }}
                      className={`w-full px-3 py-2 text-xs font-mono bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white ${
                        formErrors.sku ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                      }`}
                    />
                    {formErrors.sku && (
                      <span className="text-[11px] text-rose-600 mt-1 block">{formErrors.sku}</span>
                    )}
                  </div>
                </div>

                {/* Brand & Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Marca / Línea
                    </label>
                    <input
                      type="text"
                      placeholder="Blikem Pro / Blikem Safety"
                      value={formData.brand || ''}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Categoría
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsInlineCategoryOpen(!isInlineCategoryOpen);
                          setInlineCatError(null);
                        }}
                        className="text-[11px] font-bold text-amber-700 hover:underline cursor-pointer"
                      >
                        {isInlineCategoryOpen ? 'Cerrar' : '+ Crear nueva categoría'}
                      </button>
                    </div>

                    {isInlineCategoryOpen ? (
                      <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg mb-2 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Nombre de la nueva categoría..."
                            value={inlineCatName}
                            onChange={(e) => {
                              setInlineCatName(e.target.value);
                              if (inlineCatError) setInlineCatError(null);
                            }}
                            className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded"
                          />
                          <button
                            type="button"
                            onClick={handleCreateInlineCategory}
                            className="px-2.5 py-1 text-xs font-bold text-slate-950 bg-amber-400 rounded hover:bg-amber-500 cursor-pointer"
                          >
                            Crear
                          </button>
                        </div>
                        {inlineCatError && (
                          <span className="text-[10px] text-rose-600 block">{inlineCatError}</span>
                        )}
                      </div>
                    ) : (
                      <select
                        value={formData.category}
                        onChange={(e) => {
                          const selectedId = e.target.value;
                          const matched = categories.find((c) => c.id === selectedId);
                          setFormData({
                            ...formData,
                            category: selectedId,
                            categoryLabel: matched ? matched.name : selectedId,
                          });
                        }}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Descripción Comercial
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Detalles sobre aplicación, tipo de riel o bastidor, materiales..."
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                {/* DEDICATED STOCK & INVENTORY MANAGEMENT SECTION */}
                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PackageCheck className="w-4 h-4 text-emerald-700" />
                      <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                        Gestión de Stock e Inventario
                      </h4>
                    </div>
                    <span className="text-[11px] text-emerald-700 font-medium">
                      {formData.inStock && (Number(formData.stockQuantity) || 0) > 0
                        ? '✓ Producto Disponible para Venta'
                        : '⚠️ Producto en estado Agotado'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start pt-1">
                    {/* Stock Quantity Input */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Cantidad en Stock (Unidades Físicas) *
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          required
                          value={formData.stockQuantity ?? 0}
                          onChange={(e) => {
                            const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                            setFormData({
                              ...formData,
                              stockQuantity: val,
                              inStock: val > 0 ? (formData.inStock ?? true) : false,
                            });
                            if (formErrors.stockQuantity) {
                              setFormErrors((prev) => ({ ...prev, stockQuantity: undefined }));
                            }
                          }}
                          className={`w-full px-3 py-2 text-sm font-bold font-mono-numbers bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                            formErrors.stockQuantity ? 'border-rose-400' : 'border-slate-300'
                          }`}
                          placeholder="Ej. 100"
                        />
                      </div>
                      {formErrors.stockQuantity && (
                        <span className="text-[11px] text-rose-600 mt-1 block">{formErrors.stockQuantity}</span>
                      )}

                      {/* Stock Presets */}
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span className="text-[10px] text-slate-500 font-medium">Ajuste rápido:</span>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              stockQuantity: (prev.stockQuantity || 0) + 10,
                              inStock: true,
                            }))
                          }
                          className="px-2 py-0.5 text-[10px] bg-white border border-slate-200 hover:bg-slate-100 rounded text-slate-700 font-mono font-bold cursor-pointer"
                        >
                          +10 un.
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              stockQuantity: (prev.stockQuantity || 0) + 50,
                              inStock: true,
                            }))
                          }
                          className="px-2 py-0.5 text-[10px] bg-white border border-slate-200 hover:bg-slate-100 rounded text-slate-700 font-mono font-bold cursor-pointer"
                        >
                          +50 un.
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              stockQuantity: (prev.stockQuantity || 0) + 100,
                              inStock: true,
                            }))
                          }
                          className="px-2 py-0.5 text-[10px] bg-white border border-slate-200 hover:bg-slate-100 rounded text-slate-700 font-mono font-bold cursor-pointer"
                        >
                          +100 un.
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              stockQuantity: 0,
                              inStock: false,
                            }))
                          }
                          className="px-2 py-0.5 text-[10px] bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded text-rose-700 font-bold cursor-pointer"
                        >
                          Marcar 0 (Agotado)
                        </button>
                      </div>
                    </div>

                    {/* Stock Availability Toggle Switch */}
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Estado de Disponibilidad
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const currentQty = formData.stockQuantity || 0;
                            setFormData({
                              ...formData,
                              inStock: true,
                              stockQuantity: currentQty === 0 ? 10 : currentQty,
                            });
                          }}
                          className={`p-2.5 rounded-lg border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${
                            formData.inStock
                              ? 'bg-emerald-100/80 border-emerald-500 text-emerald-950 font-bold shadow-xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Disponible</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-normal">Habilitado para pedidos</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              inStock: false,
                            });
                          }}
                          className={`p-2.5 rounded-lg border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${
                            !formData.inStock
                              ? 'bg-rose-100/80 border-rose-500 text-rose-950 font-bold shadow-xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            <span>Agotado</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-normal">Sin stock inmediato</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prices Section */}
                <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200/60 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Precio Minorista ($ ARS) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      required
                      value={formData.priceRetail ?? 0}
                      onChange={(e) => {
                        setFormData({ ...formData, priceRetail: Number(e.target.value) });
                        if (formErrors.priceRetail) {
                          setFormErrors((prev) => ({ ...prev, priceRetail: undefined }));
                        }
                      }}
                      className={`w-full px-3 py-1.5 text-xs font-bold font-mono-numbers bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        formErrors.priceRetail ? 'border-rose-400' : 'border-slate-300'
                      }`}
                    />
                    {formErrors.priceRetail && (
                      <span className="text-[11px] text-rose-600 mt-1 block">{formErrors.priceRetail}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                      Precio Mayorista ($ ARS) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      required
                      value={formData.priceWholesale ?? 0}
                      onChange={(e) => {
                        setFormData({ ...formData, priceWholesale: Number(e.target.value) });
                        if (formErrors.priceWholesale) {
                          setFormErrors((prev) => ({ ...prev, priceWholesale: undefined }));
                        }
                      }}
                      className={`w-full px-3 py-1.5 text-xs font-bold font-mono-numbers bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        formErrors.priceWholesale ? 'border-rose-400' : 'border-slate-300'
                      }`}
                    />
                    {formErrors.priceWholesale && (
                      <span className="text-[11px] text-rose-600 mt-1 block">{formErrors.priceWholesale}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Mínimo Mayorista (Unidades)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.minWholesaleQty ?? 5}
                      onChange={(e) => setFormData({ ...formData, minWholesaleQty: Number(e.target.value) })}
                      className="w-full px-3 py-1.5 text-xs font-mono-numbers bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                {/* Specs Table */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Especificaciones Técnicas</span>
                    <button
                      type="button"
                      onClick={handleAddSpecRow}
                      className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Agregar fila</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(formData.specs || []).map((spec, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Propiedad (ej. Tensión)"
                          value={spec.label}
                          onChange={(e) => handleUpdateSpecRow(i, 'label', e.target.value)}
                          className="w-1/3 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Valor (ej. 220V CA / 16A)"
                          value={spec.value}
                          onChange={(e) => handleUpdateSpecRow(i, 'value', e.target.value)}
                          className="flex-1 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSpecRow(i)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          title="Eliminar fila técnica"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Featured Flag */}
                <div className="flex items-center gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.isFeatured)}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="rounded text-amber-500 focus:ring-amber-500"
                    />
                    <span>Destacar este producto en la página principal y catálogo</span>
                  </label>
                </div>

                {/* Submit Button */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsProductFormOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg shadow-sm cursor-pointer"
                  >
                    {editingProduct ? 'Guardar Cambios del Producto' : 'Incorporar al Catálogo'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* Category Edit / Create Modal Form */}
        {isCategoryModalOpen && (
          <div
            className="fixed inset-0 z-60 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 relative">
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-bold text-slate-900 mb-1">
                {editingCategory ? 'Editar Categoría' : 'Crear Nueva Categoría'}
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Aparecerá en el catálogo y filtros de búsqueda para organizar los materiales.
              </p>

              {categoryError && (
                <div className="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{categoryError}</span>
                </div>
              )}

              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre de la Categoría *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Herramientas e Instrumental"
                    value={categoryNameInput}
                    onChange={(e) => {
                      setCategoryNameInput(e.target.value);
                      if (categoryError) setCategoryError(null);
                    }}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Descripción Corta (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ej. Pinzas amperométricas, multímetros, pelacables y destornilladores dieléctricos 1000V..."
                    value={categoryDescInput}
                    onChange={(e) => setCategoryDescInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-lg cursor-pointer"
                  >
                    {editingCategory ? 'Guardar Cambios' : 'Crear Categoría'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        variant={confirmModal.variant}
      />
    </>
  );
};
