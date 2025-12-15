import { NextFunction, Request, Response } from "express";

import cache from "../utils/cache";
import logger from "../utils/logger";
import etherscanService from "../services/etherscan.service";
import { GasHistoryPoint, GasPriceTier, GasPricesResponse } from "../types/gas.types";

const CACHE_KEY_CURRENT = "gas_current";
const CACHE_KEY_HISTORY = "gas_history";
const CACHE_TTL_MS = 30 * 1000;

const TIME_ESTIMATES: Record<keyof GasPricesResponse["prices"], string> = {
  slow: "~5min",
  standard: "~3min",
  fast: "~1min",
  instant: "~15sec",
};

const toTier = (gwei: number, ethUsd: number, timeLabel: string): GasPriceTier => {
  const usd = Number(((gwei * 1e-9) * ethUsd).toFixed(4));
  return { gwei, usd, time: timeLabel };
};

const buildGasResponse = (
  prices: { slow: number; standard: number; fast: number; instant: number },
  ethUsd: number
): GasPricesResponse => {
  return {
    timestamp: Date.now(),
    prices: {
      slow: toTier(prices.slow, ethUsd, TIME_ESTIMATES.slow),
      standard: toTier(prices.standard, ethUsd, TIME_ESTIMATES.standard),
      fast: toTier(prices.fast, ethUsd, TIME_ESTIMATES.fast),
      instant: toTier(prices.instant, ethUsd, TIME_ESTIMATES.instant),
    },
  };
};

const generateHistory = (current: GasPricesResponse): GasHistoryPoint[] => {
  const points: GasHistoryPoint[] = [];
  for (let i = 24; i >= 1; i -= 1) {
    const factor = 1 + (Math.random() - 0.5) * 0.1; // +/-5%
    const timestamp = current.timestamp - i * 60 * 60 * 1000;
    const prices = {
      slow: {
        ...current.prices.slow,
        gwei: Math.max(1, Math.round(current.prices.slow.gwei * factor)),
        usd: Number((current.prices.slow.usd * factor).toFixed(4)),
      },
      standard: {
        ...current.prices.standard,
        gwei: Math.max(1, Math.round(current.prices.standard.gwei * factor)),
        usd: Number((current.prices.standard.usd * factor).toFixed(4)),
      },
      fast: {
        ...current.prices.fast,
        gwei: Math.max(1, Math.round(current.prices.fast.gwei * factor)),
        usd: Number((current.prices.fast.usd * factor).toFixed(4)),
      },
      instant: {
        ...current.prices.instant,
        gwei: Math.max(1, Math.round(current.prices.instant.gwei * factor)),
        usd: Number((current.prices.instant.usd * factor).toFixed(4)),
      },
    };
    points.push({
      timestamp,
      prices,
    });
  }
  points.push(current);
  return points;
};

export const getCurrentGas = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cached = cache.get<GasPricesResponse>(CACHE_KEY_CURRENT);
    if (cached) {
      return res.json(cached);
    }

    const [oracle, ethUsd] = await Promise.all([
      etherscanService.getGasOracle(),
      etherscanService.getEthPriceUsd(),
    ]);

    const response = buildGasResponse(oracle, ethUsd);
    cache.set(CACHE_KEY_CURRENT, response, CACHE_TTL_MS);
    return res.json(response);
  } catch (error) {
    logger.error("Failed to fetch current gas", { error });
    return next(error);
  }
};

export const getGasHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cached = cache.get<GasHistoryPoint[]>(CACHE_KEY_HISTORY);
    if (cached) {
      return res.json(cached);
    }

    // Reuse current gas data as the anchor for mock history.
    const current = cache.get<GasPricesResponse>(CACHE_KEY_CURRENT) || (await (async () => {
      const [oracle, ethUsd] = await Promise.all([
        etherscanService.getGasOracle(),
        etherscanService.getEthPriceUsd(),
      ]);
      const latest = buildGasResponse(oracle, ethUsd);
      cache.set(CACHE_KEY_CURRENT, latest, CACHE_TTL_MS);
      return latest;
    })());

    const history = generateHistory(current);
    cache.set(CACHE_KEY_HISTORY, history, CACHE_TTL_MS);
    return res.json(history);
  } catch (error) {
    logger.error("Failed to fetch gas history", { error });
    return next(error);
  }
};

export const getHealth = (req: Request, res: Response) => {
  return res.json({ status: "ok", timestamp: Date.now() });
};

