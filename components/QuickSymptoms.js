const SYMPTOMS = ['두통', '발열', '기침', '복통', '구토', '어지러움', '피부 발진', '근육통', '목 통증', '호흡 곤란'];

export default function QuickSymptoms({ onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide px-4 py-2 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900">
      {SYMPTOMS.map((symptom) => (
        <button
          key={symptom}
          type="button"
          onClick={() => onSelect(symptom)}
          className="text-xs border border-blue-200 text-blue-600 bg-white hover:bg-blue-50 dark:bg-slate-800 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-slate-700 rounded-full px-3 py-1 whitespace-nowrap flex-shrink-0 transition-colors"
        >
          {symptom}
        </button>
      ))}
    </div>
  );
}
