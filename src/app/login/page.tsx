"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login/confirm`,
      },
    });

    if (error) {
      setError(`Error: ${error.message}`);
    } else {
      setSent(true);
    }

    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary">el crew ai</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Empleados de IA para tu negocio
          </p>
        </div>

        {sent ? (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-6 text-center space-y-2">
            <p className="font-medium">¡Listo! Revisá tu email</p>
            <p className="text-sm text-muted-foreground">
              Te enviamos un enlace mágico a <strong>{email}</strong>.
              <br />
              Hacé clic en el enlace para entrar — no necesitás contraseña.
            </p>
            <button
              onClick={() => setSent(false)}
              className="mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors underline"
            >
              Usar otro email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-400/10 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Enviando..." : "Enviar enlace mágico"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Sin contraseñas. Te enviamos un enlace seguro al email.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
