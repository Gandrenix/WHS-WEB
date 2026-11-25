import Image from 'next/image';

export default function CategoriasLoading() {
  return (
    <div className="min-h-screen bg-hueso flex items-center justify-center p-6 text-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <Image src="/images/mascot/cargando.webp" alt="" width={223} height={260} sizes="112px"
          className="w-28 h-auto animate-bounce motion-reduce:animate-none" />
        <p className="text-grafito text-sm font-mono uppercase tracking-widest">Abriendo el archivo…</p>
      </div>
    </div>
  );
}
