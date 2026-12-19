import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { QuizQuestion } from '../data/types';
import { MagneticSimStage } from './MagneticSimStage';

interface QuizPanelProps {
  questions: QuizQuestion[];
  answeredCorrectMap: Record<string, boolean>;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onAllComplete?: () => void;
  completeButtonLabel?: string;
}

const VisualDiagram: React.FC<{ visualType?: QuizQuestion['visualType'] }> = ({
  visualType,
}) => {
  if (!visualType) return null;

  if (visualType === 'iron-filings') {
    return (
      <div className="mb-4">
        <MagneticSimStage
          magnets={[{ id: 'vis-1', x: 400, y: 230, angle: 0, length: 200, height: 52, strength: 1.1 }]}
          showFieldLines={false}
          showIronFilings={true}
          allowDragMagnet={false}
          allowDragCompass={false}
          showCompassReadout={false}
          heightClass="h-[220px]"
        />
        <p className="mt-1.5 text-center text-xs text-slate-400">
          Hình ảnh thí nghiệm: Mạt sắt rắc xung quanh thanh nam châm thẳng
        </p>
      </div>
    );
  }

  if (visualType === 'like-poles') {
    return (
      <div className="mb-4">
        <MagneticSimStage
          magnets={[
            { id: 'vis-l', x: 255, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
            { id: 'vis-r', x: 545, y: 230, angle: Math.PI, length: 165, height: 48, strength: 1 },
          ]}
          showFieldLines={true}
          showIronFilings={false}
          allowDragMagnet={false}
          allowDragCompass={false}
          showCompassReadout={false}
          heightClass="h-[220px]"
        />
        <p className="mt-1.5 text-center text-xs text-slate-400">
          Hai thanh nam châm đặt hai cực Bắc (N) quay vào nhau
        </p>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <MagneticSimStage
        magnets={[{ id: 'vis-f', x: 400, y: 230, angle: 0, length: 200, height: 52, strength: 1.1 }]}
        showFieldLines={true}
        showIronFilings={false}
        allowDragMagnet={false}
        allowDragCompass={false}
        showCompassReadout={false}
        heightClass="h-[220px]"
      />
    </div>
  );
};

export const QuizPanel: React.FC<QuizPanelProps> = ({
  questions,
  answeredCorrectMap,
  onAnswer,
  onAllComplete,
  completeButtonLabel = 'Nhận manh mối',
}) => {
  const [selectedByQ, setSelectedByQ] = useState<Record<string, number>>({});

  const allCorrect = questions.every((q) => Boolean(answeredCorrectMap[q.id]));

  const handleChoose = (q: QuizQuestion, idx: number) => {
    // Prevent re-clicking an already solved question
    if (answeredCorrectMap[q.id]) return;
    setSelectedByQ((prev) => ({ ...prev, [q.id]: idx }));
    onAnswer(q.id, idx === q.correctIndex);
  };

  return (
    <div className="space-y-5">
      {questions.map((q, qIndex) => {
        const solved = Boolean(answeredCorrectMap[q.id]);
        const selectedIdx = solved ? q.correctIndex : selectedByQ[q.id];
        const hasAttempt = selectedIdx !== undefined;
        const isWrongAttempt = hasAttempt && !solved;

        return (
          <div
            key={q.id}
            className={`rounded-xl border p-5 transition-colors ${
              solved
                ? 'border-emerald-500/40 bg-emerald-950/20'
                : 'border-slate-700/80 bg-[#0d1c38]/80'
            }`}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-medium text-cyan-300">
                  Câu hỏi {qIndex + 1} / {questions.length}
                  {q.kind === 'true-false' ? ' · Đúng / Sai' : q.kind === 'visual' ? ' · Quan sát hình ảnh' : ''}
                </div>
                <h4 className="text-base font-semibold leading-snug text-slate-100">
                  {q.question}
                </h4>
              </div>
              {solved && (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Chính xác
                </span>
              )}
            </div>

            {q.visualType && <VisualDiagram visualType={q.visualType} />}

            <div className={`grid gap-2.5 ${q.options.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
              {q.options.map((opt, optIdx) => {
                const isSelected = selectedIdx === optIdx;
                const isThisCorrect = solved && optIdx === q.correctIndex;
                const isThisWrong = isWrongAttempt && isSelected;

                let btnStyle =
                  'border-slate-700 bg-slate-900/60 text-slate-200 hover:border-cyan-400/60 hover:bg-slate-800/80';
                if (isThisCorrect) {
                  btnStyle =
                    'border-emerald-400/70 bg-emerald-500/15 text-emerald-100';
                } else if (isThisWrong) {
                  btnStyle =
                    'border-rose-400/70 bg-rose-500/15 text-rose-100';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleChoose(q, optIdx)}
                    disabled={solved}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${btnStyle} ${
                      solved ? 'cursor-default' : ''
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-xs font-bold">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {hasAttempt && (
              <div
                className={`mt-3.5 flex items-start gap-2.5 rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                  solved
                    ? 'bg-emerald-500/10 text-emerald-200'
                    : 'bg-rose-500/10 text-rose-200'
                }`}
              >
                {solved ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <p>
                  {solved
                    ? q.explanation
                    : 'Chưa chính xác! Hãy quan sát lại mô phỏng hoặc đọc kỹ câu hỏi rồi chọn đáp án khác nhé.'}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {onAllComplete && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="text-sm text-slate-400 tabular-nums">
            Đã trả lời đúng:{' '}
            <strong className="text-slate-100">
              {questions.filter((q) => answeredCorrectMap[q.id]).length}/{questions.length}
            </strong>{' '}
            câu
          </div>
          <button
            type="button"
            disabled={!allCorrect}
            onClick={onAllComplete}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
          >
            <span>{completeButtonLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
