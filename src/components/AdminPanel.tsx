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
  FolderTree,
  Boxes,
  Star,
  PackageX,
  Layers,
  ArrowUpDown,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { Product, CategoryItem } from '../types';
import { formatCurrency } from '../utils/quotation';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  categories: CategoryItem[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onSaveCategory: (category: CategoryItem) => void;
  onDeleteCategory: (categoryId: string) => void;
  onResetCatalog: () => void;
  initialEditingProductId?: string | null;
  onClearInitialEditingProduct?: () => void;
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
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Categories Management State
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryNameInput, setCategoryNameInput] = useState('');
  const [categoryDescInput, setCategoryDescInput] = useState('');

  // Inline quick category creator inside product form
  const [isInlineCategoryOpen, setIsInlineCategoryOpen] = useState(false);
  const [inlineCatName, setInlineCatName] = useState('');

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

  const showFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (loginEmail.trim().toLowerCase() === 'admin@blikem.com' || loginEmail.trim() === 'admin') &&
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
    const defaultCat = categories[0] || { id: 'general', name: 'General' };
    setFormData({
      id: 'blk-custom-' + Date.now(),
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

  // Opens the edit form for ANY product, regardless of whether it is inStock or out of stock
  const handleOpenEditForm = (prod: Product) => {
    setEditingProduct(prod);
    setImagePreview(prod.image || '');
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
      id: 'blk-custom-' + Date.now(),
      sku: prod.sku + '-COPY',
      name: prod.name + ' (Copia)',
      stockQuantity: typeof prod.stockQuantity === 'number' ? prod.stockQuantity : 10,
      inStock: true,
    };
    onSaveProduct(duplicated);
    showFeedback(`Producto duplicado como "${duplicated.name}".`);
  };

  // Quick toggle between inStock and out of stock from the table
  const handleToggleStock = (prod: Product) => {
    const currentStock = typeof prod.stockQuantity === 'number' ? prod.stockQuantity : (prod.inStock ? 10 : 0);
    const newInStock = !prod.inStock;
    // If making it available but stock was 0, auto-assign a minimum stock of 10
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

  // Quick inline stock adjustments (+10, -10, or custom) directly from table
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

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen no debe superar los 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setFormData((prev) => ({ ...prev, image: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sku) {
      alert('Nombre y Modelo/SKU son obligatorios.');
      return;
    }

    const matchedCat = categories.find((c) => c.id === formData.category);
    const categoryLabel = matchedCat ? matchedCat.name : formData.categoryLabel || 'General';

    const stockQty = Math.max(0, Number(formData.stockQuantity) || 0);
    // Explicit inStock state or fallback to stockQty > 0
    const isInStock = formData.inStock !== undefined ? Boolean(formData.inStock) : stockQty > 0;

    const finalizedProduct: Product = {
      id: editingProduct ? editingProduct.id : formData.id || 'blk-' + Date.now(),
      name: formData.name || '',
      category: formData.category || 'switches',
      categoryLabel: categoryLabel,
      sku: formData.sku?.toUpperCase() || '',
      brand: formData.brand || 'Blikem',
      description: formData.description || '',
      specs: formData.specs && formData.specs.length > 0 ? formData.specs : [{ label: 'Norma', value: 'IRAM' }],
      priceRetail: Number(formData.priceRetail) || 0,
      priceWholesale: Number(formData.priceWholesale) || 0,
      minWholesaleQty: Number(formData.minWholesaleQty) || 1,
      image: formData.image || imagePreview || '',
      fallbackGradient: formData.fallbackGradient || 'from-slate-500/10 to-zinc-500/10',
      inStock: isInStock,
      stockQuantity: stockQty,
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
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCategoryNameInput(cat.name);
    setCategoryDescInput(cat.description || '');
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryNameInput.trim()) {
      alert('El nombre de la categoría es obligatorio.');
      return;
    }

    const catId = editingCategory
      ? editingCategory.id
      : 'cat-' + categoryNameInput.toLowerCase().trim().replace(/[^a-z0-9]/g, '-');

    const newCategory: CategoryItem = {
      id: catId,
      name: categoryNameInput.trim(),
      description: categoryDescInput.trim(),
      order: editingCategory ? editingCategory.order : categories.length + 1,
    };

    onSaveCategory(newCategory);
    setIsCategoryModalOpen(false);
    showFeedback(editingCategory ? 'Categoría actualizada.' : 'Nueva categoría creada con éxito.');
  };

  const handleCreateInlineCategory = () => {
    if (!inlineCatName.trim()) return;
    const catId = 'cat-' + inlineCatName.toLowerCase().trim().replace(/[^a-z0-9]/g, '-');
    const newCat: CategoryItem = {
      id: catId,
      name: inlineCatName.trim(),
      order: categories.length + 1,
    };
    onSaveCategory(newCat);
    setFormData((prev) => ({
      ...prev,
      category: catId,
      categoryLabel: newCat.name,
    }));
    setInlineCatName('');
    setIsInlineCategoryOpen(false);
    showFeedback(`Categoría "${newCat.name}" creada y seleccionada.`);
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'blikem-productos.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filter products list based on category, search, and stock status
  const filteredList = products.filter((p) => {
    const matchesCat = selectedCat === 'all' || p.category === selectedCat;
    const matchesQuery =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase());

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

        {/* Feedback Alert */}
        {feedbackMessage && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-800 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedbackMessage}</span>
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
                          if (confirm('¿Restablecer el catálogo completo a los valores iniciales de fábrica?')) {
                            onResetCatalog();
                            showFeedback('Catálogo restablecido al estado original.');
                          }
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
                      <strong>Edición universal:</strong> Puede editar cualquier producto en cualquier momento haciendo clic en el botón <strong>"Editar"</strong> de la fila, independientemente de si se encuentra <strong>Disponible</strong> o <strong>Agotado</strong>. También puede cargar o ajustar el stock con los botones <strong className="font-mono bg-blue-100 px-1 py-0.5 rounded">+10 / -10</strong> o desde la ficha de edición.
                    </span>
                  </div>

                  {/* Filters in Admin: Category, Search & Stock Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Filtrar por nombre o modelo SKU..."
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

                                      {/* Delete Button */}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (confirm(`¿Está seguro de eliminar el producto "${item.name}" (${item.sku}) del catálogo?`)) {
                                            onDeleteProduct(item.id);
                                            showFeedback(`Producto "${item.name}" eliminado correctamente.`);
                                          }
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
                                  alert(`No se puede eliminar la categoría "${cat.name}" porque tiene ${count} productos asignados. Reasigne o elimine los productos primero.`);
                                  return;
                                }
                                if (confirm(`¿Eliminar la categoría "${cat.name}"?`)) {
                                  onDeleteCategory(cat.id);
                                  showFeedback(`Categoría "${cat.name}" eliminada.`);
                                }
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

            <form onSubmit={handleFormSubmit} className="space-y-5">
              
              {/* Product Image Section */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <label className="block text-xs font-bold text-slate-800">
                  Fotografía del Producto
                </label>
                
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Image Preview Box */}
                  <div className="w-24 h-24 rounded-lg bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                    {imagePreview || formData.image ? (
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
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Subir Imagen desde mi Dispositivo</span>
                      </button>

                      {(imagePreview || formData.image) && (
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview('');
                            setFormData((prev) => ({ ...prev, image: '' }));
                          }}
                          className="text-xs text-rose-600 hover:underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        placeholder="O pegue una URL de imagen (/src/assets/images/... o https://...)"
                        value={formData.image || ''}
                        onChange={(e) => {
                          setFormData({ ...formData, image: e.target.value });
                          setImagePreview(e.target.value);
                        }}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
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
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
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
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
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
                      onClick={() => setIsInlineCategoryOpen(!isInlineCategoryOpen)}
                      className="text-[11px] font-bold text-amber-700 hover:underline cursor-pointer"
                    >
                      {isInlineCategoryOpen ? 'Cerrar' : '+ Crear nueva categoría'}
                    </button>
                  </div>

                  {isInlineCategoryOpen ? (
                    <div className="flex items-center gap-2 p-2 bg-amber-50/70 border border-amber-200 rounded-lg mb-2">
                      <input
                        type="text"
                        placeholder="Nombre de la nueva categoría..."
                        value={inlineCatName}
                        onChange={(e) => setInlineCatName(e.target.value)}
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
                        }}
                        className="w-full px-3 py-2 text-sm font-bold font-mono-numbers bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Ej. 100"
                      />
                    </div>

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
                    onChange={(e) => setFormData({ ...formData, priceRetail: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs font-bold font-mono-numbers bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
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
                    onChange={(e) => setFormData({ ...formData, priceWholesale: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs font-bold font-mono-numbers bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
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
                  onChange={(e) => setCategoryNameInput(e.target.value)}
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
  );
};
