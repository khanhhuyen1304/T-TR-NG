import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Link2 } from 'lucide-react';
import { MissionConfig } from '../../data/types';
import { QuizPanel } from '../../components/QuizPanel';

interface Mission5ScreenProps {
  mission: MissionConfig;
  correctQuestions: Record<string, boolean>;
  completedTasks: Record<string, boolean>;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onTaskComplete: (taskId: string) => void;
  onCompleteMission: () => void;
  onBack: () => void;
  onSound: (type: 'correct' | 'wrong' | 'snap') => void;
}

const MATCH_PAIRS = [
  {
    id: 'pair-1',
    term: 'Từ trường',
    def: 'Vùng không gian xung quanh nam châm (hoặc dòng điện) có tác dụng lực từ lên kim nam châm',
  },
  {
    id: 'pair-2',
    term: 'Kim la bàn',
    def: 'Thiết bị dùng để nhận biết sự tồn tại và xác định hướng của từ trường tại một vị trí',
  },
  {
    id: 'pair-3',
    term: 'Đường sức từ',
    def: 'Những đường cong mô tả từ trường, bên ngoài nam châm đi từ cực Bắc (N) sang cực Nam (S)',
  },
  {
    id: 'pair-4',
    term: 'Hình ảnh mạt sắt',
    def: 'Hình ảnh trực quan sự phân bố từ trường quanh nam châm, tụ dày nhất ở hai cực',
  },
];

const SHUFFLED_DEFS = [MATCH_PAIRS[2], MATCH_PAIRS[0], MATCH_PAIRS[3], MATCH_PAIRS[1]];

export const Mission5Screen: React.FC<Mission5ScreenProps> = ({
  mission,
  correctQuestions,
  completedTasks,
  onAnswer,
  onTaskComplete,
  onCompleteMission,
  onBack,
  onSound,
}) => {
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>(() =>
    completedTasks['m5-match'] ? MATCH_PAIRS.map((p) => p.id) : []
  );
  const [matchMsg, setMatchMsg] = useState<string | null>(null);

  const handleSelectDef = (defPairId: string) => {
    if (matchedIds.includes(defPairId)) return;
    if (!selectedTermId) {
      setMatchMsg('Hãy chọn một khái niệm ở cột bên trái trước nhé!');
      return;
    }

    if (selectedTermId === defPairId) {
      onSound('correct');
      const next = [...matchedIds, defPairId];
      setMatchedIds(next);
      setSelectedTermId(null);
      setMatchMsg('Ghép cặp chính xác!');
      if (next.length === MATCH_PAIRS.length) {
        onTaskComplete('m5-match');
      }
    } else {
      onSound('wrong');
      setMatchMsg('Chưa khớp! Hãy đọc kỹ mô tả khoa học và thử lại nhé.');
    }
  };

  const matchDone = matchedIds.length === MATCH_PAIRS.length;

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
          Nhiệm vụ 5 · {mission.zoneLabel}
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
          {mission.title}
        </h2>
        <p className="mt-1.5 text-sm text-slate-300">{mission.objective}</p>
      </div>

      {/* Matching Concept Challenge */}
      <div className="mb-8 rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-cyan-400" />
            <div>
              <h3 className="text-lg font-bold text-white">
                Phần 1: Ghép nối khái niệm khoa học
              </h3>
              <p className="text-xs text-slate-400">
                Chọn khái niệm ở cột trái rồi chọn mô tả tương ứng ở cột phải.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-cyan-300 tabular-nums">
            {matchedIds.length}/{MATCH_PAIRS.length} cặp
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2.5">
            {MATCH_PAIRS.map((p) => {
              const matched = matchedIds.includes(p.id);
              const selected = selectedTermId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => {
                    onSound('snap');
                    setSelectedTermId(selected ? null : p.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${
                    matched
                      ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
                      : selected
                      ? 'border-cyan-300 bg-cyan-500/25 text-white ring-2 ring-cyan-400/40'
                      : 'border-slate-700 bg-slate-900/60 text-slate-100 hover:border-cyan-400'
                  }`}
                >
                  <span>{p.term}</span>
                  {matched && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {SHUFFLED_DEFS.map((p) => {
              const matched = matchedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={matched}
                  onClick={() => handleSelectDef(p.id)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs leading-relaxed transition ${
                    matched
                      ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-indigo-400 hover:bg-indigo-950/30'
                  }`}
                >
                  {p.def}
                </button>
              );
            })}
          </div>
        </div>

        {matchMsg && (
          <div className="mt-3 rounded-lg bg-slate-900/80 px-4 py-2 text-sm text-cyan-200">
            {matchMsg}
          </div>
        )}
      </div>

      {/* Comprehensive Questions (MC, True/False, Visual) */}
      <div>
        <h3 className="mb-3 text-lg font-bold text-white">
          Phần 2: Câu hỏi tổng hợp & vận dụng
        </h3>
        {!matchDone && (
          <div className="mb-4 rounded-lg border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            Hãy ghép đúng 4 cặp khái niệm ở Phần 1 để mở nút nhận manh mối cuối cùng.
          </div>
        )}
        <QuizPanel
          questions={mission.questions}
          answeredCorrectMap={correctQuestions}
          onAnswer={onAnswer}
          completeButtonLabel="Hoàn thành & nhận manh mối cuối"
          onAllComplete={matchDone ? onCompleteMission : undefined}
        />
      </div>
    </section>
  );
};
