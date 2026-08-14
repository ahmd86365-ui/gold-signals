/**
 * Canonical English dictionary — the source of truth for shape. `ar.ts`
 * is typed against `Dictionary` (`typeof en`), so a missing Arabic key is
 * a compile error, not a silent English fallback.
 *
 * Deliberately NOT included here (see AGENTS notes / final report): any
 * string that lib/signalEngine, lib/strategies, lib/backtest, or
 * lib/marketRegime *generates dynamically* (regime.reasons, strategy
 * reasons, signal evidence, indicator reasons/labels, statusReason,
 * provider error messages, provider display names). Translating those
 * would mean either touching protected business-logic files or
 * re-templating computed English sentences — both out of scope. Only
 * static UI chrome is translated.
 */
export const en = {
  languageSwitcher: {
    en: "EN",
    ar: "AR",
    switchToEnglish: "Switch to English",
    switchToArabic: "Switch to Arabic",
  },

  nav: {
    overview: "Overview",
    analysis: "Analysis",
    strategies: "Strategies",
    backtestLab: "Backtest Lab",
    tagline: "XAUUSD Market Intelligence",
    primary: "Primary",
  },

  dataSource: {
    demoBadge: "DEMO DATA",
    liveBadge: "LIVE",
    staleBadge: "STALE DATA",
    describeLive: "live XAU/USD market data",
    describeStale: "live XAU/USD market data that is currently stale",
    describeDemo: "demo (simulated) market data",
    demoDataLink: "Demo Data",
    liveDataLink: "Live Data",
    requiresKey: "Live Data requires TWELVE_DATA_API_KEY on the server.",
  },

  bias: {
    BULLISH: "BULLISH",
    BEARISH: "BEARISH",
    NEUTRAL: "NEUTRAL",
  },

  timeframeDirection: {
    BULLISH: "BULLISH",
    BEARISH: "BEARISH",
    NEUTRAL: "NEUTRAL",
    UNAVAILABLE: "UNAVAILABLE",
  },

  regime: {
    TRENDING_BULLISH: "Trending Bullish",
    TRENDING_BEARISH: "Trending Bearish",
    RANGING: "Ranging",
    HIGH_VOLATILITY: "High Volatility",
    NEUTRAL: "Neutral",
  },

  alignment: {
    STRONG: "STRONG",
    MODERATE: "MODERATE",
    WEAK: "WEAK",
    NONE: "NONE",
  },

  riskLevel: {
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
    ELEVATED: "Elevated",
    MODERATE: "Moderate",
  },

  strategyState: {
    BUY: "BUY",
    SELL: "SELL",
    NO_TRADE: "NO TRADE",
  },

  rankingStatus: {
    STRONG: "STRONG",
    GOOD: "GOOD",
    NEUTRAL: "NEUTRAL",
    WEAK: "WEAK",
    INSUFFICIENT_SAMPLE: "INSUFFICIENT SAMPLE",
  },

  dataQualityStatus: {
    GOOD: "GOOD",
    FAIR: "FAIR",
    POOR: "POOR",
    NO_DATA: "NO DATA",
  },

  tradeResult: {
    WIN: "WIN",
    LOSS: "LOSS",
    BREAKEVEN: "BREAKEVEN",
  },

  /** Display names for the 3 strategy engines, keyed by their stable lib/strategies id — never touches lib/. */
  strategyNames: {
    "trend-following": "Trend Following",
    breakout: "Breakout",
    "ema-pullback": "EMA Pullback",
  },

  marketHeader: {
    goldUsd: "Gold / US Dollar",
    marketActive: "MARKET ACTIVE",
    marketClosed: "MARKET CLOSED",
  },

  hero: {
    currentSignal: "Current signal",
    quality: "Quality",
    seeWhy: "See why →",
    scroll: "Scroll",
    scrollToMarketIntelligence: "Scroll to Market Intelligence",
  },

  marketIntelligenceSection: {
    kicker: "Market Intelligence",
    heading: "What the market is doing right now",
    timeframeAlignment: "Timeframe Alignment",
    aligned: (aligned: number, total: number) => `${aligned} / ${total} aligned`,
  },

  marketRegimeCard: {
    title: "Market Regime",
    note: (source: string) =>
      `A deterministic, explainable classification based on ${source} — not an AI market-regime model.`,
  },

  marketIntelligenceCard: {
    title: "Market Intelligence",
    intro:
      "The engine is built to combine multiple intelligence sources. Only technical analysis is active today — no news or sentiment data is used or fabricated.",
    technicalName: "Technical",
    technicalDescription: (source: string) => `EMA, breakout and pullback analysis on ${source}.`,
    newsName: "News",
    newsDescription: "Real-time headline and event integration.",
    macroName: "Macro",
    macroDescription: "Rates, USD strength and macro event integration.",
    active: "ACTIVE",
    comingSoon: "COMING SOON",
  },

  marketStatus: {
    currentSession: "Current Session",
    active: "Active",
    closed: "Closed",
    riskLevel: "Risk Level",
    basedOnVolatility: "Based on current volatility",
    lastAnalysis: "Last Analysis",
    justNow: "Just now",
    oneMinuteAgo: "1 minute ago",
    minutesAgo: (n: number) => `${n} minutes ago`,
    oneHourAgo: "1 hour ago",
    hoursAgo: (n: number) => `${n} hours ago`,
    liveData: "Live data",
    liveDataStale: "Live data (stale)",
    demoData: "Demo data",
  },

  signalEngineSection: {
    kicker: "Signal Engine",
    heading: "The active setup, fully explained",
  },

  signalPanel: {
    kicker: "Signal",
    signalQuality: "Signal Quality",
    strategyAgreement: "Strategy Agreement",
    data: "Data",
    risk: "Risk",
    whyThisSignal: "Why This Signal",
    confirmations: "Confirmations",
    weaknesses: "Weaknesses",
    invalidation: "Invalidation",
    noConfirming: "No confirming strategies right now.",
    noneNoted: "None noted.",
    noActiveSetup: "No active directional setup to invalidate.",
    indicatorDetail: (timeframe: string) => `Indicator Detail (${timeframe})`,
    disclaimer:
      "Signal Quality is an internal, deterministic alignment score — not a probability of profit and not a guarantee. Trade levels are ATR-based, not a promise that any target will be reached.",
  },

  dataQualityLabel: {
    LIVE: "LIVE",
    DEMO: "DEMO",
    STALE: "STALE",
    UNAVAILABLE: "UNAVAILABLE",
  },

  signalLevels: {
    entry: "Entry",
    stopLoss: "Stop Loss",
    takeProfit1: "Take Profit 1",
    takeProfit2: "Take Profit 2",
  },

  strategiesSection: {
    kicker: "Strategies",
    heading: "Three independent reads, no forced agreement",
    description:
      "Trend Following, Breakout, and EMA Pullback each evaluate the market on their own terms — the signal above only fires when enough of them genuinely agree.",
    viewRanking: "View historical strategy ranking →",
  },

  strategyTransparency: {
    risk: "Risk",
  },

  backtestTeaser: {
    kicker: "/backtest-lab",
    heading: "Every strategy, tested chronologically",
    description:
      "No look-ahead bias, no cherry-picking. Run any strategy against demo or real historical XAU/USD candles, configure capital, risk, and trading costs, and see the full trade-by-trade record — not just a headline win rate.",
    cta: "Open the Backtest Lab →",
  },

  liveDataSection: {
    kicker: "Live Data",
    heading: "Real prices, honestly labeled",
    description:
      "This platform supports both Demo Data and real XAU/USD prices from Twelve Data — the toggle at the top of this page controls which one is active. It never mislabels one as the other, and never fabricates a price when live data is unavailable or stale.",
  },

  liveDataNotice: {
    staleTitle: "Stale Live Data",
    staleBody: (updatedAt: string | null) =>
      `The last Twelve Data update${updatedAt ? ` (${updatedAt})` : ""} is older than expected for an open market. Prices and strategy signals below may not reflect current conditions — this is not labeled LIVE until a fresh update arrives.`,
    liveTitle: "Live XAU/USD Data",
    liveBody: (updatedAt: string | null) =>
      `Real XAU/USD spot price and recent candles from Twelve Data, refreshed periodically — not a broker feed, not investment advice, and strategy signals below are computed live from this data with no guarantee of future performance.${updatedAt ? ` Last updated ${updatedAt}.` : ""}`,
  },

  fullAnalysis: {
    kicker: "Full Analysis",
    heading: "Session, Risk & Strategy Ranking",
  },

  strategyAlignment: {
    title: "Current Market Alignment",
    aligned: (aligned: number, total: number) => `${aligned} / ${total} aligned`,
    note: (source: string) =>
      `This ranking reflects how strongly each strategy's conditions currently align with ${source}. It is not a historical performance ranking and is not a claim about future profitability.`,
  },

  strategyCard: {
    signalScore: "Signal Score",
  },

  providerErrorKinds: {
    MISSING_API_KEY: "API Key Missing or Invalid",
    RATE_LIMITED: "Rate Limited",
    NETWORK_ERROR: "Network Error",
    INVALID_RESPONSE: "Invalid Provider Response",
    UNSUPPORTED_TIMEFRAME: "Timeframe Not Available",
    INVALID_DATE_RANGE: "Invalid Date Range",
    NO_DATA: "No Data Returned",
  },

  providerError: {
    liveTitle: "LIVE DATA UNAVAILABLE",
    liveHint:
      "This does not fall back to demo data automatically — switch to Demo Data above if you want to continue exploring with simulated candles instead.",
    historicalTitle: "REAL HISTORICAL DATA UNAVAILABLE",
    historicalHint:
      "This does not fall back to demo data automatically — switch the data source to DEMO DATA below if you want to continue exploring with simulated candles instead.",
  },

  chart: {
    title: "XAUUSD Chart",
    liveSubtitle: "Live data · Twelve Data",
    demoSubtitle: "Demo data · not real-time",
    disabledTimeframeHint: "Requires higher-resolution demo data (not yet available)",
    insufficientData: "Insufficient market data for the chart.",
    entryShort: "Entry",
    slShort: "SL",
    tp1Short: "TP1",
    tp2Short: "TP2",
    ariaLabel: (sourceWord: string, timeframe: string) => `${sourceWord} XAUUSD ${timeframe} price chart`,
    liveWord: "Live",
    demoWord: "Demo",
  },

  footer: {
    disclaimer:
      "GOLD.SIGNALS offers both a Demo Data mode (deterministic simulated XAUUSD candles) and a Live Data mode (real XAU/USD prices from Twelve Data) — each page clearly labels which one is active. Not a broker feed. Information is for educational and analytical purposes only and is not financial advice.",
  },

  strategiesPage: {
    kicker: "Advanced · Strategies",
    title: "Strategy Ranking",
    introBeforeLink: "Ranked by ",
    introHistorical: "historical",
    introMiddle: " performance from demo backtests — a distinct concept from ",
    introLink: "Current Market Alignment",
    introAfterLink:
      " on the homepage, which measures fit with today's conditions only and carries no notion of past results. Never treat one as the other.",
    assumptions: (params: {
      timeframe: string;
      capital: string;
      riskPct: number;
      spread: string;
      slippage: string;
      commission: string;
      minTrades: number;
    }) =>
      `All strategies tested under identical assumptions: ${params.timeframe} timeframe, $${params.capital} capital, ${params.riskPct}% risk per trade, spread $${params.spread}/oz, slippage $${params.slippage}/oz, commission $${params.commission}/trade. A minimum of ${params.minTrades} trades is required before a strategy is shown with a ranked status rather than INSUFFICIENT SAMPLE.`,
    footerBeforeLink: "Want trade-by-trade detail, an equity curve, or to change capital and cost assumptions? Open the ",
    footerLink: "Backtest Lab",
    footerAfterLink: ".",
  },

  strategyRankingTable: {
    rank: "#",
    strategy: "Strategy",
    historicalScore: "Historical Score",
    winRate: "Win Rate",
    profitFactor: "Profit Factor",
    expectancy: "Expectancy",
    maxDrawdown: "Max Drawdown",
    trades: "Trades",
    status: "Status",
  },

  backtestLabPage: {
    kicker: "Advanced · Backtest Lab",
    title: "Backtest Lab",
    intro:
      "Simulates a strategy chronologically, without look-ahead bias, and reports exactly what happened — no optimized parameters, no cherry-picked results.",
    performanceSummary: "Performance Summary",
    summaryLine: (strategyName: string, timeframe: string, candleCount: string) =>
      `${strategyName} · ${timeframe} · ${candleCount} candles`,
    historicalScoreBadge: (score: string, status: string) => `Historical Score: ${score} (${status})`,
    dataQuality: "Data Quality",
    equityCurve: "Equity Curve",
    tradeHistory: "Trade History",
    byRegime: "Performance by Market Regime",
    bySession: "Performance by Trading Session",
    assumptionsTitle: "Assumptions & Reproducibility",
    assumptions: (params: {
      dataSourceLabel: string;
      dateRange: string | null;
      spread: string;
      slippage: string;
      commission: string;
      tpTarget: string;
      capital: string;
      riskPct: number;
    }) =>
      `Data source: ${params.dataSourceLabel}${params.dateRange ? ` · ${params.dateRange}` : ""}. One open position at a time, no leverage. A candle that touches both the stop loss and the take-profit target is assumed to hit the stop loss first (conservative). Spread $${params.spread}/oz, slippage $${params.slippage}/oz, commission $${params.commission}/trade, take-profit target ${params.tpTarget}, initial capital $${params.capital}, risk ${params.riskPct}% per trade.`,
    historicalDisclaimer: "This is a hypothetical historical backtest, not a live result, prediction or guarantee of future performance.",
    demoDisclaimer: "This is a demo backtest and is not representative of live market performance.",
    sessionCaveat:
      "Session classification is a deterministic function of a UTC hour. On the current synthetic demo timeline the timestamps don't correspond to real calendar sessions in any meaningful market sense, so results here demonstrate the mechanism rather than real session behavior.",
  },

  demoBacktestNotice: {
    title: "Demo Backtest",
    body: "Simulated on deterministic demo XAUUSD candles — not real historical market data. Results are hypothetical, not representative of live market performance, and do not guarantee future results.",
  },

  historicalBacktestNotice: {
    title: "Historical XAU/USD Backtest",
    body: "Simulated on real historical XAU/USD spot candles from Twelve Data — not live data, not a prediction, and not a guarantee of future results. Different providers and brokers can have slightly different prices, spreads, timestamps and candle construction, so results depend on the selected data source.",
  },

  dataQualityPanel: {
    title: "Data Quality",
    symbol: "Symbol",
    timeframe: "Timeframe",
    coverage: "Coverage",
    candles: "Candles",
    missingIntervals: "Missing Intervals",
    duplicates: "Duplicates",
    invalidCandles: "Invalid Candles",
    footnote:
      "Missing candles and invalid rows are counted, never invented or filled in. Different data providers and brokers can have slightly different prices, spreads, timestamps and candle construction — backtest results depend on the selected data source.",
  },

  performanceSummary: {
    insufficientTitle: "INSUFFICIENT DATA",
    insufficientBody:
      "No trades were generated under this configuration on the demo dataset. Try a different strategy or timeframe — the underlying candle series may be too short, or too flat, for this strategy's conditions to trigger.",
    totalTrades: "Total Trades",
    winRate: "Win Rate",
    profitFactor: "Profit Factor",
    expectancy: "Expectancy ($)",
    averageR: "Average R",
    netReturn: "Net Return",
    maxDrawdown: "Max Drawdown",
    netProfit: "Net Profit",
    sampleWarning: (trades: number, minimum: number) =>
      `Sample size (${trades} trades) is below the ${minimum}-trade minimum used for ranking — treat these numbers as illustrative, not reliable evidence.`,
    winning: "Winning",
    losing: "Losing",
    bestTrade: "Best trade",
    worstTrade: "Worst trade",
    winningStreak: "Winning streak",
    losingStreak: "Losing streak",
    initialCapital: "Initial capital",
    finalCapital: "Final capital",
  },

  equityCurveChart: {
    notEnoughTrades: "Not enough trades to plot an equity curve.",
    ariaLabel: "Backtest equity curve",
  },

  tradeHistoryTable: {
    showingRecent: (shown: number, total: number) => `Showing the most recent ${shown} of ${total} trades.`,
    noTrades: "No trades to display.",
    date: "Date",
    strategy: "Strategy",
    direction: "Direction",
    entry: "Entry",
    exit: "Exit",
    sl: "SL",
    tp: "TP",
    r: "R",
    pnl: "P&L",
    result: "Result",
    exitReason: "Exit Reason",
    exitReasons: {
      TP1: "TP1",
      TP2: "TP2",
      STOP_LOSS: "Stop Loss",
      SIGNAL_INVALIDATED: "Invalidated",
      END_OF_DATA: "End of Data",
    },
  },

  breakdownTable: {
    noTradesYet: "No trades to break down yet.",
    segment: "Segment",
    trades: "Trades",
    winRate: "Win Rate",
    profitFactor: "Profit Factor",
    avgR: "Avg R",
    maxDD: "Max DD",
  },

  backtestConfigForm: {
    kicker: "Backtest Configuration",
    demoData: "Demo Data",
    realHistoricalData: "Real Historical Data",
    requiresKey: "Real historical data requires TWELVE_DATA_API_KEY on the server.",
    startDate: "Start Date",
    endDate: "End Date",
    strategy: "Strategy",
    timeframe: "Timeframe",
    takeProfitTarget: "Take-Profit Target",
    initialCapital: "Initial Capital ($)",
    riskPerTrade: "Risk Per Trade (%)",
    spread: "Spread ($/oz)",
    slippage: "Slippage ($/oz)",
    commission: "Commission ($/trade)",
    runBacktest: "Run Backtest",
    footnote:
      "Demo Data supports 1H / 4H / 1D only (other selections fall back to 1H). Costs default to zero and are never hidden — configure spread, slippage and commission above to model realistic assumptions.",
  },

  loading: {
    dashboard: "Loading dashboard",
    strategies: "Loading strategy ranking",
    backtest: "Loading backtest lab",
  },
};

export type Dictionary = typeof en;
