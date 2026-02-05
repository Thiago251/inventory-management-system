import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const products = db.products.getAll()
    return NextResponse.json(products)
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { code, name, value } = body

    if (!code || !name || value === undefined) {
      return NextResponse.json(
        { error: "Code, name, and value are required" },
        { status: 400 }
      )
    }

    const product = db.products.create({ code, name, value: Number(value) })
    return NextResponse.json(product, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
