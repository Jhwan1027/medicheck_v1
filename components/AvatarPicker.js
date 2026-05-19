'use client';

const AVATARS = [
  { id: 'doctor-m1', src: '/avatars/doctor-m1.png', label: '남성 의사 1' },
  { id: 'doctor-m2', src: '/avatars/doctor-m2.png', label: '남성 의사 2' },
  { id: 'doctor-m3', src: '/avatars/doctor-m3.png', label: '남성 의사 3' },
  { id: 'doctor-f1', src: '/avatars/doctor-f1.png', label: '여성 의사 1' },
  { id: 'doctor-f2', src: '/avatars/doctor-f2.png', label: '여성 의사 2' },
  { id: 'doctor-f3', src: '/avatars/doctor-f3.png', label: '여성 의사 3' },
];

const MALE_AVATARS = AVATARS.slice(0, 3);
const FEMALE_AVATARS = AVATARS.slice(3);

export default function AvatarPicker({ isOpen, onClose, currentAvatar, onSelect }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl p-5 w-72 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">AI 의사 프로필 선택</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="mb-4">
          <p className="text-xs text-slate-400 mb-2">남성 의사</p>
          <div className="grid grid-cols-3 gap-3">
            {MALE_AVATARS.map((avatar) => (
              <button
                key={avatar.id}
                type="button"
                onClick={() => onSelect(avatar.id)}
                className="flex flex-col items-center gap-1"
                title={avatar.label}
              >
                <img
                  src={avatar.src}
                  alt={avatar.label}
                  className={`w-16 h-16 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity ${
                    currentAvatar === avatar.id ? 'ring-2 ring-blue-600 ring-offset-2' : ''
                  }`}
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">{avatar.label.replace('남성 의사 ', 'M')}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-400 mb-2">여성 의사</p>
          <div className="grid grid-cols-3 gap-3">
            {FEMALE_AVATARS.map((avatar) => (
              <button
                key={avatar.id}
                type="button"
                onClick={() => onSelect(avatar.id)}
                className="flex flex-col items-center gap-1"
                title={avatar.label}
              >
                <img
                  src={avatar.src}
                  alt={avatar.label}
                  className={`w-16 h-16 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity ${
                    currentAvatar === avatar.id ? 'ring-2 ring-blue-600 ring-offset-2' : ''
                  }`}
                />
                <span className="text-xs text-slate-500 dark:text-slate-400">{avatar.label.replace('여성 의사 ', 'F')}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
