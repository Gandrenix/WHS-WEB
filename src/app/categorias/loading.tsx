export default function CategoriasLoading() {
  return (
    <div className="min-h-screen bg-hueso flex items-center justify-center p-6 text-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
        <p className="text-grafito text-sm font-mono uppercase tracking-widest">Abriendo el archivo…</p>
      </div>
    </div>
  );
}
