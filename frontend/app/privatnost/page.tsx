import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/features/legal/components/legal-page';
import { OPERATOR, PRIVACY_PATH, TERMS_PATH } from '@/features/legal/constants';
import { BASE_OPEN_GRAPH, SITE_NAME } from '@/lib/site';

const description = `Koje lične podatke ${SITE_NAME} čuva, zašto, kome ih daje, koliko dugo i koja su tvoja prava.`;

export const metadata: Metadata = {
  title: 'Politika privatnosti',
  description,
  alternates: { canonical: PRIVACY_PATH },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: 'article',
    url: PRIVACY_PATH,
    title: 'Politika privatnosti',
    description,
  },
};

const sections = [
  {
    id: 'ko',
    title: 'Ko obrađuje tvoje podatke',
    body: (
      <p>
        Za tvoje lične podatke na platformi {SITE_NAME} odgovara {OPERATOR.name}
        , {OPERATOR.address} (u daljem tekstu: „mi“). Za sva pitanja o
        privatnosti piši na {OPERATOR.email}.
      </p>
    ),
  },
  {
    id: 'podaci',
    title: 'Koje podatke čuvamo',
    body: (
      <ul>
        <li>
          <strong>Račun:</strong> ime i prezime, email adresa, uloga (klijent,
          izvođač ili oboje) i lozinka. Lozinku čuvamo samo kao šifrovani otisak
          iz kojeg se ne može pročitati.
        </li>
        <li>
          <strong>Profil:</strong> profilna slika, kratki opis, vrste poslova
          koje radiš, mjesto i slike iz tvog portfolija, ako ih uneseš.
        </li>
        <li>
          <strong>Sadržaj:</strong> oglasi i njihove slike, prijave na poslove s
          ponuđenom cijenom, poruke, ocjene, pozivi na posao, sačuvani oglasi,
          obavijesti o novim poslovima i prijave neprimjerenog sadržaja.
        </li>
        <li>
          <strong>Prijava na račun:</strong> za svaki uređaj s kojeg se prijaviš
          čuvamo naziv preglednika i vrijeme zadnje upotrebe, da bi se sesije
          mogle prepoznati i prekinuti. Tvoju IP adresu ne upisujemo u bazu;
          koristimo je samo trenutno, da ograničimo broj pokušaja u kratkom
          vremenu.
        </li>
        <li>
          <strong>Pristanak:</strong> kada su pri registraciji prihvaćeni uslovi
          korištenja i ova politika, i koja njihova verzija.
        </li>
      </ul>
    ),
  },
  {
    id: 'svrha',
    title: 'Zašto ih čuvamo',
    body: (
      <ul>
        <li>
          Da bi platforma radila: račun, oglasi, prijave, poruke i ocjene su
          sama usluga koju koristiš (izvršenje ugovora, to jest ovih{' '}
          <Link href={TERMS_PATH}>uslova korištenja</Link>).
        </li>
        <li>
          Da bi platforma bila sigurna: potvrda emaila, zaštita od zloupotrebe,
          pregled prijava neprimjerenog sadržaja i suspenzija računa koji krše
          pravila (naš opravdani interes).
        </li>
        <li>
          Za emailove o novim prijavama, odlukama, porukama i poslovima koji ti
          odgovaraju. Možeš ih isključiti u{' '}
          <Link href="/settings">postavkama</Link>. Emailove o sigurnosti
          računa, kao što su kodovi i promjena lozinke, šaljemo uvijek.
        </li>
      </ul>
    ),
  },
  {
    id: 'javno',
    title: 'Šta drugi vide',
    body: (
      <>
        <p>
          Javni su oglasi (naslov, opis, slike, budžet, mjesto, ime i slika
          klijenta) i profili korisnika (ime, slika, opis, vrste poslova,
          mjesto, portfolio, ocjene i broj završenih poslova). Javne stranice
          mogu prikazivati i pretraživači kao što je Google.
        </p>
        <p>
          Tvoju email adresu ne prikazujemo javno. Klijent vidi email izvođača
          tek kad prihvati prijavu. Poruke vide samo dvije strane u razgovoru.
          Profil suspendovanog korisnika ne prikazuje sliku, opis ni portfolio.
        </p>
      </>
    ),
  },
  {
    id: 'kome',
    title: 'Kome dajemo podatke',
    body: (
      <>
        <p>
          Tvoje podatke ne prodajemo, ne koristimo za reklame i ne dijelimo s
          oglašivačima. Dajemo ih samo pružaocima usluga bez kojih platforma ne
          može raditi, i to samo onoliko koliko im treba:
        </p>
        <ul>
          <li>Vercel i Render: rad stranice i servera;</li>
          <li>Neon: baza podataka;</li>
          <li>Cloudflare: čuvanje slika;</li>
          <li>Resend: slanje emailova.</li>
        </ul>
        <p>
          Gdje je moguće, podaci su na serverima u Evropskoj uniji (Frankfurt).
          Neki od ovih pružalaca su iz SAD i mogu podatke obrađivati i tamo, uz
          zaštitu koju predviđaju njihovi ugovori o obradi podataka.
        </p>
        <p>Podatke dajemo i državnim organima kad nas na to obavezuje zakon.</p>
      </>
    ),
  },
  {
    id: 'kolacici',
    title: 'Kolačići',
    body: (
      <p>
        Koristimo samo ono što je nužno za prijavu: kolačić{' '}
        <code>sastrane_refresh</code>, koji te drži prijavljenim do 30 dana od
        zadnje upotrebe, i jednu oznaku u pregledniku da je prijava aktivna. Ne
        koristimo kolačiće za praćenje, analitiku ni reklame, pa zato ne tražimo
        pristanak za njih.
      </p>
    ),
  },
  {
    id: 'koliko',
    title: 'Koliko dugo čuvamo podatke',
    body: (
      <>
        <p>
          Podatke čuvamo dok imaš račun. Kad obrišeš račun, brišemo ga zajedno s
          tvojim profilom, slikama, oglasima, prijavama, datim i primljenim
          ocjenama i razgovorima. Razgovor tada nestaje i drugoj strani.
        </p>
        <p>
          Kodovi za potvrdu emaila i promjenu lozinke važe 10 minuta. Sigurnosne
          kopije baze kod pružaoca nestaju po njegovim rokovima.
        </p>
      </>
    ),
  },
  {
    id: 'prava',
    title: 'Tvoja prava',
    body: (
      <>
        <p>Imaš pravo:</p>
        <ul>
          <li>
            da vidiš i ispraviš svoje podatke. Većinu možeš promijeniti u{' '}
            <Link href="/settings">postavkama</Link>;
          </li>
          <li>da obrišeš račun i sve podatke, također u postavkama;</li>
          <li>da dobiješ kopiju svojih podataka;</li>
          <li>da se usprotiviš obradi ili tražiš da je ograničimo;</li>
          <li>
            da isključiš emailove o prijavama, porukama i novim poslovima.
          </li>
        </ul>
        <p>
          Za zahtjeve koje ne možeš riješiti u postavkama piši na{' '}
          {OPERATOR.email}. Odgovaramo u roku od 30 dana. Ako misliš da tvoje
          podatke obrađujemo protivno zakonu, možeš podnijeti prigovor Agenciji
          za zaštitu ličnih podataka u Bosni i Hercegovini.
        </p>
      </>
    ),
  },
  {
    id: 'sigurnost',
    title: 'Sigurnost',
    body: (
      <p>
        Veza sa stranicom je šifrovana (HTTPS). Lozinke čuvamo samo kao
        šifrovani otisak, a kolačić za prijavu nije dostupan skriptama na
        stranici. Promjenom lozinke prekidaju se sve ostale sesije.
      </p>
    ),
  },
  {
    id: 'izmjene',
    title: 'Izmjene politike',
    body: (
      <p>
        Ako izmijenimo ovu politiku, novi datum piše na vrhu stranice. O važnim
        izmjenama obavijestit ćemo te emailom ili na platformi prije nego što
        počnu važiti.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Politika privatnosti"
      intro={
        <p>
          Ova politika objašnjava koje lične podatke {SITE_NAME} čuva kad
          koristiš platformu, zašto, kome ih daje i kako ih možeš vidjeti,
          ispraviti ili obrisati. Platforma je namijenjena osobama starijim od
          18 godina.
        </p>
      }
      sections={sections}
      related={{ href: TERMS_PATH, label: 'uslove korištenja' }}
    />
  );
}
