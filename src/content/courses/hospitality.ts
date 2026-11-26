import type { Course } from '../types';

export const course: Course = {
  professionId: 'hospitality',
  units: [
    {
      id: 'hospitality-u1',
      index: 1,
      titleEn: 'Front desk check-in',
      titleTr: 'Resepsiyonda giriş',
      guide: [
        {
          en: 'Welcome to Hotel Atlas. Do you have a reservation with us?',
          tr: "Hotel Atlas'a hoş geldiniz. Bizde rezervasyonunuz var mı?",
          noteTr: "'With us' cümleyi sıcak yapar. Misafir kendini beklenen biri gibi hisseder.",
        },
        {
          en: 'May I see your passport, please?',
          tr: 'Pasaportunuzu görebilir miyim, lütfen?',
          noteTr: "'Give me your passport' kaba kaçar. 'May I see…' hem kibar hem profesyonel.",
        },
        {
          en: 'Your room is on the third floor.',
          tr: 'Odanız üçüncü katta.',
          noteTr: "Katlar için 'on' kullanılır. 'In the third floor' çok yaygın bir Türk hatasıdır.",
        },
        {
          en: 'Breakfast is served from seven to ten.',
          tr: 'Kahvaltı yediden ona kadar servis edilir.',
        },
        {
          en: 'Check-out is at noon.',
          tr: 'Odadan çıkış saati öğlen on iki.',
        },
        {
          en: 'Please let me know if you need anything.',
          tr: 'Bir şeye ihtiyacınız olursa lütfen bana haber verin.',
        },
      ],
      lessons: [
        {
          id: 'hospitality-u1-l1',
          titleTr: 'İlk gün: resepsiyon kalıpları',
          xp: 12,
          exercises: [
            {
              id: 'hospitality-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'Do you have a reservation?', tr: 'Rezervasyonunuz var mı?' },
              example: {
                en: 'Good evening, do you have a reservation with us?',
                tr: 'İyi akşamlar, bizde rezervasyonunuz var mı?',
              },
              noteTr: "'Booking' da aynı anlama gelir ve İngiltere'de daha sık duyulur. İkisini de tanı.",
            },
            {
              id: 'hospitality-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'May I see your passport, please?', tr: 'Pasaportunuzu görebilir miyim, lütfen?' },
              example: {
                en: 'May I see your passport and a credit card, please?',
                tr: 'Pasaportunuzu ve bir kredi kartınızı görebilir miyim, lütfen?',
              },
              noteTr: "'Give me your passport' kaba kaçar. 'May I see…' hem kibar hem profesyonel.",
            },
            {
              id: 'hospitality-u1-l1-e3',
              type: 'choice',
              promptTr: 'Misafir kahvaltı saatini soruyor. Hangisi doğru?',
              options: [
                'Breakfast is served from seven to ten.',
                'Breakfast is serving from seven to ten.',
                'The breakfast serves from seven until ten.',
                'Breakfast is from seven until to ten.',
              ],
              answer: 0,
              explainTr: "Kahvaltı kendini servis etmez, servis edilir: 'is served'. Saat aralığı için 'from… to…' kullan.",
            },
            {
              id: 'hospitality-u1-l1-e4',
              type: 'build',
              promptTr: 'Odanız üçüncü katta.',
              answers: ['Your room is on the third floor.'],
              distractors: ['in', 'at', 'three'],
              explainTr: "Katlar için 'on' kullanılır: on the third floor. 'In the third floor' çok yaygın bir Türk hatasıdır.",
            },
            {
              id: 'hospitality-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'front desk', tr: 'resepsiyon' },
                { en: 'check-out', tr: 'odadan çıkış' },
                { en: 'room key', tr: 'oda anahtarı' },
                { en: 'wake-up call', tr: 'uyandırma servisi' },
                { en: 'complimentary', tr: 'ücretsiz, ikram' },
              ],
            },
            {
              id: 'hospitality-u1-l1-e6',
              type: 'respond',
              situationTr:
                'Misafir anahtarını alıyor. Ona odasının beşinci katta olduğunu ve kahvaltının yediden ona kadar servis edildiğini söyle.',
              keywordGroups: [['fifth floor', '5th floor', 'floor 5', 'floor five'], ['breakfast'], ['seven', '7']],
              sampleAnswers: [
                'Your room is on the fifth floor. Breakfast is served from seven to ten.',
                "Here's your room key. You're on the 5th floor, and breakfast is from 7 to 10.",
                'Your room is on the fifth floor. We serve breakfast from seven until ten.',
              ],
              explainTr: 'Misafirin aklında iki şey kalır: odası nerede, kahvaltı ne zaman. Bunları gülümseyerek söylersen gerisi kolay.',
            },
          ],
        },
      ],
    },
    {
      id: 'hospitality-u2',
      index: 2,
      titleEn: 'Guest requests',
      titleTr: 'Misafir talepleri',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'hospitality-u3',
      index: 3,
      titleEn: 'Handling complaints',
      titleTr: 'Şikâyetleri karşılamak',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
