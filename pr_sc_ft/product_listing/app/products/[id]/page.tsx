'use client'

import React, { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import Loader from '@/app/components/Loader'

interface ProductDetails {
  _id: string
  name: string
  description?: string
  category?: { name: string }
  brand?: { name: string, logo?: string, tagline?: string }
  manufacturer?: { name: string, logo?: string, country?: string, shortName?: string }
  specs?: Array<{ key: string, value: string }>
  variants?: Array<{ sku: string, combination: Record<string, string>, isActive?: boolean }>
}

export default function ClientProductDetail() {
  const params = useParams()
  const productId = params?.id

  const [product, setProduct] = useState<ProductDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!productId) return

    async function loadProductDetails() {
      try {
        const res = await fetch(`/api/products?id=${productId}&t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store'
          }
        })
        const json = await res.json()

        if (json.success) {
          setProduct(json.data)
        } else {
          setError(json.error || 'Failed to locate product specification profile.')
        }
      } catch (err) {
        console.error("Single profile query crash:", err)
        setError('Network interruption while requesting item ledger.')
      } finally {
        setLoading(false)
      }
    }

    loadProductDetails()
  }, [productId])

  if (loading) return <Loader message="Decrypting component profile matrix..." />

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center gap-4 p-6">
        <div className="text-zinc-500 text-sm font-mono">❌ {error || 'Product configuration missing.'}</div>
        <Link href="/products" className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-4 py-2 rounded-xl text-xs font-bold hover:text-white transition">
          ← Return to Storefront Catalog
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 antialiased py-16 px-6 sm:px-12">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {}
        <div className="text-[11px] font-mono text-zinc-600 flex items-center gap-2">
          <Link href="/products" className="hover:text-indigo-400 transition">CATALOG</Link>
          <span>/</span>
          <span className="text-zinc-400 uppercase">{product.category?.name || 'GENERAL'}</span>
          <span>/</span>
          <span className="text-zinc-500">{product._id}</span>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 items-start">
          
          {}
          <div className="md:col-span-2 space-y-4">
            <div className="aspect-square w-full bg-zinc-950 border border-zinc-900 rounded-3xl p-8 flex flex-col justify-between items-center shadow-inner relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-50" />
              
              {}
              <div className="relative w-28 h-28 my-auto group-hover:scale-105 transition duration-500">
                <Image 
                  src={product.brand?.logo || '/fallback-brand-icon.png'} 
                  alt={product.brand?.name || 'Brand logo'} 
                  fill
                  className="object-contain drop-shadow-md"
                />
              </div>
              
              {}
              <div className="w-full border-t border-zinc-900/80 pt-4 flex items-center gap-3 mt-auto">
                {product.manufacturer?.logo && (
                  <div className="relative w-6 h-6 rounded bg-zinc-900 overflow-hidden border border-zinc-850">
                    <Image src={product.manufacturer.logo} alt="" fill className="object-cover" />
                  </div>
                )}
                <div className="text-left">
                  <p className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider">MFR Corporate Anchor</p>
                  <p className="text-[11px] font-bold text-zinc-400">{product.manufacturer?.name || 'Direct Forge Line'}</p>
                </div>
              </div>
            </div>

            {}
            {product.manufacturer?.country && (
              <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-4 text-[11px] font-mono space-y-1 text-zinc-500">
                <p><span className="text-zinc-600">Origin:</span> <span className="text-zinc-300 font-sans font-medium">{product.manufacturer.country}</span></p>
                {product.manufacturer.shortName && <p><span className="text-zinc-600">MFR Code:</span> <span className="text-zinc-300">{product.manufacturer.shortName}</span></p>}
              </div>
            )}
          </div>

          {}
          <div className="md:col-span-3 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-indigo-400 font-mono">
                {product.brand?.name || 'Standard Grade'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{product.name}</h1>
              {product.brand?.tagline && (
                <p className="text-xs italic text-zinc-400 font-medium">&quot,{product.brand.tagline}&quot,</p>
              )}
            </div>

            <hr className="border-zinc-900" />

            {}
            <div className="space-y-2">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 font-mono">Material Context</h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                {product.description || 'No descriptive structural layout files provided for this inventory allocation node.'}
              </p>
            </div>

            {}
            <div className="space-y-3 pt-2">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 font-mono">
                Verified Structural Attributes
              </h3>
              
              {product.specs && product.specs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.specs.map((spec: { key: string, value: string }, idx: number) => (
                    <div 
                      key={idx} 
                      className="bg-zinc-950 border border-zinc-900 p-3.5 rounded-xl flex items-center justify-between font-mono text-xs"
                    >
                      <span className="text-zinc-500 font-sans capitalize">{spec.key}</span>
                      <span className="font-bold text-indigo-400 text-sm bg-indigo-950/20 px-2.5 py-0.5 border border-indigo-900/30 rounded-lg">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-zinc-950/50 border border-zinc-900 rounded-xl text-center text-zinc-600 italic text-xs">
                  Standard batch item. No unique variable attribute keys set.
                </div>
              )}
            </div>

            {}
            <div className="pt-4 flex gap-3">
              <Link 
                href="/products" 
                className="w-full bg-zinc-100 hover:bg-white text-zinc-950 font-black text-xs text-center py-3.5 rounded-xl transition uppercase tracking-wider shadow-sm"
              >
                Back to Catalog Selection
              </Link>
            </div>

          </div>
        </div>

        {}
        {product.brand?.about && (
          <div className="p-6 bg-zinc-950/60 border border-zinc-900 rounded-2xl space-y-2">
            <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest font-mono">About {product.brand.name}</h4>
            <p className="text-xs text-zinc-500 leading-relaxed font-normal">{product.brand.about}</p>
          </div>
        )}

      </div>
    </div>
  )
}