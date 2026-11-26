import type { ProfessionId, ProfessionMeta } from './types';

/** The 12 professions in spec §6.5 order. Units live in `courses/<id>.ts` (lazy-loaded). */
export const PROFESSIONS: ProfessionMeta[] = [
  {
    id: 'developer',
    nameTr: 'Yazılımcı',
    descTr: 'Toplantılar, code review, teknik mülakat',
    brunoTitle: 'Bruno, Senior Dev',
    sampleLine: {
      en: "Yesterday I fixed the login bug. Today I'm writing tests.",
      tr: 'Dün giriş hatasını düzelttim. Bugün test yazıyorum.',
    },
    disclaimer: false,
  },
  {
    id: 'it',
    nameTr: 'Bilgisayarcı',
    descTr: 'Teknik destek, donanım, ağ',
    brunoTitle: 'Bruno, IT Destek',
    sampleLine: {
      en: 'Could you walk me through what happened?',
      tr: 'Neler olduğunu adım adım anlatabilir misiniz?',
    },
    disclaimer: false,
  },
  {
    id: 'doctor',
    nameTr: 'Doktor',
    descTr: 'Hasta görüşmesi, anamnez, tanı',
    brunoTitle: 'Dr. Bruno',
    sampleLine: { en: 'What brings you in today?', tr: 'Sizi buraya ne getirdi?' },
    disclaimer: true,
  },
  {
    id: 'nurse',
    nameTr: 'Hemşire',
    descTr: 'Hasta bakımı, ilaç, vardiya devri',
    brunoTitle: 'Hemşire Bruno',
    sampleLine: {
      en: "I'm going to check your blood pressure now.",
      tr: 'Şimdi tansiyonunuzu ölçeceğim.',
    },
    disclaimer: true,
  },
  {
    id: 'engineer',
    nameTr: 'Mühendis',
    descTr: 'Şantiye, proje toplantısı, raporlama',
    brunoTitle: 'Müh. Bruno',
    sampleLine: {
      en: "We're two days behind schedule on the foundation.",
      tr: 'Temel işlerinde programın iki gün gerisindeyiz.',
    },
    disclaimer: false,
  },
  {
    id: 'lawyer',
    nameTr: 'Avukat',
    descTr: 'Müvekkil görüşmesi, sözleşme, dava',
    brunoTitle: 'Av. Bruno',
    sampleLine: {
      en: "Let's go through the contract clause by clause.",
      tr: 'Sözleşmeyi madde madde inceleyelim.',
    },
    disclaimer: true,
  },
  {
    id: 'aviation',
    nameTr: 'Pilot ve kabin ekibi',
    descTr: 'Anons, emniyet, yolcu iletişimi',
    brunoTitle: 'Kaptan Bruno',
    sampleLine: { en: 'We are now beginning our descent.', tr: 'Alçalmaya başlıyoruz.' },
    disclaimer: false,
  },
  {
    id: 'hospitality',
    nameTr: 'Turizm ve otelcilik',
    descTr: 'Resepsiyon, misafir talepleri, şikâyet',
    brunoTitle: 'Bruno, Concierge',
    sampleLine: {
      en: 'Welcome! Do you have a reservation with us?',
      tr: 'Hoş geldiniz. Rezervasyonunuz var mı?',
    },
    disclaimer: false,
  },
  {
    id: 'chef',
    nameTr: 'Aşçı ve şef',
    descTr: 'Mutfak düzeni, sipariş, alerjenler',
    brunoTitle: 'Şef Bruno',
    sampleLine: {
      en: 'Two risottos for table five, eight minutes.',
      tr: 'Beş numaralı masaya iki risotto, sekiz dakika.',
    },
    disclaimer: false,
  },
  {
    id: 'sales',
    nameTr: 'Satış ve pazarlama',
    descTr: 'Müşteri görüşmesi, sunum, teklif',
    brunoTitle: 'Bruno, Sales',
    sampleLine: {
      en: 'Let me walk you through our pricing options.',
      tr: 'Fiyat seçeneklerimizi size adım adım anlatayım.',
    },
    disclaimer: false,
  },
  {
    id: 'trade',
    nameTr: 'Dış ticaret ve lojistik',
    descTr: 'Sevkiyat, gümrük, tedarikçi e-postası',
    brunoTitle: 'Bruno, Lojistik',
    sampleLine: {
      en: 'The shipment will clear customs on Thursday.',
      tr: 'Sevkiyat perşembe günü gümrükten çıkacak.',
    },
    disclaimer: false,
  },
  {
    id: 'finance',
    nameTr: 'Finans ve muhasebe',
    descTr: 'Bütçe, rapor, fatura',
    brunoTitle: 'Bruno, Finans',
    sampleLine: {
      en: 'The quarterly report is ready for your review.',
      tr: 'Çeyrek dönem raporu incelemenize hazır.',
    },
    disclaimer: false,
  },
];

export const PROFESSION_IDS = PROFESSIONS.map((p) => p.id);

/** The three professions with full Phase 1 content. */
export const CORE_PROFESSIONS: readonly ProfessionId[] = ['developer', 'it', 'doctor'];

export function professionMeta(id: ProfessionId): ProfessionMeta {
  const meta = PROFESSIONS.find((p) => p.id === id);
  if (!meta) throw new Error(`Unknown profession: ${id}`);
  return meta;
}

export function isProfessionId(value: unknown): value is ProfessionId {
  return typeof value === 'string' && (PROFESSION_IDS as string[]).includes(value);
}
