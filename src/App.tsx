import React, { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';
import { DEFAULT_CONTENT_SET } from './data/defaultContent';
import {
  GameContentSet,
  GameProgress,
  LeaderboardEntry,
  MissionClue,
  MissionId,
  ScreenView,
} from './data/types';
import {
  createInitialProgress,
  loadActiveSetId,
  loadContentSets,
  loadLeaderboard,
  loadProgress,
  saveActiveSetId,
  saveContentSets,
  saveLeaderboard,
  saveProgress,
} from './utils/storage';
import {
  AudioSettings,
  labSound,
  loadAudioSettings,
  saveAudioSettings,
} from './utils/audio';

import { HomeScreen } from './screens/HomeScreen';
import { MissionMapScreen } from './screens/MissionMapScreen';
import { VirtualLabScreen } from './screens/VirtualLabScreen';
import { Mission1Screen } from './screens/missions/Mission1Screen';
import { Mission2Screen } from './screens/missions/Mission2Screen';
import { Mission3Screen } from './screens/missions/Mission3Screen';
import { Mission4Screen } from './screens/missions/Mission4Screen';
import { Mission5Screen } from './screens/missions/Mission5Screen';
import { VaultScreen } from './screens/VaultScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { TeacherStudioScreen } from './screens/TeacherStudioScreen';
import {
  AudioModal,
  ClueBagModal,
  ClueUnlockedModal,
  GuideModal,
} from './components/Modals';

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('home');
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [contentSets, setContentSets] = useState<GameContentSet[]>(() => loadContentSets());
  const [activeSetId, setActiveSetId] = useState<string>(() => loadActiveSetId());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => loadAudioSettings());

  // Modals & UI drawers
  const [showGuide, setShowGuide] = useState(false);
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [showClueBag, setShowClueBag] = useState(false);
  const [unlockedClueModal, setUnlockedClueModal] = useState<MissionClue | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeContent =
    contentSets.find((s) => s.id === activeSetId) || DEFAULT_CONTENT_SET;

  // Persist states to localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveContentSets(contentSets);
  }, [contentSets]);

  useEffect(() => {
    saveActiveSetId(activeSetId);
  }, [activeSetId]);

  useEffect(() => {
    saveLeaderboard(leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    saveAudioSettings(audioSettings);
  }, [audioSettings]);

  const playSound = useCallback(
    (type: 'correct' | 'wrong' | 'snap' | 'vault' | 'clue' | 'click') => {
      if (type === 'correct') labSound.correct(audioSettings);
      else if (type === 'wrong') labSound.wrong(audioSettings);
      else if (type === 'snap') labSound.snap(audioSettings);
      else if (type === 'vault') labSound.vaultOpen(audioSettings);
      else if (type === 'clue') labSound.clueUnlocked(audioSettings);
      else labSound.click(audioSettings);
    },
    [audioSettings]
  );

  const navigate = (target: ScreenView) => {
    playSound('click');
    setScreen(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Idempotent question answer scoring
  const handleAnswer = useCallback(
    (questionId: string, isCorrect: boolean) => {
      if (isCorrect) {
        playSound('correct');
        setProgress((prev) => {
          const alreadyScored = Boolean(prev.scoredQuestions[questionId]);
          return {
            ...prev,
            correctQuestions: { ...prev.correctQuestions, [questionId]: true },
            scoredQuestions: { ...prev.scoredQuestions, [questionId]: true },
            score: alreadyScored ? prev.score : prev.score + 10,
          };
        });
      } else {
        playSound('wrong');
      }
    },
    [playSound]
  );

  const handleTaskComplete = useCallback((taskId: string) => {
    setProgress((prev) => {
      if (prev.completedTasks[taskId]) return prev;
      return {
        ...prev,
        completedTasks: { ...prev.completedTasks, [taskId]: true },
        score: prev.score + 15,
      };
    });
  }, []);

  // Idempotent mission completion & clue unlock
  const handleCompleteMission = useCallback(
    (missionId: MissionId) => {
      const clue = activeContent.missions[missionId].clue;
      playSound('clue');
      setProgress((prev) => {
        const alreadyDone = prev.completedMissions.includes(missionId);
        const alreadyGotClue = prev.collectedClues.includes(missionId);
        return {
          ...prev,
          completedMissions: alreadyDone
            ? prev.completedMissions
            : [...prev.completedMissions, missionId],
          collectedClues: alreadyGotClue
            ? prev.collectedClues
            : [...prev.collectedClues, missionId],
          score: alreadyDone ? prev.score : prev.score + 25,
        };
      });
      setUnlockedClueModal(clue);
    },
    [activeContent, playSound]
  );

  const handleVaultUnlockSuccess = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      vaultUnlocked: true,
      finishedAt: prev.finishedAt ?? Date.now(),
      score: prev.vaultUnlocked ? prev.score : prev.score + 50,
    }));
  }, []);

  const handleReplay = () => {
    playSound('click');
    const keepGroup = progress.activeGroupName;
    const reset = createInitialProgress();
    reset.activeGroupName = keepGroup;
    setProgress(reset);
    setScreen('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveToLeaderboard = (groupName: string, className: string) => {
    const totalQuestions = ([1, 2, 3, 4, 5] as MissionId[]).reduce(
      (sum, id) => sum + activeContent.missions[id].questions.length,
      0
    );
    const elapsedSeconds = Math.max(
      1,
      Math.floor(((progress.finishedAt ?? Date.now()) - progress.startedAt) / 1000)
    );
    const entry: LeaderboardEntry = {
      id: `lb-${Date.now()}`,
      groupName,
      className,
      score: progress.score,
      totalQuestions,
      elapsedSeconds,
      completedAt: new Date().toISOString(),
      difficulty: activeContent.difficulty,
    };
    setLeaderboard((prev) => [entry, ...prev]);
    playSound('correct');
  };

  // Teacher studio handlers
  const handleSaveSet = (updated: GameContentSet) => {
    setContentSets((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    playSound('correct');
  };

  const handleCreateSet = (name: string) => {
    const clone: GameContentSet = JSON.parse(JSON.stringify(activeContent));
    clone.id = `set-${Date.now()}`;
    clone.name = name;
    clone.updatedAt = new Date().toISOString();
    setContentSets((prev) => [...prev, clone]);
    setActiveSetId(clone.id);
    playSound('correct');
  };

  const handleDeleteSet = (id: string) => {
    if (id === DEFAULT_CONTENT_SET.id) return;
    const filtered = contentSets.filter((s) => s.id !== id);
    setContentSets(filtered.length > 0 ? filtered : [DEFAULT_CONTENT_SET]);
    setActiveSetId(DEFAULT_CONTENT_SET.id);
  };

  const handleResetDefaultSet = () => {
    setContentSets((prev) =>
      prev.map((s) => (s.id === DEFAULT_CONTENT_SET.id ? DEFAULT_CONTENT_SET : s))
    );
    setActiveSetId(DEFAULT_CONTENT_SET.id);
    playSound('snap');
  };

  return (
    <div className="min-h-screen bg-[#071022] text-slate-100 lab-grid-bg">
      {/* Compact single-row Top Bar (3-zone layout) */}
      <header className="sticky top-0 z-40 h-16 border-b border-cyan-500/20 bg-[#071022]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="whitespace-nowrap shrink-0 text-base font-extrabold tracking-tight text-white transition hover:text-cyan-300 sm:text-lg"
          >
            Phòng Thí Nghiệm Từ Trường
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
            <button
              type="button"
              onClick={() => navigate('map')}
              className={`whitespace-nowrap shrink-0 transition hover:text-white ${
                screen === 'map' ? 'text-cyan-300' : ''
              }`}
            >
              Bản đồ
            </button>
            <button
              type="button"
              onClick={() => navigate('sandbox')}
              className={`whitespace-nowrap shrink-0 transition hover:text-white ${
                screen === 'sandbox' ? 'text-cyan-300' : ''
              }`}
            >
              Mô phỏng 2D
            </button>
            <button
              type="button"
              onClick={() => setShowClueBag(true)}
              className="whitespace-nowrap shrink-0 transition hover:text-white"
            >
              Túi manh mối ({progress.collectedClues.length}/5)
            </button>
            <button
              type="button"
              onClick={() => navigate('teacher')}
              className={`whitespace-nowrap shrink-0 transition hover:text-white ${
                screen === 'teacher' ? 'text-cyan-300' : ''
              }`}
            >
              Giáo viên
            </button>
          </nav>

          {/* Zone 3: Sound toggle + primary action */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setAudioSettings((s) => ({ ...s, enabled: !s.enabled }))
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
              aria-label={audioSettings.enabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              title={audioSettings.enabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {audioSettings.enabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(progress.vaultUnlocked ? 'summary' : 'map')
              }
              className="hidden whitespace-nowrap shrink-0 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 sm:inline-flex"
            >
              {progress.vaultUnlocked ? 'Tổng kết' : 'Vào bản đồ'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-200 md:hidden"
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown navigation */}
        {mobileMenuOpen && (
          <div className="border-b border-cyan-500/20 bg-[#0b1730] px-5 py-3 md:hidden">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <button
                type="button"
                onClick={() => navigate('map')}
                className="rounded-lg px-3 py-2 text-left text-slate-100 hover:bg-slate-800"
              >
                Bản đồ nhiệm vụ
              </button>
              <button
                type="button"
                onClick={() => navigate('sandbox')}
                className="rounded-lg px-3 py-2 text-left text-slate-100 hover:bg-slate-800"
              >
                Phòng mô phỏng 2D
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowClueBag(true);
                }}
                className="rounded-lg px-3 py-2 text-left text-slate-100 hover:bg-slate-800"
              >
                Túi manh mối ({progress.collectedClues.length}/5)
              </button>
              <button
                type="button"
                onClick={() => navigate('teacher')}
                className="rounded-lg px-3 py-2 text-left text-slate-100 hover:bg-slate-800"
              >
                Chế độ giáo viên
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Router */}
      <main className="pb-12">
        {screen === 'home' && (
          <HomeScreen
            onStart={() => navigate('map')}
            onOpenGuide={() => setShowGuide(true)}
            onOpenAudio={() => setShowAudioModal(true)}
            onOpenSandbox={() => navigate('sandbox')}
            groupName={progress.activeGroupName}
            onGroupNameChange={(name) =>
              setProgress((prev) => ({ ...prev, activeGroupName: name }))
            }
            completedCount={progress.completedMissions.length}
          />
        )}

        {screen === 'map' && (
          <MissionMapScreen
            content={activeContent}
            progress={progress}
            onSelectMission={navigate}
            onOpenClueBag={() => setShowClueBag(true)}
            onOpenSandbox={() => navigate('sandbox')}
          />
        )}

        {screen === 'sandbox' && (
          <VirtualLabScreen
            onBack={() => navigate('map')}
            onSoundSnap={() => playSound('snap')}
          />
        )}

        {screen === 'mission-1' && (
          <Mission1Screen
            mission={activeContent.missions[1]}
            correctQuestions={progress.correctQuestions}
            completedTasks={progress.completedTasks}
            onAnswer={handleAnswer}
            onTaskComplete={handleTaskComplete}
            onCompleteMission={() => handleCompleteMission(1)}
            onBack={() => navigate('map')}
            onSound={(t) => playSound(t)}
          />
        )}

        {screen === 'mission-2' && (
          <Mission2Screen
            mission={activeContent.missions[2]}
            correctQuestions={progress.correctQuestions}
            completedTasks={progress.completedTasks}
            onAnswer={handleAnswer}
            onTaskComplete={handleTaskComplete}
            onCompleteMission={() => handleCompleteMission(2)}
            onBack={() => navigate('map')}
            onSound={(t) => playSound(t)}
          />
        )}

        {screen === 'mission-3' && (
          <Mission3Screen
            mission={activeContent.missions[3]}
            correctQuestions={progress.correctQuestions}
            completedTasks={progress.completedTasks}
            onAnswer={handleAnswer}
            onTaskComplete={handleTaskComplete}
            onCompleteMission={() => handleCompleteMission(3)}
            onBack={() => navigate('map')}
            onSound={(t) => playSound(t)}
          />
        )}

        {screen === 'mission-4' && (
          <Mission4Screen
            mission={activeContent.missions[4]}
            correctQuestions={progress.correctQuestions}
            completedTasks={progress.completedTasks}
            onAnswer={handleAnswer}
            onTaskComplete={handleTaskComplete}
            onCompleteMission={() => handleCompleteMission(4)}
            onBack={() => navigate('map')}
            onSound={(t) => playSound(t)}
          />
        )}

        {screen === 'mission-5' && (
          <Mission5Screen
            mission={activeContent.missions[5]}
            correctQuestions={progress.correctQuestions}
            completedTasks={progress.completedTasks}
            onAnswer={handleAnswer}
            onTaskComplete={handleTaskComplete}
            onCompleteMission={() => handleCompleteMission(5)}
            onBack={() => navigate('map')}
            onSound={(t) => playSound(t)}
          />
        )}

        {screen === 'vault' && (
          <VaultScreen
            content={activeContent}
            vaultAlreadyUnlocked={progress.vaultUnlocked}
            onUnlockSuccess={handleVaultUnlockSuccess}
            onOpenClueBag={() => setShowClueBag(true)}
            onGoSummary={() => navigate('summary')}
            onBack={() => navigate('map')}
            onSound={(t) => playSound(t)}
          />
        )}

        {screen === 'summary' && (
          <SummaryScreen
            content={activeContent}
            progress={progress}
            leaderboard={leaderboard}
            onSaveToLeaderboard={handleSaveToLeaderboard}
            onReplay={handleReplay}
            onOpenSandbox={() => navigate('sandbox')}
          />
        )}

        {screen === 'teacher' && (
          <TeacherStudioScreen
            contentSets={contentSets}
            activeSetId={activeSetId}
            unlockedAllByTeacher={progress.unlockedAllByTeacher}
            onSelectSet={setActiveSetId}
            onSaveSet={handleSaveSet}
            onCreateSet={handleCreateSet}
            onDeleteSet={handleDeleteSet}
            onResetDefault={handleResetDefaultSet}
            onToggleUnlockAll={() =>
              setProgress((prev) => ({
                ...prev,
                unlockedAllByTeacher: !prev.unlockedAllByTeacher,
              }))
            }
            onBack={() => navigate('map')}
          />
        )}
      </main>

      {/* Quiet footer */}
      <footer className="border-t border-cyan-500/15 bg-[#060d1c] py-5 text-center text-xs text-slate-400">
        Giải Mã Phòng Thí Nghiệm Bí Ẩn – Khám Phá Từ Trường · Khoa học tự nhiên · Dữ liệu lưu trực tiếp trên trình duyệt
      </footer>

      {/* Global Modals */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
      {showAudioModal && (
        <AudioModal
          settings={audioSettings}
          onChange={setAudioSettings}
          onTest={() => labSound.correct(audioSettings)}
          onClose={() => setShowAudioModal(false)}
        />
      )}
      {showClueBag && (
        <ClueBagModal
          content={activeContent}
          collectedClues={progress.collectedClues}
          onClose={() => setShowClueBag(false)}
        />
      )}
      {unlockedClueModal && (
        <ClueUnlockedModal
          clue={unlockedClueModal}
          onContinue={() => {
            setUnlockedClueModal(null);
            navigate('map');
          }}
        />
      )}
    </div>
  );
}
