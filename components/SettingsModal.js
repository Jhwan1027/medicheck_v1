'use client';

import { useState } from 'react';

const AVATARS = [
  { id: 'doctor-m1', src: '/avatars/doctor-m1.png', label: '남성 1' },
  { id: 'doctor-m2', src: '/avatars/doctor-m2.png', label: '남성 2' },
  { id: 'doctor-m3', src: '/avatars/doctor-m3.png', label: '남성 3' },
  { id: 'doctor-f1', src: '/avatars/doctor-f1.png', label: '여성 1' },
  { id: 'doctor-f2', src: '/avatars/doctor-f2.png', label: '여성 2' },
  { id: 'doctor-f3', src: '/avatars/doctor-f3.png', label: '여성 3' },
];

export default function SettingsModal({ isOpen, onClose, onClearHistory, onShowBanner }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'system';
    return localStorage.getItem('ai-doctor-theme') || 'system';
  });
  const [avatarId, setAvatarId] = useState(() => {
    if (typeof window === 'undefined') return 'doctor-m1';
    return localStorage.getItem('ai-doctor-avatar') || 'doctor-m1';
  });

  if (!isOpen) return null;

  function handleTheme(t) {
    localStorage.setItem('ai-doctor-theme', t);
    setTheme(t);
    const html = document.documentElement;
    if (t === 'dark') html.classList.add('dark');
    else if (t === 'light') html.classList.remove('dark');
    else {
      if (matchMedia('(prefers-color-scheme: dark)').matches) html.classList.add('dark');
      else html.classList.remove('dark');
    }
  }

  function handleAvatar(id) {
    localStorage.setItem('ai-doctor-avatar', id);
    setAvatarId(id);
    window.dispatchEvent(new CustomEvent('avatarChange', { detail: id }));
  }

  function handleShowBanner() {
    localStorage.removeItem('ai-doctor-banner-dismissed');
    onShowBanner?.();
    onClose();
  }

  function handleClearHistory() {
    if (!confirm('모든 기록을 삭제할까요?')) return;
    onClearHistory?.();
    try {
      localStorage.removeItem('ai-doctor-current');
      localStorage.removeItem('ai-doctor-history');
    } catch {}
    onClose();
  }

  const themeOptions = [
    { value: 'light', label: '☀️ 라이트' },
    { value: 'system', label: '💻 시스템' },
    { value: 'dark',  label: '🌙 다크' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl p-5 w-80 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">설정</h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
        </div>

        {/* 아바타 선택 */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">AI 의사 아바타</p>
          <div className="grid grid-cols-3 gap-3">
            {AVATARS.map(av => (
              <button
                key={av.id}
                type="button"
                onClick={() => handleAvatar(av.id)}
                className="flex flex-col items-center gap-1"
              >
                <img
                  src={av.src}
                  alt={av.label}
                  className={`w-16 h-16 rounded-full object-cover transition-all ${
                    avatarId === av.id
                      ? 'ring-2 ring-blue-600 ring-offset-2'
                      : 'opacity-60 hover:opacity-90'
                  }`}
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">{av.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 화면 테마 */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">화면 테마</p>
          <div className="flex gap-2">
            {themeOptions.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleTheme(opt.value)}
                className={`flex-1 text-xs py-2 rounded-lg border transition-colors ${
                  theme === opt.value
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 경고 배너 */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">안내 배너</p>
          <button
            type="button"
            onClick={handleShowBanner}
            className="w-full text-sm text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left"
          >
            💡 경고 배너 다시 보기
          </button>
        </div>

        {/* 기록 삭제 */}
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">기록 관리</p>
          <button
            type="button"
            onClick={handleClearHistory}
            className="w-full text-sm text-red-500 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2 hover:bg-red-50 dark:hover:bg-red-950 transition-colors text-left"
          >
            🗑️ 모든 기록 삭제
          </button>
        </div>
      </div>
    </div>
  );
}
