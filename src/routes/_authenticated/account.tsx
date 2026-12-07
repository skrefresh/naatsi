import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import {
  Camera,
  Check,
  Loader2,
  LogOut,
  MessageSquare,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useAccount } from "@/components/naat/account-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { updateProfile } from "@/lib/account.functions";
import { passwordSchema } from "@/lib/account-validation";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/account")({
  staticData: { sitemap: false },
  head: () =>
    pageHead(
      "Mi cuenta",
      "Perfil, preferencias, seguridad y conversaciones privadas en NAAT.",
      true,
    ),
  component: AccountPage,
});
function AccountPage() {
  const account = useAccount();
  const saveProfile = useServerFn(updateProfile);
  const queryClient = useQueryClient();
  const { locale, setLocale } = useI18n();
  const es = locale === "es";
  const [edits, setEdits] = useState<{
    displayName?: string;
    bio?: string;
    country?: string;
    preferredLanguage?: "es" | "en";
  }>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const values = {
    displayName: edits.displayName ?? account.displayName,
    bio: edits.bio ?? account.bio,
    country: edits.country ?? account.country,
    preferredLanguage: edits.preferredLanguage ?? account.preferredLanguage,
  };
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await saveProfile({ data: values });
      await queryClient.invalidateQueries({ queryKey: ["account"] });
      setLocale(values.preferredLanguage);
      setEdits({});
      setMessage(es ? "Perfil guardado." : "Profile saved.");
    } catch {
      setMessage(es ? "No se pudo guardar el perfil." : "Unable to save profile.");
    } finally {
      setBusy(false);
    }
  }
  async function photo(file?: File) {
    const user = account.user;
    if (!file || !user) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setMessage(
        es
          ? "Elige una imagen JPG, PNG o WebP de hasta 2 MB."
          : "Choose a JPG, PNG or WebP image up to 2 MB.",
      );
      return;
    }
    setUploading(true);
    setMessage("");
    const path = `${user.id}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    try {
      const uploaded = await supabase.storage
        .from("account-avatars")
        .upload(path, file, { contentType: file.type });
      if (uploaded.error) throw uploaded.error;
      try {
        await saveProfile({ data: { ...values, avatarPath: path } });
      } catch (error) {
        await supabase.storage.from("account-avatars").remove([path]);
        throw error;
      }
      if (account.avatarPath)
        await supabase.storage.from("account-avatars").remove([account.avatarPath]);
      await queryClient.invalidateQueries({ queryKey: ["account"] });
      setMessage(es ? "Foto actualizada." : "Photo updated.");
    } catch {
      setMessage(es ? "No se pudo subir la foto." : "Unable to upload photo.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }
  async function removePhoto() {
    setUploading(true);
    setMessage("");
    try {
      await saveProfile({ data: { ...values, avatarPath: null } });
      if (account.avatarPath)
        await supabase.storage.from("account-avatars").remove([account.avatarPath]);
      await queryClient.invalidateQueries({ queryKey: ["account"] });
    } catch {
      setMessage(es ? "No se pudo quitar la foto." : "Unable to remove photo.");
    } finally {
      setUploading(false);
    }
  }
  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    if (
      !passwordSchema.safeParse(password).success ||
      password !== confirmation ||
      !currentPassword
    ) {
      setMessage(
        es
          ? "Las contraseñas deben coincidir y tener al menos 8 caracteres."
          : "Passwords must match and contain at least 8 characters.",
      );
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password,
        current_password: currentPassword,
      });
      if (error) throw error;
      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      setMessage(es ? "Contraseña actualizada." : "Password updated.");
    } catch {
      setMessage(
        es
          ? "No se pudo cambiar. Revisa tu contraseña actual."
          : "Unable to change password. Check your current password.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account-surface mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-5 border-b border-border pb-8">
        <div>
          <p className="naat-kicker">{es ? "Ajustes" : "Settings"}</p>
          <h1 className="font-display text-4xl">{es ? "Cuenta" : "Account"}</h1>
          <p className="mt-2 break-all text-sm text-muted-foreground">{account.user?.email}</p>
        </div>
        <Button asChild>
          <Link to="/conversaciones">
            <MessageSquare />
            {es ? "Historial" : "History"}
          </Link>
        </Button>
      </div>
      <Tabs defaultValue="profile" className="mt-8">
        <TabsList className="mb-8">
          <TabsTrigger value="profile">{es ? "Perfil" : "Profile"}</TabsTrigger>
          <TabsTrigger value="security">{es ? "Seguridad" : "Security"}</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <div className="grid gap-10 md:grid-cols-[220px_1fr]">
            <div>
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary">
                {account.avatarUrl ? (
                  <img
                    src={account.avatarUrl}
                    alt={es ? "Foto de perfil" : "Profile photo"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-10 w-10 text-muted-foreground" />
                )}
              </div>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label={es ? "Foto de perfil" : "Profile photo"}
                className="hidden"
                onChange={(e) => void photo(e.target.files?.[0])}
              />
              <Button
                variant="outline"
                className="mt-4"
                disabled={uploading}
                onClick={() => fileInput.current?.click()}
              >
                {uploading ? <Loader2 className="animate-spin" /> : <Camera />}
                {es ? "Cambiar foto" : "Change photo"}
              </Button>
              {account.avatarPath && (
                <Button
                  variant="link"
                  className="mt-2 block px-0 text-muted-foreground"
                  disabled={uploading}
                  onClick={removePhoto}
                >
                  {es ? "Quitar foto" : "Remove photo"}
                </Button>
              )}
            </div>
            <form onSubmit={save} className="max-w-xl space-y-5">
              <label className="block text-sm font-medium">
                {es ? "Nombre" : "Display name"}
                <Input
                  className="mt-2 h-11"
                  autoComplete="name"
                  value={values.displayName}
                  onChange={(e) => setEdits({ ...edits, displayName: e.target.value })}
                  maxLength={100}
                  required
                />
              </label>
              <label className="block text-sm font-medium">
                {es ? "Acerca de ti" : "About you"}
                <Textarea
                  className="mt-2 min-h-28"
                  value={values.bio}
                  onChange={(e) => setEdits({ ...edits, bio: e.target.value })}
                  maxLength={500}
                />
              </label>
              <label className="block text-sm font-medium">
                {es ? "País" : "Country"}
                <Input
                  className="mt-2 h-11"
                  autoComplete="country-name"
                  value={values.country}
                  onChange={(e) => setEdits({ ...edits, country: e.target.value })}
                  maxLength={80}
                />
              </label>
              <div className="space-y-2">
                <label id="language-label" className="text-sm font-medium">
                  {es ? "Idioma preferido" : "Preferred language"}
                </label>
                <Select
                  value={values.preferredLanguage}
                  onValueChange={(value) =>
                    setEdits({ ...edits, preferredLanguage: value === "en" ? "en" : "es" })
                  }
                >
                  <SelectTrigger aria-labelledby="language-label" className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button disabled={busy || uploading} type="submit">
                {busy ? <Loader2 className="animate-spin" /> : <Check />}
                {es ? "Guardar cambios" : "Save changes"}
              </Button>
            </form>
          </div>
        </TabsContent>
        <TabsContent value="security">
          <form onSubmit={changePassword} className="max-w-xl space-y-5">
            <h2 className="text-xl font-semibold">
              {es ? "Cambiar contraseña" : "Change password"}
            </h2>
            <label className="block text-sm">
              {es ? "Contraseña actual" : "Current password"}
              <Input
                className="mt-2 h-11"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                maxLength={128}
              />
            </label>
            <label className="block text-sm">
              {es ? "Nueva contraseña" : "New password"}
              <Input
                className="mt-2 h-11"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                maxLength={128}
              />
            </label>
            <label className="block text-sm">
              {es ? "Confirmar contraseña" : "Confirm password"}
              <Input
                className="mt-2 h-11"
                type="password"
                autoComplete="new-password"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                required
                minLength={8}
                maxLength={128}
              />
            </label>
            <Button type="submit" disabled={busy}>
              {es ? "Actualizar contraseña" : "Update password"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
      {message && (
        <p role="status" className="mt-6 border-l-2 border-brand pl-4 text-sm">
          {message}
        </p>
      )}
      <div className="mt-12 border-t border-border pt-6">
        <h2 className="font-display text-2xl">{es ? "Datos y privacidad" : "Data and privacy"}</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {es
            ? "El tema y el idioma viven en este navegador y, si guardas el perfil, el idioma y el país quedan en tu cuenta. Para borrar la cuenta escribe a hola@naat.si desde el correo con el que entraste."
            : "Theme and language live in this browser. Saving the profile keeps language and country on your account. To delete the account, email hola@naat.si from the address you used to sign in."}
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          {account.isAdmin && (
            <Button asChild variant="outline">
              <Link to="/admin/analytics">
                <ShieldCheck />
                {es ? "Analítica privada" : "Private analytics"}
              </Link>
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={() => {
              void account
                .signOut()
                .catch(() =>
                  setMessage(
                    es
                      ? "No se pudo cerrar sesión. Inténtalo de nuevo."
                      : "Unable to sign out. Please try again.",
                  ),
                );
            }}
          >
            <LogOut />
            {es ? "Cerrar sesión" : "Sign out"}
          </Button>
        </div>
      </div>
    </div>
  );
}
