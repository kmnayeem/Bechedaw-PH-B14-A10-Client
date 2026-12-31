"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { api, API_URL, getMe, type AppUser } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { btnPrimary, ErrorBox, inputCls, labelCls } from "@/components/ui";

export default function ProfileForm({ sellerFields = false }: { sellerFields?: boolean }) {
  const [me, setMe] = useState<AppUser | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    try { const r = await getMe(); setMe(r.user); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load profile."); }
  }
  useEffect(() => { load(); }, []);

  async function uploadPhoto(file: File) {
    setUploading(true);
    try {
      const { data } = await authClient.token();
      const form = new FormData();
      form.append("image", file);
      const res = await fetch(`${API_URL}/api/upload/profile-image`, { method: "POST", headers: data?.token ? { Authorization: `Bearer ${data.token}` } : {}, body: form });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Upload failed");
      const updated = await api.patch<{ user: AppUser }>("/api/users/me/profile", { profileImage: body.imageUrl });
      setMe(updated.user);
      toast.success("Profile photo updated.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Photo upload failed."); }
    finally { setUploading(false); }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, string> = {
      name: String(fd.get("name") || ""),
      phone: String(fd.get("phone") || ""),
      address: String(fd.get("address") || ""),
    };
    if (sellerFields) {
      payload.businessName = String(fd.get("businessName") || "");
      payload.businessDescription = String(fd.get("businessDescription") || "");
    }
    setBusy(true);
    try {
      const r = await api.patch<{ user: AppUser }>("/api/users/me/profile", payload);
      setMe(r.user);
      toast.success("Profile updated.");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not update profile."); }
    finally { setBusy(false); }
  }

  if (error) return <ErrorBox message={error} retry={load} />;
  if (!me) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Profile Settings</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">Only your own profile can be edited here. Role and seller approval are managed by admins.</p>
      <div className="max-w-xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="mb-6 flex items-center gap-4">
          <span className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-amber-100 text-xl font-bold text-amber-800 dark:bg-stone-800 dark:text-amber-300">
            {me.profileImage || me.image ? <Image src={(me.profileImage || me.image) as string} alt={me.name} fill sizes="64px" className="object-cover" /> : (me.name || "U").charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="font-semibold">{me.name}</p>
            <p className="text-xs text-stone-500">{me.email} · <span className="capitalize">{me.role}</span>{me.role === "seller" ? ` · ${me.sellerStatus || "pending"}` : ""}</p>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold hover:border-amber-600 dark:border-stone-700">
              {uploading ? "Uploading…" : "Change photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPhoto(f); }} />
            </label>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><label htmlFor="pf-name" className={labelCls}>Name</label><input id="pf-name" name="name" required defaultValue={me.name} className={inputCls} /></div>
          <div><label htmlFor="pf-phone" className={labelCls}>Phone</label><input id="pf-phone" name="phone" defaultValue={me.phone || ""} className={inputCls} placeholder="01XXXXXXXXX" /></div>
          <div><label htmlFor="pf-addr" className={labelCls}>Address</label><input id="pf-addr" name="address" defaultValue={me.address || ""} className={inputCls} placeholder="House, road, area, city" /></div>
          {sellerFields && (
            <>
              <div><label htmlFor="pf-bn" className={labelCls}>Business name</label><input id="pf-bn" name="businessName" defaultValue={me.businessName || ""} className={inputCls} /></div>
              <div><label htmlFor="pf-bd" className={labelCls}>Business description</label><textarea id="pf-bd" name="businessDescription" rows={3} defaultValue={me.businessDescription || ""} className={inputCls} /></div>
            </>
          )}
          <button disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Save changes"}</button>
        </form>
      </div>
    </div>
  );
}
