import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Layers, 
  FileCode, 
  Database, 
  Code2, 
  BookOpen, 
  Cpu, 
  Download 
} from 'lucide-react';
import { GRAMMAR_MODULES } from '../data/curriculumData';

interface BlueprintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BlueprintModal: React.FC<BlueprintModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'schema' | 'modules' | 'code'>('architecture');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const PYTHON_GEMINI_CODE = `# ==============================================================================
# تطبيق "الماهر في قواعد النحو" - خادم الإعراب الذكي بلغة بايثون (Python)
# الاعتماد على حزمة Google GenAI الرسمية: google-genai
# ==============================================================================

import os
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from typing import List, Optional

# 1. تهيئة عميل Gemini SDK باستخدام مفتاح البيئة
client = genai.Client(
    api_key=os.environ.get("GEMINI_API_KEY"),
    http_options={"headers": {"User-Agent": "aistudio-build"}}
)

# 2. تعريف مخطط البيانات الصارم للتحليل النحوي الموجه لتلاميذ التعليم المتوسط
class WordParseModel(BaseModel):
    word: str = Field(description="الكلمة مشكولة بالحركات التامة")
    tokenType: str = Field(description="نوع الكلمة (اسم، فعل ماض، مضارع، حرف، ضمير...)")
    morphology: Optional[str] = Field(description="الصيغة الصرفية (مفرد، مثنى، جمع، مبني للمجهول)")
    role: str = Field(description="الموقع الإعرابي الكامل والدقيق")
    state: str = Field(description="الحالة الإعرابية (مرفوع، منصوب، مجرور، مجزوم، مبني)")
    mark: str = Field(description="العلامة الإعرابية مع التعليل (الضمة، الفتحة، الياء...)")
    explanation: str = Field(description="شرح مبسط وواضح يفهمه طالب المرحلة المتوسطة")
    pedagogicalTip: Optional[str] = Field(description="نصيحة ذهبية لتجنب الخطأ الشائع")

class ClauseParseModel(BaseModel):
    clause: str = Field(description="الجملة الواقعة بين قوسين")
    type: str = Field(description="نوع الجملة (فعلية / اسمية / شبه جملة)")
    position: str = Field(description="المحل الإعرابي (في محل رفع خبر / نصب حال...)")
    reason: Optional[str] = Field(description="سبب استحقاق هذا المحل")

class SmartGrammarResponse(BaseModel):
    sentenceVocalized: str = Field(description="الجملة مشكولة بنسبة 100%")
    sentenceType: str = Field(description="نوع الجملة (اسمية، فعلية، منسوخة)")
    generalMeaning: str = Field(description="المعنى العام للجملة وفائدتها")
    words: List[WordParseModel] = Field(description="تحليل كل كلمة في الجملة")
    clauses: Optional[List[ClauseParseModel]] = Field(description="محل الجمل (خاص بـ 4 متوسط)")
    goldenRule: str = Field(description="قاعدة نحوية ذهبية مستنبطة من الجملة")

# 3. دالة التحليل النحوي التفاعلي (Interactive Parsing API)
def parse_arabic_sentence(sentence: str, grade_level: str = "4am") -> SmartGrammarResponse:
    system_instruction = f"""أنت معلم خبير في تدريس النحو واللغة العربية لمرحلة التعليم المتوسط (1AM إلى 4AM).
قم بإعراب الجملة التالية إعراباً نموذجياً مبسطاً ومشجعاً، مع تشكيل كل حرف تشكيلاً تاماً.
المستوى المستهدف: {grade_level}."""

    # استدعاء نموذج gemini-3.8-flash المعتمد للمهام النصية والتعليمية
    response = client.models.generate_content(
        model="gemini-3.8-flash",
        contents=f"أعرب الجملة التالية إعراباً تعليمياً شاملاً: {sentence}",
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=SmartGrammarResponse,
            temperature=0.2, # دقة عالية بدون خيال غير منضبط
        ),
    )
    
    # فك تشفير النتيجة بصيغة JSON المطابقة للنموذج
    return response.parsed

# تجربة عملية للدالة
if __name__ == "__main__":
    result = parse_arabic_sentence("قَرَأْتُ الكِتَابَ نِصْفَهُ", grade_level="4am")
    print(f"الجملة المشكولة: {result.sentenceVocalized}")
    for w in result.words:
        print(f"[{w.word}]: {w.role} ({w.mark}) - {w.explanation}")
`;

  const TYPESCRIPT_GEMINI_CODE = `// ==============================================================================
// تطبيق "الماهر في قواعد النحو" - كود Node.js / Express المعتمد على @google/genai
// ==============================================================================

import { GoogleGenAI, Type } from "@google/genai";
import express from "express";

const app = express();
app.use(express.json());

// تهيئة خادم Gemini بأمان في الطرف الخلفي حصراً (Server-Side Only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" }
  }
});

app.post("/api/parse", async (req, res) => {
  try {
    const { sentence, gradeLevel } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: \`أعرب الجملة التالية إعراباً تفصيلياً تعليمياً لتلميذ المتوسط: "\${sentence}"\`,
      config: {
        systemInstruction: "أنت خبير في تدريس النحو لتلاميذ المتوسط (1AM - 4AM). استخرج الإعراب الدقيق والمبسط.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentenceVocalized: { type: Type.STRING },
            sentenceType: { type: Type.STRING },
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  role: { type: Type.STRING },
                  state: { type: Type.STRING },
                  mark: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  pedagogicalTip: { type: Type.STRING }
                },
                required: ["word", "role", "mark", "explanation"]
              }
            },
            clauses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  clause: { type: Type.STRING },
                  position: { type: Type.STRING }
                }
              }
            },
            goldenRule: { type: Type.STRING }
          },
          required: ["sentenceVocalized", "sentenceType", "words", "goldenRule"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    res.status(500).json({ error: "فشل الإعراب بالذكاء الاصطناعي" });
  }
});
`;

  const JSON_SCHEMA_STRING = `{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AlMahirGrammarDataModel",
  "definitions": {
    "GradeLevel": {
      "type": "string",
      "enum": ["1am", "2am", "3am", "4am"]
    },
    "ParsingTableRow": {
      "type": "object",
      "properties": {
        "word": { "type": "string" },
        "role": { "type": "string" },
        "mark": { "type": "string" },
        "explanation": { "type": "string" },
        "color": { "type": "string" }
      },
      "required": ["word", "role", "mark", "explanation"]
    },
    "QuizQuestion": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "type": { "type": "string", "enum": ["mcq", "fill_in_the_blank", "parse_step"] },
        "sentenceContext": { "type": "string" },
        "question": { "type": "string" },
        "options": { "type": "array", "items": { "type": "string" } },
        "correctAnswer": { "type": "integer" },
        "explanation": { "type": "string" },
        "ruleReference": { "type": "string" },
        "xpReward": { "type": "integer" }
      },
      "required": ["id", "question", "options", "correctAnswer", "explanation", "xpReward"]
    },
    "GrammarModule": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "title": { "type": "string" },
        "grade": { "$ref": "#/definitions/GradeLevel" },
        "category": { "type": "string" },
        "shortSummary": { "type": "string" },
        "goldenRules": { "type": "array", "items": { "type": "string" } },
        "sections": { "type": "array" },
        "commonMistakes": { "type": "array" },
        "quizQuestions": { "type": "array", "items": { "$ref": "#/definitions/QuizQuestion" } }
      },
      "required": ["id", "title", "grade", "goldenRules", "sections", "quizQuestions"]
    }
  }
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Modal Top Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black font-cairo text-white">
                المخطط المعماري وهيكل البيانات وأكواد Gemini SDK
              </h2>
              <p className="text-xs text-slate-400">
                وثيقة التصميم الهندسي الكاملة لتطبيق «الماهر في قواعد النحو» لبيئات الويب وتطبيقات الهواتف (Flutter / React Native)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="bg-slate-100 p-2 border-b border-slate-200 flex gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'architecture'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>١. الهيكلية المعمارية وتصميم UI/UX</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'schema'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>٢. مخطط ومخطط البيانات (JSON Schema)</span>
          </button>

          <button
            onClick={() => setActiveTab('modules')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'modules'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>٣. محتوى الوحدتين (إنّ وأخواتها والبدل)</span>
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'code'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>٤. كود Gemini API (Python و TypeScript)</span>
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 text-xs sm:text-sm leading-relaxed">
          
          {/* TAB 1: ARCHITECTURE */}
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <h3 className="text-base font-bold text-emerald-950 mb-2 flex items-center gap-2 font-cairo">
                  <Layers className="w-5 h-5 text-emerald-700" />
                  <span>المعمارية التقنية الشاملة لتطبيق «الماهر» (System Architecture)</span>
                </h3>
                <p className="text-emerald-900 text-xs sm:text-sm leading-relaxed">
                  تم تصميم النظام بنمط <strong>Clean Architecture مع Offline-First</strong>، بحيث يعمل قسم الدروس والاختبارات بدون إنترنت عبر التخزين المحلي (SQLite / Hive / Room)، مع ربط سحابي آمن مع نموذج الذكاء الاصطناعي <strong>Gemini 3.8 Flash</strong> لتحليل الجمل الحرة في قسم الإعراب الذكي.
                </p>
              </div>

              {/* Wireframe & Layout Blueprint */}
              <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50 space-y-4">
                <h4 className="font-bold text-slate-900 text-sm font-cairo">
                  مخطط واجهات المستخدم وتجربة التلميذ (UI/UX Wireframe Guidelines):
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                    <span className="font-bold text-emerald-700 block">📱 الصفحة الرئيسية (Dashboard):</span>
                    <ul className="list-disc list-inside space-y-1 text-slate-600 text-xs">
                      <li>شريط علوي متفاعل يبرز شعلة الالتزام (Streak) ورصيد نقاط XP.</li>
                      <li>محدد المستوى الدراسي الدوار: (1AM - 2AM - 3AM - 4AM BEM).</li>
                      <li>بطاقات الدروس المصنفة ملونة بحسب المحاور (النواسخ، المنصوبات، التوابع).</li>
                      <li>زر عائم بارز (Floating Action) للإعراب الذكي السريع.</li>
                    </ul>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                    <span className="font-bold text-teal-700 block">⚡ قسم الإعراب التفاعلي (Interactive Parser):</span>
                    <ul className="list-disc list-inside space-y-1 text-slate-600 text-xs">
                      <li>حقل إدخال يدعم خط النسخ العربي مع أزرار تشكيل وتجارب جاهزة.</li>
                      <li>شريحة تفاعلية لكل كلمة (Clickable Word Chips) تعرض البطاقة الإعرابية فورياً.</li>
                      <li>جدول إعراب مدرسي متوافق 100% مع معايير ورقة امتحان شهادة التعليم المتوسط.</li>
                      <li>محل الجمل الواقعة بين قوسين (خاص بالسنة الرابعة متوسط).</li>
                    </ul>
                  </div>
                </div>

                {/* Cross-platform compatibility */}
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">
                    توافق الهواتف الذكية (Flutter / React Native Friendly):
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    تم هيكلة ملفات البيانات بصيغة JSON المعيارية، مما يتيح استيرادها مباشرة في تطبيقات Flutter (باستخدام <code>json_serializable</code>) أو React Native (عبر <code>TypeScript interfaces</code>) أو الويب دون أي تعديل في نموذج البيانات.
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: JSON SCHEMA */}
          {activeTab === 'schema' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm font-cairo">
                    مخطط البيانات المعياري JSON Schema لتخزين الوحدات والأسئلة
                  </h3>
                  <p className="text-xs text-slate-500">
                    يمكن استخدامه للتحقق من صحة البيانات (Data Validation) في أي قاعدة بيانات NoSQL أو JSON Store.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(JSON_SCHEMA_STRING, 'schema')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer"
                >
                  {copiedKey === 'schema' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>نسخ المخطط</span>
                </button>
              </div>

              <pre className="bg-slate-900 text-emerald-400 p-4 rounded-2xl text-xs overflow-x-auto font-mono direction-ltr text-left">
                {JSON_SCHEMA_STRING}
              </pre>
            </div>
          )}

          {/* TAB 3: SAMPLE MODULES */}
          {activeTab === 'modules' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm font-cairo">
                    بيانات الوحدتين المطلوبتين بصيغة JSON الجاهزة للدمج:
                  </h3>
                  <p className="text-xs text-slate-500">
                    وحدة «إنَّ وأخواتها» (السنة الثانية) + وحدة «البَدَلُ وَأَنْوَاعُهُ» (السنة الرابعة متوسط)
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(JSON.stringify(GRAMMAR_MODULES.slice(0, 2), null, 2), 'modules')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer"
                >
                  {copiedKey === 'modules' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>نسخ بيانات الوحدتين</span>
                </button>
              </div>

              <pre className="bg-slate-900 text-emerald-300 p-4 rounded-2xl text-xs overflow-x-auto max-h-96 font-mono direction-ltr text-left">
                {JSON.stringify(GRAMMAR_MODULES.slice(0, 2), null, 2)}
              </pre>
            </div>
          )}

          {/* TAB 4: CODE SNIPPETS */}
          {activeTab === 'code' && (
            <div className="space-y-6">
              
              {/* Python Code Snippet */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <h4 className="font-bold text-slate-900 text-sm font-cairo">
                      كود خادم الإعراب الذكي بلغة Python وحزمة Google GenAI الرسمية:
                    </h4>
                  </div>
                  <button
                    onClick={() => handleCopy(PYTHON_GEMINI_CODE, 'py_code')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
                  >
                    {copiedKey === 'py_code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>نسخ كود بايثون</span>
                  </button>
                </div>

                <pre className="bg-slate-900 text-emerald-300 p-4 rounded-2xl text-xs overflow-x-auto font-mono direction-ltr text-left max-h-80">
                  {PYTHON_GEMINI_CODE}
                </pre>
              </div>

              {/* TypeScript Code Snippet */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                    <h4 className="font-bold text-slate-900 text-sm font-cairo">
                      كود خادم الإعراب بلغة TypeScript / Node.js و Express:
                    </h4>
                  </div>
                  <button
                    onClick={() => handleCopy(TYPESCRIPT_GEMINI_CODE, 'ts_code')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
                  >
                    {copiedKey === 'ts_code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>نسخ كود TypeScript</span>
                  </button>
                </div>

                <pre className="bg-slate-900 text-teal-300 p-4 rounded-2xl text-xs overflow-x-auto font-mono direction-ltr text-left max-h-80">
                  {TYPESCRIPT_GEMINI_CODE}
                </pre>
              </div>

            </div>
          )}

        </div>

        {/* Modal Bottom Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            تطبيق «الماهر في قواعد النحو» | هندسة الأنظمة التعليمية التفاعلية
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            إغلاق المخطط
          </button>
        </div>

      </div>
    </div>
  );
};
