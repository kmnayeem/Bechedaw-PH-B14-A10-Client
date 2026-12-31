"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api, API_URL, type Category, type Listing } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { btnGhost, btnPrimary, inputCls, labelCls } from "@/components/ui";

export default function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<string[]>(listing?.images || []);
  const [description, setDescription] = useState(listing?.description || "");
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .get<{ categories: Category[] }>("/api/categories", false)
      .then((c) => setCategories(c.categories || []))
      .catch(() => toast.error("Could not load categories."));
  }, []);

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const { data } = await authClient.token();
      const form = new FormData();
      Array.from(files)
        .slice(0, 8 - images.length)
        .forEach((f) => form.append("images", f));
      const res = await fetch(`${API_URL}/api/upload/listing-images`, {
        method: "POST",
        headers: data?.token ? { Authorization: `Bearer ${data.token}` } : {},
        body: form,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Upload failed");
      const uploaded =
        body.imageUrls || body.urls || (body.imageUrl ? [body.imageUrl] : []);
      setImages((prev) => [...prev, ...uploaded].slice(0, 8));
      toast.success("Images uploaded.");
    } catch (e) {
      toast.error(
        e instanceof Error
          ? e.message
          : "Image upload failed. You can also paste image URLs below.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || uploading) return;

    const fd = new FormData(e.currentTarget);
    const extraUrls = String(fd.get("imageUrls") || "")
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter((s) => /^https?:\/\//i.test(s));

    const payload = {
      title: String(fd.get("title") || "").trim(),
      description: description.trim(),
      categoryId: String(fd.get("categoryId") || ""),
      price: Number(fd.get("price")),
      condition: String(fd.get("condition") || ""),
      location: String(fd.get("location") || "").trim(),
      quantity: Math.max(1, Math.floor(Number(fd.get("quantity") || 1))),
      images: [...images, ...extraUrls].slice(0, 8),
    };

    if (!payload.title || !payload.description || !payload.categoryId || !payload.location) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (!Number.isFinite(payload.price) || payload.price <= 0) {
      toast.error("Price must be greater than 0.");
      return;
    }

    setBusy(true);
    try {
      if (listing) {
        await api.patch(`/api/seller/listings/${listing._id}`, payload);
        toast.success("Listing updated.");
      } else {
        await api.post("/api/seller/listings", payload);
        toast.success("Listing submitted for admin approval.");
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="max-w-2xl space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <div>
        <label htmlFor="lf-title" className={labelCls}>
          Product Title *
        </label>
        <input
          id="lf-title"
          name="title"
          required
          maxLength={120}
          defaultValue={listing?.title || ""}
          className={inputCls}
          placeholder="e.g. iPhone 12 — 128GB, battery 89%"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="lf-desc" className="text-sm font-medium text-stone-700 dark:text-stone-200">
            Description *
          </label>
          <span className="text-xs text-stone-400">
            {description.length} / 3000
          </span>
        </div>
        <textarea
          id="lf-desc"
          name="description"
          required
          rows={5}
          maxLength={3000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputCls}
          placeholder="Condition details, what's included, reason for selling…"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lf-cat" className={labelCls}>
            Category *
          </label>
          <select
            id="lf-cat"
            name="categoryId"
            required
            defaultValue={listing?.categoryId || ""}
            className={inputCls}
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lf-cond" className={labelCls}>
            Condition *
          </label>
          <select
            id="lf-cond"
            name="condition"
            required
            defaultValue={listing?.condition || "used"}
            className={inputCls}
          >
            <option value="new">New</option>
            <option value="like-new">Like new</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>

        <div>
          <label htmlFor="lf-price" className={labelCls}>
            Price (৳ BDT) *
          </label>
          <input
            id="lf-price"
            name="price"
            type="number"
            min="1"
            step="1"
            required
            defaultValue={listing?.price ?? ""}
            className={inputCls}
            placeholder="e.g. 25000"
          />
        </div>

        <div>
          <label htmlFor="lf-qty" className={labelCls}>
            Quantity *
          </label>
          <input
            id="lf-qty"
            name="quantity"
            type="number"
            min="1"
            step="1"
            required
            defaultValue={listing?.quantity ?? 1}
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="lf-loc" className={labelCls}>
            Location *
          </label>
          <input
            id="lf-loc"
            name="location"
            required
            maxLength={120}
            defaultValue={listing?.location || ""}
            className={inputCls}
            placeholder="e.g. Mirpur, Dhaka"
          />
        </div>
      </div>

      <div>
        <label htmlFor="lf-files" className={labelCls}>
          Product Photos (up to 8, JPG/PNG/WEBP, max 5 MB each)
        </label>
        <label
          htmlFor="lf-files"
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            uploadFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition ${
            dragOver
              ? "border-amber-600 bg-amber-50 dark:bg-stone-800"
              : "border-stone-300 bg-stone-50/70 hover:border-amber-600 dark:border-stone-700 dark:bg-stone-950/50"
          }`}
        >
          {uploading ? (
            <Loader2 size={24} className="animate-spin text-amber-700" />
          ) : (
            <ImagePlus size={24} className="text-amber-700 dark:text-amber-400" />
          )}
          <span className="text-sm font-medium text-stone-700 dark:text-stone-200">
            {uploading
              ? "Uploading images…"
              : "Click or drag & drop product photos here"}
          </span>
          <input
            id="lf-files"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => uploadFiles(e.target.files)}
          />
        </label>

        {images.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {images.map((src, i) => (
              <span key={i} className="relative h-20 w-24 overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700">
                <Image src={src} alt="" fill sizes="96px" className="object-cover" />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setImages((v) => v.filter((_, x) => x !== i))}
                  className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-black"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <label htmlFor="lf-urls" className={`${labelCls} mt-4`}>
          Or paste image URLs (one per line)
        </label>
        <textarea
          id="lf-urls"
          name="imageUrls"
          rows={2}
          className={inputCls}
          placeholder="https://…"
        />
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button disabled={busy || uploading} className={btnPrimary}>
          {busy && <Loader2 size={16} className="animate-spin" />}
          {busy
            ? "Submitting…"
            : listing
              ? "Save changes"
              : "Submit for Approval"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className={btnGhost}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
