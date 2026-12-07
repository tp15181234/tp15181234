import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle,
  AlertTriangle,
  Code,
  Terminal,
  GitBranch,
  Cpu,
  Network,
  Brain,
  Grid,
  Printer,
  FileDown,
  X,
  Loader2,
  Eye,
  Lock,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import {
  CheatSheetApprovalStatus,
  CheatSheetRequestRecord,
  requestCheatSheetPermissionInFirestore,
  subscribeSingleCheatSheetRequest,
} from '../firebase';
import type { StudentAuthInfo } from './AccessLock';
import { notifyTeacherPush } from '../utils/teacherNotifications';

type SectionKey =
  | 'all'
  | 'foundation'
  | 'flowchart'
  | 'modeling'
  | 'python'
  | 'nlp'
  | 'ml'
  | 'ann'
  | 'models';

interface CheatSheetSectionsProps {
  activeSection: SectionKey;
  forPdf?: boolean;
}

const CheatSheetSections: React.FC<CheatSheetSectionsProps> = ({
  activeSection,
  forPdf = false,
}) => {
  const show = (key: Exclude<SectionKey, 'all'>) =>
    forPdf || activeSection === 'all' || activeSection === key;

  const grid2 = forPdf ? 'grid grid-cols-2 gap-3' : 'grid grid-cols-1 md:grid-cols-2 gap-3';
  const grid2Sm = forPdf ? 'grid grid-cols-2 gap-2.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-2';
  const grid3 = forPdf ? 'grid grid-cols-3 gap-3' : 'grid grid-cols-1 md:grid-cols-3 gap-3.5';
  const grid3Sm = forPdf ? 'grid grid-cols-3 gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';
  const grid4 = forPdf
    ? 'grid grid-cols-4 gap-2.5'
    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5';
  const grid5 = forPdf
    ? 'grid grid-cols-5 gap-2'
    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5';

  const cardClass = forPdf
    ? 'bg-white rounded-xl border p-4 space-y-3'
    : 'bg-white rounded-xl border p-4 sm:p-6 shadow-xs space-y-4 min-w-0 overflow-hidden';

  return (
    <>
      {/* Section 0: 프로그래밍 기초 · 인간과 기계학습 */}
      {show('foundation') && (
        <div
          data-pdf-block="section-0"
          className={`${cardClass} border-sky-200`}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-sky-100">
            <Brain className="w-4 h-4 text-sky-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              0. 인간과 기계학습 · 프로그래밍 기초 용어 · 기계학습 유형 &amp; 적용 사례
            </h3>
          </div>

          <div className={`${grid2} text-xs`}>
            <div className="p-3.5 rounded-lg border border-sky-200 bg-sky-50/40 space-y-1">
              <div className="font-bold text-sky-950">인간 vs 기계학습 · 데이터 학습</div>
              <p className="text-slate-700 leading-relaxed">
                <strong>인간</strong>은 고양이 사진 몇 장만 봐도 금방 알아보지만,{' '}
                <strong>기계학습</strong>은 수천~수만 장의 데이터를 컴퓨터에 넣어{' '}
                <strong>스스로 규칙과 패턴(모델)을 찾아내게 하는 공부 방법(데이터 학습)</strong>입니다.
              </p>
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
              <div className="font-bold text-slate-900">
                프로그램 · 프로그래밍 · 코딩 · 의사코드 · 알고리즘
              </div>
              <p className="text-slate-700 leading-relaxed">
                <strong>알고리즘</strong>(문제 푸는 요리 레시피) ➔{' '}
                <strong>의사코드</strong>(파이썬 문법 전에 우리말로 적은 가짜 코드 메모) ➔{' '}
                <strong>코딩</strong>(파이썬 언어로 옮겨 적기) /{' '}
                <strong>프로그래밍</strong>(설계~코딩~실행 수정 전체 과정) ➔{' '}
                <strong>프로그램</strong>(완성된 앱/결과물).
              </p>
            </div>
          </div>

          <div className={`${grid2} text-xs`}>
            <div className="p-3.5 rounded-lg border border-indigo-200 bg-indigo-50/40 space-y-1.5">
              <div className="font-bold text-indigo-950">기계학습 6대 주요 유형</div>
              <ul className="text-slate-700 space-y-1 leading-relaxed">
                <li>
                  • <strong>분류·예측:</strong> 여러 그룹 중 하나로 나누는 것, 미래의 값을 추정하거나 결정하는 것 (개/고양이, 가격 예측)
                </li>
                <li>
                  • <strong>인식:</strong> 무언가를 인식하고 이해하는 것 (감정 상태 체크)
                </li>
                <li>
                  • <strong>군집:</strong> 비슷한 데이터를 같은 그룹으로 묶는 것
                </li>
                <li>
                  • <strong>자연어 처리:</strong> 사람이 쓰는 언어를 이해하고 처리하게 하는 것
                </li>
                <li>
                  • <strong>생성:</strong> 새로운 데이터나 콘텐츠를 만드는 것
                </li>
              </ul>
            </div>

            <div className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50/40 space-y-1.5">
              <div className="font-bold text-emerald-950">기계학습 6대 대표 적용 사례</div>
              <ul className="text-slate-700 space-y-1 leading-relaxed">
                <li>
                  • <strong>추천 시스템:</strong> 유튜브·넷플릭스·쇼핑몰 취향 저격 추천
                </li>
                <li>
                  • <strong>이미지 인식:</strong> 스마트폰 얼굴 잠금 해제, 자율주행 카메라
                </li>
                <li>
                  • <strong>기계 번역:</strong> 외국어 문장을 한국어로 바로 번역
                </li>
                <li>
                  • <strong>의료진 진단 및 이미지 분석:</strong> X-ray·CT·MRI에서 병 찾기
                </li>
                <li>
                  • <strong>금융 및 주식 예측:</strong> 주가 흐름 예상, 도난 카드 결제 차단
                </li>
                <li>
                  • <strong>농업 및 기후변화:</strong> 스마트팜 작물 병해충·태풍·날씨 예측
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Section 1: 순서도 5대 도형 */}
      {show('flowchart') && (
        <div
          data-pdf-block="section-1"
          className={`${cardClass} border-slate-200`}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <GitBranch className="w-4 h-4 text-blue-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              1. 순서도(Flowchart) 5대 표준 도형 완벽 정리
            </h3>
          </div>

          <div className={forPdf ? '' : 'overflow-x-auto -mx-1 px-1 sm:mx-0 sm:px-0'}>
            <table
              className={`w-full text-xs text-left text-slate-700 border-collapse ${
                forPdf ? '' : 'min-w-[480px]'
              }`}
            >
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-900 font-bold">
                  <th className="py-2.5 px-3">도형 모양</th>
                  <th className="py-2.5 px-3">기호 명칭</th>
                  <th className="py-2.5 px-3">의미 및 역할</th>
                  <th className="py-2.5 px-3">파이썬 대응 코드</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-3">
                    <div className="w-14 h-6 rounded-full border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center text-[10px] font-bold text-emerald-800">
                      타원
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-900">시작, 끝</td>
                  <td className="py-3 px-3">
                    프로그램의 <strong>시작(Start)</strong>과 <strong>끝(End)</strong>을 나타냄
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-500">프로그램 시작 및 종료</td>
                </tr>
                <tr>
                  <td className="py-3 px-3">
                    <div className="relative w-14 h-6">
                      <svg viewBox="0 0 56 24" className="w-full h-full">
                        <polygon
                          points="8,2 54,2 48,22 2,22"
                          className="fill-blue-50 stroke-blue-500 stroke-2"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-blue-800">
                        평행사변형
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-900">입력 (Input)</td>
                  <td className="py-3 px-3">
                    키보드나 센서로부터 외부 데이터를 <strong>입력</strong>받음
                  </td>
                  <td className="py-3 px-3 font-mono text-blue-700 font-semibold">input()</td>
                </tr>
                <tr>
                  <td className="py-3 px-3">
                    <div className="relative w-14 h-6">
                      <svg viewBox="0 0 56 24" className="w-full h-full">
                        <path
                          d="M 2 2 L 54 2 L 54 18 C 40 12, 28 24, 2 18 Z"
                          className="fill-indigo-50 stroke-indigo-600 stroke-2"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-indigo-900 pb-1">
                        물결사각형
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-900">출력 (Output)</td>
                  <td className="py-3 px-3">
                    아랫변이 물결(웨이브) 모양인 직사각형으로 <strong>화면/문서 출력</strong>을 나타냄
                  </td>
                  <td className="py-3 px-3 font-mono text-indigo-700 font-semibold">print()</td>
                </tr>
                <tr>
                  <td className="py-3 px-3">
                    <div className="w-14 h-6 border-2 border-amber-500 bg-amber-50 flex items-center justify-center text-[10px] font-bold text-amber-800 rounded-[2px]">
                      직사각형
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-900">처리 (Process)</td>
                  <td className="py-3 px-3">
                    값의 <strong>연산</strong>, 사칙계산, 변수 값 대입 및 할당
                  </td>
                  <td className="py-3 px-3 font-mono text-amber-700 font-semibold">
                    total = 0, i = i + 1
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3">
                    <div className="relative w-14 h-7">
                      <svg viewBox="0 0 56 28" className="w-full h-full">
                        <polygon
                          points="28,2 54,14 28,26 2,14"
                          className="fill-purple-50 stroke-purple-500 stroke-2"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-purple-800">
                        마름모
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-900">판단 (Decision)</td>
                  <td className="py-3 px-3">
                    조건식을 평가하여 <strong>참(Yes)/거짓(No)</strong>으로 분기
                  </td>
                  <td className="py-3 px-3 font-mono text-purple-700 font-semibold">
                    if score &gt;= 80:
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3 text-center font-bold text-lg text-slate-600">→ ↓</td>
                  <td className="py-3 px-3 font-semibold text-slate-900">흐름선 (Flowline)</td>
                  <td className="py-3 px-3">명령이 실행되는 방향과 순서를 가리키는 화살표</td>
                  <td className="py-3 px-3 font-mono text-slate-500">코드의 위→아래 실행 흐름</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <div className="font-bold text-slate-900">대표 순서도 실습 알고리즘 요약</div>
            <div>
              • <strong>1부터 10까지의 합:</strong> N=10 입력 ➔ total=0, i=1 ➔{' '}
              <code>i &lt;= 10</code> 반복 누적 ➔ 합계 <code>55</code> 출력
            </div>
            <div>
              • <strong>나만의 자판기:</strong> 메뉴·금액 입력 ➔ <code>money &gt;= price</code>{' '}
              마름모 조건 비교 ➔ 음료·거스름돈 출력
            </div>
            <div>
              • <strong>구구단 출력:</strong> 단(dan) 입력 ➔ <code>i</code>를 1~9까지 반복하며{' '}
              <code>dan × i</code> 출력
            </div>
          </div>
        </div>
      )}

      {/* Section 2: 실생활 모델링 */}
      {show('modeling') && (
        <div
          data-pdf-block="section-2"
          className={`${cardClass} border-slate-200`}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              2. 실생활 문제 모델링 : [입력 / 출력 / 조건 / 변수] 구분 기준
            </h3>
          </div>

          <div className={grid2}>
            <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200">
              <div className="font-bold text-xs text-blue-900">📥 입력 (Input)</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                사용자나 센서가 프로그램에 제공하는 시작 정보 (예: 나이, 투입 금액, 센서 측정 온도).
                파이썬의 <code className="text-blue-700 font-bold">input()</code> 함수로 받아옵니다.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
              <div className="font-bold text-xs text-emerald-900">📤 출력 (Output)</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                계산이나 판단을 거쳐 모니터 화면, 스피커로 전달하는 최종 결과 (예: 결제 요금, 합격
                메시지, 잔돈). 파이썬의 <code className="text-emerald-700 font-bold">print()</code>{' '}
                함수로 출력합니다.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-purple-50/70 border border-purple-200">
              <div className="font-bold text-xs text-purple-900">⚖️ 조건 (Condition)</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                상황에 따라 다른 동작을 하도록 결정하는 참(True)/거짓(False) 기준 (예: 나이가 19세
                미만인가?, 온도가 28도 이상인가?). 파이썬의{' '}
                <code className="text-purple-700 font-bold">if / elif</code> 문에 해당합니다.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
              <div className="font-bold text-xs text-amber-900">📦 변수 (Variable)</div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                변하는 데이터나 계산 결과를 기억해 두는 이름 붙은 저장 상자 (예: age, money,
                current_temp, count). 필요할 때 언제든 새로운 값을 대입할 수 있습니다.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
            <div className="font-bold text-slate-900">추가 실전 예시: 라면 만들기 모델링</div>
            <div>
              • <strong>입력:</strong> 라면 종류, 물 양(ml), 온도 센서 물 온도 ·{' '}
              <strong>출력:</strong> &quot;면·스프 투입&quot;, &quot;라면 완성!&quot; 알림 ·{' '}
              <strong>조건:</strong> <code>temp &gt;= 100</code>, <code>remain_time &lt;= 0</code> ·{' '}
              <strong>변수:</strong> <code>remain_time</code>(남은 조리 시간)
            </div>
          </div>
        </div>
      )}

      {/* Section 3: 파이썬 필수 문법 및 시험 함정 */}
      {show('python') && (
        <div
          data-pdf-block="section-3"
          className={`${cardClass} border-slate-200`}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Code className="w-4 h-4 text-indigo-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              3. 파이썬 프로그래밍 시험 단골 출제 함정 총정리
            </h3>
          </div>

          <div className="space-y-3">
            {/* Trap 1 */}
            <div className="p-4 rounded-lg border border-red-200 bg-red-50/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-red-900">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>함정 1: input()의 반환값은 숫자를 입력해도 무조건 str(문자열)!</span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                사용자가 키보드로 10과 20을 입력해도{' '}
                <code className="bg-white px-1 py-0.5 rounded border border-red-200">
                  a = input()
                </code>
                은 숫자가 아닌 <strong>문자열(str)</strong>로 저장됩니다. 따라서{' '}
                <code className="font-mono">a + b</code>를 하면 30이 아니라{' '}
                <strong className="text-red-800">&quot;1020&quot;</strong>으로 문자열이 이어붙습니다!
                숫자로 계산하려면 반드시 <code className="text-blue-700 font-bold">int(input())</code>{' '}
                또는 <code className="text-blue-700 font-bold">float(input())</code>(예:
                30.0)를 써야 합니다.
              </p>
            </div>

            {/* Trap 2 */}
            <div className="p-4 rounded-lg border border-amber-200 bg-amber-50/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>함정 2: range(start, stop)에서 stop 값은 절대 포함되지 않는다!</span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">
                  range(5)
                </code>
                는 1~5가 아니라 <strong className="text-amber-800">0, 1, 2, 3, 4</strong> (총 5번)입니다.
                <br />
                <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-200">
                  range(1, 10)
                </code>
                은 1부터 10까지가 아니라 <strong className="text-amber-800">1부터 9까지</strong>입니다.
              </p>
            </div>

            {/* Trap 3 */}
            <div className="p-4 rounded-lg border border-blue-200 bg-blue-50/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                <CheckCircle className="w-4 h-4 text-blue-600 shrink-0" />
                <span>기억하기: if 조건문의 콜론(:)과 들여쓰기(Indentation)</span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                파이썬은 괄호{} 대신 <strong className="text-blue-800">콜론(:)</strong>과{' '}
                <strong className="text-blue-800">들여쓰기(스페이스 4칸 또는 Tab)</strong>로 코드의
                포함 관계를 결정합니다. 들여쓰기를 하지 않으면 <em>IndentationError</em>가 발생합니다.
              </p>
            </div>

            {/* Trap 4 */}
            <div className="p-4 rounded-lg border border-purple-200 bg-purple-50/40">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
                <CheckCircle className="w-4 h-4 text-purple-600 shrink-0" />
                <span>기억하기: while문의 무한 루프 탈출 조건</span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                while문은 조건식이 참(True)인 동안 계속 실행됩니다. 루프 내부에서{' '}
                <code className="font-mono bg-white px-1 py-0.5 rounded">count = count + 1</code>처럼
                변수를 바꿔주지 않으면 조건이 영원히 참이 되어 프로그램이 멈추지 않는{' '}
                <strong className="text-purple-800">무한 루프(Infinite Loop)</strong>에 빠집니다.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/40 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-emerald-900">
                실습 핵심 패턴: 나만의 자판기(if문) &amp; 구구단(for문)
              </div>
              <div>
                • <strong>자판기(if-elif-else):</strong>{' '}
                <code className="font-mono bg-white px-1 py-0.5 rounded">if menu == 1:</code> 로 가격
                결정 후 <code className="font-mono bg-white px-1 py-0.5 rounded">if money &gt;= price:</code>{' '}
                로 거스름돈(<code className="font-mono">money - price</code>) 계산
                <br />• <strong>구구단(for문):</strong>{' '}
                <code className="font-mono bg-white px-1 py-0.5 rounded">
                  for i in range(1, 10): print(dan, &quot;x&quot;, i, &quot;=&quot;, dan * i)
                </code>{' '}
                (10은 포함 안 됨!)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: 자연어 처리 핵심 요약 */}
      {show('nlp') && (
        <div
          data-pdf-block="section-4"
          className={`${cardClass} border-slate-200`}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Terminal className="w-4 h-4 text-teal-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              4. 자연어 처리(Natural Language Processing) 핵심 개념 요약
            </h3>
          </div>

          <div className={`${grid3Sm} text-xs`}>
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
              <div className="font-bold text-slate-900">자연어 vs 프로그래밍 언어</div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                사람이 일상에서 소통하는 언어는 유연하지만 중의성(모호성)이 있습니다. 반면
                프로그래밍 언어는 문법과 규칙이 엄격합니다.
              </p>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
              <div className="font-bold text-slate-900">토큰화 (Tokenization)</div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                긴 문장을 컴퓨터가 처리할 수 있도록 단어, 형태소, 음절 단위의 기본 조각(토큰)으로
                잘라 나누는 전처리 작업입니다.
              </p>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
              <div className="font-bold text-slate-900">불용어 (Stopwords) 제거</div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                &quot;은, 는, 이, 가, 그리고&quot;와 같이 빈도는 높지만 문맥의 핵심 의미에는 영향이
                적은 조사와 접속사를 필터링하는 과정입니다.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Section 5: 기계학습 (지도학습, 비지도학습, 강화학습) 핵심 총정리 */}
      {show('ml') && (
        <div
          data-pdf-block="section-5"
          className={`${cardClass} border-indigo-200`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-indigo-100 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-600 shrink-0" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                5. 기계학습(Machine Learning) 3대 학습 방식 완벽 정리
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-100 text-indigo-800">
              수업 신규 진도 필수 출제
            </span>
          </div>

          {/* 3대 학습 방식 비교 카드 */}
          <div className={`${grid3} text-xs`}>
            {/* 1. 지도학습 */}
            <div className="p-3.5 rounded-xl border-2 border-blue-200 bg-blue-50/50 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-blue-900 text-sm">① 지도학습</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-600 text-white font-semibold">
                    정답(레이블) 있음
                  </span>
                </div>
                <p className="text-[11px] text-blue-800 mt-1">
                  선생님이 정답을 알려주듯 <strong>문제와 정답(레이블/Label)</strong>을 함께 주어 둘
                  사이의 규칙을 학습시키는 방식
                </p>

                <div className="mt-3 space-y-2 pt-2 border-t border-blue-200/60">
                  <div className="p-2 rounded bg-white border border-blue-100">
                    <strong className="text-blue-950 block">🏷️ 분류 (Classification)</strong>
                    <span className="text-slate-600 text-[11px] block mt-0.5">
                      결과를 <strong>이산적인 범주(종류/클래스)</strong>로 나누어 예측
                    </span>
                    <span className="text-[10px] text-blue-700 block mt-1">
                      예: 스팸 메일 여부, 질병 양성/음성, 합격/불합격, 고양이/강아지 사진 판별
                    </span>
                  </div>

                  <div className="p-2 rounded bg-white border border-blue-100">
                    <strong className="text-blue-950 block">📈 회귀 (Regression)</strong>
                    <span className="text-slate-600 text-[11px] block mt-0.5">
                      결과를 <strong>연속적인 수치(숫자/크기)</strong>로 예측
                    </span>
                    <span className="text-[10px] text-blue-700 block mt-1">
                      예: 내일 낮 최고 기온(℃), 기말고사 예상 점수, 아파트 매매가 예측
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-bold text-blue-900 bg-blue-100/70 p-1.5 rounded text-center">
                핵심: &quot;정답 라벨이 주어지는가?&quot; → YES!
              </div>
            </div>

            {/* 2. 비지도학습 */}
            <div className="p-3.5 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-emerald-900 text-sm">② 비지도학습</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-600 text-white font-semibold">
                    정답(레이블) 없음
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 mt-1">
                  <strong>정답(레이블)이 없는</strong> 대량의 데이터에서 컴퓨터가 스스로 유사도와 숨겨진
                  패턴, 규칙을 탐색하는 방식
                </p>

                <div className="mt-3 space-y-2 pt-2 border-t border-emerald-200/60">
                  <div className="p-2 rounded bg-white border border-emerald-100">
                    <strong className="text-emerald-950 block">🧩 군집화 (Clustering)</strong>
                    <span className="text-slate-600 text-[11px] block mt-0.5">
                      유사한 특성을 가진 데이터끼리 몇 개의 묶음(그룹)으로 묶는 작업
                    </span>
                    <span className="text-[10px] text-emerald-700 block mt-1">
                      대표 알고리즘: <strong>k-평균(K-Means)</strong>,{' '}
                      <br />
                      예: 쇼핑몰 고객 소비 패턴별 그룹화, 유사 뉴스 기사 묶기
                    </span>
                  </div>

                  <div className="p-2 rounded bg-white border border-emerald-100">
                    <strong className="text-emerald-950 block">
                      🛒 연관 규칙 (Association Rule)
                    </strong>
                    <span className="text-slate-600 text-[11px] block mt-0.5">
                      데이터 간에 &apos;함께 발생하는 동시 구매 상관관계&apos;를 분석
                    </span>
                    <span className="text-[10px] text-emerald-700 block mt-1">
                      대표 예시: <strong>장바구니 분석(Market Basket Analysis)</strong>
                      <br />
                      &quot;치킨을 산 고객은 콜라도 함께 구매한다&quot;, 연관 상품 추천
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-bold text-emerald-900 bg-emerald-100/70 p-1.5 rounded text-center">
                핵심: &quot;정답 라벨이 없는 상태에서 그룹/규칙을 찾는가?&quot; → YES!
              </div>
            </div>

            {/* 3. 강화학습 */}
            <div className="p-3.5 rounded-xl border-2 border-amber-200 bg-amber-50/50 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-amber-900 text-sm">③ 강화학습</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-600 text-white font-semibold">
                    보상과 시행착오
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 mt-1">
                  <strong>에이전트(주체)</strong>가 <strong>환경</strong>에서 수많은 행동을 해보며,
                  잘하면 <strong>보상(Reward)</strong>, 못하면 <strong>벌점</strong>을 받아 최적의 수를
                  찾는 방식
                </p>

                <div className="mt-3 space-y-2 pt-2 border-t border-amber-200/60">
                  <div className="p-2 rounded bg-white border border-amber-100">
                    <strong className="text-amber-950 block">🎯 핵심 3요소</strong>
                    <ul className="text-slate-600 text-[11px] space-y-0.5 mt-1 list-disc list-inside">
                      <li>
                        <strong>에이전트 (Agent)</strong>: 행동을 취하는 주체(AI)
                      </li>
                      <li>
                        <strong>환경 (Environment)</strong>: 에이전트가 놓인 상황/게임판
                      </li>
                      <li>
                        <strong>보상 (Reward)</strong>: 행동 결과에 따른 점수(+/-)
                      </li>
                    </ul>
                  </div>

                  <div className="p-2 rounded bg-white border border-amber-100">
                    <strong className="text-amber-950 block">🎮 대표 실생활 활용 사례</strong>
                    <span className="text-[10px] text-amber-800 block mt-1">
                      • 이세돌 9단과 대국한 바둑 AI <strong>알파고(AlphaGo)</strong>
                      <br />
                      • 보행 균형을 스스로 터득하는 로봇 제어
                      <br />
                      • 도로 상황별 최적 주행을 학습하는 자율주행 자동차
                      <br />• 스타크래프트, 체스 등 복잡한 전략 게임 AI
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-bold text-amber-900 bg-amber-100/70 p-1.5 rounded text-center">
                핵심: &quot;보상(Reward)을 극대화하는 시행착오인가?&quot; → YES!
              </div>
            </div>
          </div>

          {/* 시험 단골 함정 & 30초 암기 표 */}
          <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-red-900">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>기말고사 시험지에서 1초 만에 답 찾는 핵심 함정 포인트!</span>
            </div>

            <div className={`${grid2Sm} text-[11px] text-slate-700`}>
              <div className="p-2.5 rounded bg-white border border-red-200">
                <strong className="text-red-700 block mb-0.5">
                  ⚠️ 함정 1: &quot;군집화&quot;와 &quot;분류&quot;의 결정적 차이
                </strong>
                둘 다 데이터를 묶는 것 같지만, 사전에 <strong>정답 라벨이 있으면 지도학습(분류)</strong>
                이고, <strong>정답 라벨이 없으면 비지도학습(군집화)</strong>입니다!
              </div>

              <div className="p-2.5 rounded bg-white border border-red-200">
                <strong className="text-red-700 block mb-0.5">
                  ⚠️ 함정 2: &quot;분류&quot;와 &quot;회귀&quot;의 결과값 형태
                </strong>
                분류의 결과는 <strong>&quot;사과/배&quot;, &quot;스팸/정상&quot; 같은 이름(범주)</strong>
                이고, 회귀의 결과는 <strong>&quot;85.5점&quot;, &quot;32.0도&quot; 같은 연속적인 숫자(수치)</strong>
                입니다!
              </div>

              <div className="p-2.5 rounded bg-white border border-red-200 col-span-2">
                <strong className="text-red-700 block mb-0.5">
                  ⚠️ 함정 3: 마트 영수증 장바구니 분석 = 연관 규칙 (비지도학습)
                </strong>
                &quot;치킨을 사면 콜라도 함께 산다&quot;처럼 어떤 사건이 함께 일어나는지 동시 발생
                규칙을 찾는 것은 무조건 <strong>비지도학습의 연관 규칙</strong>입니다!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 6: 인공신경망(ANN) · 퍼셉트론 · 딥러닝 핵심 총정리 */}
      {show('ann') && (
        <div
          data-pdf-block="section-6"
          className={`${cardClass} border-violet-200`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-violet-100 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-violet-600 shrink-0" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                6. 인공신경망(ANN) · 퍼셉트론 · 심층신경망(DNN) · 딥러닝 총정리
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-violet-100 text-violet-800">
              최신 수업 핵심 개념
            </span>
          </div>

          {/* 1) ANN & 퍼셉트론 기본 + 포함 관계 */}
          <div className={`${grid2} text-xs`}>
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-1.5">
              <div className="font-bold text-sm text-blue-900">
                🧠 인공신경망 (ANN, Artificial Neural Network)
              </div>
              <p className="text-slate-700 leading-relaxed">
                인공적으로 인간의 <strong>뇌 신경망을 모방하여</strong> 구성한 신경망이라는 전체 개념을 의미하며 신경망이라고도 부른다
              </p>
              <div className="text-[11px] font-bold text-blue-800 bg-white/80 px-2.5 py-1.5 rounded border border-blue-100">
                포함 관계: 인공지능(AI) ⊃ 기계학습(ML) ⊃ 인공신경망(ANN) ⊃ 딥러닝
              </div>
            </div>

            <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-1.5">
              <div className="font-bold text-sm text-indigo-900">⚡ 퍼셉트론 (Perceptron)</div>
              <p className="text-slate-700 leading-relaxed">
                인공신경망을 이루는 <strong>가장 기본이 되는 구성 요소이고</strong> 다수의 신호를 입력값과 하나의 신호로 출력한다.
              </p>
              <div className="text-[11px] font-mono font-bold text-indigo-800 bg-white/80 px-2.5 py-1.5 rounded border border-indigo-100">
                입력(x) × 가중치(w)의 합 → 활성화 함수 → 출력(y)
              </div>
            </div>
          </div>

          {/* 2) 5대 구성 요소 */}
          <div className={`${grid5} text-xs`}>
            <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1">
              <div className="font-bold text-emerald-900">① 입력층 (Input Layer)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                외부 데이터(이미지 픽셀, 수치 등)를 신경망으로 <strong>가장 먼저 받아들이는 층</strong>
                입니다.
              </p>
            </div>

            <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 space-y-1">
              <div className="font-bold text-amber-900">② 가중치 (Weight)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                각 입력 신호의 <strong>중요도</strong>를 나타내는 곱셈 수치로, 학습을 통해 오차를
                줄이도록 계속 조절됩니다.
              </p>
            </div>

            <div className="p-3 rounded-xl border border-violet-200 bg-violet-50/50 space-y-1">
              <div className="font-bold text-violet-900">③ 은닉층 (Hidden Layer)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                은닉층으로 들어온 값과 가중치를 계산한 값을 <strong>활성화 함수로 비선형적으로</strong> 변환해 다음 층에 전달한다
              </p>
            </div>

            <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/50 space-y-1">
              <div className="font-bold text-rose-900">④ 출력층 (Output Layer)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                계산을 마친 <strong>최종 예측값·분류 결과</strong>를 외부로 내보내는 마지막 층입니다.
              </p>
            </div>

            <div className="p-3 rounded-xl border border-cyan-200 bg-cyan-50/50 space-y-1">
              <div className="font-bold text-cyan-900">⑤ 활성화 함수</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                가중합을 받아 다음 층으로 <strong>신호를 전달할지 여부와 세기</strong>를 결정하는
                함수입니다. 입력된 값의 가중합을 비선형적으로 변환해 출력하는 함수이다. (예:시그모이드, ReLU)
              </p>
            </div>
          </div>

          {/* 3) MLP, DNN, 딥러닝 비교 */}
          <div className={`${grid3} text-xs`}>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="font-bold text-slate-900">🔹 다층 퍼셉트론 (MLP)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                입력층과 출력층 사이에 <strong>은닉층을 1개 이상 추가</strong>한 신경망 구조입니다.
                단층 퍼셉트론으로 풀기 힘든 복잡한 비선형 문제도 해결할 수 있습니다.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-violet-200 bg-violet-50/40 space-y-1.5">
              <div className="font-bold text-violet-900">🔷 심층 신경망 (DNN)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                다층 퍼셉트론에서 <strong>은닉층을 여러 개(2개 이상) 깊게</strong> 쌓아 올려 더욱
                정교하고 추상적인 특징까지 학습하는 신경망입니다.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/40 space-y-1.5">
              <div className="font-bold text-teal-900">🚀 딥러닝 (Deep Learning)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                <strong>심층 신경망(DNN)</strong> 등 여러 층의 인공신경망을 이용해 방대한 데이터로부터
                기계가 <strong>스스로 특징을 추출하고 학습</strong>하는 기계학습의 한 분야입니다.
              </p>
            </div>
          </div>

          {/* 시험 단골 함정 포인트 */}
          <div className="p-4 rounded-xl border border-red-200 bg-red-50/50 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-red-900">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>시험에서 헷갈리기 쉬운 핵심 구분 포인트!</span>
            </div>
            <div className={`${grid2Sm} text-[11px] text-slate-700`}>
              <div className="p-2.5 rounded bg-white border border-red-200">
                <strong className="text-red-700 block mb-0.5">⚠️ 가중치(Weight) vs 활성화 함수</strong>
                <strong>가중치</strong>는 입력 신호에 곱해지는 <em>중요도 값(학습으로 수정됨)</em>이고,{' '}
                <strong>활성화 함수</strong>는 그 합을 받아 <em>출력 신호를 결정하는 함수</em>입니다.
              </div>
              <div className="p-2.5 rounded bg-white border border-red-200">
                <strong className="text-red-700 block mb-0.5">⚠️ 은닉층(Hidden) vs 출력층(Output)</strong>
                <strong>은닉층</strong>은 입력층과 출력층 사이에서 특징을 추출하는 <em>중간 처리층</em>
                이고, 최종 답을 내보내는 곳은 <strong>출력층</strong>입니다.
              </div>
            </div>
          </div>

          {/* 4) 텐서플로 플레이그라운드: ReLU vs Sigmoid & 딥러닝 4대 활용 분야 */}
          <div className={`${grid2} text-xs`}>
            <div className="p-4 rounded-xl border border-cyan-200 bg-cyan-50/40 space-y-1.5">
              <div className="font-bold text-cyan-950">
                텐서플로 플레이그라운드: ReLU vs Sigmoid 쉬운 비교
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                • <strong>Sigmoid(시그모이드):</strong> 어떤 숫자가 들어와도{' '}
                <strong>0과 1 사이의 부드러운 S자 곡선(확률)</strong>으로 꾹 눌러 담습니다.
                &quot;맞다/아니다&quot;를 고르는 마지막 출력층에 좋지만, 층이 깊어지면 신호가 점점
                약해져 학습이 느려지는 <strong>기울기 소실</strong> 단점이 있습니다.
                <br />• <strong>ReLU(렐루):</strong> 0 이하의 마이너스(-)는{' '}
                <strong>0으로 깔끔히 버리고</strong>, 0보다 큰 플러스(+)는{' '}
                <strong>입력값 그대로 통과</strong>시킵니다. 계산이 빠르고 신호가 약해지지 않아{' '}
                <strong>딥러닝 은닉층 기본 함수</strong>로 가장 많이 쓰입니다.
              </p>
            </div>
            <div className="p-4 rounded-xl border border-violet-200 bg-violet-50/40 space-y-1.5">
              <div className="font-bold text-violet-950">딥러닝 주요 활용 분야 4가지</div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                ① <strong>컴퓨터 비전</strong> (컴퓨터가 이미지와 영상에서 객체를 식별하고 특성을 파악하는 분야이다)
                <br />② <strong>자연어 처리</strong> 컴퓨터가 사람이 사용하는 언어인 자연어를 이해하고 처리하는 분야이다)
                <br />③ <strong>음성 인식</strong> (사람의 음성 명령을 컴퓨터가 이해하고 처리하는 분야이다)
                <br />④ <strong>생성</strong> (텍스트, 이미지, 음성, 영상과 같은 콘텐츠를 생성하거나 변환하는 기술을 연구하는 분야이다)
              </p>
            </div>
          </div>

          {/* 5) 머신러닝(ML) vs 딥러닝(DL) 핵심 차이 */}
          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2 text-xs">
            <div className="font-bold text-indigo-950">
              ⚖️ 머신러닝(기계학습)과 딥러닝의 핵심 차이
            </div>
            <div className={forPdf ? '' : 'overflow-x-auto'}>
              <table
                className={`w-full text-[11px] text-left border-collapse bg-white rounded-lg overflow-hidden border border-indigo-100 ${
                  forPdf ? '' : 'min-w-[420px]'
                }`}
              >
                <thead>
                  <tr className="bg-indigo-50 border-b border-indigo-200 text-slate-900 font-bold">
                    <th className="py-2 px-3">구분</th>
                    <th className="py-2 px-3 text-blue-700">머신러닝 (ML)</th>
                    <th className="py-2 px-3 text-violet-700">딥러닝 (DL)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2 px-3 font-bold">특징(힌트) 찾기</td>
                    <td className="py-2 px-3">
                      <strong>사람이 직접</strong> 정해 줌
                    </td>
                    <td className="py-2 px-3">
                      <strong>AI가 스스로</strong> 찾아냄
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-bold">필요한 데이터</td>
                    <td className="py-2 px-3">비교적 적은 데이터도 가능</td>
                    <td className="py-2 px-3">아주 많은 데이터가 필요함</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-bold">잘하는 문제</td>
                    <td className="py-2 px-3">숫자 표, 간단한 분류·예측</td>
                    <td className="py-2 px-3">사진, 목소리, 번역 등 복잡한 문제</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="text-[11px] font-semibold text-indigo-900">
              💡 핵심: <strong>머신러닝 ⊃ 딥러닝</strong> | 사람이 특징을 고르면 머신러닝, AI가 스스로 특징까지 찾으면 딥러닝!
            </div>
          </div>
        </div>
      )}

      {/* Section 7: ANN · DNN · CNN · KNN · MNIST · KERAS · 28x28 / 0~255 / 2^8 / 8비트 */}
      {show('models') && (
        <div
          data-pdf-block="section-7"
          className={`${cardClass} border-teal-200`}
        >
          <div className="flex items-center gap-2 pb-2 border-b border-teal-100">
            <Grid className="w-4 h-4 text-teal-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              7. 신경망 모델 (ANN · DNN · CNN · KNN) · MNIST · KERAS · 손글씨 인식 원리
            </h3>
          </div>

          <div className={`${grid4} text-xs`}>
            <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 space-y-1">
              <div className="font-bold text-blue-950">ANN (인공신경망)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                인공적으로 인간의 뇌 신경망을 모방하여 구성한 신경망이라는 전체 개념을 의미하며 신경망이라고도 부른다.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-violet-200 bg-violet-50/40 space-y-1">
              <div className="font-bold text-violet-950">DNN (심층 신경망)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                은닉층을 2개 이상 깊게 쌓아 복잡한 문제도 스스로 풀어내는 딥러닝 모델.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1">
              <div className="font-bold text-emerald-950">CNN (합성곱 신경망)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                작은 돋보기(필터)로 사진을 훑어 선·모양 특징을 뽑아내는{' '}
                <strong>이미지 인식 최강 모델</strong>.
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 space-y-1">
              <div className="font-bold text-amber-950">KNN (k-최근접 이웃)</div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                신경망이 아니라 데이터 간 거리를 재어 가장 가까운 이웃 K개끼리 묶어 주는{' '}
                <strong>거리 기반 군집화(비지도학습) 알고리즘</strong>.
              </p>
            </div>
          </div>

          <div className={`${grid2} text-xs`}>
            <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-1">
              <div className="font-bold text-indigo-950">
                MNIST &amp; 28×28 · 0~255 · 2⁸ · 8비트
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                • <strong>MNIST:</strong> 0~9 손글씨 숫자 흑백 이미지 7만 장이 담긴 대표 연습 데이터셋.
                <br />• <strong>28×28:</strong> 가로 28칸 × 세로 28칸 = 총{' '}
                <strong>784개 픽셀(작은 점)</strong>.
                <br />• <strong>8비트 · 2⁸ · 0~255:</strong> 점 1개 진하기를{' '}
                <strong>8비트(1바이트)</strong>로 저장해{' '}
                <strong>2의 8제곱(2⁸) = 256단계</strong> 숫자로 표현! (
                <strong>0 = 흰색 바탕</strong>, 숫자가 클수록 진해져서{' '}
                <strong>255 = 가장 진한 검은색 글씨</strong>)
              </p>
            </div>
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 space-y-1">
              <div className="font-bold text-rose-950">KERAS (케라스)</div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                복잡한 신경망 수학을 직접 코딩하지 않고도 레고 블록 조립하듯{' '}
                <strong>짧고 쉬운 파이썬 코드로 ANN·DNN·CNN을 만들어 학습</strong>시키는 딥러닝
                도구(라이브러리)입니다.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-2 text-xs">
            <div className="font-bold text-teal-950">
              ✏️ 손으로 그린 숫자 데이터를 컴퓨터(신경망)가 알아보는 4단계 원리
            </div>
            <div className={`${grid4} text-[11px] text-slate-700 leading-relaxed`}>
              <div className="p-2.5 rounded-lg bg-white border border-teal-200">
                <strong className="text-teal-800 block mb-0.5">
                  1단계: 격자로 쪼개기 (28×28)
                </strong>
                종이 위에 쓴 숫자를 가로 28칸·세로 28칸, 총 <strong>784개 작은 칸(픽셀)</strong>으로
                잘게 나눕니다.
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-teal-200">
                <strong className="text-teal-800 block mb-0.5">
                  2단계: 진하기 숫자로 바꾸기 (0~255)
                </strong>
                컴퓨터는 그림 대신 숫자만 읽으므로 빈 종이는 <strong>0(흰색)</strong>, 펜이 진하게
                지나간 칸은 <strong>최대 255(가장 진함)</strong>의 숫자로 바꿉니다.
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-teal-200">
                <strong className="text-teal-800 block mb-0.5">3단계: 은닉층에서 모양 찾기</strong>
                784개 숫자가 입력층에 들어가면 <strong>은닉층</strong>(특히 CNN 필터)이
                동그라미·직선·꺾인 선 같은 특징을 찾아냅니다.
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-teal-200">
                <strong className="text-teal-800 block mb-0.5">
                  4단계: 출력층에서 정답 고르기 (0~9)
                </strong>
                마지막 <strong>출력층</strong>에서 0~9까지 10개 숫자 중 가장 확률이 높은 숫자를 최종
                정답으로 말합니다.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

interface CheatSheetProps {
  sessionId?: string | null;
  studentInfo?: StudentAuthInfo;
  isTeacher?: boolean;
}

export const CheatSheet: React.FC<CheatSheetProps> = ({
  sessionId = null,
  studentInfo,
  isTeacher = false,
}) => {
  const [activeSection, setActiveSection] = useState<SectionKey>('all');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [permissionRecord, setPermissionRecord] = useState<CheatSheetRequestRecord | null>(null);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState<'download' | 'preview' | null>(
    null
  );
  const [waitModalAction, setWaitModalAction] = useState<'download' | 'preview' | null>(null);
  const [pendingAutoAction, setPendingAutoAction] = useState<'download' | 'preview' | null>(null);

  const pdfCaptureRef = useRef<HTMLDivElement>(null);
  const prevDownloadStatusRef = useRef<CheatSheetApprovalStatus>('none');
  const prevPreviewStatusRef = useRef<CheatSheetApprovalStatus>('none');

  const downloadStatus: CheatSheetApprovalStatus = permissionRecord?.downloadStatus || 'none';
  const previewStatus: CheatSheetApprovalStatus = permissionRecord?.previewStatus || 'none';
  const isDownloadApproved = downloadStatus === 'approved';
  const isPreviewApproved = previewStatus === 'approved';

  useEffect(() => {
    if (!sessionId) {
      setPermissionRecord(null);
      return;
    }

    const unsub = subscribeSingleCheatSheetRequest(
      sessionId,
      (req) => {
        setPermissionRecord(req);
      },
      (err) => {
        console.warn('CheatSheet permission listener note:', err.message);
      }
    );

    return () => unsub();
  }, [sessionId]);

  const executePdfDownload = async () => {
    if (isGeneratingPdf) return;
    const container = pdfCaptureRef.current;
    if (!container) {
      setPdfFeedback({
        type: 'error',
        message: 'PDF 출력 영역을 준비하는 중 오류가 발생했습니다. 다시 시도해 주세요.',
      });
      return;
    }

    setIsGeneratingPdf(true);
    setPdfFeedback(null);

    try {
      // Allow fonts and layout to settle
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const blocks = Array.from(
        container.querySelectorAll<HTMLElement>('[data-pdf-block]')
      );
      if (blocks.length === 0) {
        throw new Error('No PDF content blocks found');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10;
      const bottomMargin = 13;
      const contentWidth = pageWidth - margin * 2; // 190mm
      const usableHeight = pageHeight - margin - bottomMargin; // 274mm

      let cursorY = margin;

      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        const canvas = await html2canvas(block, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
          windowWidth: 794,
        });

        const imgWidthMm = contentWidth;
        const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;

        if (imgHeightMm <= usableHeight) {
          if (cursorY > margin && cursorY + imgHeightMm > pageHeight - bottomMargin) {
            pdf.addPage();
            cursorY = margin;
          }
          const imgData = canvas.toDataURL('image/png');
          pdf.addImage(imgData, 'PNG', margin, cursorY, imgWidthMm, imgHeightMm, undefined, 'FAST');
          cursorY += imgHeightMm + 4;
        } else {
          // Tall section: start on fresh page if needed and slice cleanly across pages
          if (cursorY > margin) {
            pdf.addPage();
            cursorY = margin;
          }
          const sliceHeightPx = Math.floor((usableHeight * canvas.width) / imgWidthMm);
          let offsetPx = 0;

          while (offsetPx < canvas.height) {
            const currentSlicePx = Math.min(sliceHeightPx, canvas.height - offsetPx);
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = currentSlicePx;
            const ctx = sliceCanvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
              ctx.drawImage(
                canvas,
                0,
                offsetPx,
                canvas.width,
                currentSlicePx,
                0,
                0,
                canvas.width,
                currentSlicePx
              );
            }
            const sliceHeightMm = (currentSlicePx * imgWidthMm) / canvas.width;
            const sliceData = sliceCanvas.toDataURL('image/png');
            pdf.addImage(
              sliceData,
              'PNG',
              margin,
              margin,
              imgWidthMm,
              sliceHeightMm,
              undefined,
              'FAST'
            );

            offsetPx += currentSlicePx;
            if (offsetPx < canvas.height) {
              pdf.addPage();
              cursorY = margin;
            } else {
              cursorY = margin + sliceHeightMm + 4;
            }
          }
        }

        // Yield briefly so UI remains responsive
        await new Promise((resolve) => setTimeout(resolve, 15));
      }

      // Add clean page footer numbers across all pages
      const totalPages = pdf.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        pdf.setPage(p);
        pdf.setFontSize(8.5);
        pdf.setTextColor(120, 130, 145);
        pdf.text(
          `1학년 5반 정보 기말고사 벼락치기 전체 요점노트   -   ${p} / ${totalPages}`,
          pageWidth / 2,
          pageHeight - 6,
          { align: 'center' }
        );
      }

      const fileName = '1학년5반_정보_벼락치기_전체요점노트.pdf';
      try {
        const blob = pdf.output('blob');
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      } catch {
        pdf.save(fileName);
      }

      setPdfFeedback({
        type: 'success',
        message: `전체 내용(0~7단원, 총 ${totalPages}쪽)이 PDF 파일로 다운로드되었습니다!`,
      });
      setTimeout(() => setPdfFeedback(null), 5000);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setPdfFeedback({
        type: 'error',
        message: 'PDF 파일 생성 중 오류가 발생했습니다. 미리보기 → 프린터 인쇄(PDF로 저장)를 이용해 주세요.',
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Watch real-time teacher approval transitions
  useEffect(() => {
    const prevD = prevDownloadStatusRef.current;
    const prevP = prevPreviewStatusRef.current;
    prevDownloadStatusRef.current = downloadStatus;
    prevPreviewStatusRef.current = previewStatus;

    if (prevD !== 'approved' && downloadStatus === 'approved') {
      if (pendingAutoAction === 'download' || waitModalAction === 'download') {
        setWaitModalAction(null);
        setPendingAutoAction(null);
        setPdfFeedback({
          type: 'success',
          message: '선생님이 PDF 다운로드를 수락했습니다! 다운로드를 시작합니다.',
        });
        executePdfDownload();
      }
    }

    if (prevP !== 'approved' && previewStatus === 'approved') {
      if (pendingAutoAction === 'preview' || waitModalAction === 'preview') {
        setWaitModalAction(null);
        setPendingAutoAction(null);
        setPdfFeedback({
          type: 'success',
          message: '선생님이 미리보기 · 인쇄를 수락했습니다!',
        });
        setIsPrintModalOpen(true);
      }
    }

    if (previewStatus !== 'approved' && isPrintModalOpen) {
      setIsPrintModalOpen(false);
    }
  }, [downloadStatus, previewStatus, pendingAutoAction, waitModalAction, isPrintModalOpen]);

  const sendTeacherApprovalRequest = async (type: 'download' | 'preview') => {
    if (!sessionId) {
      setPdfFeedback({
        type: 'error',
        message: '접속 세션 정보가 없습니다. 보안 잠금 화면으로 돌아가 다시 입장해 주세요.',
      });
      return;
    }

    setIsSubmittingRequest(type);
    setPendingAutoAction(type);
    setWaitModalAction(type);

    try {
      notifyTeacherPush({
        type: 'cheatsheet',
        eventId: `req-${sessionId}-${Date.now()}`,
        grade: studentInfo?.grade || '1',
        classNum: studentInfo?.classNum || '5',
        studentNumber: studentInfo?.studentNumber || '0',
        studentName: studentInfo?.studentName || '학생',
        requestType: type,
      });
      const record = await requestCheatSheetPermissionInFirestore({
        sessionId,
        grade: studentInfo?.grade || '1',
        classNum: studentInfo?.classNum || '5',
        studentNumber: studentInfo?.studentNumber || '0',
        studentName: studentInfo?.studentName || '학생',
        requestType: type,
      });
      setPermissionRecord(record);
      setPdfFeedback({
        type: 'info',
        message:
          type === 'download'
            ? '선생님 확인 화면에 PDF 다운로드 수락 요청을 보냈습니다. 선생님이 수락하면 바로 다운로드할 수 있습니다.'
            : '선생님 확인 화면에 미리보기 · 인쇄 수락 요청을 보냈습니다. 선생님이 수락하면 열람할 수 있습니다.',
      });
    } catch (err) {
      console.error('Failed to send cheatsheet approval request:', err);
      setPdfFeedback({
        type: 'error',
        message: '선생님께 승인 요청을 보내는 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      });
      setWaitModalAction(null);
      setPendingAutoAction(null);
    } finally {
      setIsSubmittingRequest(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (isDownloadApproved) {
      await executePdfDownload();
      return;
    }
    await sendTeacherApprovalRequest('download');
  };

  const handleOpenPreview = async () => {
    if (isPreviewApproved) {
      setIsPrintModalOpen(true);
      return;
    }
    await sendTeacherApprovalRequest('preview');
  };

  const handleModalPrint = async () => {
    if (!isPreviewApproved) {
      await sendTeacherApprovalRequest('preview');
      return;
    }
    window.print();
  };

  const activeWaitStatus: CheatSheetApprovalStatus =
    waitModalAction === 'download'
      ? downloadStatus
      : waitModalAction === 'preview'
      ? previewStatus
      : 'none';

  return (
    <>
      <div
        className={`max-w-5xl mx-auto w-full min-w-0 space-y-4 sm:space-y-6 ${
          isPrintModalOpen || !isPreviewApproved ? 'print:hidden' : ''
        }`}
      >
        {/* Header */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs min-w-0 overflow-hidden">
          <div className="flex flex-col gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  정보 교과 기말고사 벼락치기 핵심 요점정리
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  고1 눈높이로 정리한 프로그래밍·AI 기초, 순서도, 라면 등 실생활 모델링, 파이썬,
                  자연어 처리, 기계학습, 인공신경망·딥러닝(ML vs DL·ReLU vs Sigmoid),
                  ANN·DNN·CNN·KNN·MNIST·KERAS 총정리
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingPdf || isSubmittingRequest === 'download'}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg shadow-xs transition-colors min-h-[38px] ${
                    isDownloadApproved
                      ? 'text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400'
                      : downloadStatus === 'pending'
                      ? 'text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300'
                      : 'text-white bg-slate-800 hover:bg-slate-900'
                  }`}
                >
                  {isGeneratingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>전체 PDF 생성 중...</span>
                    </>
                  ) : isSubmittingRequest === 'download' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>수락 요청 중...</span>
                    </>
                  ) : isDownloadApproved ? (
                    <>
                      <FileDown className="w-4 h-4 shrink-0" />
                      <span>전체 내용 PDF 다운로드 (승인됨)</span>
                    </>
                  ) : downloadStatus === 'pending' ? (
                    <>
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>PDF 다운로드 수락 대기 중</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>전체 내용 PDF 다운로드</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenPreview}
                  disabled={isSubmittingRequest === 'preview'}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors min-h-[38px] border ${
                    isPreviewApproved
                      ? 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border-emerald-300'
                      : previewStatus === 'pending'
                      ? 'text-amber-900 bg-amber-50 hover:bg-amber-100 border-amber-300'
                      : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border-slate-200'
                  }`}
                >
                  {isSubmittingRequest === 'preview' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>수락 요청 중...</span>
                    </>
                  ) : isPreviewApproved ? (
                    <>
                      <Eye className="w-4 h-4 shrink-0" />
                      <span>미리보기 · 인쇄 (승인됨)</span>
                    </>
                  ) : previewStatus === 'pending' ? (
                    <>
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>미리보기 수락 대기 중</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                      <span>미리보기 · 인쇄</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                벼락치기 노트 <strong>PDF 다운로드</strong> 및 <strong>미리보기 · 인쇄</strong>는 버튼을 눌러 요청한 뒤{' '}
                <strong>선생님 확인에서 수락</strong>해 주셔야 이용할 수 있습니다.
              </span>
              {(isDownloadApproved || isPreviewApproved) && (
                <span className="ml-auto font-bold text-emerald-700">
                  {isDownloadApproved && isPreviewApproved
                    ? '✓ 다운로드·미리보기 모두 승인됨'
                    : isDownloadApproved
                    ? '✓ PDF 다운로드 승인됨'
                    : '✓ 미리보기·인쇄 승인됨'}
                </span>
              )}
            </div>

            {pdfFeedback && (
              <div
                className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${
                  pdfFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : pdfFeedback.type === 'info'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {pdfFeedback.message}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl min-w-0 w-full">
              {[
                { id: 'all', label: '전체 보기' },
                { id: 'foundation', label: '프로그래밍·AI 기초' },
                { id: 'flowchart', label: '순서도 도형' },
                { id: 'modeling', label: '실생활 모델링' },
                { id: 'python', label: '파이썬 문법' },
                { id: 'nlp', label: '자연어 처리' },
                { id: 'ml', label: '기계학습 ✨' },
                { id: 'ann', label: '인공신경망·딥러닝 🧠' },
                { id: 'models', label: '모델비교·MNIST' },
              ].map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id as SectionKey)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors min-h-[36px] ${
                    activeSection === sec.id
                      ? 'bg-white text-blue-600 font-bold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Sections */}
        <CheatSheetSections activeSection={activeSection} forPdf={false} />
      </div>

      {/* Offscreen Fixed-Width A4 Container (ALWAYS mounted with ALL 8 sections in full detail for reliable PDF download once approved) */}
      <div
        ref={pdfCaptureRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-12000px',
          top: 0,
          width: '794px',
          backgroundColor: '#ffffff',
          padding: '20px',
          zIndex: -1,
          pointerEvents: 'none',
        }}
        className="space-y-4 text-slate-900"
      >
        <div
          data-pdf-block="cover-header"
          className="border-2 border-slate-900 rounded-xl p-4 text-center bg-white"
        >
          <div className="text-[11px] font-bold text-slate-600">
            1학년 5반 정보 기말고사 완벽 대비 총정리
          </div>
          <h1 className="text-xl font-black text-slate-900 mt-1">
            정보 교과 벼락치기 핵심 요점노트 (전체 0~7단원 완전판)
          </h1>
          <div className="mt-2.5 pt-2.5 border-t border-slate-300 flex justify-between text-[11px] text-slate-600">
            <span>
              범위: 프로그래밍·AI 기초 · 순서도 · 모델링 · 파이썬 · 자연어 · 기계학습 · 딥러닝 ·
              모델비교·MNIST·KERAS
            </span>
            <span>1학년 5반 번호: _____ 이름: __________</span>
          </div>
        </div>

        <CheatSheetSections activeSection="all" forPdf={true} />
      </div>

      {/* Teacher Approval Waiting Modal */}
      {waitModalAction && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 text-center">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
                activeWaitStatus === 'rejected'
                  ? 'bg-red-100 text-red-600'
                  : 'bg-amber-100 text-amber-600'
              }`}
            >
              {activeWaitStatus === 'rejected' ? (
                <XCircle className="w-6 h-6" />
              ) : (
                <Clock className="w-6 h-6 animate-pulse" />
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-slate-900">
                {activeWaitStatus === 'rejected'
                  ? '선생님이 요청을 거절했습니다'
                  : waitModalAction === 'download'
                  ? 'PDF 다운로드 선생님 수락 대기 중'
                  : '미리보기 · 인쇄 선생님 수락 대기 중'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeWaitStatus === 'rejected' ? (
                  <>
                    선생님 확인에서{' '}
                    <strong>
                      {waitModalAction === 'download' ? 'PDF 다운로드' : '미리보기 · 인쇄'}
                    </strong>{' '}
                    요청이 거절(또는 승인 취소)되었습니다. 필요한 경우 다시 요청해 주세요.
                  </>
                ) : (
                  <>
                    선생님께 요청이 전송되었습니다. 선생님이 <strong>선생님 확인</strong>에서 수락해
                    주시면 바로{' '}
                    <strong>
                      {waitModalAction === 'download' ? 'PDF 다운로드가 시작' : '미리보기 화면이 열림'}
                    </strong>
                    됩니다.
                  </>
                )}
              </p>
              {isTeacher && activeWaitStatus !== 'rejected' && (
                <p className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mt-2">
                  현재 선생님 계정으로 로그인되어 있습니다. 상단의 <strong>[선생님 확인]</strong>을 눌러 수락해 주세요.
                </p>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <div>
                신청자:{' '}
                <strong className="text-slate-900">
                  {studentInfo?.grade || '1'}학년 {studentInfo?.classNum || '5'}반{' '}
                  {studentInfo?.studentNumber ? `${studentInfo.studentNumber}번 ` : ''}
                  {studentInfo?.studentName || '학생'}
                </strong>
              </div>
              <div>
                요청 항목:{' '}
                <strong className="text-slate-900">
                  {waitModalAction === 'download'
                    ? '벼락치기 노트 전체 PDF 다운로드'
                    : '벼락치기 노트 미리보기 · 인쇄'}
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {activeWaitStatus === 'rejected' && (
                <button
                  type="button"
                  onClick={() => sendTeacherApprovalRequest(waitModalAction)}
                  className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl min-h-[40px]"
                >
                  다시 수락 요청하기
                </button>
              )}
              <button
                type="button"
                onClick={() => setWaitModalAction(null)}
                className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl min-h-[40px]"
              >
                {activeWaitStatus === 'rejected' ? '닫기' : '요점노트 보면서 기다리기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full CheatSheet Printable & PDF Preview Modal (ONLY accessible when Teacher approved preview) */}
      {isPrintModalOpen && isPreviewApproved && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static print:overflow-visible">
          <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[94dvh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:border-none print:rounded-none print:overflow-visible">
            {/* Modal Toolbar (hidden in browser print) */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50 print:hidden shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <FileDown className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <span className="font-bold text-xs sm:text-sm text-slate-900 block truncate">
                    벼락치기 전체 요점노트 (0~7단원) 미리보기 · 인쇄
                  </span>
                  <span className="text-[11px] text-slate-500 hidden sm:block">
                    선생님 승인을 받아 전체 요점노트를 미리보고 인쇄할 수 있습니다.
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isGeneratingPdf || isSubmittingRequest === 'download'}
                  className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-bold rounded-lg shadow-xs min-h-[38px] ${
                    isDownloadApproved
                      ? 'text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400'
                      : 'text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300'
                  }`}
                >
                  {isGeneratingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>PDF 생성 중...</span>
                    </>
                  ) : isDownloadApproved ? (
                    <>
                      <FileDown className="w-3.5 h-3.5" />
                      <span>PDF 파일 다운로드</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>PDF 다운로드 요청</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleModalPrint}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg min-h-[38px]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>프린터 인쇄</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-lg min-h-[38px] min-w-[38px] flex items-center justify-center"
                  aria-label="닫기"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {pdfFeedback && (
              <div
                className={`mx-4 sm:mx-6 mt-3 px-3.5 py-2 rounded-lg text-xs font-semibold border print:hidden ${
                  pdfFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : pdfFeedback.type === 'info'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {pdfFeedback.message}
              </div>
            )}

            {/* Full Printable Preview Content */}
            <div className="p-4 sm:p-6 overflow-y-auto text-slate-900 space-y-4 print:p-0 print:overflow-visible">
              <div className="border-2 border-slate-900 rounded-xl p-4 text-center">
                <div className="text-[11px] font-bold text-slate-600">
                  1학년 5반 정보 기말고사 완벽 대비 총정리
                </div>
                <h1 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                  정보 교과 벼락치기 핵심 요점노트 (전체 0~7단원)
                </h1>
                <div className="mt-2 pt-2 border-t border-slate-300 flex flex-wrap justify-between text-[11px] text-slate-600 gap-2">
                  <span>
                    범위: 프로그래밍·AI 기초 ~ 순서도 ~ 모델링 ~ 파이썬 ~ 자연어 ~ 기계학습 ~ 딥러닝 ~
                    모델비교·MNIST·KERAS
                  </span>
                  <span>1학년 5반 번호: _____ 이름: __________</span>
                </div>
              </div>

              <CheatSheetSections activeSection="all" forPdf={false} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
