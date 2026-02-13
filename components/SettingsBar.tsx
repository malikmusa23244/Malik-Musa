
import React from 'react';
import { AspectRatio, ImageSize, GenerationSettings } from '../types';
import { Settings, Maximize, Crop } from 'lucide-react';

interface SettingsBarProps {
  settings: GenerationSettings;
  setSettings: (s: GenerationSettings) => void;
}

const SettingsBar: React.FC<SettingsBarProps> = ({ settings, setSettings }) => {
  const sizes: ImageSize[] = ['1K', '2K', '4K'];
  const ratios: AspectRatio[] = ['1:1', '3:4', '4:3', '9:16', '16:9'];

  return (
    <div className="flex flex-col gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
          <Settings size={16} />
          <span>Generation Quality</span>
        </div>
        <div className="flex bg-black p-1 rounded-lg border border-zinc-800">
          {sizes.map((size) => (
            <button
              key={size}
              onClick={() => setSettings({ ...settings, size })}
              className={`px-3 py-1 text-xs rounded-md transition-all ${
                settings.size === size 
                  ? 'bg-zinc-800 text-white shadow-lg' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
          <Crop size={16} />
          <span>Aspect Ratio</span>
        </div>
        <div className="flex flex-wrap gap-1 justify-end">
          {ratios.map((ratio) => (
            <button
              key={ratio}
              onClick={() => setSettings({ ...settings, aspectRatio: ratio })}
              className={`px-3 py-1 text-xs rounded-md transition-all border ${
                settings.aspectRatio === ratio 
                  ? 'bg-zinc-800 border-zinc-700 text-white shadow-lg' 
                  : 'bg-black border-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingsBar;
