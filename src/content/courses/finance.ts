import type { Course } from '../types';

export const course: Course = {
  professionId: 'finance',
  units: [
    {
      id: 'finance-u1',
      index: 1,
      titleEn: 'Monthly report',
      titleTr: 'Aylık rapor',
      guide: [
        {
          en: 'The monthly report is ready for your review.',
          tr: 'Aylık rapor incelemenize hazır.',
        },
        {
          en: 'Revenue is up 8% compared to last month.',
          tr: 'Gelir geçen aya göre yüzde 8 arttı.',
          noteTr: "Artış için 'up', düşüş için 'down' de. Rakamlar konuşurken kısa fiiller kazandırır.",
        },
        {
          en: "We're over budget on marketing.",
          tr: 'Pazarlamada bütçeyi aştık.',
          noteTr: "Tersi 'under budget', yani bütçenin altında kalmak.",
        },
        {
          en: 'This invoice is overdue.',
          tr: 'Bu faturanın vadesi geçti.',
        },
        {
          en: 'We need to close the books by Friday.',
          tr: 'Defterleri en geç cuma kapatmamız gerekiyor.',
          noteTr: "Son tarih için 'by Friday' kullan. 'Close the books' dönemi kapatmak demek.",
        },
        {
          en: 'Could you double-check these figures?',
          tr: 'Bu rakamları bir kez daha kontrol eder misin?',
          noteTr: "Rakamlar için 'figures' denir. 'Control' değil, 'check' kullan.",
        },
      ],
      lessons: [
        {
          id: 'finance-u1-l1',
          titleTr: 'İlk ay sonu: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'finance-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'Revenue is up this month.', tr: 'Bu ay gelir arttı.' },
              example: {
                en: 'Revenue is up 8% compared to last month.',
                tr: 'Gelir geçen aya göre yüzde 8 arttı.',
              },
              noteTr: "Artış için 'up', düşüş için 'down' yeter. Rakamlar konuşurken kısa cümle kazandırır.",
            },
            {
              id: 'finance-u1-l1-e2',
              type: 'intro',
              phrase: { en: "We're over budget this month.", tr: 'Bu ay bütçeyi aştık.' },
              example: {
                en: "We're over budget on marketing this quarter.",
                tr: 'Bu çeyrekte pazarlamada bütçeyi aştık.',
              },
              noteTr: "Tersi 'under budget', yani bütçenin altında kalmak. Bir finansçının duymak istediği en güzel iki kelime.",
            },
            {
              id: 'finance-u1-l1-e3',
              type: 'choice',
              promptTr: 'Yöneticin raporla ilgili ek bilgi istiyor. Hangisi doğru?',
              options: [
                "I'll send you more information today.",
                "I'll send you more informations today.",
                "I'll send you an information today.",
                "I'll send to you more information today.",
              ],
              answer: 0,
              explainTr: "'Information' sayılamaz, çoğul eki almaz. Ben de eskiden 'informations' derdim, raporlarım bile utanırdı.",
            },
            {
              id: 'finance-u1-l1-e4',
              type: 'build',
              promptTr: 'Defterleri en geç cuma kapatmamız gerekiyor.',
              answers: ['We need to close the books by Friday.', 'By Friday we need to close the books.'],
              distractors: ['until', 'at', 'book'],
              explainTr: "Son tarih için 'by Friday' kullanılır. 'Until Friday' dersen defterleri cumaya kadar kapatıp duruyormuşsun gibi olur.",
            },
            {
              id: 'finance-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'revenue', tr: 'gelir' },
                { en: 'invoice', tr: 'fatura' },
                { en: 'budget', tr: 'bütçe' },
                { en: 'balance sheet', tr: 'bilanço' },
                { en: 'overdue', tr: 'vadesi geçmiş' },
              ],
            },
            {
              id: 'finance-u1-l1-e6',
              type: 'fill',
              promptTr: 'Finans müdürüne giden rapor e-postasını tamamla.',
              context: {
                kind: 'email',
                title: 'Aylık rapor: ekim',
                meta: 'Kime: finans müdürü',
                lines: [
                  'Hi David,',
                  'The October report is ready for your review.',
                  'Revenue is ___ 8% compared to September.',
                  'Marketing costs are slightly over budget.',
                ],
              },
              options: ['up', 'more', 'high', 'increase'],
              answer: 0,
              explainTr: "'Revenue is up 8%' rapor dilinin kalıbıdır. 'More' ya da 'increase' bu yapıya oturmaz.",
            },
          ],
        },
      ],
    },
    {
      id: 'finance-u2',
      index: 2,
      titleEn: 'Budget meetings',
      titleTr: 'Bütçe toplantısı',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'finance-u3',
      index: 3,
      titleEn: 'Invoices and payments',
      titleTr: 'Fatura ve ödemeler',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
