'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface MetaItem {
  _id: string
  name: string
}

export default function EditBrand() {
  const router = useRouter()
  const params = useParams()
  const brandId = params?.id as string

  const [categories, setCategories] = useState<MetaItem[]>([])
  const [manufacturers, setManufacturers] = useState<MetaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '', category: '', manufacturer: '', logo: '', tagline: '', website: '', about: ''
  })

  useEffect(() => {
    if (!brandId) return

    async function loadData() {
      try {
        const [catRes, mfgRes, brandRes] = await Promise.all([
          fetch(`/api/categories?t=${Date.now()}`),
          fetch(`/api/manufacturers?t=${Date.now()}`),
          fetch(`/api/brands/${brandId}?t=${Date.now()}`)
        ])
        const catJson = await catRes.json()
        const mfgJson = await mfgRes.json()
        const brandJson = await brandRes.json()

        if (catJson.success) setCategories(catJson.data)
        if (mfgJson.success) setManufacturers(mfgJson.data)
        if (brandJson.success && brandJson.data) {
          const b = brandJson.data
          setForm({
            name: b.name || '',
            category: b.category?._id || b.category || '',
            manufacturer: b.manufacturer?._id || b.manufacturer || '',
            logo: b.logo || '',
            tagline: b.tagline || '',
            website: b.website || '',
            about: b.about || ''
          })
        }
      } catch (err) {
        console.error("Failed to load brand dependencies and details:", err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [brandId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/brands/${brandId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const json = await res.json()
      if (json.success) {
        router.push('/admin/brands')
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

  if (loading) return <Loader message="Loading Brand details..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-xl mx-auto bg-zinc-900/30 border border-zinc-850 p-8 rounded-2xl space-y-6">
        <h1 className="text-xl font-black text-white">Edit Product Brand</h1>
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Brand Name *</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-zinc-400 font-bold uppercase">Category Scope Link *</label>
              <select className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-zinc-300" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
                <option value="">Select Category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-zinc-400 font-bold uppercase">Corporate Owner *</label>
              <select className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-zinc-300" value={form.manufacturer} onChange={e => setForm({...form, manufacturer: e.target.value})} required>
                <option value="">Select Manufacturer</option>
                {manufacturers.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Logo Asset Path *</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.logo} onChange={e => setForm({...form, logo: e.target.value})} required />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Tagline</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.tagline} onChange={e => setForm({...form, tagline: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Website</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.website} onChange={e => setForm({...form, website: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">About Brand</label>
            <textarea rows={3} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-zinc-300" value={form.about} onChange={e => setForm({...form, about: e.target.value})} />
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={saving} className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition disabled:opacity-50 text-xs">
              {saving ? 'Updating...' : 'Update Brand Entry'}
            </button>
            <Link href="/admin/brands" className="w-1/3 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-3 rounded-xl text-center transition">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
