'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi, ANIMAL_LABELS, attrsSummary, dt, FRAME_LABELS, LISTING_STATUS, money, PAYMENT_STATUS, SITE_URL, thumb, TYPE_LABELS } from '@/lib/api';
import { Badge, Drawer, Empty, ErrorBox, PageHeader, Pager, Tabs } from '@/components/ui';
import type { Listing, Payment } from '@/lib/types';

type AdminListing = Listing & { sellerPhone?: string };
type Status = '' | 'pending_review' | 'active' | 'expired' | 'rejected' | 'sold' | 'deleted';

export default function ListingsPage() {
  const [status, setStatus] = useState<Status>('');
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: AdminListing[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<{ listing: AdminListing; payments: Payment[] } | null>(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (status) qs.set('status', status);
    if (type) qs.set('type', type);
    if (q.trim()) qs.set('q', q.trim());
    adminApi<{ items: AdminListing[]; total: number; pages: number }>(`/admin/listings?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [status, type, page, q]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!openId) return setDetail(null);
    adminApi<{ listing: AdminListing; payments: Payment[] }>(`/admin/listings/${openId}`)
      .then(setDetail)
      .catch((e) => setError(e.message));
  }, [openId]);

  const setListingStatus = async (id: string, next: 'active' | 'rejected' | 'expired') => {
    let reason: string | undefined;
    if (next === 'rejected') {
      const r = window.prompt('Татгалзах шалтгаан (хэрэглэгчид харагдана):', 'Дүрэм зөрчсөн');
      if (r === null) return;
      reason = r;
    }
    try {
      await adminApi(`/admin/listings/${id}/status`, { method: 'POST', body: { status: next, reason } });
      load();
      setOpenId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    }
  };

  const review = async (id: string, action: 'approve' | 'reject') => {
    let body: { reason?: string } = {};
    if (action === 'reject') {
      const r = window.prompt('Татгалзах шалтгаан (хэрэглэгчид харагдана):', 'Дүрэм зөрчсөн');
      if (r === null) return;
      body = { reason: r };
    } else if (!window.confirm('Төлбөр (байгаа бол) орсныг шалгасан уу? Батлахад зар нийтлэгдэнэ.')) return;
    try {
      await adminApi(`/admin/listings/${id}/${action}`, { method: 'POST', body });
      setOpenId(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    }
  };

  const restore = async (id: string) => {
    try {
      await adminApi(`/admin/listings/${id}/restore`, { method: 'POST', body: {} });
      setOpenId(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Зарыг устгах уу? Сайтаас нуугдах бөгөөд "Устгагдсан" табаас сэргээж болно.')) return;
    try {
      await adminApi(`/admin/listings/${id}`, { method: 'DELETE' });
      setOpenId(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    }
  };

  const l = detail?.listing;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Зарууд" subtitle={data ? `${data.total} зар` : ''}>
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
            <input className="a-input" placeholder="Гарчиг эсвэл утас" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label>
            <span className="sr-only">Төрөл</span>
            <select
              className="a-input"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Бүх төрөл</option>
              <option value="pet">Амьтан</option>
              <option value="product">Бараа</option>
              <option value="service">Үйлчилгээ</option>
            </select>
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
          { id: '', label: 'Бүгд' },
          { id: 'active', label: 'Идэвхтэй' },
          { id: 'pending_review', label: 'Шалгах хүсэлт' },
          { id: 'expired', label: 'Дууссан' },
          { id: 'rejected', label: 'Татгалзсан' },
          { id: 'sold', label: 'Зарагдсан' },
          { id: 'deleted', label: 'Устгагдсан' }
        ]}
      />
      <ErrorBox text={error} />

      {!data ? (
        <p className="font-bold text-brown-muted">Ачаалж байна...</p>
      ) : data.items.length === 0 ? (
        <Empty text="Зар алга" />
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="w-full min-w-[860px]">
            <thead className="border-b-2 border-line">
              <tr>
                <th className="a-th">Зар</th>
                <th className="a-th">Төрөл</th>
                <th className="a-th">Үнэ</th>
                <th className="a-th">Frame</th>
                <th className="a-th">Хэрэглэгч</th>
                <th className="a-th">Дуусах</th>
                <th className="a-th">Төлөв</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((x) => (
                <tr key={x.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-cream" onClick={() => setOpenId(x.id)}>
                  <td className="a-td">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand">
                        {x.cover && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb(x.cover, 96) || ''} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <button type="button" className="line-clamp-2 max-w-[260px] text-left font-black hover:text-berry">
                        {x.title}
                      </button>
                    </div>
                  </td>
                  <td className="a-td">{TYPE_LABELS[x.type]}</td>
                  <td className="a-td">{x.category === 'adopt' ? 'Үнэгүй' : money(x.price)}</td>
                  <td className="a-td">
                    <span className={x.isPaidFrame ? 'font-black text-gold-deep' : ''}>{FRAME_LABELS[x.frame]}</span>
                  </td>
                  <td className="a-td">
                    {x.sellerName}
                    <div className="text-xs text-brown-muted">{x.sellerPhone}</div>
                  </td>
                  <td className="a-td whitespace-nowrap">{dt(x.expiresAt)}</td>
                  <td className="a-td">
                    {x.deletedAt ? (
                      <Badge label={x.deletedBy === 'admin' ? 'Админ устгасан' : 'Хэрэглэгч устгасан'} cls="bg-sand text-brown-muted" />
                    ) : (
                      <Badge {...LISTING_STATUS[x.status]} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}

      <Drawer open={!!openId} onClose={() => setOpenId(null)} title={l?.title || 'Зар'}>
        {!l ? (
          <p className="font-bold text-brown-muted">Ачаалж байна...</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <Badge {...LISTING_STATUS[l.status]} />
              <Badge label={TYPE_LABELS[l.type]} cls="bg-sand" />
              <Badge label={FRAME_LABELS[l.frame]} cls={l.isPaidFrame ? 'bg-gold-pale' : 'bg-sand'} />
            </div>
            {l.images && l.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {l.images.map((img) => (
                  <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer" className="aspect-square overflow-hidden rounded-xl bg-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb(img.url, 300) || ''} alt="" className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            )}
            <div className="a-card grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="font-bold text-brown-muted">Үнэ</div>
                <div className="font-black">{l.category === 'adopt' ? 'Үнэгүй' : money(l.price)}</div>
              </div>
              <div>
                <div className="font-bold text-brown-muted">Дүүрэг</div>
                <div className="font-black">{l.district}</div>
              </div>
              {l.animal && (
                <div>
                  <div className="font-bold text-brown-muted">Амьтан</div>
                  <div className="font-black">
                    {ANIMAL_LABELS[l.animal]} {l.breed ? `· ${l.breed}` : ''}
                  </div>
                </div>
              )}
              <div>
                <div className="font-bold text-brown-muted">Холбоо барих</div>
                <div className="font-black">{l.contactPhone}</div>
              </div>
              <div>
                <div className="font-bold text-brown-muted">Үүсгэсэн</div>
                <div className="font-black">{dt(l.createdAt, true)}</div>
              </div>
              <div>
                <div className="font-bold text-brown-muted">Дуусах</div>
                <div className="font-black">{dt(l.expiresAt)}</div>
              </div>
            </div>
            {attrsSummary(l.type, l.attrs as Record<string, unknown>) && (
              <p className="rounded-2xl bg-sky-soft p-3 text-sm font-black text-sky">{attrsSummary(l.type, l.attrs as Record<string, unknown>)}</p>
            )}
            {l.description && <p className="whitespace-pre-line rounded-2xl bg-white p-4 text-sm font-semibold">{l.description}</p>}
            {l.rejectReason && <p className="text-sm font-bold text-berry-dark">Татгалзсан шалтгаан: {l.rejectReason}</p>}

            <div>
              <h3 className="mb-2 font-black">Төлбөрүүд</h3>
              {detail!.payments.length === 0 ? (
                <p className="text-sm font-bold text-brown-muted">Төлбөр байхгүй (үнэгүй зар)</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {detail!.payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-xl bg-white p-3 text-sm font-bold">
                      <span>
                        {p.referenceCode} · {money(p.amount)}
                      </span>
                      <Badge {...PAYMENT_STATUS[p.status]} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {l.deletedAt ? (
              <div className="flex flex-wrap items-center gap-3 border-t-2 border-line pt-4">
                <span className="text-sm font-bold text-brown-muted">
                  {dt(l.deletedAt, true)}-нд {l.deletedBy === 'admin' ? 'админ' : 'хэрэглэгч'} устгасан
                </span>
                <button type="button" className="a-btn-ok" onClick={() => restore(l.id)}>
                  Сэргээх
                </button>
              </div>
            ) : (
            <div className="flex flex-wrap gap-2 border-t-2 border-line pt-4">
              <a href={`${SITE_URL}/zar/${l.id}`} target="_blank" rel="noreferrer" className="a-btn-ghost">
                Сайт дээр харах
              </a>
              {l.status === 'pending_review' && (
                <>
                  <button type="button" className="a-btn-ok" onClick={() => review(l.id, 'approve')}>
                    Батлах
                  </button>
                  <button type="button" className="a-btn-ghost" onClick={() => review(l.id, 'reject')}>
                    Татгалзах
                  </button>
                </>
              )}
              {l.status !== 'active' && l.status !== 'pending_review' && (
                <button type="button" className="a-btn-ok" onClick={() => setListingStatus(l.id, 'active')}>
                  Идэвхжүүлэх
                </button>
              )}
              {l.status !== 'rejected' && l.status !== 'pending_review' && (
                <button type="button" className="a-btn-ghost" onClick={() => setListingStatus(l.id, 'rejected')}>
                  Татгалзах / нуух
                </button>
              )}
              {l.status === 'active' && (
                <button type="button" className="a-btn-ghost" onClick={() => setListingStatus(l.id, 'expired')}>
                  Хугацааг дуусгах
                </button>
              )}
              <button type="button" className="a-btn-primary" onClick={() => remove(l.id)}>
                Устгах
              </button>
            </div>
            )}
          </>
        )}
      </Drawer>
    </div>
  );
}
