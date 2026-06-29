'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface CategoryItem {
  _id: string
  name: string
  slug: string
}

export default function CategoriesDashboard() {
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`/api/categories?t=${Date.now()}`)
        const json = await res.json()
        if (json.success) setCategories(json.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE'
      })
      const json = await res.json()
      if (json.success) {
        setCategories(prev => prev.filter(c => c._id !== id))
      } else {
        alert(`Failed to delete category: ${json.error}`)
      }
    } catch (err) {
      console.error("Delete category failure:", err)
    }
  }

  if (loading) return <Loader message="Loading categories..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Control Plane</span>
            <h1 className="text-2xl font-black text-white mt-1">Categories</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/admin" className="bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition">
              Back to Dashboard
            </Link>
            <Link href="/admin/categories/new" className="bg-zinc-100 hover:bg-white text-zinc-950 px-4 py-2 rounded-xl text-xs font-bold transition">
              + New Category
            </Link>
          </div>
        </div>

        <div className="border border-zinc-850 bg-zinc-950 rounded-2xl divide-y divide-zinc-900 text-xs p-2">
          {categories.map(c => (
            <div key={c._id} className="p-3 flex justify-between items-center text-zinc-300">
              <div>
                <span className="font-sans font-bold text-white text-sm">{c.name}</span>
                <span className="font-mono text-zinc-600 ml-2">/{c.slug}</span>
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/categories/${c._id}/edit`} className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-900/50 px-2.5 py-1 rounded text-[10px] font-bold font-sans transition">
                  Edit
                </Link>
                <button onClick={() => handleDeleteCategory(c._id)} className="bg-rose-950/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-900/40 px-2.5 py-1 rounded text-[10px] font-bold font-sans transition cursor-pointer">
                  Delete
                </button>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="p-8 text-center text-zinc-600 italic">No categories found.</div>
          )}
        </div>
      </div>
    </div>
  )
}