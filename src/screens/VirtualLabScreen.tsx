import React, { useState } from 'react';
import {
  RotateCw,
  FlipHorizontal,
  Plus,
  Trash2,
  RotateCcw,
  Eye,
  EyeOff,
  Compass,
  Magnet,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { CompassEntity, MagneticSimStage } from '../components/MagneticSimStage';
import { MagnetEntity } from '../physics/magneticField';

interface VirtualLabScreenProps {
  onBack: () => void;
  onSoundSnap: () => void;
}

export const VirtualLabScreen: React.FC<VirtualLabScreenProps> = ({
  onBack,
  onSoundSnap,
}) => {
  const [magnets, setMagnets] = useState<MagnetEntity[]>([
    { id: 'mag-1', x: 400, y: 230, angle: 0, length: 185, height: 50, strength: 1.05 },
  ]);
  const [compasses, setCompasses] = useState<CompassEntity[]>([
    { id: 'cmp-1', x: 400, y: 120, label: 'La bàn 1' },
    { id: 'cmp-2', x: 585, y: 230, label: 'La bàn 2' },
    { id: 'cmp-3', x: 215, y: 230, label: 'La bàn 3' },
  ]);
  const [showFieldLines, setShowFieldLines] = useState(true);
  const [showIronFilings, setShowIronFilings] = useState(false);
  const [showFieldArrows, setShowFieldArrows] = useState(true);

  const rotatePrimary = () => {
    onSoundSnap();
    setMagnets((prev) =>
      prev.map((m, i) => (i === 0 ? { ...m, angle: m.angle + Math.PI / 4 } : m))
    );
  };

  const flipPrimary = () => {
    onSoundSnap();
    setMagnets((prev) =>
      prev.map((m, i) => (i === 0 ? { ...m, angle: m.angle + Math.PI } : m))
    );
  };

  const toggleSecondMagnet = (preset?: 'attract' | 'repel') => {
    onSoundSnap();
    if (magnets.length === 1) {
      setMagnets([
        { id: 'mag-1', x: 250, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
        {
          id: 'mag-2',
          x: 550,
          y: 230,
          angle: preset === 'repel' ? Math.PI : 0,
          length: 165,
          height: 48,
          strength: 1,
        },
      ]);
    } else if (preset) {
      setMagnets([
        { id: 'mag-1', x: 250, y: 230, angle: 0, length: 165, height: 48, strength: 1 },
        {
          id: 'mag-2',
          x: 550,
          y: 230,
          angle: preset === 'repel' ? Math.PI : 0,
          length: 165,
          height: 48,
          strength: 1,
        },
      ]);
    } else {
      setMagnets([
        { id: 'mag-1', x: 400, y: 230, angle: 0, length: 185, height: 50, strength: 1.05 },
      ]);
    }
  };

  const addCompass = () => {
    if (compasses.length >= 8) return;
    onSoundSnap();
    const angle = (compasses.length * 1.1) % (Math.PI * 2);
    const x = Math.max(60, Math.min(740, 400 + Math.cos(angle) * 195));
    const y = Math.max(60, Math.min(400, 230 + Math.sin(angle) * 140));
    setCompasses((prev) => [
      ...prev,
      { id: `cmp-${Date.now()}`, x, y, label: `La bàn ${prev.length + 1}` },
    ]);
  };

  const removeLastCompass = () => {
    if (compasses.length <= 1) return;
    onSoundSnap();
    setCompasses((prev) => prev.slice(0, -1));
  };

  const resetAll = () => {
    onSoundSnap();
    setMagnets([
      { id: 'mag-1', x: 400, y: 230, angle: 0, length: 185, height: 50, strength: 1.05 },
    ]);
    setCompasses([
      { id: 'cmp-1', x: 400, y: 120, label: 'La bàn 1' },
      { id: 'cmp-2', x: 585, y: 230, label: 'La bàn 2' },
      { id: 'cmp-3', x: 215, y: 230, label: 'La bàn 3' },
    ]);
    setShowFieldLines(true);
    setShowIronFilings(false);
    setShowFieldArrows(true);
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-7 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại</span>
          </button>
          <h2 className="text-2xl font-bold text-white">
            Phòng thí nghiệm ảo 2D – Khám phá từ trường
          </h2>
          <p className="text-sm text-slate-400">
            Tự do kéo thả nam châm, đặt nhiều la bàn và so sánh trực tiếp hình ảnh mạt sắt với đường sức từ.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Đặt lại thí nghiệm</span>
        </button>
      </div>

      {/* 2-Zone Sandbox Layout (Educational guideline: 65-70% stage, side control deck) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MagneticSimStage
            magnets={magnets}
            onMagnetsChange={setMagnets}
            compasses={compasses}
            onCompassesChange={setCompasses}
            showFieldLines={showFieldLines}
            showIronFilings={showIronFilings}
            showFieldArrows={showFieldArrows}
            allowDragMagnet={true}
            allowDragCompass={true}
            heightClass="h-[380px] sm:h-[460px] lg:h-[520px]"
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-700/80 bg-[#0b1730]/80 p-3.5 text-xs text-slate-300">
              <div className="font-semibold text-cyan-300">Mô phỏng A · Thanh nam châm</div>
              <p className="mt-1 leading-relaxed text-slate-400">
                Kéo nam châm tới bất kỳ đâu, xoay góc hoặc thêm nam châm thứ hai để quan sát từ trường khi hút/đẩy.
              </p>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-[#0b1730]/80 p-3.5 text-xs text-slate-300">
              <div className="font-semibold text-indigo-300">Mô phỏng B · Kim la bàn</div>
              <p className="mt-1 leading-relaxed text-slate-400">
                Kim la bàn tự xoay theo đúng hướng từ trường tại vị trí đặt. Có thể đặt cùng lúc tới 8 la bàn để so sánh.
              </p>
            </div>
            <div className="rounded-xl border border-slate-700/80 bg-[#0b1730]/80 p-3.5 text-xs text-slate-300">
              <div className="font-semibold text-slate-100">Mô phỏng C · Hình ảnh mạt sắt</div>
              <p className="mt-1 leading-relaxed text-slate-400">
                Bật mạt sắt để thấy sự tụ dày ở hai cực. Mạt sắt cho biết hình dạng từ phổ nhưng không chỉ chiều như đường sức từ.
              </p>
            </div>
          </div>
        </div>

        {/* Control & Concept Deck */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-700/80 bg-[#0b1730] p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span>Lớp hiển thị mô phỏng</span>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onSoundSnap();
                  setShowFieldLines((v) => !v);
                }}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                  showFieldLines
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                    : 'border-slate-700 bg-slate-900/50 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span>Đường sức từ (có mũi tên)</span>
                {showFieldLines ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSoundSnap();
                  setShowIronFilings((v) => !v);
                }}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                  showIronFilings
                    ? 'border-slate-300/60 bg-slate-300/15 text-white'
                    : 'border-slate-700 bg-slate-900/50 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span>Hình ảnh mạt sắt (từ phổ)</span>
                {showIronFilings ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>

              <button
                type="button"
                disabled={!showFieldLines}
                onClick={() => {
                  onSoundSnap();
                  setShowFieldArrows((v) => !v);
                }}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-45 ${
                  showFieldArrows && showFieldLines
                    ? 'border-indigo-400/60 bg-indigo-500/15 text-indigo-100'
                    : 'border-slate-700 bg-slate-900/50 text-slate-300'
                }`}
              >
                <span>Mũi tên chiều (N → S)</span>
                <span className="text-xs">{showFieldArrows ? 'Đang bật' : 'Đang tắt'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#0b1730] p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Magnet className="h-4 w-4 text-rose-400" />
              <span>Điều khiển nam châm</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={rotatePrimary}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900/60 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Xoay 45°</span>
              </button>
              <button
                type="button"
                onClick={flipPrimary}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900/60 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400"
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
                <span>Đảo cực</span>
              </button>
            </div>

            <div className="mt-3 space-y-2 border-t border-slate-700/70 pt-3">
              <button
                type="button"
                onClick={() => toggleSecondMagnet(magnets.length === 1 ? 'attract' : undefined)}
                className="w-full rounded-lg border border-cyan-500/40 bg-cyan-950/30 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/40"
              >
                {magnets.length === 1 ? '+ Thêm nam châm thứ 2' : 'Chuyển về 1 nam châm'}
              </button>
              {magnets.length > 1 && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSecondMagnet('attract')}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-2 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/40"
                  >
                    Đặt N – S (Hút)
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSecondMagnet('repel')}
                    className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-2 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/40"
                  >
                    Đặt N – N (Đẩy)
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#0b1730] p-5">
            <div className="mb-3 flex items-center justify-between text-sm font-bold text-white">
              <span className="inline-flex items-center gap-2">
                <Compass className="h-4 w-4 text-cyan-400" />
                Kim la bàn ({compasses.length}/8)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={compasses.length >= 8}
                onClick={addCompass}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/40 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm la bàn</span>
              </button>
              <button
                type="button"
                disabled={compasses.length <= 1}
                onClick={removeLastCompass}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900/60 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-rose-400 hover:text-rose-200 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Bớt la bàn</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
