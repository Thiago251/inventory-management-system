"use client"

import useSWR from "swr"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Factory, Loader2, RefreshCw, DollarSign, Package, Layers } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Product, RawMaterial } from "@/lib/types"

interface ProductionSuggestion {
  product: Product
  quantity: number
  totalValue: number
  materials: {
    rawMaterial: RawMaterial
    required: number
    used: number
  }[]
}

interface ProductionData {
  suggestions: ProductionSuggestion[]
  totalProductionValue: number
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function ProductionPage() {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<ProductionData>("/api/production-suggestions", fetcher)

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <p className="text-destructive">
                Failed to calculate production suggestions. Please try again.
              </p>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* Header Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Factory className="h-5 w-5" />
                Production Suggestions
              </CardTitle>
              <CardDescription>
                Optimized production plan based on available raw materials,
                prioritizing higher value products.
              </CardDescription>
            </div>
            <Button onClick={() => mutate()} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </CardHeader>
        </Card>

        {isLoading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-foreground">
                    Products to Produce
                  </CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {data?.suggestions.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    different product types
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-foreground">
                    Total Units
                  </CardTitle>
                  <Layers className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {data?.suggestions.reduce((sum, s) => sum + s.quantity, 0) || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    units can be produced
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-foreground">
                    Total Production Value
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    ${data?.totalProductionValue.toFixed(2) || "0.00"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    estimated revenue
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Production Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Production Plan Details</CardTitle>
                <CardDescription>
                  Click on each product to see the raw materials that will be used.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!data?.suggestions || data.suggestions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Factory className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      No products can be produced with the current stock.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Add more raw materials or associate materials to products.
                    </p>
                  </div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {data.suggestions.map((suggestion, index) => (
                      <AccordionItem
                        key={suggestion.product.id}
                        value={`item-${suggestion.product.id}`}
                      >
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-4">
                            <div className="flex items-center gap-4">
                              <Badge variant="outline" className="font-mono">
                                #{index + 1}
                              </Badge>
                              <div className="text-left">
                                <p className="font-medium">
                                  {suggestion.product.name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {suggestion.product.code}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                  Quantity
                                </p>
                                <p className="font-semibold">
                                  {suggestion.quantity} units
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                  Unit Value
                                </p>
                                <p className="font-semibold">
                                  ${suggestion.product.value.toFixed(2)}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-muted-foreground">
                                  Total
                                </p>
                                <p className="font-semibold text-primary">
                                  ${suggestion.totalValue.toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="pt-4">
                            <h4 className="text-sm font-medium mb-2">
                              Raw Materials Required
                            </h4>
                            <div className="rounded-md border">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Material</TableHead>
                                    <TableHead className="text-right">
                                      Per Unit
                                    </TableHead>
                                    <TableHead className="text-right">
                                      Total Used
                                    </TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {suggestion.materials.map((mat) => (
                                    <TableRow key={mat.rawMaterial.id}>
                                      <TableCell className="font-medium">
                                        {mat.rawMaterial.name}
                                        <span className="text-muted-foreground ml-2 text-xs">
                                          ({mat.rawMaterial.code})
                                        </span>
                                      </TableCell>
                                      <TableCell className="text-right">
                                        {mat.required}
                                      </TableCell>
                                      <TableCell className="text-right">
                                        <Badge variant="secondary">
                                          {mat.used}
                                        </Badge>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
