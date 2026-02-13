
import React from 'react';
import { GeneratedImage } from '../types';
import { X, Download, RotateCcw, Share2 } from 'lucide-react';

interface ImageModalProps {
  image: GeneratedImage;
  onClose: () => void;
  onRemix: (image: GeneratedImage) => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ image, onClose, onRemix }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.base64;
    link.download = `vibewall-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'VibeWall AI Artwork',
          text: `Check out this AI generated wallpaper: ${image.prompt}`,
          url: window.location.href,
        });
      }
    } catch (err) {
      console.log('Sharing failed', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 animate-in fade-in duration-300">
      <div className="flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent">
        <button 
          onClick={onClose}
          className="p-2 rounded-full bg-zinc-900/80 text-white hover:bg-zinc-800"
        >
          <X size={24} />
        </button>
        <div className="flex gap-2">
          <button 
            onClick={handleShare}
            className="p-2 rounded-full bg-zinc-900/80 text-white hover:bg-zinc-800"
          >
            <Share2 size={24} />
          </button>
          <button 
            onClick={handleDownload}
            className="p-2 rounded-full bg-zinc-900/80 text-white hover:bg-zinc-800"
          >
            <Download size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <img 
          src={image.base64} 
          alt={image.prompt}
          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
        />
      </div>

      <div className="p-6 bg-gradient-to-t from-black/80 to-transparent">
        <div className="mb-6">
          <p className="text-zinc-400 text-xs uppercase tracking-widest mb-1 font-semibold">Prompt Vibe</p>
          <p className="text-white text-lg font-medium italic line-clamp-3">"{image.prompt}"</p>
          <p className="text-zinc-500 text-xs mt-2">{image.size} • {image.aspectRatio}</p>
        </div>
        
        <button 
          onClick={() => onRemix(image)}
          className="w-full flex items-center justify-center gap-2 bg-white text-black py-4 rounded-2xl font-bold active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          <RotateCcw size={20} />
          Remix this Vibe
        </button>
      </div>
    </div>
  );
};

export default ImageModal;
