import React, { useState, useEffect } from 'react';
import {
  Mail,
  RefreshCw,
  Download,
  CheckCircle2,
  XCircle,
  Users,
  Award,
  Trash2,
  X,
  AlertTriangle,
  ShieldAlert,
  Check,
  Radio,
  Ban,
  Laptop,
  FileDown,
  Eye,
  Clock,
  Bell,
  BellRing,
  Smartphone,
  Send,
} from 'lucide-react';
import { Question } from '../types/quiz';
import { PWAInstallButton } from './PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  getNotificationSupport,
  subscribeTeacherWebPush,
  sendTestPushNotification,
  checkAndHealTeacherPush,
  isStandalonePwa,
  TeacherNotificationPermission,
} from '../utils/teacherNotifications';
import { isAuthorized1Class5 } from '../data/classRoster';
import {
  ActiveSessionRecord,
  CheatSheetApprovalStatus,
  CheatSheetRequestRecord,
  subscribeSubmissions,
  subscribeAlerts,
  subscribeActiveSessions,
  subscribeCheatSheetRequests,
  fetchSubmissionsFromServer,
  fetchAlertsFromServer,
  fetchActiveSessionsFromServer,
  fetchCheatSheetRequestsFromServer,
  deleteSubmissionInFirestore,
  clearAllSubmissionsInFirestore,
  deleteAlertInFirestore,
  clearAllAlertsInFirestore,
  kickStudentSessionInFirestore,
  deleteActiveSessionInFirestore,
  clearEndedSessionsInFirestore,
  decideCheatSheetRequestInFirestore,
  deleteCheatSheetRequestInFirestore,
  clearAllCheatSheetRequestsInFirestore,
} from '../firebase';

export interface SubmissionData {
  id: string;
  grade?: string;
  classNum?: string;
  studentName: string;
  studentNumber: string;
  isUnauthorizedClass?: boolean;
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeSpentSeconds: number;
  userAnswers: Record<string, number>;
  topicScores?: Record<string, { correct: number; total: number }>;
  submittedAt: string;
  targetTeacherEmail: string;
}

export interface UnauthorizedAlert {
  id: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  eventType: 'SUBMISSION' | 'GATEKEEPER_ENTRY';
  score?: number | null;
  emailRecipient: string;
  emailSubject: string;
  emailBody: string;
  emailStatus: 'RECORDED';
  timestamp: string;
}

interface TeacherDashboardProps {
  questions: Question[];
  onClose: () => void;
  currentUserEmail?: string;
}

const TEACHER_EMAIL = 'tp15181234@gmail.com';

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  questions,
  onClose,
  currentUserEmail = '',
}) => {
  const [submissions, setSubmissions] = useState<SubmissionData[]>([]);
  const [alerts, setAlerts] = useState<UnauthorizedAlert[]>([]);
  const [sessions, setSessions] = useState<ActiveSessionRecord[]>([]);
  const [cheatSheetRequests, setCheatSheetRequests] = useState<CheatSheetRequestRecord[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [kickingId, setKickingId] = useState<string | null>(null);
  const [decidingReqId, setDecidingReqId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedSub, setSelectedSub] = useState<SubmissionData | null>(null);
  const [viewingAlert, setViewingAlert] = useState<UnauthorizedAlert | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { isInstalled, isIOS } = usePWAInstall();
  const isStandalone = isInstalled || isStandalonePwa();
  const [notifPermission, setNotifPermission] = useState<TeacherNotificationPermission>(() =>
    getNotificationSupport().permission
  );
  const [isPushConnected, setIsPushConnected] = useState(false);
  const [pushDeviceCount, setPushDeviceCount] = useState(0);
  const [pushDiagnosticError, setPushDiagnosticError] = useState<string | null>(null);
  const [isPushEnabling, setIsPushEnabling] = useState(false);
  const [isTestingPush, setIsTestingPush] = useState<'none' | 'instant' | 'delayed'>('none');

  // In-app interactive delete confirmation modal state (replaces window.confirm)
  const [itemToDelete, setItemToDelete] = useState<{
    type: 'submission' | 'alert';
    id: string;
    title: string;
    subtitle?: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showClearAlertsModal, setShowClearAlertsModal] = useState(false);
  const [showClearSubmissionsModal, setShowClearSubmissionsModal] = useState(false);
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Refresh live clock every 5s so stale heartbeat (>35s) automatically transitions from ON to OFF
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);

  // Toggle single submission selection
  const toggleSelectSubmission = (id: string) => {
    setSelectedSubIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle select all submissions
  const allSubmissionsSelected =
    submissions.length > 0 && submissions.every((s) => selectedSubIds.includes(s.id));

  const toggleSelectAllSubmissions = () => {
    if (allSubmissionsSelected) {
      setSelectedSubIds([]);
    } else {
      setSelectedSubIds(submissions.map((s) => s.id));
    }
  };

  // Bulk delete selected submissions
  const handleDeleteSelectedSubmissions = async () => {
    if (selectedSubIds.length === 0) return;
    setIsDeleting(true);
    try {
      await clearAllSubmissionsInFirestore(selectedSubIds);
      setSubmissions((prev) => prev.filter((s) => !selectedSubIds.includes(s.id)));
      if (selectedSub && selectedSubIds.includes(selectedSub.id)) {
        setSelectedSub(null);
      }
      showToast(`선택한 시험 제출 기록 ${selectedSubIds.length}건이 삭제되었습니다.`);
      setSelectedSubIds([]);
    } catch {
      showToast('선택한 기록 삭제 중 오류가 발생했습니다.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Bulk delete all submissions (제출 답안 전체 비우기)
  const handleClearAllSubmissions = async () => {
    setIsDeleting(true);
    try {
      const ids = submissions.map((s) => s.id);
      await clearAllSubmissionsInFirestore(ids);
      setSubmissions([]);
      setSelectedSub(null);
      setSelectedSubIds([]);
      showToast('제출된 시험 답안·성적 기록이 모두 비워졌습니다.');
    } catch {
      showToast('제출 기록 전체 비우기 중 오류가 발생했습니다.');
    } finally {
      setIsDeleting(false);
      setShowClearSubmissionsModal(false);
    }
  };

  // Bulk delete all alerts (휴지통 한 번에 비우기)
  const handleClearAllAlerts = async () => {
    setIsDeleting(true);
    try {
      const ids = alerts.map((a) => a.id);
      await clearAllAlertsInFirestore(ids);
      setAlerts([]);
      setViewingAlert(null);
      showToast('앱 접속·보안 알림 내역이 모두 비워졌습니다.');
    } catch {
      showToast('알림 비우기 중 오류가 발생했습니다.');
    } finally {
      setIsDeleting(false);
      setShowClearAlertsModal(false);
    }
  };

  const isAuthorizedTeacher = currentUserEmail.trim().toLowerCase() === TEACHER_EMAIL.toLowerCase();

  const refreshPushStatus = async () => {
    setNotifPermission(getNotificationSupport().permission);
    const res = await checkAndHealTeacherPush();
    setIsPushConnected(res.registered);
    setPushDeviceCount(res.totalDevices);
    setPushDiagnosticError(res.registered ? null : res.error || null);
  };

  const fetchSubmissionsAndAlerts = async () => {
    if (!isAuthorizedTeacher) return;
    setLoading(true);
    try {
      const [subs, alts, sess, reqs] = await Promise.all([
        fetchSubmissionsFromServer(),
        fetchAlertsFromServer(),
        fetchActiveSessionsFromServer(),
        fetchCheatSheetRequestsFromServer(),
      ]);
      setSubmissions(subs);
      setAlerts(alts);
      setSessions(sess);
      setCheatSheetRequests(reqs);
      refreshPushStatus().catch(() => {});
      showToast('최신 답안, 접속 현황, 알림, 승인 요청을 불러왔습니다.');
    } catch (err) {
      console.error('Failed to load submissions or alerts:', err);
      showToast('데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthorizedTeacher) return;
    refreshPushStatus().catch(() => {});
    setLoading(true);
    const unsubSubs = subscribeSubmissions(
      (list) => {
        setSubmissions(list);
        setLoading(false);
      },
      (err) => {
        console.error('Submissions listener error:', err);
        setLoading(false);
      }
    );
    const unsubAlerts = subscribeAlerts(
      (list) => {
        setAlerts(list);
      },
      (err) => {
        console.error('Alerts listener error:', err);
      }
    );
    const unsubSessions = subscribeActiveSessions(
      (list) => {
        setSessions(list);
      },
      (err) => {
        console.error('Active sessions listener error:', err);
      }
    );
    const unsubRequests = subscribeCheatSheetRequests(
      (list) => {
        setCheatSheetRequests(list);
      },
      (err) => {
        console.error('CheatSheet requests listener error:', err);
      }
    );
    return () => {
      unsubSubs();
      unsubAlerts();
      unsubSessions();
      unsubRequests();
    };
  }, [currentUserEmail, isAuthorizedTeacher]);

  // Handle actual confirmed deletion without window.confirm
  const handleExecuteDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);

    try {
      if (itemToDelete.type === 'submission') {
        await deleteSubmissionInFirestore(itemToDelete.id);
        setSubmissions((prev) => prev.filter((s) => s.id !== itemToDelete.id));
        if (selectedSub?.id === itemToDelete.id) {
          setSelectedSub(null);
        }
        showToast('해당 학생의 제출 기록이 성공적으로 삭제되었습니다.');
      } else {
        await deleteAlertInFirestore(itemToDelete.id);
        setAlerts((prev) => prev.filter((a) => a.id !== itemToDelete.id));
        if (viewingAlert?.id === itemToDelete.id) {
          setViewingAlert(null);
        }
        showToast('해당 보안 알림이 성공적으로 삭제되었습니다.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      showToast('삭제 중 오류가 발생했습니다. 권한을 확인해 주세요.');
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  // Live session classification (active within 35s heartbeat vs offline vs kicked)
  const TAB_LABELS: Record<string, string> = {
    exam: '기말 모의고사',
    topics: '단원별 문제집',
    foundation: '프로그래밍·AI 기초',
    ann: '인공신경망·딥러닝',
    models: '신경망모델·MNIST',
    modeling: '입·출·조·변 훈련소',
    ml: '기계학습 판별소',
    flowchart: '순서도 스튜디오',
    sandbox: '파이썬 샌드박스',
    cheatsheet: '벼락치기 요점노트',
  };

  const isSessionLive = (s: ActiveSessionRecord) => {
    if (s.status !== 'active') return false;
    const lastTs = Date.parse(s.lastActiveAt || '');
    if (Number.isNaN(lastTs)) return false;
    return nowMs - lastTs <= 35000;
  };

  const liveSessions = sessions.filter(isSessionLive);
  const endedSessions = sessions.filter((s) => !isSessionLive(s));

  // Detect duplicate names among currently live sessions (possible impersonation!)
  const liveNameCounts: Record<string, number> = {};
  liveSessions.forEach((s) => {
    const key = s.studentName.trim().replace(/\s+/g, '');
    if (key) liveNameCounts[key] = (liveNameCounts[key] || 0) + 1;
  });
  const duplicateLiveNames = Object.entries(liveNameCounts)
    .filter(([, cnt]) => cnt > 1)
    .map(([name]) => name);

  const handleKickSession = async (s: ActiveSessionRecord) => {
    setKickingId(s.id);
    try {
      await kickStudentSessionInFirestore(s.id);
      setSessions((prev) =>
        prev.map((item) => (item.id === s.id ? { ...item, status: 'kicked' } : item))
      );
      showToast(`${s.studentName} 학생의 앱 접속을 강제 종료(보안 화면 복귀)했습니다.`);
    } catch {
      showToast('접속 강제 종료 중 오류가 발생했습니다.');
    } finally {
      setKickingId(null);
    }
  };

  const handleDeleteSession = async (s: ActiveSessionRecord) => {
    try {
      await deleteActiveSessionInFirestore(s.id);
      setSessions((prev) => prev.filter((item) => item.id !== s.id));
      showToast('세션 기록이 삭제되었습니다.');
    } catch {
      showToast('세션 기록 삭제 중 오류가 발생했습니다.');
    }
  };

  const handleClearEndedSessions = async () => {
    if (endedSessions.length === 0) return;
    try {
      const ids = endedSessions.map((s) => s.id);
      await clearEndedSessionsInFirestore(ids);
      setSessions((prev) => prev.filter((s) => !ids.includes(s.id)));
      showToast(`종료된 접속 기록 ${ids.length}건을 정리했습니다.`);
    } catch {
      showToast('종료 기록 정리 중 오류가 발생했습니다.');
    }
  };

  const pendingCheatSheetRequests = cheatSheetRequests.filter(
    (r) => r.downloadStatus === 'pending' || r.previewStatus === 'pending'
  );

  const handleDecideCheatSheet = async (
    req: CheatSheetRequestRecord,
    updates: {
      downloadStatus?: CheatSheetApprovalStatus;
      previewStatus?: CheatSheetApprovalStatus;
    },
    successMsg: string
  ) => {
    setDecidingReqId(req.id);
    try {
      await decideCheatSheetRequestInFirestore(req.id, updates);
      setCheatSheetRequests((prev) =>
        prev.map((item) => (item.id === req.id ? { ...item, ...updates } : item))
      );
      showToast(successMsg);
    } catch {
      showToast('승인 상태 변경 중 오류가 발생했습니다.');
    } finally {
      setDecidingReqId(null);
    }
  };

  const handleDeleteCheatSheetRequest = async (req: CheatSheetRequestRecord) => {
    try {
      await deleteCheatSheetRequestInFirestore(req.id);
      setCheatSheetRequests((prev) => prev.filter((item) => item.id !== req.id));
      showToast('요청 기록이 삭제되었습니다.');
    } catch {
      showToast('요청 기록 삭제 중 오류가 발생했습니다.');
    }
  };

  const handleClearAllCheatSheetRequests = async () => {
    if (cheatSheetRequests.length === 0) return;
    try {
      const ids = cheatSheetRequests.map((r) => r.id);
      await clearAllCheatSheetRequestsInFirestore(ids);
      setCheatSheetRequests([]);
      showToast('벼락치기 노트 승인 요청 기록을 모두 비웠습니다.');
    } catch {
      showToast('요청 기록 전체 비우기 중 오류가 발생했습니다.');
    }
  };

  // Stats & Alert Classification (우리반 vs 타반)
  const isOurClassEntry = (a: UnauthorizedAlert) =>
    isAuthorized1Class5(a.grade, a.classNum, a.studentName);
  const unauthorizedAlerts = alerts.filter((a) => !isOurClassEntry(a));
  const ourClassAlerts = alerts.filter((a) => isOurClassEntry(a));

  const totalSubmissions = submissions.length;
  const avgScore = totalSubmissions > 0
    ? Math.round(submissions.reduce((acc, cur) => acc + cur.score, 0) / totalSubmissions)
    : 0;
  const maxScore = totalSubmissions > 0
    ? Math.max(...submissions.map((s) => s.score))
    : 0;

  // Format time
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}분 ${s}초`;
  };

  // Export CSV
  const handleExportCsv = () => {
    if (submissions.length === 0) {
      showToast('내보낼 제출 기록이 없습니다.');
      return;
    }
    const header = '학년,반,출석번호,이름,외부반경고여부,점수,맞힌개수,총문항수,소요시간,제출시간,선생님계정\n';
    const rows = submissions.map((s) => 
      `"${s.grade || '1'}","${s.classNum || '5'}","${s.studentNumber}","${s.studentName}","${s.isUnauthorizedClass ? '외부반침입경고' : '정상(5반)'}",${s.score},${s.correctCount},${s.totalQuestions},"${formatTime(s.timeSpentSeconds)}","${new Date(s.submittedAt).toLocaleString('ko-KR')}","${TEACHER_EMAIL}"`
    ).join('\n');

    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `1학년5반_정보_기말고사_제출결과_${new Date().toLocaleDateString('ko-KR')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV 성적표가 다운로드되었습니다.');
  };

  // Generate Email Text Report
  const generateReportSummary = () => {
    let summary = `[1학년 5반 정보 기말고사 응시 및 접속 현황 보고서]\n수신: ${TEACHER_EMAIL}\n일시: ${new Date().toLocaleString('ko-KR')}\n총 시험 제출: ${totalSubmissions}명 (우리반 접속: ${ourClassAlerts.length}건 / 타반 경고: ${unauthorizedAlerts.length}건)\n반 평균 점수: ${avgScore}점 / 최고 점수: ${maxScore}점\n\n[학생별 점수 목록]\n`;
    submissions.forEach((s, idx) => {
      const nonClassAlert = (s.classNum && s.classNum !== '5') ? ` [⚠️ ${s.classNum}반 외부생]` : '';
      summary += `${idx + 1}. [${s.grade || 1}-${s.classNum || 5} ${s.studentNumber}번] ${s.studentName}${nonClassAlert}: ${s.score}점 (${s.correctCount}/${s.totalQuestions}문항 정답, ${formatTime(s.timeSpentSeconds)})\n`;
    });

    if (ourClassAlerts.length > 0) {
      summary += `\n[✅ 우리반(1학년 5반) 학생 앱 입장 기록 (${ourClassAlerts.length}건)]\n`;
      ourClassAlerts.forEach((a, i) => {
        summary += `${i + 1}) [${a.grade}학년 ${a.classNum}반 ${a.studentNumber}번 ${a.studentName}] - 우리반 앱 입장 (${new Date(a.timestamp).toLocaleString('ko-KR')})\n`;
      });
    }

    if (unauthorizedAlerts.length > 0) {
      summary += `\n[🚨 타반(비 5반) 학생 접근 및 제출 경고 목록 (${unauthorizedAlerts.length}건)]\n`;
      unauthorizedAlerts.forEach((a, i) => {
        summary += `${i + 1}) [${a.grade}학년 ${a.classNum}반 ${a.studentNumber}번 ${a.studentName}] - ${a.eventType === 'SUBMISSION' ? '타반 답안 제출' : '타반 보안 잠금 진입'} (${new Date(a.timestamp).toLocaleString('ko-KR')})\n`;
      });
    }

    return summary;
  };

  const handleCopyReport = () => {
    const text = generateReportSummary();
    navigator.clipboard.writeText(text);
    setCopiedNotice(true);
    showToast('전체 보고서가 클립보드에 복사되었습니다.');
    setTimeout(() => setCopiedNotice(false), 2500);
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(`[1학년 5반 정보 기말고사] 제출 ${submissions.length}명 · 우리반 접속 ${ourClassAlerts.length}건 · 타반 경고 ${unauthorizedAlerts.length}건`);
    const body = encodeURIComponent(generateReportSummary());
    window.location.href = `mailto:${TEACHER_EMAIL}?subject=${subject}&body=${body}`;
  };

  if (!isAuthorizedTeacher) {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-red-200 shadow-2xl max-w-md w-full p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">접근 권한 제한</h3>
            <p className="text-xs text-slate-600 mt-1">
              선생님 전용 확인 화면은 <strong>{TEACHER_EMAIL}</strong> 계정으로 Google 로그인했을 때만 열람할 수 있습니다.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg"
          >
            닫기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full max-h-[95dvh] sm:max-h-[92vh] flex flex-col overflow-hidden relative">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-60 bg-slate-900 text-white text-xs px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-fade-in max-w-[90vw]">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
              선생님
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  1학년 5반 친구들 제출 답안 & 성적 현황
                </h2>
                <span className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold truncate max-w-full">
                  인증 계정: {TEACHER_EMAIL}
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block mt-0.5">
                친구들이 모의고사를 풀고 제출하면 실시간으로 이곳에 답안과 성적이 전송됩니다.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <button
              onClick={fetchSubmissionsAndAlerts}
              disabled={loading}
              title="새로고침 / 최신 답안 및 알림 불러오기"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-blue-700 bg-white border border-blue-300 hover:bg-blue-50 rounded-lg transition-colors min-h-[38px] shadow-2xs active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? '불러오는 중...' : '새로고침'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-2.5 text-xs">
          {/* Quick Stats */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-slate-700">
            <div className="flex items-center gap-1.5 font-semibold px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800">
              <span className={`w-2 h-2 rounded-full ${liveSessions.length > 0 ? 'bg-emerald-500 animate-ping' : 'bg-slate-300'}`} />
              <span>실시간 접속: <strong className="font-mono">{liveSessions.length}명</strong></span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold">
              <Users className="w-4 h-4 text-blue-600" />
              <span>총 제출: <strong className="text-blue-700 font-mono">{totalSubmissions}명</strong></span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>반 평균: <strong className="text-emerald-700 font-mono">{avgScore}점</strong></span>
            </div>
            <div className="flex items-center gap-1.5 font-semibold">
              <span>최고: <strong className="text-indigo-700 font-mono">{maxScore}점</strong></span>
            </div>

            {unauthorizedAlerts.length > 0 && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-red-100 text-red-800 font-bold border border-red-200 animate-pulse text-[11px]">
                <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                <span>타반 경고: {unauthorizedAlerts.length}건</span>
              </div>
            )}
            {ourClassAlerts.length > 0 && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>우리반 접속: {ourClassAlerts.length}건</span>
              </div>
            )}
          </div>

          {/* Export / Notification Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleCopyReport}
              className="px-2.5 sm:px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg transition-colors flex items-center gap-1.5 min-h-[34px]"
            >
              <span>{copiedNotice ? '✓ 복사됨' : '보고서 복사'}</span>
            </button>
            <button
              onClick={handleSendEmail}
              className="px-2.5 sm:px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium rounded-lg transition-colors flex items-center gap-1.5 border border-blue-200 min-h-[34px]"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>메일 전송</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="px-2.5 sm:px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-medium rounded-lg transition-colors flex items-center gap-1.5 border border-emerald-200 min-h-[34px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV 저장</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* iPad PWA Install & Notification Controls */}
          <div className="p-3.5 sm:p-4 rounded-xl border border-indigo-200 bg-indigo-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs sm:text-sm font-bold text-slate-900">
                    아이패드 앱 설치 & 실시간 알림 연동
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isStandalone
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {isStandalone
                      ? '홈 화면 앱 실행 중'
                      : isIOS
                      ? 'Safari 실행 중 (홈 화면 추가 권장)'
                      : '웹 브라우저 실행 중'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      notifPermission === 'denied'
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : isPushConnected
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : notifPermission === 'granted'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {notifPermission === 'denied'
                      ? '알림 차단됨'
                      : notifPermission === 'unsupported' || (!isStandalone && isIOS)
                      ? '홈 화면 추가 시 알림 가능'
                      : isPushConnected
                      ? `잠금화면·실시간 알림 켜짐 (${pushDeviceCount}대)`
                      : notifPermission === 'granted'
                      ? '실시간 알림 켜짐'
                      : '알림 꺼짐'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  별도 키 설정 없이 <strong>아이패드 알림 켜기</strong>만 누르면 학생 입장·제출·요청 시 바로 알림이 뜹니다. 아이패드는 <strong>공유(□↑) → 홈 화면에 추가</strong>로 앱을 설치한 뒤 켜면 화면이 잠겨 있어도 알림을 받을 수 있습니다.
                </p>
                {pushDiagnosticError && notifPermission === 'granted' && !isPushConnected && !isStandalone && isIOS && (
                  <p className="text-[11px] font-medium text-indigo-800 bg-indigo-100/70 border border-indigo-200 rounded-md px-2.5 py-1">
                    안내: 현재 Safari 브라우저에서 열려 있습니다. 홈 화면에 추가한 앱 아이콘에서 열면 잠금화면 알림까지 자동 연결됩니다.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <PWAInstallButton variant="compact" alwaysShowGuideFallback />
              <button
                type="button"
                disabled={isPushEnabling}
                onClick={async () => {
                  setIsPushEnabling(true);
                  try {
                    const res = await subscribeTeacherWebPush();
                    setNotifPermission(res.permission);
                    setIsPushConnected(res.pushActive);
                    setPushDeviceCount(res.totalDevices);
                    setPushDiagnosticError(res.pushActive ? null : res.message);
                    showToast(res.message);
                  } finally {
                    setIsPushEnabling(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors min-h-[34px] disabled:opacity-50"
              >
                {notifPermission === 'granted' ? (
                  <BellRing className="w-3.5 h-3.5" />
                ) : (
                  <Bell className="w-3.5 h-3.5" />
                )}
                <span>
                  {isPushEnabling
                    ? '설정 중...'
                    : notifPermission === 'granted'
                    ? '아이패드 알림 다시 연결'
                    : '아이패드 알림 켜기'}
                </span>
              </button>

              {notifPermission === 'granted' && (
                <>
                  <button
                    type="button"
                    disabled={isTestingPush !== 'none'}
                    onClick={async () => {
                      setIsTestingPush('instant');
                      try {
                        const res = await sendTestPushNotification(0);
                        await refreshPushStatus();
                        showToast(res.message);
                      } finally {
                        setIsTestingPush('none');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-300 text-xs font-bold transition-colors min-h-[34px] disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isTestingPush === 'instant' ? '발송 중...' : '즉시 테스트'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isTestingPush !== 'none'}
                    onClick={async () => {
                      setIsTestingPush('delayed');
                      showToast('5초 뒤에 테스트 알림을 보냅니다. 화면을 잠그거나 다른 앱으로 전환해 보세요!');
                      try {
                        const res = await sendTestPushNotification(5000);
                        await refreshPushStatus();
                        showToast(res.message);
                      } finally {
                        setIsTestingPush('none');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors min-h-[34px] disabled:opacity-50"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{isTestingPush === 'delayed' ? '5초 대기 중...' : '5초 뒤 잠금화면 테스트'}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* CheatSheet PDF Download & Print Preview Approval Queue */}
          <div
            className={`p-4 border rounded-xl space-y-3 ${
              pendingCheatSheetRequests.length > 0
                ? 'border-amber-300 bg-amber-50/70'
                : 'border-slate-200 bg-slate-50/60'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0 ${
                    pendingCheatSheetRequests.length > 0 ? 'bg-amber-600' : 'bg-slate-600'
                  }`}
                >
                  <FileDown className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                    <span>벼락치기 노트 PDF 다운로드 · 미리보기 승인 관리</span>
                    {pendingCheatSheetRequests.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-600 text-white font-bold animate-pulse">
                        수락 대기 {pendingCheatSheetRequests.length}건
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    학생이 <strong>PDF 다운로드</strong> 또는 <strong>미리보기 · 인쇄</strong>를 누르면 이곳에 요청이 뜹니다. 선생님이 <strong>[수락]</strong>해야만 사용할 수 있습니다.
                  </p>
                </div>
              </div>

              {cheatSheetRequests.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllCheatSheetRequests}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1 self-start sm:self-auto shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>승인 기록 비우기 ({cheatSheetRequests.length})</span>
                </button>
              )}
            </div>

            {cheatSheetRequests.length === 0 ? (
              <div className="p-3.5 bg-white/90 rounded-lg border border-slate-200 text-center text-xs text-slate-500">
                현재 접수된 벼락치기 노트 다운로드 또는 미리보기 승인 요청이 없습니다.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 max-h-72 overflow-y-auto">
                {cheatSheetRequests.map((req) => {
                  const hasPending =
                    req.downloadStatus === 'pending' || req.previewStatus === 'pending';
                  const hasApproved =
                    req.downloadStatus === 'approved' || req.previewStatus === 'approved';
                  const busy = decidingReqId === req.id;

                  return (
                    <div
                      key={req.id}
                      className={`p-3.5 rounded-xl border bg-white text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs ${
                        hasPending
                          ? 'border-amber-400 ring-1 ring-amber-300/60'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              req.isOurClass
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-red-100 text-red-700 border border-red-200'
                            }`}
                          >
                            {req.isOurClass ? '우리반' : '🚨 타반'} · {req.grade}학년 {req.classNum}반
                          </span>
                          <span className="font-bold text-slate-900">
                            {req.studentNumber}번 {req.studentName}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {new Date(req.requestedAt).toLocaleTimeString('ko-KR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          {req.downloadStatus !== 'none' && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold border ${
                                req.downloadStatus === 'pending'
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : req.downloadStatus === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-red-100 text-red-800 border-red-200'
                              }`}
                            >
                              <FileDown className="w-3 h-3" />
                              PDF 다운로드:{' '}
                              {req.downloadStatus === 'pending'
                                ? '수락 대기'
                                : req.downloadStatus === 'approved'
                                ? '수락됨'
                                : '거절됨'}
                            </span>
                          )}

                          {req.previewStatus !== 'none' && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold border ${
                                req.previewStatus === 'pending'
                                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                                  : req.previewStatus === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : 'bg-red-100 text-red-800 border-red-200'
                              }`}
                            >
                              <Eye className="w-3 h-3" />
                              미리보기·인쇄:{' '}
                              {req.previewStatus === 'pending'
                                ? '수락 대기'
                                : req.previewStatus === 'approved'
                                ? '수락됨'
                                : '거절됨'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {req.downloadStatus === 'pending' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleDecideCheatSheet(
                                req,
                                { downloadStatus: 'approved' },
                                `${req.studentName} 학생의 PDF 다운로드를 수락했습니다.`
                              )
                            }
                            className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors min-h-[34px] disabled:opacity-50"
                          >
                            PDF 수락
                          </button>
                        )}
                        {req.previewStatus === 'pending' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleDecideCheatSheet(
                                req,
                                { previewStatus: 'approved' },
                                `${req.studentName} 학생의 미리보기 · 인쇄를 수락했습니다.`
                              )
                            }
                            className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors min-h-[34px] disabled:opacity-50"
                          >
                            미리보기 수락
                          </button>
                        )}
                        {(req.downloadStatus !== 'approved' || req.previewStatus !== 'approved') && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleDecideCheatSheet(
                                req,
                                { downloadStatus: 'approved', previewStatus: 'approved' },
                                `${req.studentName} 학생의 PDF 다운로드와 미리보기를 모두 수락했습니다.`
                              )
                            }
                            className="px-2.5 py-1.5 text-[11px] font-bold text-emerald-900 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-lg transition-colors min-h-[34px] disabled:opacity-50"
                          >
                            모두 수락
                          </button>
                        )}
                        {hasPending && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleDecideCheatSheet(
                                req,
                                {
                                  ...(req.downloadStatus === 'pending'
                                    ? { downloadStatus: 'rejected' }
                                    : {}),
                                  ...(req.previewStatus === 'pending'
                                    ? { previewStatus: 'rejected' }
                                    : {}),
                                },
                                `${req.studentName} 학생의 대기 요청을 거절했습니다.`
                              )
                            }
                            className="px-2.5 py-1.5 text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors min-h-[34px] disabled:opacity-50"
                          >
                            거절
                          </button>
                        )}
                        {hasApproved && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleDecideCheatSheet(
                                req,
                                {
                                  ...(req.downloadStatus === 'approved'
                                    ? { downloadStatus: 'rejected' }
                                    : {}),
                                  ...(req.previewStatus === 'approved'
                                    ? { previewStatus: 'rejected' }
                                    : {}),
                                },
                                `${req.studentName} 학생의 노트 다운로드·미리보기 승인을 취소했습니다.`
                              )
                            }
                            className="px-2.5 py-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg transition-colors min-h-[34px] disabled:opacity-50"
                          >
                            승인 취소
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteCheatSheetRequest(req)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 min-h-[34px] min-w-[34px] flex items-center justify-center"
                          title="요청 기록 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live App Session Monitor & Remote Forced Lockout */}
          <div className="p-4 border border-indigo-200 bg-indigo-50/50 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-indigo-950 flex items-center gap-2 flex-wrap">
                    <span>실시간 앱 접속자 관리 &amp; 원격 차단</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                      현재 접속 중 {liveSessions.length}명
                    </span>
                    {duplicateLiveNames.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-red-600 text-white font-bold animate-pulse">
                        ⚠️ 동일 이름 중복 접속: {duplicateLiveNames.join(', ')}
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-indigo-800 mt-0.5">
                    앱에 입장한 학생(우리반·타반 모두)의 실시간 사용 여부(ON/OFF)와 현재 화면을 확인하고, 의심 시 즉시 <strong>보안 화면으로 강제 종료</strong>할 수 있습니다.
                  </p>
                </div>
              </div>

              {endedSessions.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearEndedSessions}
                  className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1 self-start sm:self-auto shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>종료 기록 정리 ({endedSessions.length})</span>
                </button>
              )}
            </div>

            {sessions.length === 0 ? (
              <div className="p-4 bg-white/80 rounded-lg border border-indigo-100 text-center text-xs text-slate-500">
                현재 보안 잠금을 통과해 접속 중인 기기가 없습니다. 학생이 입장하면 실시간 상태가 표시됩니다.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto">
                {sessions.map((s) => {
                  const isLive = isSessionLive(s);
                  const isKicked = s.status === 'kicked';
                  const cleanName = s.studentName.trim().replace(/\s+/g, '');
                  const isDuplicate = isLive && (liveNameCounts[cleanName] || 0) > 1;
                  const tabLabel = TAB_LABELS[s.currentTab] || s.currentTab || '학습 중';

                  return (
                    <div
                      key={s.id}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 bg-white shadow-2xs ${
                        isDuplicate
                          ? 'border-red-400 ring-1 ring-red-300 bg-red-50/40'
                          : isLive
                          ? s.isOurClass
                            ? 'border-emerald-300'
                            : 'border-amber-300 bg-amber-50/30'
                          : 'border-slate-200 opacity-75'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isLive ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] border border-emerald-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              실시간 ON
                            </span>
                          ) : isKicked ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[10px] border border-red-200">
                              강제 종료됨
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px] border border-slate-200">
                              접속 OFF
                            </span>
                          )}

                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              s.isOurClass
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : 'bg-red-100 text-red-700 border border-red-200'
                            }`}
                          >
                            {s.isOurClass ? '우리반' : '🚨 타반'} · {s.grade}학년 {s.classNum}반
                          </span>

                          <span className="font-bold text-slate-900">
                            {s.studentNumber}번 {s.studentName}
                          </span>

                          {isDuplicate && (
                            <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                              ⚠️ 동일 이름 중복 의심
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                            <Laptop className="w-3 h-3 text-slate-400" />
                            {s.deviceLabel}
                          </span>
                          <span>·</span>
                          <span className="text-indigo-700 font-semibold">{tabLabel}</span>
                          <span>·</span>
                          <span>
                            최근 활동{' '}
                            {new Date(s.lastActiveAt).toLocaleTimeString('ko-KR', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isLive ? (
                          <button
                            type="button"
                            onClick={() => handleKickSession(s)}
                            disabled={kickingId === s.id}
                            className="px-2.5 py-1.5 text-[11px] font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-1 shadow-2xs min-h-[34px] disabled:opacity-50"
                            title="학생의 앱 화면을 즉시 보안 잠금 화면으로 되돌립니다"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>{kickingId === s.id ? '차단 중...' : '강제 종료'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(s)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 min-h-[34px] min-w-[34px] flex items-center justify-center"
                            title="종료된 세션 기록 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* App Entry & Security Log Section: BOTH 우리반 and 타반 */}
          {alerts.length > 0 && (
            <div
              className={`p-4 border rounded-xl space-y-3 ${
                unauthorizedAlerts.length > 0
                  ? 'bg-red-50/70 border-red-300'
                  : 'bg-emerald-50/70 border-emerald-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-lg text-white flex items-center justify-center font-bold text-sm shrink-0 ${
                      unauthorizedAlerts.length > 0 ? 'bg-red-600' : 'bg-emerald-600'
                    }`}
                  >
                    {unauthorizedAlerts.length > 0 ? '🚨' : '✅'}
                  </div>
                  <div>
                    <h3
                      className={`text-xs sm:text-sm font-bold flex items-center gap-1.5 flex-wrap ${
                        unauthorizedAlerts.length > 0 ? 'text-red-950' : 'text-emerald-950'
                      }`}
                    >
                      <span>앱 전체 접속 · 보안 알림 기록 ({alerts.length}건)</span>
                      <span className="text-[11px] font-semibold text-slate-600">
                        (우리반 접속 {ourClassAlerts.length}건 · 타반 경고 {unauthorizedAlerts.length}건)
                      </span>
                    </h3>
                    <p
                      className={`text-[11px] ${
                        unauthorizedAlerts.length > 0 ? 'text-red-800' : 'text-emerald-800'
                      }`}
                    >
                      보안 잠금을 통과해 입장한 <strong>우리반 학생</strong>과 <strong>타반·미등록 학생</strong>이 모두 실시간 메일 알림으로 기록됩니다.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setShowClearAlertsModal(true)}
                    className="px-2.5 py-1.5 text-xs font-bold text-red-700 bg-white hover:bg-red-100 rounded-lg border border-red-300 transition-colors flex items-center gap-1 shadow-2xs"
                    title="모든 접속/보안 알림을 한 번에 비웁니다"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    <span>휴지통 전체 비우기</span>
                  </button>
                  <span className="text-[10px] text-slate-700 bg-white/80 px-2 py-1 rounded border border-slate-300 font-semibold shrink-0">
                    비공개 기록
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                {alerts.map((alert) => {
                  const isOurClass = isOurClassEntry(alert);
                  return (
                    <div
                      key={alert.id}
                      className={`p-3 bg-white rounded-lg border shadow-2xs text-xs flex items-center justify-between gap-2 ${
                        isOurClass ? 'border-emerald-200' : 'border-red-200'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                              isOurClass
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {isOurClass ? '✅ 우리반' : '🚨 타반'} · {alert.grade}학년 {alert.classNum}반
                          </span>
                          <span className="font-bold text-slate-900">
                            {alert.studentNumber ? `${alert.studentNumber}번 ` : ''}{alert.studentName || '이름 미입력'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                          <span>
                            {isOurClass
                              ? '✅ 우리반 학생 앱 입장 확인'
                              : alert.eventType === 'SUBMISSION'
                              ? `📝 타반 답안 제출 (${alert.score}점)`
                              : '🔒 타반 보안 잠금 진입 감지'}
                          </span>
                          <span>·</span>
                          <span>{new Date(alert.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => setViewingAlert(alert)}
                          className="px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 min-h-[34px]"
                        >
                          상세 확인
                        </button>
                        <button
                          onClick={() => setItemToDelete({
                            type: 'alert',
                            id: alert.id,
                            title: `[${alert.grade}학년 ${alert.classNum}반 ${alert.studentName}] ${isOurClass ? '우리반 접속 알림' : '타반 보안 알림'}`,
                            subtitle: '이 접속 알림을 목록에서 삭제하시겠습니까?'
                          })}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 min-h-[34px] min-w-[34px] flex items-center justify-center"
                          title="알림 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {submissions.length === 0 ? (
            <div className="text-center py-12 sm:py-16 space-y-3">
              <Users className="w-12 h-12 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-700">
                아직 제출된 시험 답안이 없습니다.
              </div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                친구들이 '기말 모의고사'를 풀고 답안을 제출하면, 즉시 이곳에 점수와 답안지가 자동으로 등록됩니다!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Submissions Section Toolbar with Bulk Delete (전체 비우기 / 선택 삭제) */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={allSubmissionsSelected}
                      onChange={toggleSelectAllSubmissions}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>제출 답안 & 성적 목록 ({submissions.length}건)</span>
                  </label>
                  {selectedSubIds.length > 0 && (
                    <span className="text-[11px] font-semibold text-blue-700">
                      · {selectedSubIds.length}개 선택됨
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {selectedSubIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleDeleteSelectedSubmissions}
                      disabled={isDeleting}
                      className="px-2.5 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex items-center gap-1 shadow-2xs min-h-[34px] disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>선택 삭제 ({selectedSubIds.length}건)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowClearSubmissionsModal(true)}
                    disabled={isDeleting}
                    className="px-2.5 py-1.5 text-xs font-bold text-red-700 bg-white hover:bg-red-50 rounded-lg border border-red-300 transition-colors flex items-center gap-1 shadow-2xs min-h-[34px] disabled:opacity-50"
                    title="아래 시험 점수 및 답안 제출 기록을 한 번에 모두 비웁니다"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    <span>시험 기록 전체 비우기</span>
                  </button>
                </div>
              </div>

              {/* Mobile Card View (< md): Zero horizontal overflow on phones */}
              <div className="md:hidden space-y-2.5">
                {submissions.map((s) => {
                  const isNon5Class = s.isUnauthorizedClass || (s.classNum && s.classNum !== '5');
                  const isChecked = selectedSubIds.includes(s.id);
                  return (
                    <div
                      key={s.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-2.5 ${
                        isNon5Class
                          ? 'bg-red-50/40 border-red-200'
                          : selectedSub?.id === s.id
                          ? 'bg-blue-50/60 border-blue-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <label className="flex items-start gap-2.5 cursor-pointer min-w-0 flex-1">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectSubmission(s.id)}
                            className="w-4 h-4 mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono font-bold text-slate-700">
                                {s.grade || 1}학년 {s.classNum || 5}반 {s.studentNumber}번
                              </span>
                              <span className="font-bold text-slate-900">{s.studentName}</span>
                              {isNon5Class && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                                  🚨 외부반({s.classNum}반)
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap font-mono tabular-nums">
                              <span>정답 {s.correctCount}/{s.totalQuestions}</span>
                              <span>·</span>
                              <span>{formatTime(s.timeSpentSeconds)}</span>
                              <span>·</span>
                              <span>
                                {new Date(s.submittedAt).toLocaleTimeString('ko-KR', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                          </div>
                        </label>

                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-mono font-bold text-xs shrink-0 ${
                            s.score >= 90
                              ? 'bg-emerald-100 text-emerald-800'
                              : s.score >= 70
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {s.score}점
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => setSelectedSub(selectedSub?.id === s.id ? null : s)}
                          className="flex-1 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors min-h-[38px]"
                        >
                          {selectedSub?.id === s.id ? '답안 닫기' : '답안지 확인'}
                        </button>
                        <button
                          onClick={() => setItemToDelete({
                            type: 'submission',
                            id: s.id,
                            title: `[${s.grade || 1}학년 ${s.classNum || 5}반 ${s.studentNumber}번 ${s.studentName}] 제출 답안 기록`,
                            subtitle: '삭제하면 해당 학생의 점수와 OMR 답안이 완전히 제거됩니다.'
                          })}
                          className="px-3 py-2 text-xs font-semibold text-red-600 bg-white hover:bg-red-50 rounded-lg border border-red-200 transition-colors min-h-[38px] flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>삭제</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tablet & Desktop Table View (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                      <th className="py-2.5 px-2.5 w-8">
                        <input
                          type="checkbox"
                          checked={allSubmissionsSelected}
                          onChange={toggleSelectAllSubmissions}
                          aria-label="전체 선택"
                          className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                      </th>
                      <th className="py-2.5 px-3">소속 / 출석번호</th>
                      <th className="py-2.5 px-3">학생 이름</th>
                      <th className="py-2.5 px-3">시험 점수</th>
                      <th className="py-2.5 px-3">정답 수</th>
                      <th className="py-2.5 px-3">풀이 시간</th>
                      <th className="py-2.5 px-3">제출 일시</th>
                      <th className="py-2.5 px-3 text-right">상세 답안 / 관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.map((s) => {
                      const isNon5Class = s.isUnauthorizedClass || (s.classNum && s.classNum !== '5');
                      const isChecked = selectedSubIds.includes(s.id);
                      return (
                        <tr
                          key={s.id}
                          className={`transition-colors ${
                            isNon5Class
                              ? 'bg-red-50/40 hover:bg-red-50/70'
                              : selectedSub?.id === s.id
                              ? 'bg-blue-50/70 font-semibold'
                              : 'hover:bg-blue-50/40'
                          }`}
                        >
                          <td className="py-3 px-2.5">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSelectSubmission(s.id)}
                              aria-label={`${s.studentName} 선택`}
                              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-slate-700">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span>{s.grade || 1}학년 {s.classNum || 5}반 {s.studentNumber}번</span>
                              {isNon5Class && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                                  🚨 외부반({s.classNum}반)
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-bold text-slate-900">
                            {s.studentName}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                              s.score >= 90
                                ? 'bg-emerald-100 text-emerald-800'
                                : s.score >= 70
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {s.score}점
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-600 tabular-nums">
                            {s.correctCount} / {s.totalQuestions}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-500 tabular-nums">
                            {formatTime(s.timeSpentSeconds)}
                          </td>
                          <td className="py-3 px-3 text-slate-500 text-[11px] tabular-nums">
                            {new Date(s.submittedAt).toLocaleTimeString('ko-KR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedSub(selectedSub?.id === s.id ? null : s)}
                                className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition-colors"
                              >
                                {selectedSub?.id === s.id ? '답안 닫기' : '답안지 확인'}
                              </button>
                              <button
                                onClick={() => setItemToDelete({
                                  type: 'submission',
                                  id: s.id,
                                  title: `[${s.grade || 1}학년 ${s.classNum || 5}반 ${s.studentNumber}번 ${s.studentName}] 제출 답안 기록`,
                                  subtitle: '삭제하면 해당 학생의 점수와 OMR 답안이 완전히 제거됩니다.'
                                })}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                                title="삭제하기"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Selected Student Answer Sheet Inspector */}
          {selectedSub && (
            <div className="mt-6 p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-xs sm:text-sm text-slate-900">
                    [{selectedSub.grade || 1}학년 {selectedSub.classNum || 5}반 {selectedSub.studentNumber}번 {selectedSub.studentName} 학생 상세 OMR 답안지]
                  </span>
                  <span className="text-xs font-mono font-bold text-blue-600">
                    {selectedSub.score}점 ({selectedSub.correctCount} / {selectedSub.totalQuestions} 정답)
                  </span>
                </div>
                <button
                  onClick={() => setSelectedSub(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium px-2 py-1 rounded hover:bg-slate-200/60"
                >
                  ✕ 닫기
                </button>
              </div>

              {/* Questions Answer Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const studentAnsIdx = selectedSub.userAnswers[q.id];
                  const hasAnswered = studentAnsIdx !== undefined;
                  const isCorrect = studentAnsIdx === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className={`p-3 rounded-lg border text-xs bg-white ${
                        isCorrect
                          ? 'border-emerald-300'
                          : 'border-red-300 bg-red-50/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-bold text-slate-900">
                          Q{idx + 1}. [{q.topic}]
                        </span>
                        {isCorrect ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-0.5 text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 정답
                          </span>
                        ) : (
                          <span className="text-red-600 font-bold flex items-center gap-0.5 text-[11px]">
                            <XCircle className="w-3.5 h-3.5" /> 오답
                          </span>
                        )}
                      </div>

                      <p className="text-slate-600 line-clamp-2 mt-1 text-[11px]">
                        {q.question}
                      </p>

                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <div>
                          <span className="text-slate-500">학생 선택: </span>
                          <strong className={isCorrect ? 'text-emerald-700' : 'text-red-600'}>
                            {hasAnswered ? `${studentAnsIdx + 1}번 (${q.choices[studentAnsIdx]})` : '미응답'}
                          </strong>
                        </div>
                        {!isCorrect && (
                          <div className="text-slate-500">
                            정답: <strong className="text-emerald-700">{q.correctIndex + 1}번</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal (In-App dialog replacing blocked window.confirm) */}
      {itemToDelete && (
        <div className="fixed inset-0 z-70 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl max-w-sm w-full p-6 space-y-4 animate-scale-in">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-bold text-slate-900 text-base">
                기록 삭제 확인
              </h3>
              <p className="font-semibold text-xs text-red-700">
                {itemToDelete.title}
              </p>
              {itemToDelete.subtitle && (
                <p className="text-[11px] text-slate-500">
                  {itemToDelete.subtitle}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className="flex-1 py-2 px-3 border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg text-xs transition-colors"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                disabled={isDeleting}
                className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                {isDeleting ? (
                  <span>삭제 중...</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>삭제 확인</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Alerts Modal */}
      {showClearAlertsModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-bold text-slate-900 text-base">
                휴지통 전체 비우기
              </h3>
              <p className="text-xs text-slate-600">
                기록된 앱 접속/보안 알림 <strong>{alerts.length}건</strong>을 모두 삭제하시겠습니까?
              </p>
              <p className="text-[11px] text-slate-400">
                삭제된 알림은 복구할 수 없습니다.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClearAlertsModal(false)}
                disabled={isDeleting}
                className="flex-1 py-2.5 px-3 border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg text-xs transition-colors min-h-[42px]"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleClearAllAlerts}
                disabled={isDeleting}
                className="flex-1 py-2.5 px-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5 min-h-[42px]"
              >
                {isDeleting ? '비우는 중...' : '전체 비우기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Submissions Modal */}
      {showClearSubmissionsModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-red-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-bold text-slate-900 text-base">
                시험 제출 기록 전체 비우기
              </h3>
              <p className="text-xs text-slate-600">
                제출된 시험 점수 및 OMR 답안 <strong>{submissions.length}건</strong>을 한 번에 모두 삭제하시겠습니까?
              </p>
              <p className="text-[11px] text-slate-400">
                삭제된 성적과 답안지는 복구할 수 없습니다.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClearSubmissionsModal(false)}
                disabled={isDeleting}
                className="flex-1 py-2.5 px-3 border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg text-xs transition-colors min-h-[42px]"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleClearAllSubmissions}
                disabled={isDeleting}
                className="flex-1 py-2.5 px-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5 min-h-[42px]"
              >
                {isDeleting ? '비우는 중...' : '전체 비우기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert Email Modal */}
      {viewingAlert && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-4 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                    isOurClassEntry(viewingAlert)
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {isOurClassEntry(viewingAlert) ? '✅' : '📧'}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    {isOurClassEntry(viewingAlert)
                      ? '선생님께 발송된 우리반 학생 접속 메일 전문'
                      : '선생님께 발송된 타반 접속 경고 메일 전문'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono truncate">
                    수신자: {viewingAlert.emailRecipient} (상태: {viewingAlert.emailStatus})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingAlert(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <span className="text-slate-500 block mb-0.5">메일 제목:</span>
                <span className="font-bold text-slate-900 break-words">{viewingAlert.emailSubject}</span>
              </div>

              <div className="p-3 bg-slate-950 text-emerald-400 font-mono text-xs rounded-lg whitespace-pre-wrap break-words leading-relaxed max-h-56 overflow-y-auto">
                {viewingAlert.emailBody}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <a
                href={`mailto:${viewingAlert.emailRecipient}?subject=${encodeURIComponent(viewingAlert.emailSubject)}&body=${encodeURIComponent(viewingAlert.emailBody)}`}
                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg border border-blue-200 flex items-center gap-1.5 min-h-[38px]"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>선생님 메일로 바로 열기</span>
              </a>

              <button
                onClick={() => setViewingAlert(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg min-h-[38px] ml-auto"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
