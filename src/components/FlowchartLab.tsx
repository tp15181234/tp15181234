import React, { useState, useRef, useEffect } from 'react';
import { Play, RotateCcw, ArrowRight } from 'lucide-react';

interface FlowStep {
  id: number;
  shape: 'oval' | 'parallelogram' | 'rectangle' | 'diamond' | 'wave_rect';
  shapeName: string;
  label: string;
  description: string;
  pythonLine: string;
  varState: Record<string, any>;
}

const FLOWCHART_EXAMPLES: {
  id: string;
  title: string;
  description: string;
  initialVars: Record<string, any>;
  steps: FlowStep[];
}[] = [
  {
    id: 'sum-1-to-10',
    title: '1부터 10까지의 합 구하기 (누적합 알고리즘)',
    description: '타원(시작/끝), 평행사변형(입력), 직사각형(처리/연산), 마름모(조건/판단), 아랫변 물결 사각형(출력)의 5가지 표준 도형 흐름으로 1부터 10까지 더하는 과정을 추적합니다.',
    initialVars: { N: 10, total: 0, i: 1 },
    steps: [
      {
        id: 1,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '시작 (Start)',
        description: '프로그램 알고리즘을 시작합니다.',
        pythonLine: '# 프로그램 시작',
        varState: { total: 0, i: 1 },
      },
      {
        id: 2,
        shape: 'parallelogram',
        shapeName: '입력 (평행사변형)',
        label: 'N = 10 입력받기',
        description: '키보드로부터 더할 마지막 자연수 N(10)을 입력(input)받습니다.',
        pythonLine: 'N = int(input("정수 입력: "))  # 10 입력',
        varState: { N: 10, total: 0, i: 1 },
      },
      {
        id: 3,
        shape: 'rectangle',
        shapeName: '처리 (직사각형)',
        label: 'total = 0, i = 1 대입',
        description: '합계를 저장할 total을 0으로, 1씩 커질 변수 i를 1로 초기화합니다.',
        pythonLine: 'total = 0\ni = 1',
        varState: { N: 10, total: 0, i: 1 },
      },
      ...Array.from({ length: 10 }, (_, idx) => {
        const iVal = idx + 1;
        const prevTotal = (iVal - 1) * iVal / 2;
        const nextTotal = iVal * (iVal + 1) / 2;
        const baseId = 4 + idx * 3;
        return [
          {
            id: baseId,
            shape: 'diamond' as const,
            shapeName: '조건/판단 (마름모)',
            label: `i <= N (${iVal} <= 10) ? [참/Yes]`,
            description: `현재 i는 ${iVal}이고 N은 10이므로 조건(${iVal} <= 10)이 참(True)입니다. Yes 분기로 진행합니다.`,
            pythonLine: `while i <= N:  # ${iVal} <= 10 참(True)`,
            varState: { N: 10, total: prevTotal, i: iVal },
          },
          {
            id: baseId + 1,
            shape: 'rectangle' as const,
            shapeName: '처리 (직사각형)',
            label: `total = total + i (${prevTotal} + ${iVal} = ${nextTotal})`,
            description: `현재 i값(${iVal})을 total(${prevTotal})에 누적하여 더합니다. total은 ${nextTotal}이 됩니다.`,
            pythonLine: `    total = total + i  # total = ${nextTotal}`,
            varState: { N: 10, total: nextTotal, i: iVal },
          },
          {
            id: baseId + 2,
            shape: 'rectangle' as const,
            shapeName: '처리 (직사각형)',
            label: `i = i + 1 (i = ${iVal + 1})`,
            description: `다음 반복을 위해 i를 1 증가시켜 ${iVal + 1}로 만듭니다.`,
            pythonLine: `    i = i + 1  # i = ${iVal + 1}`,
            varState: { N: 10, total: nextTotal, i: iVal + 1 },
          },
        ];
      }).flat(),
      {
        id: 34,
        shape: 'diamond',
        shapeName: '조건/판단 (마름모)',
        label: 'i <= N (11 <= 10) ? [거짓/No]',
        description: 'i가 11이 되어 10 이하가 아닙니다. 조건이 거짓(False)이므로 반복문을 탈출해 출력 단계로 이동합니다.',
        pythonLine: '# 11 <= 10 거짓(False) -> 반복문 탈출',
        varState: { N: 10, total: 55, i: 11 },
      },
      {
        id: 35,
        shape: 'wave_rect',
        shapeName: '출력 (아랫변 물결 직사각형)',
        label: 'total 출력 (55)',
        description: '출력 기호(물결 사각형)로 1부터 10까지의 최종 누적합 total(55)을 출력합니다.',
        pythonLine: 'print("1부터 10까지의 합:", total)  # 출력: 55',
        varState: { N: 10, total: 55, i: 11 },
      },
      {
        id: 36,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '끝 (End)',
        description: '알고리즘을 종료합니다.',
        pythonLine: '# 프로그램 종료',
        varState: { N: 10, total: 55, i: 11 },
      },
    ],
  },
  {
    id: 'even-odd',
    title: '짝수 / 홀수 판별 알고리즘 (조건 분기)',
    description: '입력과 마름모 조건 판단, 양 갈래 출력 구조를 익힙니다.',
    initialVars: { num: 7 },
    steps: [
      {
        id: 1,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '시작 (Start)',
        description: '프로그램을 시작합니다.',
        pythonLine: '# 시작',
        varState: {},
      },
      {
        id: 2,
        shape: 'parallelogram',
        shapeName: '입력 (평행사변형)',
        label: '정수 num 입력받기 (예: 7)',
        description: '사용자로부터 숫자 7을 입력받습니다.',
        pythonLine: 'num = int(input("정수 입력: "))',
        varState: { num: 7 },
      },
      {
        id: 3,
        shape: 'diamond',
        shapeName: '조건/판단 (마름모)',
        label: 'num % 2 == 0 ? (거짓/No)',
        description: '7을 2로 나눈 나머지는 1이므로 0이 아닙니다 (False). No 분기로 이동!',
        pythonLine: 'if num % 2 == 0:',
        varState: { num: 7, remainder: 1 },
      },
      {
        id: 4,
        shape: 'wave_rect',
        shapeName: '출력 (아랫변 물결 직사각형)',
        label: '"홀수입니다" 출력',
        description: 'else 조건에 해당하므로 출력 기호(아랫변 웨이브 모양)로 홀수를 출력합니다.',
        pythonLine: 'else:\n    print("홀수입니다")',
        varState: { num: 7, result: '홀수' },
      },
      {
        id: 5,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '끝 (End)',
        description: '알고리즘을 종료합니다.',
        pythonLine: '# 종료',
        varState: { num: 7, result: '홀수' },
      },
    ],
  },
  {
    id: 'vending-machine',
    title: '나만의 자판기 만들기 알고리즘 (조건 분기)',
    description: '메뉴 번호와 투입 금액을 입력받아 음료 가격 이상인지 비교한 뒤, 음료수와 거스름돈을 출력하는 자판기 흐름입니다.',
    initialVars: { menu: 1, money: 2000, price: 1200 },
    steps: [
      {
        id: 1,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '시작 (Start)',
        description: '나만의 자판기 알고리즘을 시작합니다.',
        pythonLine: '# 나만의 자판기 시작',
        varState: {},
      },
      {
        id: 2,
        shape: 'parallelogram',
        shapeName: '입력 (평행사변형)',
        label: '메뉴 번호(menu)와 투입 금액(money) 입력',
        description: '사용자가 원하는 음료 번호(1: 콜라)와 투입 금액(2000원)을 입력합니다.',
        pythonLine: 'menu = int(input("메뉴(1:콜라, 2:사이다): "))\nmoney = int(input("투입 금액: "))',
        varState: { menu: 1, money: 2000 },
      },
      {
        id: 3,
        shape: 'diamond',
        shapeName: '조건/판단 (마름모)',
        label: 'menu == 1 (콜라 선택) ? [참/Yes]',
        description: '선택한 메뉴 번호가 1번(콜라)인지 확인합니다. 참이므로 콜라 가격 1200원을 설정합니다.',
        pythonLine: 'if menu == 1:\n    price = 1200',
        varState: { menu: 1, money: 2000, price: 1200 },
      },
      {
        id: 4,
        shape: 'diamond',
        shapeName: '조건/판단 (마름모)',
        label: 'money >= price (2000 >= 1200) ? [참/Yes]',
        description: '투입 금액(2000)이 음료 가격(1200) 이상인지 비교합니다. 만약 부족하면(No) "금액이 부족합니다"를 출력합니다.',
        pythonLine: 'if money >= price:  # 2000 >= 1200 참(True)',
        varState: { menu: 1, money: 2000, price: 1200 },
      },
      {
        id: 5,
        shape: 'rectangle',
        shapeName: '처리 (직사각형)',
        label: 'change = money - price (800)',
        description: '투입 금액에서 음료 가격을 빼서 거스름돈(change = 800원)을 계산합니다.',
        pythonLine: '    change = money - price  # 800',
        varState: { menu: 1, money: 2000, price: 1200, change: 800 },
      },
      {
        id: 6,
        shape: 'wave_rect',
        shapeName: '출력 (아랫변 물결 직사각형)',
        label: '콜라 & 잔돈 800원 출력',
        description: '선택한 음료수와 계산된 거스름돈 800원을 화면 및 배출구로 출력합니다.',
        pythonLine: '    print("콜라가 나왔습니다! 거스름돈:", change, "원")',
        varState: { menu: 1, money: 2000, price: 1200, change: 800 },
      },
      {
        id: 7,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '끝 (End)',
        description: '자판기 거래를 종료합니다.',
        pythonLine: '# 자판기 종료',
        varState: { menu: 1, money: 2000, price: 1200, change: 800 },
      },
    ],
  },
  {
    id: 'gugudan',
    title: '구구단 출력하기 알고리즘 (단 입력 · 반복문)',
    description: '출력할 단(dan)을 입력받은 뒤 i를 1부터 9까지 1씩 증가시키며 곱셈 결과를 출력하는 구구단 순서도입니다.',
    initialVars: { dan: 3, i: 1 },
    steps: [
      {
        id: 1,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '시작 (Start)',
        description: '구구단 출력 알고리즘을 시작합니다.',
        pythonLine: '# 구구단 시작',
        varState: {},
      },
      {
        id: 2,
        shape: 'parallelogram',
        shapeName: '입력 (평행사변형)',
        label: 'dan = 3 입력받기',
        description: '출력하고 싶은 구구단 단수(예: 3단)를 입력받습니다.',
        pythonLine: 'dan = int(input("출력할 단: "))  # 3 입력',
        varState: { dan: 3 },
      },
      {
        id: 3,
        shape: 'rectangle',
        shapeName: '처리 (직사각형)',
        label: 'i = 1 대입',
        description: '단수에 곱할 수 i를 1로 초기화합니다.',
        pythonLine: 'i = 1',
        varState: { dan: 3, i: 1 },
      },
      ...Array.from({ length: 9 }, (_, idx) => {
        const iVal = idx + 1;
        const baseId = 4 + idx * 3;
        return [
          {
            id: baseId,
            shape: 'diamond' as const,
            shapeName: '조건/판단 (마름모)',
            label: `i <= 9 (${iVal} <= 9) ? [참/Yes]`,
            description: `현재 i는 ${iVal}이므로 9 이하입니다. 구구단 ${iVal}번째 줄을 계산하고 출력합니다.`,
            pythonLine: `for i in range(1, 10):  # i = ${iVal}`,
            varState: { dan: 3, i: iVal, result: 3 * iVal },
          },
          {
            id: baseId + 1,
            shape: 'wave_rect' as const,
            shapeName: '출력 (아랫변 물결 직사각형)',
            label: `3 × ${iVal} = ${3 * iVal} 출력`,
            description: `dan(${3})과 i(${iVal})를 곱한 결과 ${3 * iVal}을 화면에 출력합니다.`,
            pythonLine: `    print(dan, "x", i, "=", dan * i)  # 3 x ${iVal} = ${3 * iVal}`,
            varState: { dan: 3, i: iVal, result: 3 * iVal },
          },
          {
            id: baseId + 2,
            shape: 'rectangle' as const,
            shapeName: '처리 (직사각형)',
            label: `i = i + 1 (i = ${iVal + 1})`,
            description: `다음 곱셈을 위해 i를 1 증가시켜 ${iVal + 1}로 만듭니다.`,
            pythonLine: `# 다음 반복: i = ${iVal + 1}`,
            varState: { dan: 3, i: iVal + 1, result: 3 * iVal },
          },
        ];
      }).flat(),
      {
        id: 31,
        shape: 'diamond',
        shapeName: '조건/판단 (마름모)',
        label: 'i <= 9 (10 <= 9) ? [거짓/No]',
        description: 'i가 10이 되어 9 이하가 아니므로(False) 반복을 멈추고 종료 단계로 이동합니다.',
        pythonLine: '# i == 10 조건 거짓 -> 구구단 반복 종료',
        varState: { dan: 3, i: 10, result: 27 },
      },
      {
        id: 32,
        shape: 'oval',
        shapeName: '시작, 끝 (타원)',
        label: '끝 (End)',
        description: '구구단 출력을 마치고 알고리즘을 종료합니다.',
        pythonLine: '# 구구단 종료',
        varState: { dan: 3, i: 10, result: 27 },
      },
    ],
  },
];

export const FlowchartLab: React.FC = () => {
  const [selectedExampleIdx, setSelectedExampleIdx] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [activeShapeInspect, setActiveShapeInspect] = useState<string | null>(null);
  const flowScrollRef = useRef<HTMLDivElement | null>(null);
  const activeStepRef = useRef<HTMLDivElement | null>(null);

  const currentExample = FLOWCHART_EXAMPLES[selectedExampleIdx];
  const currentStep = currentExample.steps[currentStepIdx] || currentExample.steps[0];

  useEffect(() => {
    const container = flowScrollRef.current;
    const node = activeStepRef.current;
    if (container && node) {
      const targetTop = node.offsetTop - container.clientHeight / 2 + node.clientHeight / 2;
      container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
  }, [currentStepIdx, selectedExampleIdx]);

  const handleNext = () => {
    if (currentStepIdx < currentExample.steps.length - 1) {
      setCurrentStepIdx(currentStepIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(currentStepIdx - 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIdx(0);
  };

  // Render SVG Node based on shape type
  const renderShapeNode = (step: FlowStep, isCurrent: boolean) => {
    let shapeClasses = 'transition-all duration-300 ';
    if (isCurrent) {
      shapeClasses += 'ring-4 ring-blue-500 shadow-md font-semibold ';
    } else {
      shapeClasses += 'opacity-85 hover:opacity-100 ';
    }

    if (step.shapeName.includes('되돌아가기') || step.shapeName.includes('루프')) {
      return (
        <div className="flex flex-col items-center">
          <div className={`px-4 py-2.5 rounded-xl border-2 border-dashed border-indigo-400 bg-indigo-50/90 text-indigo-950 text-xs text-center min-w-[170px] flex items-center justify-center gap-2 ${shapeClasses}`}>
            <span className="text-base font-bold text-indigo-600">↺</span>
            <div className="text-left">
              <div className="font-bold text-[11px]">{step.label}</div>
              <div className="text-[10px] text-indigo-700 font-semibold">반복문 흐름선: 마름모(조건)로 복귀</div>
            </div>
          </div>
        </div>
      );
    }

    if (step.shape === 'oval') {
      return (
        <div className={`px-5 py-2.5 rounded-full border-2 border-emerald-500 bg-emerald-50 text-emerald-900 text-xs text-center min-w-[130px] ${shapeClasses}`}>
          <div className="font-bold">{step.label}</div>
          <div className="text-[10px] text-emerald-700">타원: 시작, 끝</div>
        </div>
      );
    }

    if (step.shape === 'parallelogram') {
      return (
        <div
          style={{ transform: 'skewX(-14deg)' }}
          className={`px-5 py-2.5 border-2 border-blue-500 bg-blue-50 text-blue-950 text-xs text-center min-w-[140px] ${shapeClasses}`}
        >
          <div style={{ transform: 'skewX(14deg)' }}>
            <div className="font-bold">{step.label}</div>
            <div className="text-[10px] text-blue-700 font-semibold">평행사변형: 입력</div>
          </div>
        </div>
      );
    }

    // 출력: 아랫변이 태극기 물결/웨이브 모양인 직사각형
    if (step.shape === 'wave_rect') {
      return (
        <div className="flex flex-col items-center">
          <div className={`relative w-44 h-14 ${shapeClasses}`}>
            <svg viewBox="0 0 176 56" className="w-full h-full drop-shadow-2xs">
              <path
                d="M 4 4 L 172 4 L 172 38 C 130 24, 88 52, 4 38 Z"
                className="fill-indigo-50 stroke-indigo-600 stroke-2"
              />
            </svg>
            <div className="absolute inset-0 pb-2.5 flex flex-col items-center justify-center text-center px-2">
              <span className="font-bold text-[11px] text-indigo-950 truncate max-w-[154px]">
                {step.label}
              </span>
              <span className="text-[10px] text-indigo-700 font-semibold">출력 (물결 사각형)</span>
            </div>
          </div>
        </div>
      );
    }

    if (step.shape === 'rectangle') {
      return (
        <div className={`px-4 py-2.5 rounded-md border-2 border-amber-500 bg-amber-50 text-amber-950 text-xs text-center min-w-[140px] max-w-[260px] ${shapeClasses}`}>
          <div className="font-bold break-keep">{step.label}</div>
          <div className="text-[10px] text-amber-700 font-semibold">직사각형: 처리/연산</div>
        </div>
      );
    }

    if (step.shape === 'diamond') {
      const condShort = step.label.split('(')[0].trim();
      const isYes = step.label.includes('참/Yes');
      const isNo = step.label.includes('거짓/No');
      return (
        <div className="flex flex-col items-center">
          <div className={`relative w-44 h-20 flex items-center justify-center ${shapeClasses}`}>
            <svg viewBox="0 0 176 80" className="w-full h-full">
              <polygon
                points="88,3 173,40 88,77 3,40"
                className="fill-purple-50 stroke-purple-500 stroke-2"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-7">
              <span className="font-bold text-[11px] text-purple-950 leading-tight line-clamp-2">
                {condShort}{!condShort.includes('?') ? ' ?' : ''}
              </span>
              {(isYes || isNo) && (
                <span
                  className={`text-[9px] font-bold mt-0.5 ${
                    isYes ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {isYes ? '[참 / Yes]' : '[거짓 / No]'}
                </span>
              )}
            </div>
          </div>
          <span className="text-[10px] text-purple-700 font-semibold mt-0.5">마름모: 조건/판단</span>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-3 pb-3 sm:pb-4 border-b border-slate-100">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              순서도(Flowchart) 표준 도형 & 알고리즘 시뮬레이터
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              우리가 배운 <strong>시작, 끝(타원)</strong>, <strong>입력(평행사변형)</strong>, <strong>출력(아랫변 물결 모양 사각형)</strong>, <strong>처리(직사각형)</strong>, <strong>조건(마름모)</strong>이 어떻게 작동하는지 단계별로 확인해보세요.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {FLOWCHART_EXAMPLES.map((ex, idx) => (
              <button
                key={ex.id}
                onClick={() => {
                  setSelectedExampleIdx(idx);
                  setCurrentStepIdx(0);
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors min-h-[38px] ${
                  selectedExampleIdx === idx
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                예제 {idx + 1}:{' '}
                {idx === 0
                  ? '1부터 10까지 합'
                  : idx === 1
                  ? '홀짝 판별 (if문)'
                  : idx === 2
                  ? '나만의 자판기'
                  : '구구단 출력'}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Standard Shapes Summary Guide (정확한 1학년 5반 교과서 기준) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 mt-4">
          {/* 1. 타원 */}
          <div
            onClick={() => setActiveShapeInspect('oval')}
            className="cursor-pointer p-2.5 sm:p-3 rounded-lg border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-3 rounded-full border border-emerald-600 bg-emerald-100" />
              <span className="text-xs font-bold text-emerald-900">타원</span>
            </div>
            <p className="text-[11px] text-emerald-800 font-semibold mt-1">시작, 끝</p>
            <p className="text-[10px] text-slate-500">프로그램 시작(Start)과 끝(End)</p>
          </div>

          {/* 2. 평행사변형 */}
          <div
            onClick={() => setActiveShapeInspect('parallelogram')}
            className="cursor-pointer p-2.5 sm:p-3 rounded-lg border border-blue-200 bg-blue-50/50 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div
                style={{ transform: 'skewX(-15deg)' }}
                className="w-5 h-3 border border-blue-600 bg-blue-100"
              />
              <span className="text-xs font-bold text-blue-900">평행사변형</span>
            </div>
            <p className="text-[11px] text-blue-800 font-semibold mt-1">입력</p>
            <p className="text-[10px] text-slate-500">키보드 데이터 입력 (input)</p>
          </div>

          {/* 3. 아랫변 물결 사각형 (출력) */}
          <div
            onClick={() => setActiveShapeInspect('wave_rect')}
            className="cursor-pointer p-2.5 sm:p-3 rounded-lg border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 24 14" className="w-5 h-3">
                <path
                  d="M 1 1 L 23 1 L 23 10 C 17 6, 11 13, 1 9 Z"
                  className="fill-indigo-100 stroke-indigo-600 stroke-[1.5]"
                />
              </svg>
              <span className="text-xs font-bold text-indigo-900">물결 사각형</span>
            </div>
            <p className="text-[11px] text-indigo-800 font-semibold mt-1">출력</p>
            <p className="text-[10px] text-slate-500">화면 및 결과물 출력 (print)</p>
          </div>

          {/* 4. 직사각형 */}
          <div
            onClick={() => setActiveShapeInspect('rectangle')}
            className="cursor-pointer p-2.5 sm:p-3 rounded-lg border border-amber-200 bg-amber-50/50 hover:bg-amber-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-3 border border-amber-600 bg-amber-100 rounded-[2px]" />
              <span className="text-xs font-bold text-amber-900">직사각형</span>
            </div>
            <p className="text-[11px] text-amber-800 font-semibold mt-1">처리 / 연산</p>
            <p className="text-[10px] text-slate-500">사칙계산, 변수 대입 (할당)</p>
          </div>

          {/* 5. 마름모 */}
          <div
            onClick={() => setActiveShapeInspect('diamond')}
            className="col-span-2 sm:col-span-1 cursor-pointer p-2.5 sm:p-3 rounded-lg border border-purple-200 bg-purple-50/50 hover:bg-purple-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-3 border border-purple-600 bg-purple-100"
                style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
              />
              <span className="text-xs font-bold text-purple-900">마름모</span>
            </div>
            <p className="text-[11px] text-purple-800 font-semibold mt-1">조건 / 판단</p>
            <p className="text-[10px] text-slate-500">참/거짓 분기 (if문, while문)</p>
          </div>
        </div>
      </div>

      {/* Interactive Stage & Python Code Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left: Flowchart Interactive Canvas (7 cols) */}
        <div className="lg:col-span-7 min-w-0 bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3 sm:mb-4 gap-2">
              <div className="text-sm font-semibold text-slate-800 min-w-0 truncate">
                {currentExample.title}
              </div>
              <div className="text-xs text-slate-500 font-mono shrink-0">
                단계 {currentStepIdx + 1} / {currentExample.steps.length}
              </div>
            </div>

            {/* Active Step Highlight Box */}
            <div className="p-3.5 sm:p-4 rounded-lg bg-blue-50/80 border border-blue-200 mb-4 sm:mb-6">
              <div className="flex flex-wrap items-center gap-2 text-blue-900 text-xs font-semibold">
                <span className="px-2 py-0.5 bg-blue-600 text-white rounded text-[11px]">현재 실행 위치</span>
                <span>{currentStep.shapeName}</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                {currentStep.label}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {currentStep.description}
              </p>
            </div>

            {/* Visual Step Nodes Sequence (Vertical Flow) */}
            <div
              ref={flowScrollRef}
              className="relative py-3 flex flex-col items-center gap-3 max-h-[360px] sm:max-h-[400px] overflow-y-auto px-2 sm:px-4"
            >
              {currentExample.steps.map((step, idx) => {
                const isCurrent = idx === currentStepIdx;
                const isPassed = idx < currentStepIdx;

                return (
                  <React.Fragment key={step.id}>
                    <div
                      ref={isCurrent ? activeStepRef : null}
                      onClick={() => setCurrentStepIdx(idx)}
                      className="cursor-pointer transform hover:scale-102 transition-transform"
                    >
                      {renderShapeNode(step, isCurrent)}
                    </div>
                    {idx < currentExample.steps.length - 1 && (
                      <div className="text-slate-400 flex flex-col items-center">
                        <div className={`w-0.5 h-3 ${isPassed ? 'bg-blue-500' : 'bg-slate-300'}`} />
                        <div className={`w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[5px] ${isPassed ? 'border-t-blue-500' : 'border-t-slate-400'}`} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Stepper Controls */}
          <div className="flex flex-wrap items-center justify-between pt-4 mt-5 sm:mt-6 border-t border-slate-100 gap-2">
            <button
              onClick={handleReset}
              className="px-3 sm:px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 rounded-lg flex items-center gap-1.5 min-h-[42px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>처음으로</span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
              <button
                onClick={handlePrev}
                disabled={currentStepIdx === 0}
                className="px-3 sm:px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 min-h-[42px]"
              >
                이전 단계
              </button>
              <button
                onClick={handleNext}
                disabled={currentStepIdx === currentExample.steps.length - 1}
                className="px-3.5 sm:px-5 py-2 text-xs font-bold text-white bg-blue-600 rounded-lg disabled:opacity-40 hover:bg-blue-700 flex items-center gap-1.5 shadow-xs min-h-[42px]"
              >
                <span>다음 단계</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Python Code & Variable Memory State (5 cols) */}
        <div className="lg:col-span-5 min-w-0 space-y-3 sm:space-y-4">
          {/* Matching Python Code */}
          <div className="bg-slate-900 rounded-xl p-4 sm:p-5 text-slate-100 border border-slate-800 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs text-slate-400">
              <span className="font-semibold text-slate-300">대응되는 파이썬 코드</span>
              <span className="text-[11px]">Python 3</span>
            </div>
            <pre className="mt-3 text-xs font-mono leading-relaxed overflow-x-auto text-emerald-400 bg-slate-950 p-3 rounded-lg border border-slate-800">
              {currentStep.pythonLine}
            </pre>
            <div className="text-[11px] text-slate-400 mt-2">
              💡 {currentStep.shapeName}는 파이썬의 이 문장과 정확히 1:1로 대응됩니다.
            </div>
          </div>

          {/* Variable State Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="text-xs font-bold text-slate-800 pb-2 border-b border-slate-100 flex items-center justify-between">
              <span>변수 메모리 상태 추적표 (Trace Table)</span>
              <span className="text-[11px] text-slate-500 font-normal">Step {currentStepIdx + 1}</span>
            </div>

            {Object.keys(currentStep.varState).length > 0 ? (
              <div className="divide-y divide-slate-100 mt-2">
                {Object.entries(currentStep.varState).map(([key, val]) => (
                  <div key={key} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-600 font-semibold">{key}</span>
                    <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      {String(val)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-4 text-center text-xs text-slate-400">
                변수가 아직 생성되지 않았습니다.
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              * 기말고사 주관식/객관식에서 순서도의 변수 변화를 묻는 문제가 자주 출제됩니다. 각 단계마다 변수 값이 어떻게 바뀌는지 주의깊게 보세요!
            </div>
          </div>

          {/* Flowchart Schema Guide */}
          {selectedExampleIdx === 0 && (
            <div className="bg-gradient-to-br from-indigo-50/80 to-blue-50/60 rounded-xl border border-indigo-200 p-4 space-y-2 text-xs">
              <div className="font-bold text-indigo-950 flex items-center justify-between">
                <span>🔄 1부터 10까지 합 순서도 핵심 원리</span>
                <span className="text-[10px] text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200 font-semibold">
                  5대 도형 완벽 반영
                </span>
              </div>
              <div className="text-[11px] text-indigo-900 space-y-1.5 leading-relaxed pt-1">
                <div className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-[10px]">1</span>
                  <span><strong>시작(타원)</strong>: 프로그램 시작</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center shrink-0 font-bold text-[10px]">2</span>
                  <span><strong>입력(평행사변형)</strong>: <code>N = 10</code> 키보드로부터 입력받기 (input)</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold text-[10px]">3</span>
                  <span><strong>처리(직사각형)</strong>: <code>total = 0, i = 1</code> 초기값 대입</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center shrink-0 font-bold text-[10px]">4</span>
                  <div>
                    <strong>조건(마름모)</strong>: <code>i &lt;= 10</code> 인가?
                    <div className="text-slate-600 pl-1 mt-0.5">
                      • <strong>Yes(참)</strong> ➔ <code>total = total + i</code> ➔ <code>i = i + 1</code> (1부터 10까지 반복 누적)
                      <br />
                      • <strong>No(거짓)</strong> ➔ i가 11이 되면 조건 거짓 ➔ 반복문 탈출 후 출력 단계로 이동
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0 font-bold text-[10px]">5</span>
                  <span><strong>출력(물결 사각형)</strong>: 최종 계산된 합계 <code>total(55)</code> 화면 출력 (print)</span>
                </div>
                <div className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-[10px]">6</span>
                  <span><strong>끝(타원)</strong>: 프로그램 종료</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
