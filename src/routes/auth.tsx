import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { LockKeyhole, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAccount } from "@/components/naat/account-provider";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/page-head";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  head: () => pageHead("Acceso privado", "Acceso seguro a tu cuenta de NAAT.", true),
  component: AuthPage,
});
function AuthPage() {
  const { locale } = useI18n();
  const es = locale === "es";
  const account = useAccount();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [checkEmail, setCheckEmail] = useState(false);
  useEffect(() => {
    if (account.ready && account.user) void navigate({ to: "/conversaciones", replace: true });
  }, [account.ready, account.user, navigate]);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    const parsed = z.string().trim().email().max(255).safeParse(email);
    if (
      !parsed.success ||
      (mode !== "forgot" && password.length < 8) ||
      (mode === "signup" && (!name.trim() || password !== confirmation))
    ) {
      setMessage(
        es
          ? "Revisa tus datos. Las contraseñas deben coincidir (mínimo 8 caracteres)."
          : "Check your details. Passwords must match (at least 8 characters).",
      );
      return;
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage(
          es
            ? "Si existe una cuenta, recibirás un enlace por correo."
            : "If an account exists, you will receive a reset link.",
        );
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: parsed.data,
          password,
          options: {
            data: { display_name: name.trim().slice(0, 100) },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });
        if (error) throw error;
        setCheckEmail(true);
        setMessage(
          es
            ? "Revisa tu correo para confirmar tu cuenta."
            : "Check your email to confirm your account.",
        );
        await navigate({ to: "/onboarding" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: parsed.data, password });
        if (error) throw error;
        await navigate({ to: "/conversaciones" });
      }
    } catch {
      setMessage(
        es
          ? "No pudimos completar la solicitud. Revisa tus datos o inténtalo de nuevo."
          : "Unable to complete the request. Check your details or try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function socialLogin(provider: "google" | "lovable") {
    setBusy(true);
    setMessage("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) throw result.error;
    } catch {
      setMessage(
        es
          ? "No se pudo iniciar sesión. Inténtalo de nuevo."
          : "Sign-in could not be completed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    setBusy(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      if (error) throw error;
      setMessage(
        es
          ? "Enlace enviado. Revisa también el correo no deseado."
          : "Link sent. Check your spam folder too.",
      );
    } catch {
      setMessage(
        es
          ? "No se pudo reenviar. Espera unos minutos."
          : "Unable to resend. Please wait a few minutes.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account-surface journey-page mx-auto max-w-5xl px-5 py-12 sm:px-6 sm:py-20">
      <div className="grid items-start gap-12 md:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="max-w-sm font-display text-4xl leading-tight">
            {es ? "Entra cuando quieras guardar." : "Sign in when you want to keep it."}
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {es
              ? "La búsqueda es abierta. Tu perfil y el acceso autorizado permanecen privados."
              : "Search stays open. Your profile and authorized access stay private."}
          </p>
          <Button variant="link" asChild className="mt-6 px-0 text-brand">
            <Link to="/buscar" search={{ q: "", context: "" }}>
              {es ? "Buscar sin cuenta" : "Search without an account"}
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="account-form">
          <LockKeyhole className="mb-4 h-6 w-6 text-brand" />
          <h1 className="text-2xl font-bold">
            {mode === "signup"
              ? es
                ? "Crear cuenta"
                : "Create account"
              : mode === "forgot"
                ? es
                  ? "Recuperar contraseña"
                  : "Reset password"
                : es
                  ? "Bienvenido a NAAT"
                  : "Welcome to NAAT"}
          </h1>
          {account.user ? (
            <div className="mt-6 space-y-4">
              <Button asChild>
                <Link to="/account">
                  {es ? "Mi cuenta" : "My account"}
                  <ArrowRight />
                </Link>
              </Button>
              <Button variant="outline" onClick={account.signOut}>
                {es ? "Cerrar sesión" : "Sign out"}
              </Button>
            </div>
          ) : (
            <>
              {checkEmail ? (
                <div className="mt-6 space-y-4">
                  <p className="break-all text-sm text-muted-foreground">{email}</p>
                  <Button variant="outline" disabled={busy} onClick={resend}>
                    {es ? "Reenviar enlace" : "Resend confirmation"}
                  </Button>
                  <Button
                    variant="link"
                    onClick={() => {
                      setCheckEmail(false);
                      setMode("login");
                      setMessage("");
                    }}
                  >
                    {es ? "Volver a iniciar sesión" : "Back to sign in"}
                  </Button>
                </div>
              ) : (
                <>
                  <form onSubmit={submit} className="mt-8 space-y-5">
                    {mode === "signup" && (
                      <label className="block text-sm">
                        {es ? "Nombre" : "Display name"}
                        <Input
                          className="mt-2 h-11"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          maxLength={100}
                        />
                      </label>
                    )}
                    <label className="block text-sm">
                      {es ? "Correo electrónico" : "Email"}
                      <Input
                        className="mt-2 h-11"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        maxLength={255}
                      />
                    </label>
                    {mode !== "forgot" && (
                      <div>
                        <label className="block text-sm" htmlFor="auth-password">
                          {es ? "Contraseña" : "Password"}
                        </label>
                        <div className="relative mt-2">
                          <Input
                            id="auth-password"
                            className="h-11 pr-12"
                            type={showPassword ? "text" : "password"}
                            autoComplete={mode === "login" ? "current-password" : "new-password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            maxLength={128}
                            required
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1 h-9 w-9"
                            aria-label={
                              es ? "Mostrar u ocultar contraseña" : "Show or hide password"
                            }
                            title={es ? "Mostrar u ocultar contraseña" : "Show or hide password"}
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <EyeOff /> : <Eye />}
                          </Button>
                        </div>
                      </div>
                    )}
                    {mode === "signup" && (
                      <label className="block text-sm">
                        {es ? "Confirmar contraseña" : "Confirm password"}
                        <Input
                          className="mt-2 h-11"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={confirmation}
                          onChange={(e) => setConfirmation(e.target.value)}
                          required
                          minLength={8}
                          maxLength={128}
                        />
                      </label>
                    )}
                    {mode === "signup" && (
                      <p className="text-xs leading-5 text-muted-foreground">
                        {es
                          ? "Al crear tu cuenta aceptas los "
                          : "By creating an account you accept the "}
                        <Link to="/terminos" className="underline">
                          {es ? "Términos" : "Terms"}
                        </Link>
                        {es ? " y el " : " and "}
                        <Link to="/privacidad" className="underline">
                          {es ? "Aviso de privacidad" : "Privacy Notice"}
                        </Link>
                        .
                      </p>
                    )}
                    <Button disabled={busy} className="h-11 w-full" type="submit">
                      {busy
                        ? "…"
                        : mode === "login"
                          ? es
                            ? "Iniciar sesión"
                            : "Sign in"
                          : mode === "signup"
                            ? es
                              ? "Crear cuenta"
                              : "Create account"
                            : es
                              ? "Enviar enlace"
                              : "Send reset link"}
                      <ArrowRight />
                    </Button>
                  </form>
                  <div className="mt-4 flex flex-wrap justify-between gap-2">
                    <Button
                      variant="link"
                      onClick={() => {
                        setMode(mode === "signup" ? "login" : "signup");
                        setMessage("");
                      }}
                    >
                      {mode === "signup"
                        ? es
                          ? "Ya tengo cuenta"
                          : "Already registered"
                        : es
                          ? "Crear cuenta"
                          : "Create account"}
                    </Button>
                    <Button
                      variant="link"
                      onClick={() => {
                        setMode("forgot");
                        setMessage("");
                      }}
                    >
                      {es ? "Olvidé mi contraseña" : "Forgot password"}
                    </Button>
                  </div>
                  <div className="mt-6 space-y-3 border-t border-border pt-6">
                    <Button
                      variant="outline"
                      className="h-11 w-full"
                      disabled={busy}
                      onClick={() => socialLogin("google")}
                    >
                      {es ? "Continuar con Google" : "Continue with Google"}
                    </Button>
                    <Button
                      variant="outline"
                      className="h-11 w-full"
                      disabled={busy}
                      onClick={() => socialLogin("lovable")}
                    >
                      {es ? "Continuar con Lovable" : "Continue with Lovable"}
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
          {message && (
            <p role="status" className="mt-6 border-l-2 border-brand pl-4 text-sm leading-relaxed">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
