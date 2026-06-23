import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Terminal, 
  Copy, 
  Save, 
  BookOpen, 
  Trash2, 
  HelpCircle, 
  Sliders, 
  History, 
  ChevronRight, 
  Download, 
  Check, 
  Plus, 
  Wand2, 
  Flame, 
  Search, 
  Share2, 
  Layers, 
  ArrowRight,
  Info,
  Menu,
  X,
  Maximize2,
  Minimize2,
  RotateCcw,
  Film,
  Smile,
  Volume2,
  Image,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, ViewPanel, TunerSettings, SavedPrompt, ChatResponse, PromptEngine, PromptStyle, RefinementStrictness } from './types';
import { BLUEPRINT_RECIPES, BlueprintRecipe } from './data/blueprints';

// Helper function to safely parse and highlight text blocks
function FormattedText({ text }: { text: string }) {
  if (!text) return null;
  
  const paragraphs = text.split('\n');
  return (
    <div className="space-y-2.5 font-sans leading-relaxed text-zinc-100">
      {paragraphs.map((p, idx) => {
        // Strip out brackets or code structures
        if (p.trim().startsWith('- ') || p.trim().startsWith('* ')) {
          const content = p.trim().substring(2);
          return (
            <ul key={idx} className="list-disc pl-5 text-zinc-350">
              <li>{parseInline(content)}</li>
            </ul>
          );
        }
        if (p.trim().startsWith('[') && p.trim().endsWith(']')) {
          return (
            <div key={idx} className="my-2 bg-[#09090b] border border-[#27272a] px-3 py-1.5 rounded text-xs font-mono text-[#dfb85a] inline-block">
              {p}
            </div>
          );
        }
        return <p key={idx}>{parseInline(p)}</p>;
      })}
    </div>
  );
}

function parseInline(content: string) {
  // Simple regex parser for bold ** and inline `code`
  const parts = content.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-extrabold text-white text-shadow-sm">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="px-1.5 py-0.5 bg-[#09090b] border border-[#27272a] rounded font-mono text-xs text-[#dfb85a]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

const MODEL_GROUPS = [
  {
    category: 'AI Image (Locked-in)',
    models: [
      'FLUX',
      'Seedream',
      'Imagen',
      'WAN Image',
      'Ideogram',
      'MiniMax Image',
      'ComfyUI',
      'Grok'
    ] as PromptEngine[]
  },
  {
    category: 'AI Video Production',
    models: [
      'Runway',
      'VEO',
      'Kling Video',
      'Seedance',
      'WAN Video',
      'Hailuo',
      'PrunaAI',
      'HappyHorse',
      'Fabric',
      'DreamActor',
      'ToonCrafter'
    ] as PromptEngine[]
  },
  {
    category: 'Vocal TTS & Cloning',
    models: [
      'ElevenLabs',
      'Inworld',
      'MiniMax Voice',
      'Gemini Voice',
      'Resemble',
      'Tortoise',
      'F5 TTS',
      'OpenVoice'
    ] as PromptEngine[]
  },
  {
    category: 'Lip Sync & Coherence',
    models: [
      'PixVerse',
      'Sync',
      'HeyGen',
      'Kling LipSync'
    ] as PromptEngine[]
  }
];

export default function App() {
  // Persistent Local State
  const [view, setView] = useState<ViewPanel>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<TunerSettings>({
    engine: 'FLUX',
    style: 'Creative/Novel',
    strictness: 'Interactive (Ask Questions)',
  });
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [nsfwEnabled, setNsfwEnabled] = useState<boolean>(true);
  const [attachedImage, setAttachedImage] = useState<{ name: string; type: string; data: string } | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  
  // UI & Controller State
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saveTitle, setSaveTitle] = useState('');
  const [savingPromptId, setSavingPromptId] = useState<string | null>(null);
  
  // Filtering & Laboratory States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'image' | 'video' | 'lipsync' | 'tts'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showTunerMobile, setShowTunerMobile] = useState(false);

  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Initialize and load saved state from localStorage
  useEffect(() => {
    const localSaved = localStorage.getItem('saved_blueprints');
    if (localSaved) {
      try {
        setSavedPrompts(JSON.parse(localSaved));
      } catch (err) {
        console.error("Failed to parse saved blueprints:", err);
      }
    }

    // Default Greeting Message
    setMessages([
      {
        id: 'welcome-message',
        role: 'assistant',
        content: `Yo! Let's cook some absolute bangers. 🔥 I'm your resident **Expert Prompt Architect**.\n\nI take your regular, half-baked thoughts and optimize them **10 times better**. I specialize in structured variables, rigorous limits, and target engine parameters. Oh, and don't worry—I don't shy away from NSFW or spicy concepts. If you want something bold and direct, I'm down to business.\n\n**Ask me anything, feed me a basic prompt, or try clicking on a recipe in the Blueprint Lab!** If you want me to configure your engine or pull up your saved prompts, just ask. Let's get right to it!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, []);

  // Save prompts list to local storage when changed
  useEffect(() => {
    if (savedPrompts.length > 0) {
      localStorage.setItem('saved_blueprints', JSON.stringify(savedPrompts));
    }
  }, [savedPrompts]);

  // Scroll to bottom on new messages
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Toast Triggers
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast("Only image file formats are accepted for prompt blueprinting!");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setAttachedImage({
        name: file.name,
        type: file.type,
        data: base64String
      });
      showToast(`Loaded reference image: ${file.name}`);
    };
    reader.onerror = () => {
      showToast("Error reading file content. Please try a different image.");
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast("Prompt copied to clipboard! Ready to launch.");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateNewPrompt = (title: string, original: string, enhanced: string) => {
    if (!title.trim()) {
      showToast("Give your optimized blueprint a clean name!");
      return;
    }
    const newPrompt: SavedPrompt = {
      id: `p-${Date.now()}`,
      title: title.trim(),
      originalInput: original,
      enhancedPrompt: enhanced,
      engine: settings.engine,
      style: settings.style,
      tags: [settings.engine, settings.style.split('/')[0]],
      createdAt: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    };

    const updated = [newPrompt, ...savedPrompts];
    setSavedPrompts(updated);
    localStorage.setItem('saved_blueprints', JSON.stringify(updated));
    setSavingPromptId(null);
    setSaveTitle('');
    showToast(`"${title}" safely persisted inside the Saved Vault!`);
  };

  const handleDeleteSaved = (id: string) => {
    const updated = savedPrompts.filter(p => p.id !== id);
    setSavedPrompts(updated);
    localStorage.setItem('saved_blueprints', JSON.stringify(updated));
    showToast("Blueprint recycled into scrap content.");
  };

  // Switch tabs and log internal simulator context
  const handleNavigateView = (target: ViewPanel) => {
    setView(target);
    showToast(`Switching active panel to: ${target.toUpperCase()}`);
  };

  // Submit chat interaction to backend API
  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || userInput).trim() || (attachedImage ? "Reverse-engineer and optimize a spectacular generative prompt matching this styled reference image." : "");
    if (!textToSend && !attachedImage) return;

    setUserInput('');
    setLoading(true);

    const userMsgId = `m-${Date.now()}`;
    const userMsg: Message = {
      id: userMsgId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: attachedImage ? {
        name: attachedImage.name,
        type: attachedImage.type,
        data: attachedImage.data
      } : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setAttachedImage(null);

    try {
      const chatHistory = [...messages, userMsg].slice(-8); // Limit history for context size

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory,
          settings: {
            ...settings,
            nsfwEnabled
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned error status ${response.status}`);
      }

      const data: ChatResponse = await response.json();

      // Implement Live UI Navigation / Config Adjustments requested by Bot
      if (data.styleUpdate) {
        setSettings(prev => ({
          ...prev,
          ...data.styleUpdate
        }));
        showToast("Bot auto-configured the style tuner Deck!");
      }

      if (data.navigate) {
        setView(data.navigate);
      }

      // Format bot output block
      let botContent = data.text;
      if (data.enhancedPrompt) {
        botContent += `\n\n### 🔧 Architected Prompt Blueprint Loaded Above!`;
      }

      const botMsg: Message = {
        id: `m-bot-${Date.now()}`,
        role: 'assistant',
        content: botContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        // Inject custom structure properties from API JSON if present
        isClarifying: data.clarificationNeeded
      };

      // If the API generated a direct prompt, we bundle it inside the bot message object fields
      // and let React handle the styling cleanly.
      if (data.enhancedPrompt) {
        // We can append or attach metadata
        (botMsg as any).enhancedPrompt = data.enhancedPrompt;
        (botMsg as any).originalInput = textToSend;
      }

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: `m-err-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ **Architect Error**: Pipeline failed. Make sure your local \`GEMINI_API_KEY\` is configured in details. Here's what crashed: \`${err.message || err}\``,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Launch a template directly
  const handleLoadRecipe = (recipe: BlueprintRecipe) => {
    setSettings({
      engine: recipe.engine,
      style: recipe.style,
      strictness: 'Interactive (Ask Questions)'
    });
    
    setView('chat');
    setUserInput(recipe.exampleInput);
    showToast(`Loaded "${recipe.title}". Adjust settings or hit Launch!`);
    
    // Auto populate greeting chat logs
    setMessages(prev => [
      ...prev,
      {
        id: `recipe-sys-${Date.now()}`,
        role: 'assistant',
        content: `🤖 Loaded Recipe Profile: **${recipe.title}** configured with engine **${recipe.engine}** and style **${recipe.style}**. Ready to process prompt input: *"${recipe.exampleInput}"*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Filter recipes inside lab panel
  const filteredRecipes = selectedCategory === 'all' 
    ? BLUEPRINT_RECIPES 
    : BLUEPRINT_RECIPES.filter(r => r.category === selectedCategory);

  // Filter Vault items
  const filteredVault = savedPrompts.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.enhancedPrompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col font-sans selection:bg-[#dfb85a] selection:text-black">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#0c0c0e] border border-[#dfb85a]/70 shadow-lg shadow-black px-4 py-2.5 rounded-full text-xs font-semibold text-[#dfb85a] flex items-center space-x-2.5 backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 text-[#dfb85a] animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER BAR */}
      <header className="border-b border-[#27272a]/80 bg-[#0c0c0e]/95 backdrop-blur px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3" id="logo-block">
          <div className="w-10 h-10 bg-gradient-to-tr from-[#9a7a35] via-[#dfb85a] to-[#fefced] rounded-lg p-[1.5px] flex items-center justify-center cursor-pointer hover:rotate-6 hover:scale-105 transition-all shadow-[0_0_20px_rgba(223,184,90,0.25)] relative overflow-hidden group">
            <div className="w-full h-full bg-[#0c0c0e] rounded-[7px] flex items-center justify-center relative">
              {/* Diamond glitter background sparks */}
              <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:6px_6px] opacity-40"></div>
              {/* Sparkling S representation of diamond encusted */}
              <span className="text-[#dfb85a] font-serif font-black text-lg tracking-wider filter drop-shadow-[0_0_1px_rgba(255,255,255,0.9)] drop-shadow-[0_0_4px_#dfb85a]">S</span>
            </div>
          </div>
          <div>
            <h1 className="text-sm md:text-md font-black font-display tracking-widest text-[#fafafa] flex items-center gap-1.5 uppercase">
              <span>PIMP MY PROMPT</span>
              <span className="text-[#dfb85a] font-sans font-bold tracking-normal text-[10px] normal-case bg-[#dfb85a]/10 border border-[#dfb85a]/30 px-2 py-0.5 rounded-full">Pro</span>
            </h1>
            <p className="text-[9px] text-[#dfb85a]/70 font-mono uppercase tracking-[0.15em] font-semibold">Smoke Shaq Studio Atelier</p>
          </div>
        </div>

        {/* Global Stats */}
        <div className="hidden lg:flex items-center space-x-4 text-xs font-mono bg-[#18181b] border border-[#27272a] px-4 py-2 rounded-xl text-zinc-400">
          <div className="flex items-center space-x-1.5 border-r border-[#27272a] pr-4">
            <span className="w-2 h-2 rounded-full bg-[#dfb85a] animate-pulse"></span>
            <span>Status: <b className="text-[#dfb85a] uppercase text-[11px]">Optimized</b></span>
          </div>
          <div className="flex items-center space-x-1.5">
            <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
            <span>Vault items: <b className="text-white">{savedPrompts.length}</b></span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Mobile Settings Toggle */}
          <button 
            onClick={() => setShowTunerMobile(!showTunerMobile)}
            className="md:hidden p-2.5 rounded-lg border border-[#27272a] bg-[#18181b] text-zinc-300 hover:text-white"
            title="Tuner Deck Settings"
            id="tuner-mobile-btn"
          >
            <Sliders className="w-4.5 h-4.5 text-[#dfb85a]" />
          </button>
        </div>
      </header>

      {/* WORKSPACE CONTAINER */}
      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* VIEW NAVIGATION BAR */}
        <nav className="w-full md:w-64 bg-[#0c0c0e] border-b md:border-b-0 md:border-r border-[#27272a] p-3 md:p-4 flex flex-row md:flex-col justify-around md:justify-start gap-2 max-h-none md:max-h-screen">
          <div className="hidden md:block text-[10px] text-zinc-600 font-bold uppercase tracking-widest px-2 mb-3 font-mono">
            Command Center
          </div>

          <button
            id="nav-chat-btn"
            onClick={() => handleNavigateView('chat')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              view === 'chat' 
                ? 'bg-[#18181b] border border-[#dfb85a]/30 text-[#dfb85a] shadow-inner'
                : 'text-zinc-400 hover:bg-[#18181b]/30 hover:text-white'
            }`}
          >
            <Terminal className={`w-4 h-4 ${view === 'chat' ? 'text-[#dfb85a]' : 'text-zinc-500'}`} />
            <span>Command Center</span>
          </button>

          <button
            id="nav-blueprints-btn"
            onClick={() => handleNavigateView('blueprints')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              view === 'blueprints' 
                ? 'bg-[#18181b] border border-[#dfb85a]/30 text-[#dfb85a] shadow-inner'
                : 'text-zinc-400 hover:bg-[#18181b]/30 hover:text-white'
            }`}
          >
            <BookOpen className={`w-4 h-4 ${view === 'blueprints' ? 'text-[#dfb85a]' : 'text-zinc-500'}`} />
            <span>Blueprint Lab</span>
          </button>

          <button
            id="nav-vault-btn"
            onClick={() => handleNavigateView('vault')}
            className={`flex-1 md:flex-none flex items-center justify-center md:justify-start space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
              view === 'vault' 
                ? 'bg-[#18181b] border border-[#dfb85a]/30 text-[#dfb85a] shadow-inner'
                : 'text-zinc-400 hover:bg-[#18181b]/30 hover:text-white'
            }`}
          >
            <Save className={`w-4 h-4 ${view === 'vault' ? 'text-[#dfb85a]' : 'text-zinc-500'}`} />
            <span>Saved Vault</span>
            {savedPrompts.length > 0 && (
              <span className="ml-auto hidden md:inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-mono leading-none bg-[#dfb85a]/10 border border-[#dfb85a]/30 text-[#dfb85a]">
                {savedPrompts.length}
              </span>
            )}
          </button>

          <div className="hidden md:block mt-auto border-t border-[#27272a] pt-4 px-2">
            <div className="p-3.5 bg-[#09090b] border border-[#27272a] rounded-xl space-y-2">
              <span className="text-[10px] font-mono font-bold tracking-wider text-[#dfb85a] block">SITE GUIDANCE TIP</span>
              <p className="text-[10.5px] text-zinc-400 leading-normal">
                Want to change models instantly? Simply tell the assistant: <span className="text-[#dfb85a] mt-1 block italic font-mono bg-[#0c0c0e] px-1 py-0.5 rounded border border-[#27272a]">"switch my engine to FLUX"</span>
              </p>
            </div>
          </div>
        </nav>

        {/* MAIN PANEL VIEW MODULES */}
        <main className="flex-1 flex flex-col bg-[#09090b] overflow-hidden">
          
          {/* VIEW 1: DRAFT ROOM (CHATBOT INTERACTIVE WORKSPACE) */}
          {view === 'chat' && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Active Tuning Dashboard Bar */}
              <div className="bg-[#0c0c0e]/80 px-4 py-2 border-b border-[#27272a] flex items-center justify-between text-xs font-mono text-zinc-400">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-3.5 h-3.5 text-[#dfb85a]" />
                  <span>Interactive Refinement Deck:</span>
                  <span className="text-[#dfb85a] font-semibold bg-[#27272a] px-1.5 py-0.5 rounded border border-zinc-700">{settings.engine}</span>
                  <span className="px-1 text-zinc-700">|</span>
                  <span className="text-zinc-300">{settings.style}</span>
                </div>
                <div className="hidden sm:flex items-center space-x-1">
                  <span>Strictness:</span>
                  <span className="text-[#dfb85a] font-semibold">{settings.strictness}</span>
                </div>
              </div>

              {/* Chat Scroll container */}
              <div className="flex-1 overflow-y-auto px-4 py-6 md:p-6 space-y-6">
                {messages.map((msg, index) => (
                  <div 
                    key={msg.id || index}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {/* Role Header */}
                    <div className="text-[10px] font-mono text-zinc-500 mb-1 px-1 flex items-center space-x-1.5">
                      {msg.role === 'user' ? (
                        <>
                           <span>YOU</span>
                           <span className="w-1.5 h-1.5 rounded-full bg-[#dfb85a]"></span>
                           <span>{msg.timestamp}</span>
                        </>
                      ) : (
                        <>
                           <Sparkles className="w-3 h-3 text-[#dfb85a]" />
                           <span className="text-[#dfb85a] font-bold uppercase tracking-wider">Expert Architect</span>
                           <span className="w-1.5 h-1.5 rounded-full bg-[#dfb85a]"></span>
                           <span>{msg.timestamp}</span>
                           {msg.isClarifying && (
                             <span className="bg-[#9a7a35]/40 border border-[#dfb85a]/30 text-[#fefced] text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ml-2 animate-pulse">
                               Clarifying
                             </span>
                           )}
                        </>
                      )}
                    </div>

                    {/* Content Box */}
                    <div className={`p-4 md:p-5 rounded-2xl max-w-full md:max-w-3xl leading-relaxed shadow-lg border transition-all ${
                      msg.role === 'user' 
                        ? 'bg-[#27272a] border border-[#3f3f46] text-[#fafafa] rounded-tr-none' 
                        : 'bg-[#1c1c1f] border border-[#dfb85a33] shadow-[0_0_40px_rgba(223,184,90,0.05)] text-[#fafafa] rounded-tl-none'
                    }`}>
                      <FormattedText text={msg.content} />

                      {msg.attachment && msg.attachment.data && (
                        <div className="mt-3 relative rounded-xl overflow-hidden border border-[#dfb85a33] max-w-xs group bg-[#09090b]">
                          <img 
                            src={msg.attachment.data} 
                            alt={msg.attachment.name || "Uploaded Reference"} 
                            className="w-full max-h-52 object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-black/75 px-3 py-1.5 text-[10px] font-mono text-zinc-400 truncate flex items-center space-x-1">
                            <Image className="w-3.5 h-3.5 text-[#dfb85a]" />
                            <span className="truncate">{msg.attachment.name}</span>
                          </div>
                        </div>
                      )}

                      {/* EXTRA ENHANCED PROMPT CONTAINER IF ASSISTANT OUTPUTTED A PROMPT BLUEPRINT */}
                      {(msg as any).enhancedPrompt && (
                        <div className="mt-5 border-t border-[#27272a] pt-5 space-y-4">
                          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                            <span className="flex items-center space-x-1.5 text-xs text-[#dfb85a] font-mono font-bold tracking-wider">
                              <Wand2 className="w-4 h-4 text-[#dfb85a]" />
                              <span>10X SUPERCHARGED BLUEPRINT LOADED</span>
                            </span>
                            <div className="flex items-center space-x-2.5">
                              {/* Copy Button */}
                              <button
                                onClick={() => handleCopy((msg as any).enhancedPrompt, msg.id)}
                                className="px-3 py-1.5 rounded-lg border border-[#dfb85a] text-[#dfb85a] bg-transparent text-[11px] font-bold uppercase tracking-tight hover:bg-[#dfb85a]/10 transition-all cursor-pointer"
                              >
                                {copiedId === msg.id ? 'Copied' : 'Copy Prompt'}
                              </button>

                              {/* Save Vault Drawer / dialog initiator */}
                              {savingPromptId !== msg.id ? (
                                <button
                                  onClick={() => {
                                    setSavingPromptId(msg.id);
                                    setSaveTitle((msg as any).originalInput?.slice(0, 30) + ' Refined' || 'Optimized Prompt');
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-[#dfb85a] text-black text-[11px] font-black uppercase tracking-tight hover:brightness-110 transition-all cursor-pointer"
                                >
                                  <span>Save to Vault</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => setSavingPromptId(null)}
                                  className="px-3 py-1.5 rounded-lg border border-zinc-700 text-[11px] font-bold text-zinc-400 hover:text-white uppercase tracking-tight"
                                >
                                  <span>Cancel</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Quick Edit Name Row for Saving */}
                          {savingPromptId === msg.id && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-3 bg-[#0c0c0e] border border-[#27272a] rounded-xl flex flex-col sm:flex-row gap-2.5"
                            >
                              <div className="flex-1">
                                <label className="block text-[10px] font-mono text-zinc-500 mb-1 uppercase tracking-wider">Blueprint Save Title</label>
                                <input
                                  type="text"
                                  value={saveTitle}
                                  onChange={(e) => setSaveTitle(e.target.value)}
                                  placeholder="E.g., Cinematic Wet Alley Shot"
                                  className="w-full bg-[#18181b] border border-[#27272a] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#dfb85a]"
                                />
                              </div>
                              <div className="flex items-end">
                                <button
                                  onClick={() => handleCreateNewPrompt(saveTitle, (msg as any).originalInput, (msg as any).enhancedPrompt)}
                                  className="w-full sm:w-auto bg-[#dfb85a] text-black font-black uppercase px-3 py-1.5 rounded-lg text-xs hover:brightness-110"
                                >
                                  Confirm Save
                                </button>
                              </div>
                            </motion.div>
                          )}

                          {/* The Real Enhanced Prompt Display */}
                          <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4.5 font-mono text-[12.5px] text-[#dfb85a] whitespace-pre-wrap leading-relaxed shadow-inner max-h-[300px] overflow-y-auto selection:bg-[#dfb85a] selection:text-black">
                            {(msg as any).enhancedPrompt}
                          </div>
                          
                          <div className="text-[10px] text-zinc-500 font-mono flex flex-wrap items-center gap-2 uppercase tracking-wide">
                            <span>Tags Applied:</span>
                            <span className="px-1.5 py-0.5 bg-[#18181b] rounded border border-[#27272a]">{settings.engine}</span>
                            <span className="px-1.5 py-0.5 bg-[#18181b] rounded border border-[#27272a]">{settings.style}</span>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                ))}

                {/* Simulated Thinking / Loading indicator */}
                {loading && (
                  <div className="flex flex-col items-start">
                    <div className="text-[10px] font-mono text-zinc-500 mb-1 flex items-center space-x-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#dfb85a] rotate-12 animate-pulse" />
                      <span className="text-[#dfb85a] font-bold uppercase tracking-wider">Expert Architect</span>
                      <span className="text-[10px] text-zinc-500 italic">cooking prompt structure...</span>
                    </div>
                    <div className="bg-[#1c1c1f] border border-[#dfb85a33] p-5 rounded-2xl rounded-tl-none max-w-[280px] sm:max-w-md shadow flex items-center space-x-4">
                      <div className="flex items-center space-x-1.5 pr-2">
                        <div className="w-2.5 h-2.5 bg-[#dfb85a] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2.5 h-2.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2.5 h-2.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                      <span className="text-xs text-zinc-400 font-mono uppercase tracking-tight">Refining details 10x...</span>
                    </div>
                  </div>
                )}
                
                <div ref={endOfMessagesRef} />
              </div>

              {/* Chat Input Board Footer */}
              <div className="p-4 border-t border-[#27272a] bg-[#0c0c0e]/85 backdrop-blur">
                
                {/* Hidden Input File Trigger */}
                <input 
                  type="file" 
                  id="image-upload-input" 
                  accept="image/*" 
                  onChange={handleFileSelect} 
                  className="hidden" 
                />

                {/* File Upload Zone supporting Click, Drag & Drop */}
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`max-w-3xl mx-auto mb-3.5 p-2.5 px-3.5 rounded-xl border transition-all duration-200 flex flex-wrap gap-3 items-center justify-between ${
                    isDragging 
                      ? 'border-[#dfb85a] bg-[#dfb85a]/10 animate-pulse' 
                      : attachedImage 
                        ? 'border-[#dfb85a]/40 bg-[#dfb85a]/5'
                        : 'border-dashed border-[#27272a] bg-[#0d0d0f]/20 hover:border-zinc-700'
                  }`}
                >
                  {attachedImage ? (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center space-x-3 min-w-0">
                        <img 
                          src={attachedImage.data} 
                          alt="Loaded upload preview" 
                          className="w-10 h-10 object-cover rounded-lg border border-[#dfb85a]/30"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-[#dfb85a] font-bold truncate">{attachedImage.name}</p>
                          <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Style Reference Attached</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setAttachedImage(null)}
                        className="p-1 px-2.5 text-[10px] font-mono uppercase bg-red-950/40 hover:bg-red-900/60 border border-red-900/50 text-red-450 rounded-lg focus:outline-none transition-all flex items-center space-x-1 cursor-pointer"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-2.5">
                      <div className="flex items-center space-x-2.5">
                        <button 
                          type="button" 
                          onClick={() => document.getElementById('image-upload-input')?.click()}
                          className="px-3 py-1.5 rounded-lg border border-[#dfb85a33] hover:border-[#dfb85a] hover:bg-[#dfb85a]/10 bg-[#18181b] text-zinc-300 hover:text-white text-xs font-mono font-bold flex items-center space-x-2 cursor-pointer transition-all duration-200"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#dfb85a]" />
                          <span>Upload Reference Image</span>
                        </button>
                        <span className="hidden md:inline text-[11px] text-zinc-500 font-mono uppercase tracking-wider">
                          or drag & drop
                        </span>
                      </div>
                      <span className="text-[10.5px] text-zinc-550 max-w-sm italic sm:text-right leading-tight">
                        Give me a reference image or visual model, and I'll take it from there!
                      </span>
                    </div>
                  )}
                </div>

                <div className="max-w-3xl mx-auto flex gap-2.5 items-stretch relative">
                  <textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Feed me raw ideas, I'll make them 10x better..."
                    className="flex-1 bg-[#18181b] border border-[#27272a] hover:border-[#3f3f46] focus:border-[#dfb85a] focus:outline-none rounded-xl text-zinc-200 text-xs px-4 py-3 placeholder:text-zinc-650 leading-normal resize-none h-14 max-h-32 shadow-inner transition-all duration-200"
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={loading || (!userInput.trim() && !attachedImage)}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-2 bg-gradient-to-r from-[#9a7a35] via-[#dfb85a] to-[#fefced] text-black border border-[#dfb85a]/20 shadow-[0_0_15px_rgba(223,184,90,0.2)] hover:scale-[1.01] transition-all hover:brightness-110 cursor-pointer ${
                      (loading || (!userInput.trim() && !attachedImage)) ? 'opacity-40 hover:scale-100 cursor-not-allowed' : ''
                    }`}
                  >
                    <span className="uppercase font-black tracking-tight text-zinc-950">Engineer Prompt</span>
                  </button>
                </div>
                <div className="max-w-3xl mx-auto mt-2 flex items-center justify-between text-[10px] text-zinc-500 font-mono px-1 uppercase tracking-wider">
                  <span>Enter to submit, Shift+Enter for newline</span>
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={() => {
                        const nextState = !nsfwEnabled;
                        setNsfwEnabled(nextState);
                        showToast(nextState ? "NSFW Content Engine Activated" : "NSFW Restrictions Enabled (SFW Mode)");
                      }}
                      className="flex items-center space-x-1.5 focus:outline-none cursor-pointer group"
                      title="Toggle NSFW prompt mode"
                    >
                      <div className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 ease-in-out ${nsfwEnabled ? 'bg-[#dfb85a]' : 'bg-zinc-700'}`}>
                        <div className={`w-3 h-3 rounded-full bg-black transition-transform duration-200 ease-in-out ${nsfwEnabled ? 'translate-x-3' : 'translate-x-0'}`} />
                      </div>
                      <span className={`transition-colors font-bold ${nsfwEnabled ? 'text-[#dfb85a]' : 'text-zinc-550 group-hover:text-zinc-300'}`}>
                        NSFW Enabled
                      </span>
                    </button>
                    <span className="text-zinc-800">•</span>
                    <span>Precision Mode</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: BLUEPRINT LABORATORY */}
          {view === 'blueprints' && (
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              
              <div className="border-b border-[#27272a] pb-5">
                <h2 className="text-lg md:text-xl font-display font-bold text-white flex items-center space-x-2">
                  <BookOpen className="w-5.5 h-5.5 text-[#dfb85a]" />
                  <span>Curated Blueprint Laboratory</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                  Start with premium engineered recipes. Select any blueprint below to auto-load pre-configured stylistic guides and seed prompts into the Drafting Command Center.
                </p>
              </div>

              {/* Category selector row */}
              <div className="flex flex-wrap gap-2 pt-1 font-mono">
                {(['all', 'image', 'video', 'lipsync', 'tts'] as const).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                      selectedCategory === cat
                        ? 'bg-[#18181b] border border-[#dfb85a]/45 text-[#dfb85a] shadow'
                        : 'bg-[#0c0c0e] border border-[#27272a] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat === 'all' && 'All Recipes'}
                    {cat === 'image' && 'AI Image'}
                    {cat === 'video' && 'AI Video'}
                    {cat === 'lipsync' && 'Lip Sync'}
                    {cat === 'tts' && 'Voice / TTS'}
                  </button>
                ))}
              </div>

              {/* Blueprint Cards Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredRecipes.map(recipe => (
                  <div
                    key={recipe.id}
                    className="p-5 bg-[#0c0c0e] border border-[#27272a] rounded-xl flex flex-col hover:border-[#dfb85a]/30 hover:shadow-[0_0_20px_rgba(223,184,90,0.03)] transition-all group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2.5 rounded-lg border flex items-center justify-center bg-[#18181b] border-[#27272a] text-[#dfb85a] ${
                          recipe.category === 'lipsync' ? 'animate-pulse' : ''
                        }`}>
                          {recipe.category === 'image' && <Sparkles className="w-5 h-5" />}
                          {recipe.category === 'video' && <Film className="w-5 h-5" />}
                          {recipe.category === 'lipsync' && <Smile className="w-5 h-5" />}
                          {recipe.category === 'tts' && <Volume2 className="w-5 h-5" />}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white group-hover:text-[#dfb85a] transition-colors">
                            {recipe.title}
                          </h3>
                          <span className="text-[10px] font-mono text-zinc-500 tracking-wide mt-0.5 inline-block">
                            TARGET: {recipe.engine} • STYLE: {recipe.style}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 mt-3 leading-relaxed flex-1">
                      {recipe.description}
                    </p>

                    {/* Example block */}
                    <div className="mt-4 p-3 bg-[#09090b] border border-[#27272a] rounded-xl space-y-1">
                      <span className="text-[9px] font-mono font-bold text-zinc-600 block uppercase">Draft Seed Input:</span>
                      <p className="text-[11px] font-mono text-zinc-300 italic">"{recipe.exampleInput}"</p>
                    </div>

                    {/* Loading/Execution bottom action */}
                    <button
                      onClick={() => handleLoadRecipe(recipe)}
                      className="mt-4 w-full py-2 bg-[#18181b] hover:bg-[#dfb85a]/5 border border-[#27272a] hover:border-[#dfb85a]/40 rounded-lg text-xs font-bold text-[#dfb85a] flex items-center justify-center space-x-2 transition-all cursor-pointer"
                    >
                      <span>Load Recipe into Drafting</span>
                      <ArrowRight className="w-3.5 h-3.5 mt-0.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 3: SAVED BLUEPRINT VAULT */}
          {view === 'vault' && (
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              
              <div className="border-b border-[#27272a] pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg md:text-xl font-display font-bold text-white flex items-center space-x-2">
                    <Save className="w-5.5 h-5.5 text-[#dfb85a]" />
                    <span>Saved Blueprint Vault</span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                    Review and reuse your previous engineered outputs. All optimized prompt blueprints stored inside this vault are saved safely in your browser local container.
                  </p>
                </div>
                
                {/* Search Bar */}
                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search titles, formulas, tags..."
                    className="w-full bg-[#0c0c0e] border border-[#27272a] rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-[#dfb85a] placeholder:text-zinc-650"
                  />
                </div>
              </div>

              {savedPrompts.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/20 border border-slate-950 rounded-2xl max-w-xl mx-auto my-6 space-y-4">
                  <History className="w-12 h-12 text-slate-600 mx-auto" />
                  <h3 className="font-bold text-white text-md">Vault is currently empty</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-normal">
                    When the Prompt Architectbot compiles an optimized prompt for you in the drafting room, click the **Save to Vault** action button to preserve it forever inside this console!
                  </p>
                  <button
                    onClick={() => setView('chat')}
                    className="px-4 py-2 bg-[#18181b] hover:bg-[#dfb85a]/10 border border-[#27272a] hover:border-[#dfb85a]/40 text-[#dfb85a] font-bold rounded-lg text-xs uppercase tracking-tight transition-all"
                  >
                    Go Back to Command Center
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase px-1">
                    Displaying {filteredVault.length} of {savedPrompts.length} Prompts
                  </div>

                  {filteredVault.map(vaultItem => (
                    <div
                      key={vaultItem.id}
                      className="p-5 bg-[#0c0c0e] border border-[#27272a] rounded-xl space-y-4 hover:border-[#dfb85a]/20 hover:shadow-[0_0_20px_rgba(223,184,90,0.03)] transition-all group"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#27272a] pb-3">
                        <div>
                          <h3 className="font-display font-semibold text-white text-sm group-hover:text-[#dfb85a] transition-colors">
                            {vaultItem.title}
                          </h3>
                          <span className="text-[10px] text-zinc-500 font-mono mt-0.5 block">
                            Compiled {vaultItem.createdAt} • Target Engine: {vaultItem.engine}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleCopy(vaultItem.enhancedPrompt, vaultItem.id)}
                            className="p-2 rounded-lg bg-[#18181b] hover:bg-[#dfb85a]/10 border border-[#27272a] hover:border-[#dfb85a]/30 text-zinc-300 hover:text-[#dfb85a] flex items-center gap-1 text-xs cursor-pointer transition-all"
                            title="Copy prompt blueprint"
                          >
                            {copiedId === vaultItem.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#dfb85a]" />
                                <span className="text-[#dfb85a] text-[11px] font-mono">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span className="text-[11px]">Copy Raw</span>
                              </>
                            )}
                          </button>
                          
                          <button
                            onClick={() => {
                              setUserInput(vaultItem.originalInput || '');
                              setSettings(prev => ({ ...prev, engine: vaultItem.engine, style: vaultItem.style }));
                              setView('chat');
                              showToast("Loaded blueprint back into drafting buffer!");
                            }}
                            className="p-2 rounded-lg bg-[#18181b] hover:bg-[#dfb85a]/10 border border-[#27272a] hover:border-[#dfb85a]/30 text-zinc-300 hover:text-[#dfb85a] flex items-center gap-1 text-xs cursor-pointer transition-all"
                            title="Run refinement again"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-[#dfb85a]" />
                            <span className="text-[11px]">Remix Draft</span>
                          </button>

                          <button
                            onClick={() => handleDeleteSaved(vaultItem.id)}
                            className="p-2 rounded-lg bg-[#18181b] hover:bg-rose-950 border border-[#27272a] hover:border-rose-500/30 text-zinc-500 hover:text-rose-450 transition-all"
                            title="Recycle prompt"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Display formula variables */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 font-sans">
                        <div className="bg-[#09090b] p-3.5 rounded-lg border border-[#27272a]">
                          <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                            Original Input Request:
                          </span>
                          <p className="text-[11px] text-zinc-300 italic">"{vaultItem.originalInput || 'Blank initial seeds.'}"</p>
                        </div>
                        <div className="bg-[#09090b] p-3.5 rounded-lg border border-[#27272a]">
                          <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                            Active Formula Styles:
                          </span>
                          <div className="flex flex-wrap gap-1.5 mt-0.5">
                            {vaultItem.tags.map((tag, tagIdx) => (
                              <span key={tagIdx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#18181b] border border-[#dfb85a]/20 text-[#dfb85a]">
                                {tag}
                              </span>
                            ))}
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#18181b] border border-zinc-700 text-zinc-300">
                                {vaultItem.style}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Content block */}
                      <pre className="bg-[#09090b] p-4 rounded-lg border border-[#27272a] text-[#dfb85a]/90 font-mono text-[11.5px] leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap select-all">
                        {vaultItem.enhancedPrompt}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </main>

        {/* SIDEBAR RIGHT: CONFIG TUNER DECK (DESKTOP PANEL) */}
        <aside className="hidden md:block w-76 border-l border-[#27272a] bg-[#0c0c0e] p-5 space-y-6">
          <div className="border-b border-[#27272a] pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4.5 h-4.5 text-[#dfb85a]" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Tuner Deck Config</h2>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-[#dfb85a] animate-pulse"></span>
          </div>

          {/* Engine selector */}
          <div className="space-y-3 font-sans">
            <label className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest block border-b border-[#27272a] pb-1.5">Target Model / Engine</label>
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {MODEL_GROUPS.map(group => (
                <div key={group.category} className="space-y-1">
                  <span className="text-[9px] font-mono font-bold text-[#dfb85a]/85 tracking-wide block uppercase px-1">
                    {group.category}
                  </span>
                  <div className="gap-1 flex flex-col">
                    {group.models.map(eng => (
                      <button
                        key={eng}
                        id={`engine-${eng.replace(/\s+/g, '-').replace(/[()]/g, '').toLowerCase()}`}
                        onClick={() => setSettings(prev => ({ ...prev, engine: eng }))}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                          settings.engine === eng
                            ? 'bg-[#18181b] border border-[#dfb85a]/50 text-[#dfb85a] font-bold shadow-inner'
                            : 'bg-[#09090b] border border-[#27272a] text-zinc-400 hover:text-white hover:bg-zinc-900/50'
                        }`}
                      >
                        <span className="truncate">{eng}</span>
                        {settings.engine === eng && <Check className="w-3.5 h-3.5 text-[#dfb85a]" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Prompt Style selector */}
          <div className="space-y-2 font-sans">
            <label className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider block">Enhanced Blueprint Style</label>
            <div className="gap-1 flex flex-col">
              {(['Precision/Scientific', 'Creative/Novel', 'Brutalist/Brief', 'Unfiltered/Raw', 'Instruction-First'] as PromptStyle[]).map(proStyle => (
                <button
                  key={proStyle}
                  id={`style-${proStyle.replace(/\//g, '-').replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => setSettings(prev => ({ ...prev, style: proStyle }))}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                    settings.style === proStyle
                      ? 'bg-[#18181b] border border-[#dfb85a] text-[#dfb85a] font-bold shadow-inner'
                      : 'bg-[#09090b] border border-[#27272a] text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{proStyle}</span>
                  {settings.style === proStyle && <Check className="w-3.5 h-3.5 text-[#dfb85a]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Strictness clarify selector */}
          <div className="space-y-2 font-sans">
            <label className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider block">Clarification Strictness</label>
            <div className="gap-1 flex flex-col">
              {(['Auto-Enhance', 'Interactive (Ask Questions)'] as RefinementStrictness[]).map(st => (
                <button
                  key={st}
                  id={`strictness-${st.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => setSettings(prev => ({ ...prev, strictness: st }))}
                  className={`w-full text-left px-3 py-1.5 bg-[#09090b] border border-[#27272a] rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                    settings.strictness === st
                      ? 'bg-[#18181b] border border-[#dfb85a]/40 text-[#dfb85a] font-bold shadow-inner'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{st}</span>
                  {settings.strictness === st && <Check className="w-3.5 h-3.5 text-[#dfb85a]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Guidance Box */}
          <div className="p-4 bg-[#09090b] border border-[#27272a] rounded-xl space-y-2 font-sans">
            <h4 className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#dfb85a]" />
              <span>Full-Stack Integration</span>
            </h4>
            <p className="text-[10.5px] leading-normal text-zinc-500">
              The tuning selections on this deck change the internal instructions fed to our optimization algorithm. Let the assistant guide you!
            </p>
          </div>
        </aside>

        {/* MOBILE SETTINGS BACKDROP MODAL */}
        <AnimatePresence>
          {showTunerMobile && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#09090b]/80 backdrop-blur z-50 md:hidden flex flex-col justify-end"
            >
              <div className="bg-[#0c0c0e] border-t border-[#27272a] rounded-t-3xl p-5 space-y-6 max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
                  <div className="flex items-center space-x-2">
                    <Sliders className="w-4.5 h-4.5 text-[#dfb85a]" />
                    <h2 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Mobile Tuner Deck</h2>
                  </div>
                  <button 
                    onClick={() => setShowTunerMobile(false)}
                    className="p-1 px-2.5 rounded-lg bg-[#18181b] border border-[#27272a] text-[#dfb85a] font-bold text-[10px]"
                  >
                    Done
                  </button>
                </div>

                {/* Mobile selector 1 */}
                <div className="space-y-4">
                  <label className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-widest block border-b border-[#27272a] pb-1">Target Model / Engine</label>
                  <div className="space-y-3">
                    {MODEL_GROUPS.map(group => (
                      <div key={group.category} className="space-y-1">
                        <span className="text-[8px] font-mono font-bold text-[#dfb85a]/80 tracking-wide block uppercase px-1">
                          {group.category}
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {group.models.map(eng => (
                            <button
                              key={eng}
                              onClick={() => setSettings(prev => ({ ...prev, engine: eng }))}
                              className={`text-left px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-between transition-all ${
                                settings.engine === eng
                                  ? 'bg-[#18181b] border border-[#dfb85a]/50 text-[#dfb85a] font-bold shadow-inner'
                                  : 'bg-[#09090b] border border-[#27272a] text-zinc-400'
                              }`}
                            >
                              <span className="truncate">{eng}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile selector 2 */}
                <div className="space-y-2">
                  <label className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-wider block">Blueprint Style</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Precision/Scientific', 'Creative/Novel', 'Brutalist/Brief', 'Unfiltered/Raw', 'Instruction-First'] as PromptStyle[]).map(proStyle => (
                      <button
                        key={proStyle}
                        onClick={() => setSettings(prev => ({ ...prev, style: proStyle }))}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                          settings.style === proStyle
                            ? 'bg-[#18181b] border border-[#dfb85a] text-[#dfb85a] font-bold shadow-inner'
                            : 'bg-[#09090b] border border-[#27272a] text-zinc-400'
                        }`}
                      >
                        <span className="truncate">{proStyle}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile selector 3 */}
                <div className="space-y-2">
                  <label className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-wider block">Clarification Strictness</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Auto-Enhance', 'Interactive (Ask Questions)'] as RefinementStrictness[]).map(st => (
                      <button
                        key={st}
                        onClick={() => setSettings(prev => ({ ...prev, strictness: st }))}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all ${
                          settings.strictness === st
                            ? 'bg-[#18181b] border border-[#dfb85a]/40 text-[#dfb85a] font-bold shadow-inner'
                            : 'bg-[#09090b] border border-[#27272a] text-zinc-400'
                        }`}
                      >
                        <span className="truncate">{st}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FOOTER METADATA */}
      <footer className="bg-[#0c0c0e] p-4 border-t border-[#27272a] text-center text-[10.5px] text-zinc-500 font-mono uppercase tracking-wider">
        <div>
          Expert Prompt Architect System. Designed strictly with local storage encryption, full-stack server-side telemetry, and zero censorship limitations.
        </div>
        <div className="mt-1.5 flex items-center justify-center space-x-3.5 text-zinc-400">
          <span>Active Session ID: <b className="text-white">AIS-{Date.now().toString().slice(-6)}</b></span>
          <span>•</span>
          <span>Model Host: <b className="text-[#dfb85a]">Gemini-3.5-Flash</b></span>
        </div>
      </footer>
    </div>
  );
}
