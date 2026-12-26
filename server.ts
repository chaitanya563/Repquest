import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { APPROVED_EXERCISES, APPROVED_EXERCISE_MAP } from './src/data/exerciseLibrary.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-helium';

const VALID_EXPERIENCE = new Set(['beginner', 'intermediate']);
const VALID_LOCATION = new Set(['gym', 'home']);
const VALID_DURATIONS = new Set([10, 20, 30]);
const VALID_ENERGY = new Set(['low', 'normal', 'high']);
const VALID_GOALS = new Set(['strength', 'general-fitness', 'consistency']);
const VALID_CONFIDENCE = new Set(['nervous', 'comfortable']);

interface ParsedInput {
  experience: 'beginner' | 'intermediate';
  location: 'gym' | 'home';
  durationMinutes: 10 | 20 | 30;
  energy: 'low' | 'normal' | 'high';
  goal: 'strength' | 'general-fitness' | 'consistency';
  confidence: 'nervous' | 'comfortable';
}

function validateInput(body: unknown): ParsedInput | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const experience = String(b.experience ?? '');
  const location = String(b.location ?? '');
  const durationMinutes = Number(b.durationMinutes);
  const energy = String(b.energy ?? '');
  const goal = String(b.goal ?? '');
  const confidence = String(b.confidence ?? '');

  if (!VALID_EXPERIENCE.has(experience)) return null;
  if (!VALID_LOCATION.has(location)) return null;
  if (!VALID_DURATIONS.has(durationMinutes)) return null;
  if (!VALID_ENERGY.has(energy)) return null;
  if (!VALID_GOALS.has(goal)) return null;
  if (!VALID_CONFIDENCE.has(confidence)) return null;

  return {
    experience: experience as ParsedInput['experience'],
    location: location as ParsedInput['location'],
    durationMinutes: durationMinutes as ParsedInput['durationMinutes'],
    energy: energy as ParsedInput['energy'],
    goal: goal as ParsedInput['goal'],
    confidence: confidence as ParsedInput['confidence'],
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

async function generateQuestWithGemini(input: ParsedInput) {
  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('Gemini API key is not configured on the server.');
    (err as Error & { statusCode?: number; code?: string }).statusCode = 503;
    (err as Error & { statusCode?: number; code?: string }).code = 'NO_API_KEY';
    throw err;
  }

  const allowedExercises = APPROVED_EXERCISES.filter((ex) =>
    input.location === 'home'
      ? ex.location === 'home' || ex.location === 'both'
      : ex.location === 'gym' || ex.location === 'both'
  );
  const allowedIds = new Set(allowedExercises.map((e) => e.id));

  const catalogLines = allowedExercises
    .map(
      (ex) =>
        `- id: "${ex.id}" | name: "${ex.name}" | target: "${ex.target}" | default: ${ex.sets}x${ex.reps}, rest ${ex.restSeconds}s | intensity: ${ex.intensity}`
    )
    .join('\n');

  const expectedCount = input.durationMinutes === 10 ? 2 : input.durationMinutes === 20 ? 3 : 4;

  const prompt = [
    'Design one safe, motivating, dark-fantasy RPG workout quest tailored to this user:',
    `- Experience: ${input.experience}`,
    `- Location: ${input.location}`,
    `- Available time: ${input.durationMinutes} minutes`,
    `- Energy level: ${input.energy}`,
    `- Primary goal: ${input.goal}`,
    `- Gym confidence: ${input.confidence}`,
    '',
    `Pick exactly ${expectedCount} UNIQUE exercise IDs strictly from this approved library:`,
    catalogLines,
    '',
    'Rules:',
    '- Return a creative RPG quest title (2–5 words, natural title case, e.g. "Iron Hall Awakening").',
    '- Return a short motivational description (1 concise sentence, warm and zero gym-bro pressure).',
    '- If energy is low or confidence is nervous, prefer lower-intensity exercises, calmer reps, and slightly longer rest.',
    '- Never invent exercise IDs outside the list above.',
    '- Keep sets between 2 and 4, restSeconds between 25 and 90, and estimatedDuration close to the requested time.',
  ].join('\n');

  const schema = {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Creative RPG quest name, 2 to 5 words.' },
      subtitle: { type: 'string', description: 'Short warm motivational sentence under 140 chars.' },
      estimatedDurationMinutes: { type: 'integer', description: 'Estimated workout length in minutes.' },
      exercises: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Exact ID from the approved exercise list.' },
            sets: { type: 'integer', description: 'Number of sets (2 to 4).' },
            reps: { type: 'string', description: 'Concise reps or duration (e.g. "10 reps" or "30 sec").' },
            restSeconds: { type: 'integer', description: 'Rest between sets in seconds (25 to 90).' },
          },
          required: ['id', 'sets', 'reps', 'restSeconds'],
        },
      },
    },
    required: ['title', 'subtitle', 'estimatedDurationMinutes', 'exercises'],
  };

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        input: prompt,
        system_instruction:
          'You are a supportive beginner-focused fitness coach inside a dark fantasy RPG app called REPQUEST. Return strictly valid JSON matching the schema using only approved exercise IDs.',
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Gemini returned an empty response.');
      }

      const parsed = JSON.parse(rawText) as {
        title?: unknown;
        subtitle?: unknown;
        estimatedDurationMinutes?: unknown;
        exercises?: Array<{
          id?: unknown;
          sets?: unknown;
          reps?: unknown;
          restSeconds?: unknown;
        }>;
      };

      const title = sanitizeText(parsed.title, 48);
      const subtitle = sanitizeText(parsed.subtitle, 160);
      if (!title || !subtitle) {
        throw new Error('AI response missing required title or description.');
      }

      if (!Array.isArray(parsed.exercises) || parsed.exercises.length === 0) {
        throw new Error('AI response did not include any exercises.');
      }

      const seen = new Set<string>();
      const validatedExercises = [];

      for (const item of parsed.exercises) {
        const id = sanitizeText(item.id, 64);
        if (!id || seen.has(id) || !allowedIds.has(id)) continue;
        const approved = APPROVED_EXERCISE_MAP.get(id);
        if (!approved) continue;
        seen.add(id);

        const reps = sanitizeText(item.reps, 28) || approved.reps;
        validatedExercises.push({
          id: approved.id,
          name: approved.name,
          target: approved.target,
          sets: clampInt(item.sets, 2, 4, approved.sets),
          reps,
          restSeconds: clampInt(item.restSeconds, 25, 90, approved.restSeconds),
          instructions: approved.instructions,
          commonMistakes: approved.commonMistakes,
          easierAlternative: approved.easierAlternative,
          safetyTip: approved.safetyTip,
          diagramKey: approved.diagramKey,
        });
      }

      if (validatedExercises.length < 2) {
        throw new Error('AI response did not contain enough valid approved exercises.');
      }

      const estimatedDuration = clampInt(
        parsed.estimatedDurationMinutes,
        10,
        35,
        input.durationMinutes
      );

      return {
        id: `ai-${Date.now()}`,
        title,
        subtitle,
        category:
          input.durationMinutes === 10
            ? 'quick'
            : input.location === 'home'
              ? 'bodyweight'
              : 'gym',
        difficulty:
          input.energy === 'low' || input.confidence === 'nervous'
            ? 'Easy'
            : input.experience === 'intermediate'
              ? 'Steady'
              : 'Beginner',
        durationMinutes: estimatedDuration,
        xpReward: 100,
        bossDamage: 100,
        equipment:
          input.location === 'home'
            ? 'Bodyweight & floor mat'
            : 'Gym machines, bench & dumbbells',
        exercises: validatedExercises.slice(0, 5),
        source: 'gemini',
        sourceNote: 'Personalized by Gemini using the approved REPQUEST exercise library.',
      };
    } catch (err) {
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to reach Gemini right now.');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/generate-quest', async (req, res) => {
    const validated = validateInput(req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Please select valid quest preferences before generating.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const quest = await generateQuestWithGemini(validated);
      res.status(200).json({ quest, source: 'gemini' });
    } catch (err) {
      const typed = err as Error & { statusCode?: number; code?: string };
      const status = typed.statusCode || 502;
      const message =
        typed.code === 'NO_API_KEY'
          ? 'Gemini is not configured on this server yet.'
          : 'Gemini is temporarily unavailable. Using a tailored rule-based quest instead.';
      console.error('[generate-quest]', typed.message);
      res.status(status).json({
        error: message,
        code: typed.code || 'GEMINI_ERROR',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`REPQUEST server listening on http://localhost:${PORT}`);
  });
}

startServer();
