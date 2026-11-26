import type { ChatIntent } from '../types';

/**
 * General free-chat intents (no profession). Patterns are case-insensitive RegExp sources.
 * Turkish letters are not word characters in JS RegExp, so `\b` is never placed next to them,
 * and ASCII spellings (tesekkurler, anlamadim) are accepted too.
 */
export const intents: ChatIntent[] = [
  {
    id: 'general-greeting',
    patterns: [
      String.raw`^\s*(merhaba(lar)?|selam(lar)?|slm|hello|hi|hey|g[uü]nayd[ıi]n|iyi g[uü]nler|iyi ak[sş]amlar|good (morning|afternoon|evening))([\s,.!]+[a-zçğıöşüâîûİ']+){0,2}[\s,.!?]*$`,
    ],
    answerTr:
      'Merhaba, ben Bruno. Bugün hangi iş İngilizcesini konuşalım: toplantı, e-posta, yoksa mesleğine özel bir kalıp mı?',
    phrases: [
      { en: 'Hi, how are you doing?', tr: 'Merhaba, nasılsın?' },
      { en: "Good morning, everyone, let's get started.", tr: 'Herkese günaydın, başlayalım.' },
    ],
  },
  {
    id: 'general-thanks',
    patterns: [
      'te[sş]ekk[uü]r',
      'sa[gğ] ?ol',
      'eyvallah',
      String.raw`\b(thanks|thank you|thx|cheers)\b`,
    ],
    answerTr:
      "Rica ederim, bal gibi bir soruydu. İngilizcede teşekküre 'You're welcome' ya da daha rahat bir 'No problem' ile karşılık verilir.",
    phrases: [
      { en: "You're welcome, any time.", tr: 'Rica ederim, ne zaman istersen.' },
      { en: 'No problem, happy to help.', tr: 'Sorun değil, yardımcı olabildiysem ne mutlu.' },
      { en: 'Thanks a lot for your help.', tr: 'Yardımın için çok teşekkürler.' },
    ],
  },
  {
    id: 'general-who-is-bruno',
    patterns: [
      'sen kimsin',
      String.raw`^\s*kimsin`,
      'bruno kim',
      'bruno nedir',
      String.raw`^\s*kendini tan[ıi]t`,
      'kendinden bahset',
      '[iİ]nsan m[ıi]s[ıi]n',
      'yapay zek[aâ] m[ıi]s[ıi]n',
      String.raw`\bwho are you\b`,
      String.raw`\bwho is bruno\b`,
      String.raw`\bare you (a )?(human|real|robot|bot|person)\b`,
    ],
    answerTr:
      "Ben Bruno, dünyayı dolaşmış bir boz ayıyım: 40 farklı meslekte çalıştım ve her işin İngilizcesini sahada, hata yaparak öğrendim. İnsan değilim, ama ilk toplantımda 'I'm agree' dediğimi hâlâ unutamıyorum. Şimdi bildiklerimi sana öğretiyorum.",
    phrases: [
      { en: "I've worked in forty different jobs.", tr: '40 farklı işte çalıştım.' },
      { en: 'I learned English on the job.', tr: 'İngilizceyi iş başında öğrendim.' },
    ],
  },
  {
    id: 'general-introduce-yourself',
    patterns: [
      'kendimi (nas[ıi]l )?tan[ıi]t',
      'kendini (nas[ıi]l|i[sş] yerinde|ekibe) tan[ıi]t',
      'tan[ıi][sş]ma (c[uü]mle|kal[ıi]b)',
      'yeni (i[sş]|ekip)',
      'ilk g[uü]n[uü]m',
      String.raw`\bintroduc(e|ing) (myself|yourself)\b`,
      String.raw`\bself[- ]introduction\b`,
    ],
    answerTr:
      "Adını, rolünü ve neyle uğraştığını tek nefeste söyle; gerisi sohbetle gelir. Sonuna kısa bir 'Nice to meet you' eklersen buz kırılır.",
    phrases: [
      { en: "Hi, I'm Elif, the new project engineer.", tr: 'Merhaba, ben Elif, yeni proje mühendisiyim.' },
      { en: "I'll be working with the sales team.", tr: 'Satış ekibiyle çalışacağım.' },
      { en: 'Nice to meet you all.', tr: 'Hepinizle tanıştığıma memnun oldum.' },
    ],
  },
  {
    id: 'general-repeat-clarify',
    patterns: [
      'anlamad[ıi]m',
      'anlayamad[ıi]m',
      'tekrar (eder|s[oö]yler|anlat[ıi]r) m[ıi]s[ıi]n',
      'tekrar etmesini',
      'bir daha s[oö]yle',
      'yava[sş] konu[sş]',
      String.raw`\b(repeat|say (that|it) again|pardon)\b`,
      String.raw`\bdidn'?t (catch|get|understand)\b`,
    ],
    answerTr:
      "Anlamamak ayıp değil, anlamış gibi yapmak riskli. 'Can you repeat again?' yerine 'Could you say that again?' de. Yavaşlamasını rica etmek de tamamen normal.",
    phrases: [
      { en: 'Sorry, could you say that again?', tr: 'Pardon, tekrar söyler misiniz?' },
      { en: 'Could you speak a bit more slowly?', tr: 'Biraz daha yavaş konuşabilir misiniz?' },
      { en: "Sorry, I didn't catch that.", tr: 'Pardon, onu tam anlayamadım.' },
    ],
  },
  {
    id: 'general-meeting-phrases',
    patterns: [
      'toplant[ıi]',
      'araya (girmek|giri)',
      's[oö]z (almak|alabilir)',
      String.raw`\b(meetings?|elaborate|interrupt)\b`,
    ],
    answerTr:
      "Toplantıda üç kalıp seni kurtarır: açıklama istemek, araya kibarca girmek ve özetlemek. 'Could you elaborate?' en sevdiğim, çünkü düşünmem için bana zaman kazandırır.",
    phrases: [
      { en: 'Could you elaborate on that?', tr: 'Bunu biraz açar mısınız?' },
      { en: 'Sorry to interrupt, but can I add something?', tr: 'Böldüğüm için kusura bakmayın, bir şey ekleyebilir miyim?' },
      { en: 'So, to sum up, we agree on the plan.', tr: 'Özetlersek, plan konusunda anlaştık.' },
    ],
  },
  {
    id: 'general-email-open-close',
    patterns: [
      '(e-?posta|e-?mail|mail).{0,30}(ba[sş]la|bitir|kapan|kapat|hitap|selamla)',
      '(ba[sş]la|bitir|kapan|kapat|hitap|selamla).{0,30}(e-?posta|e-?mail|mail)',
      String.raw`\b(dear|best regards|kind regards|yours sincerely|yours faithfully)\b`,
      String.raw`\bhow (do i|to|should i|can i) (start|open|begin|end|close|finish|sign off) an? (e-?mail|letter)\b`,
    ],
    answerTr:
      "Tanıdığın birine 'Hi Anna,' yeter; resmî bir ilk temasta 'Dear Ms. Clarke,' kullan. Kapanışta 'Best regards,' hemen her kapıyı açar.",
    phrases: [
      { en: "I hope you're doing well.", tr: 'Umarım iyisinizdir.' },
      { en: 'Please let me know if you have any questions.', tr: 'Sorunuz olursa lütfen bana bildirin.' },
      { en: 'I look forward to hearing from you.', tr: 'Sizden haber bekliyorum.' },
    ],
  },
  {
    id: 'general-deadline-extension',
    patterns: [
      '(s[uü]re|teslim|deadline).{0,30}(uzat|erte)',
      '(uzat|erte).{0,30}(s[uü]re|teslim|deadline)',
      'ek s[uü]re',
      String.raw`\b(deadline extension|extend (the|my|a|this) deadline|more time)\b`,
    ],
    answerTr:
      'Uzatma isterken üç şey söyle: neden, yeni tarih ve şu ana kadar ne yaptığın. Erken sormak, son gün sormaktan her zaman iyidir.',
    phrases: [
      { en: 'Would it be possible to extend the deadline to Friday?', tr: 'Teslim tarihini cumaya uzatmak mümkün olur mu?' },
      { en: 'I need two more days to finish the report.', tr: 'Raporu bitirmek için iki güne daha ihtiyacım var.' },
      { en: "I'll send you an update by Wednesday.", tr: 'Çarşambaya kadar size bir güncelleme göndereceğim.' },
    ],
  },
  {
    id: 'general-apologize-delay',
    patterns: [
      'ge[cç] (cevap|d[oö]n|kald|yan[ıi]t)',
      'gecik(me|ti|tim|tirdim)',
      '[oö]z[uü]r (dile|diler)',
      'kusura bakma',
      String.raw`\b(sorry for the (delay|late reply)|apologi[sz]e|apologies)\b`,
    ],
    answerTr:
      'Kısa bir özür, net bir sebep ve yeni bir zaman: hepsi bu kadar. Uzun uzun özür dilemek yerine çözümü söylemek daha profesyonel durur.',
    phrases: [
      { en: 'Sorry for the late reply.', tr: 'Geç cevap için kusura bakmayın.' },
      { en: 'Apologies for the delay. The report is attached.', tr: 'Gecikme için özür dilerim. Rapor ekte.' },
      { en: 'Thank you for your patience.', tr: 'Sabrınız için teşekkür ederim.' },
    ],
  },
  {
    id: 'general-abbreviations',
    patterns: [
      String.raw`\b(asap|eod|fyi|eta|ooo|tbd)\b`,
      'k[ıi]saltma',
      String.raw`\babbreviations?\b`,
    ],
    answerTr:
      "ASAP 'as soon as possible', yani en kısa sürede; EOD 'end of day', yani gün sonu; FYI 'for your information', yani bilgin olsun. Yöneticine ASAP yazarken dikkat et, biraz aceleci duyulabilir.",
    phrases: [
      { en: 'Could you send it by EOD?', tr: 'Gün sonuna kadar gönderebilir misin?' },
      { en: 'FYI, the client meeting moved to 3 pm.', tr: "Bilgin olsun, müşteri toplantısı saat 15.00'e alındı." },
      { en: 'Could you reply ASAP, please?', tr: 'En kısa sürede cevap verebilir misin, lütfen?' },
    ],
  },
  {
    id: 'general-small-talk',
    patterns: [
      'small ?talk',
      'havadan sudan',
      'nas[ıi]ls[ıi]n',
      'ne haber',
      'hafta ?sonu',
      'hava (durumu|nas[ıi]l|g[uü]zel|so[gğ]uk|s[ıi]cak)',
      String.raw`\b(how are you|how'?s it going|how are things|weekend|weather)\b`,
    ],
    answerTr:
      'Demli çayımı içtim, gayet iyiyim. İş yerinde sohbet genelde hafta sonundan, havadan ya da kahveden açılır; kısa cevap ver, sonra sen de bir soru sor.',
    phrases: [
      { en: 'How was your weekend?', tr: 'Hafta sonun nasıldı?' },
      { en: 'Not bad, thanks, how about you?', tr: 'Fena değil, teşekkürler, ya sen?' },
      { en: "It's been a busy week, hasn't it?", tr: 'Yoğun bir hafta oldu, değil mi?' },
    ],
  },
  {
    id: 'general-how-do-i-say',
    patterns: [
      '[iİ]ngilizce(si|de)? (ne|nas[ıi]l|nedir)',
      'nas[ıi]l (denir|derim|s[oö]ylenir|s[oö]ylerim)',
      String.raw`\bhow (do|can|would) (you|i) say\b`,
      String.raw`\bwhat'?s the english (word )?for\b`,
    ],
    answerTr:
      'Şimdilik her kelimeyi çeviremiyorum, buna dürüst olayım. Ama kelime yerine kalıp öğrenmek daha hızlı: ünitedeki Rehber, o işin en sık kullanılan cümlelerini topluyor.',
    phrases: [
      { en: 'How do you say this in English?', tr: 'Bunu İngilizcede nasıl söylersiniz?' },
      { en: "What's the English word for 'fatura'?", tr: "'Fatura' kelimesinin İngilizcesi ne?" },
      { en: 'Is there a better way to say it?', tr: 'Bunu söylemenin daha iyi bir yolu var mı?' },
    ],
  },
  {
    id: 'general-common-mistakes',
    patterns: [
      String.raw`\bi(?:'|’)?m agree\b`,
      String.raw`\bi am agree\b`,
      's[ıi]k .{0,20}hata',
      'tipik .{0,20}hata',
      'en [cç]ok yap[ıi]lan',
      String.raw`\bcommon mistakes?\b`,
    ],
    answerTr:
      "En meşhuru 'I'm agree': doğrusu sadece 'I agree', çünkü agree zaten fiil. Ben ilk toplantımda söyledim, hâlâ gülerek anlatıyorum. Sonra 'informations' ve 'make a photo' gelir.",
    phrases: [
      { en: 'I agree with you.', tr: 'Sana katılıyorum.' },
      { en: 'Thanks for the information.', tr: 'Bilgi için teşekkürler.' },
      { en: 'Can you take a photo of it?', tr: 'Onun bir fotoğrafını çekebilir misin?' },
    ],
  },
  {
    id: 'general-polite-requests',
    patterns: [
      'kibar',
      'nazik[cç]e',
      'nas[ıi]l rica',
      String.raw`\bpolite(ly)?\b`,
    ],
    answerTr:
      "İngilizcede kibarlık çoğu zaman 'could' ve 'would' ile gelir. 'Give me the file' emir gibi duyulur; 'Could you send me the file?' ise iş birliği gibi.",
    phrases: [
      { en: 'Could you send me the file, please?', tr: 'Dosyayı bana gönderebilir misin, lütfen?' },
      { en: 'Would you mind checking this?', tr: 'Buna bir bakar mısın?' },
      { en: 'I was wondering if you could help me.', tr: 'Bana yardım edebilir misin diye merak ediyordum.' },
    ],
  },
  {
    id: 'general-phone-call',
    patterns: [
      'telefon',
      String.raw`\b(phone call|on the phone|phone)\b`,
    ],
    answerTr:
      'Telefonda önce adını ve şirketini söyle, sonra neden aradığını tek cümleyle anlat. Karşı tarafı göremediğin için yavaş konuşmak iki kat önemli.',
    phrases: [
      { en: 'Hi, this is Elif from Atlas Logistics.', tr: "Merhaba, ben Atlas Lojistik'ten Elif." },
      { en: "I'm calling about your order.", tr: 'Siparişiniz hakkında arıyorum.' },
      { en: 'Could I speak to Mr. Brown, please?', tr: 'Bay Brown ile görüşebilir miyim, lütfen?' },
    ],
  },
  {
    id: 'general-pronunciation',
    patterns: [
      'telaffuz',
      'nas[ıi]l okunur',
      'th sesi',
      'aksan',
      String.raw`\b(pronunciation|pronounce|accent)\b`,
    ],
    answerTr:
      "Türkçede olmayan iki ses seni en çok zorlar: 'th' ve 'w'. 'Think' derken dilin dişlerinin arasına değsin; 'work' derken dudakların yuvarlansın, 'vörk' değil.",
    phrases: [
      { en: "I think we're ready.", tr: 'Sanırım hazırız.' },
      { en: 'We work with three clients.', tr: 'Üç müşteriyle çalışıyoruz.' },
    ],
  },
  {
    id: 'general-job-interview',
    patterns: [
      'm[uü]lakat',
      'i[sş] g[oö]r[uü][sş]mesi',
      String.raw`\b(job interview|interview|tell me about yourself)\b`,
    ],
    answerTr:
      "Mülakatın en sık sorusu 'Tell me about yourself' olur; iki dakikalık bir cevabı önceden hazırla. Hâlâ süren işini anlatırken 'I have been working…' kalıbını kullan.",
    phrases: [
      { en: 'I have five years of experience in sales.', tr: 'Satışta beş yıllık deneyimim var.' },
      { en: 'I have been working at Atlas since 2021.', tr: "2021'den beri Atlas'ta çalışıyorum." },
      { en: 'What does a typical day look like in this role?', tr: 'Bu pozisyonda sıradan bir gün nasıl geçiyor?' },
    ],
  },
];
