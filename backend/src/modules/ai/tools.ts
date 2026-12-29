import type Anthropic from '@anthropic-ai/sdk';
import { MARKET_INDICES } from '../market/indices-data.js';
import { newsForSymbol, NEWS_ITEMS } from '../market/news-data.js';
import { findStock, STOCK_UNIVERSE } from '../market/demo-data.js';

export const CHAT_TOOLS: Anthropic.Tool[] = [
  {
    name: 'get_market_indices',
    description: 'Get the latest sample values for major Indian market indices (NIFTY 50, SENSEX, BANK NIFTY, NIFTY IT, NIFTY MIDCAP 100, INDIA VIX).',
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_stocks',
    description: 'List stocks in the covered sample universe, optionally filtered by sector. Returns symbol, name, sector, price, and % change.',
    input_schema: {
      type: 'object',
      properties: {
        sector: { type: 'string', description: 'Optional sector name to filter by, e.g. "IT", "Banking", "Auto".' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_stock_detail',
    description: 'Get full technical and fundamental detail for one stock by its NSE symbol, e.g. "RELIANCE", "TCS", "INFY".',
    input_schema: {
      type: 'object',
      properties: {
        symbol: { type: 'string', description: 'The NSE trading symbol.' },
      },
      required: ['symbol'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_news',
    description: 'Get recent sample news items, optionally filtered to one stock symbol.',
    input_schema: {
      type: 'object',
      properties: {
        symbol: { type: 'string', description: 'Optional NSE symbol to filter news to.' },
      },
      additionalProperties: false,
    },
  },
];

export function runTool(name: string, input: Record<string, unknown>): unknown {
  switch (name) {
    case 'get_market_indices':
      return MARKET_INDICES;

    case 'list_stocks': {
      const sector = typeof input['sector'] === 'string' ? (input['sector'] as string) : undefined;
      const rows = sector
        ? STOCK_UNIVERSE.filter((s) => s.sector.toLowerCase() === sector.toLowerCase())
        : STOCK_UNIVERSE;
      return rows.map((s) => ({ symbol: s.symbol, name: s.name, sector: s.sector, price: s.price, changePct: s.changePct }));
    }

    case 'get_stock_detail': {
      const symbol = String(input['symbol'] ?? '');
      const stock = findStock(symbol);
      if (!stock) return { error: `No stock found for symbol "${symbol}" in the covered universe.` };
      return stock;
    }

    case 'get_news': {
      const symbol = typeof input['symbol'] === 'string' ? (input['symbol'] as string) : undefined;
      return symbol ? newsForSymbol(symbol) : NEWS_ITEMS;
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}
