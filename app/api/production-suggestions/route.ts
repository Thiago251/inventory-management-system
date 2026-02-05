import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const result = db.getProductionSuggestions()
    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { error: "Failed to calculate production suggestions" },
      { status: 500 }
    )
  }
}
