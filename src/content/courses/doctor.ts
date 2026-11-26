import type { Course } from '../types';

/**
 * Doktor course. Unit 1 has full content; units 2–3 show on the path as "coming soon".
 * Language practice only: Turkish explanations stay on language, never medical advice.
 */
export const course: Course = {
  professionId: 'doctor',
  units: [
    {
      id: 'doctor-u1',
      index: 1,
      titleEn: 'Patient intake and history',
      titleTr: 'Hasta karşılama ve anamnez',
      scenarioId: 'doctor-anamnesis',
      guide: [
        {
          en: "Good morning, I'm Dr. Yılmaz. What brings you in today?",
          tr: 'Günaydın, ben Dr. Yılmaz. Sizi bugün buraya ne getirdi?',
          noteTr:
            'Önce kendini tanıt, sonra açık uçlu sor. "What is your problem?" ise "Derdin ne?" gibi sert duyulur.',
        },
        {
          en: 'How long have you had this pain?',
          tr: 'Bu ağrı ne zamandır var?',
          noteTr:
            'Hâlâ süren şikâyet present perfect ister, "How many days you have pain?" değil. Cevapta süre "for", başlangıç anı "since" ile gelir.',
        },
        {
          en: 'Are you taking any medication?',
          tr: 'Herhangi bir ilaç kullanıyor musunuz?',
          noteTr: 'Türkçede ilaç içilir, İngilizcede "take" edilir: "take a tablet", "take medication".',
        },
        {
          en: 'Are you allergic to anything?',
          tr: 'Herhangi bir şeye alerjiniz var mı?',
          noteTr:
            'Kalıp "allergic to": "allergic to penicillin". İsimle kurarsan "an" eklemeyi unutma: "I have an allergy."',
        },
        {
          en: 'On a scale of one to ten, how bad is the pain?',
          tr: 'Birden ona kadar puan verseniz, ağrınız ne kadar şiddetli?',
          noteTr:
            'Cevap "7 out of 10" diye gelir, sen de öyle not edersin. "On üzerinden" diye düşünüp "over" deme.',
        },
        {
          en: 'Can you point to where it hurts?',
          tr: 'Nerenizin ağrıdığını gösterebilir misiniz?',
          noteTr:
            '"Hurt" burada "ağrımak" demek. "Where is your pain?" anlaşılır ama "Where does it hurt?" çok daha doğal.',
        },
        {
          en: 'Is it a sharp pain or a dull pain?',
          tr: 'Batıcı bir ağrı mı, yoksa künt bir ağrı mı?',
          noteTr:
            '"Künt ağrı" ifadesinin karşılığı "dull pain". "Blunt" ise kör bıçak gibi nesneler için kullanılır.',
        },
        {
          en: 'Does anything make it better or worse?',
          tr: 'Ağrıyı hafifleten ya da artıran bir şey var mı?',
          noteTr:
            '"Bad" kuralsızdır: "bad, worse, worst". "More bad" dersen hasta anlar ama sen artık demezsin.',
        },
      ],
      lessons: [
        {
          id: 'doctor-u1-l1',
          titleTr: 'Hastayı karşılamak',
          xp: 10,
          exercises: [
            {
              id: 'doctor-u1-l1-e1',
              type: 'intro',
              phrase: { en: "Good morning, I'm Dr. Yılmaz.", tr: 'Günaydın, ben Dr. Yılmaz.' },
              example: {
                en: "Good morning, I'm Dr. Yılmaz. Please have a seat.",
                tr: 'Günaydın, ben Dr. Yılmaz. Lütfen oturun.',
              },
              noteTr:
                'İlk cümlen güven kurar: selam ver, adını söyle. Hasta kiminle konuştuğunu bilince rahatlar.',
            },
            {
              id: 'doctor-u1-l1-e2',
              type: 'intro',
              phrase: { en: 'What brings you in today?', tr: 'Sizi bugün buraya ne getirdi?' },
              example: {
                en: 'Good afternoon, Mr. Brown. What brings you in today?',
                tr: 'İyi günler Bay Brown. Sizi bugün buraya ne getirdi?',
              },
              noteTr:
                'Açık uçlu bir soru; hasta kendi sözleriyle anlatmaya başlar. "How can I help you today?" da aynı işi görür.',
            },
            {
              id: 'doctor-u1-l1-e3',
              type: 'choice',
              promptTr: 'Hasta odaya girdi ve oturdu. Görüşmeyi en doğal hangi cümleyle açarsın?',
              options: [
                'What is your problem?',
                'Why did you come here?',
                'What brings you in today?',
                'What do you want?',
              ],
              answer: 2,
              explainTr:
                '"What is your problem?" İngilizcede "Derdin ne senin?" gibi sert duyulur. "What brings you in today?" kapıyı nazikçe açar.',
            },
            {
              id: 'doctor-u1-l1-e4',
              type: 'build',
              promptTr: 'Bugün size nasıl yardımcı olabilirim?',
              answers: ['How can I help you today?'],
              distractors: ['to', 'for', 'much'],
              explainTr:
                '"Help" doğrudan nesne alır: "help you". Türkçedeki "size" yüzünden "help to you" demek çok yaygın bir tuzak.',
            },
            {
              id: 'doctor-u1-l1-e5',
              type: 'fill',
              promptTr: 'Hemşire sıradaki hastayı haber veriyor. Boşluğa hangisi gelmeli?',
              context: {
                kind: 'chat',
                title: 'Hemşire Sarah',
                meta: 'Poliklinik, 09:40',
                lines: [
                  'Next patient: Mrs. Clark, first visit.',
                  'She ___ 40 years old.',
                  "Room 3, whenever you're ready.",
                ],
              },
              options: ['is', 'has', 'is having', 'have'],
              answer: 0,
              explainTr:
                'Yaş İngilizcede "be" fiiliyle söylenir: "She is 40 years old." "Has" ile kurmak en sık görülen yaş tuzağı.',
            },
            {
              id: 'doctor-u1-l1-e6',
              type: 'listen',
              answers: ['Good morning, please have a seat over here.'],
              distractors: ['sit', 'hear', 'the'],
              tr: 'Günaydın, lütfen şuraya oturun.',
            },
            {
              id: 'doctor-u1-l1-e7',
              type: 'speak',
              phrase: {
                en: 'Please have a seat. How can I help?',
                tr: 'Lütfen oturun. Size nasıl yardımcı olabilirim?',
              },
            },
          ],
        },
        {
          id: 'doctor-u1-l2',
          titleTr: 'Şikâyeti sormak',
          xp: 15,
          exercises: [
            {
              id: 'doctor-u1-l2-e1',
              type: 'intro',
              phrase: { en: 'How long have you had this pain?', tr: 'Bu ağrı ne zamandır var?' },
              example: {
                en: "I've had it for three days, since Monday.",
                tr: 'Üç gündür var, pazartesiden beri.',
              },
              noteTr:
                '"How many days you have pain?" yerine bunu sor. Cevap süreyse "for three days", başlangıçsa "since Monday" gelir.',
            },
            {
              id: 'doctor-u1-l2-e2',
              type: 'intro',
              phrase: { en: 'Are you taking any medication?', tr: 'Herhangi bir ilaç kullanıyor musunuz?' },
              example: {
                en: 'Are you taking any medication? Are you allergic to anything?',
                tr: 'Herhangi bir ilaç kullanıyor musunuz? Bir şeye alerjiniz var mı?',
              },
              noteTr:
                'Türkçede ilaç içilir ama İngilizcede "take" edilir. Alerjide kalıp sabit: "allergic to".',
            },
            {
              id: 'doctor-u1-l2-e3',
              type: 'choice',
              promptTr:
                'Hasta öksürükten şikâyetçi. Öksürüğün ne zamandır sürdüğünü nasıl sorarsın?',
              options: [
                'How many days you have cough?',
                'How long do you have this cough?',
                'Since when you are coughing?',
                'How long have you had this cough?',
              ],
              answer: 3,
              explainTr:
                'Hâlâ süren bir şikâyet present perfect ister: "How long have you had…?" "How long do you have?" ise "Ne kadar vaktiniz var?" diye anlaşılır.',
            },
            {
              id: 'doctor-u1-l2-e4',
              type: 'match',
              pairs: [
                { en: 'symptom', tr: 'belirti' },
                { en: 'dizziness', tr: 'baş dönmesi' },
                { en: 'nausea', tr: 'bulantı' },
                { en: 'allergy', tr: 'alerji' },
                { en: 'prescription', tr: 'reçete' },
              ],
            },
            {
              id: 'doctor-u1-l2-e5',
              type: 'build',
              promptTr: 'Bu ağrı ne zaman başladı?',
              answers: ['When did this pain start?'],
              distractors: ['started', 'was', 'is'],
              explainTr:
                '"Did" varsa fiil yalın kalır: "When did it start?" "Did" ile "started" bir aradaysa teşhis: çift geçmiş zaman.',
            },
            {
              id: 'doctor-u1-l2-e6',
              type: 'listen',
              answers: ['Have you had this kind of pain before?'],
              distractors: ['has', 'kinds', 'been'],
              tr: 'Daha önce böyle bir ağrınız oldu mu?',
            },
            {
              id: 'doctor-u1-l2-e7',
              type: 'fill',
              promptTr: 'Bir hasta klinik uygulamasından sana yazmış. Boşluğa hangisi gelmeli?',
              context: {
                kind: 'chat',
                title: 'Hasta mesajı',
                meta: 'Klinik uygulaması, 08:15',
                lines: [
                  "Hi doctor, it's Emma Taylor.",
                  "I've had a sore throat ___ three days.",
                  'Do you have any free appointments tomorrow?',
                ],
              },
              options: ['since', 'for', 'from', 'during'],
              answer: 1,
              explainTr:
                'Süre "for", başlangıç anı "since" ile söylenir: "for three days", "since Monday". "Since three days" bu ünitenin en klasik tuzağı.',
            },
            {
              id: 'doctor-u1-l2-e8',
              type: 'respond',
              situationTr:
                'Hasta notunda ilaç ve alerji bilgisi eksik. Hastaya ilaç kullanıp kullanmadığını ve bir şeye alerjisi olup olmadığını sor.',
              context: {
                kind: 'chart',
                title: 'Hasta notu',
                meta: 'Mr. Green, 58',
                lines: ['Chief complaint: nausea', 'Duration: 4 days', 'Medication: ?', 'Allergies: ?'],
              },
              keywordGroups: [
                ['medication', 'medicine', 'meds', 'pills', 'tablets'],
                ['allergic', 'allergy', 'allergies'],
              ],
              sampleAnswers: [
                'Are you taking any medication? Are you allergic to anything?',
                'Do you take any medicine regularly? Do you have any allergies?',
                'Are you on any medication, and are you allergic to anything?',
              ],
              explainTr:
                'İlaç için "take" ya da "be on" kullan, "drink" değil. Alerjiyi en doğal "Are you allergic to anything?" diye sorarsın.',
            },
          ],
        },
        {
          id: 'doctor-u1-l3',
          titleTr: 'Ağrıyı değerlendirmek',
          xp: 15,
          exercises: [
            {
              id: 'doctor-u1-l3-e1',
              type: 'intro',
              phrase: {
                en: 'On a scale of one to ten, how bad is the pain?',
                tr: 'Birden ona kadar puan verseniz, ağrınız ne kadar şiddetli?',
              },
              example: {
                en: 'Ten is the worst pain you can imagine.',
                tr: 'On, hayal edebileceğiniz en kötü ağrı demek.',
              },
              noteTr:
                '"How strong is your pain?" anlaşılır ama "how bad" çok daha doğal. Hastalar genelde "about a seven" gibi cevap verir.',
            },
            {
              id: 'doctor-u1-l3-e2',
              type: 'intro',
              phrase: {
                en: 'Can you point to where it hurts?',
                tr: 'Nerenizin ağrıdığını gösterebilir misiniz?',
              },
              example: {
                en: 'Can you point to where it hurts the most?',
                tr: 'En çok nerenizin ağrıdığını gösterebilir misiniz?',
              },
              noteTr:
                '"Hurt" burada "ağrımak" demek: "It hurts here." Kısa hali de çok doğal: "Where does it hurt?"',
            },
            {
              id: 'doctor-u1-l3-e3',
              type: 'choice',
              promptTr:
                'Ağrının batıcı mı yoksa künt mü olduğunu öğrenmek istiyorsun. Hangisini sorarsın?',
              options: [
                'Is it a sharp pain or a blunt pain?',
                'Is it a sharp pain or a dull pain?',
                'Is it a hard pain or a soft pain?',
              ],
              answer: 1,
              explainTr:
                '"Künt ağrı" İngilizcede "dull pain" olur. "Blunt" kör bıçağı anlatır, ağrıyı değil.',
            },
            {
              id: 'doctor-u1-l3-e4',
              type: 'build',
              promptTr: 'Ağrı başka bir yere yayılıyor mu?',
              answers: ['Does the pain spread anywhere?'],
              distractors: ['spreads', 'do', 'any'],
              explainTr:
                '"Does" varken fiil yalın kalır: "Does the pain spread?" Fiile bir de "-s" eklemek çok yaygın bir hata.',
            },
            {
              id: 'doctor-u1-l3-e5',
              type: 'listen',
              answers: ['Does anything make it better or worse?'],
              distractors: ['makes', 'worth', 'more'],
              tr: 'Ağrıyı hafifleten ya da artıran bir şey var mı?',
            },
            {
              id: 'doctor-u1-l3-e6',
              type: 'fill',
              promptTr: 'Hasta notunu tamamlıyorsun. Boşluğa hangisi gelmeli?',
              context: {
                kind: 'chart',
                title: 'Hasta notu',
                meta: 'Mrs. Lee, 62',
                lines: [
                  'Chief complaint: knee pain',
                  'Duration: two weeks',
                  'Patient rates the pain 6 ___ 10.',
                  'Worse when climbing stairs.',
                ],
              },
              options: ['over', 'from', 'out of', 'in'],
              answer: 2,
              explainTr:
                'Puan verirken "out of" kullanılır: "6 out of 10". "On üzerinden" diye düşünüp "over" demek çok tipik bir tuzak.',
            },
            {
              id: 'doctor-u1-l3-e7',
              type: 'respond',
              situationTr:
                'Hastan "My stomach really hurts" diyor. Ağrının tam olarak nerede olduğunu ve başka bir yere yayılıp yayılmadığını sor.',
              keywordGroups: [
                [
                  'where does',
                  'where do',
                  'where is',
                  "where's",
                  'where exactly',
                  'where it',
                  'where the',
                  'point',
                  'show me',
                  'which part',
                ],
                ['spread', 'anywhere else', 'go anywhere', 'radiate', 'radiating'],
              ],
              sampleAnswers: [
                'Can you point to where it hurts? Does the pain spread anywhere?',
                'Where exactly does it hurt? Does it go anywhere else?',
                'Can you show me where the pain is? Does it spread to your back?',
              ],
              explainTr:
                'Yeri "Where does it hurt?" ile, yayılmayı "Does it spread anywhere?" ile sor. "Radiate" doğru ama hastaya fazla teknik gelebilir.',
            },
            {
              id: 'doctor-u1-l3-e8',
              type: 'speak',
              phrase: {
                en: 'Can you point to where it hurts?',
                tr: 'Nerenizin ağrıdığını gösterebilir misiniz?',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'doctor-u2',
      index: 2,
      titleEn: 'Physical examination',
      titleTr: 'Muayene talimatları',
      comingSoon: true,
      guide: [],
      lessons: [],
    },
    {
      id: 'doctor-u3',
      index: 3,
      titleEn: 'Explaining diagnosis and treatment',
      titleTr: 'Tanı ve tedaviyi açıklamak',
      comingSoon: true,
      guide: [],
      lessons: [],
    },
  ],
};
