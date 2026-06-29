'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface AttributeItem {
  _id: string
  name: string
  slug: string
  unit?: string | null
  options?: string[]
}

export default function AttributesDashboard() {
  const [attributes, setAttributes] = useState<AttributeItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadFromDatabase() {
      try {
        const res = await fetch(`/api/attributes?t=${Date.now()}`)
        const json = await res.json()
        if (json.success) {
          setAttributes(json.data)
        } else {
          console.error("Database query rejected:", json.error)
        }
      } catch (err) {
        console.error("Failed to connect to attributes API endpoint:", err)
      } finally {
        setLoading(false)
      }
    }
    loadFromDatabase()
  }, [])

  const handleDeleteAttribute = async (id: string) => {
    if (!confirm("Are you sure you want to delete this attribute?")) return
    try {
      const res = await fetch(`/api/attributes/${id}`, {
        method: 'DELETE'
      })
      const json = await res.json()
      if (json.success) {
        setAttributes(prev => prev.filter(a => a._id !== id))
      } else {
        alert(`Failed to delete attribute: ${json.error}`)
      }
    } catch (err) {
      console.error("Delete attribute failure:", err)
    }
  }

  if (loading) return <Loader message="Fetching live DB schema attributes..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-2xl mx-auto space-y-6">
        
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Schema Engine</span>
            <h1 className="text-2xl font-black text-white mt-1">Global Variant Attributes</h1>
          </div>
          <div className="flex gap-2">
            <Link href="/admin" className="bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition">
              Back to Dashboard
            </Link>
            <Link href="/admin/attributes/new" className="bg-zinc-100 hover:bg-white text-zinc-950 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm">
              + New Attribute
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          {attributes.map((attr) => (
            <div key={attr._id} className="p-4 bg-zinc-900/20 border border-zinc-850 rounded-xl flex flex-col gap-2 text-xs backdrop-blur-sm">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-white text-sm">
                  {attr.name}{' '}
                  {attr.unit && (
                    <span className="text-zinc-500 font-mono font-normal text-[11px]">({attr.unit})</span>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-zinc-600 font-mono text-[10px]">slug: {attr.slug}</span>
                  <div className="flex gap-1.5">
                    <Link href={`/admin/attributes/${attr._id}/edit`} className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-900/50 px-2 py-0.5 rounded text-[10px] font-sans font-bold transition">
                      Edit
                    </Link>
                    <button onClick={() => handleDeleteAttribute(attr._id)} className="bg-rose-950/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-900/40 px-2 py-0.5 rounded text-[10px] font-sans font-bold transition cursor-pointer">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-1.5 pt-1">
                {attr.options && attr.options.map((opt: string, idx: number) => (
                  <span key={idx} className="bg-zinc-950 text-zinc-400 border border-zinc-900 font-mono px-2 py-0.5 rounded text-[10px]">
                    {opt}
                  </span>
                ))}
                {(!attr.options || attr.options.length === 0) && (
                  <span className="text-zinc-600 italic text-[11px]">No variant options configured</span>
                )}
              </div>
            </div>
          ))}

          {attributes.length === 0 && (
            <div className="text-center py-12 border border-dashed border-zinc-800 rounded-2xl text-zinc-500 italic text-xs">
              No custom structural schema attributes found in MongoDB. Click &quot,+ New Attribute&quot, to seed one.
            </div>
          )}
        </div>

      </div>
    </div>
  )
}