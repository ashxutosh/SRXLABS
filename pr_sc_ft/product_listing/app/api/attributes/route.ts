import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Attribute } from '@/schemas/Attribute';

// CRITICAL: Tells Next.js to bypass all caches and hit MongoDB live on every execution
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const allAttributes = await Attribute.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: allAttributes }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();
    const { name, slug, unit, options } = await request.json();

    const finalSlug = slug || name.toLowerCase().replace(/\s+/g, '-');
    const formattedOptions = Array.isArray(options) ? options : [];

    const newAttribute = await Attribute.create({
      name,
      slug: finalSlug,
      unit: unit || null,
      options: formattedOptions
    });

    return NextResponse.json({ success: true, data: newAttribute }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}