'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

export default function EditAttribute() {
  const router = useRouter()
  const params = useParams()
  const attributeId = params?.id as string

  const [name, setName] = useState('')
  const [unit, setUnit] = useState('')
  const [rawOptions, setRawOptions] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!attributeId) return

    async function loadAttribute() {
      try {
        const res = await fetch(`/api/attributes/${attributeId}?t=${Date.now()}`)
        const json = await res.json()
        if (json.success && json.data) {
          setName(json.data.name || '')
          setUnit(json.data.unit || '')
          if (Array.isArray(json.data.options)) {
            setRawOptions(json.data.options.join(', '))
          }
        }
      } catch (err) {
        console.error("Failed to load attribute details:", err)
      } finally {
        setLoading(false)
      }
    }
    loadAttribute()
  }, [attributeId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const optionsArray = rawOptions.split(',').map(o => o.trim()).filter(Boolean)

    try {
      const res = await fetch(`/api/attributes/${attributeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, unit: unit || null, options: optionsArray })
      })
      const json = await res.json()
      if (json.success) {
        router.push('/admin/attributes')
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

  if (loading) return <Loader message="Syncing attribute details..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-md mx-auto bg-zinc-900/30 border border-zinc-850 p-6 rounded-2xl space-y-4">
        <h1 className="text-lg font-black text-white">Edit Global Attribute</h1>
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Attribute Title *</label>
            <input type="text" placeholder="e.g. Diameter" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-white" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Unit</label>
            <input type="text" placeholder="e.g. mm" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none font-mono text-white" value={unit} onChange={e => setUnit(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Seed Sizing Chips (Comma Separated)</label>
            <input type="text" placeholder="8mm, 10mm, 12mm" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none font-mono text-indigo-400" value={rawOptions} onChange={e => setRawOptions(e.target.value)} />
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={saving} className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition disabled:opacity-50">
              {saving ? 'Updating...' : 'Update Schema Node'}
            </button>
            <Link href="/admin/attributes" className="w-1/3 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-4 py-3 rounded-xl text-center transition">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
