import type { Scenario } from '../types';

/** Doctor role-play: Bruno plays the patient. Language practice only, never medical advice. */
export const scenarios: Scenario[] = [
  {
    id: 'doctor-anamnesis',
    professionId: 'doctor',
    titleTr: 'Baş ağrısıyla gelen hastadan anamnez al',
    descTr:
      'Mr. Smith birkaç gündür geçmeyen bir baş ağrısıyla geldi; süreyi, şiddeti, ilaçları ve diğer belirtileri öğren.',
    roleTr: 'Bruno, hastan Mr. Smith rolünde',
    outfit: 'none',
    disclaimer: true,
    opening: {
      en: "Hello, doctor, thanks for seeing me. My headache started a few days ago, and it won't go away.",
      tr: 'Merhaba doktor, vakit ayırdığınız için teşekkürler. Baş ağrım birkaç gün önce başladı ve bir türlü geçmiyor.',
    },
    goals: [
      {
        id: 'duration',
        labelTr: 'Ağrının ne zamandır sürdüğünü sor',
        patterns: [
          'how long',
          'since when',
          'how many (days|weeks|hours)',
          'when (did|has|was)\\b.*\\b(start|begin|began|notice)',
          'when (it|this|the pain|the headache|your headache) (start|began|begin)',
          'what (day|time) did',
          'duration',
          'first notice',
        ],
        reply: {
          en: 'It started on Sunday evening, so about three days now.',
          tr: 'Pazar akşamı başladı, yani yaklaşık üç gündür sürüyor.',
        },
        hint: 'How long have you had this headache?',
      },
      {
        id: 'severity',
        labelTr: 'Ağrının şiddetini sor',
        patterns: [
          'scale',
          'how (bad|severe|strong|intense|painful)',
          '(one|1|zero|0) (to|and) (ten|10)',
          'out of (ten|10)',
          'sever(e|ity)',
          'rate (it|the|your|this)',
          'how much (does it |do you )?(hurt|pain)',
        ],
        reply: {
          en: "I'd say seven out of ten. It's a throbbing pain, and it's worse in the morning.",
          tr: 'On üzerinden yedi diyebilirim. Zonklayan bir ağrı ve sabahları daha kötü oluyor.',
        },
        hint: 'On a scale of one to ten, how bad is the pain?',
      },
      {
        id: 'medication',
        labelTr: 'İlaç ya da alerji olup olmadığını sor',
        patterns: [
          'medic(ation|ine)',
          '\\bmeds\\b',
          'pills?|tablets?|painkillers?',
          'paracetamol|ibuprofen|aspirin|tylenol|advil',
          'allerg',
          '(take|taking|taken|took|tried) (anything|something)',
          '\\bdrugs?\\b',
        ],
        reply: {
          en: "I took some paracetamol, but it didn't help much. And I'm not allergic to anything.",
          tr: 'Biraz parasetamol aldım ama pek işe yaramadı. Herhangi bir şeye alerjim de yok.',
        },
        hint: 'Are you taking any medication, or are you allergic to anything?',
      },
      {
        id: 'symptoms',
        labelTr: 'Başka belirti olup olmadığını sor',
        patterns: [
          'symptom',
          'nause|vomit|throw(ing)? up|threw up|\\bsick',
          'dizz',
          'vision|eyesight|blurr|see (clearly|properly|well)',
          'fever|temperature|chills',
          'anything else',
          'sensitiv|bright light|light bother|noise',
          'numb|tingl|weak',
          'stiff neck',
        ],
        reply: {
          en: "I feel a bit sick, and bright light really bothers me. But I don't have a fever.",
          tr: 'Midem biraz bulanıyor ve parlak ışık beni çok rahatsız ediyor. Ama ateşim yok.',
        },
        hint: 'Do you have any other symptoms, like nausea or dizziness?',
      },
    ],
    closing: {
      en: "Thank you for listening, doctor. I'm glad I came in today.",
      tr: 'Dinlediğiniz için teşekkürler doktor. Bugün gelmekle iyi yapmışım.',
    },
    fallbacks: [
      {
        en: 'What else would you like to know, doctor?',
        tr: 'Başka ne öğrenmek istersiniz doktor?',
      },
      {
        en: 'Sorry, doctor, my head feels foggy. Could you ask me another way?',
        tr: 'Kusura bakmayın doktor, kafam biraz bulanık. Başka türlü sorabilir misiniz?',
      },
      {
        en: "It's mostly this headache that worries me, doctor.",
        tr: 'Beni asıl endişelendiren bu baş ağrısı doktor.',
      },
    ],
  },
];
