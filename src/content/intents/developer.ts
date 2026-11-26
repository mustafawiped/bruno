import type { ChatIntent } from '../types';

/**
 * Yazılımcı questions for Bruno's free chat. Ordered from specific to broad:
 * the standup intent matches any mention of "standup", so it comes last.
 */
export const intents: ChatIntent[] = [
  {
    id: 'developer-pr-review',
    professionId: 'developer',
    patterns: [
      '(?:review|inceleme|bakmas)\\S*\\s+(?:nas[ıi]l\\s+)?(?:iste|rica)',
      '(?:\\bpr\\b|pull request|merge request|kodum)\\S*\\s+(?:\\S+\\s+)?(?:bak|incele|g[öo]z at)',
      '\\bask (?:for |someone for |a teammate for )?(?:a |an )?(?:code |pr )?review\\b',
      '\\breview my (?:pr|pull request|code|changes)\\b',
      '\\bget (?:my )?(?:pr|pull request|code) reviewed\\b',
    ],
    answerTr:
      "Önce neyi değiştirdiğini tek cümleyle söyle, sonra kibarca rica et. 'When you have a minute' eklemek baskıyı alır, kimse kendini sıkıştırılmış hissetmez.",
    phrases: [
      {
        en: 'Could you take a look at my pull request?',
        tr: "Pull request'ime bir göz atabilir misin?",
      },
      { en: "It's a small change, just one file.", tr: 'Küçük bir değişiklik, sadece tek dosya.' },
      {
        en: 'No rush, whenever you have a minute.',
        tr: 'Acelesi yok, bir dakikan olduğunda bakarsın.',
      },
    ],
  },
  {
    id: 'developer-review-comments',
    professionId: 'developer',
    patterns: [
      '(?:review|inceleme)\\S*\\s+(?:\\S+\\s+){0,2}(?:yorum|comment)',
      '(?:\\bpr\\b|pull request)\\S*\\s+(?:\\S+\\s+){0,2}yorum',
      '\\bcomment(?:s|ing)? on (?:a |the |my |your )?(?:pr|pull request|code)\\b',
      '(?:yorum|comment|geri bildirim|feedback|ele[şs]tiri)\\S*\\s+.*(?:kibar|nazik|yumu[şs]ak|k[ıi]rmadan)',
      '(?:kibar|nazik|yumu[şs]ak|k[ıi]rmadan)\\S*\\s+.*(?:yorum|ele[şs]tir|geri bildirim|feedback|comment)',
      '\\bnit\\b',
      '\\bcould we consider\\b',
      '\\b(?:polite|nice|kind|soft|better)\\w* (?:code )?review comments?\\b',
      '\\b(?:give|write|leave) (?:polite |good |better |nice )?(?:code )?review (?:comments?|feedback)\\b',
    ],
    answerTr:
      "Yorumu kişiye değil koda yaz ve soru gibi kur: 'Could we consider…?' Önemsiz bir detaysa başına 'nit:' koy, karşı taraf bunun engel olmadığını anlar.",
    phrases: [
      {
        en: 'nit: Could we rename this variable?',
        tr: 'Ufak bir not: Bu değişkenin adını değiştirebilir miyiz?',
      },
      {
        en: 'Could we consider moving this into a helper?',
        tr: 'Bunu bir yardımcı fonksiyona taşımayı düşünebilir miyiz?',
      },
      {
        en: 'Nice work, just one small question.',
        tr: 'Eline sağlık, sadece küçük bir sorum var.',
      },
    ],
  },
  {
    id: 'developer-deadline',
    professionId: 'developer',
    patterns: [
      '\\bdeadline',
      'teslim tarih',
      'son tarih',
      'yeti[şs]tiremeyece[ğg]|yeti[şs]tiremem|yeti[şs]tiremiyor|yeti[şs]meyecek|yeti[şs]miyor|yeti[şs]mez',
      '(?:s[üu]re|zaman)\\S*\\s+(?:yetmiyor|yetmez|yetmeyecek|uzat|iste)',
      '(?:tarih|teslim)\\S*\\s+(?:ertele|kayd[ıi]r|de[ğg]i[şs]tir|uzat)',
      '\\bpush back\\b',
      '\\b(?:more|extra) time\\b',
    ],
    answerTr:
      "Önce hedefi anladığını göster, sonra gerçekçi bir tarih ya da bir seçenek sun. 'Yapamayız' yerine 'Şunu yapabiliriz' demek her ekipte daha iyi karşılanır.",
    phrases: [
      {
        en: "I don't think we can finish it by Friday.",
        tr: 'Cumaya kadar bitirebileceğimizi sanmıyorum.',
      },
      {
        en: 'Could we move the deadline to Tuesday?',
        tr: 'Teslim tarihini salıya alabilir miyiz?',
      },
      {
        en: 'We can ship a smaller version first.',
        tr: 'Önce daha küçük bir sürüm çıkarabiliriz.',
      },
    ],
  },
  {
    id: 'developer-clarify',
    professionId: 'developer',
    patterns: [
      'anlamad[ıi][ğg][ıi]m[ıi]',
      'anlamad[ıi]m\\S*.*(?:nas[ıi]l|[iİ]ngilizce|denir|derim|s[öo]yle)',
      '(?:nas[ıi]l|[iİ]ngilizce)\\S*.*anlamad',
      'a[çc]ar m[ıi]s[ıi]n',
      'a[çc][ıi]klar m[ıi]s[ıi]n|a[çc][ıi]klayabilir mi',
      'tekrar (?:eder|s[öo]yler|anlat[ıi]r) m[ıi]s[ıi]n',
      'toplant[ıi]\\S*.*(?:anlamad|anlayamad|ka[çc][ıi]rd|takip edemed)',
      '\\b(?:could|can) you (?:elaborate|clarify|repeat)\\b',
      '\\belaborate\\b',
      "\\bdidn['’]?t (?:understand|get|catch|follow)\\b",
    ],
    answerTr:
      "Toplantıda anlamadığını söylemek ayıp değil, profesyonellik. 'Could you elaborate on that?' ya da 'Sorry, I didn't quite follow.' demen yeterli. Ben ilk toplantımda anlamadan 'I'm agree' demiştim; doğrusu 'I agree', keşke önce sorsaydım.",
    phrases: [
      { en: 'Sorry, could you elaborate on that?', tr: 'Pardon, bunu biraz açar mısın?' },
      { en: "I didn't quite follow the last part.", tr: 'Son kısmı tam takip edemedim.' },
      { en: 'Could you give me an example?', tr: 'Bir örnek verebilir misin?' },
    ],
  },
  {
    id: 'developer-standup-tips',
    professionId: 'developer',
    patterns: [
      'stand\\s?-?\\s?up',
      '\\bdaily (?:scrum|meeting|sync)',
      'g[üu]nl[üu]k (?:toplant|scrum|durum)',
      'sabah toplant',
      'd[üu]n ne yapt[ıi][ğg][ıi]m',
    ],
    answerTr:
      "Standup üç soruya cevap verir: dün ne yaptın, bugün ne yapacaksın, bir engelin var mı? Her birine bir iki cümle yeter, ayrıntıyı toplantı sonrasına bırak. Pratik için 'Standup'ta durumunu anlat' senaryosunu deneyebilirsin.",
    phrases: [
      { en: 'Yesterday I worked on the login page.', tr: 'Dün giriş sayfası üzerinde çalıştım.' },
      { en: "Today I'm going to write tests.", tr: 'Bugün test yazacağım.' },
      { en: 'No blockers for me.', tr: 'Benim bir engelim yok.' },
    ],
  },
];
