import type { Course } from '../types';

export const course: Course = {
  professionId: 'engineer',
  units: [
    {
      id: 'engineer-u1',
      index: 1,
      titleEn: 'On the construction site',
      titleTr: 'Şantiyede ilk gün',
      guide: [
        {
          en: 'Hard hats must be worn at all times.',
          tr: 'Baret her zaman takılmalıdır.',
          noteTr: "Şantiye tabelalarındaki edilgen yapı budur. 'Must be worn' bir kuralı anlatır.",
        },
        {
          en: "We're two days behind schedule.",
          tr: 'Programın iki gün gerisindeyiz.',
          noteTr: "Tersi 'ahead of schedule'. Tam zamanındaysan 'on schedule' dersin.",
        },
        {
          en: 'The concrete pour is scheduled for Monday.',
          tr: 'Beton dökümü pazartesiye planlandı.',
        },
        {
          en: "Who's the site manager today?",
          tr: 'Bugün şantiye şefi kim?',
        },
        {
          en: 'Can you send me the latest drawings?',
          tr: 'Bana son çizimleri gönderebilir misin?',
          noteTr: "Teknik çizimlere 'drawings' denir. Türkçedeki 'proje' burada seni yanıltmasın.",
        },
        {
          en: 'We need to check the measurements again.',
          tr: 'Ölçüleri tekrar kontrol etmemiz gerekiyor.',
        },
      ],
      lessons: [
        {
          id: 'engineer-u1-l1',
          titleTr: 'İlk gün: şantiye kalıpları',
          xp: 12,
          exercises: [
            {
              id: 'engineer-u1-l1-e1',
              type: 'intro',
              phrase: { en: "We're behind schedule this week.", tr: 'Bu hafta programın gerisindeyiz.' },
              example: {
                en: "We're two days behind schedule on the foundation.",
                tr: 'Temel işlerinde programın iki gün gerisindeyiz.',
              },
              noteTr: 'Gecikmeyi erken söylemek şantiyede saygı kazandırır. Bu kalıp tam bunun için.',
            },
            {
              id: 'engineer-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'Hard hats must be worn on site.', tr: 'Şantiyede baret takmak zorunludur.' },
              example: {
                en: 'Hard hats and safety boots must be worn on site.',
                tr: 'Şantiyede baret ve iş botu giymek zorunludur.',
              },
              noteTr: 'Bu yapıyı her şantiye kapısında görürsün. Baretimi unuttuğum gün ben de kapıda öğrendim.',
            },
            {
              id: 'engineer-u1-l1-e3',
              type: 'choice',
              promptTr: 'Mimardan güncel teknik çizimleri istiyorsun. Hangisi doğru?',
              options: [
                'Can you send me the latest drawings?',
                'Can you send me the last projects?',
                'Can you send to me the latest drawings?',
                'Can you sent me the latest drawings?',
              ],
              answer: 0,
              explainTr: "Teknik çizimler 'drawings' olur, 'project' ise işin kendisidir. 'Latest' en güncel, 'last' ise sonuncu demek.",
            },
            {
              id: 'engineer-u1-l1-e4',
              type: 'build',
              promptTr: 'Beton dökümü pazartesiye planlandı.',
              answers: ['The concrete pour is scheduled for Monday.'],
              distractors: ['at', 'to', 'will'],
              explainTr: "Planlanmış bir tarih için 'scheduled for' kullanılır. 'Pour' burada beton dökümü anlamında bir isim.",
            },
            {
              id: 'engineer-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'hard hat', tr: 'baret' },
                { en: 'site manager', tr: 'şantiye şefi' },
                { en: 'drawings', tr: 'teknik çizimler' },
                { en: 'foundation', tr: 'temel' },
                { en: 'deadline', tr: 'teslim tarihi' },
              ],
            },
            {
              id: 'engineer-u1-l1-e6',
              type: 'fill',
              promptTr: 'Proje müdürüne giden günlük raporu tamamla.',
              context: {
                kind: 'email',
                title: 'Günlük şantiye raporu',
                meta: 'Kime: proje müdürü',
                lines: [
                  'Hi Mark,',
                  'Heavy rain stopped work for three hours today.',
                  'We are now two days ___ schedule.',
                  'I will send an updated plan tomorrow.',
                ],
              },
              options: ['behind', 'after', 'late', 'back'],
              answer: 0,
              explainTr: "'Behind schedule' sabit bir kalıptır, 'after schedule' denmez. Kötü haberi net vermek de iyi mühendisliğin parçası.",
            },
          ],
        },
      ],
    },
    {
      id: 'engineer-u2',
      index: 2,
      titleEn: 'Project meetings',
      titleTr: 'Proje toplantısı',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'engineer-u3',
      index: 3,
      titleEn: 'Writing site reports',
      titleTr: 'Saha raporu yazmak',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
