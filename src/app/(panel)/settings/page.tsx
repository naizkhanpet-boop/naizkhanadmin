'use client';

import { useEffect, useState } from 'react';
import { adminApi, FRAME_LABELS } from '@/lib/api';
import { ErrorBox, PageHeader } from '@/components/ui';

const PAID = ['gold', 'stars', 'rainbow', 'hearts', 'vip'] as const;

interface Settings {
  listing_price: number;
  product_price: number;
  service_price: number;
  listing_days: number;
  adopt_price: number;
  frame_prices: Record<string, number>;
  bank_info: { bank: string; account: string; holder: string; note: string };
}

const num = (v: string) => Number(v.replace(/\D/g, '') || 0);

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    adminApi<{ settings: Settings }>('/admin/settings')
      .then((d) => setS(d.settings))
      .catch((e) => setError(e.message));
  }, []);

  if (!s) return error ? <ErrorBox text={error} /> : <p className="font-bold text-brown-muted">Ачаалж байна...</p>;

  const save = async () => {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const d = await adminApi<{ settings: Settings }>('/admin/settings', { method: 'PUT', body: s });
      setS(d.settings);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Тохиргоо" subtitle="Үнэ, хугацаа, төлбөр хүлээн авах данс" />

      <section className="a-card flex flex-col gap-4">
        <h2 className="font-black">Зарын үнэ</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="a-label">
            Амьтны зар (₮)
            <input className="a-input" inputMode="numeric" value={s.listing_price} onChange={(e) => setS({ ...s, listing_price: num(e.target.value) })} />
          </label>
          <label className="a-label">
            Бараа (₮)
            <input className="a-input" inputMode="numeric" value={s.product_price ?? 3000} onChange={(e) => setS({ ...s, product_price: num(e.target.value) })} />
          </label>
          <label className="a-label">
            Үйлчилгээ (₮)
            <input className="a-input" inputMode="numeric" value={s.service_price ?? 15000} onChange={(e) => setS({ ...s, service_price: num(e.target.value) })} />
          </label>
          <label className="a-label">
            Хугацаа (хоног)
            <input className="a-input" inputMode="numeric" value={s.listing_days} onChange={(e) => setS({ ...s, listing_days: num(e.target.value) })} />
          </label>
          <label className="a-label">
            Үрчлүүлэх зар (₮)
            <input className="a-input" inputMode="numeric" value={s.adopt_price} onChange={(e) => setS({ ...s, adopt_price: num(e.target.value) })} />
          </label>
        </div>
        <p className="text-xs font-bold text-brown-muted">0 гэвэл тухайн зар үнэгүй бөгөөд шууд нийтлэгдэнэ.</p>
      </section>

      <section className="a-card flex flex-col gap-4">
        <h2 className="font-black">Төлбөртэй frame-ийн нэмэлт үнэ</h2>
        <div className="grid gap-4 sm:grid-cols-5">
          {PAID.map((f) => (
            <label key={f} className="a-label">
              {FRAME_LABELS[f]}
              <input
                className="a-input"
                inputMode="numeric"
                value={s.frame_prices[f] ?? 0}
                onChange={(e) => setS({ ...s, frame_prices: { ...s.frame_prices, [f]: num(e.target.value) } })}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="a-card flex flex-col gap-4">
        <h2 className="font-black">Төлбөр хүлээн авах данс</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="a-label">
            Банк
            <input className="a-input" value={s.bank_info.bank} onChange={(e) => setS({ ...s, bank_info: { ...s.bank_info, bank: e.target.value } })} />
          </label>
          <label className="a-label">
            Дансны дугаар
            <input className="a-input" value={s.bank_info.account} onChange={(e) => setS({ ...s, bank_info: { ...s.bank_info, account: e.target.value } })} />
          </label>
          <label className="a-label">
            Хүлээн авагч
            <input className="a-input" value={s.bank_info.holder} onChange={(e) => setS({ ...s, bank_info: { ...s.bank_info, holder: e.target.value } })} />
          </label>
          <label className="a-label sm:col-span-3">
            Хэрэглэгчид харагдах тэмдэглэл
            <input className="a-input" value={s.bank_info.note} onChange={(e) => setS({ ...s, bank_info: { ...s.bank_info, note: e.target.value } })} />
          </label>
        </div>
      </section>

      <ErrorBox text={error} />
      <div className="flex items-center gap-3">
        <button type="button" className="a-btn-primary min-h-[44px] px-6" disabled={saving} onClick={save}>
          {saving ? 'Хадгалж байна...' : 'Хадгалах'}
        </button>
        {saved && <span className="font-black text-leaf">Хадгалагдлаа</span>}
      </div>

      <form
        className="a-card flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setPwMsg('');
          try {
            await adminApi('/admin/password', { method: 'POST', body: pw });
            setPw({ current: '', next: '' });
            setPwMsg('Нууц үг солигдлоо');
          } catch (err) {
            setPwMsg(err instanceof Error ? err.message : 'Алдаа');
          }
        }}
      >
        <h2 className="font-black">Нууц үг солих</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="a-label">
            Одоогийн нууц үг
            <input type="password" className="a-input" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </label>
          <label className="a-label">
            Шинэ нууц үг (8+ тэмдэгт)
            <input type="password" className="a-input" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          </label>
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="a-btn-dark">
            Солих
          </button>
          {pwMsg && <span className="text-sm font-black">{pwMsg}</span>}
        </div>
      </form>
    </div>
  );
}
