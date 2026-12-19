import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Magnet, XCircle } from 'lucide-react';
import { SORTING_ITEMS } from '../../data/defaultContent';
import { MissionConfig } from '../../data/types';
import { MagneticSimStage } from '../../components/MagneticSimStage';
import { QuizPanel } from '../../components/QuizPanel';
import { MagnetEntity } from '../../physics/magneticField';

interface Mission1ScreenProps {
  mission: MissionConfig;
  correctQuestions: Record<string, boolean>;
  completedTasks: Record<string, boolean>;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onTaskComplete: (taskId: string) => void;
  onCompleteMission: () => void;
  onBack: () => void;
  onSound: (type: 'correct' | 'wrong' | 'snap') => void;
}

type PairCase = 'NS' | 'NN' | 'SS';

const PAIR_CONFIGS: Record<
  PairCase,
  { label: string; magnets: MagnetEntity[]; expected: 'attract' | 'repel'; explanation: string }
> = {
  NS: {
    label: 'Cực N đặt gần cực S',
    magnets: [
      { id: 'm1', x: 265, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
      { id: 'm2', x: 535, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
    ],
    expected: 'attract',
    explanation: 'Hai cực khác tên (Bắc N – Nam S) hút nhau. Đường sức từ nối liền từ cực N sang cực S ở khoảng giữa.',
  },
  NN: {
    label: 'Cực N đặt gần cực N',
    magnets: [
      { id: 'm1', x: 250, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
      { id: 'm2', x: 550, y: 230, angle: Math.PI, length: 165, height: 48, strength: 1 },
    ],
    expected: 'repel',
    explanation: 'Hai cực cùng tên (Bắc N – Bắc N) đẩy nhau. Các đường sức từ ở khoảng giữa uốn cong tách ra ngoài.',
  },
  SS: {
    label: 'Cực S đặt gần cực S',
    magnets: [
      { id: 'm1', x: 250, y: 230, angle: Math.PI, length: 165, height: 48, strength: 1 },
      { id: 'm2', x: 550, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
    ],
    expected: 'repel',
    explanation: 'Hai cực cùng tên (Nam S – Nam S) đẩy nhau ra xa.',
  },
};

export const Mission1Screen: React.FC<Mission1ScreenProps> = ({
  mission,
  correctQuestions,
  completedTasks,
  onAnswer,
  onTaskComplete,
  onCompleteMission,
  onBack,
  onSound,
}) => {
  const [placed, setPlaced] = useState<Record<string, 'magnetic' | 'non'>>(() => {
    if (completedTasks['m1-sort']) {
      const done: Record<string, 'magnetic' | 'non'> = {};
      SORTING_ITEMS.forEach((it) => {
        done[it.id] = it.isMagnetic ? 'magnetic' : 'non';
      });
      return done;
    }
    return {};
  });
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [sortFeedback, setSortFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const [activePair, setActivePair] = useState<PairCase>('NS');
  const [pairSolved, setPairSolved] = useState<Record<PairCase, boolean>>(() => ({
    NS: Boolean(completedTasks['m1-pairs']),
    NN: Boolean(completedTasks['m1-pairs']),
    SS: Boolean(completedTasks['m1-pairs']),
  }));
  const [pairFeedback, setPairFeedback] = useState<string | null>(null);

  const tryPlaceItem = (itemId: string, bucket: 'magnetic' | 'non') => {
    const item = SORTING_ITEMS.find((it) => it.id === itemId);
    if (!item || placed[itemId]) return;

    const correct = (bucket === 'magnetic') === item.isMagnetic;
    if (correct) {
      onSound('correct');
      const next = { ...placed, [itemId]: bucket };
      setPlaced(next);
      setSelectedItemId(null);
      setSortFeedback({ text: `Đúng! ${item.name}: ${item.reason}`, ok: true });
      if (Object.keys(next).length === SORTING_ITEMS.length) {
        onTaskComplete('m1-sort');
      }
    } else {
      onSound('wrong');
      setSortFeedback({
        text: `Chưa đúng! ${item.name} (${item.material}): hãy thử đặt vào nhóm còn lại nhé.`,
        ok: false,
      });
    }
  };

  const remainingItems = SORTING_ITEMS.filter((it) => !placed[it.id]);
  const magneticItems = SORTING_ITEMS.filter((it) => placed[it.id] === 'magnetic');
  const nonMagneticItems = SORTING_ITEMS.filter((it) => placed[it.id] === 'non');
  const sortingDone = Object.keys(placed).length === SORTING_ITEMS.length;

  const handlePairAnswer = (choice: 'attract' | 'repel') => {
    const cfg = PAIR_CONFIGS[activePair];
    if (choice === cfg.expected) {
      onSound('correct');
      const next = { ...pairSolved, [activePair]: true };
      setPairSolved(next);
      setPairFeedback(`Chính xác! ${cfg.explanation}`);
      if (next.NS && next.NN && next.SS) {
        onTaskComplete('m1-pairs');
      }
    } else {
      onSound('wrong');
      setPairFeedback('Chưa chính xác! Hãy nhìn kỹ tên hai cực đang đối diện nhau và các đường sức từ ở giữa.');
    }
  };

  const pairsDone = pairSolved.NS && pairSolved.NN && pairSolved.SS;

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

      <div className="mb-7">
        <div className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
          Nhiệm vụ 1 · {mission.zoneLabel}
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
          {mission.title}
        </h2>
        <p className="mt-1.5 text-sm text-slate-300">{mission.objective}</p>
      </div>

      {/* Part 1: Sorting drag-and-drop */}
      <div className="mb-8 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white">
              Phần 1: Phân loại vật liệu từ tính
            </h3>
            <p className="text-xs text-slate-400">
              Kéo thả (hoặc chạm chọn vật rồi chạm vào khay) để phân loại các vật bị nam châm hút và không bị hút.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
            {Object.keys(placed).length}/{SORTING_ITEMS.length} vật thể
          </span>
        </div>

        {/* Item pool */}
        {remainingItems.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2.5 rounded-xl border border-dashed border-slate-600/80 bg-[#071022]/70 p-4">
            {remainingItems.map((item) => {
              const selected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={() => setDraggedId(item.id)}
                  onDragEnd={() => setDraggedId(null)}
                  onClick={() => {
                    onSound('snap');
                    setSelectedItemId(selected ? null : item.id);
                  }}
                  className={`rounded-lg border px-3.5 py-2 text-left text-sm font-medium transition cursor-grab active:cursor-grabbing ${
                    selected
                      ? 'border-cyan-300 bg-cyan-500/25 text-white ring-2 ring-cyan-400/40'
                      : 'border-slate-600 bg-slate-800/80 text-slate-100 hover:border-cyan-400'
                  }`}
                >
                  <div>{item.name}</div>
                  <div className="text-[11px] text-slate-400">{item.material}</div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-sm font-medium text-emerald-200">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <span>Xuất sắc! Bạn đã phân loại chính xác toàn bộ {SORTING_ITEMS.length} vật thể.</span>
          </div>
        )}

        {/* Two drop trays */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (draggedId) tryPlaceItem(draggedId, 'magnetic');
            }}
            onClick={() => {
              if (selectedItemId) tryPlaceItem(selectedItemId, 'magnetic');
            }}
            className={`min-h-[130px] rounded-xl border-2 border-dashed p-4 transition ${
              selectedItemId || draggedId
                ? 'cursor-pointer border-cyan-400/70 bg-cyan-950/25 hover:bg-cyan-950/40'
                : 'border-cyan-500/35 bg-[#081329]'
            }`}
          >
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-cyan-300">
              <Magnet className="h-4 w-4" />
              <span>Bị nam châm hút</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {magneticItems.map((it) => (
                <span
                  key={it.id}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200"
                >
                  <CheckCircle2 className="h-3 w-3" /> {it.name}
                </span>
              ))}
              {magneticItems.length === 0 && (
                <span className="text-xs text-slate-500">Thả hoặc chạm để đặt vật vào đây...</span>
              )}
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (draggedId) tryPlaceItem(draggedId, 'non');
            }}
            onClick={() => {
              if (selectedItemId) tryPlaceItem(selectedItemId, 'non');
            }}
            className={`min-h-[130px] rounded-xl border-2 border-dashed p-4 transition ${
              selectedItemId || draggedId
                ? 'cursor-pointer border-indigo-400/70 bg-indigo-950/25 hover:bg-indigo-950/40'
                : 'border-slate-600/70 bg-[#081329]'
            }`}
          >
            <div className="mb-2 text-sm font-bold text-slate-200">
              Không bị nam châm hút
            </div>
            <div className="flex flex-wrap gap-2">
              {nonMagneticItems.map((it) => (
                <span
                  key={it.id}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200"
                >
                  <CheckCircle2 className="h-3 w-3" /> {it.name}
                </span>
              ))}
              {nonMagneticItems.length === 0 && (
                <span className="text-xs text-slate-500">Thả hoặc chạm để đặt vật vào đây...</span>
              )}
            </div>
          </div>
        </div>

        {sortFeedback && (
          <div
            className={`mt-3 flex items-start gap-2 rounded-lg px-3.5 py-2.5 text-sm ${
              sortFeedback.ok
                ? 'bg-emerald-500/10 text-emerald-200'
                : 'bg-rose-500/10 text-rose-200'
            }`}
          >
            {sortFeedback.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{sortFeedback.text}</span>
          </div>
        )}
      </div>

      {/* Part 2: Observe Two Magnets Interacting */}
      <div className="mb-8 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-white">
              Phần 2: Tương tác giữa hai nam châm
            </h3>
            <p className="text-xs text-slate-400">
              Chọn từng trường hợp, quan sát hai cực đối diện nhau và xác định chúng hút nhau hay đẩy nhau.
            </p>
          </div>
          <span className="font-mono text-xs text-cyan-300 tabular-nums">
            {Object.values(pairSolved).filter(Boolean).length}/3 trường hợp
          </span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {(['NS', 'NN', 'SS'] as PairCase[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                onSound('snap');
                setActivePair(key);
                setPairFeedback(null);
              }}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                activePair === key
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
              }`}
            >
              {pairSolved[key] && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
              <span>{PAIR_CONFIGS[key].label}</span>
            </button>
          ))}
        </div>

        <MagneticSimStage
          magnets={PAIR_CONFIGS[activePair].magnets}
          showFieldLines={true}
          showIronFilings={false}
          allowDragMagnet={false}
          allowDragCompass={false}
          showCompassReadout={false}
          heightClass="h-[270px] sm:h-[310px]"
        />

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-200">
            Hai thanh nam châm này sẽ:
          </span>
          <button
            type="button"
            onClick={() => handlePairAnswer('attract')}
            className="rounded-lg border border-emerald-400/50 bg-emerald-950/30 px-4 py-2 text-sm font-semibold text-emerald-200 hover:bg-emerald-900/50"
          >
            Hút nhau
          </button>
          <button
            type="button"
            onClick={() => handlePairAnswer('repel')}
            className="rounded-lg border border-rose-400/50 bg-rose-950/30 px-4 py-2 text-sm font-semibold text-rose-200 hover:bg-rose-900/50"
          >
            Đẩy nhau
          </button>
        </div>

        {pairFeedback && (
          <div className="mt-3 rounded-lg bg-slate-900/80 px-4 py-2.5 text-sm text-cyan-200">
            {pairFeedback}
          </div>
        )}
      </div>

      {/* Part 3: Quiz questions */}
      <div>
        <h3 className="mb-3 text-lg font-bold text-white">
          Phần 3: Câu hỏi kiểm tra nhanh
        </h3>
        {!sortingDone || !pairsDone ? (
          <div className="mb-4 rounded-lg border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            Gợi ý: Bạn cần hoàn thành cả Phần 1 (phân loại vật thể) và Phần 2 (3 cặp tương tác nam châm) để mở nút nhận manh mối.
          </div>
        ) : null}
        <QuizPanel
          questions={mission.questions}
          answeredCorrectMap={correctQuestions}
          onAnswer={onAnswer}
          completeButtonLabel="Hoàn thành & nhận manh mối 1"
          onAllComplete={sortingDone && pairsDone ? onCompleteMission : undefined}
        />
      </div>
    </section>
  );
};
