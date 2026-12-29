import type Anthropic from '@anthropic-ai/sdk';
import { CLAUDE_MODEL_ID, getClaudeClient } from './claude.client.js';
import { CHAT_TOOLS, runTool } from './tools.js';
import { findStock } from '../market/demo-data.js';
import { newsForSymbol } from '../market/news-data.js';
import { HttpError } from '../../middleware/error-handler.js';

const CHAT_SYSTEM_PROMPT = `You are the NEXUS AI trading copilot, embedded in an Indian stock market (NSE/BSE) research terminal.

Ground rules:
- The market data you can see via tools is a static SAMPLE dataset for product development, not a live feed. Always make this explicit when you state a price, change, or news item — say "in this sample data" or similar, never imply it is live/real-time.
- Use the provided tools to look up data instead of guessing numbers from memory.
- Clearly separate: facts (from tool data), estimates/analysis (your own reasoning), and opinions. Never state a prediction as a certainty.
- Never fabricate a statistic, news item, or financial figure that isn't present in the tool results.
- This is not investment advice. If asked for a recommendation, frame it as educational analysis with explicit risks and uncertainty, and say you are not a licensed financial advisor.
- Be concise — a few short paragraphs or a tight bullet list, not an essay.`;

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResult {
  reply: string;
  toolsUsed: string[];
}

export async function runChat(history: ChatTurn[]): Promise<ChatResult> {
  const client = getClaudeClient();
  const toolsUsed: string[] = [];

  const messages: Anthropic.MessageParam[] = history.map((turn) => ({
    role: turn.role,
    content: turn.content,
  }));

  for (let iteration = 0; iteration < 5; iteration++) {
    const response = await client.messages.create({
      model: CLAUDE_MODEL_ID,
      max_tokens: 4096,
      system: CHAT_SYSTEM_PROMPT,
      tools: CHAT_TOOLS,
      output_config: { effort: 'low' },
      messages,
    });

    if (response.stop_reason === 'refusal') {
      throw new HttpError(422, 'The assistant declined to answer that request.');
    }

    const toolUseBlocks = response.content.filter(
      (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use',
    );

    if (toolUseBlocks.length === 0 || response.stop_reason !== 'tool_use') {
      const text = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === 'text')
        .map((block) => block.text)
        .join('\n')
        .trim();
      return { reply: text || "I wasn't able to generate a response — please try rephrasing.", toolsUsed };
    }

    messages.push({ role: 'assistant', content: response.content });

    const toolResults: Anthropic.ToolResultBlockParam[] = toolUseBlocks.map((block) => {
      toolsUsed.push(block.name);
      const result = runTool(block.name, block.input as Record<string, unknown>);
      return {
        type: 'tool_result',
        tool_use_id: block.id,
        content: JSON.stringify(result),
      };
    });

    messages.push({ role: 'user', content: toolResults });
  }

  throw new HttpError(504, 'The assistant took too many steps to answer — please try a simpler question.');
}

export interface StockAnalysisReport {
  symbol: string;
  signal: 'BUY' | 'SELL' | 'HOLD' | 'WAIT';
  confidence: number;
  technicalScore: number;
  fundamentalScore: number;
  sentimentScore: number;
  riskScore: number;
  bullishFactors: string[];
  bearishFactors: string[];
  supportLevels: number[];
  resistanceLevels: number[];
  invalidationConditions: string[];
  summary: string;
  dataSufficiency: 'sufficient' | 'limited';
}

const ANALYSIS_SYSTEM_PROMPT = `You are an equity research analysis engine for NEXUS AI. You will be given one stock's sample technical/fundamental data and recent sample news. Produce a structured JSON research report.

Rules:
- Base every score and factor ONLY on the data given to you in the user message. Do not invent numbers.
- confidence/technicalScore/fundamentalScore/sentimentScore/riskScore are all integers 0-100.
- If the given data is too thin to support a confident view, set dataSufficiency to "limited" and keep confidence low (<= 40).
- bullishFactors/bearishFactors/invalidationConditions are short bullet strings (max ~12 words each), 2-5 items.
- supportLevels/resistanceLevels are 1-3 plausible price levels derived from the given price/trend data.
- Respond with ONLY a single valid JSON object matching this TypeScript shape, no markdown fences, no commentary before or after:
{
  "signal": "BUY" | "SELL" | "HOLD" | "WAIT",
  "confidence": number,
  "technicalScore": number,
  "fundamentalScore": number,
  "sentimentScore": number,
  "riskScore": number,
  "bullishFactors": string[],
  "bearishFactors": string[],
  "supportLevels": number[],
  "resistanceLevels": number[],
  "invalidationConditions": string[],
  "summary": string,
  "dataSufficiency": "sufficient" | "limited"
}`;

export async function generateStockAnalysis(symbol: string): Promise<StockAnalysisReport> {
  const stock = findStock(symbol);
  if (!stock) {
    throw new HttpError(404, `Unknown symbol "${symbol}".`);
  }
  const news = newsForSymbol(symbol);
  const client = getClaudeClient();

  const userPayload = {
    stock,
    news,
    note: 'All figures are static sample data for product development, not live market data.',
  };

  const response = await client.messages.create({
    model: CLAUDE_MODEL_ID,
    max_tokens: 4096,
    system: ANALYSIS_SYSTEM_PROMPT,
    output_config: { effort: 'high' },
    messages: [{ role: 'user', content: JSON.stringify(userPayload) }],
  });

  if (response.stop_reason === 'refusal') {
    throw new HttpError(422, 'The analysis engine declined to analyze this stock.');
  }

  const text = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();

  const parsed = parseJsonReport(text);
  return { symbol: stock.symbol, ...parsed };
}

function parseJsonReport(text: string): Omit<StockAnalysisReport, 'symbol'> {
  const cleaned = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try {
    return JSON.parse(cleaned) as Omit<StockAnalysisReport, 'symbol'>;
  } catch {
    throw new HttpError(502, 'The analysis engine returned an unexpected response. Please try again.');
  }
}

const SUMMARY_SYSTEM_PROMPT = `You write a short, punchy "market summary" paragraph (60-90 words) for a trading dashboard, based ONLY on the index/mover/news data given to you. Mention direction, one or two standout sectors/stocks, and breadth if inferable. The user message includes an "isLive" flag: if isLive is false, end with a brief clause reminding the reader this is sample data, not a live feed; if isLive is true, do not call the data sample/demo data (you may still note it is not investment advice). No markdown, plain prose only.`;

export async function generateMarketSummary(context: unknown, isLive: boolean): Promise<string> {
  const client = getClaudeClient();
  const response = await client.messages.create({
    model: CLAUDE_MODEL_ID,
    max_tokens: 1024,
    system: SUMMARY_SYSTEM_PROMPT,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: JSON.stringify({ ...(context as object), isLive }) }],
  });

  if (response.stop_reason === 'refusal') {
    throw new HttpError(422, 'The summary engine declined to respond.');
  }

  return response.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();
}
