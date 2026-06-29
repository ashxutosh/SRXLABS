import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Manufacturer } from '@/schemas/Manufacturer'
import { Category } from '@/schemas/Category'
import { slugify } from '@/lib/slugify'

export const forceModelsLoaded = [Category.modelName].length > 0

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const manufacturer = await Manufacturer.findById(id).populate('category')
    if (!manufacturer) {
      return NextResponse.json({ success: false, error: "Manufacturer not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: manufacturer })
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
    if (body.shortName) {
      updateData.shortName = body.shortName.toUpperCase()
    }

    const updatedManufacturer = await Manufacturer.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!updatedManufacturer) {
      return NextResponse.json({ success: false, error: "Manufacturer not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: updatedManufacturer })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const deletedManufacturer = await Manufacturer.findByIdAndDelete(id)
    if (!deletedManufacturer) {
      return NextResponse.json({ success: false, error: "Manufacturer not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, message: "Manufacturer deleted successfully" })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}
