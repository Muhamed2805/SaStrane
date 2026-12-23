import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/features/legal/components/legal-page';
import { OPERATOR, PRIVACY_PATH, TERMS_PATH } from '@/features/legal/constants';
import { BASE_OPEN_GRAPH, SITE_NAME } from '@/lib/site';

const description = `Pravila korištenja platforme ${SITE_NAME}: račun, oglasi, prijave na posao, poruke, ocjene i odgovornost.`;

export const metadata: Metadata = {
  title: 'Uslovi korištenja',
  description,
  alternates: { canonical: TERMS_PATH },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: 'article',
    url: TERMS_PATH,
    title: 'Uslovi korištenja',
    description,
  },
};

const sections = [
  {
    id: 'platforma',
    title: 'Šta je SaStrane',
    body: (
      <>
        <p>
          {SITE_NAME} je mjesto gdje klijenti objavljuju lokalne poslove, a
          izvođači se na njih prijavljuju. Platformu vodi {OPERATOR.name},{' '}
          {OPERATOR.address} (u daljem tekstu: „mi“).
        </p>
        <p>
          Mi samo povezujemo klijente i izvođače. Nismo strana u dogovoru između
          njih, ne zapošljavamo izvođače, ne provjeravamo njihov rad i ne
          posredujemo u plaćanju. Za posao, cijenu, rok i kvalitet dogovaraju se
          i odgovaraju klijent i izvođač.
        </p>
      </>
    ),
  },
  {
    id: 'racun',
    title: 'Račun',
    body: (
      <ul>
        <li>Račun može otvoriti osoba koja ima najmanje 18 godina.</li>
        <li>
          Unosiš svoje pravo ime i email adresu koju koristiš. Račun postaje
          aktivan kad potvrdiš email kodom koji ti pošaljemo.
        </li>
        <li>
          Jedna osoba ima jedan račun. Račun ne prepuštaš drugima i čuvaš svoju
          lozinku. Ako misliš da je neko drugi ušao u tvoj račun, promijeni
          lozinku u postavkama.
        </li>
        <li>
          Račun možeš obrisati u bilo kojem trenutku u{' '}
          <Link href="/settings">postavkama</Link>.
        </li>
      </ul>
    ),
  },
  {
    id: 'oglasi',
    title: 'Oglasi i prijave na posao',
    body: (
      <>
        <p>
          Oglas opisuje stvaran posao koji klijent želi da se uradi. Opis,
          budžet i slike moraju biti tačni. Oglas je otvoren 30 dana, a klijent
          ga može produžiti ili zatvoriti ranije.
        </p>
        <p>Nije dozvoljeno objavljivati:</p>
        <ul>
          <li>poslove koji su protivni zakonu ili traže dozvolu koju nemaš;</li>
          <li>
            lažne oglase, oglase koji samo reklamiraju i neželjene poruke;
          </li>
          <li>sadržaj koji vrijeđa, prijeti ili diskriminiše;</li>
          <li>tuđe lične podatke bez pristanka te osobe;</li>
          <li>slike koje nisu tvoje i za koje nemaš pravo objave.</li>
        </ul>
        <p>
          Izvođač u prijavi navodi poruku i, ako želi, cijenu. Klijent prijavu
          prihvata ili odbija. Prihvatanjem se klijent i izvođač dogovaraju o
          poslu, ali ni jedno ni drugo ne postaje naš ugovor.
        </p>
      </>
    ),
  },
  {
    id: 'ponasanje',
    title: 'Poruke i ponašanje',
    body: (
      <ul>
        <li>
          Poruke služe za dogovor o poslu. Ne šalji neželjene poruke, reklame ni
          sadržaj koji uznemirava.
        </li>
        <li>
          Prema drugima se ponašaj pristojno, i na platformi i kad dođeš na
          posao.
        </li>
        <li>
          Ne pokušavaj zaobići zaštitu platforme, pristupiti tuđim računima ni
          automatski skupljati podatke s platforme.
        </li>
      </ul>
    ),
  },
  {
    id: 'ocjene',
    title: 'Ocjene',
    body: (
      <p>
        Kad je posao završen, klijent može ocijeniti izvođača, a izvođač
        klijenta. Ocjena mora biti iskrena i odnositi se na taj posao. Ne nudi
        ni ne traži ocjene u zamjenu za novac ili uslugu i ne ocjenjuj vlastiti
        rad preko drugog računa.
      </p>
    ),
  },
  {
    id: 'sadrzaj',
    title: 'Tvoj sadržaj',
    body: (
      <p>
        Oglasi, slike, opis profila, poruke i ocjene koje uneseš ostaju tvoji.
        Dok su na platformi, dozvoljavaš nam da ih čuvamo i prikazujemo onima
        kojima su namijenjeni: javni sadržaj svima, a poruke samo drugoj strani
        u razgovoru. Slike pri tome smanjujemo i uklanjamo iz njih podatke o
        mjestu i uređaju.
      </p>
    ),
  },
  {
    id: 'placanje',
    title: 'Dogovor i plaćanje',
    body: (
      <p>
        Korištenje platforme je besplatno. Cijenu i način plaćanja klijent i
        izvođač dogovaraju međusobno, a plaćanje ide direktno između njih. Svaka
        strana ispunjava svoje zakonske obaveze, na primjer one o porezu i
        registraciji djelatnosti.
      </p>
    ),
  },
  {
    id: 'moderacija',
    title: 'Prijava sadržaja i moderacija',
    body: (
      <>
        <p>
          Korisnika ili oglas koji krši ova pravila možeš prijaviti dugmetom za
          prijavu na njegovom profilu ili oglasu. Prijave pregledamo.
        </p>
        <p>
          Sadržaj koji krši ova pravila ili zakon možemo ukloniti, a oglas
          zatvoriti. Račun koji ih krši možemo suspendovati: suspendovani
          korisnik se ne može prijaviti, a njegovi otvoreni oglasi se zatvaraju.
          Ako misliš da smo pogriješili, piši nam na {OPERATOR.email}.
        </p>
      </>
    ),
  },
  {
    id: 'odgovornost',
    title: 'Odgovornost',
    body: (
      <>
        <p>
          Trudimo se da platforma radi bez prekida i grešaka, ali to ne možemo
          garantovati. Platformu ponekad moramo privremeno isključiti, na
          primjer radi održavanja.
        </p>
        <p>
          Ne odgovaramo za posao, štetu ni troškove koji nastanu iz dogovora
          između klijenta i izvođača, niti za sadržaj koji objave korisnici. Ovo
          ne ograničava odgovornost koju zakon ne dozvoljava ograničiti, kao što
          je odgovornost za štetu nanesenu namjerno ili krajnjom nepažnjom.
        </p>
      </>
    ),
  },
  {
    id: 'privatnost',
    title: 'Privatnost',
    body: (
      <p>
        Koje lične podatke čuvamo, zašto i koja su tvoja prava, piše u{' '}
        <Link href={PRIVACY_PATH}>politici privatnosti</Link>.
      </p>
    ),
  },
  {
    id: 'izmjene',
    title: 'Izmjene uslova',
    body: (
      <p>
        Uslove možemo izmijeniti, na primjer kad platforma dobije nove
        mogućnosti. O važnim izmjenama obavijestit ćemo te emailom ili na
        platformi prije nego što počnu važiti. Ako se s njima ne slažeš, možeš
        obrisati račun.
      </p>
    ),
  },
  {
    id: 'pravo',
    title: 'Mjerodavno pravo i kontakt',
    body: (
      <p>
        Na ove uslove primjenjuje se pravo Bosne i Hercegovine. Spor koji ne
        riješimo dogovorom rješava nadležni sud u mjestu {OPERATOR.courtTown}.
        Pitanja o uslovima šalji na {OPERATOR.email}.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Uslovi korištenja"
      intro={
        <p>
          Ovi uslovi su pravila korištenja platforme {SITE_NAME}. Registracijom
          potvrđuješ da ih prihvataš.
        </p>
      }
      sections={sections}
      related={{ href: PRIVACY_PATH, label: 'politiku privatnosti' }}
    />
  );
}
