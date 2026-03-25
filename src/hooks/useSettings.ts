import { useState, useCallback, useEffect } from 'react';

export type BoardTheme = 'classic' | 'dark' | 'tournament';
export type PieceSet = 'unicode';
export type AppTheme = 'dark' | 'light';

export interface Settings {
  theme: BoardTheme;
  appTheme: AppTheme;
  pieceSet: PieceSet;
  soundEnabled: boolean;
  showCoordinates: boolean;
  autoFlip: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'classic',
  appTheme: 'dark',
  pieceSet: 'unicode',
  soundEnabled: true,
  showCoordinates: true,
  autoFlip: false,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const saved = localStorage.getItem('chess-helper-settings');
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_SETTINGS;
  });

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem('chess-helper-settings', JSON.stringify(next));
      if (next.appTheme) {
        document.documentElement.setAttribute('data-theme', next.appTheme);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.appTheme);
  }, [settings.appTheme]);

  // Web Audio API Sounds
  const playSound = useCallback((type: 'move' | 'capture' | 'check') => {
    if (!settings.soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'move') {
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        gain.gain.setValueAtTime(1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'capture') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.08);
        gain.gain.setValueAtTime(1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === 'check') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch {
      // ignore
    }
  }, [settings.soundEnabled]);

  return {
    settings,
    updateSettings,
    playSound
  };
}
