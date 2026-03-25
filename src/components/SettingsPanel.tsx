import React from 'react';
import { Settings, BoardTheme, PieceSet } from '../hooks/useSettings';
import { X, Volume2, VolumeX, Eye, EyeOff, RefreshCcw } from 'lucide-react';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, settings, updateSettings }) => {
  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-72 bg-bg-surface border-l border-border-subtle shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}
      >
        <div className="flex justify-between items-center p-4 border-b border-border-subtle bg-bg-base">
          <h2 className="text-sm font-semibold text-gold">Settings</h2>
          <button onClick={onClose} className="p-2 rounded hover:bg-bg-raised transition-colors hover:text-gold">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-6 text-text-primary">
          
          {/* Board Theme */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Board Theme</h3>
            <div className="grid grid-cols-3 gap-2">
              {(['classic', 'dark', 'tournament'] as BoardTheme[]).map(theme => (
                <button
                  key={theme}
                  onClick={() => updateSettings({ theme })}
                  className={`flex flex-col items-center gap-2 p-2 rounded border-2 transition-all ${settings.theme === theme ? 'border-gold bg-bg-raised' : 'border-transparent hover:bg-bg-hover'}`}
                >
                  <div className="w-10 h-10 rounded flex flex-wrap shadow-inner overflow-hidden border border-border-default">
                    <div className={`w-5 h-5 ${theme === 'classic' ? 'bg-board-light' : theme === 'dark' ? 'bg-[#9a9a9a]' : 'bg-[#eeeed2]'}`} />
                    <div className={`w-5 h-5 ${theme === 'classic' ? 'bg-board-dark' : theme === 'dark' ? 'bg-[#4a4a4a]' : 'bg-[#769656]'}`} />
                    <div className={`w-5 h-5 ${theme === 'classic' ? 'bg-board-dark' : theme === 'dark' ? 'bg-[#4a4a4a]' : 'bg-[#769656]'}`} />
                    <div className={`w-5 h-5 ${theme === 'classic' ? 'bg-board-light' : theme === 'dark' ? 'bg-[#9a9a9a]' : 'bg-[#eeeed2]'}`} />
                  </div>
                  <span className="text-[11px] capitalize">{theme}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Piece Set */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Piece Set</h3>
            <select
              value={settings.pieceSet}
              onChange={(e) => updateSettings({ pieceSet: e.target.value as PieceSet })}
              className="w-full bg-bg-raised border border-border-default rounded p-2 text-xs text-text-primary focus:outline-none focus:border-gold"
            >
              <option value="unicode">Unicode (Emoji)</option>
            </select>
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">Preferences</h3>
            
            <label className="flex items-center justify-between cursor-pointer group py-1">
              <div className="flex items-center gap-2 text-xs">
                {settings.soundEnabled ? <Volume2 size={16} className="text-gold" /> : <VolumeX size={16} className="text-text-muted" />}
                <span className="group-hover:text-gold transition-colors">Sound Effects</span>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                className="w-4 h-4 cursor-pointer accent-gold"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer group py-1">
              <div className="flex items-center gap-2 text-xs">
                {settings.showCoordinates ? <Eye size={16} className="text-gold" /> : <EyeOff size={16} className="text-text-muted" />}
                <span className="group-hover:text-gold transition-colors">Show Coordinates</span>
              </div>
              <input
                type="checkbox"
                checked={settings.showCoordinates}
                onChange={(e) => updateSettings({ showCoordinates: e.target.checked })}
                className="w-4 h-4 cursor-pointer accent-gold"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer group py-1">
              <div className="flex items-center gap-2 text-xs">
                <RefreshCcw size={16} className={settings.autoFlip ? "text-gold" : "text-text-muted"} />
                <span className="group-hover:text-gold transition-colors">Auto-Flip Board</span>
              </div>
              <input
                type="checkbox"
                checked={settings.autoFlip}
                onChange={(e) => updateSettings({ autoFlip: e.target.checked })}
                className="w-4 h-4 cursor-pointer accent-gold"
              />
            </label>
          </div>

        </div>
      </div>
    </>
  );
};
