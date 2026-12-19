import React, { useCallback, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, RotateCw, CheckCircle2 } from 'lucide-react';
import { MissionConfig } from '../../data/types';
import {
  CompassEntity,
  ExplorationZone,
  MagneticSimStage,
} from '../../components/MagneticSimStage';
import { QuizPanel } from '../../components/QuizPanel';
import { MagnetEntity } from '../../physics/magneticField';

interface Mission2ScreenProps {
  mission: MissionConfig;
  correctQuestions: Record<string, boolean>;
  completedTasks: Record<string, boolean>;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onTaskComplete: (taskId: string) => void;
  onCompleteMission: () => void;
  onBack: () => void;
  onSound: (type: 'correct' | 'wrong' | 'snap') => void;
}

const ZONES: ExplorationZone[] = [
  { id: 'zone-north', label: 'Vùng gần cực N', x: 590, y: 230, radius: 44 },
  { id: 'zone-south', label: 'Vùng gần cực S', x: 210, y: 230, radius: 44 },
  { id: 'zone-top', label: 'Phía trên nam châm', x: 400, y: 105, radius: 44 },
];

export const Mission2Screen: React.FC<Mission2ScreenProps> = ({
  mission,
  correctQuestions,
  completedTasks,
  onAnswer,
  onTaskComplete,
  onCompleteMission,
  onBack,
  onSound,
}) => {
  const [magnets, setMagnets] = useState<MagnetEntity[]>([
    { id: 'm2-mag', x: 400, y: 230, angle: 0, length: 185, height: 50, strength: 1.05 },
  ]);
  const [compasses, setCompasses] = useState<CompassEntity[]>([
    { id: 'm2-cmp', x: 400, y: 365, label: 'La bàn thử' },
  ]);
  const [showFieldLines, setShowFieldLines] = useState(false);
  const [showIronFilings, setShowIronFilings] = useState(false);
  const [visitedZones, setVisitedZones] = useState<string[]>(() =>
    completedTasks['m2-explore'] ? ZONES.map((z) => z.id) : []
  );

  const handleZoneVisited = useCallback(
    (zoneId: string) => {
      setVisitedZones((prev) => {
        if (prev.includes(zoneId)) return prev;
        const next = [...prev, zoneId];
        onSound('snap');
        if (next.length >= ZONES.length) {
          onTaskComplete('m2-explore');
        }
        return next;
      });
    },
    [onSound, onTaskComplete]
  );

  const exploredAll = visitedZones.length >= ZONES.length;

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
          Nhiệm vụ 2 · {mission.zoneLabel}
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
          {mission.title}
        </h2>
        <p className="mt-1.5 text-sm text-slate-300">{mission.objective}</p>
      </div>

      {/* Simulation Stage */}
      <div className="mb-7 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-200">
            <strong>Thao tác:</strong> Kéo thả chiếc la bàn lần lượt vào <strong>3 vùng cảm biến</strong> quanh nam châm (hoặc di chuyển chính thanh nam châm) để quan sát sự đổi hướng của kim.
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onSound('snap');
                setShowFieldLines((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showFieldLines
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                  : 'border-slate-600 bg-slate-900/70 text-slate-300 hover:border-cyan-400'
              }`}
            >
              {showFieldLines ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Đường sức từ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSound('snap');
                setShowIronFilings((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                showIronFilings
                  ? 'border-slate-300 bg-slate-300/20 text-white'
                  : 'border-slate-600 bg-slate-900/70 text-slate-300 hover:border-slate-400'
              }`}
            >
              {showIronFilings ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Mạt sắt</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSound('snap');
                setMagnets((prev) =>
                  prev.map((m) => ({ ...m, angle: m.angle + Math.PI }))
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Đảo cực</span>
            </button>
          </div>
        </div>

        <MagneticSimStage
          magnets={magnets}
          onMagnetsChange={setMagnets}
          compasses={compasses}
          onCompassesChange={setCompasses}
          showFieldLines={showFieldLines}
          showIronFilings={showIronFilings}
          explorationZones={ZONES}
          visitedZoneIds={visitedZones}
          onZoneVisited={handleZoneVisited}
          heightClass="h-[360px] sm:h-[420px]"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            {exploredAll ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Đã khảo sát đủ 3/3 vùng từ trường quanh nam châm!
              </span>
            ) : (
              <span className="tabular-nums">
                Đã khảo sát: <strong className="text-cyan-300">{visitedZones.length}/3</strong> vùng cảm biến
              </span>
            )}
          </div>
          <span className="text-slate-400">
            Mẹo: Bật thêm “Đường sức từ” để thấy kim la bàn nằm dọc theo đường cong!
          </span>
        </div>
      </div>

      {/* Comprehension Questions */}
      <div>
        <h3 className="mb-3 text-lg font-bold text-white">
          Trả lời câu hỏi khám phá từ trường
        </h3>
        {!exploredAll && (
          <div className="mb-4 rounded-lg border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            Hãy kéo la bàn đi qua cả 3 vùng cảm biến trên mô phỏng để mở nút nhận manh mối.
          </div>
        )}
        <QuizPanel
          questions={mission.questions}
          answeredCorrectMap={correctQuestions}
          onAnswer={onAnswer}
          completeButtonLabel="Hoàn thành & nhận manh mối 2"
          onAllComplete={exploredAll ? onCompleteMission : undefined}
        />
      </div>
    </section>
  );
};
