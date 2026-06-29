import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Manufacturer } from '@/schemas/Manufacturer'
import { Category } from '@/schemas/Category'
import { slugify } from '@/lib/slugify'

export const forceModelsLoaded = [Category.modelName].length > 0

export async function GET() {
  try {
    await connectDB()
    const allManufacturers = await Manufacturer.find({}).populate('category').sort({ name: 1 })
    return NextResponse.json({ success: true, data: allManufacturers }, { status: 200 })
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
    const shortName = body.shortName?.toUpperCase()

    const newMfg = await Manufacturer.create({
      ...body,
      slug,
      shortName
    })

    return NextResponse.json({ success: true, data: newMfg }, { status: 201 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 400 })
  }
}