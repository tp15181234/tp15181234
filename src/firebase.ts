import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocsFromServer,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { isAuthorized1Class5, TEACHER_EMAIL } from './data/classRoster';

const app = initializeApp(firebaseConfig);

// CRITICAL: Pass firebaseConfig.firestoreDatabaseId so the app connects to the provisioned database
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate Connection to Firestore on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// --- Helper utilities strictly matching firebase-blueprint.json & firestore.rules ---

function makeSafeId(prefix: string): string {
  const raw = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80);
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = String(val ?? fallback).trim();
  return s.slice(0, maxLen);
}

export interface SubmissionRecord {
  id: string;
  grade: string;
  classNum: string;
  studentName: string;
  studentNumber: string;
  isUnauthorizedClass: boolean;
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeSpentSeconds: number;
  userAnswers: Record<string, number>;
  topicScores?: Record<string, { correct: number; total: number }>;
  submittedAt: string;
  targetTeacherEmail: string;
}

export interface AlertRecord {
  id: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  eventType: 'GATEKEEPER_ENTRY' | 'SUBMISSION';
  score?: number | null;
  emailRecipient: string;
  emailSubject: string;
  emailBody: string;
  emailStatus: 'RECORDED';
  timestamp: string;
}

export async function saveGatekeeperAccessToFirestore(payload: {
  id?: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  eventType: 'GATEKEEPER_ENTRY' | 'SUBMISSION';
  score?: number | null;
}): Promise<AlertRecord | null> {
  const trimmedGrade = clampStr(payload.grade, 10, '1') || '1';
  const trimmedClass = clampStr(payload.classNum, 10, '');
  const trimmedNum = clampStr(payload.studentNumber, 10, '');
  const trimmedName = clampStr(payload.studentName, 40, '');

  const isOurClass = isAuthorized1Class5(trimmedGrade, trimmedClass, trimmedName);

  // For SUBMISSION events, 1학년 5반 students are already stored in `submissions`; only record external alerts on SUBMISSION
  if (isOurClass && payload.eventType === 'SUBMISSION') {
    return null;
  }

  const sanitizedCustomId = payload.id
    ? payload.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80)
    : '';
  const id = sanitizedCustomId.length >= 4 ? sanitizedCustomId : makeSafeId('alert');
  const nowIso = new Date().toISOString();
  const numericScore =
    payload.score !== undefined && payload.score !== null
      ? Math.min(100, Math.max(0, Math.round(Number(payload.score) || 0)))
      : null;

  const subject = clampStr(
    isOurClass
      ? `[✅ 우리반 접속] ${trimmedGrade}학년 ${trimmedClass}반 ${trimmedName} 학생 입장`
      : payload.eventType === 'SUBMISSION'
      ? `[📝 타반 답안 제출] ${trimmedGrade}학년 ${trimmedClass}반 ${trimmedName} 학생 제출 (${numericScore ?? 0}점)`
      : `[🚨 타반 보안 잠금 통과] ${trimmedGrade}학년 ${trimmedClass}반 ${trimmedName} 학생 진입`,
    160
  );
  const body = clampStr(
    isOurClass
      ? `우리반(1학년 5반) ${trimmedGrade}학년 ${trimmedClass}반 ${trimmedNum ? trimmedNum + '번 ' : ''}${trimmedName} 학생이 보안 잠금을 통과해 앱에 입장했습니다.`
      : `1학년 5반 미등록 학생(${trimmedGrade}학년 ${trimmedClass}반 ${trimmedNum ? trimmedNum + '번 ' : ''}${trimmedName}) 감지`,
    500
  );

  const docData = {
    id,
    grade: trimmedGrade,
    classNum: trimmedClass,
    studentNumber: trimmedNum,
    studentName: trimmedName,
    eventType: payload.eventType,
    score: numericScore,
    emailRecipient: TEACHER_EMAIL,
    emailSubject: subject,
    emailBody: body,
    emailStatus: 'RECORDED' as const,
    timestamp: nowIso,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'unauthorized_alerts', id), docData);
    return {
      id,
      grade: trimmedGrade,
      classNum: trimmedClass,
      studentNumber: trimmedNum,
      studentName: trimmedName,
      eventType: payload.eventType,
      score: numericScore,
      emailRecipient: TEACHER_EMAIL,
      emailSubject: subject,
      emailBody: body,
      emailStatus: 'RECORDED',
      timestamp: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `unauthorized_alerts/${id}`);
  }
}

export const saveUnauthorizedAlertToFirestore = saveGatekeeperAccessToFirestore;

export async function saveSubmissionToFirestore(payload: {
  grade: string;
  classNum: string;
  studentName: string;
  studentNumber: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeSpentSeconds: number;
  userAnswers: Record<string, number>;
  topicScores?: Record<string, { correct: number; total: number }>;
}): Promise<SubmissionRecord> {
  const trimmedGrade = clampStr(payload.grade, 10, '1') || '1';
  const trimmedClass = clampStr(payload.classNum, 10, '5') || '5';
  const trimmedName = clampStr(payload.studentName, 40);
  const trimmedNum = clampStr(payload.studentNumber, 10);

  if (!trimmedName || !trimmedNum) {
    throw new Error('학생 이름과 번호를 입력해 주세요.');
  }

  const isAuthorized = isAuthorized1Class5(trimmedGrade, trimmedClass, trimmedName);
  const isUnauthorized = !isAuthorized;
  const boundedScore = Math.min(100, Math.max(0, Math.round(Number(payload.score) || 0)));
  const boundedTotal = Math.min(200, Math.max(0, Math.round(Number(payload.totalQuestions) || 0)));
  const boundedCorrect = Math.min(200, Math.max(0, Math.round(Number(payload.correctCount) || 0)));
  const boundedTime = Math.min(86400, Math.max(0, Math.round(Number(payload.timeSpentSeconds) || 0)));

  // If unauthorized (not 1-5 roster), silently record an unauthorized submission alert too
  if (isUnauthorized) {
    saveUnauthorizedAlertToFirestore({
      grade: trimmedGrade,
      classNum: trimmedClass,
      studentNumber: trimmedNum,
      studentName: trimmedName,
      eventType: 'SUBMISSION',
      score: boundedScore,
    }).catch((err) => {
      console.warn('Background unauthorized alert save error:', err);
    });
  }

  const id = makeSafeId('sub');
  const nowIso = new Date().toISOString();

  const docData: Record<string, any> = {
    id,
    grade: trimmedGrade,
    classNum: trimmedClass,
    studentName: trimmedName,
    studentNumber: trimmedNum,
    isUnauthorizedClass: isUnauthorized,
    score: boundedScore,
    totalQuestions: boundedTotal,
    correctCount: boundedCorrect,
    timeSpentSeconds: boundedTime,
    userAnswers: payload.userAnswers || {},
    submittedAt: nowIso,
    createdAt: serverTimestamp(),
    targetTeacherEmail: TEACHER_EMAIL,
  };

  if (payload.topicScores && Object.keys(payload.topicScores).length > 0) {
    docData.topicScores = payload.topicScores;
  }

  try {
    await setDoc(doc(db, 'submissions', id), docData);
    return {
      id,
      grade: trimmedGrade,
      classNum: trimmedClass,
      studentName: trimmedName,
      studentNumber: trimmedNum,
      isUnauthorizedClass: isUnauthorized,
      score: boundedScore,
      totalQuestions: boundedTotal,
      correctCount: boundedCorrect,
      timeSpentSeconds: boundedTime,
      userAnswers: payload.userAnswers || {},
      topicScores: payload.topicScores || {},
      submittedAt: nowIso,
      targetTeacherEmail: TEACHER_EMAIL,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `submissions/${id}`);
  }
}

export function subscribeSubmissions(
  onData: (items: SubmissionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'submissions'),
    where('targetTeacherEmail', '==', TEACHER_EMAIL)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as SubmissionRecord);
      list.sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'submissions');
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

export function subscribeAlerts(
  onData: (items: AlertRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'unauthorized_alerts'),
    where('emailRecipient', '==', TEACHER_EMAIL)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as AlertRecord);
      list.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'unauthorized_alerts');
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

export async function fetchSubmissionsFromServer(): Promise<SubmissionRecord[]> {
  try {
    const q = query(
      collection(db, 'submissions'),
      where('targetTeacherEmail', '==', TEACHER_EMAIL)
    );
    const snapshot = await getDocsFromServer(q);
    const list = snapshot.docs.map((d) => d.data() as SubmissionRecord);
    list.sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'submissions');
  }
}

export async function fetchAlertsFromServer(): Promise<AlertRecord[]> {
  try {
    const q = query(
      collection(db, 'unauthorized_alerts'),
      where('emailRecipient', '==', TEACHER_EMAIL)
    );
    const snapshot = await getDocsFromServer(q);
    const list = snapshot.docs.map((d) => d.data() as AlertRecord);
    list.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'unauthorized_alerts');
  }
}

export async function deleteSubmissionInFirestore(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'submissions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `submissions/${id}`);
  }
}

export async function deleteAlertInFirestore(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'unauthorized_alerts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `unauthorized_alerts/${id}`);
  }
}

export async function clearAllSubmissionsInFirestore(submissionIds: string[]): Promise<void> {
  try {
    const chunkSize = 400;
    for (let i = 0; i < submissionIds.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = submissionIds.slice(i, i + chunkSize);
      for (const id of chunk) {
        batch.delete(doc(db, 'submissions', id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'submissions');
  }
}

export async function clearAllAlertsInFirestore(alertIds: string[]): Promise<void> {
  try {
    const chunkSize = 400;
    for (let i = 0; i < alertIds.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = alertIds.slice(i, i + chunkSize);
      for (const id of chunk) {
        batch.delete(doc(db, 'unauthorized_alerts', id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'unauthorized_alerts');
  }
}

// --- Real-time Active Session Monitoring & Teacher Forced Lockout ---

export type SessionStatus = 'active' | 'left' | 'kicked';

export interface ActiveSessionRecord {
  id: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  isOurClass: boolean;
  status: SessionStatus;
  currentTab: string;
  deviceLabel: string;
  joinedAt: string;
  lastActiveAt: string;
  teacherEmail: string;
}

export function makeSessionId(): string {
  let randomHex = '';
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const bytes = new Uint8Array(8);
      crypto.getRandomValues(bytes);
      randomHex = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }
  if (!randomHex) {
    randomHex =
      Math.random().toString(36).slice(2, 10) +
      Math.random().toString(36).slice(2, 10);
  }
  return `sess-${Date.now()}-${randomHex}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80);
}

export function detectDeviceLabel(): string {
  if (typeof navigator === 'undefined') return '웹 브라우저';
  const ua = navigator.userAgent || '';
  let os = 'PC';
  if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/iPad/i.test(ua)) os = 'iPad';
  else if (/Android/i.test(ua)) os = /Mobile/i.test(ua) ? 'Android 폰' : 'Android 태블릿';
  else if (/Mac OS X/i.test(ua)) os = 'Mac';
  else if (/Windows/i.test(ua)) os = 'Windows PC';

  let browser = '브라우저';
  if (/Whale/i.test(ua)) browser = 'Whale';
  else if (/Edg/i.test(ua)) browser = 'Edge';
  else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua)) browser = 'Safari';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';

  return clampStr(`${os} (${browser})`, 80, '웹 브라우저') || '웹 브라우저';
}

export async function createActiveSessionInFirestore(payload: {
  sessionId: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  currentTab?: string;
}): Promise<ActiveSessionRecord> {
  const trimmedGrade = clampStr(payload.grade, 10, '1') || '1';
  const trimmedClass = clampStr(payload.classNum, 10, '5') || '5';
  const trimmedNum = clampStr(payload.studentNumber, 10, '0') || '0';
  const trimmedName = clampStr(payload.studentName, 40, '학생') || '학생';
  const trimmedTab = clampStr(payload.currentTab, 40, 'exam') || 'exam';
  const deviceLabel = detectDeviceLabel();
  const isOurClass = isAuthorized1Class5(trimmedGrade, trimmedClass, trimmedName);
  const nowIso = new Date().toISOString();

  const docData = {
    id: payload.sessionId,
    grade: trimmedGrade,
    classNum: trimmedClass,
    studentNumber: trimmedNum,
    studentName: trimmedName,
    isOurClass,
    status: 'active' as const,
    currentTab: trimmedTab,
    deviceLabel,
    joinedAt: nowIso,
    lastActiveAt: nowIso,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    teacherEmail: TEACHER_EMAIL,
  };

  try {
    await setDoc(doc(db, 'active_sessions', payload.sessionId), docData);
    return {
      id: payload.sessionId,
      grade: trimmedGrade,
      classNum: trimmedClass,
      studentNumber: trimmedNum,
      studentName: trimmedName,
      isOurClass,
      status: 'active',
      currentTab: trimmedTab,
      deviceLabel,
      joinedAt: nowIso,
      lastActiveAt: nowIso,
      teacherEmail: TEACHER_EMAIL,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `active_sessions/${payload.sessionId}`);
  }
}

export async function updateActiveSessionHeartbeatInFirestore(
  sessionId: string,
  currentTab: string
): Promise<void> {
  if (!sessionId) return;
  try {
    await updateDoc(doc(db, 'active_sessions', sessionId), {
      status: 'active',
      currentTab: clampStr(currentTab, 40, 'exam') || 'exam',
      lastActiveAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `active_sessions/${sessionId}`);
  }
}

export async function markSessionLeftInFirestore(
  sessionId: string,
  currentTab?: string
): Promise<void> {
  if (!sessionId) return;
  try {
    const payload: Record<string, unknown> = {
      status: 'left',
      lastActiveAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    };
    if (currentTab) {
      payload.currentTab = clampStr(currentTab, 40, 'exam') || 'exam';
    }
    await updateDoc(doc(db, 'active_sessions', sessionId), payload);
  } catch {
    // Best-effort when closing/locking; silently ignore if already kicked or removed
  }
}

export function subscribeSingleSession(
  sessionId: string,
  onSession: (session: ActiveSessionRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'active_sessions', sessionId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onSession(null);
        return;
      }
      onSession(snapshot.data() as ActiveSessionRecord);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `active_sessions/${sessionId}`);
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

export function subscribeActiveSessions(
  onData: (items: ActiveSessionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'active_sessions'),
    where('teacherEmail', '==', TEACHER_EMAIL)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as ActiveSessionRecord);
      list.sort((a, b) => String(b.lastActiveAt || '').localeCompare(String(a.lastActiveAt || '')));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'active_sessions');
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

export async function fetchActiveSessionsFromServer(): Promise<ActiveSessionRecord[]> {
  try {
    const q = query(
      collection(db, 'active_sessions'),
      where('teacherEmail', '==', TEACHER_EMAIL)
    );
    const snapshot = await getDocsFromServer(q);
    const list = snapshot.docs.map((d) => d.data() as ActiveSessionRecord);
    list.sort((a, b) => String(b.lastActiveAt || '').localeCompare(String(a.lastActiveAt || '')));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'active_sessions');
  }
}

export async function kickStudentSessionInFirestore(sessionId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'active_sessions', sessionId), {
      status: 'kicked',
      lastActiveAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `active_sessions/${sessionId}`);
  }
}

export async function deleteActiveSessionInFirestore(sessionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'active_sessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `active_sessions/${sessionId}`);
  }
}

export async function clearEndedSessionsInFirestore(sessionIds: string[]): Promise<void> {
  try {
    const chunkSize = 400;
    for (let i = 0; i < sessionIds.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = sessionIds.slice(i, i + chunkSize);
      for (const id of chunk) {
        batch.delete(doc(db, 'active_sessions', id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'active_sessions');
  }
}

// --- Cheat Sheet PDF Download & Print Preview Teacher Approval Flow ---

export type CheatSheetApprovalStatus = 'none' | 'pending' | 'approved' | 'rejected';
export type CheatSheetRequestType = 'download' | 'preview';

export interface CheatSheetRequestRecord {
  id: string;
  sessionId: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  isOurClass: boolean;
  downloadStatus: CheatSheetApprovalStatus;
  previewStatus: CheatSheetApprovalStatus;
  requestedAt: string;
  decidedAt?: string;
  teacherEmail: string;
}

export function makeCheatSheetRequestId(sessionId: string): string {
  return `req-${sessionId}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 85);
}

export async function requestCheatSheetPermissionInFirestore(payload: {
  sessionId: string;
  grade: string;
  classNum: string;
  studentNumber: string;
  studentName: string;
  requestType: CheatSheetRequestType;
}): Promise<CheatSheetRequestRecord> {
  const sessionId = clampStr(payload.sessionId, 80);
  if (!sessionId) {
    throw new Error('유효한 접속 세션 정보가 없습니다.');
  }
  const id = makeCheatSheetRequestId(sessionId);
  const reqRef = doc(db, 'cheatsheet_requests', id);
  const nowIso = new Date().toISOString();

  const trimmedGrade = clampStr(payload.grade, 10, '1') || '1';
  const trimmedClass = clampStr(payload.classNum, 10, '5') || '5';
  const trimmedNum = clampStr(payload.studentNumber, 10, '0') || '0';
  const trimmedName = clampStr(payload.studentName, 40, '학생') || '학생';
  const isOurClass = isAuthorized1Class5(trimmedGrade, trimmedClass, trimmedName);

  try {
    let existingSnap = null;
    try {
      existingSnap = await getDocFromServer(reqRef);
    } catch {
      existingSnap = null;
    }

    if (existingSnap && existingSnap.exists()) {
      const prev = existingSnap.data() as CheatSheetRequestRecord;
      const nextDownloadStatus: CheatSheetApprovalStatus =
        payload.requestType === 'download'
          ? prev.downloadStatus === 'approved'
            ? 'approved'
            : 'pending'
          : prev.downloadStatus || 'none';
      const nextPreviewStatus: CheatSheetApprovalStatus =
        payload.requestType === 'preview'
          ? prev.previewStatus === 'approved'
            ? 'approved'
            : 'pending'
          : prev.previewStatus || 'none';

      await updateDoc(reqRef, {
        downloadStatus: nextDownloadStatus,
        previewStatus: nextPreviewStatus,
        requestedAt: nowIso,
        updatedAt: serverTimestamp(),
      });

      return {
        ...prev,
        downloadStatus: nextDownloadStatus,
        previewStatus: nextPreviewStatus,
        requestedAt: nowIso,
      };
    } else {
      const downloadStatus: CheatSheetApprovalStatus =
        payload.requestType === 'download' ? 'pending' : 'none';
      const previewStatus: CheatSheetApprovalStatus =
        payload.requestType === 'preview' ? 'pending' : 'none';

      const docData = {
        id,
        sessionId,
        grade: trimmedGrade,
        classNum: trimmedClass,
        studentNumber: trimmedNum,
        studentName: trimmedName,
        isOurClass,
        downloadStatus,
        previewStatus,
        requestedAt: nowIso,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        teacherEmail: TEACHER_EMAIL,
      };

      await setDoc(reqRef, docData);
      return {
        id,
        sessionId,
        grade: trimmedGrade,
        classNum: trimmedClass,
        studentNumber: trimmedNum,
        studentName: trimmedName,
        isOurClass,
        downloadStatus,
        previewStatus,
        requestedAt: nowIso,
        teacherEmail: TEACHER_EMAIL,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cheatsheet_requests/${id}`);
  }
}

export function subscribeSingleCheatSheetRequest(
  sessionId: string,
  onData: (req: CheatSheetRequestRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const id = makeCheatSheetRequestId(sessionId);
  return onSnapshot(
    doc(db, 'cheatsheet_requests', id),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData(snapshot.data() as CheatSheetRequestRecord);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `cheatsheet_requests/${id}`);
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

export function subscribeCheatSheetRequests(
  onData: (items: CheatSheetRequestRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'cheatsheet_requests'),
    where('teacherEmail', '==', TEACHER_EMAIL)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as CheatSheetRequestRecord);
      list.sort((a, b) => String(b.requestedAt || '').localeCompare(String(a.requestedAt || '')));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'cheatsheet_requests');
      } catch (e: any) {
        if (onError) onError(e);
      }
    }
  );
}

export async function fetchCheatSheetRequestsFromServer(): Promise<CheatSheetRequestRecord[]> {
  try {
    const q = query(
      collection(db, 'cheatsheet_requests'),
      where('teacherEmail', '==', TEACHER_EMAIL)
    );
    const snapshot = await getDocsFromServer(q);
    const list = snapshot.docs.map((d) => d.data() as CheatSheetRequestRecord);
    list.sort((a, b) => String(b.requestedAt || '').localeCompare(String(a.requestedAt || '')));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'cheatsheet_requests');
  }
}

export async function decideCheatSheetRequestInFirestore(
  requestId: string,
  updates: {
    downloadStatus?: CheatSheetApprovalStatus;
    previewStatus?: CheatSheetApprovalStatus;
  }
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      decidedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    };
    if (updates.downloadStatus) payload.downloadStatus = updates.downloadStatus;
    if (updates.previewStatus) payload.previewStatus = updates.previewStatus;
    await updateDoc(doc(db, 'cheatsheet_requests', requestId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cheatsheet_requests/${requestId}`);
  }
}

export async function deleteCheatSheetRequestInFirestore(requestId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cheatsheet_requests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cheatsheet_requests/${requestId}`);
  }
}

export async function clearAllCheatSheetRequestsInFirestore(requestIds: string[]): Promise<void> {
  try {
    const chunkSize = 400;
    for (let i = 0; i < requestIds.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = requestIds.slice(i, i + chunkSize);
      for (const id of chunk) {
        batch.delete(doc(db, 'cheatsheet_requests', id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'cheatsheet_requests');
  }
}

