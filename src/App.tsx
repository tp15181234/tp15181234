import React, { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Navbar } from './components/Navbar';
import { QuizView } from './components/QuizView';
import { FlowchartLab } from './components/FlowchartLab';
import { ModelingLab } from './components/ModelingLab';
import { MachineLearningLab } from './components/MachineLearningLab';
import { PythonSandbox } from './components/PythonSandbox';
import { CheatSheet } from './components/CheatSheet';
import { NeuralNetworkLab } from './components/NeuralNetworkLab';
import { AiFoundationLab } from './components/AiFoundationLab';
import { ModelCompareMnistLab } from './components/ModelCompareMnistLab';
import { AccessLock, StudentAuthInfo } from './components/AccessLock';
import { TeacherDashboard } from './components/TeacherDashboard';
import { GoogleAuthModal, GoogleUser, TEACHER_EMAIL } from './components/GoogleAuthModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  auth,
  subscribeSubmissions,
  subscribeAlerts,
  subscribeCheatSheetRequests,
  subscribeSingleSession,
  updateActiveSessionHeartbeatInFirestore,
  markSessionLeftInFirestore,
} from './firebase';
import { INITIAL_QUESTIONS } from './data/questionBank';
import { isAuthorized1Class5, TEACHER_NAME } from './data/classRoster';
import {
  checkAndHealTeacherPush,
  showLocalTeacherNotification,
  playTeacherAlertChime,
} from './utils/teacherNotifications';
import { TopicType } from './types/quiz';
import { BookOpen, Layers, Lock, Cpu, Network, Brain, Grid, BellRing, X } from 'lucide-react';

export default function App() {
  // Password gatekeeper lock state (Code: 1518123456) - Always locked on launch/refresh
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [kickedNotice, setKickedNotice] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<StudentAuthInfo>({
    grade: '1',
    classNum: '',
    studentNumber: '',
    studentName: '',
  });

  // Clear any legacy localStorage state from older versions
  useEffect(() => {
    try {
      localStorage.removeItem('class_exam_pass_1_5');
      localStorage.removeItem('google_auth_user');
    } catch {
      // Ignore
    }
  }, []);

  // Real Firebase Authentication State
  const [currentUser, setCurrentUser] = useState<GoogleUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser && fbUser.email) {
        const email = fbUser.email.trim().toLowerCase();
        const isTeacherEmail = email === TEACHER_EMAIL.toLowerCase();
        setCurrentUser({
          uid: fbUser.uid,
          email,
          name: isTeacherEmail
            ? '정보 선생님'
            : fbUser.displayName || email.split('@')[0] || '사용자',
          picture: fbUser.photoURL || undefined,
          role: isTeacherEmail ? 'teacher' : 'student',
        });
      } else {
        setCurrentUser(null);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const isTeacher = Boolean(
    currentUser && currentUser.email.trim().toLowerCase() === TEACHER_EMAIL.toLowerCase()
  );

  const [currentTab, setCurrentTab] = useState<string>('exam');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<TopicType | 'all'>('all');
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [submissionCount, setSubmissionCount] = useState(0);
  const [alertCount, setAlertCount] = useState(0);
  const [pendingRequestCount, setPendingRequestCount] = useState(0);

  const seenAlertIdsRef = useRef<Set<string>>(new Set());
  const seenSubIdsRef = useRef<Set<string>>(new Set());
  const seenReqTimesRef = useRef<Record<string, string>>({});
  const initializedStreamsRef = useRef<{ alerts: boolean; subs: boolean; reqs: boolean }>({
    alerts: false,
    subs: false,
    reqs: false,
  });

  const [liveAlertBanner, setLiveAlertBanner] = useState<{
    id: string;
    title: string;
    body: string;
    tone: 'blue' | 'red' | 'amber' | 'emerald';
  } | null>(null);

  const pushConnectedRef = useRef<boolean>(false);
  const lastHealTimeRef = useRef<number>(0);

  const triggerTeacherBannerAndAlert = (opts: {
    id: string;
    title: string;
    body: string;
    tag: string;
    tone: 'blue' | 'red' | 'amber' | 'emerald';
  }) => {
    setLiveAlertBanner({
      id: opts.id,
      title: opts.title,
      body: opts.body,
      tone: opts.tone,
    });
    playTeacherAlertChime();

    // If app is backgrounded or Web Push isn't registered on server, also fire local SW notification
    if (typeof document === 'undefined' || document.visibilityState === 'hidden' || !pushConnectedRef.current) {
      showLocalTeacherNotification({
        title: opts.title,
        body: opts.body,
        tag: opts.tag,
      });
    }
  };

  useEffect(() => {
    if (!liveAlertBanner) return;
    const t = setTimeout(() => setLiveAlertBanner(null), 12000);
    return () => clearTimeout(t);
  }, [liveAlertBanner]);

  const renderLiveAlertBanner = () =>
    isTeacher && liveAlertBanner ? (
      <div className="fixed top-3 right-3 left-3 sm:left-auto sm:w-96 z-70 animate-fade-in print:hidden">
        <div
          className={`rounded-2xl shadow-2xl border p-3.5 flex items-start gap-3 ${
            liveAlertBanner.tone === 'red'
              ? 'bg-red-950/95 border-red-600 text-white'
              : liveAlertBanner.tone === 'amber'
              ? 'bg-amber-950/95 border-amber-500 text-white'
              : liveAlertBanner.tone === 'emerald'
              ? 'bg-emerald-950/95 border-emerald-500 text-white'
              : 'bg-slate-900/95 border-blue-500 text-white'
          }`}
        >
          <BellRing className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 animate-bounce" />
          <div className="flex-1 min-w-0 text-xs">
            <div className="font-bold truncate">{liveAlertBanner.title}</div>
            <p className="text-slate-200 mt-0.5 leading-snug">{liveAlertBanner.body}</p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsUnlocked(true);
                  setIsTeacherModalOpen(true);
                  setLiveAlertBanner(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-white text-slate-900 font-bold text-[11px] hover:bg-slate-100"
              >
                선생님 확인 열기
              </button>
              <button
                type="button"
                onClick={() => setLiveAlertBanner(null)}
                className="px-2 py-1 rounded-lg bg-white/10 text-slate-200 text-[11px] hover:bg-white/20"
              >
                닫기
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLiveAlertBanner(null)}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
            aria-label="알림 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    ) : null;

  // Keep Web Push subscription synced on boot, wake/visibility, focus, and heartbeat + handle notification click
  useEffect(() => {
    if (!isTeacher || !isAuthReady) {
      pushConnectedRef.current = false;
      return;
    }

    const runHeal = (force = false) => {
      const now = Date.now();
      if (!force && now - lastHealTimeRef.current < 15000) return;
      lastHealTimeRef.current = now;
      checkAndHealTeacherPush()
        .then((res) => {
          pushConnectedRef.current = res.registered;
        })
        .catch(() => {});
    };

    runHeal(true);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        runHeal(false);
      }
    };
    const handleFocus = () => runHeal(false);
    const healInterval = setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        runHeal(false);
      }
    }, 45000);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    const params = new URLSearchParams(window.location.search);
    if (params.get('openTeacher') === '1') {
      setStudentInfo({ grade: '1', classNum: '5', studentNumber: '0', studentName: TEACHER_NAME });
      setIsUnlocked(true);
      setIsTeacherModalOpen(true);
    }

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'OPEN_TEACHER_DASHBOARD') {
        setStudentInfo({ grade: '1', classNum: '5', studentNumber: '0', studentName: TEACHER_NAME });
        setIsUnlocked(true);
        setIsTeacherModalOpen(true);
      }
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }
    return () => {
      clearInterval(healInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [isTeacher, isAuthReady]);

  // Real-time Cloud Firestore submission, alert & cheat-sheet approval request listeners + iPad notifications for authenticated teacher
  useEffect(() => {
    if (!isTeacher || !isAuthReady) {
      setSubmissionCount(0);
      setAlertCount(0);
      setPendingRequestCount(0);
      setIsTeacherModalOpen(false);
      seenAlertIdsRef.current.clear();
      seenSubIdsRef.current.clear();
      seenReqTimesRef.current = {};
      initializedStreamsRef.current = { alerts: false, subs: false, reqs: false };
      return;
    }

    const unsubscribeSubs = subscribeSubmissions(
      (list) => {
        setSubmissionCount(list.length);
        if (!initializedStreamsRef.current.subs) {
          list.forEach((s) => seenSubIdsRef.current.add(s.id));
          initializedStreamsRef.current.subs = true;
          return;
        }
        list.forEach((s) => {
          if (!seenSubIdsRef.current.has(s.id)) {
            seenSubIdsRef.current.add(s.id);
            triggerTeacherBannerAndAlert({
              id: s.id,
              title: `📝 모의고사 제출 (${s.score}점)`,
              body: `${s.grade || '1'}학년 ${s.classNum || '5'}반 ${s.studentNumber}번 ${s.studentName} 학생이 답안을 제출했습니다.`,
              tag: `sub-${s.id}`,
              tone: s.isUnauthorizedClass ? 'red' : 'blue',
            });
          }
        });
      },
      (err) => {
        console.warn('Submission count listener note:', err.message);
      }
    );

    const unsubscribeAlerts = subscribeAlerts(
      (list) => {
        setAlertCount(list.length);
        if (!initializedStreamsRef.current.alerts) {
          list.forEach((a) => seenAlertIdsRef.current.add(a.id));
          initializedStreamsRef.current.alerts = true;
          return;
        }
        list.forEach((a) => {
          if (!seenAlertIdsRef.current.has(a.id)) {
            seenAlertIdsRef.current.add(a.id);
            const isOur = isAuthorized1Class5(a.grade, a.classNum, a.studentName);
            const studentLabel = `${a.grade}학년 ${a.classNum}반 ${a.studentNumber ? `${a.studentNumber}번 ` : ''}${a.studentName}`;
            triggerTeacherBannerAndAlert({
              id: a.id,
              title: isOur
                ? '✅ 우리반 학생 앱 입장'
                : a.eventType === 'SUBMISSION'
                ? '🚨 타반 답안 제출'
                : '🚨 타반 학생 접속 감지',
              body: isOur
                ? `${studentLabel} 학생이 보안 잠금을 통과해 입장했습니다.`
                : `미등록/타반(${studentLabel}) 학생이 감지되었습니다.`,
              tag: `alert-${a.id}`,
              tone: isOur ? 'emerald' : 'red',
            });
          }
        });
      },
      (err) => {
        console.warn('Alert count listener note:', err.message);
      }
    );

    const unsubscribeRequests = subscribeCheatSheetRequests(
      (list) => {
        const pending = list.filter(
          (r) => r.downloadStatus === 'pending' || r.previewStatus === 'pending'
        ).length;
        setPendingRequestCount(pending);

        if (!initializedStreamsRef.current.reqs) {
          list.forEach((r) => {
            seenReqTimesRef.current[r.id] = r.requestedAt || '';
          });
          initializedStreamsRef.current.reqs = true;
          return;
        }

        list.forEach((r) => {
          const prevTime = seenReqTimesRef.current[r.id];
          const isPending = r.downloadStatus === 'pending' || r.previewStatus === 'pending';
          if (isPending && prevTime !== (r.requestedAt || '')) {
            seenReqTimesRef.current[r.id] = r.requestedAt || '';
            const actionLabel =
              r.downloadStatus === 'pending' && r.previewStatus === 'pending'
                ? 'PDF 다운로드 및 미리보기'
                : r.downloadStatus === 'pending'
                ? 'PDF 다운로드'
                : '미리보기·인쇄';
            triggerTeacherBannerAndAlert({
              id: `${r.id}-${r.requestedAt}`,
              title: '📄 벼락치기 노트 수락 요청',
              body: `${r.grade}학년 ${r.classNum}반 ${r.studentName} 학생이 ${actionLabel} 승인을 요청했습니다.`,
              tag: `req-${r.id}-${Date.now()}`,
              tone: 'amber',
            });
          } else {
            seenReqTimesRef.current[r.id] = r.requestedAt || '';
          }
        });
      },
      (err) => {
        console.warn('CheatSheet request count listener note:', err.message);
      }
    );

    return () => {
      unsubscribeSubs();
      unsubscribeAlerts();
      unsubscribeRequests();
    };
  }, [isTeacher, isAuthReady]);

  // Real-time session presence heartbeat + remote kick listener
  useEffect(() => {
    if (!isUnlocked || !activeSessionId) return;

    // 1. Listen for teacher remote kick (`status === 'kicked'`) in real time
    const unsubSession = subscribeSingleSession(
      activeSessionId,
      (session) => {
        if (session && session.status === 'kicked') {
          setIsTeacherModalOpen(false);
          setIsAuthModalOpen(false);
          setActiveSessionId(null);
          setIsUnlocked(false);
          setKickedNotice(
            '선생님이 보안 확인을 위해 현재 접속을 강제로 종료했습니다. 본인 정보로 다시 입장해 주세요.'
          );
        }
      },
      (err) => {
        console.warn('Session listener note:', err.message);
      }
    );

    // 2. Heartbeat immediately & every 15s + when tab becomes visible
    updateActiveSessionHeartbeatInFirestore(activeSessionId, currentTab).catch(() => {});
    const hbInterval = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
        updateActiveSessionHeartbeatInFirestore(activeSessionId, currentTab).catch(() => {});
      }
    }, 15000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        updateActiveSessionHeartbeatInFirestore(activeSessionId, currentTab).catch(() => {});
      }
    };

    const handlePageLeave = () => {
      markSessionLeftInFirestore(activeSessionId, currentTab).catch(() => {});
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageLeave);
    window.addEventListener('beforeunload', handlePageLeave);

    return () => {
      unsubSession();
      clearInterval(hbInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageLeave);
      window.removeEventListener('beforeunload', handlePageLeave);
    };
  }, [isUnlocked, activeSessionId, currentTab]);

  const handleLogin = (user: GoogleUser) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    setIsTeacherModalOpen(false);
    try {
      await signOut(auth);
      setCurrentUser(null);
    } catch (e) {
      console.error('Sign out error:', e);
    }
  };

  const handleLock = () => {
    if (activeSessionId) {
      markSessionLeftInFirestore(activeSessionId, currentTab).catch(() => {});
    }
    try {
      localStorage.removeItem('class_exam_pass_1_5');
    } catch {
      // Ignore
    }
    setActiveSessionId(null);
    setIsUnlocked(false);
  };

  // If locked, render the 1518123456 security PIN gatekeeper screen
  if (!isUnlocked) {
    return (
      <>
        <AccessLock
          kickedNotice={kickedNotice}
          onClearKickedNotice={() => setKickedNotice(null)}
          teacherUserEmail={isTeacher ? currentUser?.email || TEACHER_EMAIL : null}
          onTeacherQuickEnter={() => {
            setStudentInfo({
              grade: '1',
              classNum: '5',
              studentNumber: '0',
              studentName: TEACHER_NAME,
            });
            setActiveSessionId(null);
            setKickedNotice(null);
            setIsUnlocked(true);
            setIsTeacherModalOpen(true);
          }}
          onUnlock={(info, sessionId) => {
            setStudentInfo(info);
            setActiveSessionId(sessionId);
            setKickedNotice(null);
            setIsUnlocked(true);
          }}
        />
        <OfflineIndicator />
        {renderLiveAlertBanner()}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Bar Contract Compliant Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
        }}
        onOpenTeacher={() => {
          if (isTeacher) {
            setIsTeacherModalOpen(true);
          } else {
            setIsAuthModalOpen(true);
          }
        }}
        onLock={handleLock}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        submissionCount={submissionCount}
        alertCount={alertCount}
        pendingRequestCount={pendingRequestCount}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5 space-y-4 sm:space-y-5 overflow-x-hidden">
        {/* Hero Banner Area for 1학년 5반 */}
        {currentTab === 'exam' && (
          <div className="rounded-2xl bg-slate-900 text-white border border-slate-800 p-4 sm:p-6 shadow-md space-y-4">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-blue-400 font-medium">
                <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-semibold border border-blue-400/30">
                  1학년 5반 전용
                </span>
                <span aria-hidden="true">·</span>
                <span>60분 제한 실전 시험</span>
                <span aria-hidden="true">·</span>
                <span>선생님 채점 시스템 연동</span>
              </div>

              <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
                1학년 5반 정보 기말고사 완벽 대비
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                <strong>프로그래밍·AI 기초</strong>, <strong>인공신경망·딥러닝(ReLU·Sigmoid)</strong>, <strong>신경망모델·MNIST·KERAS</strong>, <strong>순서도·실생활 모델링</strong>, 그리고 <strong>파이썬</strong>까지 한 번에 정리하고 실전 문제로 마스터하세요!
              </p>
            </div>

            {/* Action buttons - clean responsive grid across phone, tablet, laptop, desktop */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              <button
                onClick={() => setCurrentTab('topics')}
                className="px-3 py-2.5 text-xs font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">단원별 문제 풀기</span>
              </button>

              <button
                onClick={() => setCurrentTab('foundation')}
                className="px-3 py-2.5 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
              >
                <Brain className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">프로그래밍·AI 기초</span>
              </button>

              <button
                onClick={() => setCurrentTab('ann')}
                className="px-3 py-2.5 text-xs font-semibold text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
              >
                <Network className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">인공신경망·딥러닝</span>
              </button>

              <button
                onClick={() => setCurrentTab('models')}
                className="px-3 py-2.5 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
              >
                <Grid className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">신경망모델·MNIST</span>
              </button>

              <button
                onClick={() => setCurrentTab('modeling')}
                className="px-3 py-2.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">입·출·조·변 훈련소</span>
              </button>

              <button
                onClick={() => setCurrentTab('ml')}
                className="px-3 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[40px]"
              >
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">기계학습 판별소</span>
              </button>

              <button
                onClick={() => setCurrentTab('cheatsheet')}
                className="col-span-2 sm:col-span-1 lg:col-span-2 px-3 py-2.5 text-xs font-semibold text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors flex items-center justify-center gap-1.5 min-h-[40px]"
              >
                <span className="truncate">벼락치기 요점노트 바로가기</span>
              </button>
            </div>

            {/* 3 Curriculum Highlight Pillar Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-3 border-t border-slate-800 text-xs">
              <div className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                <div className="font-bold text-blue-400">01. AI 기초 · 기계학습 · 신경망·MNIST</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  인간 vs 기계학습, ReLU·Sigmoid, 딥러닝 활용, ANN·DNN·CNN·KNN, MNIST(28×28, 0~255, 8비트), KERAS 완벽 대응.
                </p>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                <div className="font-bold text-emerald-400">02. 순서도 · 실생활 문제 모델링</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  1~10 합, 자판기, 구구단 순서도와 라면·영화관·자판기 등의 [입력·출력·조건·변수] 구분하기.
                </p>
              </div>

              <div className="p-3 sm:p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                <div className="font-bold text-amber-400">03. 파이썬 문법과 단골 함정</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  print, input의 문자열(str) 특성, int/float 변환, 자판기 if/elif/else, 구구단 for range(1, 10) 완벽 마스터.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content Routing */}
        {currentTab === 'exam' && (
          <QuizView
            questions={INITIAL_QUESTIONS}
            mode="exam"
            selectedTopicFilter="all"
            initialStudentInfo={studentInfo}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'topics' && (
          <QuizView
            questions={INITIAL_QUESTIONS}
            mode="topics"
            selectedTopicFilter={selectedTopicFilter}
            initialStudentInfo={studentInfo}
            onFilterTopic={(t) => setSelectedTopicFilter(t)}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'foundation' && (
          <AiFoundationLab onNavigateTab={(tab) => setCurrentTab(tab)} />
        )}

        {currentTab === 'models' && <ModelCompareMnistLab />}

        {currentTab === 'modeling' && <ModelingLab />}

        {currentTab === 'ml' && (
          <MachineLearningLab onNavigateTab={(tab) => setCurrentTab(tab)} />
        )}

        {currentTab === 'flowchart' && <FlowchartLab />}

        {currentTab === 'sandbox' && <PythonSandbox />}

        {currentTab === 'cheatsheet' && (
          <CheatSheet
            sessionId={activeSessionId}
            studentInfo={studentInfo}
            isTeacher={isTeacher}
          />
        )}

        {currentTab === 'ann' && (
          <NeuralNetworkLab
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">1학년 5반 정보 기말고사</span>
            <span aria-hidden="true">·</span>
            <span>실전 모의평가 시스템</span>
            <span aria-hidden="true">·</span>
            <button
              onClick={handleLock}
              className="text-blue-600 hover:underline flex items-center gap-1 font-medium"
            >
              <Lock className="w-3 h-3" />
              <span>보안 잠금하기</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] text-slate-400">
            <span>자연어 처리</span>
            <span>기계학습 (지도·비지도·강화)</span>
            <span>인공신경망·딥러닝</span>
            <span>순서도 5대 도형</span>
            <span>입력·출력·조건·변수</span>
            <span>파이썬 문법·제어문</span>
          </div>
        </div>
      </footer>

      {/* Teacher Submissions Board Modal (Strictly for tp15181234@gmail.com) */}
      {isTeacher && isTeacherModalOpen && (
        <TeacherDashboard
          questions={INITIAL_QUESTIONS}
          currentUserEmail={currentUser?.email}
          onClose={() => setIsTeacherModalOpen(false)}
        />
      )}

      {/* Google Sign-In & Account Management Modal */}
      <GoogleAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      <OfflineIndicator />
      {renderLiveAlertBanner()}
    </div>
  );
}
