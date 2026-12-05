export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

const KEY = 'nz_admin_token';

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setToken(t: string | null) {
  try {
    if (t) window.localStorage.setItem(KEY, t);
    else window.localStorage.removeItem(KEY);
  } catch {}
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Admin API дуудах. 401 бол token-г устгаад login руу буцаана. */
export async function adminApi<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}/api${path}`, {
    method: opts.method || 'GET',
    headers: {
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: 'no-store'
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {}
  if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('/auth/admin/login')) {
    setToken(null);
    window.location.href = '/login';
  }
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string })?.error || 'Алдаа гарлаа');
  return data as T;
}

export function thumb(url: string | null | undefined, size = 160): string | null {
  if (!url) return null;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/c_fill,g_auto,w_${size},h_${size},q_auto,f_auto/`);
}

export function money(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}₮`;
}

export function dt(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '—';
  const d = new Date(iso);
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  return withTime ? `${date} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : date;
}

export const TYPE_LABELS: Record<string, string> = { pet: 'Амьтан', product: 'Бараа', service: 'Үйлчилгээ' };

export const LISTING_STATUS: Record<string, { label: string; cls: string }> = {
  pending_review: { label: 'Шалгах хүсэлт', cls: 'bg-gold-pale text-brown-ink' },
  pending_payment: { label: 'Төлбөр хүлээж буй', cls: 'bg-gold-pale text-brown-ink' },
  active: { label: 'Идэвхтэй', cls: 'bg-leaf-soft text-leaf' },
  expired: { label: 'Дууссан', cls: 'bg-sand text-brown-muted' },
  rejected: { label: 'Татгалзсан', cls: 'bg-coral-soft text-berry-dark' },
  sold: { label: 'Зарагдсан', cls: 'bg-sky-soft text-sky' }
};

export const PAYMENT_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Хүлээгдэж буй', cls: 'bg-gold-pale text-brown-ink' },
  confirmed: { label: 'Баталгаажсан', cls: 'bg-leaf-soft text-leaf' },
  rejected: { label: 'Татгалзсан', cls: 'bg-coral-soft text-berry-dark' }
};

export const FRAME_LABELS: Record<string, string> = {
  paw: 'Сарвуу',
  heart: 'Зүрх',
  cloud: 'Үүл',
  ears: 'Муурын чих',
  flower: 'Цэцэг',
  gold: 'Алтан гялбаа',
  stars: 'Одот гялбаа',
  rainbow: 'Солонго',
  hearts: 'Зүрхэн бороо',
  vip: 'VIP титэм'
};

export const ANIMAL_LABELS: Record<string, string> = {
  dog: 'Нохой',
  cat: 'Муур',
  bird: 'Шувуу',
  fish: 'Загас',
  rodent: 'Мэрэгч',
  other: 'Бусад'
};

export const CONDITION_LABELS: Record<string, string> = { new: 'Шинэ', like_new: 'Хэрэглэсэн, сайн', used: 'Хэрэглэсэн' };

/** Бараа/үйлчилгээний нэмэлт мэдээллийг товч мөр болгоно */
export function attrsSummary(type: string, a: Record<string, unknown> | undefined): string {
  if (!a) return '';
  if (type === 'product') {
    return [
      a.condition ? CONDITION_LABELS[a.condition as string] : null,
      a.sellerType === 'shop' ? 'Дэлгүүр' : a.sellerType === 'individual' ? 'Хувь хүн' : null,
      a.delivery ? 'Хүргэлттэй' : null,
      a.negotiable ? 'Үнэ тохирно' : null
    ]
      .filter(Boolean)
      .join(' · ');
  }
  if (type === 'service') {
    const tags = Array.isArray(a.tags) ? (a.tags as string[]).join(', ') : '';
    return [tags, a.hours, a.address, a.byAppointment ? 'Цаг захиалгаар' : null, a.homeVisit ? 'Гэрээр очно' : null, a.emergency ? '24/7' : null]
      .filter(Boolean)
      .join(' · ');
  }
  return '';
}
