import React, { useState } from 'react';
import {
  Brain,
  Code2,
  GitBranch,
  Database,
  Layers,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  HelpCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface AiFoundationLabProps {
  onNavigateTab?: (tab: string) => void;
}

type SubTab = 'basics' | 'typesAndCases' | 'quiz';

const PSEUDOCODE_STEPS = [
  {
    step: '1. 알고리즘 (Algorithm)',
    subtitle: '문제를 해결하는 명확한 절차와 순서',
    badge: '생각·절차 설계',
    color: 'border-blue-200 bg-blue-50/50 text-blue-950',
    content: `① 사용자의 시험 점수를 입력받는다.
② 점수가 60점 이상인지 비교하여 판단한다.
③ 60점 이상이면 "합격", 아니면 "불합격"을 화면에 출력한다.`,
    note: '어떤 프로그래밍 언어를 쓰기 전에 머릿속으로 세우는 문제 해결 절차입니다.',
  },
  {
    step: '2. 의사코드 (Pseudocode)',
    subtitle: '사람이 읽고 이해하기 쉽게 자연어 + 코드 형식으로 적은 설계문',
    badge: '가짜 코드 · 설계',
    color: 'border-violet-200 bg-violet-50/50 text-violet-950',
    content: `점수 <- 키보드 입력 받기
만약 점수 >= 60 이면:
    출력("합격")
아니면:
    출력("불합격")`,
    note: '실제 컴퓨터가 바로 실행하지는 못하지만, 팀원과 아이디어를 공유하고 코딩으로 옮기기 전에 논리를 검증할 때 씁니다.',
  },
  {
    step: '3. 코딩 (Coding) · 프로그램',
    subtitle: '의사코드를 실제 파이썬 문법으로 번역해 실행 가능한 프로그램을 완성',
    badge: '실제 코드 작성',
    color: 'border-emerald-200 bg-emerald-50/50 text-emerald-950',
    content: `score = int(input("점수 입력: "))
if score >= 60:
    print("합격")
else:
    print("불합격")`,
    note: '이렇게 파이썬 문법으로 작성하여 컴퓨터가 실행할 수 있게 만든 결과물이 바로 "프로그램(Program)"입니다.',
  },
];

const ML_FIVE_TYPES = [
  {
    id: 'classification',
    name: '분류, 예측',
    tag: '종류 나누기, 예측하기',
    summary: '분류는 주어진 데이터를 미리 정의된 여러 그룹 중 하나로 나누는 것을 말하며, 예측은 미래의 값을 추정하거나 알려지지 않은 데이터의 값을 결정하는 것을 말한다.',
    examples: ['스팸 메일 vs 정상 메일 구분', '강아지 사진 vs 고양이 사진 구분', '주택 가격을 예측하는 것', '날씨 예상'],
    accent: 'border-blue-200 bg-blue-50/50 text-blue-950',
  },
  {
    id: 'prediction',
    name: '인식',
    tag: '인식하기',
    summary: '인식은 이미지, 음성, 텍스트를 인식하고 이해하는 것을 말한다.',
    examples: ['지능형 스피커가 나의 말을 이해하는 것', '얼굴을 보고 감정 상태를 아는 것'],
    accent: 'border-emerald-200 bg-emerald-50/50 text-emerald-950',
  },
  {
    id: 'clustering',
    name: '군집 (Clustering)',
    tag: '끼리끼리 묶기',
    summary: '군집은 비슷한 특성을 가진 데이터를 같은 그룹으로 묶는 과정을 말한다.',
    examples: ['비슷한 성향 나누기', '비슷한 주제의 뉴스 기사 모으기'],
    accent: 'border-amber-200 bg-amber-50/50 text-amber-950',
  },
  {
    id: 'nlp',
    name: '자연어 처리 (NLP)',
    tag: '말과 글 이해',
    summary: '자연어 처리는 기계가 인간의 언어를 이해하고 처리할 수 있고록 하는 것을 말한다.',
    examples: ['파파고 같은 자동 번역', 'AI 음성 비서 질문 알아듣기', '문장을 새로운 느낌으로 변형'],
    accent: 'border-violet-200 bg-violet-50/50 text-violet-950',
  },
  {
    id: 'generation',
    name: '생성 (Generation)',
    tag: '새로 만들기',
    summary: '생성은 새로운 데이터나 콘텐츠를 만들어 내는 과정을 말한다.',
    examples: ['새로운 일러스트·사진 그리기', '음성 생성', '작곡 및 짧은 영상 만들기'],
    accent: 'border-rose-200 bg-rose-50/50 text-rose-950',
  },
];

const ML_CASE_STUDIES = [
  {
    id: 'recommend',
    title: '추천 시스템',
    mlType: '분류 · 군집 · 예측',
    input: '시청 기록, 좋아요, 장바구니·구매 이력',
    desc: '사용자가 과거에 본 영화나 제품, 클릭한 광고 등의 데이터를 학습하여, 그 사용자가 좋아할 만한 새로운 콘텐츠나 제품을 추천한다.',
  },
  {
    id: 'image',
    title: '이미지 인식',
    mlType: '분류 · 예측 · 인식',
    input: '사진·카메라 영상 픽셀 데이터',
    desc: '수많은 이미지 데이터를 학습하여 새로운 이미지에서 사물이나 얼굴, 장면 등을 인식하고 분류한다.',
  },
  {
    id: 'translate',
    title: '기계 번역',
    mlType: '자연어 처리 · 생성',
    input: '한국어·영어 등 다국어 문장 쌍 데이터',
    desc: '두 언어 간의 번역된 대량의 텍스트 데이터를 학습하여 새로운 문장을 번역한다.',
  },
  {
    id: 'medical',
    title: '의료진 진단 및 이미지 분석',
    mlType: '인식 · 분류 · 예측 · 군집',
    input: 'X-ray, CT, MRI 의료 영상 및 환자 진료 기록',
    desc: '수많은 의료 이미지 데이터와 그에 대한 진단 정보를 학습하여, 새로운 환자의 이미지에서 질병의 특성을 자동으로 탐지하고 진단을 돕는다.',
  },
  {
    id: 'finance',
    title: '금융 및 주식 예측',
    mlType: '예측 · 분류',
    input: '과거 주가·환율 변동, 금융 데이터',
    desc: '과거의 금융 데이터, 주식 가격, 경제 지표 등을 학습하여, 미래의 금융 상황이나 주식의 가격을 예측한다.',
  },
  {
    id: 'agri-climate',
    title: '농업 및 기후변화',
    mlType: '예측 · 인식 · 군집 · 분류',
    input: '기온·습도·토양 센서, 위성·드론 작물 사진',
    desc: '대량의 이미지 데이터 등에서 패턴을 학습하고, 실시간으로 문제가 발생할 수 있는 지역을 예측하거나 탐지한다.',
  },
];

const FOUNDATION_QUIZ = [
  {
    q: '문제 해결을 위한 구체적인 절차와 순서를 뜻하는 용어는?',
    options: ['알고리즘 (Algorithm)', '데이터 라벨', '군집화', '기계 번역'],
    answer: '알고리즘 (Algorithm)',
    exp: '알고리즘은 문제를 해결하기 위해 정해진 논리적인 절차와 방법입니다.',
  },
  {
    q: '실제 프로그래밍 언어의 엄격한 문법 대신, 사람이 이해하기 쉽게 자연어와 코드 형태를 섞어 프로그램 흐름을 미리 설계한 것은?',
    options: ['의사코드 (Pseudocode)', '컴파일러', '추천 시스템', '불용어'],
    answer: '의사코드 (Pseudocode)',
    exp: '의사코드(가짜 코드)는 코딩 전 알고리즘의 논리를 사람이 읽기 쉽게 정리할 때 사용합니다.',
  },
  {
    q: '전통적인 프로그래밍과 달리 "기계학습(데이터 학습)"이 결과를 만들어내는 핵심 방식은?',
    options: [
      '데이터와 정답을 주면 컴퓨터가 스스로 규칙(패턴)을 학습한다',
      '사람이 모든 조건(if)을 일일이 손으로 100% 직접 입력한다',
      '데이터 없이 컴퓨터가 무작위로 답을 찍는다',
      '문법 오류를 무시하고 코드를 실행한다',
    ],
    answer: '데이터와 정답을 주면 컴퓨터가 스스로 규칙(패턴)을 학습한다',
    exp: '인간이 직접 규칙을 모두 짜는 기존 프로그래밍과 달리, 기계학습은 대량의 데이터로부터 컴퓨터가 스스로 규칙을 찾아 학습합니다.',
  },
  {
    q: '기계학습 6대 주요 유형 중 비슷한 특성을 가진 데이터를 같은 그룹으로 묶는 과정을 말하는 유형은?',
    options: ['군집 (Clustering)', '분류 (Classification)', '예측 (Prediction)', '인식 (Recognition)'],
    answer: '군집 (Clustering)',
    exp: '군집은 비슷한 특성을 가진 데이터를 같은 그룹으로 묶는 과정을 말합니다. (예: 비슷한 성향 나누기, 비슷한 주제의 뉴스 기사 모으기)',
  },
  {
    q: '이미지, 음성, 텍스트를 인식하고 이해하는 것을 말하며, 지능형 스피커가 말을 이해하거나 얼굴을 보고 감정 상태를 아는 데 쓰이는 기계학습 유형은?',
    options: ['인식', '군집 (Clustering)', '생성 (Generation)', '예측'],
    answer: '인식',
    exp: '인식은 이미지, 음성, 텍스트를 인식하고 이해하는 것을 말합니다.',
  },
  {
    q: '수많은 의료 이미지 데이터와 진단 정보를 학습하여, 새로운 환자의 이미지에서 질병의 특성을 자동으로 탐지하고 진단을 돕는 기계학습 적용 사례는?',
    options: [
      '의료진 진단 및 이미지 분석',
      '금융 및 주식 예측',
      '농업 및 기후변화',
      '추천 시스템',
    ],
    answer: '의료진 진단 및 이미지 분석',
    exp: '수많은 의료 이미지 데이터와 진단 정보를 학습해 새로운 환자의 이미지에서 질병 특성을 탐지·진단 보조하는 사례입니다.',
  },
];

export const AiFoundationLab: React.FC<AiFoundationLabProps> = ({ onNavigateTab }) => {
  const [subTab, setSubTab] = useState<SubTab>('basics');
  const [compareMode, setCompareMode] = useState<'human' | 'ml'>('ml');
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(ML_CASE_STUDIES[0].id);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const selectedCase =
    ML_CASE_STUDIES.find((c) => c.id === selectedCaseId) || ML_CASE_STUDIES[0];
  const safeQuizIdx = Math.min(Math.max(0, quizIdx), FOUNDATION_QUIZ.length - 1);
  const currentQuiz = FOUNDATION_QUIZ[safeQuizIdx];

  const handleAnswer = (opt: string) => {
    if (!currentQuiz || answers[safeQuizIdx]) return;
    const isOk = opt === currentQuiz.answer;
    setAnswers((prev) => ({ ...prev, [safeQuizIdx]: opt }));
    if (isOk) {
      setScore((prev) => prev + 1);
      try {
        confetti({ particleCount: 35, spread: 45, origin: { y: 0.7 } });
      } catch {
        // Ignore
      }
    }
  };

  const handleNext = () => {
    if (quizIdx < FOUNDATION_QUIZ.length - 1) {
      setQuizIdx((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setQuizIdx(0);
    setAnswers({});
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-3 pb-3 sm:pb-4 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Brain className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                프로그래밍 기초 · 인간과 기계학습 탐구실
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              사람과 AI가 배우는 방식의 차이, 알고리즘·의사코드·코딩, 그리고 기계학습의 5가지 유형과 6가지 활용 사례를 쉽게 정리합니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl self-start">
            {[
              { id: 'basics', label: '인간·프로그래밍·알고리즘' },
              { id: 'typesAndCases', label: '기계학습 유형·적용 사례' },
              { id: 'quiz', label: '개념 확인 퀴즈' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as SubTab)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap min-h-[36px] ${
                  subTab === t.id
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SUBTAB 1: BASICS */}
      {subTab === 'basics' && (
        <div className="space-y-4 sm:space-y-6">
          {/* 1. 인간과 기계학습의 차이 + 데이터 학습 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  1. 인간과 기계학습(데이터 학습)의 차이
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  인간이 경험과 직관으로 배우는 방식과 기계가 데이터 학습으로 규칙을 찾는 방식을 비교해 보세요.
                </p>
              </div>
              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg self-start">
                <button
                  onClick={() => setCompareMode('human')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                    compareMode === 'human'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  인간의 학습
                </button>
                <button
                  onClick={() => setCompareMode('ml')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors ${
                    compareMode === 'ml'
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  기계학습 (데이터 학습)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div
                className={`p-4 rounded-xl border transition-all ${
                  compareMode === 'human'
                    ? 'border-amber-300 bg-amber-50/60 ring-2 ring-amber-400/20'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="font-bold text-sm text-slate-900 mb-2">
                  인간의 학습 방식
                </div>
                <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                  <li>
                    • <strong>적은 경험으로도 이해:</strong> 사과를 몇 번만 봐도 새로운 품종의 사과를 직관적으로 구별합니다.
                  </li>
                  <li>
                    • <strong>감정·상식·창의성 활용:</strong> 맥락과 상식을 바탕으로 새로운 상황에 유연하게 적응합니다.
                  </li>
                  <li>
                    • <strong>한계:</strong> 수백만 건의 데이터를 한꺼번에 기억하거나 빠르고 일관되게 처리하는 데는 한계가 있습니다.
                  </li>
                </ul>
              </div>

              <div
                className={`p-4 rounded-xl border transition-all ${
                  compareMode === 'ml'
                    ? 'border-sky-300 bg-sky-50/60 ring-2 ring-sky-400/20'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="font-bold text-sm text-slate-900 mb-2">
                  기계학습 (Machine Learning)
                </div>
                <ul className="space-y-1.5 text-slate-700 leading-relaxed">
                  <li>
                    • <strong>데이터 학습 중심:</strong> 사람이 모든 규칙을 코드로 써주는 대신, 대량의 데이터를 입력받아 <strong>스스로 패턴과 규칙(모델)을 찾아 학습</strong>합니다.
                  </li>
                  <li>
                    • <strong>고속·대량 반복 처리:</strong> 수십만 장의 사진이나 수치 데이터를 지치지 않고 빠르게 계산합니다.
                  </li>
                  <li>
                    • <strong>한계:</strong> 학습 데이터가 부족하거나 편향되어 있으면 엉뚱한 결과를 내놓을 수 있습니다.
                  </li>
                </ul>
              </div>
            </div>

            {/* 데이터 학습 도식 */}
            <div className="p-4 rounded-xl bg-slate-900 text-white grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700 space-y-1">
                <div className="font-bold text-amber-300">기존 프로그래밍 (규칙 직접 입력)</div>
                <div className="font-mono text-slate-200">
                  데이터 + 사람이 만든 규칙(if문) ➔ 결과(답)
                </div>
              </div>
              <div className="p-3 rounded-lg bg-sky-950/80 border border-sky-700 space-y-1">
                <div className="font-bold text-sky-300">데이터 학습 / 기계학습</div>
                <div className="font-mono text-white">
                  대량의 데이터 + (정답) ➔ 컴퓨터가 규칙(모델) 도출!
                </div>
              </div>
            </div>
          </div>

          {/* 2. 프로그램, 프로그래밍, 코딩, 의사코드, 알고리즘 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                2. 프로그램 · 프로그래밍 · 코딩 · 의사코드 · 알고리즘의 관계
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                각 용어의 정확한 의미와 실제 문제 해결 단계에서 어떻게 이어지는지 확인해 보세요.
              </p>
            </div>

            {/* Concept Definitions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>프로그램 (Program)</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  컴퓨터가 일을 할 수 있도록 순서대로 적어 만든 <strong>완성된 실행 파일(앱이나 게임 등 결과물)</strong>입니다.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-indigo-600" />
                  <span>프로그래밍 (Programming)</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  문제를 분석하고 ➔ 해결 순서를 짜고 ➔ 코드를 쓰고 ➔ 오류를 고쳐 <strong>프로그램을 완성하는 전체 과정</strong>입니다.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>코딩 (Coding)</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  프로그래밍 과정 안에서, 생각한 해결 순서를 파이썬 같은 <strong>컴퓨터 언어 문법에 맞춰 직접 타자로 입력하는 작업</strong>입니다.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-violet-200 bg-violet-50/50 space-y-1">
                <div className="font-bold text-violet-950">의사코드 (Pseudocode)</div>
                <p className="text-slate-700 leading-relaxed">
                  진짜 코딩을 하기 전에 <strong>사람이 읽기 쉽게 우리말과 코드 느낌을 섞어 메모해 보는 '가짜 설계 코드'</strong>입니다. (연습장 설계도!)
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 space-y-1">
                <div className="font-bold text-blue-950">알고리즘 (Algorithm)</div>
                <p className="text-slate-700 leading-relaxed">
                  문제를 풀기 위한 <strong>명확한 단계별 순서(요리 레시피)</strong>입니다. 시작부터 끝까지 차례대로 따라가면 답이 나옵니다.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/50 space-y-1">
                <div className="font-bold text-sky-950 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-sky-600" />
                  <span>데이터 학습 (Data Learning)</span>
                </div>
                <p className="text-slate-700 leading-relaxed">
                  사람이 규칙을 하나하나 적지 않고, <strong>많은 예시 자료를 컴퓨터에 보여줘 스스로 규칙을 터득하게 하는 과정</strong>입니다.
                </p>
              </div>
            </div>

            {/* Interactive Stepper: Algorithm -> Pseudocode -> Coding */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">
                  단계별 변화 체험하기 (클릭해서 비교):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PSEUDOCODE_STEPS.map((st, idx) => (
                    <button
                      key={st.step}
                      onClick={() => setSelectedStepIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors min-h-[36px] ${
                        selectedStepIdx === idx
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st.step}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`p-4 rounded-xl border space-y-2 ${PSEUDOCODE_STEPS[selectedStepIdx].color}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">{PSEUDOCODE_STEPS[selectedStepIdx].step}</span>
                  <span className="text-[11px] font-semibold text-slate-600">
                    {PSEUDOCODE_STEPS[selectedStepIdx].badge}
                  </span>
                </div>
                <p className="text-xs text-slate-700">{PSEUDOCODE_STEPS[selectedStepIdx].subtitle}</p>
                <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed">
                  {PSEUDOCODE_STEPS[selectedStepIdx].content}
                </pre>
                <p className="text-[11px] text-slate-700 font-medium">
                  핵심: {PSEUDOCODE_STEPS[selectedStepIdx].note}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: ML TYPES & CASE STUDIES */}
      {subTab === 'typesAndCases' && (
        <div className="space-y-4 sm:space-y-6">
          {/* 5 ML Types */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                1. 기계학습 6대 주요 유형 (분류,예측 · 인식 · 군집 · 자연어 처리 · 생성)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                기계학습으로 해결하는 문제의 성격에 따라 6가지 핵심 유형으로 구분할 수 있습니다.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {ML_FIVE_TYPES.map((t) => (
                <div key={t.id} className={`p-4 rounded-xl border space-y-2 ${t.accent}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm">{t.name}</span>
                    <span className="text-[11px] font-semibold opacity-80">{t.tag}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{t.summary}</p>
                  <div className="p-2.5 rounded-lg bg-white/80 border border-slate-200/70 space-y-1">
                    <div className="text-[11px] font-bold text-slate-700">대표 예시</div>
                    <ul className="text-[11px] text-slate-600 space-y-0.5">
                      {t.examples.map((ex) => (
                        <li key={ex}>• {ex}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 6 Case Studies */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                2. 우리 삶 속 기계학습 6대 적용 사례 탐구
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                아래 분야를 눌러 각 적용 사례에서 어떤 입력 데이터와 기계학습 유형이 쓰이는지 살펴보세요.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ML_CASE_STUDIES.map((cs) => {
                const isSelected = cs.id === selectedCase.id;
                return (
                  <button
                    key={cs.id}
                    onClick={() => setSelectedCaseId(cs.id)}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-all min-h-[48px] ${
                      isSelected
                        ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cs.title}
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                <h4 className="text-base font-extrabold text-slate-900">{selectedCase.title}</h4>
                <span className="text-[11px] font-semibold text-sky-700">
                  관련 유형: {selectedCase.mlType}
                </span>
              </div>
              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">{selectedCase.desc}</p>
              <div className="p-3 rounded-lg bg-white border border-slate-200">
                <span className="font-bold text-slate-800">학습에 쓰이는 핵심 데이터: </span>
                <span className="text-slate-600">{selectedCase.input}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <span className="text-xs text-slate-500">
                다음 단계로 인공신경망과 퍼셉트론 원리를 이어서 살펴보세요.
              </span>
              {onNavigateTab && (
                <button
                  onClick={() => onNavigateTab('ann')}
                  className="px-3.5 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 min-h-[38px]"
                >
                  <span>인공신경망·딥러닝으로 이동</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: QUIZ */}
      {subTab === 'quiz' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-xs max-w-3xl mx-auto">
          {!finished ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  프로그래밍·AI 기초 확인 퀴즈
                </span>
                <span className="font-mono font-bold text-sky-600 tabular-nums">
                  {quizIdx + 1} / {FOUNDATION_QUIZ.length}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {currentQuiz.q}
              </h3>

              <div className="grid grid-cols-1 gap-2.5">
                {currentQuiz.options.map((opt) => {
                  const chosen = answers[quizIdx];
                  const isChosen = chosen === opt;
                  const isCorrect = opt === currentQuiz.answer;
                  let cls = 'bg-white border-slate-200 hover:border-sky-400 text-slate-800';
                  if (chosen) {
                    if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                    else if (isChosen) cls = 'bg-red-50 border-red-400 text-red-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                  return (
                    <button
                      key={opt}
                      onClick={() => handleAnswer(opt)}
                      disabled={Boolean(chosen)}
                      className={`p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 min-h-[48px] ${cls}`}
                    >
                      <span>{opt}</span>
                      {chosen && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {chosen && isChosen && !isCorrect && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {answers[quizIdx] && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <div className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-sky-600" />
                      해설
                    </div>
                    {currentQuiz.exp}
                  </div>
                  <button
                    onClick={handleNext}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <span>{quizIdx < FOUNDATION_QUIZ.length - 1 ? '다음 문제' : '결과 확인'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                {FOUNDATION_QUIZ.length}문제 중 {score}문제 정답!
              </h3>
              <button
                onClick={handleRestart}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>다시 풀기</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
