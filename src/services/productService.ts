import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Product, CategoryItem } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Translates Firestore errors and error info into user-friendly Spanish explanations.
 */
export function getReadableFirestoreErrorMessage(error: unknown): string {
  if (!error) return 'Ocurrió un error inesperado al procesar los datos.';
  const rawMessage = error instanceof Error ? error.message : String(error);

  let message = rawMessage;
  try {
    const parsed = JSON.parse(rawMessage);
    if (parsed && typeof parsed === 'object' && parsed.error) {
      message = parsed.error;
    }
  } catch {
    // not JSON
  }

  const lower = message.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Permiso insuficiente para modificar la base de datos. Verifique sus credenciales.';
  }
  if (lower.includes('client is offline') || lower.includes('failed to get document') || lower.includes('network')) {
    return 'Sin conexión con la nube. Los cambios se guardaron localmente y se sincronizarán al recuperar la red.';
  }
  if (lower.includes('quota exceeded') || lower.includes('resource-exhausted')) {
    return 'Se alcanzó el límite diario de lecturas/escrituras en Firestore. Intente más tarde.';
  }
  if (lower.includes('unsupported field value: undefined')) {
    return 'Error de formato: un campo contenía un valor indefinido.';
  }
  if (lower.includes('exceeds maximum size')) {
    return 'La imagen o el producto supera el tamaño máximo permitido de 1MB por documento.';
  }

  return `Detalle técnico: ${message.slice(0, 160)}`;
}

/**
 * Removes undefined keys to prevent Firestore "unsupported field value: undefined" runtime rejections.
 */
function sanitizeDocData<T extends Record<string, any>>(data: T): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      if (Array.isArray(value)) {
        clean[key] = value.map((item) => (typeof item === 'object' && item !== null ? sanitizeDocData(item) : item));
      } else if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
        clean[key] = sanitizeDocData(value);
      } else {
        clean[key] = value;
      }
    }
  }
  return clean;
}

const PRODUCTS_COLLECTION = 'products';
const CATEGORIES_COLLECTION = 'categories';

export async function fetchProductsFromFirestore(): Promise<Product[]> {
  try {
    const snapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const items: Product[] = [];
    snapshot.forEach((d) => {
      items.push({ id: d.id, ...d.data() } as Product);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
  }
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  const path = `${PRODUCTS_COLLECTION}/${product.id}`;
  try {
    const { id, ...dataToSave } = product;
    const cleanData = sanitizeDocData({
      ...dataToSave,
      name: product.name.trim(),
      sku: product.sku.trim().toUpperCase(),
      category: product.category,
      categoryLabel: product.categoryLabel || 'General',
      brand: product.brand || 'Blikem Pro',
      description: product.description || '',
      priceRetail: Math.max(0, Number(product.priceRetail) || 0),
      priceWholesale: Math.max(0, Number(product.priceWholesale) || 0),
      minWholesaleQty: Math.max(1, Number(product.minWholesaleQty) || 1),
      inStock: Boolean(product.inStock),
      stockQuantity: Math.max(0, Number(product.stockQuantity) || 0),
      isFeatured: Boolean(product.isFeatured),
      isVisible: product.isVisible !== false,
      image: product.image || '',
      fallbackGradient: product.fallbackGradient || 'from-slate-500/10 to-zinc-500/10',
      specs: Array.isArray(product.specs) ? product.specs : [],
      updatedAt: new Date().toISOString(),
    });

    await setDoc(doc(db, PRODUCTS_COLLECTION, product.id), cleanData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `${PRODUCTS_COLLECTION}/${productId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedProductsIfEmpty(defaults: Product[]): Promise<Product[]> {
  try {
    const existing = await fetchProductsFromFirestore();
    if (existing && existing.length > 0) {
      // Ensure new flyer catalog products are synced if missing
      const hasNewCatalog = existing.some((p) => p.sku === 'BLK-PANEL-6060');
      if (!hasNewCatalog) {
        for (const prod of defaults) {
          if (!existing.some((e) => e.id === prod.id || e.sku === prod.sku)) {
            try {
              await saveProductToFirestore(prod);
              existing.push(prod);
            } catch {
              // ignore
            }
          }
        }
      }
      return existing;
    }
    // Seed initial products to Firestore
    for (const prod of defaults) {
      await saveProductToFirestore(prod);
    }
    return defaults;
  } catch (err) {
    console.warn('Seeding fallback to local:', err);
    return defaults;
  }
}

export function subscribeToProducts(
  onUpdate: (products: Product[]) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    collection(db, PRODUCTS_COLLECTION),
    (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((d) => {
        items.push({ id: d.id, ...d.data() } as Product);
      });
      onUpdate(items);
    },
    (error) => {
      console.warn('Snapshot listener notice:', error);
      if (onError) onError(error);
    }
  );
}

// Category Services
export async function fetchCategoriesFromFirestore(): Promise<CategoryItem[]> {
  try {
    const snapshot = await getDocs(collection(db, CATEGORIES_COLLECTION));
    const items: CategoryItem[] = [];
    snapshot.forEach((d) => {
      items.push({ id: d.id, ...d.data() } as CategoryItem);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, CATEGORIES_COLLECTION);
  }
}

export async function saveCategoryToFirestore(category: CategoryItem): Promise<void> {
  const path = `${CATEGORIES_COLLECTION}/${category.id}`;
  try {
    const { id, ...dataToSave } = category;
    const cleanData = sanitizeDocData({
      ...dataToSave,
      name: category.name.trim(),
      description: category.description?.trim() || '',
      order: Number(category.order) || 0,
      updatedAt: new Date().toISOString(),
    });
    await setDoc(doc(db, CATEGORIES_COLLECTION, category.id), cleanData);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryFromFirestore(categoryId: string): Promise<void> {
  const path = `${CATEGORIES_COLLECTION}/${categoryId}`;
  try {
    await deleteDoc(doc(db, CATEGORIES_COLLECTION, categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedCategoriesIfEmpty(defaults: CategoryItem[]): Promise<CategoryItem[]> {
  try {
    const existing = await fetchCategoriesFromFirestore();
    if (existing && existing.length > 0) {
      // Ensure reflectores and marcos categories exist
      const hasReflectores = existing.some((c) => c.id === 'reflectores');
      if (!hasReflectores) {
        for (const cat of defaults) {
          if (!existing.some((e) => e.id === cat.id)) {
            try {
              await saveCategoryToFirestore(cat);
              existing.push(cat);
            } catch {
              // ignore
            }
          }
        }
      }
      return existing;
    }
    for (const cat of defaults) {
      await saveCategoryToFirestore(cat);
    }
    return defaults;
  } catch (err) {
    console.warn('Category seeding fallback to local:', err);
    return defaults;
  }
}

export function subscribeToCategories(
  onUpdate: (categories: CategoryItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    collection(db, CATEGORIES_COLLECTION),
    (snapshot) => {
      const items: CategoryItem[] = [];
      snapshot.forEach((d) => {
        items.push({ id: d.id, ...d.data() } as CategoryItem);
      });
      onUpdate(items);
    },
    (error) => {
      console.warn('Category snapshot notice:', error);
      if (onError) onError(error);
    }
  );
}
