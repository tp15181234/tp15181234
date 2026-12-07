import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone, X, Bell } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'light' | 'dark' | 'compact';
  alwaysShowGuideFallback?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'light',
  alwaysShowGuideFallback = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClass =
    variant === 'dark'
      ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-700 text-xs font-semibold transition-colors min-h-[38px]'
      : variant === 'compact'
      ? 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[34px]'
      : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px]';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowIOSGuide(true);
  };

  if (!isInstallable && !isIOS && !alwaysShowGuideFallback) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="아이패드·스마트폰·PC에 앱으로 설치하기"
        className={buttonClass}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isIOS ? '아이패드 앱 설치' : '앱 설치'}</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold">아이패드 / iOS 앱 설치 방법</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs leading-relaxed text-slate-700">
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                아이패드 알림 창에 학생 입장 알림을 띄우려면 <strong>Safari에서 홈 화면에 추가</strong>로 앱을 설치한 뒤, 홈 화면 아이콘으로 실행해야 합니다.
              </div>

              <ol className="space-y-2.5">
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <div>
                    아이패드 <strong>Safari</strong> 상단(또는 주소창 오른쪽)에 있는{' '}
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-300 font-semibold text-slate-900">
                      <Share className="w-3 h-3 text-blue-600" /> 공유 버튼
                    </span>
                    을 누르세요.
                  </div>
                </li>

                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <div>
                    메뉴를 아래로 내려{' '}
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white border border-slate-300 font-semibold text-slate-900">
                      <PlusSquare className="w-3 h-3 text-blue-600" /> 홈 화면에 추가
                    </span>
                    를 누른 뒤 오른쪽 위 <strong>추가</strong>를 선택하세요.
                  </div>
                </li>

                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <div>
                    홈 화면에 생성된 <strong>1-5 정보</strong> 앱 아이콘을 눌러 실행하세요.
                  </div>
                </li>

                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    4
                  </span>
                  <div>
                    선생님 Google 계정 로그인 후 <strong>선생님 확인</strong>에서{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-800">
                      <Bell className="w-3 h-3" /> 아이패드 알림 켜기
                    </span>
                    를 누르면 학생들이 들어올 때 알림 창에 바로 뜹니다!
                  </div>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
              >
                확인했습니다
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
