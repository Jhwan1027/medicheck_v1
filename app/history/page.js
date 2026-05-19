'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SettingsModal from '@/components/SettingsModal';

function parseSeverity(content) {
  const match = content?.match(/\[심각도:\s*(경미|주의|응급)\]/);
  return match ? match[1] : '경미';
}

function getSeverityBadge(severity) {
  if (severity === '응급') return { label: '🔴 응급', className: 'bg-red-100 text-red-700' };
  if (severity === '주의') return { label: '🟡 주의', className: 'bg-yellow-100 text-yellow-700' };
  return { label: '🟢 경미', className: 'bg-green-100 text-green-700' };
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

function buildGroups(rawMsgs) {
  const dateMap = {};
  for (let i = 0; i < rawMsgs.length; i++) {
    const msg = rawMsgs[i];
    if (msg.role !== 'user') continue;

    const dateKey = formatDate(msg.timestamp);
    if (!dateMap[dateKey]) dateMap[dateKey] = [];

    const nextAssistant = rawMsgs.slice(i + 1).find(m => m.role === 'assistant');
    const severity = nextAssistant ? parseSeverity(nextAssistant.content) : '경미';
    const preview = (msg.content || '').slice(0, 50);

    dateMap[dateKey].push({
      id: msg.id,
      assistantId: nextAssistant?.id || null,
      preview,
      time: formatTime(msg.timestamp),
      severity,
      userContent: msg.content || '',
      assistantContent: nextAssistant?.content || '',
    });
  }

  return Object.entries(dateMap).sort((a, b) => {
    const pa = a[0].replace(/[^0-9]/g, '');
    const pb = b[0].replace(/[^0-9]/g, '');
    return pb.localeCompare(pa);
  });
}

export default function HistoryPage() {
  const [groups, setGroups] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    try {
      const currentRaw = localStorage.getItem('ai-doctor-current');
      const historyRaw = localStorage.getItem('ai-doctor-history');
      const current = currentRaw ? JSON.parse(currentRaw) : [];
      const history = historyRaw ? JSON.parse(historyRaw) : [];
      const ids = new Set(history.map(m => m.id));
      const rawMsgs = [...history, ...current.filter(m => !ids.has(m.id))];
      setMessages(rawMsgs);
      setGroups(buildGroups(rawMsgs));
    } catch {}
  }, []);

  function handleDelete(card) {
    const idsToRemove = new Set([card.id, card.assistantId].filter(Boolean));
    const updated = messages.filter(m => !idsToRemove.has(m.id));
    try {
      const historyRaw = localStorage.getItem('ai-doctor-history');
      if (historyRaw) {
        const history = JSON.parse(historyRaw);
        localStorage.setItem('ai-doctor-history', JSON.stringify(history.filter(m => !idsToRemove.has(m.id))));
      }
      const currentRaw = localStorage.getItem('ai-doctor-current');
      if (currentRaw) {
        const current = JSON.parse(currentRaw);
        const updatedCurrent = current.filter(m => !idsToRemove.has(m.id));
        if (updatedCurrent.length > 0) {
          localStorage.setItem('ai-doctor-current', JSON.stringify(updatedCurrent));
        } else {
          localStorage.removeItem('ai-doctor-current');
        }
      }
    } catch {}
    setMessages(updated);
    setGroups(buildGroups(updated));
  }

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-900">
      <header className="bg-blue-600 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-white hover:text-blue-200 text-sm flex items-center gap-1">
            ← 메인으로
          </Link>
          <span className="text-lg font-bold">증상 기록</span>
        </div>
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
      </header>

      <div className="max-w-2xl mx-auto p-4">
        {groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-12 text-slate-400">
            <img
              src="/illustrations/empty-history.png"
              alt="기록 없음"
              className="w-48 h-48 object-contain mb-4 opacity-90"
            />
            <p className="text-sm font-medium text-slate-500">아직 증상 기록이 없습니다.</p>
            <p className="text-xs text-slate-400 mt-1">증상을 입력하면 여기에 기록이 남아요.</p>
            <Link href="/" className="mt-5 bg-blue-600 hover:bg-blue-700 text-white text-sm px-5 py-2 rounded-xl transition-colors">
              증상 입력하러 가기
            </Link>
          </div>
        ) : (
          <div className="space-y-6 mt-4">
            {groups.map(([date, cards]) => (
              <div key={date}>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2">{date}</p>
                <div className="space-y-2">
                  {cards.map((card) => {
                    const badge = getSeverityBadge(card.severity);
                    return (
                      <div
                        key={card.id}
                        onClick={() => setSelectedCard(card)}
                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 flex items-center justify-between shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                      >
                        <div className="flex-1 min-w-0 mr-3">
                          <p className="text-sm text-slate-800 dark:text-slate-100 truncate">
                            {card.preview || '(내용 없음)'}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">{card.time}</p>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(card); }}
                            className="text-slate-300 hover:text-red-400 p-1 transition-colors"
                            title="삭제"
                          >
                            🗑
                          </button>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.className}`}>
                            {badge.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 상세 보기 모달 */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[85vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{selectedCard.time}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getSeverityBadge(selectedCard.severity).className}`}>
                  {getSeverityBadge(selectedCard.severity).label}
                </span>
              </div>
              <button
                onClick={() => setSelectedCard(null)}
                className="text-slate-400 hover:text-slate-600 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {selectedCard.userContent && (
                <div className="flex justify-end">
                  <div className="max-w-[80%] bg-blue-50 border border-blue-200 rounded-2xl rounded-tr-sm px-4 py-2.5">
                    <p className="text-sm text-slate-800 whitespace-pre-wrap">{selectedCard.userContent}</p>
                  </div>
                </div>
              )}
              {selectedCard.assistantContent && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-2xl rounded-tl-sm px-4 py-2.5 shadow-sm">
                    <p className="message-content text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
                      {selectedCard.assistantContent.replace(/^\[심각도:\s*(?:경미|주의|응급)\]\n?/, '')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onClearHistory={() => { setMessages([]); setGroups([]); }}
      />
    </div>
  );
}
