import type { Scenario } from '../types';

/** Bilgisayarcı, unit 1 scenario: help Mia from Accounting whose printer has stopped. */
export const scenarios: Scenario[] = [
  {
    id: 'it-printer',
    professionId: 'it',
    titleTr: 'Yazıcısı çalışmayan kullanıcıya yardım et',
    descTr:
      'Muhasebeden Mia arıyor, yazıcısı çalışmıyor; sorunu anla, adım adım çöz ve çağrıyı düzgün kapat.',
    roleTr: 'Bruno, yazıcısı çalışmayan muhasebeci Mia rolünde',
    outfit: 'none',
    opening: {
      en: "Hi, is this IT support? This is Mia from Accounting. Sorry, I'm a bit stressed. My printer has stopped working again.",
      tr: 'Merhaba, IT destek mi? Ben muhasebeden Mia. Kusura bakmayın, biraz gerginim. Yazıcım yine çalışmayı bıraktı.',
    },
    goals: [
      {
        id: 'ask-problem',
        labelTr: 'Selamla ve sorunun ne olduğunu sor',
        patterns: [
          'how (can|may|could|do) i help',
          'how (can|may|could) i assist',
          'what can i do for you',
          'thank(s| you) for (calling|your call)',
          "what(['’]s|s| is| seems to be)( the| your)? (problem|issue|matter|trouble)",
          "what(['’]s|s| is) (wrong|going on|happening)",
          'what happen(s|ed)?',
          '(describe|explain)\\b.{0,20}\\b(problem|issue|situation|happen)',
          'tell me (more|about|what)',
          '(problem|issue|trouble) with (the|your) printer',
          'what does (it|the printer) do',
        ],
        reply: {
          en: 'When I click Print, nothing happens. And I need these invoices for a meeting at three.',
          tr: "Yazdır'a tıklıyorum, hiçbir şey olmuyor. Bu faturalar da saat üçteki toplantı için lazım.",
        },
        hint: "Hi Mia, I'm sorry to hear that. Could you describe the problem?",
      },
      {
        id: 'ask-error',
        labelTr: 'Hata mesajını ya da yazıcının ışıklarını sor',
        patterns: [
          'error',
          'message',
          '\\blights?\\b',
          'blink|flash',
          '\\b(screen|display|panel)\\b',
          'what does it (say|show)',
          'warning|alert',
          '\\bbeep',
          '\\bleds?\\b',
          '\\bcode\\b',
        ],
        reply: {
          en: 'The screen says "Paper jam", but I can\'t see any paper. There\'s also a blinking orange light.',
          tr: 'Ekranda "Kâğıt sıkışması" yazıyor ama ortada kâğıt göremiyorum. Bir de turuncu bir ışık yanıp sönüyor.',
        },
        hint: 'Do you see an error message or a blinking light?',
      },
      {
        id: 'give-step',
        labelTr: 'Bir sorun giderme adımı ver',
        patterns: [
          'restart|reboot|re-start',
          '\\b(turn|switch|power)\\b.{0,25}\\b(off|on)\\b',
          'off and (back )?on|on and off',
          'unplug|plug (it |the \\w+ )?(back )?in',
          '\\b(cable|cord|connection|connected)\\b',
          '\\b(tray|cover|door|drawer|lid)\\b',
          '\\b(remove|take out|pull out|clear)\\b',
          '\\b(please|can you|could you|would you|you can|try to)\\b.{0,20}\\bcheck\\b',
          '^\\s*check\\b',
          '\\b(paper|toner|ink|cartridge)\\b',
          '\\b(remote(ly)?|drivers?|test page|default printer)\\b',
          '(try|print) (it )?again',
        ],
        reply: {
          en: 'OK, one moment... Done. Oh, the light is green now, and my invoices are printing.',
          tr: 'Peki, bir saniye... Oldu. Aa, ışık yeşile döndü, faturalarım çıkıyor.',
        },
        hint: 'Please open the front cover and remove any stuck paper.',
      },
      {
        id: 'close-call',
        labelTr: 'Çağrıyı kapat: talep numarası, başka istek, takip',
        patterns: [
          'anything else',
          'something else',
          'any other (question|problem|issue)',
          '\\bticket (number|no|id|is)\\b',
          '\\b(open|opened|create|created|log|logged|raise|raised|close|closed)\\b.{0,15}\\bticket\\b',
          '\\b(number|reference) is\\b',
          'let (me|us) know',
          '\\bcall (you |us |me )?(back|again|later|tomorrow)\\b',
          '(contact|reach) (us|me)',
          '\\bcheck (back|in) with\\b',
          'have a (nice|good|great|lovely) (day|afternoon|meeting)',
          'good luck',
          'take care',
          '(glad|happy) (i |we )?(could |can |was able to )?(help|to help)',
          'follow[ -]?up',
          'good ?bye|\\bbye\\b',
          "you(['’]re| are) welcome",
        ],
        reply: {
          en: "Great, thanks. That's all for now. You really saved my meeting.",
          tr: 'Harika, teşekkürler. Şimdilik bu kadar. Toplantımı resmen kurtardınız.',
        },
        hint: 'Your ticket number is 4521. Is there anything else I can help you with?',
      },
    ],
    closing: {
      en: 'Thanks again. If it jams again, I know who to call. Bye!',
      tr: 'Tekrar teşekkürler. Bir daha sıkışırsa kimi arayacağımı biliyorum. Hoşça kalın!',
    },
    fallbacks: [
      {
        en: "Sorry, I didn't catch that. Could you say it again, please?",
        tr: 'Pardon, anlayamadım. Tekrar söyler misiniz lütfen?',
      },
      {
        en: "I'm afraid I'm not very technical. Could you explain that more simply?",
        tr: 'Korkarım teknik konulardan pek anlamam. Biraz daha basit anlatabilir misiniz?',
      },
      {
        en: "Sorry, it's a bit noisy in the office. What did you say?",
        tr: 'Pardon, ofis biraz gürültülü. Ne dediniz?',
      },
    ],
  },
];
