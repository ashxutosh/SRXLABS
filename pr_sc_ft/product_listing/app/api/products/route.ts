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


interface FormatableProduct {
  toObject?: () => Record<string, unknown>
  specification?: Map<string, string> | Record<string, string>
  images?: string[]
  image?: string
  about?: string
  description?: string
  [key: string]: unknown
}

function formatProduct(p: FormatableProduct) {
  const obj = p.toObject ? p.toObject() : p
  const specs: SpecItem[] = []
  if (obj.specification) {
    if (obj.specification instanceof Map) {
      for (const [key, value] of obj.specification.entries()) {
        specs.push({ key, value })
      }
    } else {
      for (const [key, value] of Object.entries(obj.specification as Record<string, string>)) {
        if (typeof value === 'string') {
          specs.push({ key, value })
        }
      }
    }
  }
  return {
    ...obj,
    image: (obj.images as string[] | undefined)?.[0] || (obj.image as string | undefined) || "",
    description: (obj.about as string | undefined) || (obj.description as string | undefined) || "",
    specs
  }
}


export const forceModelsLoaded = [Category.modelName, Brand.modelName, Manufacturer.modelName].length > 0

export async function GET(request: Request) {
  try {
    await connectDB()
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('id')

    if (productId) {
      const singleProduct = await Product.findById(productId)
        .populate('category')
        .populate('brand')
        .populate('manufacturer')

      if (!singleProduct) {
        return NextResponse.json(
          { success: false, error: 'Target inventory matrix entry not found' },
          { status: 404 }
        )
      }

      const productVariants = await Variant.find({ products: singleProduct._id })
      const formatted = formatProduct(singleProduct)

      return NextResponse.json({
        success: true,
        data: {
          ...formatted,
          variants: productVariants
        }
      }, { status: 200 })
    }

    const catalog = await Product.find({})
      .populate('category')
      .populate('brand')
      .populate('manufacturer')
      .sort({ createdAt: -1 })

    const productIds = catalog.map(p => p._id)
    const allVariants = await Variant.find({ products: { $in: productIds } })

    const formattedCatalog = catalog.map(p => {
      const productVariants = allVariants.filter(v => 
        v.products.some((pid: mongoose.Types.ObjectId) => pid.toString() === p._id.toString())
      )
      const formatted = formatProduct(p)
      return {
        ...formatted,
        variants: productVariants
      }
    })

    return NextResponse.json({ success: true, data: formattedCatalog }, { status: 200 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      { success: false, error: `Database readout exception: ${errorMsg}` },
      { status: 500 }
    )
  }
}


export async function POST(request: Request) {
  try {
    await connectDB()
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

    if (!name || !category || !brand || !manufacturer) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (name, category, brand, manufacturer)" },
        { status: 400 }
      )
    }

    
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

    
    const baseSlug = slugify(name)
    let finalSlug = baseSlug
    let counter = 1
    while (await Product.findOne({ slug: finalSlug })) {
      finalSlug = `${baseSlug}-${counter}`
      counter++
    }

    const newProduct = await Product.create({
      name,
      slug: finalSlug,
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
    })

    
    if (Array.isArray(variants)) {
      for (const v of variants as VariantPayload[]) {
        
        const sku = v.sku || `${newProduct.name.toUpperCase().replace(/\s+/g, '-')}-${Object.values(v.combination).join('-').toUpperCase()}`
        await Variant.create({
          sku,
          combination: v.combination,
          products: [newProduct._id],
          isActive: v.isActive !== false
        })
      }
    }

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 })
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: errorMsg }, { status: 400 })
  }
}