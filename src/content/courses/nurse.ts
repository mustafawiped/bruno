import type { Course } from '../types';

export const course: Course = {
  professionId: 'nurse',
  units: [
    {
      id: 'nurse-u1',
      index: 1,
      titleEn: 'Shift handover',
      titleTr: 'Vardiya devri',
      guide: [
        {
          en: "I'm handing over bed 4.",
          tr: '4 numaralı yatağı devrediyorum.',
          noteTr: 'Devirde hastalar çoğu zaman yatak numarasıyla anılır. Kısa ve net olmak burada nezaket sayılır.',
        },
        {
          en: 'Her vitals are stable.',
          tr: 'Yaşam bulguları stabil.',
          noteTr: 'Vitals, vital signs kelimesinin kısası: ateş, nabız, tansiyon ve solunum.',
        },
        {
          en: "He's due for his medication at 6 pm.",
          tr: 'Akşam altıda ilaç saati geliyor.',
          noteTr: "'Due' bir şeyin vaktinin geldiğini söyler. Devirde en sık duyacağın kelimelerden biridir.",
        },
        {
          en: 'She complained of pain during the night.',
          tr: 'Gece boyunca ağrıdan şikâyet etti.',
          noteTr: "Belirtiler için 'complain of' kullanılır. Türkçedeki '-dan' seni 'from' demeye itmesin.",
        },
        {
          en: 'Please keep an eye on his blood sugar.',
          tr: 'Lütfen kan şekerini takip et.',
        },
        {
          en: "I'm going to check your blood pressure now.",
          tr: 'Şimdi tansiyonunuzu ölçeceğim.',
          noteTr: "Ölçmek için 'check' de, 'control' deme. Tansiyon da 'blood pressure' olur, 'tension' değil.",
        },
      ],
      lessons: [
        {
          id: 'nurse-u1-l1',
          titleTr: 'İlk vardiya: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'nurse-u1-l1-e1',
              type: 'intro',
              phrase: { en: "Let's start the handover.", tr: 'Devir teslime başlayalım.' },
              example: {
                en: "Let's start the handover with bed 2.",
                tr: 'Devir teslime 2 numaralı yatakla başlayalım.',
              },
              noteTr: "Handover, vardiya devri demek. ABD'deki hastanelerde 'shift report' da duyarsın.",
            },
            {
              id: 'nurse-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'Her vitals are stable.', tr: 'Yaşam bulguları stabil.' },
              example: {
                en: 'His vitals are stable, but his temperature is up.',
                tr: 'Yaşam bulguları stabil, ama ateşi yükseldi.',
              },
              noteTr: "Vitals, vital signs kelimesinin kısası. Ben ilk vardiyamda 'vitamins' sandım, sorma.",
            },
            {
              id: 'nurse-u1-l1-e3',
              type: 'choice',
              promptTr: 'Hastaya şimdi tansiyonunu ölçeceğini söylüyorsun. Hangisi doğru?',
              options: [
                "I'm going to check your blood pressure now.",
                "I'm going to control your blood pressure now.",
                "I'm going to measure your tension now.",
                "I'm going to look your blood pressure now.",
              ],
              answer: 0,
              explainTr: "Ölçüm için 'check' kullanılır, 'control' ise yönetmek demek. Tansiyon da 'blood pressure' olur; 'tension' gerginliktir.",
            },
            {
              id: 'nurse-u1-l1-e4',
              type: 'build',
              promptTr: 'Gece boyunca ağrıdan şikâyet etti.',
              answers: ['She complained of pain during the night.', 'During the night she complained of pain.'],
              distractors: ['from', 'with', 'at'],
              explainTr: "Belirtiler için 'complain of' kullanılır. Türkçedeki '-dan' eki 'from' dedirtmeye çalışır, direnç göster.",
            },
            {
              id: 'nurse-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'vitals', tr: 'yaşam bulguları' },
                { en: 'handover', tr: 'vardiya devri' },
                { en: 'blood pressure', tr: 'tansiyon' },
                { en: 'medication', tr: 'ilaç' },
                { en: 'discharge', tr: 'taburcu' },
              ],
            },
            {
              id: 'nurse-u1-l1-e6',
              type: 'respond',
              situationTr:
                'Vardiyayı devralan hemşireye 4 numaralı yataktaki hastayı anlat: gece ağrısı oldu ve bir sonraki ağrı kesicisi saat altıda.',
              context: {
                kind: 'chart',
                title: 'Hasta notu',
                meta: 'Yatak 4',
                lines: ['Mr. Evans, 72', 'Night: lower back pain, 7/10', 'Next pain relief: 6 am'],
              },
              keywordGroups: [
                ['pain'],
                ['painkiller', 'pain relief', 'medication', 'meds', 'analgesia'],
                ['6', 'six'],
              ],
              sampleAnswers: [
                'Mr. Evans in bed 4 had back pain overnight. His next painkiller is due at 6.',
                'Bed four was in pain last night. His pain relief is due at six.',
                'The patient in bed 4 complained of pain overnight. His medication is due at 6 am.',
              ],
              explainTr: "'Due at six' devirde altın kalıptır: ilacın vaktinin geldiğini söyler. Kısa ve net olman yeter.",
            },
          ],
        },
      ],
    },
    {
      id: 'nurse-u2',
      index: 2,
      titleEn: 'Giving medication',
      titleTr: 'İlaç uygulaması',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'nurse-u3',
      index: 3,
      titleEn: "Talking to patients' families",
      titleTr: 'Hasta yakınlarıyla konuşmak',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
