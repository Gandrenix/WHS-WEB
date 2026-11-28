'use client';
// Client: cambia la imagen de una tarjeta subiéndola directo al almacenamiento.

import Image from 'next/image';
import { ImageUp, Loader2 } from 'lucide-react';
import { useGalleryImageUpload } from '../hooks/useGalleryImageUpload';

export function SectionImageField({ value, label, onChange, accept = 'image/*', wide = false }: {
  value: string;
  label: string;
  onChange: (url: string) => void;
  accept?: string;
  /** Imagen apaisada (la que sale al compartir el enlace). */
  wide?: boolean;
}) {
  const { upload, isUploading, error } = useGalleryImageUpload(onChange);

  return (
    <div className={wide ? 'w-full max-w-sm' : 'w-28 shrink-0'}>
      <Image src={value} alt="" width={wide ? 768 : 224} height={wide ? 403 : 224} sizes={wide ? '384px' : '112px'}
        className={`rounded-lg border border-tinta/20 object-cover ${wide ? 'aspect-[40/21] w-full' : 'aspect-square w-28'}`} />
      <label className="cuaderno-boton-suave mt-2 w-full cursor-pointer !px-2 text-center">
        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImageUp className="h-4 w-4" aria-hidden="true" />}
        {isUploading ? 'Subiendo' : 'Cambiar'}
        <input
          type="file"
          accept={accept}
          aria-label={`Cambiar imagen de ${label}`}
          disabled={isUploading}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file);
            event.target.value = '';
          }}
        />
      </label>
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-rojo-arterial">{error.title}</p>}
    </div>
  );
}
