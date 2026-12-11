"use server";

import { redirect } from "next/navigation";
import { verificar } from "@/lib/auth/contrasenas";
import { rolInfo } from "@/lib/auth/roles";
import { createSession, deleteSession } from "@/lib/auth/session";
import { servicio } from "@/lib/supabase/servicio";

export type LoginState = { error?: string; email?: string } | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Escribe tu correo y tu contraseña.", email };
  }

  let cuenta: { id: string; password_hash: string; rol: "super_admin" | "seccional" | "socio" } | null = null;
  try {
    const { data, error } = await servicio()
      .from("usuarios")
      .select("id, password_hash, rol")
      .eq("correo", email)
      .eq("activo", true)
      .maybeSingle();
    if (error) throw new Error();
    cuenta = data;
  } catch {
    return { error: "No pudimos comprobar tus credenciales. Vuelve a intentarlo.", email };
  }

  if (!cuenta || !verificar(password, cuenta.password_hash)) {
    return { error: "El correo o la contraseña no son correctos.", email };
  }

  await createSession(cuenta.id);
  redirect(rolInfo[cuenta.rol].home);
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
