import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error-handler.js';
import { findStock, getCandles } from '../market/demo-data.js';
import { buildOptionsChain } from './options-data.js';

export const optionsRouter = Router();
optionsRouter.use(requireAuth);

optionsRouter.get('/:symbol/chain', (req, res) => {
  const stock = findStock(req.params.symbol ?? '');
  if (!stock) throw new HttpError(404, 'Symbol not found in the covered universe.');
  const candles = getCandles(stock.symbol);
  res.json(buildOptionsChain(stock, candles));
});
