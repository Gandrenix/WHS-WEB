import type { Metadata } from 'next';
import Image from 'next/image';
import { AuthForm } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Inicia sesión o crea tu cuenta para guardar tu progreso de lectura y tus obras favoritas.',
};

export interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-[calc(100vh-var(--header-height,66px))] flex-col bg-papel text-tinta lg:flex-row">
      <div className="relative aspect-[8/7] overflow-hidden bg-cielo-entrada sm:aspect-[4/3] lg:aspect-auto lg:w-[55%]">
        <Image src="/images/panel/entrada.webp" alt="La mascota del estudio sentada a la entrada de un túnel, con una linterna y una libreta"
          fill loading="eager" sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-bottom" />
        <div className="relative z-10 mx-auto max-w-md px-6 pt-3 text-center lg:pt-9">
          <p className="font-fraunces text-lg italic leading-snug sm:text-2xl lg:text-3xl">
            “Toda historia es un sueño al que alguien decidió regresar.”
          </p>
          {/* Solo en pantallas altas: en las bajas taparía el túnel. */}
          <p className="mt-3 hidden font-mono text-xs text-tinta/80 lg:[@media(min-height:880px)]:block">
            Tu biblioteca, tu progreso y tus favoritos en un solo lugar.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <AuthForm initialError={error} />
      </div>
    </main>
  );
}
