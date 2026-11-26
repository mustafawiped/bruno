import type { Course } from '../types';

export const course: Course = {
  professionId: 'sales',
  units: [
    {
      id: 'sales-u1',
      index: 1,
      titleEn: 'First client call',
      titleTr: 'İlk müşteri görüşmesi',
      guide: [
        {
          en: 'Thanks for taking the time to talk.',
          tr: 'Konuşmaya vakit ayırdığınız için teşekkürler.',
          noteTr: 'Müşterinin vakti değerlidir. Bunu bildiğini göstermek kapıyı açar.',
        },
        {
          en: 'Could you tell me a bit about your team?',
          tr: 'Bana ekibinizden biraz bahseder misiniz?',
        },
        {
          en: "What's your biggest challenge right now?",
          tr: 'Şu an en büyük zorluğunuz ne?',
          noteTr: "Satışta 'problem' yerine 'challenge' demek daha yapıcı duyulur.",
        },
        {
          en: 'Let me walk you through our pricing options.',
          tr: 'Fiyat seçeneklerimizi size adım adım anlatayım.',
          noteTr: "'Walk someone through' bir şeyi adım adım anlatmak demek. Satışçının en sevdiği fiil.",
        },
        {
          en: "I'll send you a proposal by Friday.",
          tr: 'Size en geç cuma bir teklif göndereceğim.',
          noteTr: "Son tarih için 'by Friday' kullan. 'Until Friday' cumaya kadar sürekli göndermek gibi duyulur.",
        },
        {
          en: 'Does next Tuesday work for you?',
          tr: 'Önümüzdeki salı size uyar mı?',
        },
      ],
      lessons: [
        {
          id: 'sales-u1-l1',
          titleTr: 'İlk arama: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'sales-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'Thanks for taking the time.', tr: 'Vakit ayırdığınız için teşekkürler.' },
              example: {
                en: 'Hi Anna, thanks for taking the time to talk today.',
                tr: 'Merhaba Anna, bugün konuşmaya vakit ayırdığınız için teşekkürler.',
              },
              noteTr: 'Müşterinin vakti değerlidir ve bunu bildiğini göstermek kapıyı açar. İlk cümle için ideal.',
            },
            {
              id: 'sales-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'Let me walk you through it.', tr: 'Size adım adım anlatayım.' },
              example: {
                en: 'Let me walk you through our pricing options.',
                tr: 'Fiyat seçeneklerimizi size adım adım anlatayım.',
              },
              noteTr: "'Walk someone through' adım adım anlatmak demek. Satışçının en sevdiği fiil, benim de.",
            },
            {
              id: 'sales-u1-l1-e3',
              type: 'choice',
              promptTr: 'Müşteriye teklifi en geç cuma göndereceğini söylüyorsun. Hangisi doğru?',
              options: [
                "I'll send you the proposal by Friday.",
                "I'll send you the proposal until Friday.",
                "I'll send to you the proposal at Friday.",
                "I'll send you the offer until the Friday.",
              ],
              answer: 0,
              explainTr: "Son tarih için 'by' kullanılır: en geç cuma. 'Until' ise o zamana kadar süren bir şeyi anlatır.",
            },
            {
              id: 'sales-u1-l1-e4',
              type: 'build',
              promptTr: 'Şu an en büyük zorluğunuz ne?',
              answers: ["What's your biggest challenge right now?"],
              distractors: ['problem', 'is', 'most'],
              explainTr: "Satışta 'problem' yerine 'challenge' demek daha yapıcı duyulur. Müşteri dertlerini daha rahat anlatır.",
            },
            {
              id: 'sales-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'proposal', tr: 'teklif' },
                { en: 'discount', tr: 'indirim' },
                { en: 'follow-up', tr: 'takip görüşmesi' },
                { en: 'lead', tr: 'potansiyel müşteri' },
                { en: 'contract renewal', tr: 'sözleşme yenileme' },
              ],
            },
            {
              id: 'sales-u1-l1-e6',
              type: 'respond',
              situationTr: 'Görüşmenin sonundasın. Müşteriye teşekkür et ve önümüzdeki salı için bir takip görüşmesi öner.',
              keywordGroups: [['thank'], ['tuesday'], ['call', 'meeting', 'meet', 'chat', 'follow-up', 'follow up']],
              sampleAnswers: [
                'Thank you for your time. Can we have a follow-up call next Tuesday?',
                'Thanks for the great chat. Does next Tuesday work for a meeting?',
                'Thank you, this was really helpful. Shall we meet again on Tuesday?',
              ],
              explainTr: "İyi bir görüşme net bir sonraki adımla biter. 'Does Tuesday work for you?' kibar ve satışçı dostu bir sorudur.",
            },
          ],
        },
      ],
    },
    {
      id: 'sales-u2',
      index: 2,
      titleEn: 'Product presentation',
      titleTr: 'Ürün sunumu',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'sales-u3',
      index: 3,
      titleEn: 'Negotiating a deal',
      titleTr: 'Pazarlık ve teklif',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
