import type { EmailSample } from '../types';

/** Yazılımcı: a delay email to a client, drafted with typical Turkish-speaker mistakes. */
export const emailSamples: EmailSample[] = [
  {
    id: 'developer-email-delay',
    professionId: 'developer',
    titleTr: 'Müşteriye gecikme e-postası',
    draft: [
      'Subject: Update on the reporting feature',
      '',
      'Dear Mr. Carter,',
      '',
      'I am writing for inform you that the reporting feature will be delayed. During testing we found a performance problem in the export module, and we are working on it since Monday. I will share more informations after our next test run.',
      '',
      'We will finish the feature until Friday and deploy it on Monday morning. I hope this is not a big problem for you.',
      '',
      "Please don't hesitate to contact with me if you have any questions.",
      '',
      'Best regards,',
      'Emre Yılmaz',
      'Senior Developer',
    ].join('\n'),
    review: {
      correctedText: [
        'Subject: Update on the reporting feature',
        '',
        'Dear Mr. Carter,',
        '',
        'I am writing to inform you that the reporting feature will be delayed. During testing we found a performance problem in the export module, and we have been working on it since Monday. I will share more information after our next test run.',
        '',
        'We will finish the feature by Friday and deploy it on Monday morning. We apologize for the inconvenience.',
        '',
        "Please don't hesitate to contact me if you have any questions.",
        '',
        'Best regards,',
        'Emre Yılmaz',
        'Senior Developer',
      ].join('\n'),
      changes: [
        {
          from: 'I am writing for inform you',
          to: 'I am writing to inform you',
          reasonTr: "Amaç bildirirken 'to + fiil' kullanılır: 'writing to inform you'.",
        },
        {
          from: 'we are working on it since Monday',
          to: 'we have been working on it since Monday',
          reasonTr:
            "'Since' ile hâlâ süren bir iş anlatılırken 'have been + -ing' gerekir, şimdiki zaman olmaz.",
        },
        {
          from: 'more informations',
          to: 'more information',
          reasonTr:
            "'Information' sayılamaz, çoğul eki almaz. Ben de eskiden 'informations' derdim.",
        },
        {
          from: 'until Friday',
          to: 'by Friday',
          reasonTr:
            "Son tarih için 'by' kullanılır. 'Until' o güne kadar süren bir durumu anlatır.",
        },
        {
          from: 'I hope this is not a big problem for you.',
          to: 'We apologize for the inconvenience.',
          reasonTr:
            'Türkçeden birebir çeviri savunmacı duruyor. Gecikmede kısa bir özür daha profesyonel.',
        },
        {
          from: 'contact with me',
          to: 'contact me',
          reasonTr: "'Contact' doğrudan nesne alır, araya 'with' girmez.",
        },
      ],
      toneTr:
        'Ton kibar ve dürüst; kısa bir özür ve net bir tarih eklenince müşteriye güven veriyor.',
    },
  },
];
