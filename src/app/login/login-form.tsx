"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "./actions";

const input =
  "mt-2 w-full rounded-md border border-rule bg-background px-3.5 py-3 text-[15px] text-forest-950 outline-none transition placeholder:text-muted/60 focus:border-forest-700 focus:bg-paper focus:ring-4 focus:ring-forest-200/60";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);
  const [verClave, setVerClave] = useState(false);

  return (
    <div>
      <h1 className="aparecer text-4xl text-forest-950 sm:text-5xl">
        Entra a tu panel
      </h1>
      <p className="mt-3 max-w-md text-forest-900/70">
        Usa el correo y la contraseña que te entregó la asociación.
      </p>

      <form action={action} className="mt-9 max-w-md">
        <label htmlFor="email" className="block text-xs font-semibold text-muted">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="tu@correo.com"
          className={input}
        />

        <div className="mt-5 flex items-baseline justify-between">
          <label htmlFor="password" className="block text-xs font-semibold text-muted">
            Contraseña
          </label>
          <button
            type="button"
            onClick={() => setVerClave((v) => !v)}
            className="text-xs font-semibold text-forest-700 hover:text-forest-900"
          >
            {verClave ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        <input
          id="password"
          name="password"
          type={verClave ? "text" : "password"}
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className={input}
        />

        {state?.error && (
          <p
            role="alert"
            className="aparecer mt-4 flex items-start gap-2 border-l-2 border-red-700 bg-red-50 px-3 py-2.5 text-sm text-red-900"
          >
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="accion-tactil group mt-7 flex w-full items-center justify-center gap-2 bg-forest-800 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-900 disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? (
            <>
              <span aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Entrando…
            </>
          ) : (
            <>
              Entrar
            </>
          )}
        </button>
      </form>

      <p className="mt-10 max-w-md text-sm text-muted">
        Si no tienes acceso o perdiste tu contraseña, solicítala a la Secretaría
        de tu seccional o escribe a{" "}
        <a href="mailto:contacto@apertesuforaven.com" className="font-semibold text-forest-800 underline-offset-4 hover:underline">
          contacto@apertesuforaven.com
        </a>.
      </p>
    </div>
  );
}
