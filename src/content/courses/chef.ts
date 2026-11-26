import type { Course } from '../types';

export const course: Course = {
  professionId: 'chef',
  units: [
    {
      id: 'chef-u1',
      index: 1,
      titleEn: 'Kitchen orders',
      titleTr: 'Mutfakta sipariş',
      guide: [
        {
          en: 'Two risottos for table five, eight minutes.',
          tr: 'Beş numaralı masaya iki risotto, sekiz dakika.',
          noteTr: 'Mutfakta sipariş kısa söylenir: ne, hangi masa, ne kadar sürede.',
        },
        {
          en: 'Yes, chef, two salads coming up.',
          tr: 'Anlaşıldı şef, iki salata geliyor.',
          noteTr: "Siparişi duyduğunu böyle onaylarsın. ABD mutfaklarında kısaca 'Heard' da denir.",
        },
        {
          en: 'Hot pan, behind you.',
          tr: 'Sıcak tava, arkandayım.',
          noteTr: 'Sıcak tavayla arkadan geçerken söylenir. Bazen bir tabağı, bazen bir dirseği kurtarır.',
        },
        {
          en: 'Table twelve has a nut allergy.',
          tr: 'On iki numaralı masada kuruyemiş alerjisi var.',
          noteTr: 'Alerji bilgisi mutfaktaki en ciddi cümledir. Her zaman yüksek sesle tekrar edilir.',
        },
        {
          en: "We're out of salmon.",
          tr: 'Somonumuz bitti.',
        },
        {
          en: 'Can I get a hand here?',
          tr: 'Buraya biri yardım edebilir mi?',
        },
      ],
      lessons: [
        {
          id: 'chef-u1-l1',
          titleTr: 'İlk servis: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'chef-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'Yes, chef, two salads coming up.', tr: 'Anlaşıldı şef, iki salata geliyor.' },
              example: {
                en: 'Heard, chef, table three is coming up.',
                tr: 'Duydum şef, üç numaralı masa geliyor.',
              },
              noteTr: "Siparişi duyduğunu böyle onaylarsın. ABD mutfaklarında kısaca 'Heard' da denir.",
            },
            {
              id: 'chef-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'Hot pan, behind you.', tr: 'Sıcak tava, arkandayım.' },
              example: { en: 'Watch out, hot pan behind you.', tr: 'Dikkat, sıcak tava, arkandayım.' },
              noteTr: 'Sıcak tavayla arkadan geçerken söylenir. Bazen bir tabağı, bazen bir dirseği kurtarır.',
            },
            {
              id: 'chef-u1-l1-e3',
              type: 'choice',
              promptTr: 'Somon bitti ve şefe haber veriyorsun. Hangisi doğal?',
              options: [
                "Chef, we're out of salmon.",
                'Chef, the salmon is finish.',
                'Chef, we are finished from salmon.',
                'Chef, there is no more salmons.',
              ],
              answer: 0,
              explainTr: "Bir malzeme bitince 'we're out of…' denir. 'Finish' Türkçedeki 'bitti' gibi her yere oturmaz.",
            },
            {
              id: 'chef-u1-l1-e4',
              type: 'build',
              promptTr: 'On iki numaralı masada kuruyemiş alerjisi var.',
              answers: ['Table twelve has a nut allergy.'],
              distractors: ['there', 'is', 'allergic'],
              explainTr: 'Önce masa, sonra alerji: net söyle ki kimse tekrar sormak zorunda kalmasın. Mutfaktaki en ciddi cümle budur.',
            },
            {
              id: 'chef-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'chopping board', tr: 'kesme tahtası' },
                { en: 'oven', tr: 'fırın' },
                { en: 'frying pan', tr: 'tava' },
                { en: 'garnish', tr: 'garnitür' },
                { en: 'walk-in fridge', tr: 'soğuk oda' },
              ],
            },
            {
              id: 'chef-u1-l1-e6',
              type: 'fill',
              promptTr: 'Sipariş fişindeki boşluğu doldur.',
              context: {
                kind: 'ticket',
                title: 'Sipariş fişi',
                meta: 'Masa 7',
                lines: [
                  'Table 7, 2 guests',
                  '1x tomato soup',
                  '1x grilled chicken, no butter',
                  'Note: guest is ___ to nuts',
                ],
              },
              options: ['allergic', 'allergy', 'allergen'],
              answer: 0,
              explainTr: "'Allergic to' sıfat kalıbıdır: allergic to nuts. 'Allergy' ise isimdir: a nut allergy.",
            },
          ],
        },
      ],
    },
    {
      id: 'chef-u2',
      index: 2,
      titleEn: 'Allergens and ingredients',
      titleTr: 'Alerjenler ve malzemeler',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'chef-u3',
      index: 3,
      titleEn: 'Running a busy service',
      titleTr: 'Yoğun serviste mutfak',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
