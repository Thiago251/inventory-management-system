import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const rawMaterials = db.rawMaterials.getAll()
    return NextResponse.json(rawMaterials)
  } catch {
    return NextResponse.json({ error: "Failed to fetch raw materials" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { code, name, stockQuantity } = body

    if (!code || !name || stockQuantity === undefined) {
      return NextResponse.json(
        { error: "Code, name, and stockQuantity are required" },
        { status: 400 }
      )
    }

    const rawMaterial = db.rawMaterials.create({
      code,
      name,
      stockQuantity: Number(stockQuantity),
    })
    return NextResponse.json(rawMaterial, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create raw material" }, { status: 500 })
  }
}
