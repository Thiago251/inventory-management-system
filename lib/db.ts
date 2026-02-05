import { Product, RawMaterial, ProductRawMaterial } from "./types"

// In-memory database simulation
// In production, this would be replaced with actual database calls

let products: Product[] = [
  { id: 1, code: "PROD001", name: "Chair", value: 150.0 },
  { id: 2, code: "PROD002", name: "Table", value: 350.0 },
  { id: 3, code: "PROD003", name: "Shelf", value: 200.0 },
]

let rawMaterials: RawMaterial[] = [
  { id: 1, code: "MAT001", name: "Wood", stockQuantity: 100 },
  { id: 2, code: "MAT002", name: "Screws", stockQuantity: 500 },
  { id: 3, code: "MAT003", name: "Varnish", stockQuantity: 20 },
  { id: 4, code: "MAT004", name: "Metal", stockQuantity: 50 },
]

let productRawMaterials: ProductRawMaterial[] = [
  { id: 1, productId: 1, rawMaterialId: 1, quantity: 5 }, // Chair needs 5 Wood
  { id: 2, productId: 1, rawMaterialId: 2, quantity: 20 }, // Chair needs 20 Screws
  { id: 3, productId: 1, rawMaterialId: 3, quantity: 1 }, // Chair needs 1 Varnish
  { id: 4, productId: 2, rawMaterialId: 1, quantity: 10 }, // Table needs 10 Wood
  { id: 5, productId: 2, rawMaterialId: 2, quantity: 40 }, // Table needs 40 Screws
  { id: 6, productId: 2, rawMaterialId: 3, quantity: 2 }, // Table needs 2 Varnish
  { id: 7, productId: 2, rawMaterialId: 4, quantity: 4 }, // Table needs 4 Metal
  { id: 8, productId: 3, rawMaterialId: 1, quantity: 8 }, // Shelf needs 8 Wood
  { id: 9, productId: 3, rawMaterialId: 2, quantity: 30 }, // Shelf needs 30 Screws
  { id: 10, productId: 3, rawMaterialId: 4, quantity: 6 }, // Shelf needs 6 Metal
]

let nextProductId = 4
let nextRawMaterialId = 5
let nextProductRawMaterialId = 11

// Products CRUD
export const db = {
  products: {
    getAll: (): Product[] => [...products],
    getById: (id: number): Product | undefined => products.find((p) => p.id === id),
    create: (data: Omit<Product, "id">): Product => {
      const product = { ...data, id: nextProductId++ }
      products.push(product)
      return product
    },
    update: (id: number, data: Partial<Product>): Product | undefined => {
      const index = products.findIndex((p) => p.id === id)
      if (index === -1) return undefined
      products[index] = { ...products[index], ...data }
      return products[index]
    },
    delete: (id: number): boolean => {
      const index = products.findIndex((p) => p.id === id)
      if (index === -1) return false
      products.splice(index, 1)
      // Also delete related product-raw-material associations
      productRawMaterials = productRawMaterials.filter((prm) => prm.productId !== id)
      return true
    },
  },

  rawMaterials: {
    getAll: (): RawMaterial[] => [...rawMaterials],
    getById: (id: number): RawMaterial | undefined => rawMaterials.find((rm) => rm.id === id),
    create: (data: Omit<RawMaterial, "id">): RawMaterial => {
      const rawMaterial = { ...data, id: nextRawMaterialId++ }
      rawMaterials.push(rawMaterial)
      return rawMaterial
    },
    update: (id: number, data: Partial<RawMaterial>): RawMaterial | undefined => {
      const index = rawMaterials.findIndex((rm) => rm.id === id)
      if (index === -1) return undefined
      rawMaterials[index] = { ...rawMaterials[index], ...data }
      return rawMaterials[index]
    },
    delete: (id: number): boolean => {
      const index = rawMaterials.findIndex((rm) => rm.id === id)
      if (index === -1) return false
      rawMaterials.splice(index, 1)
      // Also delete related product-raw-material associations
      productRawMaterials = productRawMaterials.filter((prm) => prm.rawMaterialId !== id)
      return true
    },
  },

  productRawMaterials: {
    getAll: (): ProductRawMaterial[] => [...productRawMaterials],
    getByProductId: (productId: number): ProductRawMaterial[] =>
      productRawMaterials.filter((prm) => prm.productId === productId),
    getById: (id: number): ProductRawMaterial | undefined =>
      productRawMaterials.find((prm) => prm.id === id),
    create: (data: Omit<ProductRawMaterial, "id">): ProductRawMaterial => {
      const prm = { ...data, id: nextProductRawMaterialId++ }
      productRawMaterials.push(prm)
      return prm
    },
    update: (id: number, data: Partial<ProductRawMaterial>): ProductRawMaterial | undefined => {
      const index = productRawMaterials.findIndex((prm) => prm.id === id)
      if (index === -1) return undefined
      productRawMaterials[index] = { ...productRawMaterials[index], ...data }
      return productRawMaterials[index]
    },
    delete: (id: number): boolean => {
      const index = productRawMaterials.findIndex((prm) => prm.id === id)
      if (index === -1) return false
      productRawMaterials.splice(index, 1)
      return true
    },
    deleteByProductAndMaterial: (productId: number, rawMaterialId: number): boolean => {
      const index = productRawMaterials.findIndex(
        (prm) => prm.productId === productId && prm.rawMaterialId === rawMaterialId
      )
      if (index === -1) return false
      productRawMaterials.splice(index, 1)
      return true
    },
  },

  // Production suggestion calculation
  getProductionSuggestions: () => {
    // Sort products by value (highest first)
    const sortedProducts = [...products].sort((a, b) => b.value - a.value)

    // Create a copy of available stock
    const availableStock: Record<number, number> = {}
    rawMaterials.forEach((rm) => {
      availableStock[rm.id] = rm.stockQuantity
    })

    const suggestions: {
      product: Product
      quantity: number
      totalValue: number
      materials: { rawMaterial: RawMaterial; required: number; used: number }[]
    }[] = []

    for (const product of sortedProducts) {
      const productMaterials = productRawMaterials.filter((prm) => prm.productId === product.id)

      if (productMaterials.length === 0) continue

      // Calculate max quantity that can be produced
      let maxQuantity = Infinity

      for (const pm of productMaterials) {
        const available = availableStock[pm.rawMaterialId] || 0
        const possibleQuantity = Math.floor(available / pm.quantity)
        maxQuantity = Math.min(maxQuantity, possibleQuantity)
      }

      if (maxQuantity > 0 && maxQuantity !== Infinity) {
        // Deduct from available stock
        const materials: { rawMaterial: RawMaterial; required: number; used: number }[] = []

        for (const pm of productMaterials) {
          const used = pm.quantity * maxQuantity
          availableStock[pm.rawMaterialId] -= used
          const rawMaterial = rawMaterials.find((rm) => rm.id === pm.rawMaterialId)
          if (rawMaterial) {
            materials.push({
              rawMaterial,
              required: pm.quantity,
              used,
            })
          }
        }

        suggestions.push({
          product,
          quantity: maxQuantity,
          totalValue: product.value * maxQuantity,
          materials,
        })
      }
    }

    const totalProductionValue = suggestions.reduce((sum, s) => sum + s.totalValue, 0)

    return { suggestions, totalProductionValue }
  },
}
