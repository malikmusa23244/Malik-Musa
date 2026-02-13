
import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Search, 
  Palette, 
  Image as ImageIcon, 
  History, 
  AlertCircle, 
  ChevronRight,
  Loader2,
  Lock
} from 'lucide-react';
import { AppState, GeneratedImage, GenerationSettings, AspectRatio, ImageSize } from './types';
import { generateWallpapers } from './services/geminiService';
import SettingsBar from './components/SettingsBar';
import ImageModal from './components/ImageModal';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    images: [],
    isGenerating: false,
    selectedImage: null,
    error: null,
  });

  const [prompt, setPrompt] = useState('');
  const [settings, setSettings] = useState<GenerationSettings>({
    aspectRatio: '9:16',
    size: '1K',
  });
  const [remixReference, setRemixReference] = useState<GeneratedImage | null>(null);
  const [needsApiKey, setNeedsApiKey] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Initialize API Key checking
  useEffect(() => {
    const checkApiKey = async () => {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        // If they want high-res, they definitely need a key
        if (!hasKey && settings.size !== '1K') {
          setNeedsApiKey(true);
        } else {
          setNeedsApiKey(!hasKey && settings.size !== '1K'); 
          // For 1K we can try with the default key first, but 
          // Pro models always require key selection.
        }
      }
    };
    checkApiKey();
  }, [settings.size]);

  const handleOpenApiKeyDialog = async () => {
    // @ts-ignore
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      // Assume success as per guidelines to avoid race condition
      setNeedsApiKey(false);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || state.isGenerating) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const imageUrls = await generateWallpapers(
        prompt, 
        settings, 
        remixReference?.base64
      );

      const newImages: GeneratedImage[] = imageUrls.map((url, idx) => ({
        id: `${Date.now()}-${idx}`,
        url,
        base64: url,
        prompt: prompt,
        aspectRatio: settings.aspectRatio,
        size: settings.size,
      }));

      setState(prev => ({
        ...prev,
        images: [...newImages, ...prev.images],
        isGenerating: false,
      }));
      setRemixReference(null); // Clear remix after use
    } catch (err: any) {
      if (err.message === "KEY_RESET") {
        setNeedsApiKey(true);
        setState(prev => ({ 
          ...prev, 
          isGenerating: false, 
          error: "Authentication failed. High-quality generation requires a selected API key from a paid project." 
        }));
      } else {
        setState(prev => ({ ...prev, isGenerating: false, error: err.message || "Something went wrong" }));
      }
    }
  };

  const handleRemix = (image: GeneratedImage) => {
    setRemixReference(image);
    setPrompt(image.prompt);
    setSettings({ aspectRatio: image.aspectRatio, size: image.size });
    setState(prev => ({ ...prev, selectedImage: null }));
  };

  if (needsApiKey) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
          <Lock className="text-zinc-500" size={32} />
        </div>
        <h1 className="text-2xl font-bold mb-3 tracking-tight">API Key Selection</h1>
        <p className="text-zinc-400 max-w-xs mb-8">
          Generating high-quality (2K/4K) or utilizing certain models requires selecting a paid API key from your Google AI Studio account.
        </p>
        <button
          onClick={handleOpenApiKeyDialog}
          className="w-full max-w-xs bg-white text-black font-bold py-4 rounded-2xl active:scale-95 transition-transform flex items-center justify-center gap-2"
        >
          Select API Key
          <ChevronRight size={18} />
        </button>
        <button 
          onClick={() => {
            setSettings(prev => ({ ...prev, size: '1K' }));
            setNeedsApiKey(false);
          }}
          className="mt-4 text-zinc-400 text-sm hover:text-white transition-colors"
        >
          Switch to Standard Quality (1K)
        </button>
        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-6 text-zinc-500 text-sm underline underline-offset-4"
        >
          Learn about billing
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-32">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-lg border-b border-zinc-900 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.3)]">
            <Palette className="text-black" size={18} strokeWidth={2.5} />
          </div>
          <h1 className="text-lg font-bold tracking-tight">VibeWall</h1>
        </div>
        <button 
          onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          className="p-2 text-zinc-400 hover:text-white transition-colors"
        >
          <History size={20} />
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto px-4 py-6">
        <SettingsBar settings={settings} setSettings={setSettings} />

        {/* Status / Welcome */}
        {state.images.length === 0 && !state.isGenerating && (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <Sparkles size={48} className="text-zinc-700 mb-4" />
            <h2 className="text-xl font-medium mb-2">Create your first vibe</h2>
            <p className="text-zinc-500 text-sm max-w-[240px]">
              Try something like "Neon jellyfish floating in a cosmic rain forest, macro photography"
            </p>
          </div>
        )}

        {/* Error State */}
        {state.error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 rounded-2xl flex items-start gap-3 text-red-400 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p>{state.error}</p>
          </div>
        )}

        {/* Image Grid */}
        <div className="grid grid-cols-2 gap-4">
          {state.isGenerating && (
            Array(4).fill(0).map((_, i) => (
              <div 
                key={`loading-${i}`} 
                className={`bg-zinc-900 rounded-2xl animate-pulse flex flex-col items-center justify-center relative overflow-hidden`}
                style={{ aspectRatio: settings.aspectRatio.split(':').join('/') }}
              >
                <Loader2 className="animate-spin text-zinc-700 mb-2" size={24} />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-800/20 to-transparent" />
              </div>
            ))
          )}
          {state.images.map((image) => (
            <button
              key={image.id}
              onClick={() => setState(prev => ({ ...prev, selectedImage: image }))}
              className="group relative overflow-hidden rounded-2xl border border-zinc-900 transition-all hover:border-zinc-700 active:scale-[0.98]"
              style={{ aspectRatio: image.aspectRatio.split(':').join('/') }}
            >
              <img 
                src={image.base64} 
                alt={image.prompt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </button>
          ))}
        </div>
      </main>

      {/* Persistent Input Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-40">
        <form 
          onSubmit={handleGenerate}
          className="max-w-xl mx-auto relative group"
        >
          {remixReference && (
            <div className="absolute bottom-full left-0 right-0 mb-3 animate-in slide-in-from-bottom-2">
              <div className="bg-zinc-900 p-2 rounded-xl border border-zinc-800 flex items-center gap-3 shadow-xl">
                <img src={remixReference.base64} className="w-10 h-10 rounded-md object-cover" />
                <div className="flex-1">
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Remixing Vibe</p>
                  <p className="text-xs text-white truncate max-w-[200px]">{remixReference.prompt}</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setRemixReference(null)}
                  className="p-1 hover:text-white text-zinc-500"
                >
                  <Lock size={14} className="rotate-45" />
                </button>
              </div>
            </div>
          )}

          <div className="relative flex items-center">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your desired vibe..."
              className="w-full bg-zinc-900 text-white pl-4 pr-16 py-4 rounded-2xl border border-zinc-800 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all placeholder:text-zinc-600 shadow-2xl"
            />
            <button
              disabled={state.isGenerating || !prompt.trim()}
              className="absolute right-2 p-3 bg-white text-black rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-90"
            >
              {state.isGenerating ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <Sparkles size={20} />
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Fullscreen Image Modal */}
      {state.selectedImage && (
        <ImageModal
          image={state.selectedImage}
          onClose={() => setState(prev => ({ ...prev, selectedImage: null }))}
          onRemix={handleRemix}
        />
      )}
    </div>
  );
};

export default App;
