import React, { useState } from 'react';
import { Lock, AlertCircle, ArrowRight, KeyRound, User, ShieldAlert, UserCheck } from 'lucide-react';
import { SECRET_GATE_PIN } from '../data/classRoster';
import {
  saveGatekeeperAccessToFirestore,
  createActiveSessionInFirestore,
  makeSessionId,
} from '../firebase';
import { notifyTeacherPush } from '../utils/teacherNotifications';

export interface StudentAuthInfo {
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
}

interface AccessLockProps {
  onUnlock: (info: StudentAuthInfo, sessionId: string) => void;
  kickedNotice?: string | null;
  onClearKickedNotice?: () => void;
  teacherUserEmail?: string | null;
  onTeacherQuickEnter?: () => void;
  onTeacherLoginClick?: () => void;
}

export const AccessLock: React.FC<AccessLockProps> = ({
  onUnlock,
  kickedNotice,
  onClearKickedNotice,
  teacherUserEmail,
  onTeacherQuickEnter,
  onTeacherLoginClick,
}) => {
  // Student identification inputs (Required before gatekeeper unlock)
  const [grade, setGrade] = useState('1');
  const [classNum, setClassNum] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [studentName, setStudentName] = useState('');

  // 10-digit PIN state (1518123456)
  const [inputCode, setInputCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onClearKickedNotice) onClearKickedNotice();

    const trimmedGrade = grade.trim();
    const trimmedClass = classNum.trim();
    const trimmedNum = studentNumber.trim();
    const trimmedName = studentName.trim();
    const trimmedCode = inputCode.trim();

    // 1. Validate complete student info
    if (!trimmedGrade || !trimmedClass || !trimmedNum || !trimmedName) {
      setIsShaking(true);
      setErrorMessage('학년, 반, 번호, 이름을 모두 작성해야 입장이 가능합니다.');
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    // 2. Validate PIN code
    if (trimmedCode !== SECRET_GATE_PIN) {
      setIsShaking(true);
      setErrorMessage(`입장 코드가 일치하지 않습니다. ${SECRET_GATE_PIN.length}자리 비밀번호를 다시 확인해 주세요.`);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    setIsSubmitting(true);
    const sessionId = makeSessionId();
    const alertId = `alert-${sessionId.replace(/^sess-/, '')}`.slice(0, 80);

    // 3. Fire instant push to teacher iPad immediately in parallel with Firestore writes
    notifyTeacherPush({
      type: 'entry',
      eventId: `alert-${alertId}`,
      grade: trimmedGrade,
      classNum: trimmedClass,
      studentNumber: trimmedNum,
      studentName: trimmedName,
    });

    try {
      await Promise.allSettled([
        saveGatekeeperAccessToFirestore({
          id: alertId,
          grade: trimmedGrade,
          classNum: trimmedClass,
          studentNumber: trimmedNum,
          studentName: trimmedName,
          eventType: 'GATEKEEPER_ENTRY',
        }),
        createActiveSessionInFirestore({
          sessionId,
          grade: trimmedGrade,
          classNum: trimmedClass,
          studentNumber: trimmedNum,
          studentName: trimmedName,
          currentTab: 'exam',
        }),
      ]);
    } catch {
      // Best-effort network sync
    } finally {
      setIsSubmitting(false);
    }

    // 4. Unlock and pass student info + live sessionId seamlessly into the app
    onUnlock(
      {
        grade: trimmedGrade,
        classNum: trimmedClass,
        studentNumber: trimmedNum,
        studentName: trimmedName,
      },
      sessionId
    );
  };

  return (
    <div className="min-h-[100dvh] bg-slate-900 flex items-center justify-center p-3 sm:p-4 py-6 sm:py-8 font-sans overflow-y-auto">
      <div
        className={`w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-8 text-white shadow-2xl transition-transform ${
          isShaking ? 'animate-bounce' : ''
        }`}
      >
        {/* Authenticated Teacher Quick Entry or Teacher Google Sign-In (for iPad Home Screen app) */}
        {teacherUserEmail && onTeacherQuickEnter ? (
          <div className="mb-4 p-3.5 bg-blue-950/70 border border-blue-600/60 rounded-xl text-blue-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2">
              <UserCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <div className="font-bold text-white">👑 선생님 계정 인증됨</div>
                <p className="text-[11px] text-blue-200 font-mono truncate">{teacherUserEmail}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onTeacherQuickEnter}
              className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs whitespace-nowrap shrink-0 transition-colors"
            >
              바로 선생님 확인 열기
            </button>
          </div>
        ) : onTeacherLoginClick ? (
          <div className="mb-4 flex items-center justify-end">
            <button
              type="button"
              onClick={onTeacherLoginClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold transition-colors"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>선생님 확인 · 알림 연동 로그인</span>
            </button>
          </div>
        ) : null}

        {/* Kicked / Remote Forced Lockout Banner */}
        {kickedNotice && (
          <div className="mb-4 p-3.5 bg-red-950/80 border border-red-700 rounded-xl text-red-200 text-xs flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <div className="font-bold text-red-100">선생님 보안 제어로 접속이 종료되었습니다</div>
              <p className="mt-0.5 text-red-300">{kickedNotice}</p>
            </div>
          </div>
        )}

        {/* Header Lock Icon */}
        <div className="text-center space-y-2.5 sm:space-y-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-600/20 border border-blue-500/40 text-blue-400 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>

          <div>
            <div className="text-xs font-bold text-blue-400 tracking-wider">
              1학년 5반 전용 보안 인증 게이트
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-1">
              정보 기말고사 마스터
            </h1>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              본 앱은 1학년 5반 학생 전용 학습 시스템입니다.<br />
              수험자 정보와 <strong>보안 입장 코드({SECRET_GATE_PIN.length}자리)</strong>를 입력하여 입장하세요.
            </p>
          </div>
        </div>

        {/* Gatekeeper Form */}
        <form onSubmit={handleSubmit} className="mt-5 sm:mt-6 space-y-4">
          {/* Student Info Inputs: 학년, 반, 번호, 이름 */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400 pb-1 border-b border-slate-800">
              <User className="w-3.5 h-3.5" />
              <span>수험자 기본 정보</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">학년</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="1"
                  className="w-full text-center py-2.5 px-2.5 min-h-[42px] text-xs bg-slate-950 border border-slate-700 rounded-lg text-white font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">반</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={classNum}
                  onChange={(e) => setClassNum(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="반 입력"
                  className="w-full text-center py-2.5 px-2.5 min-h-[42px] text-xs bg-slate-950 border border-slate-700 rounded-lg text-white placeholder:text-slate-600 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">번호</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="예: 7"
                  className="w-full text-center py-2.5 px-2.5 min-h-[42px] text-xs bg-slate-950 border border-slate-700 rounded-lg text-white font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">이름</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="홍길동"
                  className="w-full text-center py-2.5 px-2.5 min-h-[42px] text-xs bg-slate-950 border border-slate-700 rounded-lg text-white font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* PIN Code Input */}
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-blue-400 pb-1 border-b border-slate-800">
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>보안 비밀번호</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">{SECRET_GATE_PIN.length}자리 숫자</span>
            </div>

            <div className="relative mt-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={SECRET_GATE_PIN.length}
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value.replace(/[^0-9]/g, ''));
                  setErrorMessage('');
                }}
                placeholder={`비밀번호 ${SECRET_GATE_PIN.length}자리`}
                className="w-full text-center tracking-[0.22em] sm:tracking-[0.28em] font-mono text-lg sm:text-xl py-3 px-4 min-h-[46px] bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Dots indicator */}
            <div className="flex justify-center gap-1.5 sm:gap-2 pt-1">
              {Array.from({ length: SECRET_GATE_PIN.length }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    i < inputCode.length
                      ? 'bg-blue-500 scale-110 shadow-xs shadow-blue-500'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-red-950/70 border border-red-800/80 rounded-xl text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 min-h-[48px] active:scale-[0.98] disabled:opacity-50"
          >
            <span>보안 인증 및 입장하기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Security Notice Footer */}
        <div className="mt-5 pt-4 border-t border-slate-800/60 text-center text-[11px] text-slate-500">
          <span>* 시험 보안 관리를 위해 수험자 입장 내역이 안전하게 기록됩니다.</span>
        </div>
      </div>
    </div>
  );
};
