import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { MissionConfig } from '../../data/types';
import { MagneticSimStage } from '../../components/MagneticSimStage';
import { QuizPanel } from '../../components/QuizPanel';
import { MagnetEntity } from '../../physics/magneticField';

interface Mission4ScreenProps {
  mission: MissionConfig;
  correctQuestions: Record<string, boolean>;
  completedTasks: Record<string, boolean>;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onTaskComplete: (taskId: string) => void;
  onCompleteMission: () => void;
  onBack: () => void;
  onSound: (type: 'correct' | 'wrong' | 'snap') => void;
}

type SlotId = 'upper-inner' | 'upper-outer' | 'lower-inner';

interface PieceDef {
  id: string;
  label: string;
  slotId: SlotId | null; // null = distractor piece
  desc: string;
}

const PIECES: PieceDef[] = [
  {
    id: 'p-upper-inner',
    label: 'Cung cong trên (nhỏ) · Mũi tên ←',
    slotId: 'upper-inner',
    desc: 'Đi từ N (phải) vòng lên trên sang S (trái)',
  },
  {
    id: 'p-upper-outer',
    label: 'Cung cong trên (lớn) · Mũi tên ←',
    slotId: 'upper-outer',
    desc: 'Vòng cung rộng phía trên từ N sang S',
  },
  {
    id: 'p-lower-inner',
    label: 'Cung cong dưới · Mũi tên ←',
    slotId: 'lower-inner',
    desc: 'Đi từ N (phải) vòng xuống dưới sang S (trái)',
  },
  {
    id: 'p-wrong-straight',
    label: 'Đường thẳng cắt ngang · Mũi tên →',
    slotId: null,
    desc: 'Sai vì đường sức từ là đường cong N → S',
  },
];

export const Mission4Screen: React.FC<Mission4ScreenProps> = ({
  mission,
  correctQuestions,
  completedTasks,
  onAnswer,
  onTaskComplete,
  onCompleteMission,
  onBack,
  onSound,
}) => {
  const magnets: MagnetEntity[] = [
    { id: 'm4-mag', x: 400, y: 230, angle: 0, length: 195, height: 52, strength: 1.1 },
  ];

  // Challenge 1 state (Missing field-line pieces)
  const [filledSlots, setFilledSlots] = useState<Record<SlotId, boolean>>(() => ({
    'upper-inner': Boolean(completedTasks['m4-puzzle']),
    'upper-outer': Boolean(completedTasks['m4-puzzle']),
    'lower-inner': Boolean(completedTasks['m4-puzzle']),
  }));
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [puzzleMsg, setPuzzleMsg] = useState<string | null>(null);

  // Challenge 2 state (Direction selection on live simulation)
  const [directionChoice, setDirectionChoice] = useState<'NtoS' | 'StoN'>('NtoS');
  const [directionSolved, setDirectionSolved] = useState<boolean>(
    Boolean(completedTasks['m4-direction'])
  );
  const [directionMsg, setDirectionMsg] = useState<string | null>(null);
  const [showFilings, setShowFilings] = useState<boolean>(false);

  const handlePlacePiece = (targetSlot: SlotId) => {
    if (filledSlots[targetSlot]) return;
    if (!selectedPieceId) {
      setPuzzleMsg('Hãy chọn một mảnh đường sức từ bên dưới trước, rồi nhấn vào vị trí nét đứt còn thiếu.');
      return;
    }
    const piece = PIECES.find((p) => p.id === selectedPieceId);
    if (!piece) return;

    if (piece.slotId === targetSlot) {
      onSound('correct');
      const next = { ...filledSlots, [targetSlot]: true };
      setFilledSlots(next);
      setSelectedPieceId(null);
      setPuzzleMsg(`Chính xác! ${piece.desc}.`);
      if (next['upper-inner'] && next['upper-outer'] && next['lower-inner']) {
        onTaskComplete('m4-puzzle');
      }
    } else {
      onSound('wrong');
      setPuzzleMsg(
        piece.slotId === null
          ? 'Mảnh này không đúng bản chất khoa học! Bên ngoài nam châm, đường sức từ là đường cong có chiều từ Bắc (N) sang Nam (S).'
          : 'Mảnh này chưa khớp với vị trí đó. Hãy quan sát độ rộng và vị trí trên/dưới của cung nét đứt!'
      );
    }
  };

  const handleVerifyDirection = () => {
    if (directionChoice === 'NtoS') {
      onSound('correct');
      setDirectionSolved(true);
      setDirectionMsg('Chính xác! Ở bên ngoài thanh nam châm, đường sức từ luôn đi ra từ cực Bắc (N) và đi vào cực Nam (S).');
      onTaskComplete('m4-direction');
    } else {
      onSound('wrong');
      setDirectionMsg('Chưa đúng! Hãy nhớ quy ước khoa học: bên ngoài nam châm, mũi tên hướng ra khỏi cực Bắc (N - đỏ) và đi vào cực Nam (S - xanh).');
    }
  };

  const puzzleDone =
    filledSlots['upper-inner'] &&
    filledSlots['upper-outer'] &&
    filledSlots['lower-inner'];

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-7 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại bản đồ</span>
      </button>

      <div className="mb-6">
        <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
          Nhiệm vụ 4 · {mission.zoneLabel}
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
          {mission.title}
        </h2>
        <p className="mt-1.5 text-sm text-slate-300">{mission.objective}</p>
      </div>

      {/* Challenge 1: Complete missing field line arcs */}
      <div className="mb-7 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white">
              Thử thách 1: Hoàn thiện đường sức từ
            </h3>
            <p className="text-xs text-slate-400">
              Chọn một mảnh đường sức từ phù hợp rồi nhấn vào vị trí nét đứt còn thiếu quanh thanh nam châm.
            </p>
          </div>
          <span className="font-mono text-xs text-cyan-300 tabular-nums">
            {Object.values(filledSlots).filter(Boolean).length}/3 vị trí
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-cyan-500/20 bg-[#081329]">
          <svg viewBox="0 0 800 330" className="h-[250px] w-full sm:h-[290px]">
            <defs>
              <linearGradient id="m4N" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
              <linearGradient id="m4S" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>

            {/* Fixed lower-outer complete reference arc */}
            <path
              d="M 495 190 C 570 325, 230 325, 305 190"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.5"
              strokeOpacity="0.55"
            />
            <polygon points="-5,-4 6,0 -5,4" fill="#67e8f9" transform="translate(400, 291) rotate(180)" />

            {/* Slot 1: Upper Inner */}
            <g
              onClick={() => handlePlacePiece('upper-inner')}
              className="cursor-pointer"
            >
              <path
                d="M 488 148 C 488 76, 312 76, 312 148"
                fill="none"
                stroke={filledSlots['upper-inner'] ? '#34d399' : '#facc15'}
                strokeWidth={filledSlots['upper-inner'] ? '3' : '3.5'}
                strokeDasharray={filledSlots['upper-inner'] ? undefined : '8 7'}
                strokeOpacity={filledSlots['upper-inner'] ? '1' : '0.85'}
              />
              {filledSlots['upper-inner'] ? (
                <polygon points="-6,-4.5 7,0 -6,4.5" fill="#6ee7b7" transform="translate(400, 94) rotate(180)" />
              ) : (
                <g transform="translate(400, 94)">
                  <rect x="-46" y="-13" width="92" height="24" rx="6" fill="#0f172a" stroke="#facc15" />
                  <text y="3" textAnchor="middle" fill="#fde047" fontSize="11.5" fontWeight="700">
                    Vị trí 1
                  </text>
                </g>
              )}
            </g>

            {/* Slot 2: Upper Outer */}
            <g
              onClick={() => handlePlacePiece('upper-outer')}
              className="cursor-pointer"
            >
              <path
                d="M 505 148 C 580 12, 220 12, 295 148"
                fill="none"
                stroke={filledSlots['upper-outer'] ? '#34d399' : '#818cf8'}
                strokeWidth={filledSlots['upper-outer'] ? '3' : '3.5'}
                strokeDasharray={filledSlots['upper-outer'] ? undefined : '8 7'}
              />
              {filledSlots['upper-outer'] ? (
                <polygon points="-6,-4.5 7,0 -6,4.5" fill="#6ee7b7" transform="translate(400, 46) rotate(180)" />
              ) : (
                <g transform="translate(400, 46)">
                  <rect x="-46" y="-13" width="92" height="24" rx="6" fill="#0f172a" stroke="#818cf8" />
                  <text y="3" textAnchor="middle" fill="#c7d2fe" fontSize="11.5" fontWeight="700">
                    Vị trí 2
                  </text>
                </g>
              )}
            </g>

            {/* Slot 3: Lower Inner */}
            <g
              onClick={() => handlePlacePiece('lower-inner')}
              className="cursor-pointer"
            >
              <path
                d="M 488 188 C 488 260, 312 260, 312 188"
                fill="none"
                stroke={filledSlots['lower-inner'] ? '#34d399' : '#f472b6'}
                strokeWidth={filledSlots['lower-inner'] ? '3' : '3.5'}
                strokeDasharray={filledSlots['lower-inner'] ? undefined : '8 7'}
              />
              {filledSlots['lower-inner'] ? (
                <polygon points="-6,-4.5 7,0 -6,4.5" fill="#6ee7b7" transform="translate(400, 242) rotate(180)" />
              ) : (
                <g transform="translate(400, 242)">
                  <rect x="-46" y="-13" width="92" height="24" rx="6" fill="#0f172a" stroke="#f472b6" />
                  <text y="3" textAnchor="middle" fill="#fbcfe8" fontSize="11.5" fontWeight="700">
                    Vị trí 3
                  </text>
                </g>
              )}
            </g>

            {/* Bar magnet S (left) - N (right) */}
            <rect x="295" y="142" width="105" height="52" rx="6" fill="url(#m4S)" stroke="#93c5fd" />
            <rect x="400" y="142" width="105" height="52" rx="6" fill="url(#m4N)" stroke="#fca5a5" />
            <line x1="400" y1="142" x2="400" y2="194" stroke="#0f172a" strokeWidth="2" />
            <text x="347" y="175" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800">
              S
            </text>
            <text x="453" y="175" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800">
              N
            </text>
          </svg>
        </div>

        {/* Piece selector */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {PIECES.map((piece) => {
            const alreadyUsed = piece.slotId ? filledSlots[piece.slotId] : false;
            const selected = selectedPieceId === piece.id;
            return (
              <button
                key={piece.id}
                type="button"
                disabled={alreadyUsed}
                onClick={() => {
                  onSound('snap');
                  setSelectedPieceId(selected ? null : piece.id);
                }}
                className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-left text-xs font-semibold transition ${
                  alreadyUsed
                    ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300 opacity-75'
                    : selected
                    ? 'border-cyan-300 bg-cyan-500/20 text-white ring-2 ring-cyan-400/40'
                    : 'border-slate-700 bg-slate-900/60 text-slate-200 hover:border-cyan-400'
                }`}
              >
                <span>{piece.label}</span>
                {alreadyUsed && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
              </button>
            );
          })}
        </div>

        {puzzleMsg && (
          <div className="mt-3 rounded-lg bg-slate-900/80 px-4 py-2.5 text-sm text-cyan-200">
            {puzzleMsg}
          </div>
        )}
      </div>

      {/* Challenge 2: Verify exact direction on real simulation */}
      <div className="mb-7 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white">
              Thử thách 2: Xác định chiều đường sức từ bên ngoài nam châm
            </h3>
            <p className="text-xs text-slate-400">
              Bật thử hai chiều mũi tên trên mô phỏng rồi xác nhận chiều đúng theo quy ước khoa học.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onSound('snap');
              setShowFilings((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200"
          >
            {showFilings ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>So sánh mạt sắt</span>
          </button>
        </div>

        <MagneticSimStage
          magnets={magnets}
          showFieldLines={true}
          showIronFilings={showFilings}
          reverseArrowsForQuiz={directionChoice === 'StoN'}
          allowDragMagnet={false}
          allowDragCompass={false}
          showCompassReadout={false}
          heightClass="h-[290px] sm:h-[340px]"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onSound('snap');
                setDirectionChoice('NtoS');
              }}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                directionChoice === 'NtoS'
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-700 bg-slate-900/60 text-slate-300'
              }`}
            >
              Chiều từ cực Bắc (N) sang cực Nam (S)
            </button>
            <button
              type="button"
              onClick={() => {
                onSound('snap');
                setDirectionChoice('StoN');
              }}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                directionChoice === 'StoN'
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-700 bg-slate-900/60 text-slate-300'
              }`}
            >
              Chiều từ cực Nam (S) sang cực Bắc (N)
            </button>
          </div>
          <button
            type="button"
            onClick={handleVerifyDirection}
            className="rounded-lg bg-cyan-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
          >
            Xác nhận chiều đúng
          </button>
        </div>

        {directionMsg && (
          <div className="mt-3 rounded-lg bg-slate-900/80 px-4 py-2.5 text-sm text-cyan-200">
            {directionMsg}
          </div>
        )}
      </div>

      {/* Challenge 3: Observation questions */}
      <div>
        <h3 className="mb-3 text-lg font-bold text-white">
          Thử thách 3: Quan sát và nhận xét
        </h3>
        {(!puzzleDone || !directionSolved) && (
          <div className="mb-4 rounded-lg border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            Hãy hoàn thành Thử thách 1 (ghép 3 mảnh đường sức từ) và Thử thách 2 (xác nhận chiều N → S) để mở nút nhận manh mối.
          </div>
        )}
        <QuizPanel
          questions={mission.questions}
          answeredCorrectMap={correctQuestions}
          onAnswer={onAnswer}
          completeButtonLabel="Hoàn thành & nhận manh mối 4"
          onAllComplete={puzzleDone && directionSolved ? onCompleteMission : undefined}
        />
      </div>
    </section>
  );
};
