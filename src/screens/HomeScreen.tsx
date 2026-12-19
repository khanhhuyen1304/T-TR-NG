import React from 'react';
import { Play, Compass, Volume2, BookOpen, FlaskConical } from 'lucide-react';

interface HomeScreenProps {
  onStart: () => void;
  onOpenGuide: () => void;
  onOpenAudio: () => void;
  onOpenSandbox: () => void;
  groupName: string;
  onGroupNameChange: (name: string) => void;
  completedCount: number;
}

const HERO_IMAGE = '/src/assets/images/hero_magnet_lab_1797648632908.jpg';

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStart,
  onOpenGuide,
  onOpenAudio,
  onOpenSandbox,
  groupName,
  onGroupNameChange,
  completedCount,
}) => {
  return (
    <section className="relative flex min-h-[calc(100vh-64px)] items-center overflow-hidden bg-[#071022]">
      {/* Illustrated lab backdrop with measured scrim */}
      <div className="absolute inset-0">
        <img
          src={HERO_IMAGE}
          alt="Phòng thí nghiệm bí ẩn với thanh nam châm lớn phát sáng và cánh cửa đang bị khóa"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071022]/95 via-[#071022]/80 to-[#071022]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071022] via-transparent to-[#071022]/60" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
        {/* Primary focal content */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            <span>Khoa học tự nhiên</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>Nhiệm vụ: Khám phá từ trường</span>
          </div>

          <h1 className="max-w-2xl text-balance text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Giải Mã Phòng Thí Nghiệm Bí Ẩn
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Xin chào các nhà khoa học trẻ! Phòng thí nghiệm từ trường vừa xảy ra sự cố.
            Những dữ liệu quan trọng về nam châm, từ trường và đường sức từ đã bị khóa.
            Các em có đủ khả năng khám phá những bí mật này và khôi phục hệ thống không?
          </p>

          <p className="mt-4 max-w-xl border-t border-cyan-500/25 pt-4 text-sm italic text-cyan-200/90">
            “Muốn giải mã bí mật của từ trường, hãy quan sát, thử nghiệm và vận dụng kiến thức khoa học!”
          </p>

          {/* Optional team name input (supports Stage 3 classroom group mode) */}
          <div className="mt-6 flex max-w-md flex-col gap-1.5">
            <label htmlFor="team-name-input" className="text-xs font-medium text-slate-300">
              Tên học sinh hoặc nhóm nghiên cứu (dùng cho bảng xếp hạng)
            </label>
            <input
              id="team-name-input"
              type="text"
              value={groupName}
              onChange={(e) => onGroupNameChange(e.target.value)}
              placeholder="Ví dụ: Nhóm Newton · Lớp 7A"
              className="rounded-lg border border-cyan-500/30 bg-[#0b1730]/85 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
            />
          </div>

          {/* Primary & secondary actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-lg bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{completedCount > 0 ? 'Tiếp tục nhiệm vụ' : 'Bắt đầu nhiệm vụ'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-600 bg-[#0b1730]/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/60 hover:bg-slate-800/90"
            >
              <BookOpen className="h-4 w-4 text-cyan-300" />
              <span>Hướng dẫn khám phá</span>
            </button>

            <button
              type="button"
              onClick={onOpenAudio}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-600 bg-[#0b1730]/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-indigo-400/60 hover:bg-slate-800/90"
            >
              <Volume2 className="h-4 w-4 text-indigo-300" />
              <span>Cài đặt âm thanh</span>
            </button>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={onOpenSandbox}
              className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 transition hover:text-cyan-200 hover:decoration-cyan-300"
            >
              <FlaskConical className="h-4 w-4" />
              <span>Mở ngay phòng thí nghiệm ảo 2D (Dành cho thực hành / trình chiếu)</span>
            </button>
          </div>
        </div>

        {/* Right visual accent summary panel */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="rounded-2xl border border-cyan-500/25 bg-[#0a162e]/85 p-6 backdrop-blur-md">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-cyan-200">
              <Compass className="h-5 w-5 text-cyan-400" />
              <span>Lộ trình khôi phục dữ liệu</span>
            </div>
            <ol className="mt-5 space-y-3.5 text-sm text-slate-300">
              {[
                ['01', 'Hồ sơ nam châm bí ẩn', 'Phân loại vật liệu & cực nam châm'],
                ['02', 'Giải mã vùng từ trường', 'Kéo la bàn khảo sát quanh nam châm'],
                ['03', 'Bí mật của kim la bàn', 'Định hướng kim theo yêu cầu'],
                ['04', 'Truy tìm đường sức từ', 'Hoàn thiện & xác định chiều N → S'],
                ['05', 'Thử thách nhà khoa học', 'Vận dụng giải mã cánh cửa khóa'],
              ].map(([num, title, desc]) => (
                <li key={num} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-cyan-400 pt-0.5 tabular-nums">
                    {num}
                  </span>
                  <div>
                    <div className="font-semibold text-slate-100">{title}</div>
                    <div className="text-xs text-slate-400">{desc}</div>
                  </div>
                </li>
              ))}
            </ol>
            {completedCount > 0 && (
              <div className="mt-5 border-t border-slate-700/80 pt-4 text-xs text-emerald-300">
                Tiến độ hiện tại: <strong className="tabular-nums">{completedCount}/5</strong> nhiệm vụ đã hoàn thành.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
