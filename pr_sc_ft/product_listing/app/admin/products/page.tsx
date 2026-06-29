'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface ProductSummary {
  _id: string
  name: string
  image: string
  price: { min: number, max: number }
  isActive: boolean
  isFeatured: boolean
  variants: unknown[]
  tags: string[]
}

export default function AdminInventoryDashboard() {
  const [products, setProducts] = useState<ProductSummary[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  
  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await fetch(`/api/products?t=${Date.now()}`) 
        const json = await res.json()
        if (json.success && Array.isArray(json.data)) {
          setProducts(json.data)
        } else if (Array.isArray(json)) {
          setProducts(json)
        }
      } catch (err) {
        console.error("Failed executing catalog aggregation query:", err)
      } finally {
        setLoading(false)
      }
    }
    loadCatalog()
  }, [])

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus })
      })
      const json = await res.json()
      if (json.success) {
        setProducts(prev => prev.map(p => p._id === id ? { ...p, isActive: !currentStatus } : p))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product? All its associated variants will be permanently removed.")) return
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      })
      const json = await res.json()
      if (json.success) {
        setProducts(prev => prev.filter(p => p._id !== id))
      } else {
        alert(`Failed to delete: ${json.error}`)
      }
    } catch (err) {
      console.error("Delete operation failure:", err)
    }
  }

  
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  )

  if (loading) return <Loader message="Loading Live Product Ledger..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 antialiased py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-800 pb-6 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Control Plane</span>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">Catalog Master Index</h1>
          </div>
          <Link href="/admin/products/new" className="bg-zinc-100 hover:bg-white text-zinc-950 px-5 py-3 rounded-xl text-xs font-bold tracking-wide shadow-md transition-all">
            + Provision New Product
          </Link>
        </div>

        {}
        <div className="flex gap-4">
          <input 
            type="text"
            className="w-full max-w-md border border-zinc-850 bg-zinc-900/40 px-4 py-2.5 rounded-xl text-xs text-zinc-200 outline-none focus:border-zinc-700 font-medium placeholder-zinc-600 backdrop-blur-sm"
            placeholder="Filter catalog entries by title or tags array..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="bg-zinc-950 border border-zinc-850 rounded-xl px-4 flex items-center text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Count: {filteredProducts.length} Items Loaded
          </div>
        </div>

        {}
        <div className="border border-zinc-850 bg-zinc-950 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-900/40 text-zinc-500 font-bold uppercase border-b border-zinc-850 tracking-wider">
                  <th className="p-4">Reference Identity</th>
                  <th className="p-4">Price Spectrum Spread</th>
                  <th className="p-4">Cartesian Matrix Volume</th>
                  <th className="p-4">Visibility State</th>
                  <th className="p-4 text-right">Administrative Execution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-medium text-zinc-300">
                {filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-zinc-900/10 transition">
                    
                    {}
                    <td className="p-4 flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {p.image ? (
                          <img src={p.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[9px] font-mono text-zinc-600">Null</span>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <span className="block text-white font-bold tracking-tight text-sm">{p.name}</span>
                        <span className="block text-[10px] font-mono text-zinc-600">{p._id}</span>
                      </div>
                    </td>

                    {}
                    <td className="p-4 font-mono">
                      <div className="text-emerald-400 font-bold text-xs">
                        ₹{p.price?.min?.toLocaleString('en-IN')} — ₹{p.price?.max?.toLocaleString('en-IN')}
                      </div>
                      <span className="text-[9px] text-zinc-600 uppercase font-sans tracking-wide block mt-0.5">Floor-to-Ceiling Bound</span>
                    </td>

                    {}
                    <td className="p-4">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-850 font-mono text-[10px] text-zinc-400 font-bold">
                        {p.variants?.length || 0} Dynamic SKUs
                      </span>
                    </td>

                    {}
                    <td className="p-4">
                      <button 
                        type="button" 
                        onClick={() => handleToggleActive(p._id, p.isActive)}
                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold tracking-wide uppercase transition ${
                          p.isActive 
                            ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-400' 
                            : 'bg-rose-950/20 border-rose-900/40 text-rose-400/80'
                        }`}
                      >
                        {p.isActive ? '● Live' : '○ Offline'}
                      </button>
                      {p.isFeatured && (
                        <span className="ml-2 bg-indigo-950 border border-indigo-800 text-indigo-400 text-[9px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider">
                          ★ Starred
                        </span>
                      )}
                    </td>

                    {}
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Link 
                          href={`/products/${p._id}`} 
                          target="_blank"
                          className="bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 border border-zinc-800 px-3 py-1.5 text-[11px] font-bold rounded-lg transition"
                        >
                          View Live
                        </Link>
                        <Link 
                          href={`/admin/products/${p._id}/edit`} 
                          className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-900/50 hover:border-indigo-500 px-3 py-1.5 text-[11px] font-bold rounded-lg transition shadow-sm"
                        >
                          Edit Config
                        </Link>
                        <button 
                          onClick={() => handleDeleteProduct(p._id)}
                          className="bg-rose-950/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-900/40 hover:border-rose-500 px-3 py-1.5 text-[11px] font-bold rounded-lg transition shadow-sm cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
                
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-zinc-600 italic font-medium">
                      No inventory assets match your current search profile query.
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