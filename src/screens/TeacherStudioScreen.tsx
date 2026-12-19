import React, { useState } from 'react';
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Unlock,
  CheckCircle2,
} from 'lucide-react';
import { DEFAULT_CONTENT_SET } from '../data/defaultContent';
import { GameContentSet, MissionId } from '../data/types';

interface TeacherStudioScreenProps {
  contentSets: GameContentSet[];
  activeSetId: string;
  unlockedAllByTeacher: boolean;
  onSelectSet: (setId: string) => void;
  onSaveSet: (updated: GameContentSet) => void;
  onCreateSet: (name: string) => void;
  onDeleteSet: (setId: string) => void;
  onResetDefault: () => void;
  onToggleUnlockAll: () => void;
  onBack: () => void;
}

export const TeacherStudioScreen: React.FC<TeacherStudioScreenProps> = ({
  contentSets,
  activeSetId,
  unlockedAllByTeacher,
  onSelectSet,
  onSaveSet,
  onCreateSet,
  onDeleteSet,
  onResetDefault,
  onToggleUnlockAll,
  onBack,
}) => {
  const activeSet =
    contentSets.find((s) => s.id === activeSetId) || DEFAULT_CONTENT_SET;
  const [draft, setDraft] = useState<GameContentSet>(
    JSON.parse(JSON.stringify(activeSet))
  );
  const [selectedMissionId, setSelectedMissionId] = useState<MissionId>(1);
  const [newSetName, setNewSetName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSwitchSet = (id: string) => {
    const found = contentSets.find((s) => s.id === id);
    if (!found) return;
    onSelectSet(id);
    setDraft(JSON.parse(JSON.stringify(found)));
    setSavedNotice(false);
  };

  const handleSave = () => {
    const next: GameContentSet = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    onSaveSet(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const currentMission = draft.missions[selectedMissionId];

  const updateQuestionField = (
    qIdx: number,
    field: 'question' | 'explanation' | 'correctIndex',
    value: string | number
  ) => {
    setDraft((prev) => {
      const copy: GameContentSet = JSON.parse(JSON.stringify(prev));
      const q = copy.missions[selectedMissionId].questions[qIdx];
      if (field === 'correctIndex') {
        q.correctIndex = Number(value);
      } else {
        q[field] = String(value);
      }
      return copy;
    });
  };

  const updateOption = (qIdx: number, optIdx: number, value: string) => {
    setDraft((prev) => {
      const copy: GameContentSet = JSON.parse(JSON.stringify(prev));
      copy.missions[selectedMissionId].questions[qIdx].options[optIdx] = value;
      return copy;
    });
  };

  const updateClue = (field: 'codeChar' | 'hint', value: string) => {
    setDraft((prev) => {
      const copy: GameContentSet = JSON.parse(JSON.stringify(prev));
      copy.missions[selectedMissionId].clue[field] =
        field === 'codeChar' ? value.toUpperCase().slice(0, 3) : value;
      return copy;
    });
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-7 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại bản đồ</span>
      </button>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold tracking-wider text-indigo-300 uppercase">
            Khu vực dành cho giáo viên
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Chỉnh sửa câu hỏi, manh mối & bộ đề lớp học
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Mọi chỉnh sửa được lưu trực tiếp trong trình duyệt (localStorage) — không cần đăng nhập.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleUnlockAll}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold transition ${
              unlockedAllByTeacher
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-600 bg-slate-900/70 text-slate-200 hover:border-cyan-400'
            }`}
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>
              {unlockedAllByTeacher
                ? 'Đang mở khóa tất cả (Chế độ trình chiếu)'
                : 'Mở khóa tất cả nhiệm vụ để trình chiếu'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Lưu thay đổi</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-2.5 text-sm font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>Đã lưu bộ câu hỏi “{draft.name}” thành công!</span>
        </div>
      )}

      {/* Manage Class Question Sets */}
      <div className="mb-6 rounded-2xl border border-slate-700/80 bg-[#0b1730] p-5">
        <h3 className="text-sm font-bold text-white">
          Quản lý bộ câu hỏi theo lớp học
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <select
            value={activeSetId}
            onChange={(e) => handleSwitchSet(e.target.value)}
            className="min-w-[240px] rounded-lg border border-slate-600 bg-[#071022] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
          >
            {contentSets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={newSetName}
            onChange={(e) => setNewSetName(e.target.value)}
            placeholder="Tên bộ đề mới (VD: Lớp 7B)"
            className="rounded-lg border border-slate-600 bg-[#071022] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />

          <button
            type="button"
            onClick={() => {
              if (!newSetName.trim()) return;
              onCreateSet(newSetName.trim());
              setNewSetName('');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/40"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tạo bộ mới</span>
          </button>

          {activeSetId !== DEFAULT_CONTENT_SET.id && (
            <button
              type="button"
              onClick={() => onDeleteSet(activeSetId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa bộ này</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onResetDefault();
              setDraft(JSON.parse(JSON.stringify(DEFAULT_CONTENT_SET)));
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-slate-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Khôi phục mặc định</span>
          </button>
        </div>

        {/* Final Password & Hint */}
        <div className="mt-4 grid gap-4 border-t border-slate-700/70 pt-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-300">
              Mật mã cánh cửa cuối cùng
            </label>
            <input
              type="text"
              value={draft.finalPassword}
              onChange={(e) =>
                setDraft({ ...draft, finalPassword: e.target.value.toUpperCase() })
              }
              className="mt-1 w-full rounded-lg border border-slate-600 bg-[#071022] px-3 py-2 font-mono text-sm font-bold text-cyan-300 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-300">
              Gợi ý mật mã cuối cùng
            </label>
            <input
              type="text"
              value={draft.finalPasswordHint}
              onChange={(e) =>
                setDraft({ ...draft, finalPasswordHint: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-600 bg-[#071022] px-3 py-2 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Mission Selector Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {([1, 2, 3, 4, 5] as MissionId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedMissionId(id)}
            className={`rounded-lg border px-4 py-2 text-xs font-bold transition ${
              selectedMissionId === id
                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                : 'border-slate-700 bg-[#0b1730] text-slate-300 hover:border-slate-500'
            }`}
          >
            Nhiệm vụ {id}: {draft.missions[id].shortTitle}
          </button>
        ))}
      </div>

      {/* Edit Clue for Selected Mission */}
      <div className="mb-6 rounded-xl border border-indigo-400/30 bg-[#0b1730] p-5">
        <div className="mb-3 text-sm font-bold text-indigo-200">
          Manh mối nhận được sau Nhiệm vụ {selectedMissionId}
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="text-xs text-slate-400">Ký hiệu mật mã</label>
            <input
              type="text"
              value={currentMission.clue.codeChar}
              onChange={(e) => updateClue('codeChar', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-[#071022] px-3 py-2 font-mono text-lg font-bold text-cyan-300"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="text-xs text-slate-400">Lời gợi ý manh mối</label>
            <input
              type="text"
              value={currentMission.clue.hint}
              onChange={(e) => updateClue('hint', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-[#071022] px-3 py-2 text-sm text-slate-200"
            />
          </div>
        </div>
      </div>

      {/* Edit Questions */}
      <div className="space-y-4">
        {currentMission.questions.map((q, qIdx) => (
          <div
            key={q.id}
            className="rounded-xl border border-slate-700/80 bg-[#0b1730] p-5"
          >
            <div className="mb-3 text-xs font-semibold text-cyan-300">
              Câu hỏi {qIdx + 1}
            </div>
            <label className="text-xs text-slate-400">Nội dung câu hỏi</label>
            <textarea
              rows={2}
              value={q.question}
              onChange={(e) => updateQuestionField(qIdx, 'question', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-[#071022] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {q.options.map((opt, optIdx) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${q.id}`}
                    checked={q.correctIndex === optIdx}
                    onChange={() => updateQuestionField(qIdx, 'correctIndex', optIdx)}
                    className="accent-emerald-400"
                    title="Chọn làm đáp án đúng"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                    className="flex-1 rounded-lg border border-slate-600 bg-[#071022] px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="mt-3">
              <label className="text-xs text-slate-400">
                Giải thích khoa học khi học sinh trả lời đúng
              </label>
              <textarea
                rows={2}
                value={q.explanation}
                onChange={(e) => updateQuestionField(qIdx, 'explanation', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-600 bg-[#071022] px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
