import React, { useState } from 'react';
import {
  NN_CONCEPT_CARDS,
  NN_SPEED_QUIZ_LIST,
  NNConceptCard,
} from '../data/neuralNetworkData';
import {
  Network,
  Layers,
  Zap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  HelpCircle,
  ArrowRight,
  Award,
  BookOpen,
  Sliders,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface NeuralNetworkLabProps {
  onNavigateTab?: (tab: string) => void;
}

type ArchMode = 'single' | 'mlp' | 'dnn';
type ActivationMode = 'step' | 'sigmoid' | 'relu';

export const NeuralNetworkLab: React.FC<NeuralNetworkLabProps> = ({ onNavigateTab }) => {
  const [activeTab, setActiveTab] = useState<'concepts' | 'speedQuiz'>('concepts');
  const [archMode, setArchMode] = useState<ArchMode>('mlp');

  // Interactive Perceptron Simulator State
  const [x1, setX1] = useState<number>(1);
  const [x2, setX2] = useState<number>(1);
  const [w1, setW1] = useState<number>(0.7);
  const [w2, setW2] = useState<number>(0.4);
  const [threshold, setThreshold] = useState<number>(0.8);
  const [activationMode, setActivationMode] = useState<ActivationMode>('step');

  const weightedSum = Number((x1 * w1 + x2 * w2).toFixed(2));
  const netInput = Number((weightedSum - threshold).toFixed(2));
  const activationOutput =
    activationMode === 'step'
      ? weightedSum >= threshold
        ? 1
        : 0
      : activationMode === 'sigmoid'
      ? Number((1 / (1 + Math.exp(-netInput * 2))).toFixed(3))
      : Math.max(0, netInput);

  // Speed Quiz State
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const safeQuizIdx = Math.min(Math.max(0, quizIdx), NN_SPEED_QUIZ_LIST.length - 1);
  const currentQuiz = NN_SPEED_QUIZ_LIST[safeQuizIdx];

  const safeConfetti = (opts: Parameters<typeof confetti>[0]) => {
    try {
      confetti(opts);
    } catch {
      // Ignore
    }
  };

  const handleAnswerQuiz = (choice: string) => {
    if (!currentQuiz || quizAnswers[safeQuizIdx]) return;
    const isCorrect = choice === currentQuiz.correctAnswer;
    setQuizAnswers((prev) => ({ ...prev, [safeQuizIdx]: choice }));
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
      safeConfetti({
        particleCount: 40,
        spread: 45,
        origin: { y: 0.7 },
      });
    }
  };

  const handleNextQuiz = () => {
    if (safeQuizIdx < NN_SPEED_QUIZ_LIST.length - 1) {
      setQuizIdx((prev) => prev + 1);
    } else {
      setQuizFinished(true);
      if (quizScore >= NN_SPEED_QUIZ_LIST.length * 0.8) {
        safeConfetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
        });
      }
    }
  };

  const handleRestartQuiz = () => {
    setQuizIdx(0);
    setQuizAnswers({});
    setQuizScore(0);
    setQuizFinished(false);
  };

  const accentClasses: Record<
    NNConceptCard['accent'],
    { card: string; badge: string; tip: string }
  > = {
    blue: {
      card: 'border-blue-200 bg-blue-50/40',
      badge: 'bg-blue-100 text-blue-800',
      tip: 'bg-blue-50 border-blue-200 text-blue-900',
    },
    indigo: {
      card: 'border-indigo-200 bg-indigo-50/40',
      badge: 'bg-indigo-100 text-indigo-800',
      tip: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    },
    emerald: {
      card: 'border-emerald-200 bg-emerald-50/40',
      badge: 'bg-emerald-100 text-emerald-800',
      tip: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    },
    amber: {
      card: 'border-amber-200 bg-amber-50/40',
      badge: 'bg-amber-100 text-amber-800',
      tip: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    violet: {
      card: 'border-violet-200 bg-violet-50/40',
      badge: 'bg-violet-100 text-violet-800',
      tip: 'bg-violet-50 border-violet-200 text-violet-900',
    },
    rose: {
      card: 'border-rose-200 bg-rose-50/40',
      badge: 'bg-rose-100 text-rose-800',
      tip: 'bg-rose-50 border-rose-200 text-rose-900',
    },
    cyan: {
      card: 'border-cyan-200 bg-cyan-50/40',
      badge: 'bg-cyan-100 text-cyan-800',
      tip: 'bg-cyan-50 border-cyan-200 text-cyan-900',
    },
    teal: {
      card: 'border-teal-200 bg-teal-50/40',
      badge: 'bg-teal-100 text-teal-800',
      tip: 'bg-teal-50 border-teal-200 text-teal-900',
    },
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
                <Network className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                인공신경망(ANN) · 퍼셉트론 · 딥러닝 연구소
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              인공신경망의 구조(입력층·가중치·은닉층·출력층)와 퍼셉트론, ReLU vs Sigmoid, 딥러닝 활용 분야까지 쉽게 정리합니다.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto self-start">
            <button
              onClick={() => setActiveTab('concepts')}
              className={`px-2.5 sm:px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 min-h-[38px] whitespace-nowrap ${
                activeTab === 'concepts'
                  ? 'bg-white text-violet-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>구조 · 핵심 개념</span>
            </button>
            <button
              onClick={() => setActiveTab('speedQuiz')}
              className={`px-2.5 sm:px-3 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 min-h-[38px] whitespace-nowrap ${
                activeTab === 'speedQuiz'
                  ? 'bg-white text-amber-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>1초 판별 퀴즈</span>
            </button>
          </div>
        </div>

        {/* AI > ML > ANN > DL Hierarchy Pill Bar */}
        <div className="p-3 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="font-semibold text-slate-300">개념 포함 관계:</span>
          <span className="px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 font-bold">
            인공지능 (AI)
          </span>
          <span className="text-slate-400">⊃</span>
          <span className="px-2.5 py-1 rounded-md bg-blue-900/70 border border-blue-700 font-bold text-blue-200">
            기계학습 (ML)
          </span>
          <span className="text-slate-400">⊃</span>
          <span className="px-2.5 py-1 rounded-md bg-violet-800/80 border border-violet-500 font-bold text-violet-100">
            인공신경망 (ANN)
          </span>
          <span className="text-slate-400">⊃</span>
          <span className="px-2.5 py-1 rounded-md bg-teal-600 border border-teal-400 font-extrabold text-white">
            딥러닝 (심층 신경망 DNN 기반)
          </span>
        </div>
      </div>

      {/* TAB 1: CONCEPTS + INTERACTIVE SIMULATOR */}
      {activeTab === 'concepts' && (
        <div className="space-y-4 sm:space-y-6">
          {/* 1. Architecture Evolution Comparison */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  1. 퍼셉트론 → 다층 퍼셉트론(MLP) → 심층 신경망(DNN) 구조 비교
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  버튼을 눌러 은닉층이 늘어날수록 신경망 구조가 어떻게 발전하는지 확인하세요.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'single', label: '단층 퍼셉트론' },
                  { id: 'mlp', label: '다층 퍼셉트론 (MLP)' },
                  { id: 'dnn', label: '심층 신경망 (DNN) · 딥러닝' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setArchMode(m.id as ArchMode)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      archMode === m.id
                        ? 'bg-violet-600 text-white border-violet-700 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Layer Diagram */}
            <div className="p-3 sm:p-6 rounded-xl bg-slate-50 border border-slate-200 overflow-x-auto">
              <div className="sm:hidden text-[10px] text-slate-400 text-center mb-2">
                ← 화면이 좁으면 좌우로 밀어서 신경망 전체 구조를 확인하세요 →
              </div>
              <div className="flex items-center justify-between gap-2.5 sm:gap-4 min-w-[400px] max-w-3xl mx-auto">
                {/* Input Layer */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    입력층 (Input)
                  </span>
                  <div className="flex flex-col gap-2.5">
                    {['x₁', 'x₂', 'x₃'].map((n) => (
                      <div
                        key={n}
                        className="w-11 h-11 rounded-full bg-emerald-500 text-white font-bold text-xs flex items-center justify-center shadow-xs border-2 border-emerald-200"
                      >
                        {n}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weights arrow */}
                <div className="flex flex-col items-center text-[10px] font-bold text-amber-700 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300">
                    가중치 (w) 곱하기
                  </span>
                  <span className="text-slate-400 text-lg leading-none mt-1">→</span>
                </div>

                {/* Hidden Layer(s) */}
                {archMode === 'single' && (
                  <div className="flex flex-col items-center gap-1 px-4 py-6 rounded-xl border-2 border-dashed border-slate-300 bg-white/70 text-center">
                    <span className="text-xs font-bold text-slate-500">은닉층 없음</span>
                    <span className="text-[11px] text-slate-400">
                      입력층이 출력층에 직접 연결됨
                    </span>
                  </div>
                )}

                {archMode === 'mlp' && (
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <span className="px-2.5 py-0.5 rounded bg-violet-100 text-violet-800 text-[11px] font-bold">
                      은닉층 1개 (Hidden)
                    </span>
                    <div className="flex flex-col gap-2">
                      {['h₁', 'h₂', 'h₃', 'h₄'].map((n) => (
                        <div
                          key={n}
                          className="w-10 h-10 rounded-full bg-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs border-2 border-violet-200"
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {archMode === 'dnn' && (
                  <div className="flex items-center gap-3 shrink-0">
                    {['은닉층 1', '은닉층 2', '은닉층 3'].map((layerTitle, lIdx) => (
                      <React.Fragment key={layerTitle}>
                        <div className="flex flex-col items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-violet-100 text-violet-800 text-[10px] font-bold">
                            {layerTitle}
                          </span>
                          <div className="flex flex-col gap-2">
                            {[1, 2, 3, 4].map((nodeNum) => (
                              <div
                                key={nodeNum}
                                className="w-9 h-9 rounded-full bg-violet-600 text-white font-bold text-[11px] flex items-center justify-center shadow-xs border-2 border-violet-200"
                              >
                                h{lIdx + 1}
                              </div>
                            ))}
                          </div>
                        </div>
                        {lIdx < 2 && <span className="text-slate-400 font-bold">→</span>}
                      </React.Fragment>
                    ))}
                  </div>
                )}

                {/* Activation arrow */}
                <div className="flex flex-col items-center text-[10px] font-bold text-cyan-800 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-cyan-100 border border-cyan-300">
                    활성화 함수
                  </span>
                  <span className="text-slate-400 text-lg leading-none mt-1">→</span>
                </div>

                {/* Output Layer */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span className="px-2.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[11px] font-bold">
                    출력층 (Output)
                  </span>
                  <div className="flex flex-col gap-3">
                    {['y₁', 'y₂'].slice(0, archMode === 'single' ? 1 : 2).map((n) => (
                      <div
                        key={n}
                        className="w-11 h-11 rounded-full bg-rose-500 text-white font-bold text-xs flex items-center justify-center shadow-xs border-2 border-rose-200"
                      >
                        {n}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                {archMode === 'single' && (
                  <>
                    <strong className="text-slate-900">단층 퍼셉트론:</strong> 입력층과 출력층만 존재하며 은닉층이 없습니다. 단순한 직선 분류는 가능하지만 복잡한 비선형 문제(예: XOR 문제)는 풀 수 없습니다.
                  </>
                )}
                {archMode === 'mlp' && (
                  <>
                    <strong className="text-violet-800">다층 퍼셉트론 (MLP, Multi-Layer Perceptron):</strong> 입력층과 출력층 사이에 <strong>은닉층을 1개 이상</strong> 추가한 신경망입니다. 은닉층이 추가되면서 단층 퍼셉트론으로 풀지 못했던 복잡한 비선형 문제도 해결할 수 있습니다.
                  </>
                )}
                {archMode === 'dnn' && (
                  <>
                    <strong className="text-teal-800">심층 신경망 (DNN)과 딥러닝 (Deep Learning):</strong> 입력층과 출력층 사이에 <strong>은닉층을 여러 개 깊게</strong> 쌓은 신경망을 <strong>심층 신경망(DNN)</strong>이라고 하며, 이 심층 신경망을 이용해 데이터로부터 스스로 특징을 추출하며 학습하는 방법을 <strong>딥러닝</strong>이라고 합니다.
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 2. Interactive Perceptron Weight + Activation Simulator */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  2. 퍼셉트론 직접 계산 체험기 (입력 × 가중치 → 활성화 함수 → 출력)
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium">활성화 함수:</span>
                <button
                  onClick={() => setActivationMode('step')}
                  className={`px-2.5 py-1.5 rounded-md font-bold border min-h-[34px] ${
                    activationMode === 'step'
                      ? 'bg-cyan-600 text-white border-cyan-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  계단 함수 (0 또는 1)
                </button>
                <button
                  onClick={() => setActivationMode('sigmoid')}
                  className={`px-2.5 py-1.5 rounded-md font-bold border min-h-[34px] ${
                    activationMode === 'sigmoid'
                      ? 'bg-cyan-600 text-white border-cyan-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Sigmoid (0~1 S자)
                </button>
                <button
                  onClick={() => setActivationMode('relu')}
                  className={`px-2.5 py-1.5 rounded-md font-bold border min-h-[34px] ${
                    activationMode === 'relu'
                      ? 'bg-cyan-600 text-white border-cyan-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  ReLU (0 이상 통과)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-xs">
              {/* Inputs & Weights Controls */}
              <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-800">① 입력층 신호 & 가중치 조절</div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-emerald-700">입력 x₁ (예: 공부 여부)</span>
                    <button
                      onClick={() => setX1(x1 === 1 ? 0 : 1)}
                      className={`px-2 py-0.5 rounded font-mono font-bold ${
                        x1 === 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {x1}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-amber-700 font-semibold">가중치 w₁:</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={w1}
                      onChange={(e) => setW1(Number(e.target.value))}
                      className="flex-1 accent-amber-500"
                    />
                    <span className="font-mono font-bold w-8 text-right">{w1.toFixed(1)}</span>
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <div className="flex justify-between">
                    <span className="font-semibold text-emerald-700">입력 x₂ (예: 과제 제출)</span>
                    <button
                      onClick={() => setX2(x2 === 1 ? 0 : 1)}
                      className={`px-2 py-0.5 rounded font-mono font-bold ${
                        x2 === 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {x2}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-amber-700 font-semibold">가중치 w₂:</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={w2}
                      onChange={(e) => setW2(Number(e.target.value))}
                      className="flex-1 accent-amber-500"
                    />
                    <span className="font-mono font-bold w-8 text-right">{w2.toFixed(1)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                  <span className="text-slate-700 font-semibold">기준(임계값 θ):</span>
                  <input
                    type="range"
                    min="0.2"
                    max="1.8"
                    step="0.1"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="flex-1 accent-cyan-600"
                  />
                  <span className="font-mono font-bold w-8 text-right">{threshold.toFixed(1)}</span>
                </div>
              </div>

              {/* Calculation Pipeline */}
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2 text-center">
                <div className="font-bold text-amber-900">② 가중합 + 활성화 함수 계산</div>
                <div className="p-2.5 rounded-lg bg-white border border-amber-200 font-mono text-[11px] text-slate-800">
                  ({x1} × {w1.toFixed(1)}) + ({x2} × {w2.toFixed(1)}) ={' '}
                  <strong className="text-amber-700 text-sm">{weightedSum}</strong>
                </div>
                <div className="text-[11px] text-slate-600">
                  {activationMode === 'step' ? (
                    <>
                      가중합(<strong>{weightedSum}</strong>)이 임계값(<strong>{threshold.toFixed(1)}</strong>) 이상이면 <strong>1</strong>, 미만이면 <strong>0</strong> 출력
                    </>
                  ) : activationMode === 'sigmoid' ? (
                    <>
                      Sigmoid(가중합 − θ): 0과 1 사이의 S자 확률값 = <strong>{activationOutput}</strong>
                    </>
                  ) : (
                    <>
                      ReLU(가중합 − θ): max(0, {netInput.toFixed(2)}) = <strong>{activationOutput}</strong>
                    </>
                  )}
                </div>
              </div>

              {/* Final Output */}
              <div
                className={`p-5 rounded-xl border-2 text-center space-y-1.5 transition-colors ${
                  activationOutput > 0
                    ? 'bg-emerald-50 border-emerald-400'
                    : 'bg-slate-100 border-slate-300'
                }`}
              >
                <div className="text-[11px] font-bold text-slate-500">③ 출력층 최종 결과</div>
                <div
                  className={`text-3xl font-black font-mono ${
                    activationOutput > 0 ? 'text-emerald-700' : 'text-slate-600'
                  }`}
                >
                  {activationOutput}
                </div>
                <div className="text-xs font-bold text-slate-700">
                  {activationOutput > 0 ? '활성화됨 (신호 전달 O)' : '비활성화 (신호 차단 X)'}
                </div>
              </div>
            </div>
          </div>

          {/* 3. TensorFlow Playground Experiment: ReLU vs Sigmoid */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                3. 텐서플로 플레이그라운드(TensorFlow Playground) 실험: ReLU vs Sigmoid 차이
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                수업 시간에 만져보는 <strong>텐서플로 플레이그라운드</strong>에서 자주 고르는 두 가지 스위치(활성화 함수)를 쉽게 비교해 보세요.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Sigmoid Card */}
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-amber-950">Sigmoid (시그모이드)</span>
                  <span className="font-mono text-[11px] font-bold text-amber-800">결과: 0 ~ 1 사이</span>
                </div>
                <div className="bg-white rounded-lg border border-amber-200 p-2 flex justify-center">
                  <svg viewBox="0 0 180 76" className="w-44 h-18">
                    <line x1="10" y1="64" x2="170" y2="64" stroke="#cbd5e1" strokeWidth="1" />
                    <line x1="90" y1="8" x2="90" y2="68" stroke="#cbd5e1" strokeWidth="1" />
                    <path
                      d="M 18 62 C 62 62, 74 38, 90 38 C 106 38, 118 14, 162 14"
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <text x="95" y="16" fontSize="9" fill="#64748b">1</text>
                    <text x="95" y="61" fontSize="9" fill="#64748b">0</text>
                  </svg>
                </div>
                <ul className="text-slate-700 space-y-1 leading-relaxed">
                  <li>• <strong>한 줄 요약:</strong> 아무리 큰 숫자나 작은 숫자가 와도 <strong>0과 1 사이의 완만한 S자 곡선</strong>으로 꾹 눌러서 내보냅니다.</li>
                  <li>• <strong>좋은 점:</strong> 결과가 0~1 사이여서 "합격일 확률 85%(0.85)"처럼 <strong>예/아니오 확률</strong>을 표현하기 딱 좋습니다.</li>
                  <li>• <strong>아쉬운 점(차이점):</strong> 층을 너무 많이 쌓으면 양쪽 끝에서 신호 변화가 너무 작아져(<strong>기울기 소실</strong>) 공부가 느려집니다.</li>
                </ul>
              </div>

              {/* ReLU Card */}
              <div className="p-4 rounded-xl border border-cyan-200 bg-cyan-50/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-cyan-950">ReLU (렐루)</span>
                  <span className="font-mono text-[11px] font-bold text-cyan-800">결과: 음수는 0, 양수는 그대로</span>
                </div>
                <div className="bg-white rounded-lg border border-cyan-200 p-2 flex justify-center">
                  <svg viewBox="0 0 180 76" className="w-44 h-18">
                    <line x1="10" y1="60" x2="170" y2="60" stroke="#cbd5e1" strokeWidth="1" />
                    <line x1="90" y1="8" x2="90" y2="68" stroke="#cbd5e1" strokeWidth="1" />
                    <path
                      d="M 18 60 L 90 60 L 154 12"
                      fill="none"
                      stroke="#0891b2"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text x="95" y="18" fontSize="9" fill="#64748b">y = x (0보다 클 때)</text>
                    <text x="22" y="53" fontSize="9" fill="#64748b">0 (0 이하)</text>
                  </svg>
                </div>
                <ul className="text-slate-700 space-y-1 leading-relaxed">
                  <li>• <strong>한 줄 요약:</strong> 아주 단순해요! <strong>0 이하면 무조건 0으로 끄고, 0보다 크면 들어온 숫자 그대로</strong> 통과시킵니다.</li>
                  <li>• <strong>좋은 점:</strong> 계산이 엄청 간단해서 학습 속도가 빠르고, 층이 깊어져도 신호가 잘 사라지지 않습니다(기울기 소실 방지).</li>
                  <li>• <strong>어디에 쓰나요?:</strong> 요즘 딥러닝 <strong>은닉층의 기본(표준) 활성화 함수</strong>로 가장 많이 선택합니다.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* 4. Deep Learning 4 Application Fields */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                4. 딥러닝(Deep Learning) 주요 활용 분야 4가지
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                심층 신경망 기반 딥러닝이 실제로 활약하는 4대 핵심 영역입니다.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 space-y-1">
                <div className="font-extrabold text-blue-950">① 컴퓨터 비전</div>
                <p className="text-slate-600 leading-relaxed">
                  사진·동영상에서 사물, 얼굴, 글자, 보행자를 인식하고 자율주행 자동차나 의료 영상 판독에 활용합니다.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-violet-200 bg-violet-50/40 space-y-1">
                <div className="font-extrabold text-violet-950">② 자연어 처리</div>
                <p className="text-slate-600 leading-relaxed">
                  사람의 말과 글의 문맥을 이해해 기계 번역, 문서 요약, 감정 분석, AI 대화 시스템을 구현합니다.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1">
                <div className="font-extrabold text-emerald-950">③ 음성 인식</div>
                <p className="text-slate-600 leading-relaxed">
                  마이크로 들어온 사람 목소리의 음파 데이터를 분석해 정확한 텍스트로 바꾸고 음성 비서 명령을 수행합니다.
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/40 space-y-1">
                <div className="font-extrabold text-rose-950">④ 생성</div>
                <p className="text-slate-600 leading-relaxed">
                  학습한 패턴을 토대로 기존에 없던 새로운 글, 이미지, 음악, 영상, 프로그램을 창작합니다.
                </p>
              </div>
            </div>
          </div>

          {/* 5. Machine Learning vs Deep Learning Comparison Table */}
          <div className="bg-white rounded-2xl border border-indigo-200 p-4 sm:p-6 shadow-xs space-y-4 overflow-hidden">
            <div className="border-b border-indigo-100 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                5. 머신러닝(기계학습)과 딥러닝의 핵심 차이 한눈에 보기
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                딥러닝은 머신러닝의 한 종류이지만, <strong>누가 특징을 찾는지</strong>와 <strong>데이터·장비 규모</strong>에서 큰 차이가 있습니다.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[520px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-900 font-bold">
                    <th className="py-2.5 px-3">비교 기준</th>
                    <th className="py-2.5 px-3 text-blue-700">전통적 머신러닝 (ML)</th>
                    <th className="py-2.5 px-3 text-violet-700">딥러닝 (DL · 심층신경망)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">특징(힌트) 추출 방법</td>
                    <td className="py-2.5 px-3"><strong>사람이 직접</strong> 중요한 특징을 골라 입력해 줌</td>
                    <td className="py-2.5 px-3">여러 은닉층을 거치며 <strong>AI가 스스로</strong> 특징을 찾아냄</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">필요한 데이터 양</td>
                    <td className="py-2.5 px-3">비교적 <strong>적은 데이터</strong>로도 잘 학습됨</td>
                    <td className="py-2.5 px-3">수만~수억 건의 <strong>방대한 빅데이터</strong>가 필요함</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">컴퓨터 성능 · 시간</td>
                    <td className="py-2.5 px-3">일반 CPU로도 <strong>빠르게</strong> 학습 가능</td>
                    <td className="py-2.5 px-3">연산량이 많아 고성능 <strong>GPU</strong>와 긴 학습 시간 필요</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">결과 이유 해석</td>
                    <td className="py-2.5 px-3">어떤 기준으로 판단했는지 <strong>설명·이해가 쉬움</strong></td>
                    <td className="py-2.5 px-3">은닉층이 깊고 복잡해 내부 이유 해석이 어려움 (블랙박스)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-slate-900">대표 활용 예</td>
                    <td className="py-2.5 px-3">표 데이터 예측, 스팸 분류, k-평균·KNN 군집화</td>
                    <td className="py-2.5 px-3">사진·얼굴 인식(CNN), 자연어 번역, 음성 인식, 생성 AI</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 6. Concept Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NN_CONCEPT_CARDS.map((card) => {
              const cls = accentClasses[card.accent];
              return (
                <div
                  key={card.id}
                  className={`bg-white rounded-2xl border p-5 shadow-xs space-y-2.5 ${cls.card}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${cls.badge}`}>
                        {card.badge}
                      </span>
                      <h4 className="text-base font-extrabold text-slate-900 mt-1">
                        {card.term}
                      </h4>
                      <span className="text-[11px] font-mono text-slate-500">{card.english}</span>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                    {card.summary}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {card.detail}
                  </p>
                  <div className={`p-2.5 rounded-lg border text-[11px] font-bold ${cls.tip}`}>
                    ★ 시험 핵심: {card.examPoint}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA to Topic Quiz */}
          <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-sm text-violet-300">
                단원별 문제집과 기말 모의고사에도 인공신경망·딥러닝 문제가 추가되었습니다!
              </div>
              <p className="text-slate-400 mt-0.5">
                개념 정리를 마쳤다면 1초 판별 퀴즈 또는 단원별 문제집으로 실전 감각을 확인하세요.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('speedQuiz')}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition-colors whitespace-nowrap min-h-[38px]"
              >
                1초 개념 퀴즈 풀기
              </button>
              <button
                onClick={() => onNavigateTab && onNavigateTab('topics')}
                className="px-3.5 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-lg transition-colors whitespace-nowrap min-h-[38px] flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>단원별 문제집</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SPEED QUIZ */}
      {activeTab === 'speedQuiz' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-xs max-w-3xl mx-auto">
          {!quizFinished ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span className="font-bold text-slate-800">
                    인공신경망 · 딥러닝 개념 판별 퀴즈
                  </span>
                </div>
                <span className="font-mono font-bold text-violet-600">
                  {quizIdx + 1} / {NN_SPEED_QUIZ_LIST.length}
                </span>
              </div>

              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-600 transition-all duration-300"
                  style={{ width: `${((quizIdx + 1) / NN_SPEED_QUIZ_LIST.length) * 100}%` }}
                />
              </div>

              <div className="space-y-3">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {currentQuiz.question}
                </h3>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>힌트: {currentQuiz.hint}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {currentQuiz.options.map((opt) => {
                  const selected = quizAnswers[quizIdx];
                  const isSelected = selected === opt;
                  const isCorrect = opt === currentQuiz.correctAnswer;

                  let btnClass = 'bg-white border-slate-200 hover:border-violet-400 hover:bg-violet-50/40 text-slate-800';
                  if (selected) {
                    if (isCorrect) {
                      btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold ring-2 ring-emerald-500/20';
                    } else if (isSelected && !isCorrect) {
                      btnClass = 'bg-red-50 border-red-400 text-red-900';
                    } else {
                      btnClass = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      onClick={() => handleAnswerQuiz(opt)}
                      disabled={Boolean(selected)}
                      className={`p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between min-h-[54px] text-sm font-semibold ${btnClass}`}
                    >
                      <span>{opt}</span>
                      {selected && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {selected && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {quizAnswers[quizIdx] && (
                <div className="space-y-4 animate-fade-in">
                  <div
                    className={`p-4 rounded-xl border text-xs leading-relaxed ${
                      quizAnswers[quizIdx] === currentQuiz.correctAnswer
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    <div className="font-bold text-sm mb-1">
                      {quizAnswers[quizIdx] === currentQuiz.correctAnswer
                        ? '✅ 정답입니다!'
                        : `❌ 아쉽네요! 정답은 [${currentQuiz.correctAnswer}] 입니다.`}
                    </div>
                    <p>{currentQuiz.explanation}</p>
                  </div>

                  <button
                    onClick={handleNextQuiz}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    <span>
                      {quizIdx < NN_SPEED_QUIZ_LIST.length - 1 ? '다음 문제로 넘어가기' : '최종 결과 확인하기'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mx-auto">
                <Award className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900">
                  {NN_SPEED_QUIZ_LIST.length}문제 중 {quizScore}개 정답!
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {quizScore === NN_SPEED_QUIZ_LIST.length
                    ? '완벽합니다! 인공신경망·퍼셉트론·딥러닝 핵심 용어를 모두 마스터했습니다.'
                    : '틀린 개념을 개념 정리 탭에서 다시 한 번 복습해 보세요.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleRestartQuiz}
                  className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>다시 풀기</span>
                </button>
                <button
                  onClick={() => onNavigateTab && onNavigateTab('topics')}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>단원별 문제집 가기</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
