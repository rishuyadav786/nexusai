import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { aiRouter } from './modules/ai/ai.routes.js';
import { marketRouter } from './modules/market/market.routes.js';
import { portfolioRouter } from './modules/portfolio/portfolio.routes.js';
import { watchlistRouter } from './modules/watchlist/watchlist.routes.js';
import { alertsRouter } from './modules/alerts/alerts.routes.js';
import { screenerRouter } from './modules/screener/screener.routes.js';
import { strategyRouter } from './modules/strategy/strategy.routes.js';
import { optionsRouter } from './modules/options/options.routes.js';
import { env } from './config/env.js';

export const app = express();

const LOCALHOST_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header (curl, server-to-server) — allow.
      if (!origin) return callback(null, true);
      // Any localhost/127.0.0.1 port is allowed in dev — the Angular dev
      // server's port varies (plain `ng serve`, a different port when 4200
      // is taken, or a VS Code-forwarded port), and this is never reachable
      // from outside the developer's own machine.
      if (process.env.NODE_ENV !== 'production' && LOCALHOST_ORIGIN.test(origin)) {
        return callback(null, true);
      }
      if (env.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/ai', aiRouter);
app.use('/api/market', marketRouter);
app.use('/api/portfolio', portfolioRouter);
app.use('/api/watchlists', watchlistRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/screener', screenerRouter);
app.use('/api/strategy', strategyRouter);
app.use('/api/options', optionsRouter);

app.use(notFoundHandler);
app.use(errorHandler);
