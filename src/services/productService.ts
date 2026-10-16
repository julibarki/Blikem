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
    await setDoc(doc(db, PRODUCTS_COLLECTION, product.id), {
      ...dataToSave,
      updatedAt: new Date().toISOString(),
    });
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
      if (items.length > 0) {
        onUpdate(items);
      }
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
    await setDoc(doc(db, CATEGORIES_COLLECTION, category.id), dataToSave);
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
      if (items.length > 0) {
        onUpdate(items);
      }
    },
    (error) => {
      console.warn('Category snapshot notice:', error);
      if (onError) onError(error);
    }
  );
}
