import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/explain', async (req, res) => {
    try {
      const {
        code,
        age,
        sex,
        complaint,
        vitals,
        signs,
        evaluation,
      } = req.body ?? {};

      if (!complaint || !evaluation) {
        res.status(400).json({ error: 'Patient complaint and triage evaluation are required.' });
        return;
      }

      const ai = getAiClient();

      const promptParts = [
        `Patient (fictional training case): ${code || 'Unknown'}, Age ${age ?? 'Adult 16+'}, Sex ${sex || 'Unspecified'}`,
        `Presenting complaint: ${complaint}`,
        `Assigned fixed triage level: ${evaluation.status}${evaluation.level ? ` (Level ${evaluation.level})` : ''}`,
        `Rule rationale: ${evaluation.reasonSummary}`,
        `Warning signs ticked: ${Array.isArray(signs) && signs.length > 0 ? signs.join(', ') : 'None ticked'}`,
        `Vital signs: RR=${vitals?.rr ?? 'missing'}/min, SpO2=${vitals?.spo2 ?? 'missing'}%, SBP=${vitals?.sbp ?? 'missing'} mmHg, Pulse=${vitals?.pulse ?? 'missing'}/min, Temp=${vitals?.temp ?? 'missing'} °C, Supplemental O2=${vitals?.oxygen ? 'yes' : 'no'}, New confusion=${vitals?.newConfusion ? 'yes' : 'no'}`,
        `NEWS2 score: ${evaluation.scoreBreakdown?.totalScore ?? 'Incomplete (missing vitals)'}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: promptParts,
        config: {
          systemInstruction:
            'You are a clinical nurse educator supporting an adult (16+, non-pregnant) hospital triage learning prototype. ' +
            'Suggest practical next bedside questions, physical checks, red-flag deterioration signs to watch for, and re-assessment timing. ' +
            'CRITICAL SAFETY RULES: ' +
            '1) NEVER suggest changing, overriding, or lowering the assigned triage colour level. Fixed rules decide the colour. ' +
            '2) Keep every bullet short, plain-English, and actionable for a triage nurse or nursing student. ' +
            '3) Remind them to escalate immediately if any red flags develop or staff are worried.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questionsToAsk: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 focused history or symptom questions to ask the patient next.',
              },
              observationsToCheck: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 focused bedside checks, measurements, or immediate nursing tasks.',
              },
              redFlagsToWatch: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 deterioration signs that require immediate escalation while waiting.',
              },
              recheckGuidance: {
                type: Type.STRING,
                description: '1 concise sentence on how soon to repeat observations and follow hospital protocol.',
              },
            },
            required: ['questionsToAsk', 'observationsToCheck', 'redFlagsToWatch', 'recheckGuidance'],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      if (!raw) {
        res.status(502).json({ error: 'Empty response returned by Gemini API.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({
        ...parsed,
        generatedAt: new Date().toISOString(),
        modelUsed: MODEL_NAME,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error calling Gemini API.';
      const status =
        message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('403') || message.includes('PERMISSION_DENIED')
            ? 403
            : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
              ? 429
              : 500;
      res.status(status).json({ error: message });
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
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TriageDesk server listening on http://localhost:${PORT}`);
  });
}

startServer();
