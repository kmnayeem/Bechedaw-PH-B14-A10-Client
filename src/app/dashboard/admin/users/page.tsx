"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, type AppUser } from "@/lib/api";
import { btnGhost, EmptyState, ErrorBox, inputCls, StatusBadge } from "@/components/ui";

export default function AdminUsers() {
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState("");

  async function load() {
    try {
      const sp = new URLSearchParams({ limit: "50" });
      if (search) sp.set("search", search);
      if (role) sp.set("role", role);
      const r = await api.get<{ users: AppUser[] }>(`/api/admin/users?${sp}`);
      setUsers(r.users);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load users.");
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, role]);

  async function toggleBan(u: AppUser) {
    if (busyId) return;
    const willBan = !u.isBanned;
    if (!confirm(`${willBan ? "Ban" : "Unban"} ${u.name} (${u.email})?`)) return;

    let banReason = "";
    if (willBan) {
      banReason = (prompt("Optional reason for banning this account:", "") ?? "").trim();
    }

    setBusyId(u._id);
    const toastId = toast.loading(willBan ? "Banning user..." : "Unbanning user...");
    try {
      await api.patch(`/api/admin/users/${u._id}/ban`, {
        isBanned: willBan,
        ...(willBan && banReason ? { banReason } : {}),
      });
      toast.success(willBan ? "User banned successfully!" : "User unbanned successfully!", {
        id: toastId,
      });
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed.", { id: toastId });
    } finally {
      setBusyId("");
    }
  }

  function accountTypeLabel(u: AppUser) {
    if (u.role === "admin") return "Admin";
    if (u.role === "seller") {
      return u.sellerStatus === "approved"
        ? "Seller (Approved)"
        : `Seller (${u.sellerStatus || "pending"})`;
    }
    return "Buyer";
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Users</h1>
      <p className="mb-5 mt-1 text-sm text-stone-500 dark:text-stone-400">
        Search accounts and ban or unban users. Seller approvals are handled separately under Seller Applications.
      </p>

      <form
        className="mb-5 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email…"
          aria-label="Search users"
          className={`${inputCls} max-w-xs`}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Filter by role"
          className={`${inputCls} max-w-[180px]`}
        >
          <option value="">All roles</option>
          <option value="user">Buyer</option>
          <option value="seller">Seller</option>
          <option value="admin">Admin</option>
        </select>
        <button className={btnGhost}>Search</button>
      </form>

      {error ? (
        <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} />
      ) : !users ? (
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      ) : users.length ? (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Account Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u._id}
                  className="border-b border-stone-100 last:border-0 dark:border-stone-800"
                >
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                    {accountTypeLabel(u)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={u.isBanned ? "banned" : "active"} />
                    {u.isBanned && u.banReason && (
                      <span className="mt-1 block max-w-[200px] truncate text-xs text-stone-500" title={u.banReason}>
                        {u.banReason}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-500">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {u.role !== "admin" ? (
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => toggleBan(u)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                          u.isBanned
                            ? "border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                            : "border-red-300 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
                        }`}
                      >
                        {busyId === u._id
                          ? "Updating…"
                          : u.isBanned
                            ? "Unban User"
                            : "Ban User"}
                      </button>
                    ) : (
                      <span className="text-xs text-stone-400">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No users found" text="Try a different search or role filter." />
      )}
    </div>
  );
}
