import React from 'react';
import { Lock, CheckCircle2, Play, KeyRound, FlaskConical, ArrowRight } from 'lucide-react';
import { GameContentSet, GameProgress, MissionId, ScreenView } from '../data/types';

interface MissionMapScreenProps {
  content: GameContentSet;
  progress: GameProgress;
  onSelectMission: (screen: ScreenView) => void;
  onOpenClueBag: () => void;
  onOpenSandbox: () => void;
}

const MAP_IMAGE = '/src/assets/images/lab_map_blueprint_1797648633358.jpg';

const CHAMBER_POSITIONS: Record<MissionId, { left: string; top: string }> = {
  1: { left: '19%', top: '27%' },
  2: { left: '68%', top: '24%' },
  3: { left: '50%', top: '50%' },
  4: { left: '32%', top: '72%' },
  5: { left: '81%', top: '65%' },
};

export const MissionMapScreen: React.FC<MissionMapScreenProps> = ({
  content,
  progress,
  onSelectMission,
  onOpenClueBag,
  onOpenSandbox,
}) => {
  const missionIds: MissionId[] = [1, 2, 3, 4, 5];

  const isUnlocked = (id: MissionId) => {
    if (progress.unlockedAllByTeacher) return true;
    if (id === 1) return true;
    return progress.completedMissions.includes((id - 1) as MissionId);
  };

  const getStatus = (id: MissionId): 'done' | 'active' | 'locked' => {
    if (progress.completedMissions.includes(id)) return 'done';
    if (isUnlocked(id)) return 'active';
    return 'locked';
  };

  const allCompleted = missionIds.every((id) => progress.completedMissions.includes(id));

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-8 lg:px-8">
      {/* Header row */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            Sơ đồ phòng thí nghiệm · {content.name}
          </div>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Bản đồ 5 nhiệm vụ khám phá
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Hoàn thành lần lượt từng phòng thí nghiệm để thu thập đủ 5 manh mối mở khóa cánh cửa bí mật.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenClueBag}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-indigo-400/40 bg-indigo-950/50 px-4 py-2 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-900/60"
          >
            <KeyRound className="h-4 w-4" />
            <span>Túi manh mối ({progress.collectedClues.length}/5)</span>
          </button>
          <button
            type="button"
            onClick={onOpenSandbox}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-cyan-500/30 bg-[#0d1c38] px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-400"
          >
            <FlaskConical className="h-4 w-4" />
            <span>Phòng mô phỏng ảo</span>
          </button>
        </div>
      </div>

      {/* Interactive visual floor-plan map */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#07132a] shadow-xl">
        <div className="relative hidden aspect-[16/9] w-full md:block">
          <img
            src={MAP_IMAGE}
            alt="Sơ đồ 5 khu vực phòng thí nghiệm từ trường"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071022]/80 via-[#071022]/20 to-[#071022]/40" />

          {missionIds.map((id) => {
            const m = content.missions[id];
            const status = getStatus(id);
            const pos = CHAMBER_POSITIONS[id];

            return (
              <button
                key={id}
                type="button"
                disabled={status === 'locked'}
                onClick={() => onSelectMission(`mission-${id}` as ScreenView)}
                style={{ left: pos.left, top: pos.top }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-3.5 py-2.5 text-left shadow-lg backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                  status === 'done'
                    ? 'border-emerald-400/80 bg-[#062e29]/90 hover:scale-105'
                    : status === 'active'
                    ? 'border-cyan-300 bg-[#0b2548]/95 shadow-cyan-500/30 hover:scale-105'
                    : 'cursor-not-allowed border-slate-600/80 bg-[#0b152a]/85 opacity-80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      status === 'done'
                        ? 'bg-emerald-400 text-slate-950'
                        : status === 'active'
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {status === 'done' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : status === 'active' ? (
                      <Play className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Lock className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-[130px]">
                    <div className="text-[11px] font-medium text-cyan-200/90">
                      Nhiệm vụ {id}
                    </div>
                    <div className="text-xs font-bold text-white leading-tight">
                      {m.shortTitle}
                    </div>
                  </div>
                </div>
                <div
                  className={`mt-1.5 text-[11px] font-medium ${
                    status === 'done'
                      ? 'text-emerald-300'
                      : status === 'active'
                      ? 'text-cyan-300'
                      : 'text-slate-400'
                  }`}
                >
                  {status === 'done'
                    ? `Đã hoàn thành · Mã: ${m.clue.codeChar}`
                    : status === 'active'
                    ? 'Đang thực hiện'
                    : 'Chưa mở khóa'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Accessible card list (shown on mobile & below map for quick scanning / projector clicks) */}
        <div className="grid gap-3 border-t border-cyan-500/20 bg-[#0a162e]/95 p-4 sm:grid-cols-2 lg:grid-cols-5">
          {missionIds.map((id) => {
            const m = content.missions[id];
            const status = getStatus(id);
            return (
              <button
                key={id}
                type="button"
                disabled={status === 'locked'}
                onClick={() => onSelectMission(`mission-${id}` as ScreenView)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                  status === 'done'
                    ? 'border-emerald-500/50 bg-emerald-950/25 hover:border-emerald-400'
                    : status === 'active'
                    ? 'border-cyan-400/70 bg-cyan-950/30 hover:bg-cyan-900/35'
                    : 'cursor-not-allowed border-slate-700/70 bg-slate-900/40 opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-cyan-300">0{id}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        status === 'done'
                          ? 'text-emerald-300'
                          : status === 'active'
                          ? 'text-cyan-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {status === 'done' ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Hoàn thành
                        </>
                      ) : status === 'active' ? (
                        <>
                          <Play className="h-3 w-3 fill-current" /> Mở khóa
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" /> Đang khóa
                        </>
                      )}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white leading-snug">
                    {m.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                    {m.zoneLabel}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-700/60 text-xs text-slate-300">
                  {status === 'done'
                    ? `Manh mối thu được: ${m.clue.codeChar}`
                    : status === 'active'
                    ? 'Nhấn để bắt đầu →'
                    : `Hoàn thành NV ${id - 1} để mở`}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Final Vault Door Gate Bar */}
      <div
        className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6 transition ${
          allCompleted || progress.unlockedAllByTeacher
            ? 'border-indigo-400/70 bg-gradient-to-r from-indigo-950/80 via-[#102046] to-cyan-950/70 shadow-lg shadow-indigo-500/15'
            : 'border-slate-700/80 bg-[#0b162d]'
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              allCompleted || progress.unlockedAllByTeacher
                ? 'bg-indigo-500 text-white'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {allCompleted || progress.unlockedAllByTeacher ? (
              <KeyRound className="h-6 w-6" />
            ) : (
              <Lock className="h-6 w-6" />
            )}
          </div>
          <div>
            <div className="text-xs font-semibold text-indigo-300">
              Thử thách cuối cùng
            </div>
            <h3 className="text-lg font-bold text-white">
              Cánh cửa khôi phục phòng thí nghiệm từ trường
            </h3>
            <p className="mt-0.5 text-sm text-slate-300">
              {allCompleted
                ? 'Bạn đã thu thập đủ 5 manh mối! Hãy ghép mật mã để mở khóa cánh cửa phòng thí nghiệm.'
                : `Thu thập đủ 5/5 manh mối để mở cánh cửa cuối (Hiện có: ${progress.collectedClues.length}/5).`}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={!allCompleted && !progress.unlockedAllByTeacher}
          onClick={() => onSelectMission('vault')}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-indigo-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          <span>Mở cửa phòng thí nghiệm</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
