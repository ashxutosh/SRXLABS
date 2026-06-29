'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface BrandItem {
  _id: string
  name: string
  slug: string
  logo: string
  tagline?: string
}

export default function BrandsDashboard() {
  const [brands, setBrands] = useState<BrandItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`/api/brands?t=${Date.now()}`)
        const json = await res.json()
        if (json.success) setBrands(json.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleDeleteBrand = async (id: string) => {
    if (!confirm("Are you sure you want to delete this brand?")) return
    try {
      const res = await fetch(`/api/brands/${id}`, {
        method: 'DELETE'
      })
      const json = await res.json()
      if (json.success) {
        setBrands(prev => prev.filter(b => b._id !== id))
      } else {
        alert(`Failed to delete brand: ${json.error}`)
      }
    } catch (err) {
      console.error("Delete brand failure:", err)
    }
  }

  if (loading) return <Loader message="Loading Brands..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Control Plane</span>
            <h1 className="text-2xl font-black text-white mt-1">Product Brands</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/admin" className="bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition">
              Back to Dashboard
            </Link>
            <Link href="/admin/brands/new" className="bg-zinc-100 hover:bg-white text-zinc-950 px-4 py-2 rounded-xl text-xs font-bold transition">
              + New Brand
            </Link>
          </div>
        </div>

        <div className="border border-zinc-850 bg-zinc-950 rounded-2xl overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-900/40 text-zinc-500 font-bold uppercase border-b border-zinc-850">
                <th className="p-4">Brand Asset</th>
                <th className="p-4">Slug Configuration</th>
                <th className="p-4">Tagline</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-medium text-zinc-300">
              {brands.map((b) => (
                <tr key={b._id} className="hover:bg-zinc-900/10 transition">
                  <td className="p-4 flex items-center gap-3">
                    <img src={b.logo} alt="" className="w-8 h-8 rounded bg-zinc-900 object-cover border border-zinc-800" />
                    <span className="font-bold text-white text-sm">{b.name}</span>
                  </td>
                  <td className="p-4 font-mono text-zinc-500">{b.slug}</td>
                  <td className="p-4 italic text-zinc-400">{b.tagline || 'No slogan entry'}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/brands/${b._id}/edit`} className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-900/50 px-2.5 py-1.5 rounded text-[10px] font-bold transition">
                        Edit
                      </Link>
                      <button onClick={() => handleDeleteBrand(b._id)} className="bg-rose-950/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-900/40 px-2.5 py-1.5 rounded text-[10px] font-bold transition cursor-pointer">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {brands.length === 0 && (
                <tr><td colSpan={4} className="p-8 text-center text-zinc-600 italic">No brands found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}