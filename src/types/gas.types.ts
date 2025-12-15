export interface GasPriceTier {
  gwei: number;
  usd: number;
  time: string;
}

export interface GasPrices {
  slow: GasPriceTier;
  standard: GasPriceTier;
  fast: GasPriceTier;
  instant: GasPriceTier;
}

export interface GasPricesResponse {
  timestamp: number;
  prices: GasPrices;
}

export interface GasHistoryPoint extends GasPricesResponse {}

