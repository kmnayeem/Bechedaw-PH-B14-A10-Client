"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { api, API_URL, type Category, type Listing } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { btnGhost, btnPrimary, inputCls, labelCls } from "@/components/ui";

export default function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<string[]>(listing?.images || []);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get<{ categories: Category[] }>("/api/categories", false).then((c) => setCategories(c.categories || [])).catch(() => toast.error("Could not load categories."));
  }, []);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const { data } = await authClient.token();
      const form = new FormData();
      Array.from(files).slice(0, 8 - images.length).forEach((f) => form.append("images", f));
      const res = await fetch(`${API_URL}/api/upload/listing-images`, { method: "POST", headers: data?.token ? { Authorization: `Bearer ${data.token}` } : {}, body: form });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Upload failed");
      setImages((prev) => [...prev, ...(body.imageUrls || body.urls || (body.imageUrl ? [body.imageUrl] : []))].slice(0, 8));
      toast.success("Images uploaded.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Image upload failed. You can also paste image URLs below."); }
    finally { setUploading(false); }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const extraUrls = String(fd.get("imageUrls") || "").split(/[\n,]/).map((s) => s.trim()).filter((s) => /^https?:\/\//i.test(s));
    const payload = {
      title: String(fd.get("title") || ""),
      description: String(fd.get("description") || ""),
      categoryId: String(fd.get("categoryId") || ""),
      price: Number(fd.get("price")),
      condition: String(fd.get("condition") || ""),
      location: String(fd.get("location") || ""),
      images: [...images, ...extraUrls].slice(0, 8),
    };
    setBusy(true);
    try {
      if (listing) {
        await api.patch(`/api/seller/listings/${listing._id}`, payload);
        toast.success("Listing updated." + (listing.status === "approved" ? " It was sent back for re-approval." : ""));
        router.push("/dashboard/seller/listings");
      } else {
        await api.post("/api/seller/listings", payload);
        toast.success("Listing submitted for admin approval.");
        router.push("/dashboard/seller/listings");
      }
      router.refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save listing."); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div><label htmlFor="lf-title" className={labelCls}>Title *</label><input id="lf-title" name="title" required maxLength={120} defaultValue={listing?.title || ""} className={inputCls} placeholder="e.g. iPhone 12 — 128GB, battery 89%" /></div>
      <div><label htmlFor="lf-desc" className={labelCls}>Description *</label><textarea id="lf-desc" name="description" required rows={5} maxLength={3000} defaultValue={listing?.description || ""} className={inputCls} placeholder="Condition details, what's included, reason for selling…" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="lf-cat" className={labelCls}>Category *</label>
          <select id="lf-cat" name="categoryId" required defaultValue={listing?.categoryId || ""} className={inputCls}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div><label htmlFor="lf-cond" className={labelCls}>Condition *</label>
          <select id="lf-cond" name="condition" required defaultValue={listing?.condition || "used"} className={inputCls}>
            <option value="new">New</option><option value="like-new">Like new</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
          </select>
        </div>
        <div><label htmlFor="lf-price" className={labelCls}>Price (৳) *</label><input id="lf-price" name="price" type="number" min="1" step="1" required defaultValue={listing?.price ?? ""} className={inputCls} placeholder="e.g. 25000" /></div>
        <div><label htmlFor="lf-loc" className={labelCls}>Location *</label><input id="lf-loc" name="location" required maxLength={120} defaultValue={listing?.location || ""} className={inputCls} placeholder="e.g. Mirpur, Dhaka" /></div>
      </div>

      <div>
        <label htmlFor="lf-files" className={labelCls}>Photos (up to 8, JPG/PNG/WEBP, max 5 MB each)</label>
        <input id="lf-files" type="file" accept="image/jpeg,image/png,image/webp" multiple className={inputCls} onChange={(e) => uploadFiles(e.target.files)} />
        {uploading && <p className="mt-1 text-xs text-stone-500">Uploading images…</p>}
        {images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {images.map((src, i) => (
              <span key={i} className="relative h-20 w-24 overflow-hidden rounded-xl">
                <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => setImages((v) => v.filter((_, x) => x !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X size={12} /></button>
              </span>
            ))}
          </div>
        )}
        <label htmlFor="lf-urls" className={`${labelCls} mt-4`}>Or paste image URLs (one per line)</label>
        <textarea id="lf-urls" name="imageUrls" rows={2} className={inputCls} placeholder="https://…" />
      </div>

      <div className="flex flex-wrap gap-3">
        <button disabled={busy || uploading} className={btnPrimary}>{busy ? "Saving…" : listing ? "Save changes" : "Submit for approval"}</button>
        <button type="button" onClick={() => router.back()} className={btnGhost}>Cancel</button>
      </div>
      {!listing && <p className="text-xs text-stone-500">New listings start as pending and appear publicly only after an admin approves them.</p>}
    </form>
  );
}
