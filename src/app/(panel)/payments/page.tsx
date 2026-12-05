'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi, dt, money, PAYMENT_STATUS, SITE_URL } from '@/lib/api';
import { Badge, Empty, ErrorBox, PageHeader, Pager, Tabs } from '@/components/ui';

interface Payment {
  id: string;
  listingId: string | null;
  kind: 'new' | 'renew';
  amount: number;
  breakdown: { label: string; amount: number }[];
  referenceCode: string;
  status: 'pending' | 'confirmed' | 'rejected';
  note: string | null;
  createdAt: string;
  confirmedAt: string | null;
  listingTitle?: string;
  userName?: string;
  userPhone?: string;
}

type Status = 'pending' | 'confirmed' | 'rejected' | '';

export default function PaymentsPage() {
  const [status, setStatus] = useState<Status>('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: Payment[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (status) qs.set('status', status);
    if (q.trim()) qs.set('q', q.trim());
    adminApi<{ items: Payment[]; total: number; pages: number }>(`/admin/payments?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [status, page, q]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, action: 'confirm' | 'reject') => {
    let note: string | null = null;
    if (action === 'reject') {
      note = window.prompt('Татгалзах шалтгаан (заавал биш):', 'Гүйлгээ олдсонгүй');
      if (note === null) return;
    } else if (!window.confirm('Гүйлгээ дансанд орсныг шалгасан уу? Батлахад зар шууд нийтлэгдэнэ.')) return;
    setBusy(id);
    setError('');
    try {
      await adminApi(`/admin/payments/${id}/${action}`, { method: 'POST', body: action === 'reject' ? { note } : {} });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Төлбөрүүд"
        subtitle="Дансны хуулгаас гүйлгээний утга (NZ-XXXXXX)-ийг тулгана. Шинэ зарын төлбөрийг батлахад зар хамт батлагдана — эсвэл Хүсэлтүүд хэсгээс зарыг харж батлаарай."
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
            <input className="a-input" placeholder="Код эсвэл утас" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <button className="a-btn-dark" type="submit">
            Хайх
          </button>
        </form>
      </PageHeader>

      <Tabs<Status>
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        options={[
          { id: 'pending', label: 'Хүлээгдэж буй' },
          { id: 'confirmed', label: 'Баталгаажсан' },
          { id: 'rejected', label: 'Татгалзсан' },
          { id: '', label: 'Бүгд' }
        ]}
      />
      <ErrorBox text={error} />

      {!data ? (
        <p className="font-bold text-brown-muted">Ачаалж байна...</p>
      ) : data.items.length === 0 ? (
        <Empty text="Төлбөр алга" />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="w-full min-w-[860px]">
            <thead className="border-b-2 border-line">
              <tr>
                <th className="a-th">Код</th>
                <th className="a-th">Дүн</th>
                <th className="a-th">Хэрэглэгч</th>
                <th className="a-th">Зар</th>
                <th className="a-th">Огноо</th>
                <th className="a-th">Төлөв</th>
                <th className="a-th" />
              </tr>
            </thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0">
                  <td className="a-td">
                    <span className="font-black tracking-wide">{p.referenceCode}</span>
                    <div className="text-xs text-brown-muted">{p.kind === 'renew' ? 'Сунгалт' : 'Шинэ зар'}</div>
                  </td>
                  <td className="a-td">
                    <span className="text-base font-black">{money(p.amount)}</span>
                    <div className="text-xs text-brown-muted">{p.breakdown.map((b) => b.label).join(' + ')}</div>
                  </td>
                  <td className="a-td">
                    {p.userName}
                    <div className="text-xs text-brown-muted">{p.userPhone}</div>
                  </td>
                  <td className="a-td max-w-[220px]">
                    {p.listingId ? (
                      <a href={`${SITE_URL}/zar/${p.listingId}`} target="_blank" rel="noreferrer" className="line-clamp-2 underline">
                        {p.listingTitle}
                      </a>
                    ) : (
                      <span className="text-brown-muted">Устгагдсан</span>
                    )}
                  </td>
                  <td className="a-td whitespace-nowrap">{dt(p.createdAt, true)}</td>
                  <td className="a-td">
                    <Badge {...PAYMENT_STATUS[p.status]} />
                    {p.note && <div className="mt-1 text-xs text-brown-muted">{p.note}</div>}
                  </td>
                  <td className="a-td">
                    {p.status === 'pending' && (
                      <div className="flex justify-end gap-2">
                        <button type="button" className="a-btn-ok" disabled={busy === p.id} onClick={() => act(p.id, 'confirm')}>
                          Батлах
                        </button>
                        <button type="button" className="a-btn-ghost" disabled={busy === p.id} onClick={() => act(p.id, 'reject')}>
                          Татгалзах
                        </button>
                      </div>
                    )}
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
