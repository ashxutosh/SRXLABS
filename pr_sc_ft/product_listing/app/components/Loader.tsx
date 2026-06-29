import Image from 'next/image'

export default function Loader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center gap-4 antialiased">
      <div className="relative w-16 h-16 animate-pulse">
        <Image
          src="/avengers.png"
          alt="Ashxun Metals Loader Logo"
          fill
          className="object-contain animate-spin [animation-duration:3s]"
        />
      </div>
      {message && (
        <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest animate-pulse">
          {message}
        </span>
      )}
    </div>
  )
}
