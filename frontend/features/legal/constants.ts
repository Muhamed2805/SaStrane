// The date the terms of use and the privacy policy took effect. Change it
// together with TERMS_VERSION in backend/src/auth/terms.ts whenever either
// text changes, so each account records which version it accepted.
export const LEGAL_EFFECTIVE_DATE = '23. decembra 2026.';

// Who runs the site and answers for the personal data it keeps. Fill these
// in before the site goes public: the law asks that users know who the
// controller of their data is and how to reach them.
export const OPERATOR = {
  name: '[ime i prezime ili naziv firme]',
  address: '[adresa]',
  email: '[kontakt email]',
  // The town whose court settles disputes.
  courtTown: '[grad]',
};

export const TERMS_PATH = '/uslovi';
export const PRIVACY_PATH = '/privatnost';
