import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")

    if (productId) {
      const associations = db.productRawMaterials.getByProductId(Number(productId))
      // Enrich with raw material data
      const enriched = associations.map((a) => ({
        ...a,
        rawMaterial: db.rawMaterials.getById(a.rawMaterialId),
      }))
      return NextResponse.json(enriched)
    }

    const associations = db.productRawMaterials.getAll()
    return NextResponse.json(associations)
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch product materials" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { productId, rawMaterialId, quantity } = body

    if (!productId || !rawMaterialId || !quantity) {
      return NextResponse.json(
        { error: "productId, rawMaterialId, and quantity are required" },
        { status: 400 }
      )
    }

    // Check if product exists
    const product = db.products.getById(Number(productId))
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    // Check if raw material exists
    const rawMaterial = db.rawMaterials.getById(Number(rawMaterialId))
    if (!rawMaterial) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 })
    }

    // Check if association already exists
    const existing = db.productRawMaterials
      .getByProductId(Number(productId))
      .find((a) => a.rawMaterialId === Number(rawMaterialId))

    if (existing) {
      // Update existing association
      const updated = db.productRawMaterials.update(existing.id, {
        quantity: Number(quantity),
      })
      return NextResponse.json(updated)
    }

    const association = db.productRawMaterials.create({
      productId: Number(productId),
      rawMaterialId: Number(rawMaterialId),
      quantity: Number(quantity),
    })

    return NextResponse.json(association, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: "Failed to create product material association" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const rawMaterialId = searchParams.get("rawMaterialId")

    if (!productId || !rawMaterialId) {
      return NextResponse.json(
        { error: "productId and rawMaterialId are required" },
        { status: 400 }
      )
    }

    const deleted = db.productRawMaterials.deleteByProductAndMaterial(
      Number(productId),
      Number(rawMaterialId)
    )

    if (!deleted) {
      return NextResponse.json({ error: "Association not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Association deleted successfully" })
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product material association" },
      { status: 500 }
    )
  }
}
