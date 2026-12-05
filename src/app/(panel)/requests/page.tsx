'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi, ANIMAL_LABELS, attrsSummary, dt, FRAME_LABELS, money, thumb, TYPE_LABELS } from '@/lib/api';
import { Badge, Empty, ErrorBox, PageHeader, Tabs } from '@/components/ui';
import type { Listing, Payment } from '@/lib/types';

type Req = Listing & {
  sellerPhone?: string;
  isReReview: boolean;
  sellerActiveCount: number;
  payment: Payment | null;
};
type TypeFilter = '' | 'pet' | 'product' | 'service';

const CATEGORY: Record<string, string> = {
  sale: 'Зарна',
  adopt: 'Үрчлүүлнэ',
  food: 'Тэжээл',
  toy: 'Тоглоом',
  bed: 'Ор, байшин',
  wear: 'Хувцас, хүзүүвч',
  care: 'Арчилгаа',
  aqua: 'Аквариум',
  vet: 'Мал эмнэлэг',
  groom: 'Үс засалт',
  hotel: 'Амьтны буудал',
  train: 'Сургалт',
  walk: 'Алхуулах',
  other: 'Бусад'
};

export default function RequestsPage() {
  const [type, setType] = useState<TypeFilter>('');
  const [items, setItems] = useState<Req[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const load = useCallback(() => {
    adminApi<{ items: Req[] }>(`/admin/requests${type ? `?type=${type}` : ''}`)
      .then((d) => setItems(d.items))
      .catch((e) => setError(e.message));
  }, [type]);

  useEffect(() => {
    load();
  }, [load]);

  const approve = async (r: Req) => {
    const msg = r.payment
      ? `${r.payment.referenceCode} кодтой ${money(r.payment.amount)} дансанд орсныг шалгасан уу?\nБатлахад төлбөр баталгаажиж, зар шууд нийтлэгдэнэ.`
      : 'Зарыг батлаж нийтлэх үү?';
    if (!window.confirm(msg)) return;
    setBusy(r.id);
    setError('');
    try {
      await adminApi(`/admin/listings/${r.id}/approve`, { method: 'POST', body: {} });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    } finally {
      setBusy(null);
    }
  };

  const reject = async (r: Req) => {
    const reason = window.prompt('Татгалзах шалтгаан (хэрэглэгчид харагдана):', r.payment ? 'Төлбөр ороогүй' : 'Зураг тодорхойгүй');
    if (reason === null) return;
    setBusy(r.id);
    setError('');
    try {
      await adminApi(`/admin/listings/${r.id}/reject`, { method: 'POST', body: { reason } });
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
        title="Хүсэлтүүд"
        subtitle="Шинэ зар, бараа, үйлчилгээ болон зассан зарууд. Батлахад төлбөр хамт баталгаажиж, зар нийтлэгдэнэ."
      />
      <Tabs<TypeFilter>
        value={type}
        onChange={setType}
        options={[
          { id: '', label: 'Бүгд' },
          { id: 'pet', label: 'Амьтан' },
          { id: 'product', label: 'Бараа' },
          { id: 'service', label: 'Үйлчилгээ' }
        ]}
      />
      <ErrorBox text={error} />

      {!items ? (
        <p className="font-bold text-brown-muted">Ачаалж байна...</p>
      ) : items.length === 0 ? (
        <Empty text="Шалгах хүсэлт алга. Бүгд шийдэгдсэн!" />
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((r) => (
            <article key={r.id} className="a-card flex flex-col gap-4 lg:flex-row">
              <div className="flex shrink-0 flex-wrap gap-2 lg:w-[300px]">
                {r.images && r.images.length > 0 ? (
                  r.images.map((img) => (
                    <button
                      key={img.publicId}
                      type="button"
                      onClick={() => setPreview(img.url)}
                      className="h-[92px] w-[92px] overflow-hidden rounded-xl bg-sand"
                      aria-label="Зургийг томоор харах"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumb(img.url, 200) || ''} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))
                ) : (
                  <div className="flex h-[92px] w-[92px] items-center justify-center rounded-xl bg-sand text-xs font-bold text-brown-muted">
                    Зураггүй
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge label={TYPE_LABELS[r.type]} cls="bg-sand" />
                  <Badge label={CATEGORY[r.category] || r.category} cls="bg-sand" />
                  {r.type === 'pet' && <Badge label={FRAME_LABELS[r.frame]} cls={r.isPaidFrame ? 'bg-gold-pale' : 'bg-sand'} />}
                  {r.isReReview ? (
                    <Badge label="Зассан — дахин шалгах" cls="bg-sky-soft text-sky" />
                  ) : (
                    <Badge label="Шинэ" cls="bg-leaf-soft text-leaf" />
                  )}
                </div>
                <h2 className="text-lg font-black">{r.title}</h2>
                <p className="text-sm font-bold text-brown-muted">
                  {r.category === 'adopt' ? 'Үнэгүй' : r.price === null ? 'Үнэ тохирно' : money(r.price)} · {r.district}
                  {r.animal ? ` · ${ANIMAL_LABELS[r.animal]}${r.breed ? `, ${r.breed}` : ''}` : ''}
                </p>
                {attrsSummary(r.type, r.attrs as Record<string, unknown>) && (
                  <p className="text-sm font-black text-sky">{attrsSummary(r.type, r.attrs as Record<string, unknown>)}</p>
                )}
                {r.description && <p className="line-clamp-3 whitespace-pre-line text-sm font-semibold">{r.description}</p>}
                <p className="text-xs font-bold text-brown-muted">
                  {r.sellerName} · {r.sellerPhone} · холбоо барих {r.contactPhone} · идэвхтэй {r.sellerActiveCount} зартай · {dt(r.createdAt, true)}
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-3 lg:w-[230px]">
                {r.payment ? (
                  <div className="rounded-xl border-2 border-gold-pale bg-[#FFFBEF] p-3 text-sm">
                    <div className="font-bold text-brown-muted">Хүлээгдэж буй төлбөр</div>
                    <div className="text-lg font-black">{money(r.payment.amount)}</div>
                    <div className="font-black tracking-wide">{r.payment.referenceCode}</div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-leaf-soft p-3 text-sm font-black text-leaf">
                    {r.isReReview ? 'Төлбөр шаардлагагүй (засвар)' : 'Үнэгүй зар'}
                  </div>
                )}
                <button type="button" className="a-btn-ok min-h-[44px]" disabled={busy === r.id} onClick={() => approve(r)}>
                  {r.payment ? 'Төлбөр орсон · Батлах' : 'Батлах'}
                </button>
                <button type="button" className="a-btn-ghost" disabled={busy === r.id} onClick={() => reject(r)}>
                  Татгалзах
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setPreview(null)} role="presentation">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb(preview, 1200) || preview} alt="Томруулсан зураг" className="max-h-full max-w-full rounded-2xl" />
        </div>
      )}
    </div>
  );
}
