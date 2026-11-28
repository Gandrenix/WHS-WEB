'use client';
// Client: formulario de acceso/registro con estado de pestaña local y dos Server Actions distintas

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2, X } from 'lucide-react';
import { loginAction, signUpAction, type AuthState } from '../actions/auth.actions';
import { GoogleAuthButton } from './GoogleAuthButton';

const initialState: AuthState = { error: null };

type Tab = 'login' | 'signup';

export interface AuthFormProps {
  /** Error proveniente de un redirect (ej. /auth/callback tras un fallo de OAuth) */
  initialError?: string;
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'login', label: 'Iniciar sesión' },
  { id: 'signup', label: 'Crear cuenta' },
];

function Field({ label, ...input }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-xs font-semibold text-tinta">{label}</span>
      <input
        {...input}
        className="w-full rounded-xl border border-tinta/30 bg-campo px-4 py-3 text-base text-tinta placeholder:text-tinta/45 focus:border-purpura-wiener focus:outline-none focus:ring-2 focus:ring-purpura-wiener/35"
      />
    </label>
  );
}

export function AuthForm({ initialError }: AuthFormProps) {
  const [tab, setTab] = useState<Tab>('login');
  const [dismissedInitialError, setDismissedInitialError] = useState(false);
  const [loginState, loginFormAction, isLoginPending] = useActionState(loginAction, initialState);
  const [signUpState, signUpFormAction, isSignUpPending] = useActionState(signUpAction, initialState);

  const isLogin = tab === 'login';
  const state = isLogin ? loginState : signUpState;
  const isPending = isLogin ? isLoginPending : isSignUpPending;

  return (
    <div className="relative z-10 w-full max-w-md rounded-[2px_1.5rem_2px_2px] border border-tinta/20 bg-hoja p-6 shadow-[-6px_6px_0_rgb(43_27_20/0.14)] sm:p-9">
      <div role="group" aria-label="Entrar o crear cuenta" className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-hundido p-1">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-11 cursor-pointer rounded-lg font-mono text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purpura-wiener ${
              tab === id ? 'bg-purpura-wiener text-white' : 'text-tinta/80 hover:bg-hoja'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <h1 className="font-fraunces text-3xl font-semibold leading-tight text-tinta">
        {isLogin ? 'Bienvenido de vuelta' : 'Únete a la excavación'}
      </h1>
      <p className="mb-6 mt-2 text-sm leading-relaxed text-tinta/75">
        {isLogin
          ? 'Continúa explorando los estratos donde los dejaste.'
          : 'Crea tu cuenta para guardar tu progreso y tus obras favoritas.'}
      </p>

      <GoogleAuthButton />

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-tinta/18" />
        <span className="font-mono text-xs text-tinta/65">o con tu correo</span>
        <span className="h-px flex-1 bg-tinta/18" />
      </div>

      {initialError && !dismissedInitialError && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-rojo-arterial/50 bg-rojo-arterial/10 p-3 text-sm font-semibold text-rojo-arterial">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{initialError}</span>
          <button type="button" onClick={() => setDismissedInitialError(true)} className="shrink-0 cursor-pointer" aria-label="Cerrar">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {state?.error && (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-rojo-arterial/50 bg-rojo-arterial/10 p-3 text-sm font-semibold text-rojo-arterial">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}
      {state?.success && state?.message && (
        <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-musgo/50 bg-musgo/10 p-3 text-sm font-semibold text-musgo">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <form key={tab} action={isLogin ? loginFormAction : signUpFormAction} className="flex flex-col gap-4">
        {!isLogin && (
          <Field label="Nombre" type="text" name="displayName" autoComplete="name"
            placeholder="¿Cómo quieres que te llamemos?" required />
        )}
        <Field label="Correo electrónico" type="email" name="email" autoComplete="email" placeholder="tu@correo.com" required />
        <Field
          label="Contraseña"
          type="password"
          name="password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          placeholder={isLogin ? '••••••••' : 'Mínimo 6 caracteres'}
          minLength={isLogin ? undefined : 6}
          required
        />
        <button
          type="submit"
          disabled={isPending}
          className="mt-1 flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-xl bg-purpura-wiener py-3.5 font-mono text-sm font-semibold text-white transition-colors hover:bg-morado-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purpura-wiener disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isLogin ? (isPending ? 'Verificando…' : 'Entrar') : isPending ? 'Creando cuenta…' : 'Crear mi cuenta'}
        </button>
      </form>

      <div className="mt-6 border-t border-tinta/15 pt-4 text-center">
        <Link href="/" className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-tinta/75 underline-offset-4 hover:text-morado-tinta hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver al sitio principal
        </Link>
      </div>
    </div>
  );
}
