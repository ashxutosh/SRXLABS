import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-center items-center gap-6 font-sans antialiased">
      <Link href="/products" className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:text-white px-10 py-5 rounded-2xl text-lg font-bold transition shadow-md">
        Products
      </Link>
      <Link href="/admin" className="bg-zinc-100 hover:bg-white text-zinc-950 px-10 py-5 rounded-2xl text-lg font-bold transition shadow-md">
        Admin
      </Link>
    </div>
  )
}
