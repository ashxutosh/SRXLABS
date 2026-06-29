'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Loader from '@/app/components/Loader'

interface MetaItem { 
  _id: string 
  name: string 
  options?: string[] 
  manufacturer?: { _id: string, name: string }
}

interface VariantResponseItem {
  sku: string
  combination: Record<string, string> | Map<string, string>
}

export default function EditProductForm() {
  const router = useRouter()
  const params = useParams()
  const productId = params?.id as string

  const [categories, setCategories] = useState<MetaItem[]>([])
  const [brands, setBrands] = useState<MetaItem[]>([])
  const [allAttributes, setAllAttributes] = useState<MetaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  
  const [form, setForm] = useState({
    name: '',
    category: '',
    brand: '',
    manufacturerId: '',   
    manufacturerName: '', 
    image: '',
    price: { min: 0, max: 0 },
    isFeatured: false,
    isActive: true,
    tags: '',
    description: '',
  })

  const [specifications, setSpecifications] = useState<Array<{ key: string, value: string }>>([])
  const [activeAttributeNames, setActiveAttributeNames] = useState<string[]>([])
  const [selectedValues, setSelectedValues] = useState<Record<string, string[]>>({})
  const [newOptions, setNewOptions] = useState<Record<string, string>>({})
  
  const [newAttributeRoot, setNewAttributeRoot] = useState({ name: '', unit: '' })
  const [creatingAttribute, setCreatingAttribute] = useState(false)
  
  const [variants, setVariants] = useState<Array<{ combination: Record<string, string>, sku: string, price?: number, stock?: number }>>([])
  const [initialLoadDone, setInitialLoadDone] = useState(false)

  
  useEffect(() => {
    if (!productId) return

    async function loadData() {
      try {
        
        const [catRes, brandRes, attrRes, prodRes] = await Promise.all([
          fetch(`/api/categories?t=${Date.now()}`),
          fetch(`/api/brands?t=${Date.now()}`),
          fetch(`/api/attributes?t=${Date.now()}`),
          fetch(`/api/products?id=${productId}&t=${Date.now()}`)
        ])

        const [cats, brs, attrs, prodData] = await Promise.all([
          catRes.json(),
          brandRes.json(),
          attrRes.json(),
          prodRes.json()
        ])

        if (cats.success) setCategories(cats.data)
        if (brs.success) setBrands(brs.data)
        if (attrs.success) setAllAttributes(attrs.data)

        if (prodData.success && prodData.data) {
          const p = prodData.data
          
          setForm({
            name: p.name || '',
            category: p.category?._id || p.category || '',
            brand: p.brand?._id || p.brand || '',
            manufacturerId: p.manufacturer?._id || p.manufacturer || '',
            manufacturerName: p.manufacturer?.name || '',
            image: p.image || '',
            price: p.priceRange || p.price || { min: 0, max: 0 },
            isFeatured: !!p.isFeatured,
            isActive: p.isActive !== false,
            tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
            description: p.about || p.description || '',
          })

          
          if (Array.isArray(p.specs)) {
            setSpecifications(p.specs)
          } else if (p.specification) {
            const specList = Object.entries(p.specification).map(([key, value]) => ({
              key,
              value: String(value)
            }))
            setSpecifications(specList)
          }

          
          const activeAttrs = Array.isArray(p.attributeSequence) 
            ? p.attributeSequence.map((a: unknown) => {
                if (typeof a === 'object' && a !== null && 'name' in a) {
                  return String((a as { name: string }).name)
                }
                const found = attrs.data.find((ad: MetaItem) => ad._id === String(a))
                return found ? found.name : String(a)
              })
            : []
          setActiveAttributeNames(activeAttrs)

          
          const initialSelectedValues: Record<string, string[]> = {}
          if (Array.isArray(p.variants)) {
            p.variants.forEach((v: VariantResponseItem) => {
              const combo = v.combination instanceof Map ? Object.fromEntries(v.combination) : v.combination
              Object.entries(combo || {}).forEach(([key, val]) => {
                if (typeof val === 'string') {
                  if (!initialSelectedValues[key]) {
                    initialSelectedValues[key] = []
                  }
                  if (!initialSelectedValues[key].includes(val)) {
                    initialSelectedValues[key].push(val)
                  }
                }
              })
            })
            setSelectedValues(initialSelectedValues)
            
            
            setVariants(p.variants.map((v: VariantResponseItem) => ({
              combination: v.combination instanceof Map ? Object.fromEntries(v.combination) : v.combination,
              sku: v.sku,
            })))
          }
        }
        setInitialLoadDone(true)
      } catch (err) {
        console.error("Critical edit form initialization failure:", err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [productId])

  const handleBrandChange = (brandId: string) => {
    const selectedBrand = brands.find(b => b._id === brandId)
    if (selectedBrand && selectedBrand.manufacturer) {
      const mfg = selectedBrand.manufacturer
      setForm(prev => ({
        ...prev,
        brand: brandId,
        manufacturerId: mfg._id,
        manufacturerName: mfg.name
      }))
    } else {
      setForm(prev => ({ ...prev, brand: brandId, manufacturerId: '', manufacturerName: '' }))
    }
  }

  const handleCreateRootAttribute = async () => {
    if (!newAttributeRoot.name.trim()) return
    setCreatingAttribute(true)
    try {
      const res = await fetch('/api/attributes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAttributeRoot)
      })
      const result = await res.json()
      if (result.success) {
        setAllAttributes(prev => [...prev, result.data])
        setActiveAttributeNames(prev => [...prev, result.data.name])
        setNewAttributeRoot({ name: '', unit: '' })
      } else {
        alert(`Failed creating attribute: ${result.error}`)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setCreatingAttribute(false)
    }
  }

  
  useEffect(() => {
    if (!initialLoadDone) return
    const activeKeys = activeAttributeNames.filter(k => selectedValues[k] && selectedValues[k].length > 0)
    if (activeKeys.length === 0) {
      const timer = setTimeout(() => {
        setVariants([])
      }, 0)
      return () => clearTimeout(timer)
    }

    const generateCombinations = (index: number, current: Record<string, string>): Record<string, string>[] => {
      if (index === activeKeys.length) return [current]
      const key = activeKeys[index]
      const values = selectedValues[key] || []
      let results: Record<string, string>[] = []
      for (const val of values) {
        results = results.concat(generateCombinations(index + 1, { ...current, [key]: val }))
      }
      return results
    }

    const matrix = generateCombinations(0, {})
    
    
    const timer = setTimeout(() => {
      setVariants(matrix.map(combo => {
        const combinationString = Object.values(combo).join('-').toUpperCase()
        const defaultSku = `${form.name.toUpperCase().replace(/\s+/g, '-') || 'PROD'}-${combinationString}`
        
        return {
          combination: combo,
          sku: defaultSku
        }
      }))
    }, 0)

    return () => clearTimeout(timer)
  }, [selectedValues, activeAttributeNames, form.name, initialLoadDone])

  const addSpecRow = () => setSpecifications([...specifications, { key: '', value: '' }])
  const updateSpecRow = (idx: number, field: 'key' | 'value', val: string) => {
    const updated = [...specifications]
    updated[idx][field] = val
    setSpecifications(updated)
  }
  const removeSpecRow = (idx: number) => setSpecifications(specifications.filter((_, i) => i !== idx))

  const handleAttributeTypeToggle = (name: string, checked: boolean) => {
    if (checked) {
      setActiveAttributeNames(prev => [...prev, name])
    } else {
      setActiveAttributeNames(prev => prev.filter(n => n !== name))
      setSelectedValues(prev => {
        const copy = { ...prev }
        delete copy[name]
        return copy
      })
    }
  }

  const handleValueCheckboxChange = (attrName: string, option: string, checked: boolean) => {
    setSelectedValues(prev => {
      const currentOpts = prev[attrName] || []
      return { ...prev, [attrName]: checked ? [...currentOpts, option] : currentOpts.filter(o => o !== option) }
    })
  }

  const addNewOptionInline = (attrId: string, attrName: string) => {
    const optionText = newOptions[attrId]?.trim()
    if (!optionText) return
    setAllAttributes(prev => prev.map(attr => attr._id === attrId ? { ...attr, options: [...(attr.options || []), optionText] } : attr))
    handleValueCheckboxChange(attrName, optionText, true)
    setNewOptions(prev => ({ ...prev, [attrId]: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const tagsArray = form.tags.split(',').map(t => t.trim()).filter(Boolean)

    const finalPayload = {
      name: form.name,
      category: form.category,
      brand: form.brand,
      manufacturer: form.manufacturerId, 
      image: form.image,
      price: form.price,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      tags: tagsArray,
      specificationList: specifications.filter(s => s.key && s.value),
      attributeSequence: activeAttributeNames,
      variants
    }

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalPayload)
      })
      
      const result = await res.json()
      if (result.success) {
        alert("🎉 Product updated successfully!")
        router.push('/admin/products')
        router.refresh()
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      alert(`❌ Sync failure: ${errorMsg}`)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader message="Syncing product data..." />

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 antialiased selection:bg-zinc-800 selection:text-white py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        
        {}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-zinc-800 pb-8 mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Inventory Core</span>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">Edit Catalog Config</h1>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center space-x-3 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl cursor-pointer hover:bg-zinc-800/50 transition">
              <input type="checkbox" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-indigo-500 focus:ring-0 focus:ring-offset-0" />
              <span className="text-xs font-semibold tracking-wide text-zinc-300">Live Status</span>
            </label>
            <label className="flex items-center space-x-3 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl cursor-pointer hover:bg-zinc-800/50 transition">
              <input type="checkbox" checked={form.isFeatured} onChange={e => setForm({...form, isFeatured: e.target.checked})} className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-indigo-500 focus:ring-0 focus:ring-offset-0" />
              <span className="text-xs font-semibold tracking-wide text-zinc-300">Featured Asset</span>
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {}
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-2xl space-y-6 backdrop-blur-sm">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">01 / Structural Definitions</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Product Display Name</label>
                <input type="text" className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm text-white font-medium outline-none focus:border-zinc-700 transition" placeholder="Enter clean descriptive title..." value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Category Track</label>
                <select className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm text-zinc-300 outline-none focus:border-zinc-700 transition appearance-none" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
                  <option value="" className="bg-zinc-950">Select Category</option>
                  {categories.map(c => <option key={c._id} value={c._id} className="bg-zinc-950">{c.name}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Brand Mapping</label>
                <select className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm text-zinc-300 outline-none focus:border-zinc-700 transition appearance-none" value={form.brand} onChange={e => handleBrandChange(e.target.value)} required>
                  <option value="" className="bg-zinc-950">Select Brand</option>
                  {brands.map(b => <option key={b._id} value={b._id} className="bg-zinc-950">{b.name}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wide text-zinc-500 uppercase">Manufacturer Entity (Linked)</label>
                <div className="w-full border border-zinc-800/50 bg-zinc-900/30 px-4 py-3 rounded-xl text-sm text-zinc-400 font-semibold select-none italic">
                  {form.manufacturerName || 'Awaiting Brand Connection...'}
                </div>
              </div>
            </div>
          </div>

          {}
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-2xl space-y-6 backdrop-blur-sm">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">02 / Pricing & Resources</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Floor Price (Min INR)</label>
                <input type="number" className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm font-mono focus:border-zinc-700 outline-none" placeholder="₹ Min" value={form.price.min || ''} onChange={e => setForm({...form, price: { ...form.price, min: Number(e.target.value) }})} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Ceiling Price (Max INR)</label>
                <input type="number" className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm font-mono focus:border-zinc-700 outline-none" placeholder="₹ Max" value={form.price.max || ''} onChange={e => setForm({...form, price: { ...form.price, max: Number(e.target.value) }})} required />
              </div>
              <div className="space-y-1.5 md:col-span-1">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Media Link Resource</label>
                <input type="text" className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm focus:border-zinc-700 outline-none" placeholder="https://cdn.assets..." value={form.image} onChange={e => setForm({...form, image: e.target.value})} required />
              </div>
            </div>
          </div>

          {}
          <div className="bg-zinc-900/40 border border-zinc-800/80 p-6 rounded-2xl space-y-6 backdrop-blur-sm">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">03 / Tech Matrix & Metadata</h2>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Search Filter Tags (Comma Separated)</label>
              <input type="text" className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-xs font-mono text-indigo-300 placeholder-zinc-600 outline-none focus:border-zinc-700" placeholder="e.g. steel, rebars, fe550d" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Detailed Specifications Description</label>
              <textarea rows={3} className="w-full border border-zinc-800 bg-zinc-950 px-4 py-3 rounded-xl text-sm text-zinc-300 outline-none focus:border-zinc-700" placeholder="Describe mechanical compliance properties..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Technical Specifications Key-Value Array</label>
                <button type="button" onClick={addSpecRow} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition">+ Add Row</button>
              </div>
              
              <div className="space-y-2">
                {specifications.map((spec, idx) => (
                  <div key={idx} className="flex gap-2 items-center bg-zinc-950 p-2 rounded-xl border border-zinc-800">
                    <input type="text" placeholder="Key (e.g. Yield Strength)" className="bg-transparent text-sm font-medium w-1/2 px-2 py-1 outline-none text-white" value={spec.key} onChange={e => updateSpecRow(idx, 'key', e.target.value)} />
                    <div className="h-4 w-px bg-zinc-800" />
                    <input type="text" placeholder="Value (e.g. 550 N/mm²)" className="bg-transparent text-sm w-1/2 px-2 py-1 outline-none text-zinc-300" value={spec.value} onChange={e => updateSpecRow(idx, 'value', e.target.value)} />
                    {specifications.length > 1 && (
                      <button type="button" onClick={() => removeSpecRow(idx)} className="text-zinc-600 hover:text-rose-400 font-bold px-2 text-xs transition">✕</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {}
          <div className="bg-indigo-950/20 border border-indigo-900/40 p-6 rounded-2xl space-y-6">
            <div>
              <h2 className="text-sm font-bold text-indigo-300">Step 1: Choose Required Attribute Fields</h2>
              <p className="text-xs text-indigo-400/80 mt-0.5">Toggle configuration layers required to produce product sizing options.</p>
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              {allAttributes.map(attr => {
                const isActive = activeAttributeNames.includes(attr.name)
                return (
                  <button key={attr._id} type="button" onClick={() => handleAttributeTypeToggle(attr.name, !isActive)} className={`px-4 py-2.5 rounded-xl border text-xs font-bold tracking-wide transition ${
                    isActive 
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}>
                    {attr.name}
                  </button>
                )
              })}
            </div>

            {}
            <div className="bg-zinc-950/60 border border-zinc-850 p-4 rounded-xl max-w-xl mt-4">
              <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">
                ➕ Entire attribute type missing? Create it globally:
              </h3>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input 
                  type="text" 
                  className="border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs rounded-lg w-full text-zinc-200 outline-none focus:border-zinc-700 placeholder-zinc-600" 
                  placeholder="Type Name (e.g., Grade, Coating)" 
                  value={newAttributeRoot.name} 
                  onChange={e => setNewAttributeRoot({...newAttributeRoot, name: e.target.value})} 
                />
                <input 
                  type="text" 
                  className="border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs rounded-lg w-24 text-zinc-200 outline-none focus:border-zinc-700 placeholder-zinc-600" 
                  placeholder="Unit (e.g., mm)" 
                  value={newAttributeRoot.unit} 
                  onChange={e => setNewAttributeRoot({...newAttributeRoot, unit: e.target.value})} 
                />
                <button 
                  type="button" 
                  onClick={handleCreateRootAttribute} 
                  disabled={creatingAttribute} 
                  className="bg-zinc-100 hover:bg-white text-zinc-950 font-bold px-4 py-2 text-xs rounded-lg transition whitespace-nowrap disabled:opacity-50"
                >
                  {creatingAttribute ? 'Creating...' : 'Create Type'}
                </button>
              </div>
            </div>
          </div>

          {}
          {activeAttributeNames.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-2">Step 2: Define Option Parameters</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allAttributes.filter(attr => activeAttributeNames.includes(attr.name)).map(attr => (
                  <div key={attr._id} className="p-5 bg-zinc-900/30 border border-zinc-800/80 rounded-2xl space-y-4">
                    <span className="block font-bold text-zinc-300 text-xs uppercase tracking-wider">{attr.name} Values</span>
                    <div className="flex flex-wrap gap-2">
                      {attr.options?.map(opt => {
                        const isChecked = selectedValues[attr.name]?.includes(opt)
                        return (
                          <button key={opt} type="button" onClick={() => handleValueCheckboxChange(attr.name, opt, !isChecked)} className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                            isChecked 
                              ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400' 
                              : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-800'
                          }`}>
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                    <div className="flex gap-2">
                      <input type="text" className="border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs rounded-lg w-full outline-none focus:border-zinc-700" placeholder={`Add value...`} value={newOptions[attr._id] || ''} onChange={e => setNewOptions({...newOptions, [attr._id]: e.target.value})} />
                      <button type="button" onClick={() => addNewOptionInline(attr._id, attr.name)} className="bg-zinc-100 hover:bg-white text-zinc-950 px-3 py-1.5 text-xs font-bold rounded-lg transition">Include</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {variants.length > 0 && (
            <div className="border border-zinc-800 bg-zinc-950 rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-zinc-900/50 px-5 py-4 border-b border-zinc-800 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">04 / Variation Output Grid</span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-800 rounded-full text-zinc-400 font-mono">{variants.length} SKU Generated</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-900/20 text-zinc-500 font-bold uppercase border-b border-zinc-800 tracking-wider">
                      <th className="p-4">Combo Blueprint</th>
                      <th className="p-4">SKU String Code</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900 font-medium text-zinc-300">
                    {variants.map((v, i) => (
                      <tr key={i} className="hover:bg-zinc-900/20 transition">
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(v.combination).map(([key, val]) => (
                              <span key={key} className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-0.5 font-bold text-zinc-400 text-[10px]">{key}: {val}</span>
                            ))}
                          </div>
                        </td>
                        <td className="p-4">
                          <input type="text" className="border border-zinc-800 bg-zinc-900/40 px-2.5 py-1.5 rounded-lg w-full font-mono text-[10px] text-zinc-400 outline-none focus:border-zinc-700" value={v.sku} onChange={e => {
                            const updated = [...variants]
                            updated[i].sku = e.target.value
                            setVariants(updated)
                          }} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="pt-4 flex gap-4">
            <button type="submit" disabled={saving} className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold text-sm py-4 rounded-xl shadow-lg shadow-black/40 hover:scale-[1.005] transition-all disabled:opacity-50">
              {saving ? 'Saving Configurations...' : 'Update Product Config'}
            </button>
            <Link href="/admin/products" className="w-1/3 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/60 text-zinc-400 text-center py-4 rounded-xl text-sm font-bold transition">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}