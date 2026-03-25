import React from 'react';

interface Player {
  name: string;
  rating: string;
}

interface StatusBarProps {
  player: Player;
  isTop: boolean;
  isActive: boolean;
  timeSeconds: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({ player, isTop, isActive, timeSeconds }) => {
  const isWhite = player.name === 'White';

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isLowTime = timeSeconds < 60;

  return (
    <div className="bg-bg-raised border border-border-default rounded-lg px-3 py-2 flex items-center gap-3">
      {/* Avatar */}
      <div 
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
          isWhite 
            ? 'bg-board-light border-2 border-gold' 
            : 'bg-[#1a1a1a] border-2 border-[#333]'
        }`}
      >
        {isWhite ? '♙' : '♟'}
      </div>

      {/* Player Info */}
      <div className="flex flex-col">
        <span className="text-[13px] font-medium text-text-primary">{player.name}</span>
        <span className="text-[11px] text-text-muted">({player.rating})</span>
      </div>

      {/* Clock - pushed to right */}
      <div className={`ml-auto px-3 py-1 rounded-md font-mono text-[15px] font-semibold ${
        isActive 
          ? 'bg-gold-dim border border-gold-border text-white' 
          : 'bg-bg-hover border border-border-default text-text-secondary'
      } ${isLowTime ? 'text-red' : ''}`}>
        {formatTime(timeSeconds)}
      </div>
    </div>
  );
};
