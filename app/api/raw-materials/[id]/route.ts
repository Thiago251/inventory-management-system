import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const rawMaterial = db.rawMaterials.getById(Number(id))

    if (!rawMaterial) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 })
    }

    return NextResponse.json(rawMaterial)
  } catch {
    return NextResponse.json({ error: "Failed to fetch raw material" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { code, name, stockQuantity } = body

    const rawMaterial = db.rawMaterials.update(Number(id), {
      code,
      name,
      stockQuantity: Number(stockQuantity),
    })

    if (!rawMaterial) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 })
    }

    return NextResponse.json(rawMaterial)
  } catch {
    return NextResponse.json({ error: "Failed to update raw material" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const deleted = db.rawMaterials.delete(Number(id))

    if (!deleted) {
      return NextResponse.json({ error: "Raw material not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Raw material deleted successfully" })
  } catch {
    return NextResponse.json({ error: "Failed to delete raw material" }, { status: 500 })
  }
}
