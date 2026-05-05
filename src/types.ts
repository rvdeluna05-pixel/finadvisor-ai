/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum RiskProfile {
  CONSERVATIVE = "Conservador",
  MODERATE = "Moderado",
  AGGRESSIVE = "Agresivo",
}

export enum InvestmentSector {
  TECH = "Tech",
  ENERGY = "Energía",
  CRYPTO = "Crypto",
  ETFS = "ETFs",
  AI_ROBOTICS = "IA & Robótica",
  REAL_ESTATE = "Bienes Raíces",
  HEALTH = "Salud",
  GREEN_ENERGY = "Energías Verdes",
}

export enum InvestmentHorizon {
  SHORT = "Corto plazo",
  MEDIUM = "Mediano plazo",
  LONG = "Largo plazo",
}

export enum TradingTimeframe {
  M5 = "5m",
  M15 = "15m",
  H1 = "1h",
  DAILY = "Diario",
}

export interface PortfolioItem {
  symbol: string;
  name: string;
  amount: number;
  value: number;
  initialAllocation: number;
  change24h: number;
  sector: InvestmentSector;
  volatilityATR?: number;
}

export interface Transaction {
  id: string;
  type: "BUY" | "SELL";
  symbol: string;
  amount: number;
  price: number;
  timestamp: number;
  reason: string;
  modelMetadata?: {
    markowitzWeight: number;
    knnTrend: string;
    rfPrediction: number;
    sentimentScore: number;
  };
}

export interface AnalysisNode {
  id: string;
  timestamp: number;
  title: string;
  explanation: string;
  improvement: string;
  model: "MARKOWITZ" | "KNN" | "RANDOM_FOREST" | "NEURAL_NETWORK" | "HYBRID";
  sentimentScore?: number;
}

export interface MLMetrics {
  rmse: number;
  mse: number;
  mae: number;
  mape: number;
  smape: number;
  sharpeRatio: number;
  confusionMatrix: number[][];
  hyperparameters: {
    n_estimators: number;
    max_depth: number;
    min_samples_split: number;
    learning_rate: number;
  };
}

export interface NewsItem {
  id: string;
  timestamp: number;
  title: string;
  impact: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
  content: string;
  sentimentScore: number;
}

export interface UserConfig {
  initialAmount: number;
  riskProfile: RiskProfile;
  sectors: InvestmentSector[];
  horizon: InvestmentHorizon;
  timeframe: TradingTimeframe;
  stopLoss: number;
  takeProfit: number;
}
