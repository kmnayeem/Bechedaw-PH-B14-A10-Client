"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, type AppUser } from "@/lib/api";
import { btnGhost, EmptyState, ErrorBox, inputCls } from "@/components/ui";

export default function AdminUsers() {
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  async function load() {
    try {
      const sp = new URLSearchParams({ limit: "50" });
      if (search) sp.set("search", search);
      if (role) sp.set("role", role);
      const r = await api.get<{ users: AppUser[] }>(`/api/admin/users?${sp}`);
      setUsers(r.users); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load users."); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [attempt, role]);

  async function ban(u: AppUser) {
    if (!confirm(`${u.isBanned ? "Unban" : "Ban"} ${u.name} (${u.email})?`)) return;
    try { await api.patch(`/api/admin/users/${u._id}/ban`, { isBanned: !u.isBanned }); toast.success(u.isBanned ? "User unbanned." : "User banned."); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Action failed."); }
  }
  async function promote(u: AppUser) {
    const next = u.role === "seller" ? "user" : "seller";
    if (!confirm(`Set ${u.name} to ${next === "seller" ? "approved seller" : "buyer"}?`)) return;
    try { await api.patch(`/api/admin/users/${u._id}/role`, { role: next }); toast.success(next === "seller" ? "Promoted to approved seller." : "Role updated."); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Role update failed."); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Users</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">Search, ban/unban, and promote buyers to approved sellers. Admins cannot be created here.</p>
      <form className="mb-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" aria-label="Search users" className={`${inputCls} max-w-xs`} />
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role" className={`${inputCls} max-w-[180px]`}>
          <option value="">All roles</option><option value="user">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option>
        </select>
        <button className={btnGhost}>Search</button>
      </form>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !users ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : users.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Seller status</th><th className="px-4 py-3">Banned</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 capitalize">{u.sellerStatus || "—"}</td>
                  <td className="px-4 py-3">{u.isBanned ? "Yes" : "No"}</td>
                  <td className="px-4 py-3"><span className="flex flex-wrap gap-2">
                    {u.role !== "admin" && <button onClick={() => ban(u)} className="font-semibold text-red-600 hover:underline">{u.isBanned ? "Unban" : "Ban"}</button>}
                    {u.role !== "admin" && <button onClick={() => promote(u)} className="font-semibold text-amber-700 hover:underline">{u.role === "seller" ? "Make buyer" : "Make seller"}</button>}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No users found" text="Try a different search or role filter." />}
    </div>
  );
}
