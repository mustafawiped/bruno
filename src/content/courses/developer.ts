import type { Course } from '../types';

/** Yazılımcı (software developer). Unit 1 "Daily standup": spec §12. */
export const course: Course = {
  professionId: 'developer',
  units: [
    {
      id: 'developer-u1',
      index: 1,
      titleEn: 'Daily standup',
      titleTr: 'Günlük toplantı',
      scenarioId: 'developer-standup',
      guide: [
        {
          en: 'Yesterday I worked on the login page.',
          tr: 'Dün giriş sayfası üzerinde çalıştım.',
          noteTr:
            "Dün biten iş için düz geçmiş zaman yeter: 'I fixed'. Araya 'was' sokup 'I was fixed' deme.",
        },
        {
          en: "Today I'm going to write tests.",
          tr: 'Bugün test yazacağım.',
          noteTr:
            "Plan için 'I'm going to' ya da 'I'll' kullan. İkisini karıştırıp 'I will going to' deme.",
        },
        {
          en: "I'll check the logs after the standup.",
          tr: "Standup'tan sonra logları kontrol edeceğim.",
          noteTr:
            "'Kontrol etmek' çoğu zaman 'check' olur. 'Control' ise yönetmek, hâkim olmak demek.",
        },
        {
          en: "I'm blocked by the API review.",
          tr: 'API incelemesi yüzünden ilerleyemiyorum.',
          noteTr:
            "Engelin yoksa kısaca 'No blockers.' de. 'I'm blocking' dersen engel sen olursun.",
        },
        {
          en: "I'm waiting on the design team.",
          tr: 'Tasarım ekibini bekliyorum.',
          noteTr:
            "'Wait' nesneyi doğrudan almaz: 'waiting on' ya da 'waiting for' de, 'waiting the team' deme.",
        },
        {
          en: 'Could you take a look at my pull request?',
          tr: "Pull request'ime bir göz atabilir misin?",
          noteTr:
            "'Look my PR' değil, 'look at my PR'. 'Could you' ile başlamak hem kibar hem doğal.",
        },
        {
          en: 'It should be done by Thursday.',
          tr: 'Perşembeye kadar bitmiş olur.',
          noteTr:
            "Teslim tarihi için 'by' kullan. 'Until Thursday' perşembeye kadar süren bir durumu anlatır, teslimi değil.",
        },
        {
          en: "It's taking longer than expected.",
          tr: 'Beklenenden uzun sürüyor.',
          noteTr:
            "Süre anlatırken 'since' ile geniş zaman kullanma. 'I work on it since Monday' değil, 'I've been working on it since Monday'.",
        },
      ],
      lessons: [
        {
          id: 'developer-u1-l1',
          titleTr: 'Standup kalıpları',
          xp: 15,
          exercises: [
            {
              id: 'developer-u1-l1-e1',
              type: 'intro',
              phrase: {
                en: 'Yesterday I worked on the login page.',
                tr: 'Dün giriş sayfası üzerinde çalıştım.',
              },
              example: {
                en: 'Yesterday I fixed two bugs in the checkout flow.',
                tr: 'Dün ödeme akışındaki iki hatayı düzelttim.',
              },
              noteTr:
                "Dün biten işler için düz geçmiş zaman yeter: worked, fixed, finished. Standup'ın ilk cümlesi hep budur.",
            },
            {
              id: 'developer-u1-l1-e2',
              type: 'intro',
              phrase: { en: "Today I'm going to write tests.", tr: 'Bugün test yazacağım.' },
              example: {
                en: "After that, I'll pair with Ayşe on the API.",
                tr: 'Sonra API konusunda Ayşe ile eşli çalışacağım.',
              },
              noteTr:
                "Plan için 'I'm going to' ya da kısaca 'I'll' kullan. İkisini karıştırıp 'I will going to' deme.",
            },
            {
              id: 'developer-u1-l1-e3',
              type: 'choice',
              promptTr: "Standup'ta dün bitirdiğin işi anlatıyorsun. En doğal cümle hangisi?",
              options: [
                'Yesterday I was fixed the login bug.',
                'Yesterday I fixed the login bug.',
                'Yesterday I have fixed the login bug.',
                'Yesterday I am fixing the login bug.',
              ],
              answer: 1,
              explainTr:
                "Geçmiş zaman için 'fixed' tek başına yeter. 'I was fixed' dersen tamir edilen sen olursun.",
            },
            {
              id: 'developer-u1-l1-e4',
              type: 'build',
              promptTr: 'Bugün API konusunda Ayşe ile eşli çalışacağım.',
              answers: [
                "Today I'll pair with Ayşe on the API.",
                "I'll pair with Ayşe on the API today.",
              ],
              distractors: ['about', 'together', 'at'],
              explainTr:
                "'Pair with' biriyle aynı kod üzerinde birlikte çalışmak demek. Konuyu da 'on the API' ile bağlarsın.",
            },
            {
              id: 'developer-u1-l1-e5',
              type: 'match',
              pairs: [
                { en: 'bug', tr: 'hata' },
                { en: 'task', tr: 'görev' },
                { en: 'feature', tr: 'özellik' },
                { en: 'sync', tr: 'kısa görüşme' },
                { en: 'pair programming', tr: 'eşli programlama' },
              ],
            },
            {
              id: 'developer-u1-l1-e6',
              type: 'fill',
              promptTr: 'Ekip kanalına standup notunu yazıyorsun. Boşluğa hangi kelime gelir?',
              context: {
                kind: 'chat',
                title: 'Ekip kanalı',
                meta: '#standup',
                lines: [
                  'Selin: Morning, please post your updates here.',
                  'You: Yesterday I finished the signup form.',
                  "You: Today I'll ___ the error logs on staging.",
                ],
              },
              options: ['control', 'look', 'check', 'see'],
              answer: 2,
              explainTr:
                "'Kontrol etmek' İngilizcede çoğu zaman 'check' olur. 'Control the logs' dersen loglara hükmediyorsun gibi durur.",
            },
            {
              id: 'developer-u1-l1-e7',
              type: 'listen',
              answers: ["Let's sync after the standup."],
              distractors: ['before', 'meeting', 'talk'],
              tr: "Standup'tan sonra kısaca konuşalım.",
            },
            {
              id: 'developer-u1-l1-e8',
              type: 'speak',
              phrase: {
                en: 'Yesterday I worked on the login page.',
                tr: 'Dün giriş sayfası üzerinde çalıştım.',
              },
            },
          ],
        },
        {
          id: 'developer-u1-l2',
          titleTr: 'Engelleri anlatmak',
          xp: 15,
          exercises: [
            {
              id: 'developer-u1-l2-e1',
              type: 'intro',
              phrase: {
                en: "I'm blocked by the API review.",
                tr: 'API incelemesi yüzünden ilerleyemiyorum.',
              },
              example: { en: 'No blockers for me today.', tr: 'Bugün benim bir engelim yok.' },
              noteTr:
                "'Blocked by' ya da 'blocked on' ikisi de olur. Engelin yoksa kısaca 'No blockers.' demen yeterli.",
            },
            {
              id: 'developer-u1-l2-e2',
              type: 'intro',
              phrase: {
                en: 'Could you take a look at my pull request?',
                tr: "Pull request'ime bir göz atabilir misin?",
              },
              example: {
                en: 'Could you take a look at PR 482 today?',
                tr: "Bugün PR 482'ye bir göz atabilir misin?",
              },
              noteTr:
                "'Look my PR' değil, 'look at my PR'. 'Could you' ile başlayınca rica hem kibar hem doğal olur.",
            },
            {
              id: 'developer-u1-l2-e3',
              type: 'choice',
              promptTr:
                "Tasarım ekibinden yeni ekranları bekliyorsun. Standup'ta bunu nasıl söylersin?",
              options: [
                "I'm waiting the design team.",
                'I wait the design team.',
                "I'm waiting to the design team.",
                "I'm waiting on the design team.",
              ],
              answer: 3,
              explainTr:
                "'Wait' nesneyi doğrudan almaz: 'waiting on' ya da 'waiting for' de. Türkçedeki 'ekibi bekliyorum' tam burada tuzak kurar.",
            },
            {
              id: 'developer-u1-l2-e4',
              type: 'build',
              promptTr: "Pull request'ime bir göz atabilir misin?",
              answers: ['Could you take a look at my pull request?'],
              distractors: ['to', 'for', 'see'],
              explainTr:
                "'Take a look at' rica etmenin en yumuşak hâli. 'At' olmadan cümle yarım kalır.",
            },
            {
              id: 'developer-u1-l2-e5',
              type: 'match',
              pairs: [
                { en: 'blocker', tr: 'engel' },
                { en: 'pull request', tr: 'kod birleştirme isteği' },
                { en: 'code review', tr: 'kod incelemesi' },
                { en: 'release', tr: 'sürüm' },
                { en: 'deploy', tr: 'canlıya almak' },
              ],
            },
            {
              id: 'developer-u1-l2-e6',
              type: 'fill',
              promptTr: "QA ekibi pull request'ini bekliyor. Yorumdaki boşluğu doldur.",
              context: {
                kind: 'code',
                title: 'Pull request 482',
                meta: 'İnceleme bekliyor',
                lines: [
                  'Elif: Any update on this? We need it for testing.',
                  "You: Not yet, I'm ___ by the staging server.",
                  "You: It's been down since this morning.",
                ],
              },
              options: ['blocked', 'blocking', 'block'],
              answer: 0,
              explainTr:
                "Seni bir şey engelliyorsa 'I'm blocked by' dersin. 'I'm blocking' dersen engel sen olursun.",
            },
            {
              id: 'developer-u1-l2-e7',
              type: 'respond',
              situationTr:
                "Pull request'in iki gündür incelenmeyi bekliyor. Ekip arkadaşın Mert'ten kibarca bakmasını iste.",
              context: {
                kind: 'chat',
                title: 'Mert ile mesaj',
                lines: ["Mert: Hi, how's it going today?"],
              },
              keywordGroups: [
                ['could you', 'can you', 'would you', 'please', 'do you have'],
                ['look', 'review', 'check', 'go over'],
                ['pull request', 'pr', 'code', 'changes'],
              ],
              sampleAnswers: [
                'Could you take a look at my pull request?',
                'Can you review my PR when you have a minute?',
                'Hi Mert, would you check my pull request today?',
              ],
              explainTr:
                "Kibar rica 'Could you' ya da 'Can you' ile başlar. 'When you have a minute' eklersen Mert seni geri çeviremez.",
            },
            {
              id: 'developer-u1-l2-e8',
              type: 'listen',
              answers: ['This is blocking the release.'],
              distractors: ['blocked', 'a', 'by'],
              tr: 'Bu, sürümün çıkmasını engelliyor.',
            },
          ],
        },
        {
          id: 'developer-u1-l3',
          titleTr: 'Tahmin ve süre vermek',
          xp: 20,
          exercises: [
            {
              id: 'developer-u1-l3-e1',
              type: 'intro',
              phrase: { en: 'It should be done by Thursday.', tr: 'Perşembeye kadar bitmiş olur.' },
              example: {
                en: 'The fix should be on staging by Friday.',
                tr: "Düzeltme cumaya kadar staging'de olur.",
              },
              noteTr:
                "Teslim tarihi için 'by' kullan. 'Until Thursday' ise perşembeye kadar süren bir durumu anlatır.",
            },
            {
              id: 'developer-u1-l3-e2',
              type: 'intro',
              phrase: { en: "It's taking longer than expected.", tr: 'Beklenenden uzun sürüyor.' },
              example: {
                en: 'The database migration is taking longer than expected.',
                tr: 'Veritabanı taşıma işi beklenenden uzun sürüyor.',
              },
              noteTr:
                'Gecikmeyi erken söylemek takımda güven yaratır. Bu cümle dürüst ama hiç panik yok.',
            },
            {
              id: 'developer-u1-l3-e3',
              type: 'choice',
              promptTr: 'Pazartesiden beri aynı görev üzerinde çalışıyorsun. Bunu nasıl söylersin?',
              options: [
                'I work on this task since Monday.',
                "I'm working on this task since Monday.",
                "I've been working on this task since Monday.",
                'I worked on this task since Monday.',
              ],
              answer: 2,
              explainTr:
                "'Since' ile geniş zaman ya da şimdiki zaman kullanılmaz. Hâlâ süren bir iş için 'I've been working' de.",
            },
            {
              id: 'developer-u1-l3-e4',
              type: 'fill',
              promptTr: 'Görevin son tarihi perşembe. Notundaki boşluğa ne gelir?',
              context: {
                kind: 'ticket',
                title: 'Görev BR-214',
                meta: 'Son tarih: perşembe',
                lines: [
                  'Add search filters to the orders page',
                  'Status: In progress',
                  'The API part is ready.',
                  'The UI should be done ___ Thursday.',
                ],
              },
              options: ['until', 'by', 'in', 'at'],
              answer: 1,
              explainTr:
                "Son tarih için 'by' gelir: perşembe ya da daha önce. 'Until' ise o güne kadar süren bir durumu anlatır, teslimi değil.",
            },
            {
              id: 'developer-u1-l3-e5',
              type: 'build',
              promptTr: 'Testler için iki güne daha ihtiyacım var.',
              answers: ['I need two more days for the tests.'],
              distractors: ['much', 'day', 'until'],
              explainTr:
                "'Two more days' süre istemenin en net yolu. Nedenini de söylersen ekip seni hemen anlar.",
            },
            {
              id: 'developer-u1-l3-e6',
              type: 'listen',
              answers: ['Can we move it to the next sprint?'],
              distractors: ['last', 'change', 'for'],
              tr: "Bunu bir sonraki sprint'e alabilir miyiz?",
            },
            {
              id: 'developer-u1-l3-e7',
              type: 'respond',
              situationTr:
                'Ürün yöneticisi Deniz, arama özelliğinin ne zaman hazır olacağını soruyor. Perşembeye kadar biteceğini söyle.',
              context: {
                kind: 'chat',
                title: 'Ekip kanalı',
                lines: ['Deniz: Quick question, when will the search feature be ready?'],
              },
              keywordGroups: [
                ['thursday'],
                ['done', 'ready', 'finish', 'complete', 'ship', 'deliver'],
              ],
              sampleAnswers: [
                'It should be done by Thursday.',
                "It'll be ready by Thursday.",
                "I'll finish it by Thursday.",
              ],
              explainTr:
                "Net bir gün ve 'done' ya da 'ready' bir araya gelince cevap tamam. 'By Thursday' bu iş için biçilmiş kaftan.",
            },
            {
              id: 'developer-u1-l3-e8',
              type: 'speak',
              phrase: { en: "It's on track for Friday.", tr: 'Cumaya yetişecek, her şey yolunda.' },
            },
          ],
        },
      ],
    },
    {
      id: 'developer-u2',
      index: 2,
      titleEn: 'Code review',
      titleTr: 'Kod incelemesi',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
    {
      id: 'developer-u3',
      index: 3,
      titleEn: 'Technical interview',
      titleTr: 'Teknik mülakat',
      guide: [],
      lessons: [],
      comingSoon: true,
    },
  ],
};
