'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminApi, ANIMAL_LABELS, dt, SITE_URL, thumb } from '@/lib/api';
import { Badge, Empty, ErrorBox, PageHeader, Pager, Tabs } from '@/components/ui';
import type { LostFound } from '@/lib/types';

type Status = '' | 'active' | 'resolved' | 'hidden';
type Item = LostFound & { userName?: string; sightingsCount?: number };

const STATUS: Record<string, { label: string; cls: string }> = {
  active: { label: 'Идэвхтэй', cls: 'bg-coral-soft text-berry-dark' },
  resolved: { label: 'Шийдэгдсэн', cls: 'bg-leaf-soft text-leaf' },
  hidden: { label: 'Нуусан', cls: 'bg-sand text-brown-muted' }
};

export default function LostFoundPage() {
  const [status, setStatus] = useState<Status>('active');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: Item[]; total: number; pages: number } | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page) });
    if (status) qs.set('status', status);
    adminApi<{ items: Item[]; total: number; pages: number }>(`/admin/lost-found?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const setItemStatus = async (id: string, next: Status) => {
    try {
      await adminApi(`/admin/lost-found/${id}/status`, { method: 'POST', body: { status: next } });
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Алга болсон / олдсон" subtitle="Үнэгүй зарууд — зөвхөн хянаж, зохисгүйг нуух" />
      <Tabs<Status>
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
        options={[
          { id: 'active', label: 'Идэвхтэй' },
          { id: 'resolved', label: 'Шийдэгдсэн' },
          { id: 'hidden', label: 'Нуусан' },
          { id: '', label: 'Бүгд' }
        ]}
      />
      <ErrorBox text={error} />
      {!data ? (
        <p className="font-bold text-brown-muted">Ачаалж байна...</p>
      ) : data.items.length === 0 ? (
        <Empty text="Зар алга" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((x) => (
            <div key={x.id} className="a-card flex gap-3">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                {x.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb(x.imageUrl, 160) || ''} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge label={x.kind === 'lost' ? 'Алга болсон' : 'Олдсон'} cls={x.kind === 'lost' ? 'bg-berry text-white' : 'bg-leaf text-white'} />
                  <Badge {...STATUS[x.status]} />
                </div>
                <a href={`${SITE_URL}/alga-bolson/${x.id}`} target="_blank" rel="noreferrer" className="truncate font-black underline">
                  {x.petName || ANIMAL_LABELS[x.animal]} · {x.district}
                </a>
                <span className="font-bold text-brown-muted">
                  {x.userName} · {x.contactPhone} · {dt(x.createdAt)} · {x.sightingsCount || 0} мэдээлэл
                </span>
                <div className="mt-1 flex gap-2">
                  {x.status !== 'hidden' ? (
                    <button type="button" className="a-btn-ghost min-h-[34px] py-1" onClick={() => setItemStatus(x.id, 'hidden')}>
                      Нуух
                    </button>
                  ) : (
                    <button type="button" className="a-btn-ok min-h-[34px] py-1" onClick={() => setItemStatus(x.id, 'active')}>
                      Сэргээх
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {data && <Pager page={page} pages={data.pages} onPage={setPage} />}
    </div>
  );
}
