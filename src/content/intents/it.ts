import type { ChatIntent } from '../types';

/**
 * Bilgisayarcı questions for Bruno's free chat. Turkish patterns accept both
 * Turkish letters and their ASCII stand-ins (ı/i, ş/s, ç/c, ğ/g, ö/o, ü/u).
 */
export const intents: ChatIntent[] = [
  {
    id: 'it-angry-caller',
    professionId: 'it',
    patterns: [
      '(sinirli|k[ıi]zg[ıi]n|[öo]fkeli|gergin|asabi|ba[ğg][ıi]ran)\\s+(bir\\s+)?(kullan[ıi]c[ıi]|arayan|m[üu][şs]teri)',
      '(kullan[ıi]c[ıi]|arayan|m[üu][şs]teri).*(sinirli|k[ıi]zg[ıi]n|[öo]fkeli|sinirlen|ba[ğg][ıi]r)',
      'sakinle[şs]tir',
      '(angry|upset|frustrated) (caller|user|customer)',
      'calm (down )?(an? )?(angry|upset|frustrated)',
    ],
    answerTr:
      "Önce duyguyu kabul et, sonra çözüme geç: 'I understand how frustrating this is.' Ardından ne yapacağını net söyle. Asla 'Calm down' deme; yangına benzinle gitmek gibidir.",
    phrases: [
      {
        en: 'I understand how frustrating this is.',
        tr: 'Bunun ne kadar can sıkıcı olduğunu anlıyorum.',
      },
      {
        en: "I'm sorry about the trouble. Let's fix it together.",
        tr: 'Yaşadığınız sorun için üzgünüm. Birlikte çözelim.',
      },
      {
        en: "I'll stay on the line until it works.",
        tr: 'Çalışana kadar hattan ayrılmayacağım.',
      },
    ],
  },
  {
    id: 'it-restart-politely',
    professionId: 'it',
    patterns: [
      'yeniden ba[şs]lat',
      'kapat[ıi]p (tekrar |yeniden )?a[çc]',
      '\\brestart',
      '\\breboot',
      'turn (it )?off and (back )?on',
    ],
    answerTr:
      "Emir yerine rica kullan: 'Could you restart your computer, please?' Kısa bir gerekçe eklersen 'Zaten denedim' itirazı azalır. Açmak için 'open' değil, 'turn on' de.",
    phrases: [
      {
        en: 'Could you restart your computer, please?',
        tr: 'Bilgisayarınızı yeniden başlatabilir misiniz lütfen?',
      },
      {
        en: 'A restart often fixes this kind of problem.',
        tr: 'Yeniden başlatmak bu tür sorunları çoğu zaman çözer.',
      },
      {
        en: 'Please turn it off, wait ten seconds and turn it back on.',
        tr: 'Lütfen kapatın, on saniye bekleyin ve tekrar açın.',
      },
    ],
  },
  {
    id: 'it-system-down',
    professionId: 'it',
    patterns: [
      '[çc][öo]kt[üu]',
      '[çc][öo]k(me|[üu]yor)',
      'sistem (gitti|kapand[ıi]|durdu|[çc]al[ıi][şs]m[ıi]yor)',
      'sunucu (gitti|kapand[ıi]|yan[ıi]t vermiyor|cevap vermiyor)',
      'kesinti',
      '(system|server|network) (is )?down',
      '\\bcrash',
      '\\boutage',
    ],
    answerTr:
      "En doğal hali: 'The system is down.' Tek bir program kapandıysa 'The app crashed' dersin, genel kesinti için 'outage' kullanılır. 'The system collapsed' deme; o daha çok binalar için.",
    phrases: [
      { en: 'The system is down.', tr: 'Sistem çöktü.' },
      { en: 'The app crashed when I opened the file.', tr: 'Dosyayı açınca uygulama çöktü.' },
      {
        en: "We have an outage, and we're working on it.",
        tr: 'Bir kesinti yaşıyoruz ve üzerinde çalışıyoruz.',
      },
    ],
  },
  {
    id: 'it-escalate',
    professionId: 'it',
    patterns: [
      'eskale',
      'escalat',
      '[üu]st (seviye|ekip|birim|kademe|level)',
      '(tale[pb]|ticket|kay[ıi]t|kayd)\\S*\\s.*(aktar|ilet|devret|y[öo]nlendir)',
      '(a[ğg]|network|uzman|ba[şs]ka bir) ekib(e|ine)',
    ],
    answerTr:
      "Kalıp şu: 'I'll escalate this to the network team.' Fiil 'escalate', edat 'to'. Kullanıcıya kimin ve ne zaman döneceğini de söyle; belirsizlik sinir bozar.",
    phrases: [
      { en: "I'll escalate this to the network team.", tr: 'Bunu ağ ekibine aktaracağım.' },
      {
        en: "They'll contact you within two hours.",
        tr: 'İki saat içinde sizinle iletişime geçecekler.',
      },
      {
        en: "I've added all the details to your ticket.",
        tr: 'Tüm ayrıntıları talebinize ekledim.',
      },
    ],
  },
  {
    id: 'it-screenshot',
    professionId: 'it',
    patterns: [
      'ekran g[öo]r[üu]nt[üu]s',
      'screen ?shot',
      'ekran (resm|foto[ğg]raf)',
      'ekran[ıi]n (resmini|foto[ğg]raf[ıi]n[ıi])',
      '\\bss\\b',
    ],
    answerTr:
      "En doğal hali: 'Could you send me a screenshot of the error?' Fiil 'take': 'take a screenshot' de, 'make a screenshot' deme. Windows'ta kısayolu da söyle: Windows + Shift + S.",
    phrases: [
      {
        en: 'Could you send me a screenshot of the error?',
        tr: 'Hatanın ekran görüntüsünü gönderebilir misiniz?',
      },
      {
        en: 'Press Windows, Shift and S to take a screenshot.',
        tr: 'Ekran görüntüsü almak için Windows, Shift ve S tuşlarına basın.',
      },
      { en: 'Please attach it to your ticket.', tr: 'Lütfen talebinize ekleyin.' },
    ],
  },
];
