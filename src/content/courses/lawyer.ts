import type { Course } from '../types';

export const course: Course = {
  professionId: 'lawyer',
  units: [
    {
      id: 'lawyer-u1',
      index: 1,
      titleEn: 'Meeting a client',
      titleTr: 'Müvekkil görüşmesi',
      guide: [
        {
          en: 'How can I help you today?',
          tr: 'Bugün size nasıl yardımcı olabilirim?',
          noteTr: "'How can I help to you' deme. 'Help' nesnesini doğrudan alır.",
        },
        {
          en: 'Everything you tell me is confidential.',
          tr: 'Bana anlattığınız her şey gizli kalır.',
          noteTr: 'Müvekkili rahatlatan ilk cümle budur. Önce güven, sonra ayrıntı gelir.',
        },
        {
          en: 'Could you tell me what happened?',
          tr: 'Neler olduğunu anlatabilir misiniz?',
          noteTr: "'Say me' değil, 'tell me' de. 'Say' kime söylendiğini doğrudan almaz.",
        },
        {
          en: 'Do you have a copy of the contract?',
          tr: 'Sözleşmenin bir kopyası sizde var mı?',
        },
        {
          en: "Let's go through the contract clause by clause.",
          tr: 'Sözleşmeyi madde madde inceleyelim.',
          noteTr: "Sözleşme maddesi 'clause' olur. 'Article' daha çok kanunlarda geçer.",
        },
        {
          en: "I'll explain your options to you.",
          tr: 'Seçeneklerinizi size açıklayacağım.',
          noteTr: "'Explain me' yanlış, doğrusu 'explain to me'. Bu tuzağa ben de çok düştüm.",
        },
      ],
      lessons: [
        {
          id: 'lawyer-u1-l1',
          titleTr: 'İlk görüşme: temel kalıplar',
          xp: 12,
          exercises: [
            {
              id: 'lawyer-u1-l1-e1',
              type: 'intro',
              phrase: { en: 'Everything you tell me is confidential.', tr: 'Bana anlattığınız her şey gizli kalır.' },
              example: {
                en: "Don't worry, everything you tell me is confidential.",
                tr: 'Merak etmeyin, bana anlattığınız her şey gizli kalır.',
              },
              noteTr: 'Confidential, gizli demek. Müvekkil önce güvenmek ister, sonra anlatır.',
            },
            {
              id: 'lawyer-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'Could you tell me what happened?', tr: 'Neler olduğunu anlatabilir misiniz?' },
              example: {
                en: 'Could you tell me what happened, step by step?',
                tr: 'Neler olduğunu adım adım anlatabilir misiniz?',
              },
              noteTr: "'Say me' değil, 'tell me' de. Soruyu açık bırakmak müvekkilin konuşmasını kolaylaştırır.",
            },
            {
              id: 'lawyer-u1-l1-e3',
              type: 'choice',
              promptTr: 'Müvekkilinle görüşmeye başlıyorsun. Hangisi doğru?',
              options: [
                'How can I help you today?',
                'How can I help to you today?',
                'How I can help you today?',
                'What can I help you today?',
              ],
              answer: 0,
              explainTr: "'Help' nesnesini doğrudan alır, araya 'to' girmez. Soru cümlesinde de 'can' özneden önce gelir.",
            },
            {
              id: 'lawyer-u1-l1-e4',
              type: 'build',
              promptTr: 'Sözleşmeyi madde madde inceleyelim.',
              answers: ["Let's go through the contract clause by clause."],
              distractors: ['article', 'about', 'under'],
              explainTr: "Sözleşme maddesi 'clause' olur. 'Article' daha çok kanunlarda ve uluslararası anlaşmalarda geçer.",
            },
            {
              id: 'lawyer-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'client', tr: 'müvekkil' },
                { en: 'contract', tr: 'sözleşme' },
                { en: 'clause', tr: 'madde' },
                { en: 'lawsuit', tr: 'dava' },
                { en: 'hearing', tr: 'duruşma' },
              ],
            },
            {
              id: 'lawyer-u1-l1-e6',
              type: 'respond',
              situationTr:
                'Müvekkilin kira sözleşmesi yüzünden endişeli. Ona konuştuklarınızın gizli kalacağını söyle ve sözleşmenin bir kopyasını iste.',
              keywordGroups: [['confidential', 'private'], ['copy'], ['contract', 'lease', 'agreement']],
              sampleAnswers: [
                'Everything you tell me is confidential. Do you have a copy of the contract?',
                'This meeting is confidential. Could you send me a copy of your lease?',
                "Please don't worry, our conversation is private. Can I see a copy of the agreement?",
              ],
              explainTr: "Önce güven, sonra belge: iyi bir ilk görüşme böyle akar. 'Do you have a copy of…?' her dosyada işine yarar.",
            },
          ],
        },
      ],
    },
    {
      id: 'lawyer-u2',
      index: 2,
      titleEn: 'Reviewing a contract',
      titleTr: 'Sözleşme incelemesi',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'lawyer-u3',
      index: 3,
      titleEn: 'In the courtroom',
      titleTr: 'Duruşmada',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
