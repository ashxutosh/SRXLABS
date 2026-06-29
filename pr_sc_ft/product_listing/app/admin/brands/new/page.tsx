'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewBrand() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [manufacturers, setManufacturers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '', category: '', manufacturer: '', logo: '', tagline: '', website: '', about: ''
  });

  useEffect(() => {
    async function loadDependencies() {
      try {
        const [catRes, mfgRes] = await Promise.all([
          fetch(`/api/categories?t=${Date.now()}`),
          fetch(`/api/manufacturers?t=${Date.now()}`)
        ]);
        const catJson = await catRes.json();
        const mfgJson = await mfgRes.json();

        if (catJson.success) setCategories(catJson.data);
        if (mfgJson.success) setManufacturers(mfgJson.data);
      } catch (err) {
        console.error("Dependency structural mapping break:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDependencies();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/brands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const json = await res.json();
    if (json.success) {
      router.push('/admin/brands');
      router.refresh();
    } else {
      alert(`❌ Error: ${json.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-xl mx-auto bg-zinc-900/30 border border-zinc-850 p-8 rounded-2xl space-y-6">
        <h1 className="text-xl font-black text-white">Map New Product Brand</h1>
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
          <button type="submit" disabled={loading} className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition disabled:opacity-50 text-xs">
            {loading ? 'Syncing Schema Dependents...' : 'Commit Brand Entry'}
          </button>
        </form>
      </div>
    </div>
  );
}