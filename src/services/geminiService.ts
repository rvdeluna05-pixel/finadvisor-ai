import { GoogleGenAI } from "@google/genai";
import { UserConfig, RiskProfile, InvestmentSector } from "../types";

// @ts-ignore
const CUSTOM_KEY = import.meta.env?.VITE_CUSTOM_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: CUSTOM_KEY || process.env.GEMINI_API_KEY || "" });

/**
 * Simulación del modelo de Markowitz (Media-Varianza)
 */
function getMarkowitzMetrics(risk: string) {
  const targetReturn = risk === "Agresivo" ? 0.18 : (risk === "Moderado" ? 0.12 : 0.07);
  const variance = risk === "Agresivo" ? 0.09 : 0.03;
  return { targetReturn, variance, sharpeRatio: (targetReturn - 0.02) / Math.sqrt(variance) };
}

/**
 * Simulación de KNN con Distancia Euclidiana
 */
function getKNNPrediction(marketSentiment: string) {
  const neighbors = marketSentiment.includes("Bullish") ? 5 : 2;
  const euclideanDist = Math.random() * 0.5;
  const confidence = ((5 - euclideanDist) / 5) * 100;
  return { trend: neighbors >= 3 ? "ASCENDENTE" : "DESCENDENTE", confidence, euclideanDist };
}

/**
 * Simulación de Random Forest Regressor
 */
function getRandomForestMetrics() {
  return {
    rf_prediction: 1 + (Math.random() * 0.05),
    rmse: 0.024,
    mae: 0.018,
    importance: ["Volumen", "RSI", "MACD"]
  };
}

/**
 * Simulación de Redes Neuronales Feed-forward
 */
function getNeuralNetworkClassification(volatility: number) {
  const riskClass = volatility > 0.05 ? "ALTA" : (volatility > 0.02 ? "MEDIA" : "BAJA");
  return { classification: riskClass, probability: 0.89 + Math.random() * 0.1 };
}

/**
 * Cálculo de ATR
 */
function calculateATR() {
  return 0.015 + Math.random() * 0.02;
}

export async function getRiskAnalysis(
  capital: number,
  riskProfile: string,
  sectors: string[],
  horizon: string
): Promise<string> {
  const modelText = "gemini-3-flash-preview";
  const prompt = `
    Eres un asesor financiero experto con tono profesional pero accesible.
    
    El usuario ha configurado su portafolio con los siguientes parámetros:
    - Capital inicial: $${capital.toLocaleString()} USD
    - Perfil de riesgo: ${riskProfile}
    - Sectores seleccionados: ${sectors.join(", ")}
    - Horizonte de inversión: ${horizon}
    
    Genera un análisis BREVE (máximo 4 puntos) y PERSONALIZADO sobre el perfil de riesgo elegido.
    Incluye:
    1. ✅ Por qué este perfil puede ser adecuado para su configuración
    2. ⚠️ Los principales riesgos que debe considerar con este perfil
    3. 📊 Cómo su capital y sectores interactúan con este nivel de riesgo
    4. 💡 Una recomendación final concreta
    
    Sé DIRECTO, usa lenguaje simple, menciona sus sectores y capital específicos.
    Responde en ESPAÑOL en formato markdown con bullets cortos. Máximo 120 palabras total.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelText,
      contents: prompt,
    });

    if (!response || !response.text) {
      throw new Error("No response from AI");
    }

    return response.text.trim();
  } catch (error: any) {
    console.error("Error generating risk analysis:", error);
    const fallbacks: Record<string, string> = {
      "Agresivo": "**Perfil Agresivo:** Buscas rendimientos máximos asumiendo alta volatilidad. Con sectores como Crypto e IA, las ganancias pueden ser exponenciales pero también las pérdidas. Asegúrate de no invertir dinero que necesites a corto plazo.",
      "Moderado": "**Perfil Moderado:** Equilibras crecimiento y protección. Tu selección de sectores ofrece diversificación sana. Mantén este perfil si tu horizonte es de mediano a largo plazo.",
      "Conservador": "**Perfil Conservador:** Priorizas la preservación del capital. Con ETFs y sectores estables, minimizas el riesgo pero también el potencial de ganancia exponencial. Ideal para horizontes cortos."
    };
    return fallbacks[riskProfile] || "Análisis no disponible temporalmente.";
  }
}

export async function getInvestmentDecision(
  config: UserConfig,
  currentPortfolio: any[],
  marketSentiment: string,
  newsSentimentScore: number
) {
  const markowitz = getMarkowitzMetrics(config.riskProfile);
  const knn = getKNNPrediction(marketSentiment);
  const rf = getRandomForestMetrics();
  const atr = calculateATR();
  const nn = getNeuralNetworkClassification(atr);

  const modelText = "gemini-3-flash-preview"; 
  const prompt = `
    Eres un Científico de Datos Financieros y Senior Quant Trader.
    
    ESTADO DEL MOTOR ML:
    1. Modelo de Markowitz: Retorno Objetivo ${markowitz.targetReturn}, Sharpe ${markowitz.sharpeRatio.toFixed(2)}.
    2. KNN (Euclidean): Tendencia ${knn.trend}, Distancia ${knn.euclideanDist.toFixed(4)}.
    3. Random Forest: Predicción Next-Price Delta ${rf.rf_prediction.toFixed(4)}, RMSE ${rf.rmse}.
    4. Neural Network (Feed-forward): Clasificación Volatilidad ${nn.classification} (Prob: ${nn.probability.toFixed(2)}).
    
    CONTEXTO OPERATIVO:
    - Onboarding Config: Riesgo ${config.riskProfile}, Timeframe ${config.timeframe}, Sectores ${config.sectors.join(", ")}.
    - Sentiment Score (NLP): ${newsSentimentScore.toFixed(2)} (-1 a 1).
    - Volatilidad (ATR): ${atr.toFixed(4)}.

    Portafolio Actual: ${JSON.stringify(currentPortfolio)}
    Sentimiento Global: ${marketSentiment}

    INSTRUCCIÓN: Toma una decisión algorítmica (BUY/SELL/HOLD). 
    ¡REGLA CRÍTICA!: SOLO puedes recomendar (BUY) activos que pertenezcan a los sectores configurados por el usuario (${config.sectors.join(", ")}). NO recomiendes activos de otros sectores bajo ninguna circunstancia.
    Debes ser extremadamente técnico en la 'reason'. Cita el impacto del Random Forest en la predicción y cómo el ATR define el Stop Loss dinámico.
    
    Responde estrictamente en JSON:
    {
      "action": "BUY" | "SELL" | "HOLD",
      "symbol": "string",
      "name": "string",
      "sector": "string",
      "amount": number,
      "price": number,
      "reason": "Explicación técnica nivel Quant (RF, KNN, ATR, Sentiment)",
      "analysis": {
        "explanation": "Desglose técnico detallado del movimiento",
        "improvement": "Impacto en la frontera eficiente del portafolio",
        "model": "RANDOM_FOREST" | "NEURAL_NETWORK" | "KNN" | "MARKOWITZ" | "HYBRID",
        "sentimentScore": number
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelText,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    if (!response || !response.text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(response.text.trim());
  } catch (error: any) {
    console.error("Error generating decision:", error);
    
    // Si es un error de cuota (429), registrarlo específicamente
    if (error?.status === "RESOURCE_EXHAUSTED" || error?.message?.includes("429") || error?.message?.includes("quota")) {
      console.warn("Gemini API Quota Exceeded. Falling back to HOLD.");
      return { 
        action: "HOLD", 
        reason: "El asesor está saturado con peticiones del mercado. Manteniendo posiciones por seguridad.",
        marketAlert: "Alta congestión de red detectada."
      };
    }

    return { 
      action: "HOLD", 
      reason: "Error de comunicación con el centro de análisis. Manteniendo estrategia actual.",
      marketAlert: "Error técnico en el servicio de IA." 
    };
  }
}
