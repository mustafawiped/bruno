import type { Course } from '../types';

export const course: Course = {
  professionId: 'aviation',
  units: [
    {
      id: 'aviation-u1',
      index: 1,
      titleEn: 'Cabin announcements',
      titleTr: 'Kabin anonsları',
      guide: [
        {
          en: 'Ladies and gentlemen, welcome aboard.',
          tr: 'Sayın yolcularımız, uçağımıza hoş geldiniz.',
          noteTr: 'Anonsun açılışı sabittir. Yolcu ilk iki kelimeden dikkat kesilir.',
        },
        {
          en: 'Please fasten your seat belts.',
          tr: 'Lütfen emniyet kemerlerinizi bağlayın.',
          noteTr: "Fasten kelimesindeki 't' okunmaz, 'fasın' gibi söylenir.",
        },
        {
          en: 'We are now beginning our descent.',
          tr: 'Alçalmaya başlıyoruz.',
        },
        {
          en: 'Please return to your seats.',
          tr: 'Lütfen yerlerinize dönün.',
          noteTr: "'Return back' deme. 'Return' zaten geri dönmek demek.",
        },
        {
          en: 'Please return your seat to the upright position.',
          tr: 'Lütfen koltuğunuzu dik konuma getirin.',
        },
        {
          en: 'We expect some turbulence shortly.',
          tr: 'Birazdan hafif türbülans bekliyoruz.',
        },
      ],
      lessons: [
        {
          id: 'aviation-u1-l1',
          titleTr: 'İlk uçuş: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'aviation-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'Ladies and gentlemen, welcome aboard.', tr: 'Sayın yolcularımız, uçağımıza hoş geldiniz.' },
              example: {
                en: 'Good morning and welcome aboard this flight to London.',
                tr: 'Günaydın, Londra uçuşumuza hoş geldiniz.',
              },
              noteTr: 'Aboard, uçağın ya da geminin içinde demek. Kapıda gülümseyerek söylersen işin yarısı tamam.',
            },
            {
              id: 'aviation-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'Please fasten your seat belts.', tr: 'Lütfen emniyet kemerlerinizi bağlayın.' },
              example: {
                en: 'The captain has switched on the seat belt sign.',
                tr: 'Kaptan emniyet kemeri işaretini yaktı.',
              },
              noteTr: "Fasten, bağlamak demek. Ortadaki 't' okunmaz, 'fasın' gibi söylenir.",
            },
            {
              id: 'aviation-u1-l1-e3',
              type: 'choice',
              promptTr: 'Türbülans başladı ve yolcuların yerlerine dönmesini istiyorsun. Hangisi doğru?',
              options: [
                'Please return to your seats.',
                'Please return back to your seats.',
                'Please turn back to your seats.',
                'Please go back on your seats.',
              ],
              answer: 0,
              explainTr: "'Return' zaten geri dönmek demek, 'back' eklemek fazlalık. Kısa anons, sakin kabin.",
            },
            {
              id: 'aviation-u1-l1-e4',
              type: 'build',
              promptTr: 'Lütfen koltuğunuzu dik konuma getirin.',
              answers: ['Please return your seat to the upright position.'],
              distractors: ['back', 'straight', 'chair'],
              explainTr: "Dik konum 'upright position' olur. 'Return' burada da tek başına yeter, 'back' istemez.",
            },
            {
              id: 'aviation-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'seat belt', tr: 'emniyet kemeri' },
                { en: 'descent', tr: 'alçalma' },
                { en: 'aisle', tr: 'koridor' },
                { en: 'overhead bin', tr: 'üst dolap' },
                { en: 'life jacket', tr: 'can yeleği' },
              ],
            },
            {
              id: 'aviation-u1-l1-e6',
              type: 'listen',
              answers: ['We are now beginning our descent.'],
              distractors: ['landing', 'down', 'start'],
              tr: 'Alçalmaya başlıyoruz.',
            },
          ],
        },
      ],
    },
    {
      id: 'aviation-u2',
      index: 2,
      titleEn: 'Safety briefing',
      titleTr: 'Emniyet brifingi',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'aviation-u3',
      index: 3,
      titleEn: 'Pilot radio calls',
      titleTr: 'Telsiz konuşmaları',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
