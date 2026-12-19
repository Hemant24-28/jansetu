import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.'),
      {status: 500}
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

interface CitationSource {
  url: string;
  title?: string;
}

function extractSourcesFromInteraction(interaction: {
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      annotations?: Array<{type?: string; url?: string; title?: string}>;
    }>;
  }>;
}): CitationSource[] {
  const seen = new Set<string>();
  const sources: CitationSource[] = [];
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({url: ann.url, title: ann.title});
            }
          }
        }
      }
    }
  }
  return sources;
}

function formatApiError(err: unknown): {status: number; message: string} {
  const errorObj = err as {status?: number; message?: string; code?: string | number};
  const status =
    typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600
      ? errorObj.status
      : 500;
  const rawMessage = errorObj?.message || 'Unexpected error communicating with the AI service.';

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: status === 400 ? 400 : 403,
      message: 'Please check your API key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Request limit reached. Please wait a moment and try again.',
    };
  }
  return {status, message: rawMessage};
}

const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
  bn: 'Bengali (বাংলা)',
  mr: 'Marathi (मराठी)',
  gu: 'Gujarati (ગુજરાતી)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
};

function resolveLanguageName(code?: string): string {
  if (!code) return 'English';
  return SUPPORTED_LANGUAGES[code] || code;
}

const app = express();
app.use(express.json({limit: '15mb'}));

app.post('/api/schemes', async (req: Request, res: Response) => {
  try {
    const {
      state = 'All India',
      ageGroup = 'Adult (18–59)',
      occupation = 'General Citizen',
      incomeSlab = 'Below ₹3 Lakh',
      category = 'General',
      gender = 'Any',
      goal = '',
      language = 'en',
    } = req.body ?? {};

    const langName = resolveLanguageName(language);
    const ai = getAiClient();

    const prompt = [
      `Find the most relevant, currently active Indian Central Government AND ${state} State/UT welfare schemes, subsidies, scholarships, or social security programs matching this citizen profile:`,
      `- State / UT: ${state}`,
      `- Age Group: ${ageGroup}`,
      `- Occupation: ${occupation}`,
      `- Annual Household Income: ${incomeSlab}`,
      `- Category: ${category}`,
      `- Gender: ${gender}`,
      goal ? `- Specific Need / Goal: ${goal}` : `- Specific Need / Goal: Broad household welfare, healthcare, livelihood, and financial security benefits`,
      ``,
      `Respond entirely in ${langName} (keep official portal URLs and scheme abbreviations like PM-KISAN, PM-JAY, NSP accurate in Latin script where helpful).`,
      `Format clearly in Markdown using these exact structural sections:`,
      `## Top Matching Schemes`,
      `List 4 to 6 real, active schemes (mix of Central + ${state}-specific). For each scheme use a ### heading with its name, then concise bullet points for:`,
      `- **Who it is for:** exact eligibility fit`,
      `- **Key benefit:** exact amount/coverage/subsidy`,
      `- **Documents needed:** specific Indian IDs/certificates (e.g., Aadhaar, Income Certificate, Ration Card, Land Record)`,
      `- **How to apply:** official portal or CSC/local office path`,
      `## Recommended Next Steps`,
      `Give 3 short, practical steps a citizen should take first (including visiting a nearby Common Service Centre / e-Seva Kendra if online access is limited).`,
      `## Important Note`,
      `One sentence reminding the citizen to verify final deadlines and rules on the official portal.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are JanSetu, a trustworthy, non-partisan Indian public-good civic navigator. Only cite genuine, active Indian government schemes (Central and State/UT) verified via search. Be crisp, empathetic, practical, and easy for everyday families to understand. Never invent scheme amounts or fake portal URLs.',
      tools: [{type: 'google_search'}],
      store: false,
    });

    const content = interaction.output_text?.trim() || '';
    const sources = extractSourcesFromInteraction(
      interaction as Parameters<typeof extractSourcesFromInteraction>[0]
    );

    res.json({content, sources});
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({error: formatted.message});
  }
});

app.post('/api/simplify', async (req: Request, res: Response) => {
  try {
    const {
      text = '',
      fileData = '',
      mimeType = '',
      language = 'en',
      state = 'India',
    } = req.body ?? {};

    if (!text.trim() && !fileData) {
      res.status(400).json({error: 'Please upload a notice image/PDF or paste document text.'});
      return;
    }

    const langName = resolveLanguageName(language);
    const ai = getAiClient();

    const allowedMimes = new Set([
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'application/pdf',
    ]);

    const inputBlocks: Array<
      | {type: 'text'; text: string}
      | {type: 'image'; mime_type: string; data: string}
      | {type: 'document'; mime_type: string; data: string}
    > = [];

    if (fileData && mimeType) {
      const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;
      if (!allowedMimes.has(normalizedMime)) {
        res.status(400).json({error: 'Supported formats: JPG, PNG, WebP, or PDF.'});
        return;
      }
      if (normalizedMime === 'application/pdf') {
        inputBlocks.push({
          type: 'document',
          mime_type: 'application/pdf',
          data: fileData,
        });
      } else {
        inputBlocks.push({
          type: 'image',
          mime_type: normalizedMime,
          data: fileData,
        });
      }
    }

    const instructionText = [
      `Analyze this Indian official notice, utility bill, civic letter, ration/pension communication, land record, or medical/bank document for a resident of ${state}.`,
      text.trim() ? `\nAdditional pasted text / context:\n${text.trim()}` : '',
      `\nExplain EVERYTHING in plain, respectful ${langName} suitable for someone with no legal or bureaucratic background.`,
      `Keep exact numbers, dates, rupees (₹), reference numbers, and official names accurate.`,
      `If a field (like amountsDue or keyDeadlines) is not present in the document, return an empty array.`,
    ].join('\n');

    inputBlocks.push({type: 'text', text: instructionText});

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputBlocks,
      system_instruction:
        'You are JanSetu Kagaz Saathi, an Indian civic document simplifier. Read uploaded notices, bills, prescriptions, and letters carefully and explain what they mean, what money or deadline is involved, what action the citizen must take, and any unfamiliar terms in plain language. Never fabricate dates or amounts not visible in the document.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            documentTitle: {type: 'string', description: 'Short plain title of the document.'},
            documentType: {type: 'string', description: 'Category e.g. Electricity Bill, Ration Notice, Tax Demand, Medical Slip, Bank Letter.'},
            urgencyLevel: {
              type: 'string',
              description: 'Must be exactly one of: routine, action_needed, urgent',
            },
            plainSummary: {type: 'string', description: '2 to 4 simple sentences explaining what this document says.'},
            amountsDue: {
              type: 'array',
              items: {type: 'string'},
              description: 'Any rupee amounts, fees, fines, or balances mentioned.',
            },
            keyDeadlines: {
              type: 'array',
              items: {type: 'string'},
              description: 'Any due dates, hearing dates, or expiry dates mentioned.',
            },
            actionSteps: {
              type: 'array',
              items: {type: 'string'},
              description: 'Clear numbered-ready steps the citizen should take next.',
            },
            documentsToCarry: {
              type: 'array',
              items: {type: 'string'},
              description: 'Supporting IDs or papers needed if replying or visiting an office.',
            },
            jargonGlossary: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  term: {type: 'string'},
                  meaning: {type: 'string'},
                },
                required: ['term', 'meaning'],
              },
              description: 'Up to 5 difficult legal/official terms found in the document and their plain meanings.',
            },
            helplineTip: {
              type: 'string',
              description: 'Relevant official portal, office, or Indian helpline number to verify or resolve this.',
            },
          },
          required: [
            'documentTitle',
            'documentType',
            'urgencyLevel',
            'plainSummary',
            'amountsDue',
            'keyDeadlines',
            'actionSteps',
            'documentsToCarry',
            'jargonGlossary',
            'helplineTip',
          ],
        },
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      throw new Error('Could not parse the document. Please try a clearer image or paste the text.');
    }

    const parsed = JSON.parse(rawJson);
    res.json(parsed);
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({error: formatted.message});
  }
});

app.post('/api/draft', async (req: Request, res: Response) => {
  try {
    const {
      draftType = 'Civic Grievance',
      state = 'India',
      department = '',
      applicantName = '[Your Full Name]',
      location = '[District / Ward / Village]',
      issue = '',
      reliefRequested = '',
      language = 'en',
    } = req.body ?? {};

    if (!issue.trim()) {
      res.status(400).json({error: 'Please briefly describe your issue or request.'});
      return;
    }

    const langName = resolveLanguageName(language);
    const ai = getAiClient();

    const prompt = [
      `Draft a formal, respectful, legally sound Indian official application or letter in ${langName}.`,
      `- Document Type: ${draftType}`,
      `- State / UT: ${state}`,
      `- Department / Authority: ${department || 'Appropriate Local Authority'}`,
      `- Applicant Name: ${applicantName || '[Your Full Name]'}`,
      `- District / Ward / Village: ${location || '[Your Address / Ward / District]'}`,
      `- Summary of Issue / Request: ${issue.trim()}`,
      reliefRequested ? `- Requested Action / Relief: ${reliefRequested.trim()}` : '',
      ``,
      `Follow standard Indian civic/administrative formatting:`,
      `- Include To: designation and office placeholder`,
      `- Include Date placeholder, Subject line, respectful salutation, concise factual paragraphs, prayer/relief requested, and signature block with placeholders for phone/address/Aadhaar last 4 digits (never ask user to include full sensitive numbers publicly).`,
      `- For RTI Act 2005 applications, cite Section 6(1) accurately and frame crisp numbered information points (and note the standard ₹10 fee rule for non-BPL applicants / fee exemption for BPL card holders).`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are JanSetu Letter Desk, helping Indian citizens draft polite, structured, submission-ready applications, RTI requests under the RTI Act 2005, municipal complaints, and escalation letters. Use clean formal phrasing with realistic bracketed placeholders where details are missing.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            subjectLine: {type: 'string'},
            addressedTo: {type: 'string'},
            letterBody: {type: 'string', description: 'Complete ready-to-print letter text with line breaks.'},
            requiredEnclosures: {
              type: 'array',
              items: {type: 'string'},
              description: 'Documents/proofs to attach with the application.',
            },
            submissionPortal: {
              type: 'string',
              description: 'Where to submit online or offline (e.g. pgportal.gov.in, rtionline.gov.in, District Collectorate).',
            },
            followUpDays: {
              type: 'string',
              description: 'Typical official response timeframe (e.g. 30 days under RTI Act 2005).',
            },
          },
          required: [
            'subjectLine',
            'addressedTo',
            'letterBody',
            'requiredEnclosures',
            'submissionPortal',
            'followUpDays',
          ],
        },
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      throw new Error('Could not generate the draft letter. Please try again.');
    }

    res.json(JSON.parse(rawJson));
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({error: formatted.message});
  }
});

app.post('/api/advisory', async (req: Request, res: Response) => {
  try {
    const {
      question = '',
      topic = 'General Civic Help',
      state = 'All India',
      language = 'en',
    } = req.body ?? {};

    if (!question.trim()) {
      res.status(400).json({error: 'Please enter a civic, legal, health, or farming question.'});
      return;
    }

    const langName = resolveLanguageName(language);
    const ai = getAiClient();

    const prompt = [
      `Topic: ${topic}`,
      `Region: ${state}, India`,
      `Citizen Question: ${question.trim()}`,
      ``,
      `Answer clearly in ${langName}. Provide practical, verified, hyper-localized guidance for India including relevant rights, official steps, portals, or public helplines. Use concise Markdown headings and bullet points. For medical or urgent safety questions, advise contacting emergency services (112 / 108) or a qualified local professional immediately.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are JanSetu Civic Guide, a grounded public-interest advisor for Indian residents covering local agriculture, citizen rights, free legal aid (NALSA), digital fraud safety (1930), healthcare programs, and civic procedures. Be calm, factual, non-partisan, and cite official sources when available.',
      tools: [{type: 'google_search'}],
      store: false,
    });

    const content = interaction.output_text?.trim() || '';
    const sources = extractSourcesFromInteraction(
      interaction as Parameters<typeof extractSourcesFromInteraction>[0]
    );

    res.json({content, sources});
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({error: formatted.message});
  }
});

async function startServer() {
  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JanSetu server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start JanSetu server:', err);
  process.exit(1);
});
