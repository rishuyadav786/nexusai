import { app } from './app.js';
import { env, isBedrockConfigured } from './config/env.js';
import './db/index.js';

app.listen(env.port, () => {
  console.log(`NEXUS AI backend listening on http://localhost:${env.port}`);
  console.log(
    isBedrockConfigured()
      ? 'AWS Bedrock credentials detected — AI features are enabled.'
      : 'No AWS Bedrock credentials detected — AI features will return 503 until backend/.env is configured.',
  );
});
