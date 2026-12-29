import { AnthropicBedrock } from '@anthropic-ai/bedrock-sdk';
import { env, isBedrockConfigured } from '../../config/env.js';
import { HttpError } from '../../middleware/error-handler.js';

let client: AnthropicBedrock | undefined;

/** Lazily constructs the Bedrock client so a missing AWS config doesn't crash server startup. */
export function getClaudeClient(): AnthropicBedrock {
  if (!isBedrockConfigured()) {
    throw new HttpError(
      503,
      'AI features are not configured yet. Set AWS credentials (AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY or an AWS profile/role) in backend/.env.',
    );
  }
  if (!client) {
    client = new AnthropicBedrock({ awsRegion: env.aws.region });
  }
  return client;
}

export const CLAUDE_MODEL_ID = env.claudeModelId;
