import React, { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  ClipboardList,
  Database,
  FileSpreadsheet,
  Film,
  Flame,
  Folder,
  Home,
  KeyRound,
  Lock,
  LogOut,
  MailCheck,
  MessageSquare,
  Package,
  Settings,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import { codigoAmbarConfig } from '../config';
import { getCaSupabase, isSupabaseConfigured } from '../lib/supabaseClient';
import ProductsTab from './ProductsTab';
import BulkTab from './BulkTab';
import MediaTab from './MediaTab';
import CategoriesTab from './CategoriesTab';
import CouponsTab from './CouponsTab';
import OrdersTab from './OrdersTab';
import ReviewsTab from './ReviewsTab';
import PromoTab from './PromoTab';
import SettingsTab from './SettingsTab';
import { btnGhost, btnPrimary, errorText, inputCls, labelCls, Toasts, useToasts } from './ui';

type Tab =
  | 'productos'
  | 'masiva'
  | 'categorias'
  | 'cupones'
  | 'pedidos'
  | 'opiniones'
  | 'promo'
  | 'videos'
  | 'ajustes';

/** Marca local: se pidió el enlace de recuperación desde este navegador (PKCE exige el mismo navegador). */
const RECOVERY_FLAG = 'codigo-ambar-recovery-pending';
const adminUrl = () => `${window.location.origin}${window.location.pathname}#/codigoambar/admin`;

/**
 * Panel de administración REAL de Código Ámbar (ruta /#/codigoambar/admin).
 * Acceso con correo y contraseña de Supabase Auth; solo los correos de la tabla
 * `ca_admins` pueden escribir (lo hace cumplir la base con RLS, no la página).
 */
export default function CodigoAmbarAdmin() {
  const sb = getCaSupabase();
  const { toasts, notify, dismiss } = useToasts();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('productos');
  const [passwordMode, setPasswordMode] = useState(false);

  useEffect(() => {
    document.title = 'Panel · Código Ámbar';
    if (!sb) {
      setChecking(false);
      return;
    }
    const cameFromEmailLink = new URLSearchParams(window.location.search).has('code');
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
      if (data.session && cameFromEmailLink && localStorage.getItem(RECOVERY_FLAG)) {
        localStorage.removeItem(RECOVERY_FLAG);
        setPasswordMode(true);
      }
      // Quitar ?code=… de la barra de direcciones (ya se usó).
      if (cameFromEmailLink) window.history.replaceState(null, '', adminUrl());
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') {
        localStorage.removeItem(RECOVERY_FLAG);
        setPasswordMode(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) {
      setIsAdmin(null);
      return;
    }
    sb.rpc('ca_is_admin').then(({ data, error }) => setIsAdmin(error ? false : data === true));
  }, [sb, session]);

  const logout = async () => {
    await sb?.auth.signOut();
    notify('ok', 'Sesión cerrada.');
  };

  return (
    <div className="min-h-screen bg-[#07090D] font-['Inter',system-ui,sans-serif] text-[#F2F4F7]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090D]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 px-4 py-3 sm:px-6">
          <a
            href="#/codigoambar"
            className={`${btnGhost} min-h-10 px-3 text-xs sm:text-sm`}
            aria-label="Volver al catálogo de Código Ámbar"
          >
            <ArrowLeft className="h-4 w-4 text-[#FFB000]" />
            <span>Catálogo</span>
          </a>
          <a
            href="#/"
            className={`${btnGhost} min-h-10 px-2.5 text-xs`}
            aria-label="Ir al inicio de Imagine & Stamp"
            title="Inicio Imagine & Stamp"
          >
            <Home className="h-4 w-4" />
            <span className="hidden md:inline">Inicio</span>
          </a>
          <div className="min-w-0 flex-1 pl-1">
            <p className="truncate font-['Barlow_Condensed','Oswald',sans-serif] text-lg font-bold uppercase leading-none tracking-wide">
              {codigoAmbarConfig.businessName} <span className="text-[#FFB000]">· Panel</span>
            </p>
            <p className="mt-0.5 truncate text-xs text-[#94A3B8]">Administración completa del catálogo</p>
          </div>
          {session && (
            <button onClick={() => setPasswordMode(true)} className={`${btnGhost} min-h-10 px-3`} aria-label="Cambiar contraseña">
              <KeyRound className="h-4 w-4" />
              <span className="hidden sm:inline">Contraseña</span>
            </button>
          )}
          {session && (
            <button onClick={logout} className={`${btnGhost} min-h-10 px-3`} aria-label="Cerrar sesión">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          )}
        </div>
        {session && isAdmin && (
          <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6" aria-label="Secciones del panel">
            {(
              [
                ['productos', 'Productos', Package],
                ['masiva', 'Carga Excel', FileSpreadsheet],
                ['categorias', 'Categorías', Folder],
                ['cupones', 'Cupones', Ticket],
                ['pedidos', 'Pedidos', ClipboardList],
                ['opiniones', 'Opiniones', MessageSquare],
                ['promo', 'Promo', Flame],
                ['videos', 'Videos', Film],
                ['ajustes', 'Ajustes', Settings],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm font-semibold transition ${
                  tab === id ? 'border-[#FFB000] text-[#FFB000]' : 'border-transparent text-[#94A3B8] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {!isSupabaseConfigured ? (
          <Notice icon={Database} title="Falta conectar la base de datos">
            Pega la llave pública (anon / publishable) del proyecto en{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5">src/modules/codigo-ambar/lib/supabaseClient.ts</code>. Mientras tanto el
            catálogo usa los productos de ejemplo.
          </Notice>
        ) : checking ? (
          <div className="flex justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#FFB000]" />
          </div>
        ) : !session ? (
          <LoginForm notify={notify} />
        ) : passwordMode ? (
          <NewPasswordForm
            email={session.user.email ?? ''}
            notify={notify}
            onDone={() => setPasswordMode(false)}
          />
        ) : isAdmin === null ? (
          <div className="flex justify-center py-24">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#FFB000]" />
          </div>
        ) : !isAdmin ? (
          <Notice icon={ShieldAlert} title="Este usuario no es administrador">
            Entraste como <b>{session.user.email}</b>, pero ese correo no está autorizado. Agrégalo en Supabase (tabla{' '}
            <code className="rounded bg-white/10 px-1.5 py-0.5">ca_admins</code>) o entra con otra cuenta.
          </Notice>
        ) : tab === 'productos' ? (
          <ProductsTab notify={notify} />
        ) : tab === 'masiva' ? (
          <BulkTab notify={notify} />
        ) : tab === 'categorias' ? (
          <CategoriesTab notify={notify} />
        ) : tab === 'cupones' ? (
          <CouponsTab notify={notify} />
        ) : tab === 'pedidos' ? (
          <OrdersTab notify={notify} />
        ) : tab === 'opiniones' ? (
          <ReviewsTab notify={notify} />
        ) : tab === 'promo' ? (
          <PromoTab notify={notify} />
        ) : tab === 'videos' ? (
          <MediaTab notify={notify} />
        ) : (
          <SettingsTab notify={notify} />
        )}
      </main>

      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

function Notice({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-[#0E1218] p-6 text-center sm:p-8">
      <Icon className="mx-auto h-10 w-10 text-[#FFB000]" />
      <h1 className="mt-4 font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-bold uppercase tracking-wide">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">{children}</p>
    </div>
  );
}

function LoginForm({ notify }: { notify: ReturnType<typeof useToasts>['notify'] }) {
  const sb = getCaSupabase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot' | 'sent'>('login');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    setBusy(true);
    setError('');
    const { error: authError } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (authError) {
      setError(/invalid/i.test(authError.message) ? 'Correo o contraseña incorrectos.' : errorText(authError));
      return;
    }
    notify('ok', 'Bienvenido al panel.');
  };

  const sendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    setBusy(true);
    setError('');
    localStorage.setItem(RECOVERY_FLAG, '1');
    const { error: resetError } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: adminUrl() });
    setBusy(false);
    if (resetError && /rate|limit|seconds/i.test(resetError.message)) {
      setError('Ya se pidieron varios enlaces. Espera unos minutos y vuelve a intentarlo.');
      return;
    }
    // Mismo mensaje exista o no el correo (no revela qué cuentas existen).
    setMode('sent');
  };

  if (mode !== 'login') {
    return (
      <form onSubmit={sendReset} className="mx-auto max-w-sm rounded-3xl border border-white/10 bg-[#0E1218] p-6 shadow-2xl sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFB000]/10 ring-1 ring-[#FFB000]/30">
          {mode === 'sent' ? <MailCheck className="h-6 w-6 text-[#FFB000]" /> : <KeyRound className="h-6 w-6 text-[#FFB000]" />}
        </div>
        <h1 className="mt-4 text-center font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-bold uppercase tracking-wide">
          {mode === 'sent' ? 'Revisa tu correo' : 'Recuperar contraseña'}
        </h1>
        {mode === 'sent' ? (
          <div className="mt-3 space-y-3 text-center text-sm text-[#94A3B8]">
            <p>
              Si <b className="text-white">{email.trim()}</b> tiene acceso al panel, le llegará un enlace para poner una contraseña nueva (revisa
              también «Spam»).
            </p>
            <p className="text-xs">Ábrelo en este mismo navegador y dispositivo; el enlace vence en 1 hora.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-center text-sm text-[#94A3B8]">Escribe tu correo y te mandamos un enlace para crear una contraseña nueva.</p>
            <div>
              <label htmlFor="ca-reset-email" className={labelCls}>
                Correo
              </label>
              <input
                id="ca-reset-email"
                type="email"
                autoComplete="username"
                required
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {error && (
              <p className="rounded-xl border border-[#E5202E]/30 bg-[#E5202E]/10 px-3 py-2 text-sm text-[#FCA5A5]" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className={`${btnPrimary} w-full`} disabled={busy}>
              {busy ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className="mt-4 w-full text-center text-sm text-[#94A3B8] underline-offset-4 hover:text-white hover:underline"
        >
          Volver a entrar con contraseña
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm rounded-3xl border border-white/10 bg-[#0E1218] p-6 shadow-2xl sm:p-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFB000]/10 ring-1 ring-[#FFB000]/30">
        <Lock className="h-6 w-6 text-[#FFB000]" />
      </div>
      <h1 className="mt-4 text-center font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-bold uppercase tracking-wide">
        Entrar al panel
      </h1>
      <p className="mt-1 text-center text-sm text-[#94A3B8]">Solo personal autorizado</p>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="ca-email" className={labelCls}>
            Correo
          </label>
          <input id="ca-email" type="email" autoComplete="username" required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="ca-pass" className={labelCls}>
            Contraseña
          </label>
          <input
            id="ca-pass"
            type="password"
            autoComplete="current-password"
            required
            className={inputCls}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p className="rounded-xl border border-[#E5202E]/30 bg-[#E5202E]/10 px-3 py-2 text-sm text-[#FCA5A5]" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={`${btnPrimary} w-full`} disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('forgot');
            setError('');
          }}
          className="w-full text-center text-sm text-[#94A3B8] underline-offset-4 hover:text-white hover:underline"
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>
    </form>
  );
}

function NewPasswordForm({
  email,
  notify,
  onDone,
}: {
  email: string;
  notify: ReturnType<typeof useToasts>['notify'];
  onDone: () => void;
}) {
  const sb = getCaSupabase();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    if (password.length < 8) return setError('Usa al menos 8 caracteres.');
    if (password !== confirm) return setError('Las dos contraseñas no coinciden.');
    setBusy(true);
    setError('');
    const { error: updError } = await sb.auth.updateUser({ password });
    setBusy(false);
    if (updError) {
      setError(/different|same/i.test(updError.message) ? 'La contraseña nueva debe ser distinta a la anterior.' : errorText(updError));
      return;
    }
    notify('ok', 'Contraseña actualizada. Úsala la próxima vez que entres.');
    onDone();
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm rounded-3xl border border-white/10 bg-[#0E1218] p-6 shadow-2xl sm:p-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFB000]/10 ring-1 ring-[#FFB000]/30">
        <KeyRound className="h-6 w-6 text-[#FFB000]" />
      </div>
      <h1 className="mt-4 text-center font-['Barlow_Condensed','Oswald',sans-serif] text-2xl font-bold uppercase tracking-wide">
        Nueva contraseña
      </h1>
      <p className="mt-1 text-center text-sm text-[#94A3B8]">{email}</p>
      <div className="mt-6 space-y-4">
        {/* Campo oculto para que el administrador de contraseñas del navegador guarde la cuenta correcta */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <div>
          <label htmlFor="ca-new-pass" className={labelCls}>
            Contraseña nueva (mínimo 8)
          </label>
          <input
            id="ca-new-pass"
            type="password"
            autoComplete="new-password"
            required
            className={inputCls}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="ca-new-pass2" className={labelCls}>
            Repite la contraseña
          </label>
          <input
            id="ca-new-pass2"
            type="password"
            autoComplete="new-password"
            required
            className={inputCls}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        {error && (
          <p className="rounded-xl border border-[#E5202E]/30 bg-[#E5202E]/10 px-3 py-2 text-sm text-[#FCA5A5]" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={`${btnPrimary} w-full`} disabled={busy}>
          {busy ? 'Guardando…' : 'Guardar contraseña'}
        </button>
        <button type="button" onClick={onDone} className={`${btnGhost} w-full`} disabled={busy}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
