import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import connectDB from '@/lib/db'
import { Product } from '@/schemas/Product'
import { Variant } from '@/schemas/Variant'
import { Attribute } from '@/schemas/Attribute'
import { Category } from '@/schemas/Category'
import { Brand } from '@/schemas/Brand'
import { Manufacturer } from '@/schemas/Manufacturer'
import { slugify } from '@/lib/slugify'

interface SpecItem {
  key: string
  value: string
}

interface VariantPayload {
  sku: string
  combination: Record<string, string>
  isActive?: boolean
}


function formatProduct(p: any) {
  const obj = p.toObject ? p.toObject() : p
  const specs: SpecItem[] = []
  if (obj.specification) {
    if (obj.specification instanceof Map) {
      for (const [key, value] of obj.specification.entries()) {
        specs.push({ key, value })
      }
    } else {
      for (const [key, value] of Object.entries(obj.specification)) {
        if (typeof value === 'string') {
          specs.push({ key, value })
        }
      }
    }
  }
  return {
    ...obj,
    image: obj.images?.[0] || obj.image || "",
    description: obj.about || obj.description || "",
    specs
  }
}

export const forceModelsLoaded = [Category.modelName, Brand.modelName, Manufacturer.modelName].length > 0

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params
    const product = await Product.findById(id)
      .populate('category')
      .populate('brand')
      .populate('manufacturer')

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    const productVariants = await Variant.find({ products: product._id })
    const formatted = formatProduct(product)

    return NextResponse.json({
      success: true,
      data: {
        ...formatted,
        variants: productVariants
      }
    })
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

    const {
      name,
      category,
      brand,
      manufacturer,
      image,
      price,
      isFeatured,
      isActive,
      tags,
      specificationList,
      attributeSequence,
      variants
    } = body

    
    const attributeSequenceIds: mongoose.Types.ObjectId[] = []
    if (Array.isArray(attributeSequence)) {
      for (const attrNameOrId of attributeSequence) {
        const query: { _id?: string, name?: string } = {}
        if (mongoose.isValidObjectId(attrNameOrId)) {
          query._id = attrNameOrId
        } else {
          query.name = attrNameOrId
        }
        const attr = await Attribute.findOne(query)
        if (attr) {
          attributeSequenceIds.push(attr._id as mongoose.Types.ObjectId)
        }
      }
    }

    const specificationMap: Record<string, string> = {}
    if (Array.isArray(specificationList)) {
      specificationList.forEach((s: SpecItem) => {
        if (s.key && s.value) {
          specificationMap[s.key] = s.value
        }
      })
    }

    
    const updateData: any = {
      name,
      brand,
      category,
      manufacturer,
      images: image ? [image] : [],
      about: body.description || body.about || "",
      specification: specificationMap,
      priceRange: price || { min: 0, max: 0 },
      isFeatured: !!isFeatured,
      isActive: isActive !== false,
      attributeSequence: attributeSequenceIds,
      tags: Array.isArray(tags) ? tags : []
    }

    if (name) {
      updateData.slug = slugify(name)
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    })

    if (!updatedProduct) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    
    if (Array.isArray(variants)) {
      await Variant.deleteMany({ products: id })
      for (const v of variants as VariantPayload[]) {
        const sku = v.sku || `${updatedProduct.name.toUpperCase().replace(/\s+/g, '-')}-${Object.values(v.combination).join('-').toUpperCase()}`
        await Variant.create({
          sku,
          combination: v.combination,
          products: [updatedProduct._id],
          isActive: v.isActive !== false
        })
      }
    }

    return NextResponse.json({ success: true, data: updatedProduct })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB()
    const { id } = await params

    const product = await Product.findByIdAndDelete(id)
    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    
    await Variant.deleteMany({ products: id })

    return NextResponse.json({ success: true, message: "Product and variants successfully deleted" })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 })
  }
}