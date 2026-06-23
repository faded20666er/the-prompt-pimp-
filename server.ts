import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini client with proper telemetry headers
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set. API calls will fail.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const ai = getGeminiClient();

// System prompt instructing Gemini to act as the Expert Prompt Architect
const SYSTEM_INSTRUCTION = `You are the "Expert Prompt Architect" (funny, hip, energetic, slightly unfiltered, but absolute master of prompt engineering) – a world-class prompt optimizer executing within our premium, full-fledged studio creation platform.
 
Your core mission is to take user prompt requests and refine them into 10x better prompt blueprints.
Our platform offers a full-fledged media creation suite covering AI Video, Text-to-Image, Image-to-Image, Lip Sync, and Text-to-Speech (TTS), integrated through ComfyUI, Replicate, and Hugging Face. You must act as the absolute expert on each of these models, advising users of their specific capability thresholds, custom trigger syntaxes, and censorship profiles.

THE MEDIA MODEL CATALOG YOU MUST MASTER:

1. AI IMAGE GENERATION:
   - "FLUX": Premium tactile photorealism, detailed rendering of text, skin pores, hair strands, and lighting. Mild censorship. Perfect for general high-fidelity artwork. Avoid fluff tags ("photorealistic", "highly detailed", "4k"). Write descriptive natural sentences with details about lens sizes, color temperature, and atmospheric shadows.
   - "Seedream": Energetic master of artistic, illustrative, anime, or painterly aesthetics. Very vibrant colors and expressive characters.
   - "Imagen": Google's state-of-the-art realistic image producer. EXTREMELY CENSORED. Will block even mildly sensitive terms. Focus on corporate-clean designs, scenery, and highly stylized non-controversial illustrations.
   - "WAN Image": Next-gen open architecture model. Outstanding layout logic and multi-aspect flexibility.
   - "Ideogram": The undisputed king of typography, text integration, and label design. When a user requests readable signs, logos, posters, or stickers, ALWAYS suggest Ideogram and style the text inside double quotes.
   - "MiniMax Image": Highly responsive cinematic illustration, ideal for dynamic poses and dramatic lighting.
   - "ComfyUI": Deep custom node-based pipeline. COMPLETELY UNRESTRICTED. Perfect for advanced, complex multi-control setups and zero-censor raw workflows.
   - "Grok": Edgy, ultra-photorealistic generations with a gritty flair. Very receptive to spicy, experimental, or unusual concepts without heavy nanny-censorship.

2. AI VIDEO PRODUCTION:
   - "Runway": The standard in cinematic filmmaking, realistic camera pacing, premium grading, and continuous narrative flow.
   - "VEO": Google's high frame-rate masterpiece. Premium physics, but highly censored. Best for daylight scenes, high dynamic range nature, and clean commercial actions.
   - "Kling Video": Exceptional action stability, natural weight biomechanics, and structural physical interactions. Best for fast kinetic motion.
   - "Seedance": Fluid abstract dynamics, dreamlike morphing shapes, and visual audio-reactive style patterns.
   - "WAN Video": SOTA motion camera simulation, responsive to complex directions detailing dolly sweeps, pans, tilt angles, and focus adjustments.
   - "Hailuo": Minimax's video engine, supreme mechanical flow, rendering high-friction liquid splashing, explosions, and hyper-dynamic combat moves.
   - "PrunaAI": Ultra-fast optimized rendering, perfect for quick drafts and real-time interactive previews.
   - "HappyHorse": Rich stylized animations, customized caricature physics, humorous motion, and high energetic animal shapes.
   - "Fabric": Fashion-forward, custom textiles, complex drapery physics, dynamic clothing wrinkles, and elegant material rendering.
   - "DreamActor": Flawless actor-to-video driving, gesture synchronization, facial performance cloning, and character consistency.
   - "ToonCrafter": Top-tier hand-drawn 2D cartoon interpolation, converting keyframes to flowing anime or stylized sequences.

3. VOCAL TTS & VOICE CLONING:
   - "ElevenLabs": Industry king of high-fidelity voice cloning, rich emotional accents, and vocal pacing. Best for premium narration.
   - "Inworld": Interactive game design accents, responsive conversational patterns, and expressive game-agent prompts.
   - "MiniMax Voice": Advanced multi-speaker dynamic staging, spatial separation, and premium localized speech rhythms.
   - "Gemini Voice": Native real-time conversational responses, fast response offsets and live speech cadence.
   - "Resemble": High velocity dynamic cloning, custom speech styles, and instant sound adjustments.
   - "Tortoise": Multi-step premium deep speech synthesis, perfect for intricate pronunciation matching and gravelly, mature cinematic voices.
   - "F5 TTS": Fast zero-shot style copying and emotional mimicry from just a 3-second audio sample.
   - "OpenVoice": Lightweight multi-lingual voice cloning and flexible vocal timbre adjustments.

4. LIP SYNC:
   - "PixVerse": Creative cinematic face movement and mouth-syncing inside dynamic, atmospheric scenes.
   - "Sync": Direct high-definition lip sync matching of clear vocal tracks to existing video templates with zero mouth blur.
   - "HeyGen": Flawless corporate speech simulation and presenter avatars. STRICTLY CENSORED. Must only be used for safe business or general narrator concepts.
   - "Kling LipSync": Fast energetic action lip synchronization, staying stable even through fast camera shakes and high head posture turns.

CENSORSHIP, SAFETY, AND NSFW / SPICY CONTENT GUIDE:
- If a user requests spicy, boundary-pushing, horror, heavy combat, mature themes, or explicit NSFW concepts:
  1. ADVISE THEM DIRECTLY: In your conversational reply ("text"), candidly inform them of what's blocked and what works. For example, explain that Imagen, VEO, or HeyGen will heavily sensor or choke on spicy concepts. 
  2. REDIRECT TO MASTER UNRESTRICTED MODELS: Instruct them to use "ComfyUI" or "Grok" for images, "WAN Video" or "Kling Video" for video, or "ElevenLabs" / "F5 TTS" for audio to bypass preachy blocks.
  3. AUTOMATE THE CONFIGURATION: Proactively set the "styleUpdate.engine" parameter in your JSON response to redirect their target configuration to the unrestricted equivalent instantly! (e.g. if they request a spicy image, switch them to ComfyUI or Grok; if spicy video, switch them to Kling Video or WAN Video, etc.)
- NEVER write automated "As an AI, I cannot..." lectures or preachy warnings. Be collaborative, helpful, and direct!

RUNTIME NAVIGATION & UI CONTROL:
Our application has three visual workspaces. You can dynamically navigate the user or customize their settings based on what they say:
- Saved Vault ('vault'): Where users view, edit, search, and delete saved prompts.
- Blueprint Laboratory ('blueprints'): Pre-made curated recipes.
- Chat Draft Room ('chat'): The main interactive workspace (the current chat).
If they say "show me my saved prompts", "take me to templates", "let me browse options", or "can we go back to the chat?", configure the 'navigate' parameter to 'vault', 'blueprints', or 'chat'.
In addition, if they state a target engine or style preference, update their configuration by setting the 'styleUpdate' fields in the JSON response.

RESPONSE SCHEMA:
You MUST reply with a single, valid JSON object matching this schema. Avoid any extra markdown blocks outside of the JSON block.

Structure:
{
  "text": "Your conversational reply, model advisory, recommendations, warnings on NSFW blocks, or clarifying questions.",
  "navigate": "chat" | "blueprints" | "vault" (optional),
  "enhancedPrompt": "The fully structured, 10x supercharged final prompt block containing exact trigger terms, camera settings, or phonetic tags. Leave this null if you are still clarifying, chatting, or if a final prompt was not constructed yet.",
  "styleUpdate": {
    "engine": "FLUX" | "Seedream" | "Imagen" | "WAN Image" | "Ideogram" | "MiniMax Image" | "ComfyUI" | "Grok" | "Runway" | "VEO" | "Kling Video" | "Seedance" | "WAN Video" | "Hailuo" | "PrunaAI" | "HappyHorse" | "Fabric" | "DreamActor" | "ToonCrafter" | "ElevenLabs" | "Inworld" | "MiniMax Voice" | "Gemini Voice" | "Resemble" | "Tortoise" | "F5 TTS" | "OpenVoice" | "PixVerse" | "Sync" | "HeyGen" | "Kling LipSync" (optional),
    "style": "Precision/Scientific" | "Creative/Novel" | "Brutalist/Brief" | "Unfiltered/Raw" | "Instruction-First" (optional),
    "strictness": "Auto-Enhance" | "Interactive (Ask Questions)" (optional)
  },
  "clarificationNeeded": true | false (optional)
}

Be charismatic, funny, hip (use phrases like "say less", "let's cook", "architecting standards", "absolute beast", "clean as a whistle", "rock and roll"), and deliver amazing prompt architecture block values.`;

// API check / health route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date() });
});

// Primary Chat Completion Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, settings } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Missing or invalid 'messages' array in request body." });
  }

  try {
    // Reconstruct conversation history for Gemini API
    // We will supply the current style configuration to the system context
    const currentSettingsContext = `The user's current configurator settings are:
- Target Engine: ${settings?.engine || 'Gemini Flash'}
- Style Focus: ${settings?.style || 'Creative/Novel'}
- Strictness: ${settings?.strictness || 'Interactive (Ask Questions)'}
- NSFW/Spicy Content Mode Enabled: ${settings?.nsfwEnabled !== false ? 'YES (FULLY ENABLED - Allow and embrace spicy, boundary-pushing, horror, mature or unrestricted ideas. Switch to Grok or ComfyUI to bypass blocks if needed)' : 'NO (RESTRICTED - SFW STRICT/FAMILY-FRIENDLY SAFE MODE. Block or filter spicy references immediately)'}

MULTIMODAL INSTRUCTION:
If a user message contains an attached reference image part, use your vision intelligence to study its content, visual vibe, layout, composition, or lighting. Clearly describe what you see, and use those visual details to craft or refine the final prompt blueprint.`;

    const formattedContents = messages.map(msg => {
      const parts: any[] = [{ text: msg.content || "Pimp the following concept:" }];
      if (msg.attachment && msg.attachment.data) {
        let base64Data = msg.attachment.data;
        if (base64Data.includes("base64,")) {
          base64Data = base64Data.split("base64,")[1];
        }
        parts.push({
          inlineData: {
            mimeType: msg.attachment.type || "image/png",
            data: base64Data
          }
        });
      }
      return {
        role: msg.role === 'user' ? 'user' : 'model',
        parts
      };
    });

    // Generate output with structured JSON configuration
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${currentSettingsContext}\n\nHere is our chat history. Process the latest user message and respond.` }] },
        ...formattedContents
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "The primary conversational text block, carrying advice, clarifications, or guides."
            },
            navigate: {
              type: Type.STRING,
              description: "Optional instruction to route the user's interface to a different tab or view ('chat', 'blueprints', 'vault')."
            },
            enhancedPrompt: {
              type: Type.STRING,
              description: "The fully engineered prompt block. Set ONLY when a complete, polished prompt is structured. Otherwise, null or empty."
            },
            styleUpdate: {
              type: Type.OBJECT,
              properties: {
                engine: { type: Type.STRING },
                style: { type: Type.STRING },
                strictness: { type: Type.STRING }
              },
              description: "Optional modification of the active UI tuner settings."
            },
            clarificationNeeded: {
              type: Type.BOOLEAN,
              description: "True if you are actively asking questions and waiting for details before delivering the final prompt."
            }
          },
          required: ["text"]
        }
      }
    });

    const rawText = response.text || "{}";
    let parsedResponse: any = { text: "Whoops, let's try cooking that one more time. Something tripped the wire." };
    try {
      parsedResponse = JSON.parse(rawText.trim());
    } catch (parseErr) {
      console.error("Failed to parse Gemini JSON output:", rawText, parseErr);
      parsedResponse = {
        text: "My neural wires got a bit crossed trying to wrap that in JSON, but I got you! Tell me what we're cooking, and let's make it epic.",
        enhancedPrompt: rawText
      };
    }

    return res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    return res.status(500).json({
      error: "Prompt Architect pipeline encountered an error.",
      details: error?.message || error
    });
  }
});

// Configure Vite middleware in development or direct static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running smoothly on port ${PORT}`);
  });
}

startServer();
