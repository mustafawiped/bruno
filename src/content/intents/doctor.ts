import type { ChatIntent } from '../types';

/**
 * Doctor free-chat intents. Patterns tolerate missing Turkish characters (agri, recete)
 * and a capital İ at sentence start. Answers stay on language, never medical advice.
 */
export const intents: ChatIntent[] = [
  {
    id: 'doctor-ask-pain',
    professionId: 'doctor',
    patterns: [
      'nere\\S*\\s+(a[gğ]r[ıi]|ac[ıi])',
      'a[gğ]r[ıi]\\S*\\s+nere',
      'a[gğ]r[ıi]\\S*\\s.*\\bsor',
      'a[gğ]r[ıi]\\S*\\s+[şs]iddet',
      'a[gğ]r[ıi]\\s+(skala|[öo]l[çc]e|puan)',
      'where does it hurt',
      '\\bask\\b.*\\bpain',
      'pain scale',
    ],
    answerTr:
      'Yeri sormak için "Where does it hurt?" ya da "Can you point to where it hurts?" de. Şiddet için en doğal kalıp: "On a scale of one to ten, how bad is the pain?" Soruyu "Can you tell me…" ile açarsan daha da yumuşak duyulur.',
    phrases: [
      { en: 'Where does it hurt?', tr: 'Neresi ağrıyor?' },
      { en: 'Can you point to where it hurts?', tr: 'Nerenizin ağrıdığını gösterebilir misiniz?' },
      {
        en: 'On a scale of one to ten, how bad is the pain?',
        tr: 'Birden ona kadar puan verseniz, ağrınız ne kadar şiddetli?',
      },
    ],
  },
  {
    id: 'doctor-prescription',
    professionId: 'doctor',
    patterns: [
      're[çc]ete',
      '[iİ]\\u0307?la[çc]\\S*\\s.*(anlat|a[çc][ıi]kla|tarif)',
      'doz\\S*\\s.*(anlat|a[çc][ıi]kla|s[öo]yle)',
      'g[üu]nde\\s+(bir|iki|[üu][çc]|\\d+)\\s+(kez|kere|defa)',
      '(a[çc]|tok)\\s+karn[ıi]na',
      'prescription',
      '(explain|describe)\\b.*\\b(medication|medicine|dose|dosage|pills|tablets)',
    ],
    answerTr:
      'Kısa cümleler ve günlük fiiller kullan: "Take one tablet twice a day after meals." "Administer" gibi terimler yerine "take" de ve sayıları açıkça söyle. Sonunda hastadan nasıl kullanacağını anlatmasını iste: "Can you tell me how you\'ll take it?"',
    phrases: [
      { en: 'Take one tablet twice a day after meals.', tr: 'Günde iki kez, yemekten sonra bir tablet alın.' },
      { en: 'Take it on an empty stomach.', tr: 'Aç karnına alın.' },
      { en: "Can you tell me how you'll take it?", tr: 'Nasıl kullanacağınızı bana anlatır mısınız?' },
    ],
  },
  {
    id: 'doctor-test-results',
    professionId: 'doctor',
    patterns: [
      'tahlil',
      'sonu[çc]\\S*\\s+([çc][ıi]kt[ıi]|geldi|haz[ıi]r)',
      '(blood|lab) tests?',
      '(kan|[iİ]\\u0307?drar)\\s+(testi|tahlili|sonu[çc])',
      'results? (are|is|have) (back|ready|in|come)',
      'lab results?',
    ],
    answerTr:
      'En doğal hali: "Your test results are back." "Your results are came" çok yaygın bir hata; istersen "have come in" de diyebilirsin. Ardından "Let\'s go through them together." diyerek konuşmayı açarsın.',
    phrases: [
      { en: 'Your test results are back.', tr: 'Tahlil sonuçlarınız çıktı.' },
      { en: 'Your blood test results have come in.', tr: 'Kan tahlili sonuçlarınız geldi.' },
      { en: "Let's go through them together.", tr: 'Gelin, birlikte üzerinden geçelim.' },
    ],
  },
  {
    id: 'doctor-anxious-patient',
    professionId: 'doctor',
    patterns: [
      '(endi[şs]eli|kayg[ıi]l[ıi]|korkmu[şs]|korkan|tedirgin|gergin|panik)\\S*\\s+(bir\\s+)?hasta',
      'hasta\\S*\\s.*(sakinle[şs]tir|rahatlat|teselli|g[üu]ven ver)',
      '(anxious|worried|nervous|scared|frightened|upset)\\s+patient',
      '\\bcalm\\b.*\\bpatient',
      'reassur',
    ],
    answerTr:
      'Önce duyguyu kabul et: "I can see this is worrying for you." Sonra ne olacağını kısa ve sade cümlelerle anlat, sorularına alan aç. Bu arada "sympathetic" sempatik değil, "anlayışlı" demek; iyi bir doktor tam da öyledir.',
    phrases: [
      { en: 'I can see this is worrying for you.', tr: 'Bunun sizi endişelendirdiğini görüyorum.' },
      { en: "Take your time, there's no rush.", tr: 'Acele etmeyin, zamanımız var.' },
      { en: 'Do you have any questions for me?', tr: 'Bana sormak istediğiniz bir şey var mı?' },
    ],
  },
  {
    id: 'doctor-follow-up',
    professionId: 'doctor',
    patterns: [
      'kontrole',
      'kontrol\\s+(randevu|muayene)',
      'kontrol\\s+(nas[ıi]l|ned[ıi]r|ne\\b)',
      'follow[- ]?up',
      'check[- ]?up',
      'come to control',
    ],
    answerTr:
      '"Come to control" deme; İngilizcede "control" kontrol altında tutmak demek, muayene değil. Kontrol muayenesi için "follow-up appointment" kullan: "Please come back for a follow-up in two weeks." Genel yıllık muayene ise "check-up" olur.',
    phrases: [
      {
        en: 'Please come back for a follow-up in two weeks.',
        tr: 'Lütfen iki hafta sonra kontrole gelin.',
      },
      { en: "Let's book a follow-up appointment.", tr: 'Bir kontrol randevusu ayarlayalım.' },
      { en: 'You are due for your yearly check-up.', tr: 'Yıllık genel muayenenizin zamanı geldi.' },
    ],
  },
];
