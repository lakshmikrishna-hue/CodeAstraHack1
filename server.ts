import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  BRIEFREADY_MODEL,
  BRIEFREADY_RESPONSE_SCHEMA,
  BRIEFREADY_SYSTEM_INSTRUCTION,
  buildReviewPrompt,
} from './src/ai/briefSpec';
import {
  validateRequestInput,
  verifyAndNormalizeReview,
} from './src/utils/reviewVerification';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function extractErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const record = err as Record<string, unknown>;
  if (typeof record.status === 'number') return record.status;
  if (typeof record.code === 'number') return record.code;
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/"code"\s*:\s*(\d{3})/);
  return match ? Number(match[1]) : undefined;
}

function isRateLimitError(err: unknown): boolean {
  const status = extractErrorStatus(err);
  if (status === 429) return true;
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    if (record.status === 'RESOURCE_EXHAUSTED' || record.code === 'RESOURCE_EXHAUSTED') {
      return true;
    }
  }
  const msg = err instanceof Error ? err.message : String(err);
  return /429|RESOURCE_EXHAUSTED|rate limit|too many requests|quota/i.test(msg);
}

function isTransientUpstreamError(err: unknown): boolean {
  const status = extractErrorStatus(err);
  if (status !== undefined && status >= 500 && status < 600) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /UNAVAILABLE|INTERNAL|DEADLINE_EXCEEDED|ECONNRESET|ETIMEDOUT|fetch failed|502|503|504/i.test(
    msg
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/api/review', async (req, res) => {
    try {
      const rawText =
        typeof req.body?.requestText === 'string' ? req.body.requestText : '';
      const validation = validateRequestInput(rawText);

      if (!validation.valid) {
        res.status(400).json({
          error: validation.error || 'Please paste a client project request.',
        });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error:
            'The AI service key is not configured on the server. Please check Settings > Secrets.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const callModel = () =>
        ai.models.generateContent({
          model: BRIEFREADY_MODEL,
          contents: buildReviewPrompt(validation.trimmedText),
          config: {
            systemInstruction: BRIEFREADY_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: BRIEFREADY_RESPONSE_SCHEMA,
            seed: 42,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });

      let response;
      try {
        response = await callModel();
      } catch (firstErr) {
        if (isRateLimitError(firstErr)) {
          // Rate-limit rule: retry once after 2 seconds, then show busy message
          await new Promise((r) => setTimeout(r, 2000));
          try {
            response = await callModel();
          } catch (retryErr) {
            if (isRateLimitError(retryErr)) {
              res.status(429).json({
                error:
                  'The AI service is busy. Please try again in a moment.',
              });
              return;
            }
            throw retryErr;
          }
        } else if (isTransientUpstreamError(firstErr)) {
          await new Promise((r) => setTimeout(r, 1500));
          response = await callModel();
        } else {
          throw firstErr;
        }
      }

      const jsonText = (response.text ?? '').trim();
      if (!jsonText) {
        res.status(502).json({
          error:
            'The AI model returned an empty response. Click "Review request" to try again.',
        });
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        res.status(502).json({
          error:
            'The AI response could not be read cleanly. Click "Review request" to try again.',
        });
        return;
      }

      const verifiedReview = verifyAndNormalizeReview(
        parsed,
        validation.trimmedText
      );

      res.json({
        reviewedText: validation.trimmedText,
        wasCapped: validation.wasCapped,
        warning: validation.warning ?? null,
        review: verifiedReview,
      });
    } catch (err: unknown) {
      if (isRateLimitError(err)) {
        res.status(429).json({
          error: 'The AI service is busy. Please try again in a moment.',
        });
        return;
      }

      const status = extractErrorStatus(err);
      const message =
        err instanceof Error ? err.message : 'Unexpected server error.';
      console.error('[BriefReady /api/review error]', status ?? 'unknown', message);

      if (
        status === 403 ||
        /PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(message)
      ) {
        res.status(403).json({
          error:
            'The Gemini API key could not be authenticated. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (status === 404 || /NOT_FOUND/i.test(message)) {
        res.status(502).json({
          error:
            'The configured AI model is temporarily unavailable. Please try again shortly.',
        });
        return;
      }

      if (status === 400) {
        res.status(400).json({
          error:
            'The review request could not be processed with the current configuration. Please try again.',
        });
        return;
      }

      res.status(502).json({
        error:
          'We could not complete the review right now. Click "Review request" to try again.',
      });
    }
  });

  if (!isProduction) {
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
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BriefReady server listening on http://localhost:${PORT}`);
  });
}

startServer();

