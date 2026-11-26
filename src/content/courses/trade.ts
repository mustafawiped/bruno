import type { Course } from '../types';

export const course: Course = {
  professionId: 'trade',
  units: [
    {
      id: 'trade-u1',
      index: 1,
      titleEn: 'Shipment updates',
      titleTr: 'Sevkiyat bilgilendirmesi',
      guide: [
        {
          en: 'The shipment will clear customs on Thursday.',
          tr: 'Sevkiyat perşembe günü gümrükten çıkacak.',
          noteTr: "'Clear customs' gümrükten çekilmek demek. Lojistikçinin her gün kurduğu cümle.",
        },
        {
          en: 'The goods were dispatched yesterday.',
          tr: 'Mallar dün yola çıkarıldı.',
        },
        {
          en: 'The container is delayed at the port.',
          tr: 'Konteyner limanda gecikti.',
          noteTr: "'Is delayed' de, 'is delay' deme. Biri fiil, öbürü isim.",
        },
        {
          en: 'Please find the invoice attached.',
          tr: 'Fatura ekte yer alıyor.',
        },
        {
          en: 'Could you confirm the delivery address?',
          tr: 'Teslimat adresini teyit eder misiniz?',
        },
        {
          en: 'I look forward to your reply.',
          tr: 'Cevabınızı bekliyorum.',
          noteTr: "'I am waiting your reply' yerine bunu yaz. 'Wait' fiili her zaman 'for' ister.",
        },
      ],
      lessons: [
        {
          id: 'trade-u1-l1',
          titleTr: 'İlk sevkiyat: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'trade-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'The goods were dispatched today.', tr: 'Mallar bugün yola çıkarıldı.' },
              example: {
                en: 'The goods were dispatched today and should arrive on Monday.',
                tr: 'Mallar bugün yola çıkarıldı ve pazartesi varması bekleniyor.',
              },
              noteTr: "Dispatch, malı gönderip yola çıkarmak demek. ABD'de 'shipped' de denir.",
            },
            {
              id: 'trade-u1-l1-e2',
              type: 'intro',
              phrase: {
                en: 'The shipment will clear customs on Thursday.',
                tr: 'Sevkiyat perşembe günü gümrükten çıkacak.',
              },
              example: {
                en: 'We expect the shipment to clear customs on Thursday.',
                tr: 'Sevkiyatın perşembe günü gümrükten çıkmasını bekliyoruz.',
              },
              noteTr: "'Clear customs' gümrükten çekilmek demek. Bu kalıbı bilen lojistikçi yolun yarısını geçmiştir.",
            },
            {
              id: 'trade-u1-l1-e3',
              type: 'choice',
              promptTr: 'Tedarikçiye cevabını beklediğini yazıyorsun. Hangisi doğru?',
              options: [
                'I look forward to your reply.',
                'I am waiting your reply.',
                'I wait for your reply.',
                'I am looking forward your reply.',
              ],
              answer: 0,
              explainTr: "'Wait' fiili 'for' ister: waiting for your reply. E-postada en kibarı yine de 'I look forward to your reply'.",
            },
            {
              id: 'trade-u1-l1-e4',
              type: 'build',
              promptTr: 'Konteyner limanda gecikti.',
              answers: ['The container is delayed at the port.'],
              distractors: ['in', 'on', 'delay'],
              explainTr: "Gecikme durumu için 'is delayed' kullanılır. 'Is delay' dersen isimle fiil birbirine girer.",
            },
            {
              id: 'trade-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'customs', tr: 'gümrük' },
                { en: 'invoice', tr: 'fatura' },
                { en: 'freight', tr: 'navlun' },
                { en: 'tracking number', tr: 'takip numarası' },
                { en: 'bill of lading', tr: 'konşimento' },
              ],
            },
            {
              id: 'trade-u1-l1-e6',
              type: 'fill',
              promptTr: 'Müşteriye giden e-postadaki boşluğu doldur.',
              context: {
                kind: 'email',
                title: 'Sevkiyat bilgisi',
                meta: 'Kime: müşteri',
                lines: [
                  'Dear Ms. Clarke,',
                  'I am writing ___ inform you that your order has been dispatched.',
                  'The tracking number is TR4471.',
                  'Best regards,',
                ],
              },
              options: ['to', 'for', 'for to', 'about'],
              answer: 0,
              explainTr: "Amaç bildirirken 'to + fiil' kullanılır: to inform you. Türkçedeki 'bildirmek için' seni 'for' demeye çeker, kanma.",
            },
          ],
        },
      ],
    },
    {
      id: 'trade-u2',
      index: 2,
      titleEn: 'Customs paperwork',
      titleTr: 'Gümrük evrakları',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'trade-u3',
      index: 3,
      titleEn: 'Emails to suppliers',
      titleTr: 'Tedarikçi e-postaları',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
