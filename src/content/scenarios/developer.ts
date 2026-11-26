import type { Scenario } from '../types';

/** Yazılımcı, unit 1 scenario: give a standup update to Bruno as team lead. */
export const scenarios: Scenario[] = [
  {
    id: 'developer-standup',
    professionId: 'developer',
    titleTr: "Standup'ta durumunu anlat",
    descTr: 'Takım liderine dünü, bugünkü planını, engellerini ve tahminini kısaca anlat.',
    roleTr: 'Bruno, takım lideri rolünde',
    outfit: 'developer',
    opening: {
      en: "Morning, everyone. Let's keep it short today. What did you work on yesterday?",
      tr: 'Herkese günaydın. Bugün kısa tutalım. Dün ne üzerinde çalıştın?',
    },
    goals: [
      {
        id: 'yesterday',
        labelTr: 'Dün ne yaptığını söyle',
        patterns: [
          '\\byesterday\\b',
          '\\blast (?:night|evening)\\b',
          '\\b(?:i|we) (?:worked|fixed|finished|completed|wrapped up|implemented|built|wrote|added|refactored|reviewed|deployed|merged|pushed|started|debugged|tested|updated|created|shipped|investigated|looked into|spent|set up|cleaned up|helped|paired|made|did|solved|resolved|closed|migrated|designed|prepared)\\b',
          "\\b(?:i|we)(?:['’]ve| have) (?:finished|fixed|completed|done|implemented|merged|pushed|deployed|started|been working)\\b",
          '\\b(?:i was|we were) (?:working|busy|fixing|looking|testing|debugging)\\b',
          '\\bworked on\\b',
        ],
        reply: {
          en: "Nice progress. So what's the plan for today?",
          tr: 'Güzel ilerleme. Peki bugün plan ne?',
        },
        hint: 'Yesterday I worked on the login page.',
      },
      {
        id: 'today',
        labelTr: 'Bugünkü planını anlat',
        patterns: [
          '\\btoday\\b',
          '\\bthis (?:morning|afternoon)\\b',
          "\\b(?:i['’]?m|i am|we['’]re|we are) (?:going to|gonna|planning to|working on|focusing on|starting|continuing|looking into|picking up|moving on)\\b",
          "\\b(?:i|we)(?:['’]ll| will) (?:work|start|continue|keep|focus|write|fix|finish|review|pair|test|implement|look|check|deploy|refactor|add|try|update|pick|move|investigate|build|create|set up|clean up|help|join|merge|ship|prepare)\\b",
          '\\b(?:my|the) plan\\b',
          '\\bi plan to\\b',
          '\\bnext,? i\\b',
        ],
        reply: {
          en: 'Sounds good. Is anything blocking you right now?',
          tr: 'Kulağa iyi geliyor. Şu an seni engelleyen bir şey var mı?',
        },
        hint: "Today I'm going to write tests for the login page.",
      },
      {
        id: 'blockers',
        labelTr: 'Engelin varsa söyle, yoksa belirt',
        patterns: [
          '\\b(?:un)?block(?:ed|er|ers|ing|s)?\\b',
          '\\bwaiting (?:on|for)\\b',
          '\\bstuck\\b',
          '\\bno (?:blockers?|issues?|problems?|impediments?)\\b',
          "\\b(?:have|got|there['’]?s|there is) (?:an?|one|some) (?:issue|problem)\\b",
          '\\b(?:need|could use|would like) (?:some |a little |your )?help\\b',
          '\\bdepend(?:s|ing)? on\\b',
          '\\ball good\\b',
          '\\beverything (?:is |looks )?(?:fine|good|ok|okay)\\b',
          "\\b(?:i['’]?m|i am) (?:fine|good|ok|okay)\\b",
          '\\bnot (?:really|at the moment|right now|for now)\\b',
          '^\\s*(?:nope|nothing)\\b',
        ],
        reply: {
          en: "Got it, thanks. Ping me if anything changes. When do you think it'll be done?",
          tr: 'Anladım, teşekkürler. Bir şey değişirse bana yaz. Sence ne zaman biter?',
        },
        hint: "I'm blocked by the API review.",
      },
      {
        id: 'estimate',
        labelTr: 'Ne zaman biteceğini tahmin et',
        patterns: [
          '(?<!since )(?<!last )\\b(?:monday|tuesday|wednesday|thursday|friday)\\b',
          '\\b(?:by|before|until|till) (?:tomorrow|tonight|today|the end of|end of|eod|eow|next week|this week|lunch|noon)\\b',
          '\\btomorrow\\b',
          '\\b(?:one|two|three|four|five|a few|a couple of|couple of|\\d+) (?:more )?(?:days?|hours?|weeks?)\\b',
          '\\b(?:in|within|another|about|around) (?:a|an|half a) (?:day|hour|week)\\b',
          '\\bend of (?:the )?(?:day|week|sprint)\\b',
          '\\bon track\\b',
          "\\b(?:should|will|['’]ll|might|may|could) be (?:done|ready|finished|complete|completed|merged|deployed|live)\\b",
          '\\b(?:eta|estimate)\\b',
          '\\btaking longer\\b',
          '\\bnext sprint\\b',
          '\\bthis week\\b',
        ],
        reply: {
          en: "Great, I'll update the board with that.",
          tr: 'Harika, panoyu buna göre güncelliyorum.',
        },
        hint: 'It should be done by Thursday.',
      },
    ],
    closing: {
      en: 'Thanks, that was a clear update. Have a productive day.',
      tr: 'Teşekkürler, net bir güncellemeydi. Verimli bir gün geçir.',
    },
    fallbacks: [
      {
        en: 'Sorry, could you say a bit more about that?',
        tr: 'Pardon, bunu biraz daha açar mısın?',
      },
      {
        en: "I didn't quite catch that. Can you give me a quick update?",
        tr: 'Tam anlayamadım. Bana kısa bir güncelleme verebilir misin?',
      },
      {
        en: 'Okay. Could you be a bit more specific for the team?',
        tr: 'Tamam. Ekip için biraz daha net anlatabilir misin?',
      },
    ],
  },
];
