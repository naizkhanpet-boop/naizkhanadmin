'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { adminApi, getToken, setToken, SITE_URL } from '@/lib/api';

const NAV = [
  { href: '/', label: 'Хянах самбар' },
  { href: '/requests', label: 'Хүсэлтүүд' },
  { href: '/payments', label: 'Төлбөрүүд' },
  { href: '/listings', label: 'Зарууд' },
  { href: '/lost-found', label: 'Алга болсон' },
  { href: '/users', label: 'Хэрэглэгчид' },
  { href: '/settings', label: 'Тохиргоо' }
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<{ email: string; name: string } | null>(null);
  const [counts, setCounts] = useState({ reviews: 0, renewals: 0 });
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return;
    }
    adminApi<{ admin: { email: string; name: string } }>('/auth/admin/me')
      .then((d) => setAdmin(d.admin))
      .catch(() => router.replace('/login'));
  }, [router]);

  useEffect(() => {
    if (!admin) return;
    const load = () =>
      adminApi<{ pending_reviews: number; pending_renewals: number }>('/admin/stats')
        .then((d) => setCounts({ reviews: d.pending_reviews, renewals: d.pending_renewals }))
        .catch(() => {});
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [admin, pathname]);

  if (!admin) {
    return <div className="flex min-h-screen items-center justify-center font-black text-brown-muted">Ачаалж байна...</div>;
  }

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="border-b-2 border-line bg-paper lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r-2">
        <div className="flex items-center justify-between gap-3 p-4 lg:flex-col lg:items-start">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="Naizkhan.love" width={84} height={56} className="h-12 w-auto" />
            <span className="text-xs font-black uppercase tracking-wide text-brown-muted">Admin</span>
          </Link>
          <button type="button" className="a-btn-ghost lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>
            Цэс
          </button>
        </div>
        <nav className={`${menuOpen ? 'flex' : 'hidden'} flex-col gap-1 px-3 pb-4 lg:flex`}>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-[15px] font-extrabold transition ${
                isActive(n.href) ? 'bg-brown text-white' : 'hover:bg-sand'
              }`}
            >
              {n.label}
              {n.href === '/requests' && counts.reviews > 0 && (
                <span className="rounded-full bg-berry px-2 py-0.5 text-xs font-black text-white">{counts.reviews}</span>
              )}
              {n.href === '/payments' && counts.renewals > 0 && (
                <span className="rounded-full bg-berry px-2 py-0.5 text-xs font-black text-white">{counts.renewals}</span>
              )}
            </Link>
          ))}
          <div className="mt-4 border-t-2 border-line px-4 pt-4 text-xs font-bold text-brown-muted">
            <div className="truncate">{admin.email}</div>
            <div className="mt-2 flex gap-3">
              <a href={SITE_URL} target="_blank" rel="noreferrer" className="underline">
                Сайт руу
              </a>
              <button
                type="button"
                className="underline"
                onClick={() => {
                  setToken(null);
                  router.replace('/login');
                }}
              >
                Гарах
              </button>
            </div>
          </div>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
