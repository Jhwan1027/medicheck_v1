'use client';

import { useState, useEffect } from 'react';

const PAIN_TYPES = ['찌르는 듯한', '욱신거리는', '뻐근한', '타는 듯한', '저린'];

// 이미지: 1024×1024, 몸 실루엣 앞면 x=352~675 y=87~954
// SVG_x = orig_x × 0.3574 - 83, SVG_y = orig_y × 0.3574 - 31
// 몸이 SVG x≈43~158, y≈0~310 에 꽉 차게 표시됨

const FRONT_PARTS = [
  { name: '머리/얼굴',       shape: 'circle',  props: { cx: 100, cy: 24, r: 24 },                                                          labelY: 24  },
  { name: '목/목구멍',       shape: 'rect',    props: { x: 87,  y: 48, width: 26, height: 17, rx: 4 },                                     labelY: 56  },
  // 어깨: 목 라인(x=87/113)에서 수직으로 올라간 뒤 사선으로 꺾여 팔 끝까지
  // → 목과 가슴 사이 삼각형 빈공간 없음
  // 화면 왼쪽(x≈43) = 환자 기준 오른쪽, 화면 오른쪽(x≈135) = 환자 기준 왼쪽
  { name: '오른어깨',        shape: 'polygon', props: { points: '87,65 87,58 57,58 43,68 43,84 65,84 65,65' },                              labelY: 74  },
  { name: '왼어깨',          shape: 'polygon', props: { points: '113,65 113,58 143,58 157,68 157,84 135,84 135,65' },                       labelY: 74  },
  // 가슴: 겨드랑이(y=84)~흉골 끝(y=108)만 커버
  { name: '가슴',            shape: 'polygon', props: { points: '87,65 113,65 135,84 130,108 70,108 65,84' },                               labelY: 96  },
  { name: '오른팔·손목·손', shape: 'rect',    props: { x: 43,  y: 84, width: 22, height: 106, rx: 8 },                                    labelY: 137 },
  { name: '왼팔·손목·손',   shape: 'rect',    props: { x: 135, y: 84, width: 22, height: 106, rx: 8 },                                    labelY: 137 },
  // 복부 위: 팔 경계(x=65)까지 확장 → 신장·담낭 등 옆구리 상부 질환 포함
  { name: '복부 위(명치)',   shape: 'polygon', props: { points: '65,108 135,108 133,148 67,148' },                                          labelY: 128 },
  // 복부 아래: 팔 경계(x=65)까지 확장 → 요관·신장결석 등 옆구리 하부 질환 포함
  { name: '복부 아래·골반', shape: 'polygon', props: { points: '65,148 135,148 137,190 63,190' },                                          labelY: 169 },
  // 다리: 화면 왼쪽 = 오른다리, 화면 오른쪽 = 왼다리
  { name: '오른다리·무릎',  shape: 'polygon', props: { points: '50,190 94,190 90,248 54,248' },                                            labelY: 219 },
  { name: '왼다리·무릎',    shape: 'polygon', props: { points: '106,190 150,190 146,248 110,248' },                                        labelY: 219 },
  { name: '오른발목·발',    shape: 'rect',    props: { x: 54,  y: 248, width: 36, height: 62, rx: 8 },                                    labelY: 277 },
  { name: '왼발목·발',      shape: 'rect',    props: { x: 110, y: 248, width: 36, height: 62, rx: 8 },                                    labelY: 277 },
];

const BACK_PARTS = [
  { name: '뒷머리/뒷목', shapes: [
    { shape: 'circle', props: { cx: 100, cy: 24, r: 24 } },
    { shape: 'rect',   props: { x: 87, y: 48, width: 26, height: 17, rx: 4 } },
  ], labelY: 24 },
  { name: '왼어깨 뒤',       shape: 'polygon', props: { points: '87,65 87,58 57,58 43,68 43,84 65,84 65,65' },                             labelY: 74  },
  { name: '오른어깨 뒤',     shape: 'polygon', props: { points: '113,65 113,58 143,58 157,68 157,84 135,84 135,65' },                      labelY: 74  },
  // 등 위: 어깨 사선(y=65~84) + 콘텐츠(y=84~109) = 25유닛
  { name: '등 위',           shape: 'polygon', props: { points: '87,65 113,65 135,84 132,109 68,109 65,84' },                              labelY: 96  },
  // 등 아래·허리: 합산(y=109~156), 아래로 살짝 좁아지는 사다리꼴
  { name: '등 아래·허리',   shape: 'polygon', props: { points: '68,109 132,109 128,156 72,156' },                                         labelY: 132 },
  // 엉덩이: 27유닛(y=156~183)
  { name: '엉덩이·꼬리뼈',  shape: 'polygon', props: { points: '66,156 134,156 136,183 64,183' },                                         labelY: 170 },
  // 앞면과 동일 좌표·이름 — 선택 상태 공유
  { name: '왼다리·무릎',    shape: 'polygon', props: { points: '50,190 94,190 90,248 54,248' },                                            labelY: 219 },
  { name: '오른다리·무릎',  shape: 'polygon', props: { points: '106,190 150,190 146,248 110,248' },                                        labelY: 219 },
  { name: '왼발목·발',      shape: 'rect',    props: { x: 54,  y: 248, width: 36, height: 62, rx: 8 },                                    labelY: 277 },
  { name: '오른발목·발',    shape: 'rect',    props: { x: 110, y: 248, width: 36, height: 62, rx: 8 },                                    labelY: 277 },
];

function polyCenter(points) {
  const pairs = points.trim().split(' ');
  const xs = pairs.map(p => parseFloat(p.split(',')[0]));
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function BodyShape({ part, isSelected, onClick }) {
  const fill   = isSelected ? 'rgba(59,130,246,0.4)' : 'transparent';
  const stroke = isSelected ? '#3B82F6' : 'transparent';
  const sw     = isSelected ? 1.5 : 0;
  const cls    = 'cursor-pointer body-region transition-all';

  if (part.shapes) {
    return (
      <g onClick={onClick} className={cls}>
        {part.shapes.map((s, i) => {
          if (s.shape === 'circle') return <circle key={i} {...s.props} fill={fill} stroke={stroke} strokeWidth={sw} />;
          if (s.shape === 'rect')   return <rect   key={i} {...s.props} fill={fill} stroke={stroke} strokeWidth={sw} />;
          return null;
        })}
      </g>
    );
  }
  const p = { fill, stroke, strokeWidth: sw, onClick, className: cls };
  if (part.shape === 'circle')  return <circle  {...part.props} {...p} />;
  if (part.shape === 'rect')    return <rect    {...part.props} {...p} />;
  if (part.shape === 'ellipse') return <ellipse {...part.props} {...p} />;
  if (part.shape === 'polygon') return <polygon {...part.props} {...p} />;
  return null;
}

export default function BodySelector({ isOpen, onClose, onSelect }) {
  const [side, setSide]         = useState('front');
  const [selected, setSelected] = useState([]);
  const [activePart, setActivePart] = useState(null);

  useEffect(() => {
    if (!isOpen) { setSelected([]); setActivePart(null); setSide('front'); }
  }, [isOpen]);

  if (!isOpen) return null;

  function handlePartClick(name) {
    const exists = selected.find(p => p.name === name);
    if (!exists) {
      setSelected(prev => [...prev, { name, painTypes: [] }]);
    }
    setActivePart(name);
  }

  function handlePainToggle(partName, painType) {
    setSelected(prev => prev.map(p => {
      if (p.name !== partName) return p;
      const has = p.painTypes.includes(painType);
      return { ...p, painTypes: has ? p.painTypes.filter(t => t !== painType) : [...p.painTypes, painType] };
    }));
  }

  function handlePopoverClose(partName) {
    const part = selected.find(p => p.name === partName);
    if (part && part.painTypes.length === 0) {
      setSelected(prev => prev.filter(p => p.name !== partName));
    }
    setActivePart(null);
  }

  function handleDone() {
    const text = selected.map(p =>
      p.painTypes.length > 0 ? `${p.name}(${p.painTypes.join('·')} 통증)` : `${p.name} 부위 증상`
    ).join(', ');
    onSelect(text);
  }

  function renderParts(parts, imgSrc) {
    return (
      <svg viewBox="0 0 200 310" width="190" height="295">
        {/* x=-83, y=-31, size=366: 1024px 이미지에서 몸 영역만 SVG에 꽉 차게 표시 */}
        <image href={imgSrc} x="-83" y="-31" width="366" height="366" />
        {parts.map((part) => {
          const sel = selected.find(p => p.name === part.name);
          const labelX = part.shapes ? 100
            : part.shape === 'circle'  ? part.props.cx
            : part.shape === 'ellipse' ? part.props.cx
            : part.shape === 'polygon' ? polyCenter(part.props.points)
            : part.props.x + part.props.width / 2;
          return (
            <g key={part.name}>
              <BodyShape part={part} isSelected={!!sel} onClick={() => handlePartClick(part.name)} />
              {sel && (() => {
                const name = part.name;
                const fw = name.length * 5.4 + 8;
                const fh = 13;
                return (
                  <g style={{ pointerEvents: 'none', userSelect: 'none' }}>
                    <rect x={labelX - fw / 2} y={part.labelY - fh / 2}
                      width={fw} height={fh} rx={3} fill="rgba(30,64,175,0.88)" />
                    <text x={labelX} y={part.labelY + 4} fontSize="7.5" fontWeight="700"
                      fill="white" textAnchor="middle">
                      {name}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 w-80 relative max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">아픈 부위를 선택하세요</h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
        </div>

        <div className="flex gap-2 mb-3">
          {['front', 'back'].map(s => (
            <button key={s} type="button" onClick={() => setSide(s)}
              className={`flex-1 text-sm py-1.5 rounded-lg border transition-colors ${
                side === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'text-slate-600 border-slate-200 hover:bg-slate-50 dark:text-slate-300 dark:border-slate-600'
              }`}>
              {s === 'front' ? '앞면' : '뒷면'}
            </button>
          ))}
        </div>

        <div style={{ perspective: '600px' }} className="flex justify-center mt-2">
          <div className={`body-card relative w-[190px] h-[295px] ${side === 'back' ? 'flipped' : ''}`}>
            <div className="body-front w-full h-full">
              {renderParts(FRONT_PARTS, '/illustrations/body-front.png')}
            </div>
            <div className="body-back w-full h-full">
              {renderParts(BACK_PARTS, '/illustrations/body-back.png')}
            </div>
          </div>
        </div>

        {activePart && (() => {
          const activeSel = selected.find(p => p.name === activePart);
          const chosen = activeSel?.painTypes ?? [];
          return (
            <div className="mt-4 border border-slate-200 dark:border-slate-600 rounded-xl p-3 bg-slate-50 dark:bg-slate-700">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{activePart} — 통증 종류 선택</p>
                <button type="button" onClick={() => handlePopoverClose(activePart)}
                  className="text-slate-400 hover:text-slate-600 text-lg leading-none">×</button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PAIN_TYPES.map(pain => {
                  const isChosen = chosen.includes(pain);
                  return (
                    <button key={pain} type="button" onClick={() => handlePainToggle(activePart, pain)}
                      className={`text-xs border rounded-lg px-2 py-1.5 transition-colors ${
                        isChosen
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-blue-200 text-blue-600 bg-white dark:bg-slate-800 dark:text-blue-400 hover:bg-blue-50'
                      }`}>
                      {isChosen ? '✓ ' : ''}{pain}
                    </button>
                  );
                })}
              </div>
              <div className="border-t border-slate-200 dark:border-slate-600 mt-2 pt-2 flex items-center justify-between">
                <button type="button" onClick={() => setActivePart(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 underline">건너뛰기 →</button>
                {chosen.length > 0 && (
                  <button type="button" onClick={() => setActivePart(null)}
                    className="text-xs bg-blue-600 text-white rounded-lg px-3 py-1 hover:bg-blue-700 transition-colors">
                    확인 ({chosen.length}개)
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {selected.length > 0 && (
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            선택: {selected.map(p => p.painTypes.length > 0 ? `${p.name}(${p.painTypes.join('·')})` : p.name).join(', ')}
          </div>
        )}

        <button type="button" onClick={handleDone} disabled={selected.length === 0}
          className="bg-blue-600 text-white rounded-xl px-4 py-2 w-full mt-3 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors">
          완료 ({selected.length}곳 선택됨)
        </button>
      </div>
    </div>
  );
}
