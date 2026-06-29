'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewManufacturer() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '', shortName: '', category: '', logo: '',
    description: '', website: '', country: 'India',
    contactEmail: '', contactPhone: '', address: '', establishedYear: 2026
  });

  useEffect(() => {
    async function loadDependencies() {
      try {
        const res = await fetch(`/api/categories?t=${Date.now()}`);
        const json = await res.json();
        if (json.success) setCategories(json.data);
      } catch (err) {
        console.error("Dependency fallback collection break:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDependencies();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/manufacturers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const json = await res.json();
    if (json.success) {
      router.push('/admin/manufacturer');
      router.refresh();
    } else {
      alert(`❌ Error: ${json.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-xl mx-auto bg-zinc-900/30 border border-zinc-850 p-8 rounded-2xl space-y-6">
        <h1 className="text-xl font-black text-white">Provision Corporate Manufacturer</h1>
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
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Country *</label>
            <input type="text" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none" value={form.country} onChange={e => setForm({...form, country: e.target.value})} required />
          </div>
          <div className="space-y-1">
            <label className="text-zinc-400 font-bold uppercase">Established Year</label>
            <input type="number" min="1700" max="2026" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none font-mono" value={form.establishedYear} onChange={e => setForm({...form, establishedYear: Number(e.target.value)})} />
          </div>
          <button type="submit" disabled={loading} className="sm:col-span-2 mt-2 bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition disabled:opacity-50">
            {loading ? 'Fetching Context Fields...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}