import { config } from 'dotenv';

// override: true so backend/.env always wins over a pre-existing shell/AWS-CLI env var
// (e.g. a system AWS_REGION or AWS_PROFILE) instead of being silently shadowed by it.
config({ override: true });

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:4200,http://localhost:4210')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  jwtSecret: required('JWT_SECRET', 'dev-only-insecure-secret-change-me'),
  dbPath: process.env.DB_PATH ?? './data/nexusai.sqlite',
  aws: {
    region: process.env.AWS_REGION ?? 'us-east-1',
  },
  claudeModelId: process.env.CLAUDE_MODEL_ID ?? 'us.anthropic.claude-sonnet-5-5',
  indianStockApi: {
    baseUrl: process.env.INDIAN_STOCK_API_BASE_URL ?? 'https://stock.indianapi.in',
    apiKey: process.env.INDIAN_STOCK_API_KEY,
  },
};

export const isBedrockConfigured = (): boolean =>
  Boolean(process.env.AWS_BEARER_TOKEN_BEDROCK) ||
  Boolean(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
  Boolean(process.env.AWS_PROFILE) ||
  Boolean(process.env.AWS_CONTAINER_CREDENTIALS_RELATIVE_URI);

export const isIndianStockApiConfigured = (): boolean => Boolean(env.indianStockApi.apiKey);
