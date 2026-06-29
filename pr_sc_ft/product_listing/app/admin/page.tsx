'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface CategoryItem {
  _id: string
}

interface BrandItem {
  _id: string
}

interface ManufacturerItem {
  _id: string
}

interface AttributeItem {
  _id: string
}

interface VariantItem {
  _id: string
}

interface ProductItem {
  _id: string
  variants?: VariantItem[]
}

interface DashboardStats {
  products: number
  brands: number
  manufacturers: number
  attributes: number
  categories: number
  variants: number
}

export default function AdminDashboardHome() {
  const [stats, setStats] = useState<DashboardStats>({
    products: 0,
    brands: 0,
    manufacturers: 0,
    attributes: 0,
    categories: 0,
    variants: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const [prodRes, brandRes, mfgRes, attrRes, catRes] = await Promise.all([
          fetch(`/api/products?t=${Date.now()}`),
          fetch(`/api/brands?t=${Date.now()}`),
          fetch(`/api/manufacturers?t=${Date.now()}`),
          fetch(`/api/attributes?t=${Date.now()}`),
          fetch(`/api/categories?t=${Date.now()}`)
        ])

        const [prods, brands, mfgs, attrs, cats] = await Promise.all([
          prodRes.json(),
          brandRes.json(),
          mfgRes.json(),
          attrRes.json(),
          catRes.json()
        ])

        let variantCount = 0
        if (prods.success && Array.isArray(prods.data)) {
          prods.data.forEach((p: ProductItem) => {
            if (Array.isArray(p.variants)) {
              variantCount += p.variants.length
            }
          })
        }

        setStats({
          products: prods.success && Array.isArray(prods.data) ? prods.data.length : 0,
          brands: brands.success && Array.isArray(brands.data) ? brands.data.length : 0,
          manufacturers: mfgs.success && Array.isArray(mfgs.data) ? mfgs.data.length : 0,
          attributes: attrs.success && Array.isArray(attrs.data) ? attrs.data.length : 0,
          categories: cats.success && Array.isArray(cats.data) ? cats.data.length : 0,
          variants: variantCount
        })
      } catch (err) {
        console.error("Failed to load dashboard metrics:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const adminOptions = [
    {
      name: "Categories",
      link: "/admin/categories",
      count: stats.categories,
      description: "Define taxonomy classification bounds and slug routes for home layout navigation",
      color: "border-rose-900/40 hover:border-rose-600 text-rose-400 bg-rose-950/5"
    },
    {
      name: "Manufacturer",
      link: "/admin/manufacturer",
      count: stats.manufacturers,
      description: "Establish and configure factory corporate accounts, logos, countries and established dates",
      color: "border-orange-900/40 hover:border-orange-600 text-orange-400 bg-orange-950/5"
    },
    {
      name: "Brands",
      link: "/admin/brands",
      count: stats.brands,
      description: "Link market brand identity nodes back to corporate parent manufacturers and categories",
      color: "border-emerald-900/40 hover:border-emerald-600 text-emerald-400 bg-emerald-950/5"
    },
    {
      name: "Attributes",
      link: "/admin/attributes",
      count: stats.attributes,
      description: "Define global material dimension columns (e.g. Diameter, Length) and selectable chips",
      color: "border-purple-900/40 hover:border-purple-600 text-purple-400 bg-purple-950/5"
    },
    {
      name: "Products",
      link: "/admin/products",
      count: stats.products,
      description: "Manage global catalog entries, specs matrix, active visibility status and variation items",
      color: "border-indigo-900/40 hover:border-indigo-600 text-indigo-400 bg-indigo-950/5"
    },
    {
      name: "Variants",
      link: "/admin/variants",
      count: stats.variants,
      description: "Inspect specific material combinations, generated codes, and individual listing parameters",
      color: "border-blue-900/40 hover:border-blue-600 text-blue-400 bg-blue-950/5"
    }
  ]

  if (loading) return <Loader message="Loading Command Central..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 antialiased py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        
        <div className="border-b border-zinc-800 pb-6 flex justify-between items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Control Plane</span>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">Administration Portal</h1>
          </div>
          <Link href="/" className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-4 py-2.5 rounded-xl text-xs font-bold transition">
            ← Home
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          {adminOptions.map((opt, idx) => (
            <Link 
              key={idx} 
              href={opt.link} 
              className={`p-6 border rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-300 hover:scale-[1.005] ${opt.color}`}
            >
              <div className="space-y-1">
                <span className="text-lg font-bold text-white tracking-tight">{opt.name}</span>
                <p className="text-zinc-400 text-xs leading-relaxed max-w-xl">{opt.description}</p>
              </div>
              <div className="flex items-center gap-4 self-end sm:self-auto">
                <span className="text-2xl font-black font-mono tracking-tight">{opt.count}</span>
                <div className="w-8 h-8 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center text-zinc-400 text-xs font-bold">
                  →
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </div>
  )
}
