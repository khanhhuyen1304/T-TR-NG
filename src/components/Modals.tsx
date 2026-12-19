import React from 'react';
import { X, Volume2, VolumeX, KeyRound, Lock, ArrowRight, Compass } from 'lucide-react';
import { AudioSettings } from '../utils/audio';
import { GameContentSet, MissionClue, MissionId } from '../data/types';

export const GuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
    <div className="w-full max-w-xl rounded-2xl border border-cyan-500/35 bg-[#0b1730] p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Compass className="h-5 w-5 text-cyan-400" />
          <h3 className="text-xl font-bold text-white">Hướng dẫn khám phá</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Đóng hướng dẫn"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <ol className="mt-5 space-y-3 text-sm leading-relaxed text-slate-300">
        <li className="flex gap-3">
          <span className="font-mono font-bold text-cyan-400">01.</span>
          <span>
            Trên bản đồ phòng thí nghiệm có <strong className="text-white">5 nhiệm vụ</strong> được mở khóa lần lượt sau khi hoàn thành nhiệm vụ trước đó.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="font-mono font-bold text-cyan-400">02.</span>
          <span>
            Trong các mô phỏng 2D, hãy <strong className="text-white">kéo thả thanh nam châm hoặc kim la bàn</strong> để quan sát sự thay đổi của hướng kim và bật/tắt đường sức từ, hình ảnh mạt sắt.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="font-mono font-bold text-cyan-400">03.</span>
          <span>
            Mỗi nhiệm vụ hoàn thành sẽ mở khóa <strong className="text-white">1 chữ cái manh mối</strong> được lưu trong “Túi manh mối”.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="font-mono font-bold text-cyan-400">04.</span>
          <span>
            Khi thu thập đủ 5 manh mối, hãy sắp xếp đúng thứ tự và nhập mật mã để <strong className="text-white">mở cánh cửa khôi phục phòng thí nghiệm</strong>.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="font-mono font-bold text-cyan-400">05.</span>
          <span>
            Giáo viên có thể nhấn mục <strong className="text-white">“Giáo viên”</strong> trên thanh công cụ để chỉnh sửa câu hỏi, đáp án, manh mối hoặc tạo bộ đề riêng cho từng lớp.
          </span>
        </li>
      </ol>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400"
        >
          Đã hiểu, bắt đầu thôi!
        </button>
      </div>
    </div>
  </div>
);

export const AudioModal: React.FC<{
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
  onTest: () => void;
  onClose: () => void;
}> = ({ settings, onChange, onTest, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-2xl border border-indigo-400/35 bg-[#0b1730] p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          {settings.enabled ? (
            <Volume2 className="h-5 w-5 text-indigo-300" />
          ) : (
            <VolumeX className="h-5 w-5 text-slate-400" />
          )}
          <h3 className="text-lg font-bold text-white">Cài đặt âm thanh</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Đóng cài đặt âm thanh"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-5 space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3">
          <span className="text-sm font-medium text-slate-200">Hiệu ứng âm thanh đúng / sai</span>
          <button
            type="button"
            onClick={() => onChange({ ...settings, enabled: !settings.enabled })}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              settings.enabled
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-700 text-slate-300'
            }`}
          >
            {settings.enabled ? 'Đang bật' : 'Đã tắt'}
          </button>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
            <span>Âm lượng</span>
            <span className="font-mono tabular-nums">{Math.round(settings.volume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.volume}
            disabled={!settings.enabled}
            onChange={(e) => onChange({ ...settings, volume: parseFloat(e.target.value) })}
            className="w-full accent-cyan-400 disabled:opacity-40"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          disabled={!settings.enabled}
          onClick={onTest}
          className="rounded-lg border border-slate-600 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400 disabled:opacity-40"
        >
          Nghe thử âm thanh
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-cyan-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-400"
        >
          Lưu & đóng
        </button>
      </div>
    </div>
  </div>
);

export const ClueBagModal: React.FC<{
  content: GameContentSet;
  collectedClues: MissionId[];
  onClose: () => void;
}> = ({ content, collectedClues, onClose }) => {
  const ids: MissionId[] = [1, 2, 3, 4, 5];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-indigo-400/35 bg-[#0b1730] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-indigo-300" />
            <h3 className="text-xl font-bold text-white">
              Túi manh mối ({collectedClues.length}/5)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng túi manh mối"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-400">
          Gợi ý mật mã cuối: {content.finalPasswordHint}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-5">
          {ids.map((id) => {
            const clue = content.missions[id].clue;
            const unlocked = collectedClues.includes(id);
            return (
              <div
                key={id}
                className={`flex flex-col items-center rounded-xl border p-4 text-center ${
                  unlocked
                    ? 'border-cyan-400/60 bg-cyan-950/30'
                    : 'border-slate-700 bg-slate-900/50 opacity-75'
                }`}
              >
                <span className="text-[11px] font-medium text-slate-400">
                  Vị trí {clue.orderNumber}
                </span>
                <div
                  className={`my-2.5 flex h-12 w-12 items-center justify-center rounded-xl font-mono text-2xl font-bold ${
                    unlocked
                      ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {unlocked ? clue.codeChar : <Lock className="h-5 w-5" />}
                </div>
                <div className="text-xs font-semibold text-slate-200">
                  NV {id}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 space-y-2 border-t border-slate-700/70 pt-4">
          {ids.map((id) => {
            const clue = content.missions[id].clue;
            const unlocked = collectedClues.includes(id);
            if (!unlocked) return null;
            return (
              <div key={id} className="text-xs text-slate-300">
                <strong className="text-cyan-300">
                  Mảnh {clue.orderNumber} (“{clue.codeChar}”):
                </strong>{' '}
                {clue.hint}
              </div>
            );
          })}
          {collectedClues.length === 0 && (
            <div className="text-center text-sm text-slate-400">
              Chưa thu thập được manh mối nào. Hãy hoàn thành Nhiệm vụ 1 để nhận manh mối đầu tiên!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ClueUnlockedModal: React.FC<{
  clue: MissionClue;
  onContinue: () => void;
}> = ({ clue, onContinue }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
    <div className="animate-clue-pop w-full max-w-md rounded-2xl border border-cyan-400/60 bg-gradient-to-b from-[#0e2447] to-[#0a162e] p-7 text-center shadow-2xl shadow-cyan-500/20">
      <div className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
        Hoàn thành nhiệm vụ {clue.missionId}!
      </div>
      <h3 className="mt-2 text-2xl font-extrabold text-white">
        Bạn đã nhận được manh mối!
      </h3>

      <div className="mx-auto my-6 flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-cyan-300 bg-cyan-400/15 font-mono text-5xl font-extrabold text-cyan-200 shadow-[0_0_35px_rgba(34,211,238,0.3)]">
        {clue.codeChar}
      </div>

      <div className="rounded-xl border border-cyan-500/25 bg-[#071329]/80 p-3.5 text-sm text-slate-200">
        <div className="font-semibold text-cyan-300">
          Vị trí thứ {clue.orderNumber} trong mật mã bí mật
        </div>
        <p className="mt-1 text-xs text-slate-300">{clue.hint}</p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
      >
        <span>Quay về bản đồ nhiệm vụ</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  </div>
);
