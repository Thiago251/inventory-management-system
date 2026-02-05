"use client"

import Link from "next/link"
import useSWR from "swr"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Package,
  Layers,
  Factory,
  ArrowRight,
  Loader2,
  DollarSign,
  TrendingUp,
} from "lucide-react"
import { Product, RawMaterial } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

interface ProductionData {
  suggestions: {
    product: Product
    quantity: number
    totalValue: number
  }[]
  totalProductionValue: number
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function DashboardPage() {
  const { data: products } = useSWR<Product[]>("/api/products", fetcher)
  const { data: rawMaterials } = useSWR<RawMaterial[]>("/api/raw-materials", fetcher)
  const { data: production } = useSWR<ProductionData>(
    "/api/production-suggestions",
    fetcher
  )

  const lowStockMaterials = rawMaterials?.filter((rm) => rm.stockQuantity < 10) || []
  const totalProductsValue = products?.reduce((sum, p) => sum + p.value, 0) || 0

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Inventory Control Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your products, raw materials, and optimize production.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Total Products
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {!products ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">{products.length}</div>
                  <p className="text-xs text-muted-foreground">
                    registered in the system
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Raw Materials
              </CardTitle>
              <Layers className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {!rawMaterials ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">
                    {rawMaterials.length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {lowStockMaterials.length > 0 ? (
                      <span className="text-destructive">
                        {lowStockMaterials.length} with low stock
                      </span>
                    ) : (
                      "all stocked properly"
                    )}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Catalog Value
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {!products ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">
                    ${totalProductsValue.toFixed(2)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    sum of all product values
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-foreground">
                Production Potential
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {!production ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <div className="text-2xl font-bold text-foreground">
                    ${production.totalProductionValue.toFixed(2)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    with current stock
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Access Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Package className="h-5 w-5" />
                Products
              </CardTitle>
              <CardDescription>
                Manage your product catalog and assign raw materials.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/products">
                <Button className="w-full">
                  Manage Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Layers className="h-5 w-5" />
                Raw Materials
              </CardTitle>
              <CardDescription>
                Control your inventory of raw materials.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/raw-materials">
                <Button className="w-full">
                  Manage Materials
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Factory className="h-5 w-5" />
                Production
              </CardTitle>
              <CardDescription>
                View optimized production suggestions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/production">
                <Button className="w-full">
                  View Suggestions
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Data Tables */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Recent Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-foreground">Recent Products</CardTitle>
                <CardDescription>Latest products in your catalog</CardDescription>
              </div>
              <Link href="/products">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {!products ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : products.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No products registered yet.
                </p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead className="text-right">Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.slice(0, 5).map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">
                            {product.name}
                          </TableCell>
                          <TableCell className="text-right">
                            ${product.value.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Low Stock Materials */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-foreground">Stock Alerts</CardTitle>
                <CardDescription>
                  Materials that need attention
                </CardDescription>
              </div>
              <Link href="/raw-materials">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {!rawMaterials ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : lowStockMaterials.length === 0 ? (
                <div className="flex flex-col items-center py-4 text-center">
                  <Badge variant="default" className="mb-2">All Good</Badge>
                  <p className="text-muted-foreground">
                    All materials are properly stocked.
                  </p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Material</TableHead>
                        <TableHead className="text-right">Stock</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lowStockMaterials.slice(0, 5).map((material) => (
                        <TableRow key={material.id}>
                          <TableCell className="font-medium">
                            {material.name}
                          </TableCell>
                          <TableCell className="text-right">
                            {material.stockQuantity}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                material.stockQuantity === 0
                                  ? "destructive"
                                  : "secondary"
                              }
                            >
                              {material.stockQuantity === 0
                                ? "Out of Stock"
                                : "Low Stock"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
