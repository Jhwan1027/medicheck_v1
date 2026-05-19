export default function TypingIndicator({ avatarId = 'doctor-m1' }) {
  return (
    <div className="flex items-start gap-2 mb-1">
      <img
        src={`/avatars/${avatarId}.png`}
        alt="AI 의사"
        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
      />
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center">
          <span
            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
            style={{ animationDelay: '300ms' }}
          />
        </div>
      </div>
    </div>
  );
}
