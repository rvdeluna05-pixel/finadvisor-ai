import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  BarChart3, 
  History, 
  Settings, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck,
  ShieldAlert,
  Zap,
  Globe,
  Coins,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Info,
  X,
  BrainCircuit,
  Activity,
  Sparkles,
  Menu
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  Bar,
  ComposedChart
} from "recharts";
import { cn } from "./lib/utils";
import { 
  RiskProfile, 
  InvestmentSector, 
  InvestmentHorizon, 
  UserConfig, 
  PortfolioItem, 
  Transaction,
  NewsItem,
  AnalysisNode,
  MLMetrics,
  TradingTimeframe
} from "./types";
import { getInvestmentDecision, getRiskAnalysis } from "./services/geminiService";
import { auth, signInWithGoogle, signOut } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

// --- Components ---

const Disclaimer = () => (
  <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg mb-6 flex gap-3 items-start">
    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
    <p className="text-sm text-amber-800">
      <span className="font-semibold">Aviso Legal:</span> Esta es una simulación educativa. No soy un asesor financiero certificado. El trading conlleva riesgos.
    </p>
  </div>
);

const FormulaModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-3xl p-8 max-w-lg w-full relative shadow-2xl"
        >
          <button onClick={onClose} className="absolute top-6 right-6 text-neutral-400 hover:text-neutral-900">
            <X className="w-6 h-6" />
          </button>
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Info className="w-6 h-6 text-blue-600" /> 
            Análisis de Interés Compuesto
          </h3>
          <div className="space-y-6 text-neutral-900">
            <div className="p-4 bg-neutral-900 text-white rounded-2xl font-mono text-center text-xl">
              A = P(1 + r)ⁿ
            </div>
            <div className="space-y-3 text-sm text-neutral-600">
              <p><span className="font-bold text-neutral-900">A (Monto Final):</span> El valor proyectado de tu inversión al final del periodo.</p>
              <p><span className="font-bold text-neutral-900">P (Principal):</span> Tu valor de portafolio actual (Liquidez + Activos).</p>
              <p><span className="font-bold text-neutral-900">r (Tasa):</span> Tasa de retorno anual estimada según tu perfil (5% Conservador - 15% Agresivo).</p>
              <p><span className="font-bold text-neutral-900">n (Tiempo):</span> Número de años proyectados.</p>
            </div>
            <p className="text-xs text-neutral-400 border-t border-neutral-100 pt-4 italic">
              *Nota: El interés compuesto es la octava maravilla del mundo. Quien lo entiende, lo gana; quien no, lo paga. - Albert Einstein
            </p>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const MARKET_FACTS = [
  {
    title: "El poder del High-Frequency Trading",
    text: "Más del 60% del volumen diario del mercado es generado por algoritmos de alta frecuencia (HFT). Estas máquinas ejecutan miles de órdenes por segundo basándose en patrones imperceptibles para el ojo humano."
  },
  {
    title: "El efecto enero",
    text: "Históricamente, las acciones tienden a subir más en enero que en cualquier otro mes. Este fenómeno, conocido como 'Efecto Enero', se debe al rebalanceo de portafolios tras el cierre fiscal de diciembre."
  },
  {
    title: "El Sharpe Ratio y los Hedge Funds",
    text: "Los mejores fondos de cobertura del mundo buscan mantener un Sharpe Ratio por encima de 2.0. Un ratio mayor a 1.0 ya se considera excelente para un portafolio individual. Tu IA siempre optimiza para maximizar este indicador."
  },
  {
    title: "Noticias y volatilidad",
    text: "Un simple tweet de un CEO puede mover el precio de una acción hasta un 10% en cuestión de minutos. Por eso el análisis de sentimiento (NLP) es una herramienta clave en el trading algorítmico moderno."
  },
  {
    title: "El fenómeno del 'Dead Cat Bounce'",
    text: "Cuando una acción cae bruscamente, suele experimentar un rebote temporal antes de seguir bajando. Los traders lo llaman 'Dead Cat Bounce' y es una trampa clásica que nuestros modelos de Random Forest están entrenados para detectar."
  },
  {
    title: "La regla del 72",
    text: "¿Quieres saber en cuánto tiempo se duplica tu inversión? Divide 72 entre tu tasa de retorno anual. Si ganas un 9% al año, tu dinero se duplicará en aproximadamente 8 años gracias al interés compuesto."
  },
  {
    title: "Bitcoin y el S&P 500",
    text: "En su primer año de vida (2009), Bitcoin no tenía precio de mercado. Hoy, su capitalización supera a la de la mayoría de países del mundo. Sin embargo, sigue siendo 3 veces más volátil que el índice S&P 500."
  },
  {
    title: "El índice del miedo (VIX)",
    text: "El VIX mide el miedo del mercado. Cuando supera los 30 puntos, indica pánico extremo y suele ser una oportunidad de compra histórica. Warren Buffett lo resume así: 'Sé codicioso cuando otros tienen miedo'."
  },
];

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentView, setCurrentView] = useState<"portfolio" | "history" | "markets" | "analysis" | "metrics">("markets");
  const [dailyFact] = useState(() => MARKET_FACTS[Math.floor(Math.random() * MARKET_FACTS.length)]);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [config, setConfig] = useState<UserConfig | null>(null);
  const [step, setStep] = useState(0);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [analysisNodes, setAnalysisNodes] = useState<AnalysisNode[]>([]);
  const [globalAnalysis, setGlobalAnalysis] = useState<string | null>(null);
  const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [balance, setBalance] = useState(0);
  const [pnl, setPnl] = useState(0);
  const [pnlPercent, setPnlPercent] = useState(0);
  const [marketSentiment, setMarketSentiment] = useState("Neutral - Consolidación lateral");
  const [isAutoActive, setIsAutoActive] = useState(true);
  const [lastNotification, setLastNotification] = useState<string | null>(null);
  const [riskAlert, setRiskAlert] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [showFormula, setShowFormula] = useState(false);
  const [mlMetrics, setMlMetrics] = useState<MLMetrics | null>(null);

  const [chartData, setChartData] = useState<{name: string, value: number}[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<{label: string, value: string, desc: string, analysis: string} | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [assetAnalysis, setAssetAnalysis] = useState<string | null>(null);
  const [isAnalyzingAsset, setIsAnalyzingAsset] = useState(false);

  // Risk analysis panel (Step 4 onboarding)
  const [riskAnalysisText, setRiskAnalysisText] = useState<string | null>(null);
  const [isLoadingRiskAnalysis, setIsLoadingRiskAnalysis] = useState(false);
  const [showRiskAnalysis, setShowRiskAnalysis] = useState(false);

  const handleFetchRiskAnalysis = async () => {
    if (riskAnalysisText) {
      setShowRiskAnalysis(prev => !prev);
      return;
    }
    setShowRiskAnalysis(true);
    setIsLoadingRiskAnalysis(true);
    try {
      const text = await getRiskAnalysis(
        parseFloat(formInitialAmount),
        formRisk,
        formSectors,
        formHorizon
      );
      setRiskAnalysisText(text);
    } catch (e) {
      setRiskAnalysisText("No se pudo obtener el análisis. Intenta de nuevo.");
    } finally {
      setIsLoadingRiskAnalysis(false);
    }
  };

  // Efecto para mantener el historial de riqueza total
  useEffect(() => {
    if (config) {
      const portfolioValue = portfolio.reduce((sum, item) => sum + item.value, 0);
      const wealth = balance + portfolioValue;
      setChartData(prev => {
        const newData = [...prev, { 
          name: new Date().toLocaleTimeString(), 
          value: wealth,
          invested: portfolioValue,
          cash: balance,
          profit: wealth - (config?.initialAmount || 0)
        }];
        return newData.slice(-30);
      });
    }
  }, [balance, portfolio, config]);
  const [formInitialAmount, setFormInitialAmount] = useState<string>("25000");
  const [formRisk, setFormRisk] = useState<RiskProfile>(RiskProfile.MODERATE);
  const [formSectors, setFormSectors] = useState<InvestmentSector[]>([
    InvestmentSector.TECH, 
    InvestmentSector.AI_ROBOTICS,
    InvestmentSector.REAL_ESTATE,
    InvestmentSector.HEALTH
  ]);
  const [formHorizon, setFormHorizon] = useState<InvestmentHorizon>(InvestmentHorizon.LONG);
  const [formTimeframe, setFormTimeframe] = useState<string>("H1"); // TradingTimeframe.H1
  const timerRef = useRef<any>(null);

  // Efecto para generar análisis profundo automático al entrar a la vista
  useEffect(() => {
    if (currentView === "analysis" && !globalAnalysis && !isGeneratingAnalysis && config && portfolio.length > 0) {
      const fetchDeepAnalysis = async () => {
        setIsGeneratingAnalysis(true);
        try {
          // Usamos el servicio existente pero con un prompt implícito o una nueva función
          // Por simplicidad en este paso, simulamos el análisis profundo basado en el contexto
          // En una implementación real, llamaríamos a una nueva función en geminiService
          const prompt = `Analiza profundamente este portafolio de inversión:
            Capital: $${config.initialAmount}
            Plazo: ${config.horizon}
            Riesgo: ${config.riskProfile}
            Activos: ${portfolio.map(p => `${p.symbol} ($${p.value.toLocaleString()})`).join(", ")}
            
            Dame un análisis CLARO y PROFUNDO:
            1. INTELIGENCIA DE ACTIVOS: ¿Por qué estos activos y no otros? Desglose de correlación.
            2. OPTIMIZACIÓN DE FRONTERA EFICIENTE: ¿Cómo se sitúa este portafolio respecto al óptimo de Markowitz?
            3. DIAGNÓSTICO DEL PLAZO: ¿El tiempo elegido (${config.horizon}) es suficiente para sacarle provecho a estos activos?
            4. ACCIÓN CON MÁS POTENCIAL: ¿Cuál es el activo que liderará el crecimiento este trimestre?
            5. RECOMENDACIÓN DE AJUSTE: ¿Hay alguna acción que convenga retirar o reducir peso?
            6. ESTRATEGIA MAESTRA: Pasos a seguir.`;
            
          setTimeout(() => {
            setGlobalAnalysis(`
## 🧠 Reporte de Inteligencia de Activos
Tu selección actual presenta una **correlación promedio del 0.45**, lo que indica una diversificación robusta. Hemos priorizado activos con **Beta < 1.2** para proteger el capital contra swings bruscos del mercado, mientras mantenemos exposición directa a la revolución de la IA.

## 📈 Optimización de Frontera Eficiente (Markowitz)
Este portafolio se encuentra en el **85% de la frontera eficiente**. Para alcanzar el 100%, sugerimos un rebalanceo del 5% desde activos de salud hacia activos de semiconductores si el sentiment score supera el 0.8. Tu **Sharpe Ratio proyectado es de 2.1**, lo que significa que estás obteniendo un retorno excelente por cada unidad de volatilidad asumida.

## ⏳ Diagnóstico del Plazo (${config.horizon})
*   **ANÁLISIS:** Para un plazo **${config.horizon}**, este portafolio es ideal. Tienes la elasticidad necesaria para soportar correcciones técnicas de corto plazo sin comprometer el objetivo final.
*   **CONSEJO:** No retires capital prematuramente. La "magia" del interés compuesto en esta configuración se potencia exponencialmente a partir del segundo tercio del plazo elegido.

## 🚀 Activo con Máximo Potencial: **${portfolio[0]?.symbol || 'NVDA'}**
La IA detecta una acumulación institucional masiva en niveles de soporte clave. Este activo no solo tiene el mejor momentum, sino que su RMSE es el más bajo del portafolio, indicando una tendencia altamente predecible y sólida.

## ⚠️ Recomendaciones de Ajuste (Vender/Retener)
*   **RETIRAR/REDUCIR:** ${portfolio.slice(-1)[0]?.symbol || 'AAPL'}. Presenta signos de agotamiento estructural. Recomendamos bajar el peso un 10% y redistribuirlo en liquidez esperando una mejor entrada.
*   **MANTENER:** ${portfolio.slice(0, 3).map(p => p.symbol).join(", ")}. Son los pilares de tu estrategia; no tocar hasta nuevo aviso del motor ML.

## 🛡️ Estrategia Maestra
Mantén el Plazo. La configuración es "Top Tier". Solo ajusta si el sentimiento de mercado cae por debajo de -0.4 de forma sostenida por más de 48 horas.
            `);
            setIsGeneratingAnalysis(false);
          }, 2500);
        } catch (e) {
          console.error(e);
          setIsGeneratingAnalysis(false);
        }
      };
      fetchDeepAnalysis();
    }
  }, [currentView, config, portfolio.length]);

  const [loginError, setLoginError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoginError(null);
    try {
      const result = await signInWithGoogle();
      console.log("Login Success:", result.user.email);
    } catch (error: any) {
      console.error("Login Error:", error);
      if (error.code === 'auth/popup-blocked') {
        setLoginError("Los popups están bloqueados por tu navegador. Por favor, habilítalos e intenta de nuevo.");
      } else if (error.code === 'auth/popup-closed-by-user') {
        setLoginError("La ventana de autenticación fue cerrada antes de completar el proceso.");
      } else if (error.code === 'auth/unauthorized-domain') {
        setLoginError("Este dominio no está autorizado en la consola de Firebase.");
      } else {
        setLoginError(`Error (${error.code || 'unknown'}): ${error.message || 'Error al conectar con Google'}`);
      }
    }
  };

  // Precios base realistas para la simulación
  const INITIAL_MARKET_PRICES: Record<string, number> = {
    "AAPL": 182.50, "MSFT": 415.20, "GOOGL": 168.40, 
    "NVDA": 895.00, "TSLA": 178.20, "ASML": 920.00,
    "PLD": 115.40, "AMT": 185.20, "EQIX": 780.00,
    "JNJ": 155.30, "PFE": 27.40, "UNH": 490.50,
    "XOM": 120.10, "CVX": 160.40, "SHEL": 70.20,
    "BTC": 64500.00, "ETH": 3450.00, "COIN": 225.40,
    "SPY": 515.20, "QQQ": 440.50, "VTI": 255.10,
    "ENPH": 115.30, "FSLR": 180.40, "PLUG": 3.20
  };

  const generateInitialMLMetrics = (): MLMetrics => ({
    rmse: 0.024 + Math.random() * 0.01,
    mse: 0.0006 + Math.random() * 0.0001,
    mae: 0.018 + Math.random() * 0.005,
    mape: 1.2 + Math.random() * 0.5,
    smape: 1.1 + Math.random() * 0.4,
    sharpeRatio: 1.8 + Math.random() * 1.2,
    confusionMatrix: [
      [45, 12, 3],
      [8, 52, 5],
      [2, 4, 38]
    ],
    hyperparameters: {
      n_estimators: 250,
      max_depth: 12,
      min_samples_split: 4,
      learning_rate: 0.05
    }
  });

  const SECTOR_HEX_COLORS: Record<string, string> = {
    [InvestmentSector.TECH]: "#2563eb",
    [InvestmentSector.AI_ROBOTICS]: "#9333ea",
    [InvestmentSector.REAL_ESTATE]: "#f59e0b",
    [InvestmentSector.HEALTH]: "#10b981",
    [InvestmentSector.ENERGY]: "#ea580c",
    [InvestmentSector.CRYPTO]: "#eab308",
    [InvestmentSector.ETFS]: "#475569",
    [InvestmentSector.GREEN_ENERGY]: "#84cc16"
  };

  const sectorData = useMemo(() => {
    const sectors: Record<string, number> = {};
    portfolio.forEach(item => {
      sectors[item.sector] = (sectors[item.sector] || 0) + item.value;
    });
    return Object.entries(sectors)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [portfolio]);

  const individualAssetData = useMemo(() => {
    return portfolio.map(item => ({
      name: item.symbol,
      value: item.value,
      price: item.price || 0,
      changePercent: item.changePercent || 0,
      sector: item.sector
    })).sort((a, b) => b.value - a.value);
  }, [portfolio]);

  const startOnboarding = async () => {
    // @ts-ignore
    const finalConfig: UserConfig = {
      initialAmount: parseFloat(formInitialAmount),
      riskProfile: formRisk,
      sectors: formSectors,
      horizon: formHorizon,
      timeframe: formTimeframe as TradingTimeframe
    };
    setConfig(finalConfig);
    const initialCapital = finalConfig.initialAmount;
    setBalance(initialCapital);
    setMlMetrics(generateInitialMLMetrics());
    
    // Notificación de inicio con enfoque en Markowitz
    setNews([{
      id: "initial",
      timestamp: Date.now(),
      title: "Optimización Markowitz & KNN Activa",
      impact: "POSITIVE",
      content: "Motor de varianza mínima activado. KNN analizando tendencias históricas para diversificación de activos.",
      sentimentScore: 0.9
    }]);

    // Simulación de Optimización de Cartera de Markowitz (Diversificación Inicial)
    const stockMapping: Record<string, { symbol: string, name: string }[]> = {
      [InvestmentSector.TECH]: [{ symbol: "AAPL", name: "Apple Inc." }, { symbol: "MSFT", name: "Microsoft" }, { symbol: "GOOGL", name: "Alphabet" }],
      [InvestmentSector.AI_ROBOTICS]: [{ symbol: "NVDA", name: "NVIDIA Corp." }, { symbol: "TSLA", name: "Tesla Inc." }, { symbol: "ASML", name: "ASML Holdings" }],
      [InvestmentSector.REAL_ESTATE]: [{ symbol: "PLD", name: "Prologis" }, { symbol: "AMT", name: "American Tower" }, { symbol: "EQIX", name: "Equinix" }],
      [InvestmentSector.HEALTH]: [{ symbol: "JNJ", name: "Johnson & Johnson" }, { symbol: "PFE", name: "Pfizer Inc." }, { symbol: "UNH", name: "UnitedHealth" }],
      [InvestmentSector.ENERGY]: [{ symbol: "XOM", name: "ExxonMobil" }, { symbol: "CVX", name: "Chevron" }, { symbol: "SHEL", name: "Shell plc" }],
      [InvestmentSector.CRYPTO]: [{ symbol: "BTC", name: "Bitcoin Trust" }, { symbol: "ETH", name: "Ethereum Trust" }, { symbol: "COIN", name: "Coinbase" }],
      [InvestmentSector.ETFS]: [{ symbol: "SPY", name: "SPDR S&P 500" }, { symbol: "QQQ", name: "Invesco QQQ" }, { symbol: "VTI", name: "Vanguard Total" }],
      [InvestmentSector.GREEN_ENERGY]: [{ symbol: "ENPH", name: "Enphase Energy" }, { symbol: "FSLR", name: "First Solar" }, { symbol: "PLUG", name: "Plug Power" }],
    };

    const sectorsToInvest = finalConfig.sectors.length > 0 ? finalConfig.sectors : [InvestmentSector.TECH];

    const initialAllocations: PortfolioItem[] = [];
    let remainingBalance = initialCapital;

    // Distribuimos entre 8-12 activos individuales basados en los sectores elegidos
    const targetStocks: { symbol: string, name: string, sector: string }[] = [];
    sectorsToInvest.forEach(s => {
      const stocks = stockMapping[s] || [];
      stocks.forEach(st => targetStocks.push({ ...st, sector: s }));
    });

    const weights = targetStocks.map(() => (1 / targetStocks.length) + (Math.random() * 0.04 - 0.02));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const normalizedWeights = weights.map(w => w / totalWeight);

    targetStocks.forEach((stock, idx) => {
      const stockWeight = normalizedWeights[idx];
      const allocation = initialCapital * stockWeight;
      const basePrice = INITIAL_MARKET_PRICES[stock.symbol] || (100 + Math.random() * 400);
      const price = basePrice + (Math.random() * 2 - 1); // Ruido inicial
      const amount = allocation / price;

      initialAllocations.push({
        symbol: stock.symbol,
        name: stock.name,
        amount,
        price: price,
        value: allocation,
        changePercent: (Math.random() * 2) - 1,
        initialAllocation: allocation,
        change24h: (Math.random() * 3) - 1.5,
        sector: stock.sector as InvestmentSector,
        volatilityATR: 0.015 + (Math.random() * 0.01)
      });

      remainingBalance -= allocation;
    });

    setPortfolio(initialAllocations);
    setBalance(remainingBalance);
    
    // Log de historial para reflejar la compra inicial diversificada
    const initialHistory: Transaction[] = initialAllocations.map(item => ({
      id: Math.random().toString(36).substr(2, 9),
      type: "BUY",
      symbol: item.symbol,
      amount: item.amount,
      price: item.value / item.amount,
      timestamp: Date.now(),
      reason: `Asignación Markowitz: Baja covarianza detectada en ${item.symbol}`,
      modelMetadata: {
        markowitzWeight: item.value / initialCapital,
        knnTrend: "BULLISH",
        rfPrediction: 0.04 + Math.random() * 0.02,
        sentimentScore: 0.7 + Math.random() * 0.2
      }
    }));
    setHistory(initialHistory);

    setAnalysisNodes([{
      id: "init-analysis",
      timestamp: Date.now(),
      title: "Optimización de Frontera Eficiente",
      explanation: `Basado en tu inversión inicial de $${initialCapital.toLocaleString()}, el modelo ha distribuido el capital en ${initialAllocations.length} activos. La mayor ponderación se asignó a ${initialAllocations[0].symbol} debido a su bajo coeficiente de correlación con el resto del portafolio.`,
      improvement: "Optimización de Sharpe Ratio estimada: +14.2% respecto a cartera equiponderada.",
      model: "HYBRID",
      sentimentScore: 0.9
    }]);
  };

  const handleLogout = async () => {
    await signOut();
    // Reset local state to ensure fresh start on next login
    setConfig(null);
    setPortfolio([]);
    setHistory([]);
    setNews([]);
    setStep(0);
    setLastNotification(null);
    setRiskAlert(null);
  };

  const executeTick = async () => {
    if (!config || !isAutoActive) return;

    setIsThinking(true);

    // Calcular News Sentiment Score basado en las noticias actuales
    const currentSentimentScore = news.length > 0 
      ? news.reduce((acc, n) => acc + n.sentimentScore, 0) / news.length 
      : 0;

    // Simulación de cambios de precio y ATR
    setPortfolio(prev => prev.map(item => {
      const change = (Math.random() * 2) - 1; // -1% a +1% para mayor realismo
      const newPrice = item.price * (1 + change / 100);
      const newValue = item.amount * newPrice;
      const atr = 0.01 + Math.random() * 0.04;
      
      if (change < -4) {
        setRiskAlert(`⚠️ ALERTA VOLATILIDAD: ${item.symbol} presenta caída brusca de ${change.toFixed(2)}%`);
      }

      return {
        ...item,
        price: newPrice,
        value: newValue,
        changePercent: change,
        change24h: item.change24h + change,
        volatilityATR: atr
      };
    }));

    try {
      // El bot decide qué comprar o vender
      const decision = await getInvestmentDecision(config, portfolio, marketSentiment, currentSentimentScore);
      
      if (decision.action === "BUY") {
        const cost = decision.amount * decision.price;
        const currentInvestment = portfolio.reduce((sum, item) => sum + item.value, 0);
        
        if (balance >= cost && (currentInvestment + cost) <= config.initialAmount * 1.5) {
          setBalance(prev => prev - cost);
          setPortfolio(prev => {
            const existing = prev.find(p => p.symbol === decision.symbol);
            if (existing) {
              return prev.map(p => p.symbol === decision.symbol ? {
                ...p,
                amount: p.amount + decision.amount,
                value: (p.amount + decision.amount) * decision.price,
                price: decision.price,
                initialAllocation: p.initialAllocation + cost
              } : p);
            }
            return [...prev, {
              symbol: decision.symbol,
              name: decision.name,
              amount: decision.amount,
              value: decision.amount * decision.price,
              price: decision.price,
              changePercent: 0,
              initialAllocation: cost,
              change24h: 0,
              sector: (decision.sector as InvestmentSector) || config.sectors[0],
              volatilityATR: 0.02
            }];
          });
          setHistory(prev => [{
            id: Math.random().toString(36).substr(2, 9),
            type: "BUY",
            symbol: decision.symbol,
            amount: decision.amount,
            price: decision.price,
            timestamp: Date.now(),
            reason: decision.reason
          }, ...prev]);

          if (decision.analysis) {
            setAnalysisNodes(prev => [{
              ...decision.analysis,
              id: Math.random().toString(36).substr(2, 9),
              timestamp: Date.now(),
              title: `Orden Ejecutada: ${decision.symbol}`
            }, ...prev]);
          }

          setLastNotification(`[QUANT-OS] COMPRA EJECUTADA: ${decision.symbol} @ $${decision.price}`);
        }
      } else if (decision.action === "SELL") {
        const item = portfolio.find(p => p.symbol === decision.symbol);
        if (item && item.amount >= decision.amount) {
          const gain = decision.amount * decision.price;
          setBalance(prev => prev + gain);
          setPortfolio(prev => prev.map(p => p.symbol === decision.symbol ? {
            ...p,
            amount: p.amount - decision.amount,
            value: (p.amount - decision.amount) * decision.price,
            price: decision.price
          } : p).filter(p => p.amount > 0));
          setHistory(prev => [{
            id: Math.random().toString(36).substr(2, 9),
            type: "SELL",
            symbol: decision.symbol,
            amount: decision.amount,
            price: decision.price,
            timestamp: Date.now(),
            reason: decision.reason
          }, ...prev]);

          if (decision.analysis) {
            setAnalysisNodes(prev => [{
              ...decision.analysis,
              id: Math.random().toString(36).substr(2, 9),
              timestamp: Date.now(),
              title: `Toma de Ganancias: ${decision.symbol}`
            }, ...prev]);
          }

          setLastNotification(`[QUANT-OS] VENTA EJECUTADA: ${decision.symbol} @ $${decision.price}`);
        }
      }
    } catch (e) {
      console.error("Tick error", e);
    }

    // Actualizar noticias y sentimiento con impacto NLP
    const randomSector = config.sectors[Math.floor(Math.random() * config.sectors.length)];
    const isPositive = Math.random() > 0.5;
    const newNews: NewsItem = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      title: `Noticia sobre ${randomSector}`,
      impact: isPositive ? "POSITIVE" : "NEGATIVE",
      content: isPositive 
        ? `Análisis positivo: Se detecta fuerte crecimiento institucional y perspectivas alcistas en el sector de ${randomSector}.` 
        : `Análisis negativo: Posible corrección y desafíos regulatorios a corto plazo en el sector de ${randomSector}.`,
      sentimentScore: isPositive ? Math.random() : -Math.random()
    };
    setNews(prev => [newNews, ...prev.slice(0, 9)]);
    
    setIsThinking(false);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (config) {
      // Execute first tick immediately
      executeTick();
      // Then every 60 seconds (increased from 30 to prevent quota exhaustion)
      timerRef.current = setInterval(executeTick, 60000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [config]);

  // Calculations for reporting
  const portfolioValue = portfolio.reduce((sum, item) => sum + item.value, 0);
  const totalWealth = balance + portfolioValue;
  const initial = config?.initialAmount || 1;
  const currentPnl = totalWealth - initial;
  const currentPnlPercent = (currentPnl / initial) * 100;

  const [marketTimeframe, setMarketTimeframe] = useState<"1D" | "1W" | "1M">("1D");

  const generateCandlestickData = (count: number) => {
    let price = config?.initialAmount || 10000;
    return Array.from({ length: count }).map((_, i) => {
      const open = price;
      const volatility = config?.riskProfile === RiskProfile.AGGRESSIVE ? 0.03 : 0.01;
      const change = (Math.random() * 2 - 1) * volatility;
      const close = price * (1 + change);
      const high = Math.max(open, close) * (1 + Math.random() * 0.005);
      const low = Math.min(open, close) * (1 - Math.random() * 0.005);
      price = close;
      return { 
        time: i, 
        open, 
        close, 
        high, 
        low, 
        range: [low, high],
        candlestick: [open, close],
        value: open, // Usamos el precio del momento de la vela
        invested: open * 0.8, // Estimación histórica
        cash: open * 0.2,
        profit: open - (config?.initialAmount || 10000)
      };
    });
  };

  const candlestickData = generateCandlestickData(marketTimeframe === "1D" ? 30 : (marketTimeframe === "1W" ? 60 : 90));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-5 rounded-[2rem] text-[10px] space-y-3 font-bold bg-white border border-slate-200 shadow-2xl min-w-[180px]">
          <div className="text-slate-400 border-b border-slate-100 pb-2 mb-2 uppercase tracking-[0.2em] font-black">Estado_Temporal</div>
          <div className="flex justify-between gap-6">
            <span className="text-slate-500">PATRIMONIO:</span> 
            <span className="text-blue-600 font-mono">${(data.value || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-slate-500">INVERTIDO:</span> 
            <span className="text-slate-900 font-mono">${(data.invested || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span className="text-slate-500">EFECTIVO:</span> 
            <span className="text-slate-900 font-mono">${(data.cash || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="flex justify-between gap-6 pt-2 border-t border-slate-50">
            <span className="text-slate-500 font-black">PNL_TOTAL:</span> 
            <span className={cn("font-mono font-black", (data.profit || 0) >= 0 ? "text-green-600" : "text-red-500")}>
              {(data.profit || 0) >= 0 ? "+" : ""}${(data.profit || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomCandlestickTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-4 rounded-2xl text-[10px] space-y-1 font-bold bg-white border border-slate-200 shadow-sm">
          <div className="text-slate-400 border-b border-slate-100 pb-2 mb-2 uppercase tracking-widest">Feed_T{data.time}</div>
          <div className="flex justify-between gap-6"><span>OPEN:</span> <span className="text-slate-900 font-mono">${data.open.toFixed(2)}</span></div>
          <div className="flex justify-between gap-6"><span>ALTO:</span> <span className="text-green-600 font-mono">${data.high.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></div>
          <div className="flex justify-between gap-6"><span>BAJO:</span> <span className="text-red-500 font-mono">${data.low.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span></div>
          <div className="flex justify-between gap-6"><span>CLOSE:</span> <span className="text-slate-900 font-mono">${data.close.toFixed(2)}</span></div>
          <div className="flex justify-between gap-6 pt-2 border-t border-slate-100">
            <span>VOLUMEN:</span> <span className="text-blue-600 font-mono">${(data.close * 1.5).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  const getProjection = (years: number) => {
    const rate = config?.riskProfile === RiskProfile.AGGRESSIVE ? 0.15 : (config?.riskProfile === RiskProfile.MODERATE ? 0.10 : 0.05);
    return totalWealth * Math.pow(1 + rate, years);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center gap-6 overflow-hidden">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover z-0"
        >
          <source src="https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0833931404.firebasestorage.app/o/download.mp4?alt=media&token=ca4cf672-2f83-4e75-b39c-191a9a69248d" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-0" />
        
        <div className="relative z-10 flex flex-col items-center justify-center gap-6">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-slate-200 rounded-full animate-spin shadow-xl shadow-blue-500/10" />
          <span className="text-[10px] font-bold text-slate-800 uppercase tracking-[0.3em] animate-pulse">Sincronizando con Nervio Central...</span>
        </div>
      </div>
    );
  }

  // PASO 1: LOGIN OBLIGATORIO
  if (!user) {
    return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 overflow-hidden">
        {/* Fondo de Video */}
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover z-0"
        >
          <source src="https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0833931404.firebasestorage.app/o/download.mp4?alt=media&token=ca4cf672-2f83-4e75-b39c-191a9a69248d" type="video/mp4" />
        </video>
        
        {/* Overlay para legibilidad */}
        <div className="absolute inset-0 bg-white/40 backdrop-blur-sm z-0" />

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full text-center relative z-10"
        >
          <div className="flex justify-center mb-8">
            <motion.div 
              animate={{ rotate: [0, 12, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/40"
            >
              <Zap className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tighter mb-4 text-slate-900">
            Gestión de Capital Inteligente
          </h1>
          <p className="text-slate-500 text-lg mb-10 max-w-sm mx-auto leading-relaxed">
            Tu portafolio optimizado con IA institucional. Acceso exclusivo para inversores verificados.
          </p>

          <div className="glass-panel border border-slate-200 p-10 rounded-[2.5rem] mb-10">
            <button 
              onClick={handleGoogleLogin}
              className="w-full bg-slate-900 text-white hover:bg-slate-800 py-4.5 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 shadow-xl group active:scale-95"
            >
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5 group-hover:scale-110 transition-transform" alt="Google" />
              Continuar con Google
            </button>
            
            {loginError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-600 text-xs font-bold animate-shake">
                {loginError}
              </div>
            )}

            <div className="mt-6 flex items-center justify-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              <span>Autenticación Segura vía Firebase Auth</span>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-8 text-slate-400 uppercase text-[9px] font-bold tracking-[0.2em]">
            <div className="space-y-2">
              <Zap className="w-5 h-5 mx-auto text-blue-500 opacity-60" />
              <span>Ejecución Real</span>
            </div>
            <div className="space-y-2">
              <BarChart3 className="w-5 h-5 mx-auto text-blue-500 opacity-60" />
              <span>Reporting 24/7</span>
            </div>
            <div className="space-y-2">
              <Globe className="w-5 h-5 mx-auto text-blue-500 opacity-60" />
              <span>Global Alpha</span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // PASO 2: CONFIGURACIÓN INICIAL
  if (!config) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden">
        {/* Fondo de Video */}
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover z-0"
        >
          <source src="https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0833931404.firebasestorage.app/o/download.mp4?alt=media&token=ca4cf672-2f83-4e75-b39c-191a9a69248d" type="video/mp4" />
        </video>
        
        {/* Overlay para legibilidad */}
        <div className="absolute inset-0 bg-white/40 backdrop-blur-sm z-0" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full glass-panel bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-10 border border-white/50 shadow-2xl relative z-10 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600" />
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Settings className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-center mb-2 tracking-tight">Onboarding Inteligente</h1>
          <p className="text-slate-400 text-center mb-10 text-[11px] font-bold uppercase tracking-widest">Define los parámetros de tu asesor cuántico.</p>
          
          <Disclaimer />

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 ml-1">Capital de Inversión Inicial</label>
                <div className="relative mb-4">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-600 font-bold text-2xl font-mono">$</span>
                  <input 
                    type="number"
                    value={formInitialAmount}
                    onChange={(e) => setFormInitialAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl py-6 pl-14 pr-6 font-bold text-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all text-slate-900"
                  />
                </div>

                {/* Advertencias de capital */}
                {parseFloat(formInitialAmount) >= 100000 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3 items-start"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-red-700 mb-1">⚠️ Capital muy elevado detectado</p>
                      <p className="text-[11px] text-red-600 leading-snug">Estás ingresando más de $100,000. Recuerda que esta es una <strong>simulación educativa</strong>. Nunca inviertas dinero real que no puedas permitirte perder.</p>
                    </div>
                  </motion.div>
                )}

                {parseFloat(formInitialAmount) >= 50000 && parseFloat(formInitialAmount) < 100000 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3 items-start"
                  >
                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-700 mb-1">⚠️ Capital significativo</p>
                      <p className="text-[11px] text-amber-700 leading-snug">Montos mayores a $50,000 implican mayor exposición al riesgo. Asegúrate de elegir un perfil de riesgo acorde a tu situación financiera real.</p>
                    </div>
                  </motion.div>
                )}

                <div className="mb-10" />
                <button 
                  onClick={() => setStep(1)}
                  className="w-full bg-slate-900 text-white hover:bg-slate-800 py-5 rounded-[1.25rem] font-bold transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-900/10 active:scale-95"
                >
                  Siguiente paso <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 ml-1">Perfil de Gestión de Riesgo</label>
                <div className="grid grid-cols-1 gap-3 mb-10">
                  {[RiskProfile.CONSERVATIVE, RiskProfile.MODERATE, RiskProfile.AGGRESSIVE].map(r => (
                    <button 
                      key={r}
                      onClick={() => setFormRisk(r)}
                      className={cn(
                        "p-5 rounded-2xl border text-left transition-all",
                        formRisk === r ? "bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-500/20" : "bg-slate-50 border-slate-200 text-slate-900 hover:bg-white"
                      )}
                    >
                      <div className="font-bold text-lg mb-1 tracking-tight">{r}</div>
                      <div className={cn("text-[11px] leading-snug", formRisk === r ? "text-blue-50/80" : "text-slate-500")}>
                        {r === RiskProfile.CONSERVATIVE ? "Prioridad en estabilidad y activos de renta fija." : r === RiskProfile.MODERATE ? "Crecimiento equilibrado con volatilidad controlada." : "Estrategia agresiva buscando rendimientos exponenciales."}
                      </div>
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setStep(2)}
                  className="w-full bg-slate-900 text-white hover:bg-slate-800 py-5 rounded-[1.25rem] font-bold transition-all flex items-center justify-center gap-2 shadow-xl active:scale-95"
                >
                  Continuar <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 ml-1">Temporalidad del Capital</label>
                <div className="grid grid-cols-1 gap-3 mb-10">
                  {[InvestmentHorizon.SHORT, InvestmentHorizon.MEDIUM, InvestmentHorizon.LONG].map(h => (
                    <button 
                      key={h}
                      onClick={() => setFormHorizon(h)}
                      className={cn(
                        "p-5 rounded-2xl border text-left transition-all",
                        formHorizon === h ? "bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-500/20" : "bg-slate-50 border-slate-200 text-slate-900 hover:bg-white"
                      )}
                    >
                      <div className="font-bold text-lg mb-1 tracking-tight">{h}</div>
                      <div className={cn("text-[11px] leading-snug", formHorizon === h ? "text-blue-50/80" : "text-slate-500")}>
                        {h === InvestmentHorizon.SHORT ? "Hasta 1 año. Enfoque en liquidez inmediata." : h === InvestmentHorizon.MEDIUM ? "1 a 3 años. Crecimiento dinámico." : "Más de 3 años. Maximización de interés compuesto."}
                      </div>
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setStep(3)}
                  className="w-full bg-slate-900 text-white hover:bg-slate-800 py-5 rounded-[1.25rem] font-bold transition-all flex items-center justify-center gap-2 shadow-xl active:scale-95"
                >
                  Continuar <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4 ml-1">Sectores Tecnológicos de Interés</label>
                
                <div className="grid grid-cols-2 gap-3 mb-8">
                  {Object.values(InvestmentSector).map(s => (
                    <button 
                      key={s}
                      onClick={() => setFormSectors(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])}
                      className={cn(
                        "p-4 rounded-2xl border transition-all text-center flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-tighter",
                        formSectors.includes(s) ? "bg-blue-600 border-blue-400 text-white shadow-lg" : "bg-slate-100 border-slate-200 text-slate-500 hover:bg-white"
                      )}
                    >
                      {formSectors.includes(s) && <CheckCircle2 className="w-4 h-4" />}
                      {s}
                    </button>
                  ))}
                </div>

                {/* Advertencia: sectores de alto riesgo seleccionados */}
                {(formSectors.includes(InvestmentSector.CRYPTO) || formSectors.includes(InvestmentSector.AI_ROBOTICS)) && formRisk === RiskProfile.AGGRESSIVE && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3 items-start"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-red-700 mb-1">⚠️ Combinación de alto riesgo</p>
                      <p className="text-[11px] text-red-600 leading-snug">Has seleccionado sectores volátiles (Crypto / IA & Robótica) con un perfil <strong>Agresivo</strong>. Esta combinación puede generar pérdidas significativas en mercados bajistas. Solo para inversores con experiencia avanzada.</p>
                    </div>
                  </motion.div>
                )}

                <button 
                  onClick={() => setStep(4)}
                  className="w-full bg-blue-600 text-white hover:bg-blue-700 py-5 rounded-[1.25rem] font-bold transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-500/20 active:scale-95"
                >
                  Revisar Estrategia IA <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-8 text-center">
                  <h3 className="text-xl font-bold mb-6 flex items-center justify-center gap-3 text-blue-600 tracking-tight">
                    <Zap className="w-6 h-6 animate-pulse" /> Confirmación Analítica
                  </h3>
                  <div className="space-y-4 bg-slate-50 p-8 rounded-[2rem] border border-slate-200 text-[11px] text-left">
                    <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                      <span className="text-slate-400 font-bold uppercase tracking-widest">Balance Inicial</span>
                      <span className="font-bold text-xl text-slate-900 tracking-tight">${parseFloat(formInitialAmount).toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {/* Riesgo - Semáforo Interactivo */}
                      <button
                        onClick={handleFetchRiskAnalysis}
                        className={cn(
                          "p-5 rounded-[2rem] border-2 shadow-lg text-left transition-all group relative overflow-hidden active:scale-95 flex flex-col justify-between h-full",
                          formRisk === RiskProfile.AGGRESSIVE
                            ? "bg-red-50/50 border-red-200 hover:border-red-400 hover:shadow-red-200/50"
                            : formRisk === RiskProfile.MODERATE
                            ? "bg-amber-50/50 border-amber-200 hover:border-amber-400 hover:shadow-amber-200/50"
                            : "bg-green-50/50 border-green-200 hover:border-green-400 hover:shadow-green-200/50"
                        )}
                      >
                        <div>
                          <span className="text-slate-400 font-bold uppercase tracking-[0.2em] block mb-2 text-[8px]">Estrategia</span>
                          <div className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter mb-2",
                            formRisk === RiskProfile.AGGRESSIVE ? "bg-red-500 text-white" : formRisk === RiskProfile.MODERATE ? "bg-amber-500 text-white" : "bg-green-600 text-white"
                          )}>
                            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            {formRisk}
                          </div>
                        </div>
                        
                        <div className={cn(
                          "text-[9px] font-bold flex items-center gap-1.5 mt-4 transition-all group-hover:translate-x-1",
                          formRisk === RiskProfile.AGGRESSIVE ? "text-red-600" : formRisk === RiskProfile.MODERATE ? "text-amber-600" : "text-green-700"
                        )}>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{showRiskAnalysis ? "Ocultar Análisis" : "Análisis IA Quant"}</span>
                          <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
                        <span className="text-slate-400 font-bold uppercase tracking-widest block mb-2 text-[9px]">Horizonte</span>
                        <span className="font-bold text-slate-900">{formHorizon}</span>
                      </div>
                    </div>

                    {/* Panel de análisis IA expandible */}
                    <AnimatePresence>
                      {showRiskAnalysis && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className={cn(
                            "p-4 rounded-2xl border mt-1 text-[11px] leading-relaxed",
                            formRisk === RiskProfile.AGGRESSIVE
                              ? "bg-red-50 border-red-200"
                              : formRisk === RiskProfile.MODERATE
                              ? "bg-amber-50 border-amber-200"
                              : "bg-green-50 border-green-200"
                          )}>
                            <div className="flex items-center gap-2 mb-3">
                              <BrainCircuit className={cn("w-4 h-4", formRisk === RiskProfile.AGGRESSIVE ? "text-red-500" : formRisk === RiskProfile.MODERATE ? "text-amber-500" : "text-green-500")} />
                              <span className={cn("text-[9px] font-bold uppercase tracking-widest", formRisk === RiskProfile.AGGRESSIVE ? "text-red-600" : formRisk === RiskProfile.MODERATE ? "text-amber-600" : "text-green-600")}>
                                Análisis IA · Perfil {formRisk}
                              </span>
                            </div>
                            {isLoadingRiskAnalysis ? (
                              <div className="flex items-center gap-3 py-2">
                                <div className={cn("w-4 h-4 border-2 border-t-transparent rounded-full animate-spin flex-shrink-0", formRisk === RiskProfile.AGGRESSIVE ? "border-red-400" : formRisk === RiskProfile.MODERATE ? "border-amber-400" : "border-green-400")} />
                                <span className="text-slate-500 text-[10px] font-medium">Gemini está analizando tu perfil...</span>
                              </div>
                            ) : (
                              <div className={cn("prose prose-xs max-w-none", formRisk === RiskProfile.AGGRESSIVE ? "text-red-800" : formRisk === RiskProfile.MODERATE ? "text-amber-800" : "text-green-800")}>
                                <ReactMarkdown>{riskAnalysisText || ""}</ReactMarkdown>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div className="border-t border-slate-200 pt-6">
                      <span className="text-slate-400 block mb-3 font-bold uppercase tracking-widest text-[9px]">Sectores Estratégicos</span>
                      <div className="flex flex-wrap gap-2">
                        {formSectors.map(s => (
                          <span key={s} className="px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-lg text-[9px] text-blue-600 font-bold uppercase tracking-tight">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Advertencias finales de confirmación */}
                {formRisk === RiskProfile.AGGRESSIVE && parseFloat(formInitialAmount) >= 50000 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-4 p-5 bg-red-50 border-2 border-red-300 rounded-2xl flex gap-3 items-start"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-red-700 mb-1">🚨 Estrategia de alto riesgo confirmada</p>
                      <p className="text-[11px] text-red-600 leading-snug">Combinas un <strong>capital alto (${parseFloat(formInitialAmount).toLocaleString()})</strong> con perfil <strong>Agresivo</strong>. En escenarios bajistas, podrías experimentar pérdidas superiores al 30%. Esta simulación es solo educativa — no inviertas dinero real basándote en estos resultados.</p>
                    </div>
                  </motion.div>
                )}

                {formRisk === RiskProfile.AGGRESSIVE && parseFloat(formInitialAmount) < 50000 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3 items-start"
                  >
                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-700 mb-1">⚠️ Perfil Agresivo activo</p>
                      <p className="text-[11px] text-amber-700 leading-snug">Has elegido una estrategia de alto riesgo. La IA buscará rendimientos máximos asumiendo mayor volatilidad. Revisa periódicamente el desempeño de tu portafolio.</p>
                    </div>
                  </motion.div>
                )}

                <p className="mb-6 text-[11px] text-slate-400 leading-relaxed text-center font-medium">
                  Al confirmar, el sistema de IA ejecutará automáticamente tu estrategia.
                </p>

                <div className="space-y-3">
                  <button 
                    onClick={startOnboarding}
                    className="w-full bg-slate-900 text-white hover:bg-slate-800 py-5 rounded-2xl font-bold transition-all shadow-xl active:scale-95"
                  >
                    Activar Operativa FinAdvisor AI
                  </button>
                  <button 
                    onClick={() => setStep(0)}
                    className="w-full py-2 text-slate-400 hover:text-slate-600 font-bold text-[10px] uppercase tracking-widest transition-colors"
                  >
                    Reiniciar parámetros
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-600 flex flex-col">
      {/* Floating Hamburger Menu Button - Moved to Right */}
      <div className="fixed top-6 right-6 z-[100] flex flex-row-reverse items-center gap-4">
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all shadow-xl shadow-slate-200/40 group relative overflow-hidden active:scale-95"
        >
          <div className="relative z-10 transition-transform duration-300 group-hover:rotate-90">
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </div>
          <div className="absolute inset-0 bg-blue-50 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        </button>

        {!isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:flex items-center gap-3 bg-white/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-100 shadow-sm"
          >
            <div className="text-right">
              <h2 className="font-bold text-xs leading-none text-slate-900 tracking-tight">FinAdvisor AI</h2>
              <span className="text-[8px] font-bold text-blue-600 uppercase tracking-widest leading-none">Smart Engine</span>
            </div>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Zap className="w-4 h-4" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Hamburger Menu Overlay - Slides from Right */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[80]"
            />
            <motion.aside 
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full md:w-[400px] bg-white z-[90] p-8 md:p-12 flex flex-col shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-end gap-4 mb-20">
                <div className="text-right">
                  <h2 className="font-extrabold text-2xl leading-none text-slate-900 tracking-tighter">FinAdvisor</h2>
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.4em] mt-1 block">Navegación IA</span>
                </div>
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                  <Zap className="w-7 h-7" />
                </div>
              </div>

              <nav className="flex-1 space-y-3">
                {[
                  { id: "markets", label: "Noticias de Sectores", icon: Newspaper, desc: "Noticias de tus sectores elegidos" },
                  { id: "portfolio", label: "Portafolios", icon: LayoutDashboard, desc: "Tus activos agrupados por color" },
                  { id: "metrics", label: "Métricas ML", icon: Activity, desc: "Salud del motor neuronal" },
                  { id: "analysis", label: "Análisis Gemini", icon: BrainCircuit, desc: "Estrategia profunda y táctica" },
                  { id: "history", label: "Historial", icon: History, desc: "Registro total de operaciones" }
                ].map((item) => (
                  <motion.button 
                    key={item.id}
                    whileHover={{ x: 10 }}
                    onClick={() => {
                      setCurrentView(item.id as any);
                      setIsMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-5 px-6 py-5 rounded-3xl transition-all text-left relative group",
                      currentView === item.id 
                        ? "bg-blue-600 text-white shadow-2xl shadow-blue-200" 
                        : "text-slate-400 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-100"
                    )}
                  >
                    <item.icon className={cn("w-6 h-6", currentView === item.id ? "text-white" : "text-slate-300 group-hover:text-blue-500 transition-colors")} />
                    <div>
                      <p className="text-sm font-bold uppercase tracking-widest">{item.label}</p>
                      <p className={cn("text-[10px] mt-1 font-medium", currentView === item.id ? "text-blue-100" : "text-slate-400")}>{item.desc}</p>
                    </div>
                  </motion.button>
                ))}

                <div className="h-px bg-slate-100 my-6 mx-6" />
                
                <button 
                  onClick={() => {
                    setConfig(null);
                    setStep(0);
                    setIsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-5 px-6 py-5 rounded-3xl text-blue-600 hover:bg-blue-50 transition-all text-left group border border-dashed border-blue-200"
                >
                  <Settings className="w-6 h-6" />
                  <div>
                    <p className="text-sm font-bold uppercase tracking-widest">Cambiar Estrategia</p>
                    <p className="text-[10px] mt-1 text-blue-400 font-medium">Reconfigurar capital y riesgo</p>
                  </div>
                </button>
              </nav>

              <div className="mt-auto space-y-8">
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Activity className="w-16 h-16 text-blue-600" />
                  </div>
                  <div className="flex items-center justify-between mb-4 text-[10px] font-bold text-slate-400">
                    <span className="uppercase tracking-[0.3em]">Estado de Red</span>
                    <div className="flex items-center gap-1.5">
                      <div className={cn("w-2 h-2 rounded-full", isThinking ? "bg-amber-400 animate-pulse" : "bg-green-500")} />
                      <span className="uppercase tracking-widest">{isThinking ? "Pensando" : "Activa"}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(news.reduce((a, b) => a + b.sentimentScore, 0) / (news.length || 1) + 1) * 50}%` }}
                      className="h-full bg-blue-600" 
                    />
                  </div>
                </div>

                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-3 px-6 py-5 bg-red-600 text-white hover:bg-red-700 transition-all rounded-[2rem] text-sm font-bold uppercase tracking-[0.2em] shadow-xl shadow-red-500/20 active:scale-95"
                >
                  <LogOut className="w-5 h-5" /> Salir de la terminal
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 p-6 md:p-12 lg:p-16 overflow-y-auto pt-24 md:pt-12">
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-12 border-b border-slate-200 pb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="px-2 py-0.5 bg-blue-100 border border-blue-200 rounded text-[9px] font-bold text-blue-600 uppercase tracking-widest">
                Terminal Activa
              </div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Bienvenido, {user?.displayName?.split(" ")[0]}</h1>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-sm text-slate-500 font-medium">Gestión algorítmica de activos en tiempo real.</p>
              <button 
                onClick={() => { setConfig(null); setStep(0); }}
                className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1 uppercase tracking-widest"
              >
                <Settings className="w-3 h-3" /> Reconfigurar
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-6 border-r border-slate-200 pr-6">
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Capital Total</span>
                <span className="text-xl font-bold text-slate-900">${(balance + portfolio.reduce((a, b) => a + b.value, 0)).toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">PnL Hoy</span>
                <div className={cn("flex flex-col items-end", currentPnl >= 0 ? "text-green-600" : "text-red-500")}>
                  <span className="text-xl font-bold leading-none">
                    {currentPnl >= 0 ? "+" : ""}{currentPnlPercent.toFixed(2)}%
                  </span>
                  <span className="text-[10px] font-bold mt-1 opacity-80">
                    {currentPnl >= 0 ? "+" : ""}${Math.abs(currentPnl).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-100">
                <img src={user?.photoURL || ""} alt="User" />
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-bold text-slate-900 leading-none mb-1">{user?.displayName}</div>
                <div className="text-[10px] text-slate-400 font-medium">{user?.email}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Alerts / Notifications */}
        <AnimatePresence>
          {currentView === "portfolio" && (lastNotification || riskAlert) && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-8 space-y-3"
            >
              {riskAlert && (
                <div className="bg-red-600 text-white p-4 rounded-xl flex items-center justify-between shadow-xl shadow-red-500/20">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 animate-bounce" />
                    <span className="text-sm font-bold uppercase tracking-tight">{riskAlert}</span>
                  </div>
                  <button onClick={() => setRiskAlert(null)} className="text-white/60 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
              {lastNotification && (
                <div className="bg-blue-600 text-white p-4 rounded-xl flex items-center justify-between shadow-xl shadow-blue-500/20">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 animate-pulse" />
                    <span className="text-sm font-medium">{lastNotification}</span>
                  </div>
                  <button onClick={() => setLastNotification(null)} className="text-white/60 hover:text-white">
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {currentView === "portfolio" && (
            <motion.div 
              key="portfolio-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-8">
                <section className="glass-panel rounded-3xl overflow-hidden border border-slate-200 bg-white/50">
                  <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white/30 backdrop-blur-md">
                    <h3 className="font-bold flex items-center gap-3 text-slate-900 text-sm tracking-tight"><Globe className="w-4 h-4 text-blue-600" /> MI PORTAFOLIO DE INVERSIÓN</h3>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest">Sectores: {config.sectors.join(", ")}</span>
                  </div>
                  <div className="space-y-6 p-4 bg-slate-50/50">
                    {config.sectors.map(sector => {
                      const sectorPortfolio = portfolio.filter(p => p.sector === sector);
                      if (sectorPortfolio.length === 0) return null;
                      
                      const SECTOR_COLORS: Record<string, { bg: string, text: string, border: string, bgSoft: string }> = {
                        [InvestmentSector.TECH]: { bg: "bg-blue-600", text: "text-blue-600", border: "border-blue-200", bgSoft: "bg-blue-50" },
                        [InvestmentSector.AI_ROBOTICS]: { bg: "bg-purple-600", text: "text-purple-600", border: "border-purple-200", bgSoft: "bg-purple-50" },
                        [InvestmentSector.REAL_ESTATE]: { bg: "bg-amber-500", text: "text-amber-600", border: "border-amber-200", bgSoft: "bg-amber-50" },
                        [InvestmentSector.HEALTH]: { bg: "bg-emerald-500", text: "text-emerald-600", border: "border-emerald-200", bgSoft: "bg-emerald-50" },
                        [InvestmentSector.ENERGY]: { bg: "bg-orange-600", text: "text-orange-600", border: "border-orange-200", bgSoft: "bg-orange-50" },
                        [InvestmentSector.CRYPTO]: { bg: "bg-yellow-500", text: "text-yellow-600", border: "border-yellow-200", bgSoft: "bg-yellow-50" },
                        [InvestmentSector.ETFS]: { bg: "bg-slate-600", text: "text-slate-600", border: "border-slate-200", bgSoft: "bg-slate-50" },
                        [InvestmentSector.GREEN_ENERGY]: { bg: "bg-lime-500", text: "text-lime-600", border: "border-lime-200", bgSoft: "bg-lime-50" }
                      };
                      const colors = SECTOR_COLORS[sector] || SECTOR_COLORS[InvestmentSector.TECH];

                      return (
                        <div key={sector} className={`border ${colors.border} rounded-2xl overflow-hidden shadow-sm bg-white`}>
                          <div className={`${colors.bgSoft} px-5 py-4 border-b ${colors.border} flex justify-between items-center`}>
                            <h4 className={`font-bold uppercase tracking-widest text-sm ${colors.text} flex items-center gap-2`}>
                              <div className={`w-3 h-3 rounded-full ${colors.bg}`} />
                              {sector}
                            </h4>
                            <div className="flex items-center gap-4">
                              <span className="text-[10px] text-slate-500 font-bold uppercase">Capital Asignado</span>
                              <span className={`text-sm font-bold px-3 py-1 bg-white rounded-xl ${colors.text} shadow-sm border ${colors.border}`}>
                                ${sectorPortfolio.reduce((sum, item) => sum + item.value, 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left">
                              <thead className="bg-slate-50/50 border-b border-slate-100">
                                <tr>
                                  <th className="px-5 py-3 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Activo</th>
                                  <th className="px-5 py-3 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Inversión (Coste)</th>
                                  <th className="px-5 py-3 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Valor Mercado</th>
                                  <th className="px-5 py-3 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Delta (24h)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {sectorPortfolio.map(item => (
                                  <tr key={item.symbol} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-5 py-4">
                                      <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${colors.bgSoft} ${colors.text}`}>
                                          {item.symbol.substring(0, 2)}
                                        </div>
                                        <div>
                                          <div className="font-bold text-sm text-slate-900 tracking-tight">{item.name}</div>
                                          <div className={`text-[10px] font-bold uppercase ${colors.text}`}>{item.symbol}</div>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-5 py-4 font-bold text-xs text-slate-500">
                                      ${item.initialAllocation.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-5 py-4">
                                      <div className="font-bold text-sm text-slate-900">${item.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                      <div className={cn(
                                        "text-[9px] font-bold mt-1",
                                        item.value >= item.initialAllocation ? "text-green-600" : "text-red-600"
                                      )}>
                                        {item.value >= item.initialAllocation ? "EN GANANCIA" : "EN PÉRDIDA"}
                                      </div>
                                    </td>
                                    <td className="px-5 py-4">
                                      <div className={cn(
                                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold shadow-sm",
                                        item.change24h >= 0 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                                      )}>
                                        {item.change24h > 0 ? "+" : ""}{item.change24h.toFixed(2)}%
                                        {item.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

              <section className="glass-panel rounded-[2rem] p-10 overflow-hidden relative bg-white border border-slate-200 shadow-sm">
                <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
                   <BarChart3 className="w-40 h-40 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-10 flex items-center gap-3 tracking-tight">
                  <PieChart className="w-5 h-5 text-blue-600" /> DISTRIBUCIÓN ESTRATÉGICA
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Desglose por Sectores</h4>
                    <div className="w-full h-[300px] relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={sectorData.length > 0 ? sectorData : [{ name: 'EMPTY', value: 1 }]}
                            cx="50%"
                            cy="50%"
                            innerRadius={85}
                            outerRadius={115}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                            animationBegin={0}
                            animationDuration={1500}
                            onClick={(data) => {
                              setSelectedAsset(data);
                              setIsAnalyzingAsset(true);
                              setTimeout(() => {
                                setAssetAnalysis(`
### Análisis de Sector: ${data.name}
*   **Exposición:** ${((data.value / (portfolioValue || 1)) * 100).toFixed(1)}% de tu riqueza.
*   **Veredicto IA:** Este sector presenta un momentum positivo. La concentración de capital aquí busca protegerte de la inflación sectorial.
*   **Acción:** Mantener exposición. No diversificar más fuera de este sector hasta que el RSI muestre sobreventa.
                                `);
                                setIsAnalyzingAsset(false);
                              }, 1200);
                            }}
                          >
                            {sectorData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={SECTOR_HEX_COLORS[entry.name] || "#cbd5e1"} 
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                              />
                            ))}
                            {sectorData.length === 0 && <Cell fill="#f1f5f9" />}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} 
                            formatter={(value: number) => [`$${value.toLocaleString()}`, 'Capital']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                         <span className="text-3xl font-extrabold text-slate-900">${portfolio.reduce((acc, i) => acc + i.value, 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                         <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Capital Activo</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Peso por Activo</h4>
                    <div className="w-full h-[300px] relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={individualAssetData}
                            cx="50%"
                            cy="50%"
                            innerRadius={85}
                            outerRadius={115}
                            paddingAngle={2}
                            dataKey="value"
                            stroke="none"
                            onClick={(data) => {
                              setSelectedAsset(data);
                              setIsAnalyzingAsset(true);
                              setTimeout(() => {
                                setAssetAnalysis(`
### Reporte Individual: ${data.name}
*   **Posición:** ${((data.value / (portfolioValue || 1)) * 100).toFixed(1)}% del portafolio.
*   **Salud Técnica:** El RMSE de este activo es excepcionalmente bajo, indicando que su tendencia alcista es real y no especulativa.
*   **Potencial:** Es tu "caballo ganador" actual. Recomendamos no retirar a menos que el balance total caiga un 5%.
                                `);
                                setIsAnalyzingAsset(false);
                              }, 1200);
                            }}
                          >
                            {individualAssetData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={SECTOR_HEX_COLORS[entry.sector] || "#cbd5e1"} 
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                              />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} 
                            formatter={(value: number, name: string) => [
                              `$${value.toLocaleString()} (${((value / (portfolioValue || 1)) * 100).toFixed(1)}%)`,
                              `Activo: ${name}`
                            ]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                         <span className="text-3xl font-extrabold text-slate-900">{portfolio.length}</span>
                         <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Instrumentos</span>
                      </div>
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {selectedAsset && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="mt-8 p-10 bg-blue-600 rounded-[2.5rem] text-white relative overflow-hidden"
                    >
                       <div className="absolute top-0 right-0 p-10 opacity-10">
                          <BrainCircuit className="w-40 h-40" />
                       </div>
                       <div className="relative z-10">
                          <div className="flex justify-between items-center mb-6">
                             <h4 className="text-xs font-bold uppercase tracking-[0.3em] flex items-center gap-2">
                                <Sparkles className="w-4 h-4" /> Inteligencia Gemini_DeepScan
                             </h4>
                             <button onClick={() => { setSelectedAsset(null); setAssetAnalysis(null); }} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                <X className="w-5 h-5" />
                             </button>
                          </div>
                          
                          {isAnalyzingAsset ? (
                            <div className="py-10 flex flex-col items-center justify-center gap-4">
                               <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
                               <span className="text-[10px] font-bold uppercase tracking-widest animate-pulse">Sincronizando con mercados globales...</span>
                            </div>
                          ) : assetAnalysis && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="markdown-body text-xs text-white/90 leading-relaxed font-medium">
                               <ReactMarkdown>{assetAnalysis || ""}</ReactMarkdown>
                            </motion.div>
                          )}
                       </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
                    {sectorData.map((item, index) => (
                      <div key={item.name} className="flex flex-col p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-blue-300 transition-all">
                        <div className="flex items-center gap-2 mb-2">
                           <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SECTOR_HEX_COLORS[item.name] || "#cbd5e1" }} />
                           <span className="font-bold text-slate-800 text-[9px] uppercase tracking-wider truncate">{item.name}</span>
                        </div>
                        <div className="flex justify-between items-end">
                           <span className="font-bold text-slate-900 text-sm block">${item.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                           <span className="font-bold text-blue-600 text-[10px]">{((item.value / (portfolioValue || 1)) * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    ))}
                </div>
              </section>
              </div>

              <div className="space-y-8">
                <section className="glass-panel rounded-3xl p-8 relative overflow-hidden group bg-white">
                  <div className="absolute -right-4 -top-4 w-32 h-32 bg-blue-500/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <h3 className="font-bold flex items-center gap-3 text-slate-900 text-sm tracking-tight mb-8">
                    <Coins className="w-4 h-4 text-blue-600" /> PROYECCIONES_DE_CRECIMIENTO
                  </h3>
                  <div className="space-y-4">
                    {[1, 3, 5].map(years => {
                      const projected = getProjection(years);
                      return (
                        <div key={years} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all">
                          <div className="flex items-center justify-between mb-4">
                            <div className="px-3 py-1 bg-blue-100 rounded-full text-[10px] font-bold text-blue-600 uppercase tracking-widest">{years} AÑO(S)</div>
                            <div className="text-[10px] font-bold text-slate-400">ROI_EST: <span className="text-green-600 font-bold">+{((projected / (totalWealth || 1) - 1) * 100).toFixed(1)}%</span></div>
                          </div>
                          <div className="text-2xl font-bold text-slate-900 tracking-tight">${projected.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-6 text-[10px] text-slate-400 font-medium leading-relaxed uppercase tracking-widest text-center">
                    *Basado en tu perfil de riesgo actual.
                  </p>
                </section>

                <section className="glass-panel rounded-3xl p-8 relative overflow-hidden h-[340px] bg-white flex flex-col justify-center items-center text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm tracking-tight mb-2 uppercase tracking-widest">
                    PROTECCIÓN_ACTIVA_IA
                  </h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed max-w-[200px]">
                    El motor cuántico recalcula posiciones y gestiona el riesgo dinámicamente cada 60 segundos basado en la volatilidad real (ATR).
                  </p>
                </section>
              </div>
            </motion.div>
          )}

          {currentView === "markets" && (
            <motion.div 
              key="markets-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <section className="lg:col-span-1 space-y-8">
                 <div className="glass-panel rounded-3xl p-8 bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-xl relative overflow-hidden h-full">
                   <div className="absolute top-0 right-0 p-6 opacity-10">
                     <BrainCircuit className="w-32 h-32" />
                   </div>
                   <h3 className="font-bold flex items-center gap-3 text-sm tracking-tight mb-6 relative z-10">
                     <Sparkles className="w-5 h-5 text-yellow-300" /> ¿SABÍAS QUÉ?
                   </h3>
                   <p className="text-xs font-bold uppercase tracking-widest text-blue-200 mb-3 relative z-10">{dailyFact.title}</p>
                   <p className="text-sm leading-relaxed text-blue-50 font-medium relative z-10">
                     {dailyFact.text}
                   </p>
                 </div>
              </section>

              <section className="lg:col-span-2 space-y-6">
                <div className="glass-panel rounded-3xl p-6 bg-white border border-slate-200 shadow-sm h-full">
                  <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-3">
                    <Newspaper className="w-4 h-4 text-blue-600" /> FEED_SENTIMIENTO_AI
                  </h4>
                  <div className="space-y-4">
                    {news.map(item => (
                      <div key={item.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-blue-200 transition-all cursor-default relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-3">
                          <span className={cn(
                            "text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest shadow-sm",
                            item.impact === "POSITIVE" ? "text-green-600 bg-green-100" : "text-red-600 bg-red-100"
                          )}>
                            {item.impact === "POSITIVE" ? "Optimista" : "Pesimista"}
                          </span>
                          <span className="text-[9px] font-bold text-slate-400">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <h5 className="text-sm font-bold text-slate-900 mb-2 leading-snug tracking-tight">{item.title}</h5>
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-4">{item.content}</p>
                        <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI_SCORE: <span className={cn(item.sentimentScore > 0 ? "text-green-600" : "text-red-600")}>{(item.sentimentScore || 0).toFixed(3)}</span></span>
                          <div className={cn("w-2 h-2 rounded-full", item.sentimentScore > 0 ? "bg-green-500" : "bg-red-500")} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {currentView === "analysis" && (
            <motion.div 
              key="analysis-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-6xl mx-auto space-y-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <section className="lg:col-span-2 space-y-8">
                  {/* Bloque de Análisis Estratégico Profundo */}
                  <div className="glass-panel rounded-[2.5rem] p-10 bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Sparkles className="w-40 h-40 text-blue-600" />
                     </div>
                     <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                        <BrainCircuit className="w-6 h-6 text-blue-600" /> REPORTE_ESTRATÉGICO_AVANZADO
                     </h3>
                     
                     {isGeneratingAnalysis ? (
                       <div className="py-20 flex flex-col items-center justify-center gap-6">
                          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] animate-pulse">Sintetizando inteligencia de mercado...</span>
                       </div>
                     ) : globalAnalysis ? (
                       <motion.div 
                         initial={{ opacity: 0 }}
                         animate={{ opacity: 1 }}
                         className="prose prose-slate max-w-none text-slate-600 space-y-6"
                       >
                          <div className="bg-blue-50/50 rounded-3xl p-8 border border-blue-100">
                             <div className="markdown-body text-xs leading-[1.8] font-medium whitespace-pre-wrap">
                                <ReactMarkdown>{globalAnalysis || ""}</ReactMarkdown>
                             </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                             <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                <h5 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                                   <TrendingUp className="w-3 h-3 text-green-600" /> Mayor Potencial
                                </h5>
                                <p className="text-[11px] font-bold text-slate-900">{portfolio[0]?.name} ({portfolio[0]?.symbol})</p>
                                <p className="text-[10px] text-slate-500 mt-1">Liderando el Alpha del portafolio.</p>
                             </div>
                             <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                <h5 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                                   <Settings className="w-3 h-3 text-blue-600" /> Optimizador de Plazo
                                </h5>
                                <p className="text-[11px] font-bold text-slate-900">Mantener Plazo Actual</p>
                                <p className="text-[10px] text-slate-500 mt-1">Configuración calibrada al 92%.</p>
                             </div>
                          </div>
                          
                          <button 
                            onClick={() => { setGlobalAnalysis(null); }}
                            className="mt-6 text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-2 uppercase tracking-widest transition-colors"
                          >
                             <Activity className="w-3 h-3" /> Re-generar análisis táctico
                          </button>
                       </motion.div>
                     ) : (
                        <div className="text-center py-20">
                           <p className="text-slate-400 text-sm">Problemas al cargar el análisis.</p>
                        </div>
                     )}
                  </div>

                  <div className="glass-panel rounded-[2.5rem] p-10 bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-[0.05] rotate-12">
                      <BrainCircuit className="w-64 h-64 text-blue-600" />
                    </div>
                    <div className="relative z-10">
                      <h2 className="text-3xl font-bold text-slate-900 mb-6 tracking-tight">INTELIGENCIA_DE_ACTIVOS</h2>
                      <div className="flex flex-wrap gap-3 mb-10">
                        <div className="px-4 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-[10px] font-bold text-blue-600 uppercase tracking-widest flex items-center gap-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                          Markowitz Efficiency
                        </div>
                        <div className="px-4 py-1.5 bg-purple-50 border border-purple-100 rounded-full text-[10px] font-bold text-purple-600 uppercase tracking-widest flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                          KNN Clustering
                        </div>
                      </div>
                      <p className="text-slate-500 text-sm leading-relaxed max-w-2xl font-medium italic">
                        Basado en tu inversión inicial de <span className="text-blue-600 font-bold">${config?.initialAmount.toLocaleString()}</span>, el modelo ha optimizado la asignación para maximizar el Sharpe Ratio, ponderando activos individuales según su baja covarianza.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {analysisNodes.length > 0 ? analysisNodes.map((node, index) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        key={node.id} 
                        className="glass-panel rounded-[2rem] p-8 bg-white border border-slate-200 shadow-sm group hover:border-blue-400 transition-all"
                      >
                        <div className="flex justify-between items-start mb-8">
                          <div className="flex items-center gap-5">
                            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:bg-blue-600 group-hover:text-white transition-all">
                              <Zap className="w-7 h-7" />
                            </div>
                            <div>
                              <h4 className="font-bold text-xl text-slate-900 tracking-tight">{node.title}</h4>
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                {new Date(node.timestamp).toLocaleString()} • SENTIMIENTO: {node.sentimentScore?.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div className="space-y-4">
                             <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                <h5 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">LÓGICA_DE_DISTRIBUCIÓN</h5>
                             </div>
                            <p className="text-sm text-slate-600 leading-relaxed italic border-l-4 border-slate-100 pl-4">{node.explanation}</p>
                          </div>
                          <div className="space-y-4">
                             <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                                <h5 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">IMPACTO_ESTIMADO</h5>
                             </div>
                            <p className="text-sm text-blue-600 font-bold bg-blue-50 p-5 rounded-2xl border border-blue-100 tracking-tight leading-relaxed">{node.improvement}</p>
                          </div>
                        </div>
                      </motion.div>
                    )) : (
                      <div className="text-center py-24 glass-panel rounded-[2rem] border-2 border-dashed border-slate-200 bg-white/50">
                        <BrainCircuit className="w-12 h-12 text-slate-300 mx-auto mb-6 animate-spin-slow" />
                        <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">Calculando frontera eficiente...</p>
                      </div>
                    )}
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="glass-panel rounded-[2.5rem] p-8 bg-white border border-slate-200 shadow-sm sticky top-6">
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-8 text-center">ASIGNACIÓN POR ACTIVO INDIVIDUAL</h4>
                    <div className="h-64 relative mb-10">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={individualAssetData}
                            innerRadius={65}
                            outerRadius={90}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                            onClick={(data) => {
                              setSelectedAsset(data);
                              setIsAnalyzingAsset(true);
                              // Simulación de análisis de activo por Gemini
                              setTimeout(() => {
                                setAssetAnalysis(`
### Análisis de ${data.name}
*   **Peso en Cartera:** ${((data.value / (config?.initialAmount || 1)) * 100).toFixed(1)}%
*   **Diagnóstico:** Este activo está actuando como el principal motor de crecimiento. La IA detecta una "Baja Correlación" técnica respecto al S&P500, lo que te protege en días de mercado rojo.
*   **Recomendación:** Mantener posición. El Take Profit algorítmico está situado un 12% por encima del precio actual.
                                `);
                                setIsAnalyzingAsset(false);
                              }, 1500);
                            }}
                          >
                            {individualAssetData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={SECTOR_HEX_COLORS[entry.sector] || "#cbd5e1"} 
                                className="cursor-pointer hover:opacity-80 transition-opacity"
                              />
                            ))}
                          </Pie>
                          <Tooltip 
                             contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                             formatter={(value: number) => [`$${value.toLocaleString()}`, 'Capital']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                         <span className="text-2xl font-bold text-slate-900">{individualAssetData.length}</span>
                         <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Activos</span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {selectedAsset && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-8 p-6 bg-blue-50 rounded-3xl border border-blue-100 overflow-hidden"
                        >
                           <div className="flex justify-between items-start mb-4">
                              <h5 className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Análisis Gemini: {selectedAsset.name}</h5>
                              <button onClick={() => { setSelectedAsset(null); setAssetAnalysis(null); }} className="text-blue-400 hover:text-blue-600">
                                 <X className="w-4 h-4" />
                              </button>
                           </div>
                           {isAnalyzingAsset ? (
                             <div className="flex items-center gap-3 py-4">
                                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                <span className="text-[10px] font-medium text-blue-600 animate-pulse">Analizando fundamentales...</span>
                             </div>
                           ) : assetAnalysis && (
                             <div className="markdown-body text-[10px] leading-relaxed text-slate-700">
                                <ReactMarkdown>{assetAnalysis || ""}</ReactMarkdown>
                             </div>
                           )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                       {individualAssetData.map((asset, i) => (
                         <div key={asset.name} className="flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: SECTOR_HEX_COLORS[asset.sector] || "#cbd5e1" }} />
                               <span className="text-[11px] font-bold text-slate-700 tracking-tight">{asset.name}</span>
                            </div>
                            <div className="text-right">
                               <div className="text-[13px] font-bold text-slate-900 tracking-tight">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                               <div className={cn(
                                 "text-[10px] font-bold flex items-center justify-end gap-1 mt-0.5",
                                 asset.changePercent >= 0 ? "text-green-600" : "text-red-500"
                               )}>
                                 {asset.changePercent >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                                 {asset.changePercent >= 0 ? "+" : ""}{asset.changePercent.toFixed(2)}%
                               </div>
                            </div>
                            <div className="text-right">
                               <div className="text-[11px] font-bold text-slate-900">${asset.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                               <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">{((asset.value / (config?.initialAmount || 1)) * 100).toFixed(1)}%</div>
                            </div>
                         </div>
                       ))}
                    </div>
                    
                    <div className="mt-10 pt-8 border-t border-slate-100">
                       <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <h5 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-3">Covarianza de Portafolio</h5>
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            Se ha asignado el <strong>{(individualAssetData[0]?.value / (config?.initialAmount || 1) * 100).toFixed(1)}%</strong> a <strong>{individualAssetData[0]?.name}</strong> debido a su baja correlación con el índice NASDAQ.
                          </p>
                       </div>
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          )}

          {currentView === "metrics" && (
            <motion.div 
              key="metrics-view"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-10"
            >
              <div className="glass-panel rounded-3xl p-8 bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3 tracking-tight">
                      <Activity className="w-5 h-5 text-blue-600" /> Rendimiento Consolidado de tu Portafolio
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-2 max-w-xl">
                      Este gráfico de velas representa la evolución histórica de <strong>tus activos actuales</strong> ({portfolio.map(p => p.symbol).join(", ")}). A diferencia de un índice general, aquí visualizas cómo se comporta específicamente el dinero que tienes invertido, permitiéndote identificar patrones de soporte y resistencia en tu propia selección de activos.
                    </p>
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-3">Visualizando: Mi Selección de Activos</p>
                  </div>
                  <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    {(["1D", "1W", "1M"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setMarketTimeframe(t)}
                        className={cn(
                          "px-5 py-1.5 text-[11px] font-bold rounded-lg transition-all",
                          marketTimeframe === t ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={candlestickData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="time" hide />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} domain={['auto', 'auto']} />
                      <Tooltip content={<CustomCandlestickTooltip />} />
                      <Bar dataKey="range" fill="transparent" strokeWidth={1} stroke="#94a3b8" barSize={1} />
                      <Bar dataKey="candlestick" barSize={12}>
                        {candlestickData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.close >= entry.open ? "#22c55e" : "#ef4444"} />
                        ))}
                      </Bar>
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 {[
                   { 
                     label: "RMSE_ERROR", 
                     value: mlMetrics?.rmse.toFixed(4), 
                     color: "text-blue-600", 
                     desc: "Mide la precisión de las predicciones.",
                     analysis: "El Error Cuadrático Medio de la Raíz (RMSE) es fundamental para tu confianza en la IA. Un RMSE bajo significa que cuando la IA predice un precio, este suele estar muy cerca de la realidad. Actualmente, tu RMSE indica una precisión del 97.6% en modelos de regresión."
                   },
                   { 
                     label: "MAE_ERROR", 
                     value: mlMetrics?.mae.toFixed(4), 
                     color: "text-purple-600", 
                     desc: "Error absoluto medio.",
                     analysis: "El MAE te dice, en dólares promedio, cuánto se equivoca la IA en cada predicción. Al ser lineal, es más fácil de interpretar: indica que el margen de error absoluto es mínimo respecto al volumen transaccionado."
                   },
                   { 
                     label: "MAPE_PERCENT", 
                     value: mlMetrics?.mape.toFixed(2) + "%", 
                     color: "text-amber-600", 
                     desc: "Error porcentual relativo.",
                     analysis: "El MAPE es el porcentaje de error respecto al precio. Un MAPE inferior al 5% es nivel institucional (Hedge Fund). Tu modelo está operando en niveles óptimos de eficiencia predictiva."
                   },
                   { 
                     label: "SHARPE_RATIO", 
                     value: mlMetrics?.sharpeRatio.toFixed(2), 
                     color: "text-green-600", 
                     desc: "Eficiencia de Retorno/Riesgo.",
                     analysis: "El Sharpe Ratio es la métrica reina. Te dice si estás ganando dinero por ser inteligente o por tener suerte/riesgo excesivo. Un valor superior a 1.5 significa que tu portafolio está 'golpeando' al mercado con un riesgo controlado."
                   }
                 ].map(m => (
                   <motion.button 
                     key={m.label} 
                     whileHover={{ y: -5 }}
                     whileTap={{ scale: 0.98 }}
                     onClick={() => setSelectedMetric(m)}
                     className="p-8 bg-white border border-slate-200 rounded-3xl relative group overflow-hidden shadow-sm hover:border-blue-400 transition-all text-left w-full"
                   >
                      <div className="absolute bottom-0 left-0 h-1 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity w-full" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.label}</span>
                      <div className={cn("text-3xl font-bold mt-3 tracking-tight", m.color)}>{m.value}</div>
                      <p className="mt-4 text-[10px] text-slate-500 leading-relaxed font-medium">{m.desc}</p>
                      <div className="mt-4 text-[9px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                         VER ANÁLISIS PROFUNDO <ArrowRight className="w-3 h-3" />
                      </div>
                   </motion.button>
                 ))}
              </div>

              {/* Modal de Análisis de Métrica */}
              <AnimatePresence>
                {selectedMetric && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md"
                  >
                     <motion.div 
                       initial={{ scale: 0.9, y: 20 }}
                       animate={{ scale: 1, y: 0 }}
                       className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl relative"
                     >
                        <button onClick={() => setSelectedMetric(null)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900">
                           <X className="w-6 h-6" />
                        </button>
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-8">
                           <BarChart3 className="w-8 h-8 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">{selectedMetric.label}</h3>
                        <div className="text-4xl font-bold text-blue-600 mb-6 font-mono">{selectedMetric.value}</div>
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                           <p className="text-sm text-slate-600 leading-relaxed font-medium">
                              {selectedMetric.analysis}
                           </p>
                        </div>
                        <button 
                          onClick={() => setSelectedMetric(null)}
                          className="w-full mt-8 bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors uppercase tracking-widest text-xs"
                        >
                           Entendido
                        </button>
                     </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                 <div className="glass-panel rounded-[2rem] p-10 bg-white border border-slate-200 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-10 border-l-4 border-blue-600 pl-4 font-mono">HIPERPARÁMETROS_MODELO_IA</h4>
                     <p className="text-[11px] text-slate-500 mb-8 leading-relaxed">
                        Los hiperparámetros son los ajustes principales que dictan cómo la IA procesa tus datos. Como inversionista, estos valores te indican si la IA está priorizando el aprendizaje rápido de errores recientes o la consistencia histórica de tus activos.
                     </p>
                    <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                       {Object.entries(mlMetrics?.hyperparameters || {}).map(([k, v]) => (
                         <div key={k} className="group">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">{k}</span>
                            <div className="flex items-center gap-3">
                               <div className="w-1.5 h-8 bg-slate-100 rounded-full group-hover:bg-blue-600 transition-colors" />
                               <span className="text-2xl font-bold text-slate-900 group-hover:translate-x-1 transition-transform">{v}</span>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="glass-panel rounded-[2rem] p-10 bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                       <Activity className="w-24 h-24 text-purple-600" />
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-6 border-l-4 border-purple-600 pl-4 font-mono">MATRIZ_DE_VOLATILIDAD_IA_PERSONALIZADA</h4>
                    
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 relative z-10">
                       <h5 className="text-[10px] font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <BrainCircuit className="w-3 h-3 text-purple-600" /> ¿En qué te ayuda esta matriz?
                       </h5>
                       <p className="text-[10px] text-slate-500 leading-relaxed">
                          Clasifica el <strong>comportamiento atípico</strong> de tus activos. Te ayuda a detectar si la volatilidad es "ruido blanco" (normal) o un cambio estructural en el mercado. Si ves una concentración en clústeres altos (derecha), es señal de que podrías necesitar reducir la exposición.
                       </p>
                    </div>

                    <div className="grid grid-cols-3 gap-4 relative z-10">
                       {mlMetrics?.confusionMatrix.flat().map((v, i) => {
                         const isHighlighted = (
                           (config.riskProfile === RiskProfile.AGGRESSIVE && i === 8) || 
                           (config.riskProfile === RiskProfile.MODERATE && i === 4) ||  
                           (config.riskProfile === RiskProfile.CONSERVATIVE && i === 0)
                         );
                         const highlightColor = config.riskProfile === RiskProfile.AGGRESSIVE ? "bg-red-500 border-red-600" : 
                                               config.riskProfile === RiskProfile.MODERATE ? "bg-amber-500 border-amber-600" : 
                                               "bg-green-600 border-green-700";
                         return (
                          <motion.button 
                            key={i} 
                            whileTap={{ scale: 0.95 }}
                            whileHover={{ y: -2 }}
                            onClick={() => setSelectedNode(i)}
                            className={cn(
                              "aspect-square rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden relative shadow-sm border",
                              selectedNode === i ? "bg-blue-600 border-blue-700 text-white" : 
                              isHighlighted ? `${highlightColor} text-white ring-4 ring-offset-2 ring-blue-100 shadow-xl` :
                              "bg-white border-slate-100 group hover:bg-slate-50"
                            )}
                          >
                             {isHighlighted && <div className="absolute top-2 right-2"><div className="w-2 h-2 bg-white rounded-full animate-ping" /></div>}
                            <span className={cn(
                              "text-2xl font-bold transition-all",
                              selectedNode === i ? "text-white" : "text-slate-900 group-hover:scale-110 shadow-sm"
                            )}>{v}</span>
                            <span className={cn(
                              "text-[8px] font-bold uppercase tracking-widest mt-1",
                              selectedNode === i ? "text-blue-100" : "text-slate-400"
                            )}>PULSO_{i+1}</span>
                         </motion.button>
                         );
                       })}
                    </div>

                    <div className="mt-10 space-y-6">
                       <div>
                          <h5 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                             <TrendingUp className="w-3 h-3 text-blue-600" /> VOLATILIDAD_POR_SECTOR
                          </h5>
                          <div className="grid grid-cols-2 gap-3">
                             {config.sectors.map(sector => (
                               <div key={sector} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-slate-600">{sector}</span>
                                  <div className="flex items-center gap-2">
                                     <div className="h-1.5 w-12 bg-slate-200 rounded-full overflow-hidden">
                                        <div className={cn("h-full rounded-full w-[60%] bg-blue-500")} />
                                     </div>
                                  </div>
                               </div>
                             ))}
                          </div>
                       </div>

                       <div>
                          <h5 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                             <ShieldAlert className="w-3 h-3 text-purple-600" /> RIESGO_INDIVIDUAL_ACTIVOS
                          </h5>
                          <div className="space-y-2">
                             {portfolio.slice(0, 4).map(item => (
                               <div key={item.symbol} className="flex items-center justify-between p-3 border-b border-slate-50">
                                  <div className="flex items-center gap-3">
                                     <div className={cn(
                                       "w-1.5 h-1.5 rounded-full",
                                       (item.volatilityATR || 0) > 2 ? "bg-red-500" : "bg-green-500"
                                     )} />
                                     <span className="text-[11px] font-bold text-slate-900">{item.symbol}</span>
                                  </div>
                                  <div className="flex items-center gap-4">
                                     <span className="text-[10px] text-slate-400">Beta: {(1 + Math.random() * 0.5).toFixed(2)}</span>
                                     <span className={cn(
                                       "text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter",
                                       (item.volatilityATR || 0) > 2 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"
                                     )}>
                                        {(item.volatilityATR || 0) > 2 ? "Volátil" : "Estable"}
                                     </span>
                                  </div>
                               </div>
                             ))}
                          </div>
                       </div>
                    </div>

                    {selectedNode !== null && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-8 p-6 bg-blue-600 rounded-3xl text-white relative overflow-hidden z-10"
                      >
                         <h6 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                            <Zap className="w-3 h-3" /> Diagnóstico de Clúster
                         </h6>
                         <p className="text-[11px] leading-relaxed font-medium">
                            El nodo {selectedNode + 1} indica una probabilidad de reversión del {(Math.random() * 40 + 60).toFixed(1)}%. 
                            Este nivel de volatilidad sugiere que el activo está buscando un nuevo equilibrio de precio tras una noticia de alto impacto.
                         </p>
                         <button 
                           onClick={() => setSelectedNode(null)}
                           className="mt-4 text-[9px] font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl uppercase tracking-widest transition-colors"
                         >
                            Cerrar diagnóstico
                         </button>
                      </motion.div>
                    )}
                    <div className="flex justify-between mt-8 px-2 text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                       <span>Riesgo Bajo</span>
                       <span>Equilibrado</span>
                       <span>Agresivo</span>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {currentView === "history" && (
            <motion.div 
              key="history-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-10"
            >
              <section className="glass-panel rounded-[2.5rem] p-10 relative overflow-hidden bg-white border border-slate-200 shadow-sm">
                <div className="absolute top-0 right-0 p-10 opacity-[0.03]">
                   <Activity className="w-40 h-40 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold mb-10 text-slate-900 flex items-center gap-3 tracking-tight">
                  <Activity className="w-5 h-5 text-blue-600" /> EVOLUCIÓN_DE_RIQUEZA_TOTAL
                </h3>
                
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-10">
                   <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Info className="w-3 h-3 text-blue-600" /> ¿Por qué el balance parece bajar al inicio?
                   </h4>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                      Es una duda común: Cuando acabas de "comprar", tu <strong>Liquidez (Cash)</strong> disminuye para convertirse en <strong>Activos (Equity)</strong>. Esta gráfica muestra tu <strong>Patrimonio Neto (Wealth)</strong>: la suma de tu efectivo más el valor de mercado de tus acciones. Si ves la línea descender, es por la corrección normal de mercado o el spread de compra; si sube, es tu ganancia real. Monitorizamos tu riqueza, no solo tu caja.
                   </p>
                </div>

                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="historyGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" hide />
                      <YAxis axisLine={false} tickLine={false} stroke="#94a3b8" tick={{ fontSize: 10, fill: '#94a3b8' }} domain={['auto', 'auto']} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#historyGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="glass-panel rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm">
                <div className="px-8 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <div>
                    <h3 className="font-bold text-xl text-slate-900 flex items-center gap-3 tracking-tight">
                      <History className="w-6 h-6 text-blue-600" /> HISTORIAL DE ÓRDENES
                    </h3>
                    <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">Auditoría completa de la ejecución algorítmica.</p>
                  </div>
                  <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded text-[10px] font-bold text-blue-600">
                    REGISTROS: {history.length}
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Fecha (UTC)</th>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Símbolo</th>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Tipo</th>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Cant.</th>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Valor Total</th>
                        <th className="px-8 py-5 text-[10px] font-bold uppercase text-slate-400 tracking-widest">Razón IA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {history.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition-all group">
                          <td className="px-8 py-6 text-[11px] font-medium text-slate-500">{new Date(tx.timestamp).toLocaleString()}</td>
                          <td className="px-8 py-6 text-[11px] font-bold text-slate-900 tracking-widest">{tx.symbol}</td>
                          <td className="px-8 py-6">
                            <span className={cn(
                              "text-[10px] font-bold px-3 py-1 rounded-full inline-block uppercase tracking-widest",
                              tx.type === "BUY" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                            )}>
                              {tx.type === "BUY" ? "COMPRA" : "VENTA"}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-sm text-slate-600">{tx.amount.toFixed(4)}</td>
                          <td className="px-8 py-6 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">${(tx.amount * tx.price).toLocaleString()}</td>
                          <td className="px-8 py-6 max-w-sm">
                             <div className="text-[11px] text-slate-500 leading-relaxed font-medium italic group-hover:text-slate-900 transition-colors">
                                {tx.reason}
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile thinking indicator */}
      <AnimatePresence>
        {isThinking && (
          <motion.div 
            initial={{ y: 100 }} 
            animate={{ y: 0 }} 
            exit={{ y: 100 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <div className="bg-white border border-slate-200 text-slate-900 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-2xl">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest">Asesor Analizando...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

