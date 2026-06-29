'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface VariantItem {
  _id: string
  sku: string
  combination: Record<string, string>
  isActive: boolean
  parentProduct: {
    _id: string
    name: string
  }
}

interface ProductListItem {
  _id: string
  name: string
  variants?: Array<{
    _id: string
    sku: string
    combination: Record<string, string> | Map<string, string>
    isActive?: boolean
  }>
}

export default function VariantsDashboard() {
  const [variants, setVariants] = useState<VariantItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`/api/products?t=${Date.now()}`)
        const json = await res.json()
        if (json.success && Array.isArray(json.data)) {
          const list: VariantItem[] = []
          json.data.forEach((p: ProductListItem) => {
            if (Array.isArray(p.variants)) {
              p.variants.forEach(v => {
                list.push({
                  _id: v._id,
                  sku: v.sku,
                  combination: v.combination instanceof Map ? Object.fromEntries(v.combination) : v.combination,
                  isActive: v.isActive !== false,
                  parentProduct: {
                    _id: p._id,
                    name: p.name
                  }
                })
              })
            }
          })
          setVariants(list)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) return <Loader message="Fetching live DB variants..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Inventory Index</span>
            <h1 className="text-2xl font-black text-white mt-1">Generated Product Variants</h1>
          </div>
          <Link href="/admin" className="bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition">
            Back to Dashboard
          </Link>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-900/50 text-zinc-500 font-bold uppercase border-b border-zinc-850 tracking-wider">
                  <th className="p-4">SKU Code</th>
                  <th className="p-4">Parent Product</th>
                  <th className="p-4">Configuration Spec</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-medium text-zinc-300">
                {variants.map(v => (
                  <tr key={v._id} className="hover:bg-zinc-900/20 transition">
                    <td className="p-4 font-mono text-white text-[11px]">{v.sku}</td>
                    <td className="p-4">
                      <Link href={`/admin/products/${v.parentProduct._id}/edit`} className="hover:underline hover:text-indigo-400">
                        {v.parentProduct.name}
                      </Link>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(v.combination || {}).map(([key, val]) => (
                          <span key={key} className="bg-zinc-900 border border-zinc-800 rounded px-1.5 py-0.5 text-[10px] text-zinc-400 font-mono">
                            {key}: {val}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${v.isActive ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50' : 'bg-rose-950/20 text-rose-400 border border-rose-900/40'}`}>
                        {v.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                  </tr>
                ))}
                {variants.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-zinc-650 italic">
                      No variant configurations registered in MongoDB. Go to Products to generate SKU grids.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
