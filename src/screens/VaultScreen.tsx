import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  LockOpen,
  XCircle,
} from 'lucide-react';
import { GameContentSet, MissionId } from '../data/types';
import { normalizePassword } from '../utils/storage';
import { ConfettiOverlay } from '../components/ConfettiOverlay';

interface VaultScreenProps {
  content: GameContentSet;
  vaultAlreadyUnlocked: boolean;
  onUnlockSuccess: () => void;
  onOpenClueBag: () => void;
  onGoSummary: () => void;
  onBack: () => void;
  onSound: (type: 'correct' | 'wrong' | 'snap' | 'vault') => void;
}

const VAULT_IMAGE = '/src/assets/images/vault_door_locked_1797648632702.jpg';

export const VaultScreen: React.FC<VaultScreenProps> = ({
  content,
  vaultAlreadyUnlocked,
  onUnlockSuccess,
  onOpenClueBag,
  onGoSummary,
  onBack,
  onSound,
}) => {
  // Build deterministic scrambled order of the 5 clues
  const initialScrambled = useMemo<MissionId[]>(() => [3, 1, 5, 2, 4], []);
  const [clueOrder, setClueOrder] = useState<MissionId[]>(
    vaultAlreadyUnlocked ? [1, 2, 3, 4, 5] : initialScrambled
  );
  const [selectedSwapIdx, setSelectedSwapIdx] = useState<number | null>(null);

  const [finalChoice, setFinalChoice] = useState<number | null>(
    vaultAlreadyUnlocked ? content.finalQuestion.correctIndex : null
  );
  const [passwordInput, setPasswordInput] = useState(
    vaultAlreadyUnlocked ? content.finalPassword : ''
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(vaultAlreadyUnlocked);

  const cluesSortedRight = clueOrder.every(
    (mId, idx) => content.missions[mId].clue.orderNumber === idx + 1
  );
  const finalQuestionRight = finalChoice === content.finalQuestion.correctIndex;

  const handleTileClick = (idx: number) => {
    if (unlocked) return;
    onSound('snap');
    if (selectedSwapIdx === null) {
      setSelectedSwapIdx(idx);
    } else if (selectedSwapIdx === idx) {
      setSelectedSwapIdx(null);
    } else {
      const next = [...clueOrder];
      const temp = next[selectedSwapIdx];
      next[selectedSwapIdx] = next[idx];
      next[idx] = temp;
      setClueOrder(next);
      setSelectedSwapIdx(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlocked) return;

    if (!cluesSortedRight) {
      onSound('wrong');
      setErrorMsg('Hãy sắp xếp lại 5 thẻ manh mối theo đúng thứ tự (Vị trí 1 → 5) bằng cách nhấn vào 2 thẻ để đổi chỗ nhé!');
      return;
    }

    if (!finalQuestionRight) {
      onSound('wrong');
      setErrorMsg('Câu hỏi tổng hợp chưa chính xác. Hãy đọc kỹ lại kiến thức về từ trường và đường sức từ rồi thử lại nhé!');
      return;
    }

    const entered = normalizePassword(passwordInput);
    const expected = normalizePassword(content.finalPassword);
    if (!entered || entered !== expected) {
      onSound('wrong');
      setErrorMsg('Mật mã chưa đúng! Hãy xem lại 5 manh mối trong Túi manh mối và ghép đúng theo thứ tự từ 1 đến 5.');
      return;
    }

    // Success! Trigger vault opening animation + sound + confetti
    setErrorMsg(null);
    setUnlocked(true);
    onSound('vault');
    onUnlockSuccess();
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-7 lg:px-8">
      <ConfettiOverlay active={unlocked} />

      <button
        type="button"
        onClick={onBack}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại bản đồ</span>
      </button>

      {/* Vault Door Hero Frame with Opening Animation */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#07132a] shadow-2xl">
        <div className="relative h-[260px] w-full overflow-hidden sm:h-[320px]">
          {/* Illuminated interior revealed when unlocked */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-cyan-900 via-indigo-950 to-[#071022] px-6 text-center transition-opacity duration-700 ${
              unlocked ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300 ring-2 ring-emerald-400/50">
              <LockOpen className="h-8 w-8" />
            </div>
            <div className="text-xs font-bold tracking-wider text-emerald-300 uppercase">
              Hệ thống từ trường đã khôi phục
            </div>
            <h2 className="mt-2 max-w-2xl text-xl font-extrabold text-white sm:text-3xl">
              CHÚC MỪNG! CÁC NHÀ KHOA HỌC TRẺ ĐÃ GIẢI MÃ THÀNH CÔNG BÍ MẬT CỦA TỪ TRƯỜNG!
            </h2>
            <button
              type="button"
              onClick={onGoSummary}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg hover:bg-emerald-300"
            >
              <span>Xem tổng kết kiến thức & bảng xếp hạng</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Left & Right splitting vault panels */}
          <div
            className={`absolute inset-y-0 left-0 w-1/2 overflow-hidden transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              unlocked ? '-translate-x-full' : 'translate-x-0'
            }`}
          >
            <img
              src={VAULT_IMAGE}
              alt="Cánh cửa phòng thí nghiệm đang bị khóa"
              referrerPolicy="no-referrer"
              className="h-full w-[200%] max-w-none object-cover object-left"
            />
          </div>
          <div
            className={`absolute inset-y-0 right-0 w-1/2 overflow-hidden transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              unlocked ? 'translate-x-full' : 'translate-x-0'
            }`}
          >
            <img
              src={VAULT_IMAGE}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-right"
            />
          </div>

          {/* Locked Overlay Copy */}
          {!unlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-[#071022] via-[#071022]/35 to-transparent p-6 text-center">
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <Lock className="h-3.5 w-3.5" />
                <span>Cánh cửa phòng thí nghiệm đang khóa</span>
              </div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Thử thách cuối cùng – Khôi phục hệ thống
              </h2>
              <p className="mt-1 max-w-xl text-sm text-slate-200">
                Các nhà khoa học trẻ đã thu thập đủ dữ liệu. Hãy sử dụng những manh mối đã tìm được để khôi phục hệ thống từ trường!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Decryption Form */}
      {!unlocked && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Step 1: Arrange the 5 clues */}
          <div className="rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">
                  Bước 1: Sắp xếp lại 5 thẻ manh mối đúng thứ tự (1 → 5)
                </h3>
                <p className="text-xs text-slate-400">
                  Nhấn vào hai thẻ bất kỳ để đổi vị trí cho nhau.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenClueBag}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-950/50 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-900/60"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Xem lại Túi manh mối</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
              {clueOrder.map((mId, idx) => {
                const clue = content.missions[mId].clue;
                const isSelected = selectedSwapIdx === idx;
                const rightPlace = clue.orderNumber === idx + 1;
                return (
                  <button
                    key={mId}
                    type="button"
                    onClick={() => handleTileClick(idx)}
                    className={`flex flex-col items-center rounded-xl border p-3 transition sm:p-4 ${
                      isSelected
                        ? 'scale-105 border-cyan-300 bg-cyan-500/25 ring-2 ring-cyan-400/40'
                        : rightPlace
                        ? 'border-emerald-500/60 bg-emerald-950/25'
                        : 'border-slate-700 bg-slate-900/70 hover:border-cyan-400'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 sm:text-xs">
                      Ô {idx + 1}
                    </span>
                    <span className="my-1.5 font-mono text-2xl font-extrabold text-white sm:text-3xl">
                      {clue.codeChar}
                    </span>
                    <span className="text-[10px] text-cyan-300">
                      Mảnh #{clue.orderNumber}
                    </span>
                  </button>
                );
              })}
            </div>

            {cluesSortedRight && (
              <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>Đã sắp xếp đúng thứ tự 5 manh mối!</span>
              </div>
            )}
          </div>

          {/* Step 2: Final synthesis question */}
          <div className="rounded-2xl border border-cyan-500/25 bg-[#0b1730] p-5 sm:p-6">
            <h3 className="text-base font-bold text-white">
              Bước 2: Trả lời câu hỏi tổng hợp
            </h3>
            <p className="mt-1.5 text-sm text-slate-200">
              {content.finalQuestion.question}
            </p>
            <div className="mt-4 grid gap-2.5">
              {content.finalQuestion.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onSound('snap');
                    setFinalChoice(idx);
                  }}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                    finalChoice === idx
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Enter final passcode */}
          <div className="rounded-2xl border border-indigo-400/35 bg-[#0d1c3a] p-5 sm:p-6">
            <h3 className="text-base font-bold text-white">
              Bước 3: Nhập mật mã cuối cùng
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {content.finalPasswordHint}
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Nhập mật mã gồm 5 ký tự..."
                className="flex-1 rounded-lg border border-cyan-500/40 bg-[#071022] px-4 py-3 font-mono text-lg font-bold tracking-widest text-cyan-200 uppercase placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
              >
                <KeyRound className="h-4 w-4" />
                <span>Xác nhận giải mã</span>
              </button>
            </div>

            {errorMsg && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>
        </form>
      )}
    </section>
  );
};
