import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import { Category } from '@/schemas/Category'
import { Manufacturer } from '@/schemas/Manufacturer'
import { Brand } from '@/schemas/Brand'
import { Attribute } from '@/schemas/Attribute'

export async function GET() {
  try {
    console.log("🔄 Connecting to MongoDB...")
    await connectDB()

    
    await Category.deleteMany({})
    await Manufacturer.deleteMany({})
    await Brand.deleteMany({})
    await Attribute.deleteMany({})

    
    const rebarCategory = await Category.create({ 
      name: 'TMT Rebars', 
      slug: 'tmt-rebars' 
    })

    
    const tataMfg = await Manufacturer.create({
      name: 'Tata Steel Limited',
      shortName: 'TATA',
      slug: 'tata-steel', 
      category: rebarCategory._id,
      logo: 'https://cdn.marketplace.com/logos/tata.png',
      description: 'Global steel enterprise headquartered in India.',
      country: 'India',
      establishedYear: 1907,
      certifications: ['ISO 9001', 'BIS Standard']
    })

    
    const tisconBrand = await Brand.create({
      name: 'Tata Tiscon',
      slug: 'tata-tiscon', 
      category: rebarCategory._id,
      manufacturer: tataMfg._id,
      logo: 'https://cdn.marketplace.com/logos/tata-tiscon.png',
      tagline: '#1 Rebar in India',
      website: 'https://tatatiscon.co.in',
      about: 'Premium structural quality steel rebar for home builders.'
    })

    
    const diameterAttr = await Attribute.create({
      name: 'Diameter',
      slug: 'diameter', 
      unit: 'mm',
      options: ['8mm', '10mm', '12mm', '16mm', '20mm', '25mm']
    })

    const lengthAttr = await Attribute.create({
      name: 'Length',
      slug: 'length', 
      unit: 'm',
      options: ['12m', '6m']
    })

    return NextResponse.json({
      success: true,
      message: "Database structural entities generated successfully!",
      data: {
        category: rebarCategory,
        manufacturer: tataMfg,
        brand: tisconBrand,
        attributes: [diameterAttr, lengthAttr]
      }
    }, { status: 200 })

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error)
    console.error("❌ Database seeding runtime failure:", error)
    return NextResponse.json({ 
      success: false, 
      error: errorMsg || "Unknown error encountered." 
    }, { status: 500 })
  }
}