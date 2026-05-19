'use client';

import { useState } from 'react';

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function getSeverityStyle(severity) {
  if (severity === '응급') return { label: '🔴 응급', badge: 'bg-red-100 text-red-700', border: 'border-red-400' };
  if (severity === '주의') return { label: '🟡 주의', badge: 'bg-yellow-100 text-yellow-700', border: 'border-slate-200' };
  return { label: '🟢 경미', badge: 'bg-green-100 text-green-700', border: 'border-slate-200' };
}

function getUniqueDepts(content) {
  const deptRegex = /해당 과:\s*([^\n,—]+)/g;
  const matches = [...content.matchAll(deptRegex)];
  return [...new Set(matches.map(m => m[1].trim()))].slice(0, 3);
}

export default function MessageBubble({ role, content, image, timestamp, avatarId = 'doctor-m1', onAvatarClick }) {
  const [copied, setCopied] = useState(false);

  const severityMatch = content?.match(/^\[심각도:\s*(경미|주의|응급)\]/);
  const severity = severityMatch ? severityMatch[1] : null;
  const displayContent = content?.replace(/^\[심각도:[^\]]+\]\n?/, '') ?? '';
  const style = severity ? getSeverityStyle(severity) : null;
  const depts = role === 'assistant' ? getUniqueDepts(content ?? '') : [];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(displayContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1000);
    }
  }

  if (role === 'user') {
    return (
      <div className="flex justify-end mb-1">
        <div className="flex flex-col items-end">
          {image && (
            <img
              src={image}
              alt="첨부 이미지"
              className="max-w-[200px] rounded-xl mb-1 cursor-pointer"
              onClick={() => window.open(image)}
            />
          )}
          <div className="bg-blue-50 border border-blue-200 dark:bg-blue-950 dark:border-blue-800 rounded-2xl rounded-tr-sm px-4 py-2 max-w-xs lg:max-w-md">
            <p className="message-content text-slate-800 dark:text-slate-100 text-sm">{displayContent}</p>
          </div>
          <span className="text-xs text-slate-400 mt-1">{formatTime(timestamp)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 mb-1">
      <img
        src={`/avatars/${avatarId}.png`}
        alt="AI 의사"
        className="w-8 h-8 rounded-full object-cover flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        onClick={onAvatarClick}
      />
      <div className="flex flex-col">
        {style && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full inline-block mb-1 w-fit ${style.badge}`}>
            {style.label}
          </span>
        )}
        <div className={`bg-white dark:bg-slate-800 border ${style?.border ?? 'border-slate-200 dark:border-slate-700'} rounded-2xl rounded-tl-sm px-4 py-2 max-w-xs lg:max-w-md shadow-sm`}>
          <p className="message-content text-slate-800 dark:text-slate-100 text-sm">{displayContent}</p>
        </div>
        <div className="flex items-center gap-3 mt-1 flex-wrap">
          <span className="text-xs text-slate-400">{formatTime(timestamp)}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="text-xs text-slate-400 hover:text-blue-500 transition-colors"
          >
            {copied ? (
            <span className="text-green-500">✓ 복사됨</span>
          ) : (
            <span className="flex items-center gap-1">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
              복사
            </span>
          )}
          </button>
          {depts.map((dept) => (
            <a
              key={dept}
              href={`https://map.naver.com/p/search/${encodeURIComponent(dept + ' 병원')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-500 hover:underline flex items-center gap-1"
            >
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              {dept} 병원
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
