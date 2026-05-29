import { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { Header } from './components/Header';
import { ProgressBar } from './components/ProgressBar';
import { CategoryLine } from './components/CategoryLine';
import { GameBoard } from './components/GameBoard';
import { Keyboard } from './components/Keyboard';
import { MenuScreen } from './components/screens/MenuScreen';
import { DifficultyScreen } from './components/screens/DifficultyScreen';
import { PauseScreen } from './components/screens/PauseScreen';
import { VictoryScreen } from './components/screens/VictoryScreen';
import { DefeatScreen } from './components/screens/DefeatScreen';
import { HowToPlayScreen } from './components/screens/HowToPlayScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { sound } from './sounds/soundManager';

declare const YaGames: { init(): Promise<any> };

async function initYandex() {
  try {
    const ysdk = await YaGames.init();
    (window as any).__ysdk = ysdk;
    const lang = ysdk?.environment?.i18n?.lang ?? 'ru';
    document.documentElement.setAttribute('lang', lang);
    ysdk?.features?.LoadingAPI?.ready?.();
  } catch {}
}

export default function App() {
  const { screen, init, timerTick, pauseGame, resumeGame } = useGameStore();

  useEffect(() => {
    init();
    initYandex();
  }, []);

  useEffect(() => {
    if (screen !== 'game') return;
    const id = setInterval(timerTick, 1000);
    return () => clearInterval(id);
  }, [screen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screen === 'game') pauseGame();
        else if (screen === 'pause') resumeGame();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [screen]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) sound.suspend();
      else sound.resumeCtx();
    };
    const noCtx = (e: Event) => e.preventDefault();
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('contextmenu', noCtx);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('contextmenu', noCtx);
    };
  }, []);

  return (
    <>
      <Header />
      <ProgressBar />
      <div className="play-area">
        <CategoryLine />
        <GameBoard />
        <Keyboard />
      </div>
      <MenuScreen />
      <DifficultyScreen />
      <PauseScreen />
      <VictoryScreen />
      <DefeatScreen />
      <HowToPlayScreen />
      <SettingsScreen />
    </>
  );
}
