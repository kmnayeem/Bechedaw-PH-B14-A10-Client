"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, type Category } from "@/lib/api";
import { btnGhost, btnPrimary, EmptyState, ErrorBox, inputCls, labelCls } from "@/components/ui";

export default function AdminCategories() {
  const [cats, setCats] = useState<Category[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [attempt, setAttempt] = useState(0);

  async function load() {
    try { const r = await api.get<{ categories: Category[] }>("/api/categories?all=true"); setCats(r.categories); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load categories."); }
  }
  useEffect(() => { load(); }, [attempt]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = { name: String(fd.get("name") || ""), description: String(fd.get("description") || ""), image: String(fd.get("image") || ""), isActive: String(fd.get("isActive") || "") !== "false" };
    const toastId = toast.loading(editing ? "Updating category..." : "Creating category...");
    try {
      if (editing) { await api.patch(`/api/admin/categories/${editing._id}`, payload); toast.success("Category updated successfully!", { id: toastId }); }
      else { await api.post("/api/admin/categories", payload); toast.success("Category created successfully!", { id: toastId }); }
      setEditing(null);
      (e.target as HTMLFormElement).reset();
      load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Save failed.", { id: toastId }); }
  }

  async function remove(c: Category) {
    if (!confirm(`Delete category "${c.name}"? Categories with listings cannot be deleted.`)) return;
    const toastId = toast.loading("Deleting category...");
    try { await api.del(`/api/admin/categories/${c._id}`); toast.success("Category deleted successfully!", { id: toastId }); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed.", { id: toastId }); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Categories</h1>
      <p className="mb-6 mt-1 text-sm text-stone-500 dark:text-stone-400">Manage marketplace categories. A category with listings is protected from deletion.</p>
      <form key={editing?._id || "new"} onSubmit={submit} className="mb-6 max-w-xl space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <h2 className="font-bold">{editing ? "Edit category" : "New category"}</h2>
        <div><label htmlFor="ac-name" className={labelCls}>Name *</label><input id="ac-name" name="name" required defaultValue={editing?.name || ""} className={inputCls} /></div>
        <div><label htmlFor="ac-desc" className={labelCls}>Description</label><input id="ac-desc" name="description" defaultValue={editing?.description || ""} className={inputCls} /></div>
        <div><label htmlFor="ac-img" className={labelCls}>Image URL</label><input id="ac-img" name="image" defaultValue={editing?.image || ""} className={inputCls} placeholder="https://…" /></div>
        <div><label htmlFor="ac-active" className={labelCls}>Status</label>
          <select id="ac-active" name="isActive" defaultValue={String(editing?.isActive !== false)} className={inputCls}><option value="true">Active</option><option value="false">Inactive</option></select>
        </div>
        <div className="flex gap-2">
          <button className={btnPrimary}>{editing ? "Save changes" : "Create category"}</button>
          {editing && <button type="button" onClick={() => setEditing(null)} className={btnGhost}>Cancel edit</button>}
        </div>
      </form>

      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !cats ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : cats.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Live listings</th><th className="px-4 py-3">Active</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>{cats.map((c) => (
              <tr key={c._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                <td className="px-4 py-3 font-medium">{c.name}<span className="block text-xs font-normal text-stone-500">{c.description || ""}</span></td>
                <td className="px-4 py-3">{c.listingCount || 0}</td>
                <td className="px-4 py-3">{c.isActive !== false ? "Yes" : "No"}</td>
                <td className="px-4 py-3"><span className="flex gap-3"><button onClick={() => setEditing(c)} className="font-semibold text-amber-700 hover:underline">Edit</button><button onClick={() => remove(c)} className="font-semibold text-red-600 hover:underline">Delete</button></span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <EmptyState title="No categories yet" text="Create your first category above — sellers need one to list items." />}
    </div>
  );
}
