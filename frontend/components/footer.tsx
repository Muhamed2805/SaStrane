import Link from 'next/link';
import { PRIVACY_PATH, TERMS_PATH } from '@/features/legal/constants';
import { BrandLogo } from './brand-logo';

const footerGroups = [
  {
    title: 'Platforma',
    links: [
      { label: 'Pronađi posao', href: '/listings' },
      { label: 'Objavi oglas', href: '/listings/create' },
      { label: 'Moje prijave', href: '/inbox?tab=applications' },
    ],
  },
  {
    title: 'Moj račun',
    links: [
      { label: 'Profil', href: '/profile' },
      { label: 'Primljene prijave', href: '/inbox?tab=received' },
      { label: 'Moji oglasi', href: '/inbox?tab=listings' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 bg-brand-navy text-slate-300">
      <div className="site-container grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <BrandLogo inverted />
          <p className="mt-4 text-sm leading-6 text-slate-400">
            Lokalna platforma koja povezuje ljude kojima je potrebna pomoć sa
            pouzdanim izvođačima iz njihove blizine.
          </p>
        </div>

        {footerGroups.map((group) => (
          <div key={group.title}>
            <h2 className="text-sm font-semibold text-white">{group.title}</h2>
            <ul className="mt-4 space-y-3">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="site-container flex flex-col gap-3 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} SaStrane. Sva prava zadržana.
          </span>
          <nav aria-label="Pravne informacije" className="flex gap-5">
            <Link href={TERMS_PATH} className="hover:text-white">
              Uslovi korištenja
            </Link>
            <Link href={PRIVACY_PATH} className="hover:text-white">
              Politika privatnosti
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
