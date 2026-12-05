'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi, dt, money } from '@/lib/api';
import { Badge, Empty, ErrorBox, PageHeader, Pager } from '@/components/ui';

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

export default function UsersPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: AdminUser[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (q.trim()) qs.set('q', q.trim());
    adminApi<{ items: AdminUser[]; total: number; pages: number }>(`/admin/users?${qs}`)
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
      await adminApi(`/admin/users/${u.id}/block`, { method: 'POST', body: { blocked: !u.isBlocked } });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Хэрэглэгчид" subtitle={data ? `${data.total} хэрэглэгч` : ''}>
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
            <input className="a-input" placeholder="Нэр эсвэл утас" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <button className="a-btn-dark" type="submit">
            Хайх
          </button>
        </form>
      </PageHeader>
      <ErrorBox text={error} />

      {!data ? (
        <p className="font-bold text-brown-muted">Ачаалж байна...</p>
      ) : data.items.length === 0 ? (
        <Empty text="Хэрэглэгч олдсонгүй" />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="w-full min-w-[760px]">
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
                    {u.name} {u.isBlocked && <Badge label="Хаагдсан" cls="bg-coral-soft text-berry-dark" />}
                  </td>
                  <td className="a-td">{u.phone}</td>
                  <td className="a-td">{u.listingsCount}</td>
                  <td className="a-td">{money(u.paidTotal)}</td>
                  <td className="a-td">{dt(u.createdAt)}</td>
                  <td className="a-td">{dt(u.lastLoginAt)}</td>
                  <td className="a-td text-right">
                    <button type="button" className={u.isBlocked ? 'a-btn-ok' : 'a-btn-ghost'} onClick={() => toggleBlock(u)}>
                      {u.isBlocked ? 'Нээх' : 'Хаах'}
                    </button>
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
