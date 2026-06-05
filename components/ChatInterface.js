'use client';

import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import MessageBubble from './MessageBubble';
import ImageUpload from './ImageUpload';
import TypingIndicator from './TypingIndicator';
import QuickSymptoms from './QuickSymptoms';
import BodySelector from './BodySelector';
import AvatarPicker from './AvatarPicker';

const INIT_MESSAGE = {
  id: 'init',
  role: 'assistant',
  content: '안녕하세요! 저는 MediCheck AI입니다. 😊\n어디가 불편하신가요? 증상을 말씀해주시면 가능성 있는 병명을 안내해드릴게요.\n텍스트로 설명하시거나 사진을 첨부하셔도 됩니다.',
  timestamp: Date.now(),
};

const ERROR_MESSAGES = {
  API_KEY_INVALID: '서비스에 일시적인 문제가 발생했습니다.',
  QUOTA_EXCEEDED: '서비스 이용이 일시적으로 제한되었습니다.',
  RATE_LIMITED: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
  SERVER_ERROR: 'AI 서버에 일시적인 오류가 발생했습니다. 다시 시도해주세요.',
  NETWORK_ERROR: '인터넷 연결을 확인해주세요.',
  TIMEOUT: '응답 시간이 너무 걸립니다. 잠시 후 다시 시도해주세요. 이미지가 있다면 이미지 없이도 시도해볼 수 있어요.',
  DEFAULT: '일시적인 오류가 발생했습니다. 다시 시도해주세요.',
};

const DEV_ERROR_MESSAGES = {
  API_KEY_INVALID: 'API 키가 올바르지 않습니다. 설정을 확인해주세요.',
  QUOTA_EXCEEDED: '이용 한도를 초과했습니다. OpenAI 계정의 크레딧을 확인해주세요.',
};

function safeLocalStorageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function safeLocalStorageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      try { localStorage.setItem(key, JSON.stringify(value.slice(10))); } catch {}
    }
  }
}

const ChatInterface = forwardRef(function ChatInterface({ onLoadingChange }, ref) {
  const [messages, setMessages] = useState(() => {
    const raw = safeLocalStorageGet('ai-doctor-current');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return [INIT_MESSAGE];
  });

  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);
  const [speechSupported] = useState(() =>
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  );
  const [isBodySelectorOpen, setIsBodySelectorOpen] = useState(false);
  const [bodyTooltipVisible, setBodyTooltipVisible] = useState(false);
  const bodyTooltipTimer = useRef(null);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(() => {
    return safeLocalStorageGet('ai-doctor-avatar') || 'doctor-m1';
  });

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useImperativeHandle(ref, () => ({
    clearHistory() {
      try {
        localStorage.removeItem('ai-doctor-current');
        localStorage.removeItem('ai-doctor-history');
      } catch {}
      setMessages([{ ...INIT_MESSAGE, timestamp: Date.now() }]);
    },
    startNewChat() {
      const currentMsgs = messages
        .filter(m => m.id !== 'init')
        .map(m => ({ ...m, image: null }));
      if (currentMsgs.length > 0) {
        const existing = JSON.parse(safeLocalStorageGet('ai-doctor-history') || '[]');
        const existingIds = new Set(existing.map(m => m.id));
        const toArchive = currentMsgs.filter(m => !existingIds.has(m.id));
        safeLocalStorageSet('ai-doctor-history', [...existing, ...toArchive].slice(-200));
      }
      try { localStorage.removeItem('ai-doctor-current'); } catch {}
      setMessages([{ ...INIT_MESSAGE, timestamp: Date.now() }]);
    },
  }));

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading]);

  useEffect(() => {
    function onAvatarChange(e) { setSelectedAvatar(e.detail); }
    window.addEventListener('avatarChange', onAvatarChange);
    return () => window.removeEventListener('avatarChange', onAvatarChange);
  }, []);

  useEffect(() => {
    if (messages.length === 0) return;
    const msgs = messages.filter(m => m.id !== 'init');
    const pairs = [];
    for (let i = 0; i < msgs.length; i++) {
      if (msgs[i].role === 'user') {
        const next = msgs[i + 1]?.role === 'assistant' ? msgs[i + 1] : null;
        pairs.push(next ? [msgs[i], next] : [msgs[i]]);
      }
    }
    const kept = pairs.slice(-20).flat();
    const initMsg = messages.find(m => m.id === 'init');
    const toSave = [
      ...(initMsg ? [{ ...initMsg, image: null }] : []),
      ...kept.map(m => ({ ...m, image: null })),
    ];
    safeLocalStorageSet('ai-doctor-current', toSave);
  }, [messages]);

  function handleMicClick() {
    if (isRecording) {
      recognitionRef.current?.abort();
      setIsRecording(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.lang = 'ko-KR';
    r.continuous = false;
    r.interimResults = false;
    r.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInputText(prev => prev ? prev + ' ' + text : text);
    };
    r.onend = () => setIsRecording(false);
    r.onerror = () => setIsRecording(false);
    recognitionRef.current = r;
    r.start();
    setIsRecording(true);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function handleSend() {
    if (isLoading) return;
    if (isRecording) {
      recognitionRef.current?.abort();
      setIsRecording(false);
    }
    if (!inputText.trim() && !selectedImage) return;
    if (inputText.length > 2000) return;

    if (selectedImage?.base64) {
      const sizeBytes = selectedImage.base64.length * 0.75;
      if (sizeBytes > 5.3 * 1024 * 1024) {
        alert('이미지 크기는 4MB 이하여야 합니다.');
        return;
      }
    }

    const userMsg = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: inputText.trim(),
      image: selectedImage?.preview || null,
      timestamp: Date.now(),
    };

    const imageToSend = selectedImage?.base64 || null;
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setSelectedImage(null);
    setIsLoading(true);

    const placeholderId = 'streaming-' + Date.now();
    const placeholder = { id: placeholderId, role: 'assistant', content: '', timestamp: Date.now() };
    setMessages(prev => [...prev, placeholder]);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const apiMessages = [...messages, userMsg]
        .filter(m => m.id !== 'init')
        .map(m => ({ role: m.role, content: m.content }));

      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          image: imageToSend,
          gender: safeLocalStorageGet('ai-doctor-gender') || '',
          birthYear: safeLocalStorageGet('ai-doctor-birth-year') || '',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorCode = 'DEFAULT';
        try {
          const data = await response.json();
          errorCode = data.error || 'DEFAULT';
        } catch {}
        if (DEV_ERROR_MESSAGES[errorCode]) console.error(DEV_ERROR_MESSAGES[errorCode]);
        const userMsg = ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.DEFAULT;
        setMessages(prev => prev.map(m =>
          m.id === placeholderId ? { ...m, content: `⚠️ ${userMsg}` } : m
        ));
        setIsLoading(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const snap = accumulated;
        setMessages(prev => prev.map(m =>
          m.id === placeholderId ? { ...m, content: snap } : m
        ));
      }

      if (!accumulated) {
        setMessages(prev => prev.map(m =>
          m.id === placeholderId ? { ...m, content: '⚠️ 응답을 받지 못했습니다.' } : m
        ));
      }
    } catch (error) {
      clearTimeout(timeoutId);
      const msg = error.name === 'AbortError'
        ? ERROR_MESSAGES.TIMEOUT
        : ERROR_MESSAGES.NETWORK_ERROR;
      setMessages(prev => prev.map(m =>
        m.id === placeholderId ? { ...m, content: `⚠️ ${msg}` } : m
      ));
    } finally {
      setIsLoading(false);
    }
  }

  const isLastLoading = isLoading && messages[messages.length - 1]?.role === 'assistant' && messages[messages.length - 1]?.content === '';
  const canSend = !isLoading && (!!inputText.trim() || !!selectedImage) && inputText.length <= 2000;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 1 && messages[0].id === 'init' && (
          <img
            src="/illustrations/welcome-banner.png"
            alt="MediCheck"
            className="w-full rounded-2xl object-cover max-h-36 mb-1"
          />
        )}
        {messages.map((msg) => {
          if (isLoading && msg.id === messages[messages.length - 1]?.id && msg.role === 'assistant' && msg.content === '') {
            return null;
          }
          return (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              image={msg.image}
              timestamp={msg.timestamp}
              avatarId={selectedAvatar}
              onAvatarClick={() => setIsAvatarPickerOpen(true)}
            />
          );
        })}
        {isLastLoading && <TypingIndicator avatarId={selectedAvatar} />}
        <div ref={messagesEndRef} />
      </div>

      <QuickSymptoms onSelect={(s) => setInputText(prev => prev ? prev + ', ' + s : s)} />

      <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 flex-shrink-0">
        {selectedImage && (
          <div className="flex items-center gap-2 mb-2">
            <div className="relative">
              <img
                src={selectedImage.preview}
                alt="미리보기"
                className="w-16 h-16 rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute -top-1 -right-1 w-5 h-5 bg-slate-600 text-white rounded-full text-xs flex items-center justify-center hover:bg-slate-800"
              >
                ×
              </button>
            </div>
            <p className="text-xs text-amber-600">⚠️ 얼굴이나 개인 식별 정보가 포함된 사진은 업로드하지 마세요.</p>
          </div>
        )}
        <div className="flex items-start gap-2">
          <div className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsBodySelectorOpen(true)}
              className="px-2 pb-2 pt-1 rounded-lg hover:bg-blue-50 transition-colors opacity-80 hover:opacity-100"
              onMouseEnter={() => setBodyTooltipVisible(true)}
              onMouseLeave={() => setBodyTooltipVisible(false)}
              onTouchStart={() => {
                bodyTooltipTimer.current = setTimeout(() => setBodyTooltipVisible(true), 500);
              }}
              onTouchEnd={() => {
                clearTimeout(bodyTooltipTimer.current);
                setTimeout(() => setBodyTooltipVisible(false), 800);
              }}
            >
              <img src="/icons/body-icon.png" width="32" height="32" alt="신체 부위 선택" className="[mix-blend-mode:multiply] dark:[mix-blend-mode:normal] dark:[filter:invert(1)_grayscale(1)_brightness(10)]" style={{ objectFit: 'contain' }} />
            </button>
            {bodyTooltipVisible && (
              <div className="absolute bottom-full left-0 mb-1 px-2 py-1 bg-slate-800 text-white text-xs rounded-md whitespace-nowrap pointer-events-none">
                신체 부위 선택
              </div>
            )}
          </div>
          <ImageUpload onImageSelect={setSelectedImage} />
          {speechSupported && (
            <button
              type="button"
              onClick={handleMicClick}
              className={`p-2 rounded-lg transition-colors self-center ${
                isRecording
                  ? 'text-red-500 bg-red-50 animate-pulse'
                  : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
              }`}
              title={isRecording ? '녹음 중지' : '음성 입력'}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="2" width="6" height="11" rx="3"/>
                <path d="M19 10a7 7 0 0 1-14 0"/>
                <line x1="12" y1="19" x2="12" y2="22"/>
                <line x1="8" y1="22" x2="16" y2="22"/>
              </svg>
            </button>
          )}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={2100}
              placeholder="증상을 입력하세요... (여러 병원을 다녀도 원인을 모른다면 함께 알려주세요)"
              className="w-full resize-none border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-400 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
              style={{ minHeight: '40px', maxHeight: '120px', overflowY: 'auto' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
            />
            {inputText.length >= 1800 && (
              <span className={`absolute right-3 bottom-2 text-xs ${inputText.length > 2000 ? 'text-red-500' : 'text-slate-400'}`}>
                {inputText.length} / 2000
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-3 py-2 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2" fill="currentColor" stroke="none"/>
            </svg>
          </button>
        </div>
      </div>

      <BodySelector
        isOpen={isBodySelectorOpen}
        onClose={() => setIsBodySelectorOpen(false)}
        onSelect={(combinedText) => {
          setInputText(prev => prev ? prev + ', ' + combinedText : combinedText);
          setIsBodySelectorOpen(false);
        }}
      />

      <AvatarPicker
        isOpen={isAvatarPickerOpen}
        onClose={() => setIsAvatarPickerOpen(false)}
        currentAvatar={selectedAvatar}
        onSelect={(id) => {
          setSelectedAvatar(id);
          try { localStorage.setItem('ai-doctor-avatar', id); } catch {}
          setIsAvatarPickerOpen(false);
        }}
      />
    </div>
  );
});

export default ChatInterface;
