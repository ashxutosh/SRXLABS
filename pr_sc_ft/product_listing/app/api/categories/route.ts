import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Category } from '@/schemas/Category'
import { slugify } from '@/lib/slugify'

export async function GET() {
  try {
    await connectDB()
    const allCategories = await Category.find({}).sort({ name: 1 })
    return NextResponse.json({ success: true, data: allCategories }, { status: 200 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await connectDB()
    const { name, slug } = await request.json()

    const finalSlug = slug || slugify(name)

    const newCategory = await Category.create({ name, slug: finalSlug })
    return NextResponse.json({ success: true, data: newCategory }, { status: 201 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 400 })
  }
}