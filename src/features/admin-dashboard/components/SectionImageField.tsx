'use client';
// Client: cambia la imagen de una tarjeta subiéndola directo al almacenamiento.

import Image from 'next/image';
import { ImageUp, Loader2 } from 'lucide-react';
import { useGalleryImageUpload } from '../hooks/useGalleryImageUpload';

export function SectionImageField({ value, label, onChange }: {
  value: string;
  label: string;
  onChange: (url: string) => void;
}) {
  const { upload, isUploading, error } = useGalleryImageUpload(onChange);

  return (
    <div className="w-28 shrink-0">
      <Image src={value} alt="" width={224} height={224} sizes="112px"
        className="aspect-square w-28 rounded-lg border border-tinta/20 object-cover" />
      <label className="cuaderno-boton-suave mt-2 w-full cursor-pointer !px-2 text-center">
        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImageUp className="h-4 w-4" aria-hidden="true" />}
        {isUploading ? 'Subiendo' : 'Cambiar'}
        <input
          type="file"
          accept="image/*"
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
