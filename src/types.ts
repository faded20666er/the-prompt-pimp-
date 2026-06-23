export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isClarifying?: boolean;
  attachment?: {
    name: string;
    type: string;
    data: string; // base64 representation
  };
}

export type ViewPanel = 'chat' | 'blueprints' | 'vault';

export type PromptEngine = 
  // Image
  | 'FLUX'
  | 'Seedream'
  | 'Imagen'
  | 'WAN Image'
  | 'Ideogram'
  | 'MiniMax Image'
  | 'ComfyUI'
  | 'Grok'
  // Video
  | 'Runway'
  | 'VEO'
  | 'Kling Video'
  | 'Seedance'
  | 'WAN Video'
  | 'Hailuo'
  | 'PrunaAI'
  | 'HappyHorse'
  | 'Fabric'
  | 'DreamActor'
  | 'ToonCrafter'
  // Voice
  | 'ElevenLabs'
  | 'Inworld'
  | 'MiniMax Voice'
  | 'Gemini Voice'
  | 'Resemble'
  | 'Tortoise'
  | 'F5 TTS'
  | 'OpenVoice'
  // Lip Sync
  | 'PixVerse'
  | 'Sync'
  | 'HeyGen'
  | 'Kling LipSync';
export type PromptStyle = 'Precision/Scientific' | 'Creative/Novel' | 'Brutalist/Brief' | 'Unfiltered/Raw' | 'Instruction-First';
export type RefinementStrictness = 'Auto-Enhance' | 'Interactive (Ask Questions)';

export interface TunerSettings {
  engine: PromptEngine;
  style: PromptStyle;
  strictness: RefinementStrictness;
}

export interface SavedPrompt {
  id: string;
  title: string;
  originalInput: string;
  enhancedPrompt: string;
  engine: PromptEngine;
  style: PromptStyle;
  tags: string[];
  createdAt: string;
}

export interface ChatResponse {
  text: string;
  navigate?: ViewPanel;
  enhancedPrompt?: string;
  styleUpdate?: Partial<TunerSettings>;
  clarificationNeeded?: boolean;
}
