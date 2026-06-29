import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Brand } from '@/schemas/Brand'
import { Category } from '@/schemas/Category'
import { Manufacturer } from '@/schemas/Manufacturer'
import { slugify } from '@/lib/slugify'

export const forceModelsLoaded = [Category.modelName, Manufacturer.modelName].length > 0

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const brand = await Brand.findById(id)
      .populate('category')
      .populate('manufacturer')
    if (!brand) {
      return NextResponse.json({ success: false, error: "Brand not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: brand })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const body = await request.json()

    const updateData = { ...body }
    if (body.name) {
      updateData.slug = body.slug || slugify(body.name)
    }

    const updatedBrand = await Brand.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!updatedBrand) {
      return NextResponse.json({ success: false, error: "Brand not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: updatedBrand })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const deletedBrand = await Brand.findByIdAndDelete(id)
    if (!deletedBrand) {
      return NextResponse.json({ success: false, error: "Brand not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, message: "Brand deleted successfully" })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}
