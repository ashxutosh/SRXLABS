import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Attribute } from '@/schemas/Attribute'
import { slugify } from '@/lib/slugify'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const attribute = await Attribute.findById(id)
    if (!attribute) {
      return NextResponse.json({ success: false, error: "Attribute not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: attribute })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const { name, unit, options } = await request.json()

    const updateData: Record<string, unknown> = {}
    if (name) {
      updateData.name = name
      updateData.slug = slugify(name)
    }
    if (unit !== undefined) {
      updateData.unit = unit || null
    }
    if (Array.isArray(options)) {
      updateData.options = options
    }

    const updatedAttribute = await Attribute.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!updatedAttribute) {
      return NextResponse.json({ success: false, error: "Attribute not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: updatedAttribute })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const deletedAttribute = await Attribute.findByIdAndDelete(id)
    if (!deletedAttribute) {
      return NextResponse.json({ success: false, error: "Attribute not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, message: "Attribute deleted successfully" })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}
