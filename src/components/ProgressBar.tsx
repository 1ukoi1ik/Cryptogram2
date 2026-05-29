import { useGameStore } from '../store/useGameStore';

export function ProgressBar() {
  const { screen, getProgress } = useGameStore();
  if (screen !== 'game') return null;
  const pct = (getProgress() * 100).toFixed(1);
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
