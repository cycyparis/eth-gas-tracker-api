import axios, { AxiosInstance } from "axios";

import logger from "../utils/logger";

class EtherscanService {
  private apiKey: string;

  private client: AxiosInstance;

  constructor() {
    this.apiKey = process.env.ETHERSCAN_API_KEY || "";
    if (!this.apiKey) {
      logger.warn("ETHERSCAN_API_KEY is not set. Requests will fail until provided.");
    }
    const baseURL = process.env.ETHERSCAN_API_URL || "https://api.etherscan.io/api";
    this.client = axios.create({
      baseURL,
      timeout: 8000,
    });
  }

  async getGasOracle(): Promise<{
    slow: number;
    standard: number;
    fast: number;
    instant: number;
  }> {
    const response = await this.client.get("", {
      params: {
        module: "gastracker",
        action: "gasoracle",
        apikey: this.apiKey,
      },
    });

    if (response.data.status !== "1" || !response.data.result) {
      const message = response.data?.message || "Failed to fetch gas prices";
      logger.error("Etherscan gasoracle error", { data: response.data });
      throw new Error(message);
    }

    const { SafeGasPrice, ProposeGasPrice, FastGasPrice } = response.data.result;
    const slow = Number(SafeGasPrice);
    const standard = Number(ProposeGasPrice);
    const fast = Number(FastGasPrice);
    // Approximate instant as 20% above fast to provide a higher ceiling.
    const instant = Math.round(fast * 1.2);

    return { slow, standard, fast, instant };
  }

  async getEthPriceUsd(): Promise<number> {
    const response = await this.client.get("", {
      params: {
        module: "stats",
        action: "ethprice",
        apikey: this.apiKey,
      },
    });

    if (response.data.status !== "1" || !response.data.result?.ethusd) {
      logger.error("Etherscan ethprice error", { data: response.data });
      throw new Error(response.data?.message || "Failed to fetch ETH price");
    }

    return Number(response.data.result.ethusd);
  }
}

const etherscanService = new EtherscanService();

export default etherscanService;

