import { PromptEngine, PromptStyle, RefinementStrictness } from '../types';

export interface BlueprintRecipe {
  id: string;
  title: string;
  description: string;
  category: 'image' | 'video' | 'lipsync' | 'tts';
  engine: PromptEngine;
  style: PromptStyle;
  icon: string;
  exampleInput: string;
  systemHint: string;
}

export const BLUEPRINT_RECIPES: BlueprintRecipe[] = [
  {
    id: 'flux-photoreal',
    title: 'Flux Tactical Realism',
    description: 'Generates breathtaking photorealistic image prompts with extreme tactile texturing, lighting parameters, and camera configurations optimized for FLUX.',
    category: 'image',
    engine: 'FLUX',
    style: 'Precision/Scientific',
    icon: 'Camera',
    exampleInput: 'a determined cybernetic visual engineer focusing in a modern dark terminal workspace',
    systemHint: 'Specify 35mm lens, f/1.8 aperture, cinematic cool shadows balanced with golden studio key light, highly detailed human skin texture, raw photo-style metadata, and no plastic airbrushing.'
  },
  {
    id: 'flux-uncensored',
    title: 'Ideogram Typographic Vector',
    description: 'Perfect recipe for generating edgy, crisp graphic layouts, retro-inspired typographies and exact readable texts inside illustrations using Ideogram.',
    category: 'image',
    engine: 'Ideogram',
    style: 'Unfiltered/Raw',
    icon: 'Flame',
    exampleInput: 'photorealistic neon-drenched dark gritty alleyway with futuristic rebel graffiti with bold shiny sticker reading "CYBER-DRAFT"',
    systemHint: 'Inject unfiltered terminology, command-style typography layout guidelines, text alignment hints, bold colors, and exact letter rendering constraints.'
  },
  {
    id: 'pony-expressive',
    title: 'Seedream Master Illustrate',
    description: 'Generates beautiful illustrative, stylized anime, cartoons, or majestic webtoon layouts with deep custom lighting parameters.',
    category: 'image',
    engine: 'Seedream',
    style: 'Creative/Novel',
    icon: 'Sparkles',
    exampleInput: 'cyberpunk hacker girl typing frantically at floating holograms',
    systemHint: 'Inject stylized tags: "detailed master keys, vibrant cel shading, highly expressive facial features, floating dynamic light rings, dramatic angle, anime screen capture".'
  },
  {
    id: 'luma-motion',
    title: 'Runway Cinematic Motions',
    description: 'Generates state-of-the-art camera instructions and dynamic physics for Runway text-to-video, detailing zoom, pan, dolly, speed, and lens sweeps.',
    category: 'video',
    engine: 'Runway',
    style: 'Creative/Novel',
    icon: 'Film',
    exampleInput: 'a luxury sports car speeding down a wet mountain pass',
    systemHint: 'Specify cinematic camera sweep, dramatic drone view tracking close to the car body, volumetric fog, water droplets splashing, dynamic motion interpolation, fast-paced cinematic acceleration.'
  },
  {
    id: 'kling-action',
    title: 'Kling Realistic Action Physics',
    description: 'Configures highly stable human biomechanics and environmental interactions for Kling Video, avoiding floating distortions or phantom limbs during fast actions.',
    category: 'video',
    engine: 'Kling Video',
    style: 'Precision/Scientific',
    icon: 'Zap',
    exampleInput: 'a futuristic soldier performing an high-energy tactical slide through a collapsing glass corridor',
    systemHint: 'Define strict path of motion, precise structural gravity, physical interaction with debris, realistic glass shatter dynamics, continuous facial focus, and high cinematic texture stability.'
  },
  {
    id: 'liveportrait-actor',
    title: 'HeyGen Conversational Avatar',
    description: 'Finesse facial keypoints and micro-expressions for HeyGen driving video. Controls eye contact consistency, posture sway, and natural mouth motion.',
    category: 'lipsync',
    engine: 'HeyGen',
    style: 'Precision/Scientific',
    icon: 'Smile',
    exampleInput: 'a majestic corporate administrator giving a subtle knowing smirk at a boardroom table',
    systemHint: 'Command precise ocular tracking, lifelike asymmetrical lip curl, rapid micro-blinks, maintaining skin specular reflection, and matching light direction of the driving template.'
  },
  {
    id: 'wav2lip-sync',
    title: 'Sync Labs Cohesive Sync',
    description: 'Formats inputs specifically for raw speech video sync. Matches audio amplitude spikes to fast word-pronunciation cues and keeps mouth edges sharp and unblurred.',
    category: 'lipsync',
    engine: 'Sync',
    style: 'Brutalist/Brief',
    icon: 'MessageSquare',
    exampleInput: 'a retro-anchor reading technical server warning logs',
    systemHint: 'Focus purely on dynamic mouth movement markers, clean chin contour definition, high-contrast teeth/lip transitions, and removing phantom mouth artifacts from the background.'
  },
  {
    id: 'xtts-clone',
    title: 'ElevenLabs Voice Styling',
    description: 'Formulates spoken speech pacing, phonetic punctuation, and voice emotion cues (e.g., breathy, authoritative, sarcastic) for ElevenLabs voice generation.',
    category: 'tts',
    engine: 'ElevenLabs',
    style: 'Creative/Novel',
    icon: 'Volume2',
    exampleInput: 'a deep robotic narrator warning passengers that oxygen levels are dropping',
    systemHint: 'Inject precise dramatic breath pauses [gasp], dry pacing, low guttural cadence, high-stakes alarm sounds in the distance, and precise phonetic spelling for specialized mechanical terminology.'
  },
  {
    id: 'kokoro-audiobook',
    title: 'F5 TTS Emotional Staging',
    description: 'A master recipe for lightweight, ultra-realistic narration styling. Focuses style variables on vocal resonance, micro-breath pauses, and voice style mimicry.',
    category: 'tts',
    engine: 'F5 TTS',
    style: 'Instruction-First',
    icon: 'BookOpen',
    exampleInput: 'the introductory prologue of an ancient cyberpunk spellbook',
    systemHint: 'Structure the text flow with deliberate rhythmic punctuation, clear distinction between narrator prose and character voices, crisp sibilance control, and organic paragraph transitions.'
  }
];
