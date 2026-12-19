import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Trophy,
  BookOpen,
  Clock,
  Award,
  KeyRound,
  FlaskConical,
} from 'lucide-react';
import { GameContentSet, GameProgress, LeaderboardEntry, MissionId } from '../data/types';
import { formatDuration } from '../utils/storage';

interface SummaryScreenProps {
  content: GameContentSet;
  progress: GameProgress;
  leaderboard: LeaderboardEntry[];
  onSaveToLeaderboard: (groupName: string, className: string) => void;
  onReplay: () => void;
  onOpenSandbox: () => void;
}

const TAKEAWAYS = [
  {
    title: 'Nam châm & hai cực',
    body: 'Mỗi thanh nam châm luôn có hai cực Bắc (N, đỏ) và Nam (S, xanh). Nam châm hút các vật liệu từ (sắt, thép, niken, coban). Hai cực cùng tên đẩy nhau, hai cực khác tên hút nhau.',
  },
  {
    title: 'Từ trường & cách nhận biết',
    body: 'Từ trường tồn tại trong không gian xung quanh nam châm (và dòng điện). Ta nhận biết sự tồn tại của từ trường nhờ lực từ tác dụng lên kim nam châm thử (như kim la bàn).',
  },
  {
    title: 'Kim la bàn trong từ trường',
    body: 'Kim la bàn là một nam châm nhỏ quay tự do. Tại mỗi vị trí quanh nam châm, kim la bàn sẽ xoay theo đúng hướng của từ trường tại vị trí đó.',
  },
  {
    title: 'Đường sức từ',
    body: 'Đường sức từ là các đường cong không cắt nhau mô tả từ trường. Ở bên ngoài thanh nam châm, đường sức từ luôn có chiều đi ra từ cực Bắc (N) và đi vào cực Nam (S).',
  },
  {
    title: 'Hình ảnh mạt sắt (từ phổ)',
    body: 'Mạt sắt tụ dày đặc nhất ở hai cực nam châm, cho biết từ trường ở hai cực mạnh nhất. Khác với đường sức từ, hình ảnh mạt sắt không có mũi tên chỉ chiều.',
  },
];

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  content,
  progress,
  leaderboard,
  onSaveToLeaderboard,
  onReplay,
  onOpenSandbox,
}) => {
  const [groupInput, setGroupInput] = useState(progress.activeGroupName || 'Nhóm Newton');
  const [classInput, setClassInput] = useState('7A');
  const [savedEntry, setSavedEntry] = useState(false);

  const missionIds: MissionId[] = [1, 2, 3, 4, 5];
  const totalQuestions =
    missionIds.reduce((sum, id) => sum + content.missions[id].questions.length, 0);
  const correctCount = Object.values(progress.correctQuestions).filter(Boolean).length;
  const elapsedSec = Math.max(
    1,
    Math.floor(((progress.finishedAt ?? Date.now()) - progress.startedAt) / 1000)
  );

  const handleSaveLeaderboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupInput.trim() || savedEntry) return;
    onSaveToLeaderboard(groupInput.trim(), classInput.trim() || 'Chung');
    setSavedEntry(true);
  };

  const sortedBoard = [...leaderboard]
    .sort((a, b) => b.score - a.score || a.elapsedSeconds - b.elapsedSeconds)
    .slice(0, 8);

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-8 lg:px-8">
      {/* Banner */}
      <div className="rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-950/50 via-[#0d1c38] to-indigo-950/60 p-6 sm:p-8">
        <div className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
          Tổng kết hành trình · Bài học: Từ trường
        </div>
        <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-4xl">
          Chúc mừng các nhà khoa học trẻ!
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
          “Muốn giải mã bí mật của từ trường, hãy quan sát, thử nghiệm và vận dụng kiến thức khoa học!”
        </p>

        {/* Stats row */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-700/80 bg-[#071022]/75 p-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Nhiệm vụ hoàn thành
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
              {progress.completedMissions.length}/5
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#071022]/75 p-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Award className="h-3.5 w-3.5 text-cyan-400" />
              Câu trả lời đúng
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-cyan-300 tabular-nums">
              {correctCount}/{totalQuestions}
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#071022]/75 p-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <KeyRound className="h-3.5 w-3.5 text-indigo-400" />
              Điểm số
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-indigo-300 tabular-nums">
              {progress.score}
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#071022]/75 p-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              Thời gian hoàn thành
            </div>
            <div className="mt-1 font-mono text-2xl font-bold text-amber-300 tabular-nums">
              {formatDuration(elapsedSec)}
            </div>
          </div>
        </div>

        {/* Collected Clues Strip */}
        <div className="mt-6 border-t border-slate-700/70 pt-5">
          <div className="mb-2.5 text-xs font-semibold text-slate-300">
            Mật mã & manh mối đã thu thập:
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {missionIds.map((id) => {
              const clue = content.missions[id].clue;
              const got = progress.collectedClues.includes(id);
              return (
                <div
                  key={id}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    got
                      ? 'border-cyan-400/50 bg-cyan-950/35 text-cyan-100'
                      : 'border-slate-700 bg-slate-900/50 text-slate-500'
                  }`}
                >
                  <span className="font-mono text-base font-extrabold text-cyan-300">
                    {got ? clue.codeChar : '?'}
                  </span>
                  <span>NV {id}</span>
                </div>
              );
            })}
            <span className="ml-2 text-sm text-slate-300">
              → Mật mã khôi phục:{' '}
              <strong className="font-mono text-emerald-300">{content.finalPassword}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Knowledge Summary Section */}
      <div className="mt-8">
        <div className="mb-4 flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-cyan-400" />
          <h3 className="text-xl font-bold text-white">
            Em đã khám phá được gì?
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TAKEAWAYS.map((t, idx) => (
            <div
              key={t.title}
              className="rounded-xl border border-slate-700/80 bg-[#0b1730] p-5"
            >
              <div className="font-mono text-xs font-bold text-cyan-400">
                0{idx + 1}.
              </div>
              <h4 className="mt-1 text-base font-bold text-white">{t.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {t.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Save score & Classroom Leaderboard */}
      <div className="mt-8 rounded-2xl border border-indigo-400/30 bg-[#0b1730] p-6">
        <div className="flex items-center gap-2.5">
          <Trophy className="h-5 w-5 text-amber-400" />
          <h3 className="text-lg font-bold text-white">
            Bảng xếp hạng các nhóm nhà khoa học
          </h3>
        </div>

        {!savedEntry ? (
          <form onSubmit={handleSaveLeaderboard} className="mt-4 flex flex-wrap gap-3">
            <input
              type="text"
              value={groupInput}
              onChange={(e) => setGroupInput(e.target.value)}
              placeholder="Tên nhóm / Học sinh"
              className="min-w-[200px] flex-1 rounded-lg border border-slate-600 bg-[#071022] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            <input
              type="text"
              value={classInput}
              onChange={(e) => setClassInput(e.target.value)}
              placeholder="Lớp (VD: 7A)"
              className="w-28 rounded-lg border border-slate-600 bg-[#071022] px-3.5 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-500 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-400"
            >
              Lưu vào bảng xếp hạng
            </button>
          </form>
        ) : (
          <div className="mt-3 text-sm font-medium text-emerald-300">
            Đã lưu thành tích của “{groupInput}” (Lớp {classInput}) vào thiết bị này!
          </div>
        )}

        {sortedBoard.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-700 text-xs text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Hạng</th>
                  <th className="py-2 pr-3">Nhóm / Học sinh</th>
                  <th className="py-2 pr-3">Lớp</th>
                  <th className="py-2 pr-3 text-right">Điểm</th>
                  <th className="py-2 text-right">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {sortedBoard.map((entry, idx) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold text-amber-300 tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{entry.groupName}</td>
                    <td className="py-2.5 pr-3 text-slate-400">{entry.className}</td>
                    <td className="py-2.5 pr-3 text-right font-mono font-bold text-cyan-300 tabular-nums">
                      {entry.score}
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-400 tabular-nums">
                      {formatDuration(entry.elapsedSeconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-400">
            Chưa có nhóm nào lưu điểm trên thiết bị này. Hãy lưu thành tích đầu tiên của lớp!
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onOpenSandbox}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-[#0d1c38] px-5 py-3 text-sm font-semibold text-cyan-200 hover:border-cyan-400"
        >
          <FlaskConical className="h-4 w-4" />
          <span>Khám phá thêm trong phòng mô phỏng</span>
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Chơi lại từ đầu</span>
        </button>
      </div>
    </section>
  );
};
