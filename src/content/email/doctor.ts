import type { EmailSample } from '../types';

export const emailSamples: EmailSample[] = [
  {
    id: 'doctor-email-results',
    professionId: 'doctor',
    titleTr: 'Hastaya tahlil sonuçları ve kontrol randevusu',
    draft: [
      'Subject: Your blood test results',
      '',
      'Dear Mr. Miller,',
      '',
      'I am writing for inform you that your blood test results are came. I would like to discuss about them with you in person.',
      '',
      'Please come to control on Thursday, 3 December, at 10:00. If you need more informations, you can call our clinic.',
      '',
      'I am waiting your answer.',
      '',
      'Best regards,',
      'Dr. Ayşe Kaya',
      'Internal Medicine Clinic',
    ].join('\n'),
    review: {
      correctedText: [
        'Subject: Your blood test results',
        '',
        'Dear Mr. Miller,',
        '',
        'I am writing to inform you that your blood test results have come in. I would like to discuss them with you in person.',
        '',
        'Please come in for a follow-up appointment on Thursday, 3 December, at 10:00. If you need more information, you can call our clinic.',
        '',
        'I look forward to hearing from you.',
        '',
        'Best regards,',
        'Dr. Ayşe Kaya',
        'Internal Medicine Clinic',
      ].join('\n'),
      changes: [
        {
          from: 'for inform you',
          to: 'to inform you',
          reasonTr:
            'Amaç bildirirken "to + fiil" kullanılır. "For inform", "bildirmek için" kalıbının birebir çevirisi.',
        },
        {
          from: 'are came',
          to: 'have come in',
          reasonTr:
            '"Are came" iki yapıyı karıştırıyor. Sonuçlar için doğal kalıp "have come in" ya da kısaca "are ready".',
        },
        {
          from: 'discuss about them',
          to: 'discuss them',
          reasonTr:
            '"Discuss" doğrudan nesne alır, "about" eklenmez. Türkçedeki "hakkında konuşmak" seni yanıltmasın.',
        },
        {
          from: 'come to control',
          to: 'come in for a follow-up appointment',
          reasonTr:
            'İngilizcede "control" kontrol altında tutmak demek, muayene değil. Kontrol muayenesi "follow-up appointment" olur.',
        },
        {
          from: 'more informations',
          to: 'more information',
          reasonTr: '"Information" sayılamaz, çoğul eki almaz. Ben de eskiden "informations" derdim.',
        },
        {
          from: 'I am waiting your answer.',
          to: 'I look forward to hearing from you.',
          reasonTr:
            '"Wait" nesneden önce "for" ister; ayrıca bu cümle sabırsız duyulur. "I look forward to hearing from you" kibar ve standart bir kapanış.',
        },
      ],
      toneTr:
        'Ton kibar ve profesyonel; düzeltmelerden sonra hem net hem de hastaya güven veren bir e-posta oldu.',
    },
  },
];
