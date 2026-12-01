import React, { useState } from 'react';
import {
  Grid,
  Cpu,
  Layers,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ModelInfo {
  id: 'ann' | 'dnn' | 'cnn' | 'knn';
  shortName: string;
  fullName: string;
  category: string;
  summary: string;
  strength: string;
  example: string;
  accent: string;
}

const MODELS_DATA: ModelInfo[] = [
  {
    id: 'ann',
    shortName: 'ANN',
    fullName: '인공신경망 (Artificial Neural Network)',
    category: '신경망 기본 모델',
    summary:
      '우리 뇌의 신경세포(뉴런)가 서로 신호를 주고받는 모습을 흉내 내 만든 가장 기본적인 인공신경망이에요. 입력층·은닉층·출력층으로 이루어져 있어요.',
    strength: '모든 신경망 모델의 출발점이 되는 기본 뼈대예요.',
    example: '간단한 숫자 분류, 합격/불합격 예측',
    accent: 'border-blue-200 bg-blue-50/50 text-blue-950',
  },
  {
    id: 'dnn',
    shortName: 'DNN',
    fullName: '심층 신경망 (Deep Neural Network)',
    category: '깊은 신경망 (딥러닝)',
    summary:
      'ANN에서 중간 계산을 하는 "은닉층"을 2개 이상 여러 겹 깊게 쌓은 모델이에요. 층이 깊을수록 복잡하고 어려운 문제도 척척 풀어냅니다.',
    strength: '은닉층을 여러 겹 쌓아 복잡한 규칙도 스스로 찾아내요.',
    example: '표 데이터 예측, 여러 조건이 얽힌 딥러닝 문제',
    accent: 'border-violet-200 bg-violet-50/50 text-violet-950',
  },
  {
    id: 'cnn',
    shortName: 'CNN',
    fullName: '합성곱 신경망 (Convolutional Neural Network)',
    category: '그림·사진·영상 전문 딥러닝',
    summary:
      '그림이나 사진을 1줄로 쭉 펼치지 않고, 2차원 그림 모양 그대로 두고 돋보기(필터)로 훑어가며 선·동그라미·윤곽을 찾아내는 "그림 인식 전문" 모델이에요.',
    strength: '사진 속 선과 모양의 위치 정보를 잃지 않아 이미지 인식 정확도가 가장 높아요.',
    example: 'MNIST 손글씨 숫자 맞히기, 얼굴 인식 잠금 해제, 자율주행 카메라',
    accent: 'border-emerald-200 bg-emerald-50/50 text-emerald-950',
  },
  {
    id: 'knn',
    shortName: 'KNN',
    fullName: 'k-최근접 이웃 (K-Nearest Neighbors)',
    category: '거리 기반 군집화 · 이웃 묶기 알고리즘',
    summary:
      '정답 없이도 데이터들 사이의 거리를 재어 "나와 가장 가까운 K개의 이웃"끼리 비슷한 무리(군집)로 묶어 판별하는 직관적인 기계학습 알고리즘이에요.',
    strength: '신경망처럼 복잡한 층이나 가중치 학습 없이, 가까운 데이터끼리 거리를 재서 바로 묶고 비교할 수 있어요.',
    example: '비슷한 성향·키·몸무게 데이터 군집화(그룹 묶기), 가까운 이웃 탐색',
    accent: 'border-amber-200 bg-amber-50/50 text-amber-950',
  },
];

// 8x8 preview matrices representing simplified 28x28 MNIST digits (0 = white paper, 255 = dark ink)
const DIGIT_PATTERNS: Record<string, number[][]> = {
  '0': [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 90, 220, 220, 90, 0, 0],
    [0, 140, 255, 60, 60, 255, 140, 0],
    [0, 210, 180, 0, 0, 180, 210, 0],
    [0, 210, 180, 0, 0, 180, 210, 0],
    [0, 140, 255, 60, 60, 255, 140, 0],
    [0, 0, 90, 220, 220, 90, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  '3': [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 110, 240, 255, 230, 120, 0, 0],
    [0, 0, 0, 0, 140, 240, 0, 0],
    [0, 0, 130, 250, 255, 160, 0, 0],
    [0, 0, 0, 0, 120, 250, 0, 0],
    [0, 100, 190, 180, 240, 210, 0, 0],
    [0, 0, 210, 255, 190, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  '7': [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 200, 255, 255, 255, 255, 180, 0],
    [0, 0, 0, 0, 90, 250, 120, 0],
    [0, 0, 0, 70, 240, 140, 0, 0],
    [0, 0, 0, 190, 220, 0, 0, 0],
    [0, 0, 120, 255, 100, 0, 0, 0],
    [0, 0, 220, 210, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
};

const MODEL_QUIZ = [
  {
    q: '그림 속 선·모양·특징을 돋보기(필터)로 훑어 찾아내어 사진이나 손글씨 인식에 가장 뛰어난 딥러닝 모델은?',
    options: ['CNN (합성곱 신경망)', 'KNN (k-최근접 이웃)', '의사코드', '선형 회귀'],
    answer: 'CNN (합성곱 신경망)',
    exp: 'CNN은 그림의 가로·세로 모양을 그대로 보면서 특징(선, 모서리 등)을 뽑아내므로 사진·손글씨 인식에 최고 성능을 냅니다.',
  },
  {
    q: '데이터들 사이의 거리를 재어 나와 가장 가까운 K개의 이웃끼리 비슷한 그룹으로 묶어주는(군집화) 거리 기반 알고리즘은?',
    options: ['KNN (k-최근접 이웃)', 'DNN (심층 신경망)', 'CNN (합성곱 신경망)', 'KERAS'],
    answer: 'KNN (k-최근접 이웃)',
    exp: 'KNN은 신경망처럼 층을 쌓지 않고, 데이터 간 거리를 계산해 가장 가까운 K개 이웃을 기준으로 그룹을 묶고(군집화) 판별하는 거리 기반 알고리즘입니다.',
  },
  {
    q: '0부터 9까지 사람들이 손으로 쓴 숫자 흑백 그림을 모아놓은 AI 입문용 대표 데이터셋은?',
    options: ['MNIST', 'KERAS', 'ReLU', 'Sigmoid'],
    answer: 'MNIST',
    exp: 'MNIST는 가로 28×세로 28 크기의 손글씨 숫자(0~9) 그림 7만 장으로 이루어진 데이터셋입니다.',
  },
  {
    q: 'MNIST 그림 1장을 구성하는 격자(픽셀) 크기와 8비트(2⁸ = 256단계) 숫자 범위로 옳은 것은?',
    options: [
      '28 × 28 픽셀, 0 ~ 255 범위',
      '10 × 10 픽셀, 0 ~ 100 범위',
      '28 × 28 픽셀, 1 ~ 1000 범위',
      '64 × 64 픽셀, 0 ~ 127 범위',
    ],
    answer: '28 × 28 픽셀, 0 ~ 255 범위',
    exp: 'MNIST 그림은 가로 28×세로 28(총 784칸) 픽셀이며, 8비트(2의 8제곱 = 256가지)를 사용해 0~255 숫자로 진하기를 표현합니다.',
  },
  {
    q: '파이썬에서 레고 블록 조립하듯 몇 줄의 코드만으로 인공신경망(ANN·DNN·CNN)을 쉽게 만들게 해주는 도구는?',
    options: ['KERAS (케라스)', 'MNIST', 'KNN', 'Photoshop'],
    answer: 'KERAS (케라스)',
    exp: 'KERAS(케라스)는 복잡한 신경망 층을 레고 블록 쌓듯 쉬운 파이썬 코드로 만들고 학습할 수 있는 딥러닝 도구입니다.',
  },
];

export const ModelCompareMnistLab: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<'ann' | 'dnn' | 'cnn' | 'knn'>('cnn');
  const [selectedDigit, setSelectedDigit] = useState<'0' | '3' | '7'>('3');
  const [hoveredPixel, setHoveredPixel] = useState<{ r: number; c: number; val: number } | null>(
    null
  );

  // Mini Quiz State
  const [quizIdx, setQuizIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const activeModel = MODELS_DATA.find((m) => m.id === selectedModel) || MODELS_DATA[0];
  const grid = DIGIT_PATTERNS[selectedDigit];
  const safeQuizIdx = Math.min(Math.max(0, quizIdx), MODEL_QUIZ.length - 1);
  const currentQ = MODEL_QUIZ[safeQuizIdx];

  const handleAnswer = (opt: string) => {
    if (!currentQ || answers[safeQuizIdx]) return;
    const ok = opt === currentQ.answer;
    setAnswers((prev) => ({ ...prev, [safeQuizIdx]: opt }));
    if (ok) {
      setScore((prev) => prev + 1);
      try {
        confetti({ particleCount: 35, spread: 45, origin: { y: 0.7 } });
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Grid className="w-4 h-4" />
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
            신경망 모델 (ANN·DNN·CNN·KNN) · MNIST · KERAS 실험실
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500">
          4가지 모델의 차이, 손글씨 숫자 모음 <strong>MNIST</strong>, 쉬운 딥러닝 도구 <strong>KERAS</strong>, 그리고 손으로 그린 그림이 숫자로 바뀌어 AI에게 인식되는 원리를 쉽게 알아봅니다.
        </p>
      </div>

      {/* 1. ANN, DNN, CNN, KNN Comparison */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-teal-600 shrink-0" />
              <span>1. 4가지 핵심 모델 비교: ANN · DNN · CNN · KNN</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              각 모델 버튼을 눌러 서로 어떤 점이 다른지 쉽게 확인해 보세요.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1 sm:gap-1.5 bg-slate-100 p-1 rounded-lg w-full sm:w-auto">
            {MODELS_DATA.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedModel(m.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-extrabold transition-colors min-h-[34px] ${
                  selectedModel === m.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {m.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Highlighted Selected Card */}
        <div className={`p-4 sm:p-5 rounded-xl border space-y-2.5 text-xs ${activeModel.accent}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-extrabold">
              {activeModel.shortName} — {activeModel.fullName}
            </span>
            <span className="text-[11px] font-bold opacity-80">{activeModel.category}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{activeModel.summary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="p-2.5 rounded-lg bg-white/85 border border-slate-200/70">
              <span className="font-bold text-slate-900 block mb-0.5">핵심 장점</span>
              <span className="text-slate-600">{activeModel.strength}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-white/85 border border-slate-200/70">
              <span className="font-bold text-slate-900 block mb-0.5">어디에 잘 쓰이나요?</span>
              <span className="text-slate-600">{activeModel.example}</span>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto min-w-0 w-full">
          <table className="w-full text-xs text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-900 font-bold">
                <th className="py-2.5 px-3">모델명</th>
                <th className="py-2.5 px-3">쉬운 별명</th>
                <th className="py-2.5 px-3">어떻게 판단하나요?</th>
                <th className="py-2.5 px-3">가장 잘하는 분야</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 px-3 font-bold text-blue-700">ANN</td>
                <td className="py-2.5 px-3">인공신경망 기본형</td>
                <td className="py-2.5 px-3">입력층·은닉층·출력층 뉴런 연결</td>
                <td className="py-2.5 px-3">기본적인 분류·예측</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-violet-700">DNN</td>
                <td className="py-2.5 px-3">깊은 심층 신경망</td>
                <td className="py-2.5 px-3">은닉층을 여러 겹 깊게 쌓아 학습</td>
                <td className="py-2.5 px-3">복잡한 문제 해결(딥러닝)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-emerald-700">CNN</td>
                <td className="py-2.5 px-3">그림 전문 신경망</td>
                <td className="py-2.5 px-3">돋보기(필터)로 그림 모양·선 찾기</td>
                <td className="py-2.5 px-3">사진·영상·손글씨(MNIST) 인식</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-amber-700">KNN</td>
                <td className="py-2.5 px-3">가까운 이웃 군집 묶기</td>
                <td className="py-2.5 px-3">가장 가까운 K개 이웃과의 거리 비교</td>
                <td className="py-2.5 px-3">거리 기준 유사 데이터 군집화·그룹 묶기</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. MNIST, KERAS & 28x28 / 0~255 / 2^8 / 8-bit Interactive */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-5 overflow-hidden">
        <div className="border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>2. MNIST 데이터셋 · KERAS · 손글씨 숫자 표현 (28×28, 0~255, 2⁸, 8비트)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            손으로 그린 숫자가 0(흰색) ~ 255(진한 검은색) 숫자로 바뀌어 신경망에 들어가는 원리를 확인하세요.
          </p>
        </div>

        {/* MNIST & KERAS Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2 min-w-0">
            <div className="font-extrabold text-sm text-indigo-950">
              MNIST 데이터셋이란?
            </div>
            <p className="text-slate-700 leading-relaxed">
              사람들이 손으로 직접 쓴 <strong>0부터 9까지의 숫자 그림</strong>을 모아 만든 전 세계 AI 연습용 데이터셋이에요.
            </p>
            <ul className="text-[11px] text-slate-600 space-y-1 bg-white/80 p-2.5 rounded-lg border border-indigo-100">
              <li>• <strong>장수:</strong> 공부용 60,000장 + 시험용 10,000장 (총 70,000장)</li>
              <li>• <strong>크기:</strong> 모든 그림이 가로 <strong>28칸 × 세로 28칸</strong> (총 784칸)</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-2 min-w-0">
            <div className="font-extrabold text-sm text-rose-950">
              KERAS (케라스)란?
            </div>
            <p className="text-slate-700 leading-relaxed">
              파이썬에서 <strong>레고 블록을 조립하듯 몇 줄의 코드만으로</strong> ANN·DNN·CNN 인공신경망을 쉽고 빠르게 만들게 해주는 딥러닝 도구(라이브러리)예요.
            </p>
            <pre className="p-2.5 rounded-lg bg-slate-950 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
{`# KERAS로 28×28 MNIST 신경망 층 쌓기 예시
model.add(Flatten(input_shape=(28, 28)))
model.add(Dense(128, activation='relu'))
model.add(Dense(10, activation='softmax'))`}
            </pre>
          </div>
        </div>

        {/* 28x28 & 8-bit (2^8 = 256 -> 0~255) Interactive Pixel Grid (0 = White, 255 = Dark Ink) */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-extrabold text-sm text-slate-900">
                손글씨 픽셀 진하기 체험 (0 = 흰색 바탕, 숫자가 클수록 진한 글씨!)
              </div>
              <div className="text-xs text-slate-500">
                숫자 버튼을 바꾸거나 모눈종이 칸을 눌러 0~255 숫자가 어떻게 글씨 진하기를 나타내는지 확인해 보세요.
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(['0', '3', '7'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => {
                    setSelectedDigit(d);
                    setHoveredPixel(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border min-h-[36px] ${
                    selectedDigit === d
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  손글씨 {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Pixel Grid: 0 = White (255,255,255), 255 = Black Ink (0,0,0) */}
            <div className="md:col-span-5 min-w-0 flex flex-col items-center space-y-2">
              <div className="grid grid-cols-8 gap-0.5 p-2 rounded-lg bg-slate-200 border border-slate-300 shadow-inner">
                {grid.map((row, rIdx) =>
                  row.map((val, cIdx) => {
                    const inkShade = 255 - val;
                    return (
                      <button
                        type="button"
                        key={`${rIdx}-${cIdx}`}
                        onMouseEnter={() => setHoveredPixel({ r: rIdx, c: cIdx, val })}
                        onClick={() => setHoveredPixel({ r: rIdx, c: cIdx, val })}
                        style={{ backgroundColor: `rgb(${inkShade}, ${inkShade}, ${inkShade})` }}
                        className="w-7 h-7 sm:w-8 sm:h-8 border border-slate-300/80 flex items-center justify-center text-[9px] font-mono font-bold transition-transform hover:scale-110"
                        title={`(${rIdx + 1}, ${cIdx + 1}) 잉크 진하기: ${val}`}
                      >
                        <span className={val > 130 ? 'text-white' : 'text-slate-500'}>
                          {val}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
              <div className="text-[11px] font-mono text-slate-600 tabular-nums text-center">
                {hoveredPixel
                  ? `선택한 칸 (${hoveredPixel.r + 1}, ${hoveredPixel.c + 1}) 값 = ${hoveredPixel.val} (${hoveredPixel.val === 0 ? '흰색 빈 칸' : hoveredPixel.val >= 200 ? '아주 진한 글씨' : '연한 글씨'})`
                  : '칸을 클릭하면 해당 위치의 0(흰색)~255(진한 색) 숫자가 표시됩니다.'}
              </div>
            </div>

            {/* Math & Bit Breakdown */}
            <div className="md:col-span-7 min-w-0 space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">
                  1) 왜 28 × 28 크기라고 하나요?
                </div>
                <p className="text-slate-600 leading-relaxed">
                  손글씨 그림을 가로 <strong>28칸</strong> × 세로 <strong>28칸</strong>의 아주 작은 모눈종이(픽셀)로 쪼개기 때문이에요. 그래서 그림 1장마다 총{' '}
                  <strong className="font-mono text-indigo-700">28 × 28 = 784개</strong>의 숫자 칸이 만들어집니다!
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900">
                  2) 왜 숫자가 0 ~ 255 이고 2⁸(8비트)인가요?
                </div>
                <p className="text-slate-600 leading-relaxed">
                  컴퓨터는 0과 1 스위치 <strong>8개(8비트, 1바이트)</strong>로 한 칸의 진하기를 저장해요.
                  스위치 8개로 만들 수 있는 숫자 개수는{' '}
                  <strong className="font-mono text-teal-700">2의 8제곱(2⁸) = 256가지</strong>이고, 0부터 세기 때문에{' '}
                  <strong>0(아무것도 안 쓴 흰색) ~ 255(가장 진한 검은색)</strong> 숫자로 나타냅니다!
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 text-white font-mono text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span>8비트 = 2⁸ = 256단계</span>
                <span className="text-emerald-300">0 (흰색) ~ 255 (가장 진함)</span>
                <span className="text-sky-300">28 × 28 = 784칸</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Explanation: How Handwritten Drawing Is Recognized */}
        <div className="p-4 sm:p-5 rounded-xl bg-teal-50/50 border border-teal-200 space-y-3">
          <div className="font-extrabold text-sm text-teal-950">
            ✏️ 손으로 그린 숫자 데이터를 컴퓨터(신경망)가 알아보는 4단계 원리
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            컴퓨터는 사람처럼 눈으로 그림을 통째로 보지 못해요. 대신 <strong>그림을 숫자로 바꾼 뒤</strong> 신경망에 넣어 정답을 맞힙니다!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-white border border-teal-200 space-y-1">
              <div className="font-bold text-teal-800">1단계. 모눈종이로 쪼개기</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                손으로 그린 그림을 가로 28칸 × 세로 28칸(총 <strong>784칸</strong>)의 작은 네모(픽셀)로 나눕니다.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-teal-200 space-y-1">
              <div className="font-bold text-teal-800">2단계. 진하기를 숫자로!</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                펜이 안 지나간 <strong>흰 칸은 0</strong>, 진하게 그려진 칸은 <strong>255에 가까운 숫자</strong>로 바꿔 입력층에 넣어요.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-teal-200 space-y-1">
              <div className="font-bold text-teal-800">3단계. 선·모양 특징 찾기</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                <strong>은닉층</strong>(특히 CNN 돋보기)이 숫자들 사이에서 '동그란 선', '가로 막대', '꺾인 모양' 같은 특징을 찾아내요.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-teal-200 space-y-1">
              <div className="font-bold text-teal-800">4단계. 0~9 확률로 정답 선택</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                <strong>출력층</strong>에 0~9번 출구가 10개 있어서, "3일 확률 97%!"처럼 가장 점수가 높은 숫자를 정답으로 고릅니다.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Quick Check Quiz */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-3">
          <span className="font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-teal-600" />
            3. 모델 비교 · MNIST · KERAS 확인 퀴즈
          </span>
          {!finished && (
            <span className="font-mono font-bold text-teal-700 tabular-nums">
              {quizIdx + 1} / {MODEL_QUIZ.length}
            </span>
          )}
        </div>

        {!finished ? (
          <div className="space-y-4">
            <h4 className="text-sm sm:text-base font-bold text-slate-900">{currentQ.q}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQ.options.map((opt) => {
                const chosen = answers[quizIdx];
                const isChosen = chosen === opt;
                const isCorrect = opt === currentQ.answer;
                let cls = 'bg-white border-slate-200 hover:border-teal-400 text-slate-800';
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
                    className={`p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 min-h-[46px] ${cls}`}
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
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  {currentQ.exp}
                </div>
                <button
                  onClick={() => {
                    if (quizIdx < MODEL_QUIZ.length - 1) setQuizIdx((p) => p + 1);
                    else setFinished(true);
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 min-h-[42px]"
                >
                  <span>{quizIdx < MODEL_QUIZ.length - 1 ? '다음 문제' : '결과 보기'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-3 py-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mx-auto">
              <Award className="w-7 h-7" />
            </div>
            <div className="text-lg font-black text-slate-900">
              {MODEL_QUIZ.length}문제 중 {score}문제 정답!
            </div>
            <button
              onClick={() => {
                setQuizIdx(0);
                setAnswers({});
                setScore(0);
                setFinished(false);
              }}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>다시 풀기</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
