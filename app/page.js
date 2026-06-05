'use client';

import { useRef, useState } from "react";
import Link from "next/link";
import ChatInterface from "@/components/ChatInterface";
import SettingsModal from "@/components/SettingsModal";
import OnboardingModal from "@/components/OnboardingModal";

export default function Home() {
  const chatRef = useRef(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('ai-doctor-banner-dismissed') !== 'true';
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [onboardingVisible, setOnboardingVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem('ai-doctor-onboarding-done') !== 'true';
  });

  function handleClear() {
    chatRef.current?.clearHistory();
  }

  return (
    <div className="h-full flex flex-col dark:bg-slate-900">
      {/* 헤더 */}
      <header className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 32 32" width="28" height="28">
            <path
              d="M16 28 C16 28 4 20 4 11 C4 7 7 4 11 4 C13.5 4 15.5 5.5 16 7 C16.5 5.5 18.5 4 21 4 C25 4 28 7 28 11 C28 20 16 28 16 28Z"
              fill="white"
            />
            <path
              d="M10 15 L14 19 L22 11"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          <span className="text-xl font-bold">MediCheck</span>
        </div>
        <div className="flex gap-2">
          <Link
            href="/history"
            className="bg-blue-500 hover:bg-blue-400 text-sm px-3 py-1 rounded transition-colors flex items-center gap-1.5"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="2"/>
              <line x1="9" y1="12" x2="15" y2="12"/>
              <line x1="9" y1="16" x2="13" y2="16"/>
            </svg>
            기록
          </Link>
          <button
            onClick={() => chatRef.current?.startNewChat()}
            disabled={chatLoading}
            className="bg-blue-500 hover:bg-blue-400 text-sm px-3 py-1 rounded transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✏️ 새 채팅
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="bg-blue-500 hover:bg-blue-400 p-1.5 rounded transition-colors"
            title="설정"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </div>
      </header>

      {/* 경고 배너 */}
      {bannerVisible && (
        <div className="bg-amber-50 border-b border-amber-200 dark:bg-amber-950 dark:border-amber-800 px-4 py-2 flex items-center justify-between flex-shrink-0">
          <span className="text-sm text-amber-800 dark:text-amber-200">
            💡 가능성 높은 병명을 안내해 드립니다. 정확한 확인은 반드시 의사에게 받으세요.
          </span>
          <button
            onClick={() => { setBannerVisible(false); localStorage.setItem('ai-doctor-banner-dismissed', 'true'); }}
            className="text-amber-500 hover:text-amber-700 ml-2 text-lg leading-none"
          >
            ×
          </button>
        </div>
      )}

      {/* OpenAI 전송 고지 */}
      <div className="bg-slate-50 border-b border-slate-200 dark:bg-slate-800 dark:border-slate-700 py-1 flex-shrink-0">
        <p className="text-xs text-slate-400 text-center">
          입력하신 증상과 이미지는 AI 분석을 위해 OpenAI 서버로 전송됩니다.
        </p>
      </div>

      {/* 채팅 */}
      <ChatInterface ref={chatRef} onLoadingChange={setChatLoading} />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onClearHistory={handleClear}
        onShowBanner={() => setBannerVisible(true)}
      />

      <OnboardingModal
        isOpen={onboardingVisible}
        onClose={() => setOnboardingVisible(false)}
      />
    </div>
  );
}
