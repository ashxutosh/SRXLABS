'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

export default function EditCategory() {
  const router = useRouter()
  const params = useParams()
  const categoryId = params?.id as string

  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!categoryId) return
    async function loadCategory() {
      try {
        const res = await fetch(`/api/categories/${categoryId}?t=${Date.now()}`)
        const json = await res.json()
        if (json.success && json.data) {
          setName(json.data.name)
        }
      } catch (err) {
        console.error("Failed to load category:", err)
      } finally {
        setLoading(false)
      }
    }
    loadCategory()
  }, [categoryId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/categories/${categoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      })
      const json = await res.json()
      if (json.success) {
        router.push('/admin/categories')
        router.refresh()
      } else {
        alert(`❌ Error: ${json.error}`)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      alert(`❌ Sync failure: ${errorMsg}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader message="Syncing category details..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-sm mx-auto bg-zinc-900/30 border border-zinc-850 p-6 rounded-2xl space-y-4">
        <h1 className="text-lg font-black text-white">Edit Category</h1>
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Category Title *</label>
            <input type="text" placeholder="e.g. Structural Steel" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-white" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition disabled:opacity-50">
              {saving ? 'Saving...' : 'Update Category'}
            </button>
            <Link href="/admin/categories" className="bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-3 rounded-xl text-center transition">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
