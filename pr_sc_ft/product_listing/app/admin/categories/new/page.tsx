'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewCategory() {
  const router = useRouter();
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    const json = await res.json();
    if (json.success) {
      router.push('/admin/categories');
      router.refresh();
    } else {
      alert(`❌ Error: ${json.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-12">
      <div className="max-w-sm mx-auto bg-zinc-900/30 border border-zinc-850 p-6 rounded-2xl space-y-4">
        <h1 className="text-lg font-black text-white">Create Category</h1>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <input type="text" placeholder="e.g. Structural Steel" className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl outline-none text-white" value={name} onChange={e => setName(e.target.value)} required />
          <button type="submit" className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold p-3 rounded-xl transition">Deploy Category</button>
        </form>
      </div>
    </div>
  );
}