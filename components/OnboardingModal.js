'use client';

import { useState } from 'react';

export default function OnboardingModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);

  if (!isOpen) return null;

  function handleOverlayClick() {
    const guideShown = localStorage.getItem('ai-doctor-onboarding-done') === 'true';
    if (guideShown) {
      onClose();
    } else {
      setStep(2);
    }
  }

  function handleStart() {
    localStorage.setItem('ai-doctor-onboarding-done', 'true');
    onClose();
  }

  if (step === 1) {
    return (
      <div
        className="fixed inset-0 z-50 cursor-pointer"
        onClick={handleOverlayClick}
      >
        {/* 배경 이미지 */}
        <img
          src="/illustrations/onboarding-bg.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* 캐릭터 이미지 */}
        <img
          src="/illustrations/onboarding-doctor.png"
          alt=""
          className="absolute bottom-0 left-1/2 -translate-x-1/2 h-3/4 object-contain object-bottom"
        />
        {/* 하단 그라데이션 */}
        <div className="absolute bottom-0 w-full h-48 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        {/* 하단 텍스트 */}
        <div className="absolute bottom-0 w-full p-8 text-center pointer-events-none">
          <p className="text-white text-3xl font-bold">MediCheck</p>
          <p className="text-white/70 text-base mt-1">AI 증상 안내 서비스</p>
          <p className="text-white/50 text-sm mt-6 animate-pulse">화면을 터치하세요 ↓</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 배경 이미지 (2단계에서도 유지) */}
      <img
        src="/illustrations/onboarding-bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* 캐릭터 이미지 (하단) */}
      <img
        src="/illustrations/onboarding-doctor.png"
        alt=""
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-3/4 object-contain object-bottom"
        style={{ maskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, black 55%, transparent 100%)' }}
      />
      {/* 어두운 오버레이 */}
      <div className="absolute inset-0 bg-black/40" />

      {/* 홀로그램 카드 */}
      <div
        className="relative z-10 w-72 mx-4 bg-blue-950/60 backdrop-blur-md border border-blue-400/50 rounded-2xl p-5 shadow-[0_0_40px_rgba(96,165,250,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center gap-2 mb-4">
          <svg viewBox="0 0 32 32" width="32" height="32">
            <path
              d="M16 28 C16 28 4 20 4 11 C4 7 7 4 11 4 C13.5 4 15.5 5.5 16 7 C16.5 5.5 18.5 4 21 4 C25 4 28 7 28 11 C28 20 16 28 16 28Z"
              fill="white"
            />
            <path
              d="M10 15 L14 19 L22 11"
              stroke="#3B82F6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          <div>
            <p className="text-white font-bold text-lg leading-tight">MediCheck</p>
            <p className="text-blue-300 text-xs">AI 증상 안내 서비스</p>
          </div>
        </div>

        {/* 기능 목록 */}
        <ul className="space-y-2.5 mb-4">
          {[
            '증상 텍스트 또는 사진으로 분석',
            '가능성 높은 병명과 진료과 안내',
            '신체 부위 직접 선택 가능',
            '심각도 자동 판별 (경미·주의·응급)',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-blue-100">
              <span className="text-blue-400 mt-0.5 flex-shrink-0">✓</span>
              {item}
            </li>
          ))}
        </ul>

        {/* 면책 고지 */}
        <div className="bg-white/10 rounded-xl p-3 mb-4">
          <p className="text-xs text-blue-200 leading-relaxed">
            ⚕️ 이 서비스는 참고용입니다. 정확한 진단은 반드시 의사에게 받으세요.
          </p>
        </div>

        {/* 시작하기 버튼 */}
        <button
          onClick={handleStart}
          className="w-full bg-blue-500 hover:bg-blue-400 text-white font-medium rounded-xl py-2.5 transition-colors"
        >
          시작하기
        </button>
      </div>
    </div>
  );
}
