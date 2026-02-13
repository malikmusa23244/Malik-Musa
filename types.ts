
export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface GeneratedImage {
  id: string;
  url: string;
  base64: string;
  prompt: string;
  aspectRatio: AspectRatio;
  size: ImageSize;
}

export interface GenerationSettings {
  aspectRatio: AspectRatio;
  size: ImageSize;
}

export interface AppState {
  images: GeneratedImage[];
  isGenerating: boolean;
  selectedImage: GeneratedImage | null;
  error: string | null;
}
