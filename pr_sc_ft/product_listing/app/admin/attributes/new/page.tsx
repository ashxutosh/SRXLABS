'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewAttribute() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('')
  const [rawOptions, setRawOptions] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const optionsArray = rawOptions.split(',').map(o => o.trim()).filter(Boolean)

    const res = await fetch('/api/attributes', {
      method: 'POST',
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
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-md mx-auto bg-zinc-900/30 border border-zinc-850 p-6 rounded-2xl space-y-4">
        <h1 className="text-lg font-black text-white">Build Global Attribute Row</h1>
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
            <label className="text-zinc-400 font-bold uppercase">Initial Seed Sizing Chips (Comma Separated)</label>
            <input type="text" placeholder="8mm, 10mm, 12mm" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none font-mono text-indigo-400" value={rawOptions} onChange={e => setRawOptions(e.target.value)} />
          </div>
          <button type="submit" className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition">Deploy Schema Node</button>
        </form>
      </div>
    </div>
  )
}