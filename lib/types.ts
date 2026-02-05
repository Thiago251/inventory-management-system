// Product entity
export interface Product {
  id: number
  code: string
  name: string
  value: number
  createdAt?: string
  updatedAt?: string
}

// Raw Material entity
export interface RawMaterial {
  id: number
  code: string
  name: string
  stockQuantity: number
  createdAt?: string
  updatedAt?: string
}

// Product-RawMaterial association
export interface ProductRawMaterial {
  id: number
  productId: number
  rawMaterialId: number
  quantity: number
  product?: Product
  rawMaterial?: RawMaterial
}

// Production suggestion result
export interface ProductionSuggestion {
  product: Product
  maxQuantity: number
  totalValue: number
  materials: {
    rawMaterial: RawMaterial
    requiredQuantity: number
    availableQuantity: number
  }[]
}

// API response types
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

// Form types
export interface ProductFormData {
  code: string
  name: string
  value: number
}

export interface RawMaterialFormData {
  code: string
  name: string
  stockQuantity: number
}

export interface ProductRawMaterialFormData {
  productId: number
  rawMaterialId: number
  quantity: number
}
