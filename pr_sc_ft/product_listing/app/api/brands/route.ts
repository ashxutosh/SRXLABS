import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Brand } from '@/schemas/Brand'
import { Category } from '@/schemas/Category'
import { Manufacturer } from '@/schemas/Manufacturer'
import { slugify } from '@/lib/slugify'

export const forceModelsLoaded = [Category.modelName, Manufacturer.modelName].length > 0

export async function GET() {
  try {
    await connectDB()
    const allBrands = await Brand.find({})
      .populate('category')
      .populate('manufacturer')
      .sort({ name: 1 })
    return NextResponse.json({ success: true, data: allBrands }, { status: 200 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await connectDB()
    const body = await request.json()

    const slug = body.slug || slugify(body.name)

    const newBrand = await Brand.create({
      ...body,
      slug
    })

    return NextResponse.json({ success: true, data: newBrand }, { status: 201 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 400 })
  }
}