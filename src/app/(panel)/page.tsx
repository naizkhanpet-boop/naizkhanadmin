'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminApi, money, TYPE_LABELS } from '@/lib/api';
import { ErrorBox, PageHeader } from '@/components/ui';

interface Stats {
  users: number;
  new_users_week: number;
  active_listings: number;
  paid_frame_listings: number;
  pending_payments: number;
  pending_reviews: number;
  pending_renewals: number;
  revenue_month: number;
  revenue_total: number;
  active_lost_found: number;
  byType: { type: string; n: number }[];
  daily: { day: string; revenue: number; listings: number }[];
}

export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi<Stats>('/admin/stats')
      .then(setS)
      .catch((e) => setError(e.message));
  }, []);

  if (!s) return error ? <ErrorBox text={error} /> : <p className="font-bold text-brown-muted">Ачаалж байна...</p>;

  const maxRev = Math.max(1, ...s.daily.map((d) => d.revenue));
  const tiles = [
    { label: 'Энэ сарын орлого', value: money(s.revenue_month), tone: 'text-leaf' },
    { label: 'Нийт орлого', value: money(s.revenue_total), tone: 'text-brown' },
    { label: 'Идэвхтэй зар', value: s.active_listings, tone: 'text-brown' },
    { label: 'Төлбөртэй frame-тэй', value: s.paid_frame_listings, tone: 'text-gold-deep' },
    { label: 'Хэрэглэгч', value: s.users, sub: `+${s.new_users_week} энэ 7 хоногт`, tone: 'text-brown' },
    { label: 'Алга болсон (идэвхтэй)', value: s.active_lost_found, tone: 'text-berry-dark' }
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Хянах самбар" subtitle="Naizkhan.love-ийн ерөнхий байдал" />

      {s.pending_reviews > 0 && (
        <Link href="/requests" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold-pale bg-[#FFFBEF] p-4 font-black">
          <span>{s.pending_reviews} зар, бараа, үйлчилгээний хүсэлт шалгалт хүлээж байна</span>
          <span className="text-berry-dark">Шалгах →</span>
        </Link>
      )}
      {s.pending_renewals > 0 && (
        <Link href="/payments" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-line bg-white p-4 font-black">
          <span>{s.pending_renewals} сунгалтын төлбөр хүлээж байна</span>
          <span className="text-berry-dark">Шалгах →</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="a-card flex flex-col gap-1">
            <span className="text-sm font-bold text-brown-muted">{t.label}</span>
            <span className={`text-2xl font-black sm:text-3xl ${t.tone}`}>{t.value}</span>
            {t.sub && <span className="text-xs font-bold text-brown-muted">{t.sub}</span>}
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="a-card lg:col-span-2">
          <h2 className="font-black">Сүүлийн 14 хоногийн орлого</h2>
          <div className="mt-5 flex h-48 gap-1.5" role="img" aria-label="Өдөр тутмын орлогын график">
            {s.daily.map((d) => (
              <div key={d.day} className="group flex h-full flex-1 flex-col items-center gap-1">
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-peach transition group-hover:bg-berry"
                    style={{ height: `${Math.max(2, (d.revenue / maxRev) * 100)}%` }}
                    title={`${d.day}: ${money(d.revenue)} · ${d.listings} шинэ зар`}
                  />
                </div>
                <span className="text-[10px] font-bold text-brown-muted">{d.day.slice(3)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="a-card">
          <h2 className="font-black">Идэвхтэй зар төрлөөр</h2>
          <div className="mt-4 flex flex-col gap-3">
            {['pet', 'product', 'service'].map((t) => {
              const n = s.byType.find((b) => b.type === t)?.n || 0;
              const pct = s.active_listings ? Math.round((n / s.active_listings) * 100) : 0;
              return (
                <div key={t} className="flex flex-col gap-1">
                  <div className="flex justify-between text-sm font-black">
                    <span>{TYPE_LABELS[t]}</span>
                    <span>{n}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full bg-brown" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
