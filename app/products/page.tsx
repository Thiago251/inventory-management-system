"use client"

import React from "react"

import { useState, useEffect, useCallback } from "react"
import useSWR from "swr"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Pencil, Trash2, Package, Loader2, Layers } from "lucide-react"
import { Product, RawMaterial, ProductRawMaterial } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function ProductsPage() {
  const { data: products, error, mutate } = useSWR<Product[]>("/api/products", fetcher)
  const { data: rawMaterials } = useSWR<RawMaterial[]>("/api/raw-materials", fetcher)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isMaterialsDialogOpen, setIsMaterialsDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    value: "",
  })

  // Material association state
  const [productMaterials, setProductMaterials] = useState<(ProductRawMaterial & { rawMaterial?: RawMaterial })[]>([])
  const [selectedMaterialId, setSelectedMaterialId] = useState("")
  const [materialQuantity, setMaterialQuantity] = useState("")

  const fetchProductMaterials = useCallback(async (productId: number) => {
    const res = await fetch(`/api/product-materials?productId=${productId}`)
    const data = await res.json()
    setProductMaterials(data)
  }, [])

  useEffect(() => {
    if (selectedProduct && isMaterialsDialogOpen) {
      fetchProductMaterials(selectedProduct.id)
    }
  }, [selectedProduct, isMaterialsDialogOpen, fetchProductMaterials])

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setSelectedProduct(product)
      setFormData({
        code: product.code,
        name: product.name,
        value: product.value.toString(),
      })
    } else {
      setSelectedProduct(null)
      setFormData({ code: "", name: "", value: "" })
    }
    setIsDialogOpen(true)
  }

  const handleOpenMaterialsDialog = (product: Product) => {
    setSelectedProduct(product)
    setSelectedMaterialId("")
    setMaterialQuantity("")
    setIsMaterialsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const url = selectedProduct
        ? `/api/products/${selectedProduct.id}`
        : "/api/products"

      const method = selectedProduct ? "PUT" : "POST"

      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: formData.code,
          name: formData.name,
          value: parseFloat(formData.value),
        }),
      })

      mutate()
      setIsDialogOpen(false)
    } catch (error) {
      console.error("Failed to save product:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!productToDelete) return

    try {
      await fetch(`/api/products/${productToDelete.id}`, { method: "DELETE" })
      mutate()
      setIsDeleteDialogOpen(false)
      setProductToDelete(null)
    } catch (error) {
      console.error("Failed to delete product:", error)
    }
  }

  const handleAddMaterial = async () => {
    if (!selectedProduct || !selectedMaterialId || !materialQuantity) return

    try {
      await fetch("/api/product-materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          rawMaterialId: parseInt(selectedMaterialId),
          quantity: parseFloat(materialQuantity),
        }),
      })

      fetchProductMaterials(selectedProduct.id)
      setSelectedMaterialId("")
      setMaterialQuantity("")
    } catch (error) {
      console.error("Failed to add material:", error)
    }
  }

  const handleRemoveMaterial = async (rawMaterialId: number) => {
    if (!selectedProduct) return

    try {
      await fetch(
        `/api/product-materials?productId=${selectedProduct.id}&rawMaterialId=${rawMaterialId}`,
        { method: "DELETE" }
      )
      fetchProductMaterials(selectedProduct.id)
    } catch (error) {
      console.error("Failed to remove material:", error)
    }
  }

  const availableMaterials = rawMaterials?.filter(
    (rm) => !productMaterials.some((pm) => pm.rawMaterialId === rm.id)
  )

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <p className="text-destructive">Failed to load products. Please try again.</p>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Package className="h-5 w-5" />
                Products
              </CardTitle>
              <CardDescription>
                Manage your product catalog
              </CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              New Product
            </Button>
          </CardHeader>
          <CardContent>
            {!products ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Package className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No products registered yet.</p>
                <Button onClick={() => handleOpenDialog()} className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add your first product
                </Button>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-mono text-sm">
                          {product.code}
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="text-right">
                          ${product.value.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenMaterialsDialog(product)}
                              title="Manage Materials"
                            >
                              <Layers className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDialog(product)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setProductToDelete(product)
                                setIsDeleteDialogOpen(true)
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedProduct ? "Edit Product" : "New Product"}
              </DialogTitle>
              <DialogDescription>
                {selectedProduct
                  ? "Update the product information below."
                  : "Fill in the information to create a new product."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="code">Code</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    placeholder="PROD001"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Product Name"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="value">Value ($)</Label>
                  <Input
                    id="value"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({ ...formData, value: e.target.value })
                    }
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {selectedProduct ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Materials Association Dialog */}
        <Dialog open={isMaterialsDialogOpen} onOpenChange={setIsMaterialsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                Raw Materials - {selectedProduct?.name}
              </DialogTitle>
              <DialogDescription>
                Manage the raw materials required to produce this product.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Add new material */}
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Label htmlFor="material">Raw Material</Label>
                  <select
                    id="material"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={selectedMaterialId}
                    onChange={(e) => setSelectedMaterialId(e.target.value)}
                  >
                    <option value="">Select a material...</option>
                    {availableMaterials?.map((rm) => (
                      <option key={rm.id} value={rm.id}>
                        {rm.name} (Stock: {rm.stockQuantity})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-32">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={materialQuantity}
                    onChange={(e) => setMaterialQuantity(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <Button
                  onClick={handleAddMaterial}
                  disabled={!selectedMaterialId || !materialQuantity}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Current materials list */}
              {productMaterials.length === 0 ? (
                <div className="rounded-md border border-dashed p-4 text-center text-muted-foreground">
                  No raw materials associated with this product yet.
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Material</TableHead>
                        <TableHead className="text-right">Required Qty</TableHead>
                        <TableHead className="text-right">In Stock</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productMaterials.map((pm) => (
                        <TableRow key={pm.id}>
                          <TableCell className="font-medium">
                            {pm.rawMaterial?.name || "Unknown"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="secondary">{pm.quantity}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {pm.rawMaterial?.stockQuantity || 0}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveMaterial(pm.rawMaterialId)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                product &quot;{productToDelete?.name}&quot; and all its material associations.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  )
}
