'use client';

import { useState } from 'react';

export default function OnboardingModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('ai-doctor-gender') || '';
  });
  const [birthYear, setBirthYear] = useState(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('ai-doctor-birth-year') || '';
  });
  const [birthYearError, setBirthYearError] = useState('');

  if (!isOpen) return null;

  function handleOverlayClick() {
    const guideShown = localStorage.getItem('ai-doctor-onboarding-done') === 'true';
    if (guideShown) {
      onClose();
    } else {
      setStep(2);
    }
  }

  function handleBirthYear(value) {
    setBirthYear(value);
    setBirthYearError('');
    if (!value) return;
    const year = parseInt(value);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear) {
      setBirthYearError(`1900~${currentYear} 사이로 입력해주세요.`);
    }
  }

  function handleStart() {
    if (gender) localStorage.setItem('ai-doctor-gender', gender);
    const year = parseInt(birthYear);
    const currentYear = new Date().getFullYear();
    if (birthYear && !isNaN(year) && year >= 1900 && year <= currentYear) {
      localStorage.setItem('ai-doctor-birth-year', birthYear);
    }
    localStorage.setItem('ai-doctor-onboarding-done', 'true');
    onClose();
  }

  const bgAndDoctor = (
    <>
      <img src="/illustrations/onboarding-bg.png" alt="" className="absolute inset-0 w-full h-full object-cover" />
      <img
        src="/illustrations/onboarding-doctor.png"
        alt=""
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-3/4 object-contain object-bottom"
        style={{ maskImage: 'radial-gradient(ellipse 85% 85% at 50% 50%, black 55%, transparent 100%)' }}
      />
      <div className="absolute inset-0 bg-black/40" />
    </>
  );

  if (step === 1) {
    return (
      <div className="fixed inset-0 z-50 cursor-pointer" onClick={handleOverlayClick}>
        <img src="/illustrations/onboarding-bg.png" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <img
          src="/illustrations/onboarding-doctor.png"
          alt=""
          className="absolute bottom-0 left-1/2 -translate-x-1/2 h-3/4 object-contain object-bottom"
        />
        <div className="absolute bottom-0 w-full h-48 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 w-full p-8 text-center pointer-events-none">
          <p className="text-white text-3xl font-bold">MediCheck</p>
          <p className="text-white/70 text-base mt-1">AI 증상 안내 서비스</p>
          <p className="text-white/50 text-sm mt-6 animate-pulse">화면을 터치하세요 ↓</p>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {bgAndDoctor}
        <div
          className="relative z-10 w-72 mx-4 bg-blue-950/60 backdrop-blur-md border border-blue-400/50 rounded-2xl p-5 shadow-[0_0_40px_rgba(96,165,250,0.3)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 mb-4">
            <svg viewBox="0 0 32 32" width="32" height="32">
              <path d="M16 28 C16 28 4 20 4 11 C4 7 7 4 11 4 C13.5 4 15.5 5.5 16 7 C16.5 5.5 18.5 4 21 4 C25 4 28 7 28 11 C28 20 16 28 16 28Z" fill="white" />
              <path d="M10 15 L14 19 L22 11" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <div>
              <p className="text-white font-bold text-lg leading-tight">MediCheck</p>
              <p className="text-blue-300 text-xs">AI 증상 안내 서비스</p>
            </div>
          </div>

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

          <div className="bg-white/10 rounded-xl p-3 mb-4">
            <p className="text-xs text-blue-200 leading-relaxed">
              ⚕️ 이 서비스는 참고용입니다. 정확한 진단은 반드시 의사에게 받으세요.
            </p>
          </div>

          <button
            onClick={() => setStep(3)}
            className="w-full bg-blue-500 hover:bg-blue-400 text-white font-medium rounded-xl py-2.5 transition-colors"
          >
            다음 →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {bgAndDoctor}
      <div
        className="relative z-10 w-72 mx-4 bg-blue-950/60 backdrop-blur-md border border-blue-400/50 rounded-2xl p-5 shadow-[0_0_40px_rgba(96,165,250,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-white font-bold text-base mb-4 text-center">내 프로필 설정</p>

        {/* 캐릭터 */}
        <div className="flex justify-center mb-4">
          {gender === 'male' ? (
            <img src="/illustrations/profile-male.png" alt="남성" className="w-20 h-20 rounded-full object-cover border-2 border-blue-400/60" />
          ) : gender === 'female' ? (
            <img src="/illustrations/profile-female.png" alt="여성" className="w-20 h-20 rounded-full object-cover border-2 border-blue-400/60" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-white/10 border-2 border-blue-400/40 flex items-center justify-center">
              <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4"/>
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
              </svg>
            </div>
          )}
        </div>

        {/* 성별 */}
        <div className="flex gap-2 mb-4">
          {[{ value: 'male', label: '남성' }, { value: 'female', label: '여성' }, { value: '', label: '선택 안 함' }].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setGender(opt.value)}
              className={`flex-1 text-xs py-2 rounded-lg border transition-colors ${
                gender === opt.value
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'text-blue-200 border-blue-400/40 hover:bg-white/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* 출생연도 */}
        <div className="flex items-center gap-2 mb-1">
          <input
            type="number"
            value={birthYear}
            onChange={(e) => handleBirthYear(e.target.value)}
            placeholder="출생연도 (예: 1990)"
            min="1900"
            max={new Date().getFullYear()}
            className="flex-1 text-sm bg-white/10 border border-blue-400/40 rounded-xl px-3 py-2 text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400"
          />
          <span className="text-sm text-blue-300 flex-shrink-0">년</span>
        </div>
        {birthYearError && <p className="text-xs text-red-300 mb-2">{birthYearError}</p>}

        <p className="text-xs text-blue-300/60 mb-4 mt-1">입력하지 않아도 시작할 수 있어요.</p>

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
