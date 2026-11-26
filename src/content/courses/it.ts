import type { Course } from '../types';

/** Bilgisayarcı (IT support). Unit 1 "Help desk çağrısı": spec §12. */
export const course: Course = {
  professionId: 'it',
  units: [
    {
      id: 'it-u1',
      index: 1,
      titleEn: 'Help desk call',
      titleTr: 'Help desk çağrısı',
      scenarioId: 'it-printer',
      guide: [
        {
          en: 'Thank you for calling IT support.',
          tr: 'IT destek hattını aradığınız için teşekkürler.',
          noteTr: "Her çağrıyı bu cümleyle aç, ardından adını ekle: 'This is Deniz speaking.'",
        },
        {
          en: 'How can I help you?',
          tr: 'Size nasıl yardımcı olabilirim?',
          noteTr: "'How can I help to you?' deme. 'Help' kendinden sonra 'to' istemez.",
        },
        {
          en: 'What error message do you see?',
          tr: 'Hangi hata mesajını görüyorsunuz?',
          noteTr: "'Bir hata çıktı' teşhis için yetmez. Mesajı kelimesi kelimesine okumasını iste.",
        },
        {
          en: 'Please restart your computer.',
          tr: 'Lütfen bilgisayarınızı yeniden başlatın.',
          noteTr: "Kapatıp açmak: IT'nin evrensel dili. Açmak için 'open' değil, 'turn on' de.",
        },
        {
          en: 'Unplug the cable and plug it back in.',
          tr: 'Kabloyu çıkarın ve tekrar takın.',
          noteTr: "Sıra önemli: 'plug it back in'. 'Plug back in it' denmez.",
        },
        {
          en: 'Let me connect to your computer remotely.',
          tr: 'Bilgisayarınıza uzaktan bağlanayım.',
          noteTr: 'Ne yapacağını önceden söyle. Faresi kendi kendine gezen kullanıcı panikler.',
        },
        {
          en: "I've opened a ticket for you.",
          tr: 'Sizin için bir destek talebi açtım.',
          noteTr: "Ticket, destek talebi demek. Numarasını da ver: 'Your ticket number is 4521.'",
        },
        {
          en: 'Is there anything else I can help you with?',
          tr: 'Size yardımcı olabileceğim başka bir şey var mı?',
          noteTr:
            "Soru 'Is there' ile başladığı için içeride 'I can' gelir, 'can I' değil. Sondaki 'with' düşmez.",
        },
      ],
      lessons: [
        {
          id: 'it-u1-l1',
          titleTr: 'Sorunu anlamak',
          xp: 15,
          exercises: [
            {
              id: 'it-u1-l1-e1',
              type: 'intro',
              phrase: {
                en: 'Thank you for calling IT support.',
                tr: 'IT destek hattını aradığınız için teşekkürler.',
              },
              example: {
                en: 'Thank you for calling IT support. How can I help you?',
                tr: 'IT destek hattını aradığınız için teşekkürler. Size nasıl yardımcı olabilirim?',
              },
              noteTr: "'How can I help to you?' deme. 'Help' kendinden sonra 'to' istemez.",
            },
            {
              id: 'it-u1-l1-e2',
              type: 'intro',
              phrase: {
                en: 'Could you describe the problem?',
                tr: 'Sorunu tarif edebilir misiniz?',
              },
              example: {
                en: 'Could you describe the problem? When did it start?',
                tr: 'Sorunu tarif edebilir misiniz? Ne zaman başladı?',
              },
              noteTr: "'Could you…' kibar bir rica kalıbı. Arayan zaten gergin; kibarlık bedava.",
            },
            {
              id: 'it-u1-l1-e3',
              type: 'choice',
              promptTr: 'Destek hattında telefon çalıyor. Açınca ilk ne dersin?',
              options: [
                'IT support. What is your problem?',
                'Thank you for calling IT support. How can I help you?',
                'Thank you for calling IT support. How can I help to you?',
                'Hello, I am listening you.',
              ],
              answer: 1,
              explainTr:
                "'What is your problem?' kulağa 'Derdin ne?' gibi gelir. 'Help' doğrudan 'you' alır, 'listen' ise 'to' ister.",
            },
            {
              id: 'it-u1-l1-e4',
              type: 'build',
              promptTr: 'Hangi hata mesajını görüyorsunuz?',
              answers: ['What error message do you see?'],
              distractors: ['mistake', 'does', 'seeing'],
              explainTr:
                "Bilgisayarın hatası 'error', insanın hatası genelde 'mistake'. Mesajı kelimesi kelimesine okumasını iste.",
            },
            {
              id: 'it-u1-l1-e5',
              type: 'listen',
              answers: ['When did the problem start?'],
              distractors: ['started', 'was', 'are'],
              tr: 'Sorun ne zaman başladı?',
            },
            {
              id: 'it-u1-l1-e6',
              type: 'match',
              pairs: [
                { en: 'error message', tr: 'hata mesajı' },
                { en: 'screenshot', tr: 'ekran görüntüsü' },
                { en: 'freeze', tr: 'donmak' },
                { en: 'crash', tr: 'çökmek' },
                { en: 'log in', tr: 'giriş yapmak' },
              ],
            },
            {
              id: 'it-u1-l1-e7',
              type: 'respond',
              situationTr:
                'Tom canlı destekten yazıyor ama ayrıntı vermiyor. Ondan sorunu tarif etmesini kibarca iste ve ne zaman başladığını sor.',
              context: {
                kind: 'chat',
                title: 'Canlı destek',
                meta: 'Kullanıcı: Tom, satış ekibi',
                lines: [
                  "Tom: Hi, my computer isn't working.",
                  "Tom: I can't do anything. Please help.",
                ],
              },
              keywordGroups: [
                ['could you', 'can you', 'would you', 'please'],
                ['describe', 'tell me', 'explain', 'what happen', 'happening'],
                ['when'],
              ],
              sampleAnswers: [
                'Could you describe the problem? When did it start?',
                'Can you tell me what happened? When did it start?',
                'Please explain the problem. When did you first notice it?',
              ],
              explainTr:
                "Önce kibar bir rica, sonra net bir soru. 'When did it start?' çoğu zaman arızanın yarısını çözer.",
            },
            {
              id: 'it-u1-l1-e8',
              type: 'speak',
              phrase: {
                en: 'Thank you for calling IT support.',
                tr: 'IT destek hattını aradığınız için teşekkürler.',
              },
            },
          ],
        },
        {
          id: 'it-u1-l2',
          titleTr: 'Adım adım yönlendirmek',
          xp: 15,
          exercises: [
            {
              id: 'it-u1-l2-e1',
              type: 'intro',
              phrase: {
                en: 'Please restart your computer.',
                tr: 'Lütfen bilgisayarınızı yeniden başlatın.',
              },
              example: {
                en: 'Click the Start button, then click Restart.',
                tr: "Başlat düğmesine, ardından Yeniden başlat'a tıklayın.",
              },
              noteTr: "Kapatıp açmak: IT'nin evrensel dili. Açmak için 'open' değil, 'turn on' de.",
            },
            {
              id: 'it-u1-l2-e2',
              type: 'intro',
              phrase: {
                en: 'Unplug the cable and plug it back in.',
                tr: 'Kabloyu çıkarın ve tekrar takın.',
              },
              example: {
                en: 'Plug it back in. Can you see a green light?',
                tr: 'Tekrar takın. Yeşil bir ışık görüyor musunuz?',
              },
              noteTr: "Sıra önemli: 'plug it back in'. 'Plug back in it' denmez.",
            },
            {
              id: 'it-u1-l2-e3',
              type: 'choice',
              promptTr: 'Kullanıcının bilgisayarı kapalı. Açmasını nasıl istersin?',
              options: [
                'Please open your computer.',
                'Please turn on your computer.',
                'Please run your computer.',
                'Please turn off your computer.',
              ],
              answer: 1,
              explainTr:
                "Cihazı açmak 'turn on', kapatmak 'turn off'. 'Open your computer' dersen kullanıcı kasayı sökmeye kalkabilir.",
            },
            {
              id: 'it-u1-l2-e4',
              type: 'build',
              promptTr: "Başlat düğmesine tıklayın ve Ayarlar'ı açın.",
              answers: ['Click the Start button and open Settings.'],
              distractors: ['to', 'turn', 'opening'],
              explainTr:
                "'Click' doğrudan nesne alır; 'click to' denmez. Program ve pencere için 'open' doğru, cihaz için 'turn on'.",
            },
            {
              id: 'it-u1-l2-e5',
              type: 'fill',
              promptTr: 'Kullanıcıya yazdığın adımı tamamla.',
              context: {
                kind: 'chat',
                title: 'Canlı destek',
                meta: 'Kullanıcı: Sara, insan kaynakları',
                lines: [
                  "Sara: The internet isn't working on my laptop.",
                  "You: Let's check the cable first.",
                  'You: Unplug the network cable and plug it back ___.',
                  'Sara: OK, done. I can see a green light now.',
                ],
              },
              options: ['on', 'in', 'to', 'at'],
              answer: 1,
              explainTr:
                "Takmak 'plug in', çıkarmak 'unplug'. Tekrar takmak için 'plug it back in' de.",
            },
            {
              id: 'it-u1-l2-e6',
              type: 'listen',
              answers: ['Can you see a green light?'],
              distractors: ['look', 'watch', 'lamp'],
              tr: 'Yeşil bir ışık görüyor musunuz?',
            },
            {
              id: 'it-u1-l2-e7',
              type: 'choice',
              promptTr:
                'Telefonda sorunu çözemedin. Kullanıcıya bilgisayarına uzaktan bağlanacağını söyle.',
              options: [
                'I will enter your computer.',
                'Let me connect to your computer from far.',
                'Let me connect to your computer remotely.',
                'Let me connect to your computer distantly.',
              ],
              answer: 2,
              explainTr:
                "'Uzaktan' burada 'remotely' olur. 'I will enter your computer' ise kulağa hacker itirafı gibi gelir.",
            },
            {
              id: 'it-u1-l2-e8',
              type: 'speak',
              phrase: {
                en: 'Let me connect to your computer remotely.',
                tr: 'Bilgisayarınıza uzaktan bağlanayım.',
              },
            },
          ],
        },
        {
          id: 'it-u1-l3',
          titleTr: 'Talebi kapatmak',
          xp: 20,
          exercises: [
            {
              id: 'it-u1-l3-e1',
              type: 'intro',
              phrase: {
                en: "I've opened a ticket for you.",
                tr: 'Sizin için bir destek talebi açtım.',
              },
              example: {
                en: "I've opened a ticket for you. Your ticket number is 4521.",
                tr: 'Sizin için bir destek talebi açtım. Talep numaranız 4521.',
              },
              noteTr:
                'Ticket açtıysan numarasını mutlaka ver. Kullanıcı geri aradığında herkesin işi kolaylaşır.',
            },
            {
              id: 'it-u1-l3-e2',
              type: 'intro',
              phrase: {
                en: "I'll escalate this to the network team.",
                tr: 'Bunu ağ ekibine aktaracağım.',
              },
              example: {
                en: "I'll escalate this to the network team. They'll call you today.",
                tr: 'Bunu ağ ekibine aktaracağım. Sizi bugün arayacaklar.',
              },
              noteTr:
                'Escalate: talebi uzman ekibe ya da bir üst seviyeye aktarmak. Kimin, ne zaman döneceğini de söyle.',
            },
            {
              id: 'it-u1-l3-e3',
              type: 'listen',
              answers: ['Your ticket number is 4521.'],
              distractors: ['4512', 'are', 'of'],
              tr: 'Talep numaranız 4521.',
            },
            {
              id: 'it-u1-l3-e4',
              type: 'choice',
              promptTr:
                'Sorun ağ ekibinin alanında. Kullanıcıya talebi o ekibe aktaracağını söyle.',
              options: [
                "I'll throw this to the network team.",
                "I'll escalate this for the network team.",
                "I'll escalate this to the network team.",
                "I'll escalation this to the network team.",
              ],
              answer: 2,
              explainTr:
                "Talebi aktarmanın kalıbı 'escalate to'. 'Ağ ekibine atıyorum' deyip 'throw' kullanırsan talep camdan uçar.",
            },
            {
              id: 'it-u1-l3-e5',
              type: 'fill',
              promptTr: "Mia'ya gönderdiğin kapanış e-postasını tamamla.",
              context: {
                kind: 'email',
                title: 'Kapanış e-postası',
                meta: 'Kime: Mia Clark, muhasebe',
                lines: [
                  'Hi Mia,',
                  'Your printer is working again. Your ticket number is 4521.',
                  'Please ___ me know if the problem comes back.',
                  'Best regards,',
                  'IT Support',
                ],
              },
              options: ['tell', 'let', 'say', 'make'],
              answer: 1,
              explainTr:
                "'Let me know' yani 'haber verin': iş İngilizcesinin en çalışkan kalıbı. 'Tell me know' diye bir yapı yok.",
            },
            {
              id: 'it-u1-l3-e6',
              type: 'build',
              promptTr: 'Size yardımcı olabileceğim başka bir şey var mı?',
              answers: ['Is there anything else I can help you with?'],
              distractors: ['other', 'to', 'any'],
              explainTr:
                "Soru zaten 'Is there' ile başladı, o yüzden içeride 'can I' değil 'I can' gelir. Sondaki 'with' da şart.",
            },
            {
              id: 'it-u1-l3-e7',
              type: 'match',
              pairs: [
                { en: 'ticket', tr: 'destek talebi' },
                { en: 'escalate', tr: 'üst seviyeye aktarmak' },
                { en: 'outage', tr: 'hizmet kesintisi' },
                { en: 'follow up', tr: 'takip etmek' },
                { en: 'workaround', tr: 'geçici çözüm' },
              ],
            },
            {
              id: 'it-u1-l3-e8',
              type: 'respond',
              situationTr:
                "Mia'nın sorununu çözdün. Çağrıyı kapatmadan önce ona talep numarasını ver ve başka bir isteği olup olmadığını sor.",
              context: {
                kind: 'ticket',
                title: 'Destek talebi 4521',
                meta: 'Durum: çözüldü',
                lines: [
                  'User: Mia Clark, Accounting',
                  'Issue: The printer is not printing.',
                  'Fix: Cleared a paper jam.',
                ],
              },
              keywordGroups: [
                ['4521', 'ticket'],
                ['anything else', 'something else', 'any other'],
              ],
              sampleAnswers: [
                'Your ticket number is 4521. Is there anything else I can help you with?',
                "I've closed ticket 4521 for you. Can I help you with anything else?",
                'Your ticket number is 4521. Do you need help with anything else?',
              ],
              explainTr:
                "Numara ve son bir soru: profesyonel kapanışın formülü bu. Kullanıcı 'No, that's all' derse 'Have a nice day' ile bitir.",
            },
          ],
        },
      ],
    },
    {
      id: 'it-u2',
      index: 2,
      titleEn: 'Hardware and parts',
      titleTr: 'Donanım ve parçalar',
      comingSoon: true,
      guide: [],
      lessons: [],
    },
    {
      id: 'it-u3',
      index: 3,
      titleEn: 'Network and security',
      titleTr: 'Ağ ve güvenlik',
      comingSoon: true,
      guide: [],
      lessons: [],
    },
  ],
};
