import React, { useCallback, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Target } from 'lucide-react';
import { MissionConfig } from '../../data/types';
import { CompassEntity, MagneticSimStage } from '../../components/MagneticSimStage';
import { QuizPanel } from '../../components/QuizPanel';
import { MagnetEntity } from '../../physics/magneticField';

interface Mission3ScreenProps {
  mission: MissionConfig;
  correctQuestions: Record<string, boolean>;
  completedTasks: Record<string, boolean>;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onTaskComplete: (taskId: string) => void;
  onCompleteMission: () => void;
  onBack: () => void;
  onSound: (type: 'correct' | 'wrong' | 'snap') => void;
}

const PRESET_SPOTS = [
  { id: 'top', label: 'Phía trên', x: 400, y: 112 },
  { id: 'bottom', label: 'Phía dưới', x: 400, y: 348 },
  { id: 'left', label: 'Bên trái (gần S)', x: 185, y: 230 },
  { id: 'right', label: 'Bên phải (gần N)', x: 615, y: 230 },
];

const TARGET_CHALLENGES = [
  {
    id: 'target-right',
    prompt: 'Thử thách A: Đặt la bàn sao cho đầu đỏ (cực Bắc) chỉ SANG PHẢI (Đông →).',
    targetAngleRad: 0,
    hint: 'Gợi ý: Đặt la bàn ngay bên phải cực Bắc (N) hoặc ngay bên trái cực Nam (S)!',
  },
  {
    id: 'target-left',
    prompt: 'Thử thách B: Đặt la bàn sao cho đầu đỏ (cực Bắc) chỉ SANG TRÁI (Tây ←).',
    targetAngleRad: Math.PI,
    hint: 'Gợi ý: Hãy đặt la bàn ở phía trên hoặc phía dưới ngay chính giữa thanh nam châm!',
  },
];

export const Mission3Screen: React.FC<Mission3ScreenProps> = ({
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
    { id: 'm3-mag', x: 400, y: 230, angle: 0, length: 190, height: 50, strength: 1.05 },
  ];

  const [compasses, setCompasses] = useState<CompassEntity[]>([
    { id: 'm3-cmp', x: 260, y: 110, label: 'La bàn' },
  ]);
  const [showFieldLines, setShowFieldLines] = useState(true);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [solvedTargets, setSolvedTargets] = useState<Record<string, boolean>>(() => ({
    'target-right': Boolean(completedTasks['m3-targets']),
    'target-left': Boolean(completedTasks['m3-targets']),
  }));
  const [isMatchingNow, setIsMatchingNow] = useState(false);
  const [liveAngleDeg, setLiveAngleDeg] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentTarget = TARGET_CHALLENGES[stepIdx];

  const handleTargetMatchChange = useCallback((matched: boolean, angleDeg: number) => {
    setIsMatchingNow(matched);
    setLiveAngleDeg(angleDeg);
  }, []);

  const handleVerifyPlacement = () => {
    if (isMatchingNow) {
      onSound('correct');
      const next = { ...solvedTargets, [currentTarget.id]: true };
      setSolvedTargets(next);
      setFeedback(`Tuyệt vời! Đầu đỏ kim la bàn đang chỉ đúng hướng yêu cầu (góc ${liveAngleDeg}°).`);
      if (next['target-right'] && next['target-left']) {
        onTaskComplete('m3-targets');
      } else if (stepIdx === 0) {
        setStepIdx(1);
      }
    } else {
      onSound('wrong');
      setFeedback(`Chưa khớp hướng! Hiện tại đầu đỏ đang ở góc ${liveAngleDeg}°. ${currentTarget.hint}`);
    }
  };

  const targetsDone = solvedTargets['target-right'] && solvedTargets['target-left'];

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
          Nhiệm vụ 3 · {mission.zoneLabel}
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
          {mission.title}
        </h2>
        <p className="mt-1.5 text-sm text-slate-300">{mission.objective}</p>
      </div>

      {/* Compass Target Challenge */}
      <div className="mb-7 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <Target className="h-5 w-5 text-cyan-400" />
            <span>Thử thách định hướng kim la bàn</span>
          </div>
          <div className="flex items-center gap-2">
            {TARGET_CHALLENGES.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onSound('snap');
                  setStepIdx(i);
                  setFeedback(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                  stepIdx === i
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-700 bg-slate-900/60 text-slate-300'
                }`}
              >
                {solvedTargets[t.id] && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                <span>{i === 0 ? 'Thử thách A' : 'Thử thách B'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-400/35 bg-indigo-950/30 px-4 py-3">
          <p className="text-sm font-medium text-indigo-100">{currentTarget.prompt}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSound('snap');
                setShowFieldLines((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200"
            >
              {showFieldLines ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Đường sức từ</span>
            </button>
            <button
              type="button"
              onClick={handleVerifyPlacement}
              className="rounded-lg bg-cyan-400 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-300"
            >
              Kiểm tra vị trí
            </button>
          </div>
        </div>

        <MagneticSimStage
          magnets={magnets}
          compasses={compasses}
          onCompassesChange={setCompasses}
          showFieldLines={showFieldLines}
          showIronFilings={false}
          allowDragMagnet={false}
          allowDragCompass={true}
          presetSpots={PRESET_SPOTS}
          onPresetClick={(spot) => {
            onSound('snap');
            setCompasses([{ id: 'm3-cmp', x: spot.x, y: spot.y, label: 'La bàn' }]);
          }}
          targetCompassAngle={currentTarget.targetAngleRad}
          targetMatchToleranceDeg={26}
          onTargetMatchChange={handleTargetMatchChange}
          heightClass="h-[360px] sm:h-[410px]"
        />

        {feedback && (
          <div
            className={`mt-3 rounded-lg px-4 py-2.5 text-sm ${
              solvedTargets[currentTarget.id] && feedback.startsWith('Tuyệt vời')
                ? 'bg-emerald-500/10 text-emerald-200'
                : 'bg-amber-500/10 text-amber-200'
            }`}
          >
            {feedback}
          </div>
        )}
      </div>

      {/* Explanation Questions */}
      <div>
        <h3 className="mb-3 text-lg font-bold text-white">
          Giải thích hiện tượng vừa quan sát
        </h3>
        {!targetsDone && (
          <div className="mb-4 rounded-lg border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            Hãy hoàn thành cả Thử thách A và Thử thách B trên mô phỏng la bàn để mở nút nhận manh mối.
          </div>
        )}
        <QuizPanel
          questions={mission.questions}
          answeredCorrectMap={correctQuestions}
          onAnswer={onAnswer}
          completeButtonLabel="Hoàn thành & nhận manh mối 3"
          onAllComplete={targetsDone ? onCompleteMission : undefined}
        />
      </div>
    </section>
  );
};
