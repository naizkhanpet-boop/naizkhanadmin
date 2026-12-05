"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi, dt, money } from "@/lib/api";
import { Badge, Empty, ErrorBox, PageHeader, Pager } from "@/components/ui";

interface AdminUser {
  id: string;
  name: string;
  phone: string;
  isBlocked: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  listingsCount: number;
  paidTotal: number;
}

interface PinResult {
  name: string;
  phone: string;
  pin: string;
}

export default function UsersPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    items: AdminUser[];
    total: number;
    pages: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [pinResult, setPinResult] = useState<PinResult | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (q.trim()) qs.set("q", q.trim());
    adminApi<{ items: AdminUser[]; total: number; pages: number }>(
      `/admin/users?${qs}`,
    )
      .then(setData)
      .catch((e) => setError(e.message));
  }, [page, q]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleBlock = async (u: AdminUser) => {
    const text = u.isBlocked
      ? `${u.name}-ийн бүртгэлийг нээх үү?`
      : `${u.name}-ийн бүртгэлийг хаах уу? Түүний идэвхтэй бүх зар нуугдана.`;
    if (!window.confirm(text)) return;
    try {
      await adminApi(`/admin/users/${u.id}/block`, {
        method: "POST",
        body: { blocked: !u.isBlocked },
      });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа");
    }
  };

  const resetPin = async (u: AdminUser) => {
    if (
      !window.confirm(
        `${u.name} (${u.phone})-ийн PIN-ийг шинэчлэх үү?\n\nЗөвхөн тухайн хүн өөрөө утсаар эсвэл Facebook-ээр хандсан бол шинэчилнэ үү.`,
      )
    )
      return;
    setError("");
    setResettingId(u.id);
    try {
      const d = await adminApi<{
        pin: string;
        user: { name: string; phone: string };
      }>(`/auth/admin/users/${u.id}/reset-pin`, {
        method: "POST",
      });
      setPinResult({ name: d.user.name, phone: d.user.phone, pin: d.pin });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Алдаа");
    } finally {
      setResettingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Хэрэглэгчид"
        subtitle={data ? `${data.total} хэрэглэгч` : ""}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load();
          }}
          className="flex gap-2"
        >
          <label>
            <span className="sr-only">Хайх</span>
            <input
              className="a-input"
              placeholder="Нэр эсвэл утас"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <button className="a-btn-dark" type="submit">
            Хайх
          </button>
        </form>
      </PageHeader>
      <ErrorBox text={error} />

      {pinResult && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-line bg-white p-5 shadow-card">
          <div>
            <p className="font-bold text-brown-muted">
              {pinResult.name} ({pinResult.phone})-ийн шинэ түр PIN:
            </p>
            <p className="mt-1 text-4xl font-black tracking-[0.4em] text-brown">
              {pinResult.pin}
            </p>
            <p className="mt-2 text-sm font-bold text-brown-muted">
              Энэ PIN-ийг зөвхөн тухайн хүнд хэлнэ. Энэ цонхыг хаасны дараа PIN
              дахин харагдахгүй.
            </p>
          </div>
          <button
            type="button"
            className="a-btn-dark"
            onClick={() => setPinResult(null)}
          >
            Хаах
          </button>
        </div>
      )}

      {!data ? (
        <p className="font-bold text-brown-muted">Ачаалж байна...</p>
      ) : data.items.length === 0 ? (
        <Empty text="Хэрэглэгч олдсонгүй" />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="w-full min-w-[860px]">
            <thead className="border-b-2 border-line">
              <tr>
                <th className="a-th">Нэр</th>
                <th className="a-th">Утас</th>
                <th className="a-th">Зар</th>
                <th className="a-th">Төлсөн</th>
                <th className="a-th">Бүртгүүлсэн</th>
                <th className="a-th">Сүүлд орсон</th>
                <th className="a-th" />
              </tr>
            </thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u.id} className="border-b border-line last:border-0">
                  <td className="a-td font-black">
                    {u.name}{" "}
                    {u.isBlocked && (
                      <Badge
                        label="Хаагдсан"
                        cls="bg-coral-soft text-berry-dark"
                      />
                    )}
                  </td>
                  <td className="a-td">{u.phone}</td>
                  <td className="a-td">{u.listingsCount}</td>
                  <td className="a-td">{money(u.paidTotal)}</td>
                  <td className="a-td">{dt(u.createdAt)}</td>
                  <td className="a-td">{dt(u.lastLoginAt)}</td>
                  <td className="a-td">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className="a-btn-ghost"
                        disabled={resettingId === u.id}
                        onClick={() => resetPin(u)}
                      >
                        {resettingId === u.id ? "..." : "PIN шинэчлэх"}
                      </button>
                      <button
                        type="button"
                        className={u.isBlocked ? "a-btn-ok" : "a-btn-ghost"}
                        onClick={() => toggleBlock(u)}
                      >
                        {u.isBlocked ? "Нээх" : "Хаах"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}
    </div>
  );
}
