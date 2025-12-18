/**
 * Product Management Utilities
 * Handle CRUD operations for products stored in Chrome storage
 *
 * Products are used for AI comment generation with promotional links (￣▽￣)ゞ
 */

import type { Product } from '@/types'

const PRODUCTS_STORAGE_KEY = 'products'
const ACTIVE_PRODUCT_KEY = 'activeProductId'

/**
 * Generate unique ID for new product
 */
function generateId(): string {
  return `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Get all products
 */
export async function getAllProducts(): Promise<Product[]> {
  try {
    const result = await chrome.storage.sync.get(PRODUCTS_STORAGE_KEY)
    return result[PRODUCTS_STORAGE_KEY] || []
  } catch (error) {
    console.error('[Products] Failed to get products:', error)
    return []
  }
}

/**
 * Get a single product by ID
 */
export async function getProductById(id: string): Promise<Product | null> {
  const products = await getAllProducts()
  return products.find(p => p.id === id) || null
}

/**
 * Get the currently active product
 */
export async function getActiveProduct(): Promise<Product | null> {
  try {
    const result = await chrome.storage.sync.get(ACTIVE_PRODUCT_KEY)
    const activeId = result[ACTIVE_PRODUCT_KEY]

    if (!activeId) {
      return null
    }

    return await getProductById(activeId)
  } catch (error) {
    console.error('[Products] Failed to get active product:', error)
    return null
  }
}

/**
 * Set active product by ID
 */
export async function setActiveProduct(id: string): Promise<void> {
  try {
    await chrome.storage.sync.set({ [ACTIVE_PRODUCT_KEY]: id })
    console.log('[Products] Active product set to:', id)
  } catch (error) {
    console.error('[Products] Failed to set active product:', error)
    throw error
  }
}

/**
 * Create a new product
 */
export async function createProduct(
  productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Product> {
  try {
    const products = await getAllProducts()

    const newProduct: Product = {
      ...productData,
      id: generateId(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    products.push(newProduct)

    await chrome.storage.sync.set({ [PRODUCTS_STORAGE_KEY]: products })

    console.log('[Products] Created new product:', newProduct.id)

    // If this is the first product, set it as active
    if (products.length === 1) {
      await setActiveProduct(newProduct.id)
    }

    return newProduct
  } catch (error) {
    console.error('[Products] Failed to create product:', error)
    throw error
  }
}

/**
 * Update an existing product
 */
export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, 'id' | 'createdAt'>>
): Promise<Product> {
  try {
    const products = await getAllProducts()
    const index = products.findIndex(p => p.id === id)

    if (index === -1) {
      throw new Error(`Product not found: ${id}`)
    }

    const currentProduct = products[index]
    if (!currentProduct) {
      throw new Error(`Product not found: ${id}`)
    }

    const updatedProduct: Product = {
      id: currentProduct.id,
      name: updates.name ?? currentProduct.name,
      url: updates.url ?? currentProduct.url,
      keywords: updates.keywords ?? currentProduct.keywords,
      email: updates.email ?? currentProduct.email,
      description: updates.description ?? currentProduct.description,
      createdAt: currentProduct.createdAt,
      updatedAt: Date.now()
    }

    products[index] = updatedProduct

    await chrome.storage.sync.set({ [PRODUCTS_STORAGE_KEY]: products })

    console.log('[Products] Updated product:', id)

    return updatedProduct
  } catch (error) {
    console.error('[Products] Failed to update product:', error)
    throw error
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(id: string): Promise<void> {
  try {
    const products = await getAllProducts()
    const filteredProducts = products.filter(p => p.id !== id)

    if (filteredProducts.length === products.length) {
      throw new Error(`Product not found: ${id}`)
    }

    await chrome.storage.sync.set({ [PRODUCTS_STORAGE_KEY]: filteredProducts })

    console.log('[Products] Deleted product:', id)

    // If the deleted product was active, clear active product
    const activeProduct = await getActiveProduct()
    if (activeProduct && activeProduct.id === id) {
      await chrome.storage.sync.remove(ACTIVE_PRODUCT_KEY)

      // If there are other products, set the first one as active
      if (filteredProducts.length > 0) {
        const firstProduct = filteredProducts[0]
        if (firstProduct) {
          await setActiveProduct(firstProduct.id)
        }
      }
    }
  } catch (error) {
    console.error('[Products] Failed to delete product:', error)
    throw error
  }
}

/**
 * Clear all products (for testing/reset)
 */
export async function clearAllProducts(): Promise<void> {
  try {
    await chrome.storage.sync.remove([PRODUCTS_STORAGE_KEY, ACTIVE_PRODUCT_KEY])
    console.log('[Products] All products cleared')
  } catch (error) {
    console.error('[Products] Failed to clear products:', error)
    throw error
  }
}

/**
 * Validate product data
 */
export function validateProductData(data: Partial<Product>): string[] {
  const errors: string[] = []

  if (!data.name || data.name.trim().length === 0) {
    errors.push('Product name is required')
  }

  if (!data.url || data.url.trim().length === 0) {
    errors.push('Product URL is required')
  } else {
    // Basic URL validation
    try {
      new URL(data.url)
    } catch {
      errors.push('Product URL is invalid')
    }
  }

  if (!data.keywords || data.keywords.trim().length === 0) {
    errors.push('Keywords are required')
  }

  if (!data.description || data.description.trim().length === 0) {
    errors.push('Product description is required')
  }

  if (data.email && data.email.trim().length > 0) {
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.email)) {
      errors.push('Email format is invalid')
    }
  }

  return errors
}

/**
 * Export products to JSON (for backup)
 */
export async function exportProductsToJSON(): Promise<string> {
  const products = await getAllProducts()
  return JSON.stringify(products, null, 2)
}

/**
 * Import products from JSON (for restore)
 */
export async function importProductsFromJSON(jsonString: string): Promise<number> {
  try {
    const importedProducts: Product[] = JSON.parse(jsonString)

    if (!Array.isArray(importedProducts)) {
      throw new Error('Invalid JSON format: expected an array')
    }

    // Validate all products
    for (const product of importedProducts) {
      const errors = validateProductData(product)
      if (errors.length > 0) {
        throw new Error(`Invalid product data: ${errors.join(', ')}`)
      }
    }

    // Merge with existing products (avoid duplicates by ID)
    const existingProducts = await getAllProducts()
    const existingIds = new Set(existingProducts.map(p => p.id))

    const newProducts = importedProducts.filter(p => !existingIds.has(p.id))
    const mergedProducts = [...existingProducts, ...newProducts]

    await chrome.storage.sync.set({ [PRODUCTS_STORAGE_KEY]: mergedProducts })

    console.log('[Products] Imported', newProducts.length, 'new products')

    return newProducts.length
  } catch (error) {
    console.error('[Products] Failed to import products:', error)
    throw error
  }
}
