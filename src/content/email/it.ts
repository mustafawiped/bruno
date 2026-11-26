import type { EmailSample } from '../types';

/** Bilgisayarcı email workshop sample: maintenance notice with typical Turkish-speaker errors. */
export const emailSamples: EmailSample[] = [
  {
    id: 'it-email-maintenance',
    professionId: 'it',
    titleTr: 'Ofise planlı ağ bakımı duyurusu',
    draft: [
      'Subject: Planned network maintenance this Saturday',
      '',
      'Dear colleagues,',
      '',
      'I am writing for inform you that there will be planned network maintenance this Saturday from 09:00 to 13:00. During this time, the internet will be close and the shared drives will not be available.',
      '',
      'Please save your works and close all programs until Friday 18:00. On Monday morning, please control your internet connection. If you need more informations, you can call me or open a ticket.',
      '',
      'Thank you for your understanding.',
      '',
      'Best regards,',
      'Emre Kaya',
      'IT Support',
    ].join('\n'),
    review: {
      correctedText: [
        'Subject: Planned network maintenance this Saturday',
        '',
        'Dear colleagues,',
        '',
        'I am writing to inform you that there will be planned network maintenance this Saturday from 09:00 to 13:00. During this time, the internet will be down and the shared drives will not be available.',
        '',
        'Please save your work and close all programs by 18:00 on Friday. On Monday morning, please check your internet connection. If you need more information, you can call me or open a ticket.',
        '',
        'Thank you for your understanding.',
        '',
        'Best regards,',
        'Emre Kaya',
        'IT Support',
      ].join('\n'),
      changes: [
        {
          from: 'for inform you',
          to: 'to inform you',
          reasonTr: "Amaç anlatırken 'for + fiil' değil, 'to + fiil' kullanılır: 'to inform you'.",
        },
        {
          from: 'the internet will be close',
          to: 'the internet will be down',
          reasonTr:
            "'Will be close' İngilizcede 'yakın olacak' demek. Çalışmayan bir hizmet için 'down' ya da 'unavailable' denir.",
        },
        {
          from: 'save your works',
          to: 'save your work',
          reasonTr:
            "'Çalışma' anlamındaki 'work' sayılamaz. 'Works' ise eserler ya da fabrika demek.",
        },
        {
          from: 'until Friday 18:00',
          to: 'by 18:00 on Friday',
          reasonTr:
            "Son tarih için 'by' kullanılır. 'Until' bir durumun o saate kadar sürdüğünü anlatır.",
        },
        {
          from: 'control your internet connection',
          to: 'check your internet connection',
          reasonTr:
            "Türkçedeki 'kontrol etmek' İngilizcede çoğunlukla 'check' olur. 'Control' ise yönetmek, denetim altında tutmak demek.",
        },
        {
          from: 'more informations',
          to: 'more information',
          reasonTr:
            "'Information' sayılamaz, çoğul eki almaz. Ben de eskiden 'informations' derdim.",
        },
      ],
      toneTr:
        'Ton nazik ve profesyonel; düzeltmelerden sonra duyuru kısa, net ve gönderilmeye hazır.',
    },
  },
];
