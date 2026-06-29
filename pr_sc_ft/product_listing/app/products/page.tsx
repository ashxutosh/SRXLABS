'use client'

import React, { useState, useEffect } from 'react'
import Loader from '@/app/components/Loader'

interface CategorySummary {
  _id: string
  name: string
  slug: string
}

interface BrandSummary {
  _id: string
  name: string
  slug: string
  logo?: string
}

interface ProductSummary {
  _id: string
  name: string
  image?: string
  description?: string
  priceRange?: { min: number, max: number }
  category?: { _id: string, name: string }
  brand?: { _id: string, name: string }
  manufacturer?: { name: string }
  specs?: Array<{ key: string, value: string }>
}

export default function ClientProductsCatalog() {
  const [products, setProducts] = useState<ProductSummary[]>([])
  const [categories, setCategories] = useState<CategorySummary[]>([])
  const [brands, setBrands] = useState<BrandSummary[]>([])
  const [loading, setLoading] = useState(true)

  
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')

  useEffect(() => {
    async function loadStorefrontData() {
      try {
        const fetchOptions = {
          method: 'GET',
          cache: 'no-store' as const,
          headers: { 'Cache-Control': 'no-cache, no-store' }
        }

        const [prodRes, catRes, brandRes] = await Promise.all([
          fetch(`/api/products?t=${Date.now()}`, fetchOptions),
          fetch(`/api/categories?t=${Date.now()}`, fetchOptions),
          fetch(`/api/brands?t=${Date.now()}`, fetchOptions)
        ])

        const [prodData, catData, brandData] = await Promise.all([
          prodRes.json(), catRes.json(), brandRes.json()
        ])

        if (prodData.success) setProducts(prodData.data)
        if (catData.success) setCategories(catData.data)
        if (brandData.success) setBrands(brandData.data)
      } catch (err) {
        console.error("Storefront retrieval error:", err)
      } finally {
        setLoading(false)
      }
    }
    loadStorefrontData()
  }, [])

  
  const filteredProducts = products.filter(p => {
    const matchCat = selectedCategory === 'all' || p.category?._id === selectedCategory
    const matchBrand = selectedBrand === 'all' || p.brand?._id === selectedBrand
    return matchCat && matchBrand
  })

  if (loading) return <Loader message="Loading store catalog..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 antialiased">
      {}
      <div className="border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md px-8 py-12 text-center space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-950/40 px-3 py-1 rounded-full border border-indigo-900/40">
          Industrial Materials Ecosystem
        </span>
        <h1 className="text-3xl font-black text-white tracking-tight sm:text-4xl">Available Product Inventory</h1>
        <p className="text-zinc-400 max-w-md mx-auto text-xs font-medium">
          Browse top-tier architectural reinforcement elements with granular item variant matrix specifications.
        </p>
      </div>

      <div className="max-w-6xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {}
        <div className="space-y-6 lg:sticky lg:top-8 h-fit">
          <div>
            <h3 className="text-xs font-black uppercase text-zinc-400 tracking-wider mb-3">Categories</h3>
            <div className="space-y-1">
              <button 
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${selectedCategory === 'all' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                All Categories
              </button>
              {categories.map(c => (
                <button 
                  key={c._id}
                  onClick={() => setSelectedCategory(c._id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${selectedCategory === c._id ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-4">
            <h3 className="text-xs font-black uppercase text-zinc-400 tracking-wider mb-3">Premium Brands</h3>
            <div className="space-y-1">
              <button 
                onClick={() => setSelectedBrand('all')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${selectedBrand === 'all' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                All Brands
              </button>
              {brands.map(b => (
                <button 
                  key={b._id}
                  onClick={() => setSelectedBrand(b._id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${selectedBrand === b._id ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map((p) => (
              <div 
                key={p._id} 
                className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex flex-col justify-between hover:border-zinc-800 transition shadow-sm group"
              >
                <div className="space-y-3">
                  {}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold">
                        {p.brand?.name || 'Generic'}
                      </span>
                      <p className="text-[9px] text-zinc-600 font-medium">By {p.manufacturer?.name || 'Unknown Manufacturer'}</p>
                    </div>
                    <span className="bg-zinc-900 text-zinc-400 border border-zinc-850 px-2 py-0.5 rounded text-[10px] font-medium">
                      {p.category?.name || 'General'}
                    </span>
                  </div>

                  {}
                  <div>
                    <h2 className="text-base font-bold text-white group-hover:text-indigo-400 transition line-clamp-1">
                      {p.name}
                    </h2>
                    <p className="text-zinc-500 text-xs mt-1 line-clamp-2 font-normal leading-relaxed">
                      {p.description || 'No supplementary description metrics declared for this structural block asset.'}
                    </p>
                  </div>
                </div>

                {}
                {p.specs && p.specs.length > 0 && (
                  <div className="border-t border-zinc-900/60 pt-4 mt-4 flex flex-wrap gap-1">
                    {p.specs.map((s: { key: string, value: string }, idx: number) => (
                      <div key={idx} className="bg-zinc-900 text-zinc-300 border border-zinc-850 px-2 py-1 rounded-md font-mono text-[10px]">
                        <span className="text-zinc-600 mr-1">{s.key}:</span>
                        <span className="font-bold text-zinc-200">{s.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="col-span-full py-16 text-center border border-dashed border-zinc-900 rounded-2xl text-zinc-500 italic text-xs">
                No active inventory configurations found matching this filter mix.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}