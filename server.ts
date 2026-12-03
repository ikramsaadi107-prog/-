import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gemini SDK on the server side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Pre-packaged educational parsed sentences for instant high-accuracy middle school examples
const FALLBACK_PARSED_DATABASE: Record<string, any> = {
  "إِنَّ العِلْمَ نُورٌ": {
    sentenceVocalized: "إِنَّ العِلْمَ نُورٌ",
    sentenceType: "جملة اسمية منسوخة بـ (إنّ)",
    generalMeaning: "التأكيد على أن العلم يهدي العقول ويزيل ظلمات الجهل.",
    words: [
      {
        word: "إِنَّ",
        tokenType: "حرف",
        morphology: "حرف توكيد ونصب مبني على الفتح لا محل له من الإعراب",
        role: "حرف ناسخ (توكيد ونصب)",
        state: "مبني",
        mark: "مبني على الفتح",
        explanation: "يدخل على الجملة الاسمية فينصب المبتدأ ويسمى اسمه، ويرفع الخبر ويسمى خبره.",
        pedagogicalTip: "تذكر: 'إنَّ' تنصب الاسم وترفع الخبر، وهي تفيد التوكيد وتحقيق الخبر."
      },
      {
        word: "العِلْمَ",
        tokenType: "اسم",
        morphology: "اسم مفرد صحيح الآخر",
        role: "اسم إنَّ",
        state: "منصوب",
        mark: "الفتحة الظاهرة على آخره",
        explanation: "اسم إن منصوب لأن الحرف الناسخ نصب المبتدأ.",
        pedagogicalTip: "دائماً اسم إنّ يكون منصوباً بالفتحة إذا كان مفرداً أو جمع تكسير."
      },
      {
        word: "نُورٌ",
        tokenType: "اسم",
        morphology: "اسم مفرد وهو خبر الحرف الناسخ",
        role: "خبر إنَّ",
        state: "مرفوع",
        mark: "الضمة الظاهرة على آخره",
        explanation: "خبر إن مرفوع يكمل المعنى المفيد للجملة.",
        pedagogicalTip: "خبر إنّ يكون مرفوعاً بالضمة إذا كان مفرداً."
      }
    ],
    clauses: [
      {
        clause: "إِنَّ العِلْمَ نُورٌ",
        type: "جملة ابتدائية",
        position: "لا محل لها من الإعراب",
        reason: "لأنها وقعت في ابتداء الكلام."
      }
    ],
    goldenRule: "إنَّ وأخواتها حروف ناسخة تدخل على الجملة الاسمية، فتنصب المبتدأ ويسمى اسمها، وترفع الخبر ويسمى خبرها."
  },
  "قَرَأْتُ الكِتَابَ نِصْفَهُ": {
    sentenceVocalized: "قَرَأْتُ الكِتَابَ نِصْفَهُ",
    sentenceType: "جملة فعلية",
    generalMeaning: "الإخبار بقراءة جزء محدد من الكتاب (النصف).",
    words: [
      {
        word: "قَرَأْتُ",
        tokenType: "فعل + فاعل",
        morphology: "قَرَأَ (فعل ماضٍ) + تُ (ضمير متصل)",
        role: "فعل ماضٍ مبني على السكون لاتصاله بتاء الفاعل، والتاء ضمير متصل مبني في محل رفع فاعل",
        state: "مبني",
        mark: "السكون (للفعل) والضم (للضمير)",
        explanation: "الفعل الماضي يبنى على السكون إذا اتصلت به تاء المتكلم المتحركة.",
        pedagogicalTip: "التاء المتحركة (تُ، تَ، تِ) تعرب دائماً ضميراً في محل رفع فاعل."
      },
      {
        word: "الكِتَابَ",
        tokenType: "اسم (مبدل منه)",
        morphology: "اسم مفرد معرف بـ (أل)",
        role: "مفعول به (وهو المبدل منه)",
        state: "منصوب",
        mark: "الفتحة الظاهرة على آخره",
        explanation: "وقع عليه فعل الفاعل (القراءة) فاستحق النصب.",
        pedagogicalTip: "المبدل منه يعرب حسب موقعه في الجملة قبل أن يأتي البدل ليوضحه."
      },
      {
        word: "نِصْفَهُ",
        tokenType: "اسم (بدل) + ضمير",
        morphology: "نِصْفَ (بدل بعض من كل) + هُ (ضمير مضاف إليه)",
        role: "بدل بعض من كل منصوب وعلامة نصبه الفتحة، والهاء ضمير متصل مبني في محل جر مضاف إليه",
        state: "منصوب",
        mark: "الفتحة على الفاء",
        explanation: "بدل بعض من كل جزء حقيقي مادي من المبدل منه واشتمل على ضمير يعود عليه.",
        pedagogicalTip: "بدل البعض من الكل وبدل الاشتمال يحتاجان دائماً إلى ضمير رابط يعود على المبدل منه."
      }
    ],
    clauses: [
      {
        clause: "قَرَأْتُ الكِتَابَ نِصْفَهُ",
        type: "جملة فعلية ابتدائية",
        position: "لا محل لها من الإعراب",
        reason: "لأنها جملة افتتح بها الكلام."
      }
    ],
    goldenRule: "البدل تابع مقصود بالحكم بلا واسطة، ويتبع المبدل منه في إعرابه رفعاً ونصباً وجراً."
  },
  "كَانَ الجَوُّ مَاطِراً": {
    sentenceVocalized: "كَانَ الجَوُّ مَاطِراً",
    sentenceType: "جملة اسمية منسوخة بـ (كان)",
    generalMeaning: "الإخبار عن حالة الطقس وهطول المطر في الزمن الماضي.",
    words: [
      {
        word: "كَانَ",
        tokenType: "فعل ناسخ",
        morphology: "فعل ماضٍ ناقص ناسخ مبني على الفتح",
        role: "فعل ماضٍ ناقص يدخل على الجملة الاسمية",
        state: "مبني",
        mark: "الفتح الظاهر على آخره",
        explanation: "يرفع المبتدأ ويسمى اسمه وينصب الخبر ويسمى خبره.",
        pedagogicalTip: "كان وأخواتها أفعال ناقصة تحتاج خبراً يتمم معناها."
      },
      {
        word: "الجَوُّ",
        tokenType: "اسم",
        morphology: "اسم مفرد",
        role: "اسم كان",
        state: "مرفوع",
        mark: "الضمة الظاهرة على آخره",
        explanation: "اسم كان مرفوع بالضمة الظاهرة.",
        pedagogicalTip: "اسم كان مرفوع دائماً عكس اسم إنّ المنصوب."
      },
      {
        word: "مَاطِراً",
        tokenType: "اسم",
        morphology: "اسم مفرد منون بالفتح",
        role: "خبر كان",
        state: "منصوب",
        mark: "الفتحة الظاهرة على آخره",
        explanation: "خبر كان منصوب يوضح صفة الجو وحالته.",
        pedagogicalTip: "خبر كان منصوب دائماً بالفتحة إذا كان اسماً مفرداً."
      }
    ],
    clauses: [
      {
        clause: "كَانَ الجَوُّ مَاطِراً",
        type: "جملة ابتدائية",
        position: "لا محل لها من الإعراب",
        reason: "افتتح بها القول."
      }
    ],
    goldenRule: "كان وأخواتها أفعال ناسخة ترفع المبتدأ اسماً لها وتنصب الخبر خبراً لها."
  }
};

// Heuristic fallback parser for any Arabic sentence
function generateHeuristicParse(sentence: string) {
  const clean = sentence.trim().replace(/[.,!؟]/g, '');
  const tokens = clean.split(/\s+/).filter(Boolean);

  // Check known cases
  for (const key of Object.keys(FALLBACK_PARSED_DATABASE)) {
    if (clean.includes(key) || key.includes(clean)) {
      return FALLBACK_PARSED_DATABASE[key];
    }
  }

  const isNominal = /^(إنّ|إن|أنّ|أن|كأنّ|كأن|لكنّ|ليت|لعل|كان|أصبح|أمسى|ظل|بات|صار|ليس|ما زال|ال|هذا|هذه|المعلم|الطالب|العلم)/i.test(tokens[0] || '');

  return {
    sentenceVocalized: sentence,
    sentenceType: isNominal ? "جملة اسمية" : "جملة فعلية",
    generalMeaning: `تحليل تركيبي نحوي للجملة: "${clean}" لمرحلة التعليم المتوسط.`,
    words: tokens.map((t, idx) => {
      let role = "كلمة في سياق الجملة";
      let state = "معرب";
      let mark = "حسب موقعها التركيبي";
      let tokenType = "اسم";
      let explanation = "يحدد موقع الكلمة من سياق الإسناد في الجملة.";
      let tip = "انتبه لحركة آخر الكلمة وعلاقتها بما قبلها.";

      if (idx === 0) {
        if (/^(إنّ|إن|أنّ|كأنّ|لكنّ|ليت|لعل)$/.test(t)) {
          role = "حرف توكيد ونصب (حرف ناسخ)";
          state = "مبني";
          mark = "مبني على الفتح";
          tokenType = "حرف";
          explanation = "حرف ناسخ ينصب المبتدأ اسماً له ويرفع الخبر.";
          tip = "ما بعده يأتي اسماً منصوباً له.";
        } else if (/^(كان|أصبح|أضحى|أمسى|ظل|بات|صار|ليس)$/.test(t)) {
          role = "فعل ماضٍ ناقص ناسخ";
          state = "مبني";
          mark = "مبني على الفتح";
          tokenType = "فعل ناسخ";
          explanation = "يرفع المبتدأ اسماً له وينصب الخبر خبراً له.";
          tip = "ما بعده يأتي اسماً مرفوعاً له.";
        } else if (isNominal) {
          role = "مبتدأ";
          state = "مرفوع";
          mark = "الضمة الظاهرة على آخره";
          tokenType = "اسم";
          explanation = "اسم معرفة تبدأ به الجملة الاسمية ويسند إليه الخبر.";
          tip = "المبتدأ يحتاج دائماً إلى خبر يتمم معنى الجملة.";
        } else {
          role = "فعل ماضٍ أو مضارع حسب السياق";
          state = "مبني أو مرفوع";
          mark = "الفتح أو الضم الظاهر";
          tokenType = "فعل";
          explanation = "يدل على حدث مرتبط بزمن محدد وتبدأ به الجملة الفعلية.";
          tip = "الفعل يحتاج بالضرورة إلى فاعل يقوم به.";
        }
      } else if (idx === 1) {
        if (/^(إنّ|إن|أنّ|كأنّ|لكنّ|ليت|لعل)$/.test(tokens[0])) {
          role = "اسم إنّ";
          state = "منصوب";
          mark = "الفتحة الظاهرة على آخره";
          tokenType = "اسم";
          explanation = "اسم الحرف الناسخ المنصوب.";
          tip = "اسم إنّ منصوب دائماً.";
        } else if (/^(كان|أصبح|أضحى|أمسى|ظل|بات|صار|ليس)$/.test(tokens[0])) {
          role = "اسم كان";
          state = "مرفوع";
          mark = "الضمة الظاهرة على آخره";
          tokenType = "اسم";
          explanation = "اسم الفعل الناسخ المرفوع.";
          tip = "اسم كان مرفوع بالضمة إذا كان مفرداً.";
        } else if (isNominal) {
          role = "خبر المبتدأ";
          state = "مرفوع";
          mark = "الضمة الظاهرة على آخره";
          tokenType = "اسم";
          explanation = "الجزء المتمم لمعنى المبتدأ في الجملة الاسمية.";
          tip = "الخبر هو الركن الثاني الأساسي في الجملة الاسمية.";
        } else {
          role = "فاعل";
          state = "مرفوع";
          mark = "الضمة الظاهرة على آخره";
          tokenType = "اسم";
          explanation = "اسم مرفوع يدل على من قام بالفعل أو اتصف به.";
          tip = "نسأل عن الفاعل بـ (مَن؟).";
        }
      } else if (idx === 2) {
        if (/^(إنّ|كان)/.test(tokens[0])) {
          role = /إنّ/.test(tokens[0]) ? "خبر إنّ" : "خبر كان";
          state = /إنّ/.test(tokens[0]) ? "مرفوع" : "منصوب";
          mark = /إنّ/.test(tokens[0]) ? "الضمة الظاهرة" : "الفتحة الظاهرة";
          tokenType = "اسم";
          explanation = "الخبر المتمم لمعنى الجملة المنسوخة.";
          tip = "هو المتم للفائدة الأساسية للجملة.";
        } else {
          role = "مفعول به / تابع";
          state = "منصوب / تابع بحسب إعراب متبوعه";
          mark = "الفتحة الظاهرة";
          tokenType = "اسم";
          explanation = "اسم منصوب يقع عليه فعل الفاعل أو تابع من التوابع.";
          tip = "نسأل عن المفعول به بـ (ماذا؟).";
        }
      } else {
        role = "مكمل إعرابي (جار ومجرور أو حال أو مضاف إليه)";
        state = "معرب بحسب السياق";
        mark = "الحركة الإعرابية المناسبة";
        tokenType = "اسم / حرف";
        explanation = "عنصر متمم ومثري لمعنى الجملة النحوي.";
        tip = "لاحظ علاقته بما يسبقه من الأسماء أو الأفعال.";
      }

      return {
        word: t,
        tokenType,
        morphology: `كلمة (${t})`,
        role,
        state,
        mark,
        explanation,
        pedagogicalTip: tip
      };
    }),
    clauses: [
      {
        clause: clean,
        type: isNominal ? "جملة اسمية ابتدائية" : "جملة فعلية ابتدائية",
        position: "لا محل لها من الإعراب",
        reason: "لأنها جملة ابتدائية استفتح بها الكلام."
      }
    ],
    goldenRule: "النحو العربي نظام متكامل يقوم على معرفة المعنى لتحديد الموقع الإعرابي والعلامة المناسبة."
  };
}

// API endpoint for Smart Arabic Grammar Parser
app.post('/api/parse', async (req, res) => {
  try {
    const { sentence, gradeLevel } = req.body;
    if (!sentence || typeof sentence !== 'string' || sentence.trim().length === 0) {
      return res.status(400).json({ error: 'يرجى إدخال جملة صالحة للإعراب.' });
    }

    const trimmed = sentence.trim();

    // If API key is not configured or AI fails, fallback gracefully to our rich parser
    if (!ai) {
      const fallback = generateHeuristicParse(trimmed);
      return res.json({ ...fallback, source: 'curated' });
    }

    const systemPrompt = `أنت معلم خبير في تدريس النحو واللغة العربية لتلاميذ مرحلة التعليم المتوسط في العالم العربي (من السنة الأولى إلى السنة الرابعة متوسط).
مهمتك إعراب الجملة المعطاة للطالب بدقة متناهية وبأسلوب تعليمي مشوق ومبسط، يناسب فئة الأطفال والمراهقين (11-15 سنة).
المستوى المستهدف: ${gradeLevel || 'جميع سنوات التعليم المتوسط (1AM - 4AM)'}.

المطلوب إخراج النتيجة بتنسيق JSON صارم يتضمن:
1. sentenceVocalized: الجملة مشكولة تشكيلاً تاماً وصحيحاً بنسبة 100%.
2. sentenceType: نوع الجملة (جملة اسمية، جملة فعلية، جملة منسوخة...).
3. generalMeaning: شرح عام وموجز لمعنى الجملة وفائدتها.
4. words: مصفوفة تحتوي على تفصيل كل كلمة أو ضمير متصل:
   - word: الكلمة مشكولة
   - tokenType: نوع الكلمة (اسم، فعل ماض، فعل مضارع، فعل أمر، حرف جر، حرف عطف، ضمير متصل، ضمير منفصل...)
   - morphology: الصيغة الصرفية (مثال: مفرد، جمع مذكر سالم، اسم فاعل، مبني للمجهول...)
   - role: الإعراب الدقيق الكامل (مثال: فاعل مرفوع، اسم إن منصوب، بدل مطابق...)
   - state: الحالة الإعرابية (مرفوع، منصوب، مجرور، مجزوم، مبني في محل...)
   - mark: العلامة الإعرابية مع التعليل (مثال: الضمة الظاهرة، ثبوت النون لأنه من الأفعال الخمسة، الياء لأنه جمع مذكر سالم...)
   - explanation: شرح مبسط وميسر يفهمه طالب المتوسط، لماذا جاءت الكلمة بهذا الإعراب؟
   - pedagogicalTip: نصيحة ذكية للطالب أو حيلة لتجنب الخطأ في هذا الموضع.
5. clauses: مصفوفة تحتوي على الجمل الفرعية أو الرئيسية ومحلها من الإعراب (خصيصاً لطلاب السنة 4 متوسط):
   - clause: نص الجملة بين قوسين
   - type: نوعها (فعلية / اسمية / شبه جملة)
   - position: محلها الإعرابي (في محل رفع خبر / في محل نصب حال / في محل نصب مفعول به / لا محل لها من الإعراب صلة موصول...)
   - reason: سبب ذلك المحل
6. goldenRule: قاعدة نحوية ذهبية مستفادة من هذه الجملة ترتبط بالمنهاج المدرسي.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `أعرب الجملة التالية إعراباً تفصيلياً تعليمياً لتلميذ التعليم المتوسط: "${trimmed}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentenceVocalized: { type: Type.STRING },
            sentenceType: { type: Type.STRING },
            generalMeaning: { type: Type.STRING },
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  tokenType: { type: Type.STRING },
                  morphology: { type: Type.STRING },
                  role: { type: Type.STRING },
                  state: { type: Type.STRING },
                  mark: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  pedagogicalTip: { type: Type.STRING }
                },
                required: ['word', 'tokenType', 'role', 'state', 'mark', 'explanation']
              }
            },
            clauses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  clause: { type: Type.STRING },
                  type: { type: Type.STRING },
                  position: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ['clause', 'position']
              }
            },
            goldenRule: { type: Type.STRING }
          },
          required: ['sentenceVocalized', 'sentenceType', 'words', 'goldenRule']
        }
      }
    });

    const parsedJson = JSON.parse(response.text || '{}');
    return res.json({ ...parsedJson, source: 'gemini' });
  } catch (error: any) {
    console.error('Gemini parse error:', error);
    // Provide high-quality fallback on any error so student is never stuck
    const fallback = generateHeuristicParse(req.body.sentence || '');
    return res.json({ ...fallback, source: 'fallback', note: 'تم التحليل بالنظام التعليمي الداخلي' });
  }
});

// ============================================================================
// Publications Community Store (ميزة النشر والمشاركة التربوية)
// ============================================================================
const DATA_DIR = path.resolve(process.cwd(), 'data');
const PUBLICATIONS_FILE = path.resolve(DATA_DIR, 'publications.json');

const SEED_PUBLICATIONS = [
  {
    id: 'pub-seed-1',
    type: 'rule',
    title: 'سر التفريق السريع بين (الحال) و(النعت) الجملة لطلاب 4 متوسط',
    authorName: 'الأستاذ كريم بن علي',
    authorRole: 'أستاذ',
    grade: '4am',
    createdAt: '2026-12-02T10:15:00.000Z',
    likes: 24,
    content: {
      sentence: 'رَأَيْتُ التِّلْمِيذَ (يَبْتَسِمُ) / رَأَيْتُ تِلْمِيذاً (يَبْتَسِمُ)',
      summary: 'الاسم الذي يسبق الجملة هو المفتاح! إذا كان معرفة (التلميذَ) فالجملة بعده في محل نصب حال. وإذا كان نكرة (تلميذاً) فالجملة بعده في محل نصب نعت.',
      goldenRule: 'بعد المعارف أحوال، وبعد النكرات صفات!'
    }
  },
  {
    id: 'pub-seed-2',
    type: 'parse',
    title: 'إعراب تطبيقي: إِنَّ العِلْمَ نُورٌ',
    authorName: 'سارة محمد',
    authorRole: 'تلميذ',
    grade: '2am',
    createdAt: '2026-12-02T14:30:00.000Z',
    likes: 18,
    content: {
      sentence: 'إِنَّ العِلْمَ نُورٌ',
      parseData: FALLBACK_PARSED_DATABASE['إِنَّ العِلْمَ نُورٌ'],
      goldenRule: 'إنَّ وأخواتها حروف ناسخة تنصب المبتدأ اسماً لها وترفع الخبر خبراً لها.'
    }
  },
  {
    id: 'pub-seed-3',
    type: 'quiz',
    title: 'تحدي أبطال البدل: أين البدل وما نوعه؟',
    authorName: 'أمين منصوري',
    authorRole: 'تلميذ',
    grade: '4am',
    createdAt: '2026-12-02T18:05:00.000Z',
    likes: 15,
    content: {
      sentence: 'نَفَعَنِي المُعَلِّمُ عِلْمُهُ',
      question: 'ما إعراب كلمة (عِلْمُهُ) في الجملة السابقة؟',
      options: [
        'بدل مطابق مرفوع بالضمة',
        'بدل اشتمال مرفوع بالضمة والهاء مضاف إليه',
        'بدل بعض من كل منصوب بالفتحة',
        'نعت مرفوع بالضمة'
      ],
      correctAnswer: 1,
      explanation: 'العلم صفة معنوية يشتمل عليها المعلم وليس جزءاً مادياً، والمبدل منه (المعلمُ) فاعل مرفوع، لذا فـ (علمُهُ) بدل اشتمال مرفوع.'
    }
  }
];

function loadPublications(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(PUBLICATIONS_FILE)) {
      fs.writeFileSync(PUBLICATIONS_FILE, JSON.stringify(SEED_PUBLICATIONS, null, 2), 'utf-8');
      return [...SEED_PUBLICATIONS];
    }
    const raw = fs.readFileSync(PUBLICATIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_PUBLICATIONS];
  } catch {
    return [...SEED_PUBLICATIONS];
  }
}

function savePublications(items: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(PUBLICATIONS_FILE, JSON.stringify(items.slice(0, 100), null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save publications:', err);
  }
}

let publicationsStore = loadPublications();

const ALLOWED_TYPES = new Set(['parse', 'rule', 'quiz']);
const ALLOWED_GRADES = new Set(['all', '1am', '2am', '3am', '4am']);
const ALLOWED_ROLES = new Set(['تلميذ', 'أستاذ']);

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

app.get('/api/publications', (req, res) => {
  const grade = typeof req.query.grade === 'string' ? req.query.grade : 'all';
  const type = typeof req.query.type === 'string' ? req.query.type : 'all';

  let list = publicationsStore;
  if (grade !== 'all' && ALLOWED_GRADES.has(grade)) {
    list = list.filter((p) => p.grade === grade || p.grade === 'all');
  }
  if (type !== 'all' && ALLOWED_TYPES.has(type)) {
    list = list.filter((p) => p.type === type);
  }
  res.json({ publications: list });
});

app.post('/api/publications', (req, res) => {
  try {
    const body = req.body || {};
    const type = cleanStr(body.type, 20);
    const title = cleanStr(body.title, 160);
    const authorName = cleanStr(body.authorName, 60) || 'تلميذ مجتهد';
    const authorRole = ALLOWED_ROLES.has(body.authorRole) ? body.authorRole : 'تلميذ';
    const grade = ALLOWED_GRADES.has(body.grade) ? body.grade : 'all';

    if (!ALLOWED_TYPES.has(type)) {
      return res.status(400).json({ error: 'نوع المنشور غير صالح.' });
    }
    if (!title || title.length < 3) {
      return res.status(400).json({ error: 'يرجى كتابة عنوان واضح للمنشور (3 أحرف على الأقل).' });
    }

    const rawContent = typeof body.content === 'object' && body.content !== null ? body.content : {};
    const sanitizedContent: Record<string, any> = {};

    if (rawContent.sentence) sanitizedContent.sentence = cleanStr(rawContent.sentence, 300);
    if (rawContent.summary) sanitizedContent.summary = cleanStr(rawContent.summary, 1200);
    if (rawContent.goldenRule) sanitizedContent.goldenRule = cleanStr(rawContent.goldenRule, 400);

    if (type === 'parse') {
      if (!sanitizedContent.sentence) {
        return res.status(400).json({ error: 'يرجى إدخال الجملة المراد نشر إعرابها.' });
      }
      if (rawContent.parseData && typeof rawContent.parseData === 'object' && Array.isArray(rawContent.parseData.words)) {
        sanitizedContent.parseData = {
          sentenceVocalized: cleanStr(rawContent.parseData.sentenceVocalized, 300) || sanitizedContent.sentence,
          sentenceType: cleanStr(rawContent.parseData.sentenceType, 100) || 'جملة عربية',
          generalMeaning: cleanStr(rawContent.parseData.generalMeaning, 300),
          words: rawContent.parseData.words.slice(0, 30).map((w: any) => ({
            word: cleanStr(w?.word, 60),
            tokenType: cleanStr(w?.tokenType, 40),
            role: cleanStr(w?.role, 160),
            state: cleanStr(w?.state, 60),
            mark: cleanStr(w?.mark, 120),
            explanation: cleanStr(w?.explanation, 300),
            pedagogicalTip: cleanStr(w?.pedagogicalTip, 200),
          })),
          clauses: Array.isArray(rawContent.parseData.clauses)
            ? rawContent.parseData.clauses.slice(0, 10).map((c: any) => ({
                clause: cleanStr(c?.clause, 160),
                type: cleanStr(c?.type, 80),
                position: cleanStr(c?.position, 160),
                reason: cleanStr(c?.reason, 200),
              }))
            : [],
          goldenRule: cleanStr(rawContent.parseData.goldenRule, 300) || sanitizedContent.goldenRule || '',
        };
      } else {
        sanitizedContent.parseData = generateHeuristicParse(sanitizedContent.sentence);
      }
    }

    if (type === 'rule') {
      if (!sanitizedContent.summary) {
        return res.status(400).json({ error: 'يرجى كتابة شرح القاعدة قبل النشر.' });
      }
    }

    if (type === 'quiz') {
      const question = cleanStr(rawContent.question, 300);
      const options = Array.isArray(rawContent.options)
        ? rawContent.options.map((o: unknown) => cleanStr(o, 120)).filter(Boolean).slice(0, 4)
        : [];
      const correctAnswer = Number.isInteger(rawContent.correctAnswer) ? rawContent.correctAnswer : 0;
      const explanation = cleanStr(rawContent.explanation, 400);

      if (!question || options.length < 2) {
        return res.status(400).json({ error: 'يرجى كتابة نص السؤال وخيارين على الأقل.' });
      }
      sanitizedContent.question = question;
      sanitizedContent.options = options;
      sanitizedContent.correctAnswer = Math.max(0, Math.min(correctAnswer, options.length - 1));
      sanitizedContent.explanation = explanation || 'تأكد من مراجعة القاعدة النحوية المرتبطة بالسؤال.';
    }

    const newPublication = {
      id: `pub-${crypto.randomUUID().slice(0, 8)}`,
      type,
      title,
      authorName,
      authorRole,
      grade,
      createdAt: new Date().toISOString(),
      likes: 1,
      content: sanitizedContent,
    };

    publicationsStore = [newPublication, ...publicationsStore];
    savePublications(publicationsStore);

    return res.status(201).json({ publication: newPublication });
  } catch (error) {
    console.error('Publish error:', error);
    return res.status(500).json({ error: 'حدث خطأ أثناء حفظ المنشور.' });
  }
});

app.post('/api/publications/:id/like', (req, res) => {
  const id = cleanStr(req.params.id, 60);
  const idx = publicationsStore.findIndex((p) => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'المنشور غير موجود.' });
  }
  publicationsStore[idx] = {
    ...publicationsStore[idx],
    likes: (publicationsStore[idx].likes || 0) + 1,
  };
  savePublications(publicationsStore);
  return res.json({ likes: publicationsStore[idx].likes });
});

// Setup Vite development server or static file serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Al-Mahir Grammar App running on port ${PORT}`);
  });
}

startServer();
