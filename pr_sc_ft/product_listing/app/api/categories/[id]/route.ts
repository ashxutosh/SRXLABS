import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Category } from '@/schemas/Category'
import { slugify } from '@/lib/slugify'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const category = await Category.findById(id)
    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: category })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const { name, slug } = await request.json()

    const finalSlug = slug || (name ? slugify(name) : undefined)

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { name, slug: finalSlug },
      { new: true, runValidators: true }
    )

    if (!updatedCategory) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: updatedCategory })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const deletedCategory = await Category.findByIdAndDelete(id)
    if (!deletedCategory) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true, message: "Category deleted successfully" })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}
