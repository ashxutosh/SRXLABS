'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface MetaItem {
  _id: string
  name: string
}

export default function EditManufacturer() {
  const router = useRouter()
  const params = useParams()
  const manufacturerId = params?.id as string

  const [categories, setCategories] = useState<MetaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', shortName: '', category: '', logo: '',
    description: '', website: '', country: 'India',
    contactEmail: '', contactPhone: '', address: '', establishedYear: 2026
  })

  useEffect(() => {
    if (!manufacturerId) return

    async function loadData() {
      try {
        const [catRes, mfgRes] = await Promise.all([
          fetch(`/api/categories?t=${Date.now()}`),
          fetch(`/api/manufacturers/${manufacturerId}?t=${Date.now()}`)
        ])
        const catJson = await catRes.json()
        const mfgJson = await mfgRes.json()

        if (catJson.success) setCategories(catJson.data)
        if (mfgJson.success && mfgJson.data) {
          const m = mfgJson.data
          setForm({
            name: m.name || '',
            shortName: m.shortName || '',
            category: m.category?._id || m.category || '',
            logo: m.logo || '',
            description: m.description || '',
            website: m.website || '',
            country: m.country || 'India',
            contactEmail: m.contactEmail || '',
            contactPhone: m.contactPhone || '',
            address: m.address || '',
            establishedYear: m.establishedYear || 2026
          })
        }
      } catch (err) {
        console.error("Failed to load manufacturer details:", err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [manufacturerId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/manufacturers/${manufacturerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const json = await res.json()
      if (json.success) {
        router.push('/admin/manufacturer')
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

  if (loading) return <Loader message="Loading details..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-xl mx-auto bg-zinc-900/30 border border-zinc-850 p-8 rounded-2xl space-y-6">
        <h1 className="text-xl font-black text-white">Edit Corporate Manufacturer</h1>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-zinc-400 font-bold uppercase">Company Name *</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Short Code *</label>
            <input type="text" placeholder="TATA" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.shortName} onChange={e => setForm({...form, shortName: e.target.value})} required />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Assigned Category *</label>
            <select className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-zinc-300" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
              <option value="">Select Category Match</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-zinc-400 font-bold uppercase">Logo Image Resource URL *</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.logo} onChange={e => setForm({...form, logo: e.target.value})} required />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-zinc-400 font-bold uppercase">Company Description</label>
            <textarea rows={3} className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-zinc-300" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Website</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.website} onChange={e => setForm({...form, website: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Country *</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.country} onChange={e => setForm({...form, country: e.target.value})} required />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Contact Email</label>
            <input type="email" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.contactEmail} onChange={e => setForm({...form, contactEmail: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Contact Phone</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.contactPhone} onChange={e => setForm({...form, contactPhone: e.target.value})} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-zinc-400 font-bold uppercase">Address</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Established Year</label>
            <input type="number" min="1700" max="2026" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none font-mono" value={form.establishedYear} onChange={e => setForm({...form, establishedYear: Number(e.target.value)})} />
          </div>
          <div className="sm:col-span-2 flex gap-4 mt-2">
            <button type="submit" disabled={saving} className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition disabled:opacity-50">
              {saving ? 'Updating...' : 'Update Profile'}
            </button>
            <Link href="/admin/manufacturer" className="w-1/3 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-3 rounded-xl text-center transition">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
