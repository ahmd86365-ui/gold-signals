import type { Dictionary } from "./en";

/**
 * Arabic dictionary — typed against `Dictionary` so TypeScript enforces
 * every key from en.ts exists here too. See en.ts for what is
 * deliberately excluded (dynamic, business-logic-generated explanatory
 * text) and why.
 */
export const ar: Dictionary = {
  languageSwitcher: {
    en: "EN",
    ar: "AR",
    switchToEnglish: "التبديل إلى الإنجليزية",
    switchToArabic: "التبديل إلى العربية",
  },

  nav: {
    overview: "نظرة عامة",
    analysis: "التحليل",
    strategies: "الاستراتيجيات",
    backtestLab: "مختبر الاختبار الرجعي",
    tagline: "ذكاء سوق الذهب مقابل الدولار",
    primary: "التنقل الرئيسي",
  },

  dataSource: {
    demoBadge: "بيانات تجريبية",
    liveBadge: "مباشر",
    staleBadge: "بيانات غير محدثة",
    describeLive: "بيانات السوق المباشرة لأونصة الذهب مقابل الدولار",
    describeStale: "بيانات السوق المباشرة لأونصة الذهب مقابل الدولار، وهي حاليًا غير محدثة",
    describeDemo: "بيانات سوق تجريبية (محاكاة)",
    demoDataLink: "بيانات تجريبية",
    liveDataLink: "بيانات مباشرة",
    requiresKey: "تتطلب البيانات المباشرة إعداد TWELVE_DATA_API_KEY على الخادم.",
  },

  bias: {
    BULLISH: "صاعد",
    BEARISH: "هابط",
    NEUTRAL: "محايد",
  },

  timeframeDirection: {
    BULLISH: "صاعد",
    BEARISH: "هابط",
    NEUTRAL: "محايد",
    UNAVAILABLE: "غير متاح",
  },

  regime: {
    TRENDING_BULLISH: "اتجاه صاعد",
    TRENDING_BEARISH: "اتجاه هابط",
    RANGING: "تداول عرضي",
    HIGH_VOLATILITY: "تقلب مرتفع",
    NEUTRAL: "محايد",
  },

  alignment: {
    STRONG: "قوي",
    MODERATE: "متوسط",
    WEAK: "ضعيف",
    NONE: "لا يوجد",
  },

  riskLevel: {
    LOW: "منخفضة",
    MEDIUM: "متوسطة",
    HIGH: "مرتفعة",
    ELEVATED: "مرتفعة",
    MODERATE: "متوسطة",
  },

  strategyState: {
    BUY: "شراء",
    SELL: "بيع",
    NO_TRADE: "لا توصية",
  },

  rankingStatus: {
    STRONG: "قوي",
    GOOD: "جيد",
    NEUTRAL: "محايد",
    WEAK: "ضعيف",
    INSUFFICIENT_SAMPLE: "عينة غير كافية",
  },

  dataQualityStatus: {
    GOOD: "جيدة",
    FAIR: "مقبولة",
    POOR: "ضعيفة",
    NO_DATA: "لا توجد بيانات",
  },

  tradeResult: {
    WIN: "رابحة",
    LOSS: "خاسرة",
    BREAKEVEN: "متعادلة",
  },

  strategyNames: {
    "trend-following": "متابعة الاتجاه",
    breakout: "الاختراق",
    "ema-pullback": "الارتداد إلى المتوسط المتحرك",
  },

  marketHeader: {
    goldUsd: "الذهب / الدولار الأمريكي",
    marketActive: "السوق نشط",
    marketClosed: "السوق مغلق",
  },

  hero: {
    currentSignal: "الإشارة الحالية",
    quality: "الجودة",
    seeWhy: "اعرف السبب ←",
    scroll: "مرر للأسفل",
    scrollToMarketIntelligence: "الانتقال إلى ذكاء السوق",
  },

  marketIntelligenceSection: {
    kicker: "ذكاء السوق",
    heading: "ما الذي يفعله السوق الآن",
    timeframeAlignment: "توافق الأطر الزمنية",
    aligned: (aligned: number, total: number) => `${aligned} / ${total} متوافقة`,
  },

  marketRegimeCard: {
    title: "نمط السوق",
    note: (source: string) => `تصنيف حتمي وقابل للتفسير يعتمد على ${source} — وليس نموذج ذكاء اصطناعي لنمط السوق.`,
  },

  marketIntelligenceCard: {
    title: "ذكاء السوق",
    intro:
      "المحرك مصمم لدمج مصادر ذكاء متعددة. التحليل الفني فقط هو النشط حاليًا — لا تُستخدم أو تُختلق أي بيانات إخبارية أو معنوية.",
    technicalName: "فني",
    technicalDescription: (source: string) => `تحليل المتوسطات المتحركة والاختراق والارتداد على ${source}.`,
    newsName: "الأخبار",
    newsDescription: "دمج العناوين والأحداث اللحظية.",
    macroName: "الاقتصاد الكلي",
    macroDescription: "أسعار الفائدة وقوة الدولار وأحداث الاقتصاد الكلي.",
    active: "نشط",
    comingSoon: "قريبًا",
  },

  marketStatus: {
    currentSession: "الجلسة الحالية",
    active: "نشطة",
    closed: "مغلقة",
    riskLevel: "مستوى المخاطرة",
    basedOnVolatility: "استنادًا إلى التقلب الحالي",
    lastAnalysis: "آخر تحليل",
    justNow: "الآن",
    oneMinuteAgo: "منذ دقيقة واحدة",
    minutesAgo: (n: number) => `منذ ${n} دقائق`,
    oneHourAgo: "منذ ساعة واحدة",
    hoursAgo: (n: number) => `منذ ${n} ساعات`,
    liveData: "بيانات مباشرة",
    liveDataStale: "بيانات مباشرة (غير محدثة)",
    demoData: "بيانات تجريبية",
  },

  signalEngineSection: {
    kicker: "محرك الإشارات",
    heading: "الإعداد النشط، موضحًا بالكامل",
  },

  signalPanel: {
    kicker: "الإشارة",
    signalQuality: "جودة الإشارة",
    strategyAgreement: "توافق الاستراتيجيات",
    data: "البيانات",
    risk: "المخاطرة",
    whyThisSignal: "سبب هذه الإشارة",
    confirmations: "التأكيدات",
    weaknesses: "نقاط الضعف",
    invalidation: "شروط الإبطال",
    noConfirming: "لا توجد استراتيجيات مؤكِّدة حاليًا.",
    noneNoted: "لا يوجد.",
    noActiveSetup: "لا يوجد إعداد اتجاهي نشط لإبطاله.",
    indicatorDetail: (timeframe: string) => `تفاصيل المؤشرات (${timeframe})`,
    disclaimer:
      "جودة الإشارة هي درجة توافق داخلية وحتمية — وليست احتمال ربح ولا ضمانًا. مستويات الصفقة مبنية على مؤشر ATR، وليست وعدًا بتحقيق أي هدف.",
  },

  dataQualityLabel: {
    LIVE: "مباشر",
    DEMO: "تجريبي",
    STALE: "غير محدث",
    UNAVAILABLE: "غير متاح",
  },

  signalLevels: {
    entry: "الدخول",
    stopLoss: "وقف الخسارة",
    takeProfit1: "جني الأرباح 1",
    takeProfit2: "جني الأرباح 2",
  },

  strategiesSection: {
    kicker: "الاستراتيجيات",
    heading: "ثلاث قراءات مستقلة، دون اتفاق مفروض",
    description:
      "تقوم كل من متابعة الاتجاه والاختراق والارتداد إلى المتوسط المتحرك بتقييم السوق وفق معاييرها الخاصة — ولا تُطلق الإشارة أعلاه إلا عند اتفاق عدد كافٍ منها فعليًا.",
    viewRanking: "عرض الترتيب التاريخي للاستراتيجيات ←",
  },

  strategyTransparency: {
    risk: "المخاطرة",
  },

  backtestTeaser: {
    kicker: "/backtest-lab",
    heading: "كل استراتيجية، تم اختبارها زمنيًا بالتسلسل",
    description:
      "دون تحيز استباقي ودون انتقاء النتائج. شغّل أي استراتيجية على بيانات تجريبية أو بيانات تاريخية حقيقية لأونصة الذهب مقابل الدولار، واضبط رأس المال والمخاطرة وتكاليف التداول، وشاهد سجل الصفقات كاملًا — وليس مجرد نسبة ربح إجمالية.",
    cta: "افتح مختبر الاختبار الرجعي ←",
  },

  liveDataSection: {
    kicker: "البيانات المباشرة",
    heading: "أسعار حقيقية، موسومة بصدق",
    description:
      "توفر هذه المنصة كلًا من وضع البيانات التجريبية وأسعار حقيقية لأونصة الذهب مقابل الدولار من Twelve Data — يتحكم المفتاح أعلى هذه الصفحة في الوضع النشط. لا تخلط المنصة أبدًا بين الوضعين، ولا تختلق سعرًا عندما تكون البيانات المباشرة غير متاحة أو غير محدثة.",
  },

  liveDataNotice: {
    staleTitle: "بيانات مباشرة غير محدثة",
    staleBody: (updatedAt: string | null) =>
      `آخر تحديث من Twelve Data${updatedAt ? ` (${updatedAt})` : ""} أقدم من المتوقع لسوق مفتوح. قد لا تعكس الأسعار وإشارات الاستراتيجيات أدناه الوضع الحالي — ولن تُوسم بـ"مباشر" حتى يصل تحديث جديد.`,
    liveTitle: "بيانات مباشرة لأونصة الذهب مقابل الدولار",
    liveBody: (updatedAt: string | null) =>
      `سعر فوري حقيقي وشموع حديثة لأونصة الذهب مقابل الدولار من Twelve Data، يتم تحديثها دوريًا — وهي ليست تغذية من وسيط، وليست نصيحة استثمارية، وإشارات الاستراتيجيات أدناه محسوبة مباشرة من هذه البيانات دون أي ضمان للأداء المستقبلي.${updatedAt ? ` آخر تحديث ${updatedAt}.` : ""}`,
  },

  fullAnalysis: {
    kicker: "التحليل الكامل",
    heading: "الجلسة والمخاطرة وترتيب الاستراتيجيات",
  },

  strategyAlignment: {
    title: "التوافق الحالي للسوق",
    aligned: (aligned: number, total: number) => `${aligned} / ${total} متوافقة`,
    note: (source: string) =>
      `يعكس هذا الترتيب مدى قوة توافق شروط كل استراتيجية حاليًا مع ${source}. وهو ليس ترتيبًا للأداء التاريخي وليس ادعاءً بربحية مستقبلية.`,
  },

  strategyCard: {
    signalScore: "درجة الإشارة",
  },

  providerErrorKinds: {
    MISSING_API_KEY: "مفتاح API مفقود أو غير صالح",
    RATE_LIMITED: "تم تجاوز حد الطلبات",
    NETWORK_ERROR: "خطأ في الشبكة",
    INVALID_RESPONSE: "استجابة غير صالحة من المزود",
    UNSUPPORTED_TIMEFRAME: "الإطار الزمني غير متاح",
    INVALID_DATE_RANGE: "نطاق تاريخ غير صالح",
    NO_DATA: "لم يتم إرجاع بيانات",
  },

  providerError: {
    liveTitle: "البيانات المباشرة غير متاحة",
    liveHint: "لا يتم التراجع تلقائيًا إلى البيانات التجريبية — بدّل إلى البيانات التجريبية أعلاه إذا رغبت في متابعة الاستكشاف بشموع محاكاة بدلًا من ذلك.",
    historicalTitle: "البيانات التاريخية الحقيقية غير متاحة",
    historicalHint: "لا يتم التراجع تلقائيًا إلى البيانات التجريبية — بدّل مصدر البيانات إلى الوضع التجريبي أدناه إذا رغبت في متابعة الاستكشاف بشموع محاكاة بدلًا من ذلك.",
  },

  chart: {
    title: "مخطط الذهب مقابل الدولار",
    liveSubtitle: "بيانات مباشرة · Twelve Data",
    demoSubtitle: "بيانات تجريبية · غير لحظية",
    disabledTimeframeHint: "يتطلب بيانات تجريبية بدقة أعلى (غير متاحة بعد)",
    insufficientData: "بيانات سوق غير كافية لعرض المخطط.",
    entryShort: "الدخول",
    slShort: "وقف",
    tp1Short: "هدف 1",
    tp2Short: "هدف 2",
    ariaLabel: (sourceWord: string, timeframe: string) => `مخطط سعر ${sourceWord} لأونصة الذهب مقابل الدولار، الإطار الزمني ${timeframe}`,
    liveWord: "مباشر",
    demoWord: "تجريبي",
  },

  footer: {
    disclaimer:
      "توفر GOLD.SIGNALS كلًا من وضع البيانات التجريبية (شموع محاكاة حتمية لأونصة الذهب مقابل الدولار) ووضع البيانات المباشرة (أسعار حقيقية لأونصة الذهب مقابل الدولار من Twelve Data) — وتوضح كل صفحة بجلاء أيهما نشط. المنصة ليست تغذية من وسيط. المعلومات لأغراض تعليمية وتحليلية فقط وليست نصيحة مالية.",
  },

  strategiesPage: {
    kicker: "متقدم · الاستراتيجيات",
    title: "ترتيب الاستراتيجيات",
    introBeforeLink: "مرتبة حسب الأداء ",
    introHistorical: "التاريخي",
    introMiddle: " من الاختبارات الرجعية التجريبية — وهو مفهوم مختلف تمامًا عن ",
    introLink: "التوافق الحالي للسوق",
    introAfterLink: " في الصفحة الرئيسية، والذي يقيس التوافق مع ظروف اليوم فقط ولا يحمل أي دلالة على النتائج السابقة. لا تخلط أبدًا بين الاثنين.",
    assumptions: (params: {
      timeframe: string;
      capital: string;
      riskPct: number;
      spread: string;
      slippage: string;
      commission: string;
      minTrades: number;
    }) =>
      `تم اختبار جميع الاستراتيجيات وفق افتراضات موحدة: الإطار الزمني ${params.timeframe}، رأس مال ${params.capital}$، مخاطرة ${params.riskPct}% لكل صفقة، سبريد ${params.spread}$/أونصة، انزلاق سعري ${params.slippage}$/أونصة، عمولة ${params.commission}$/صفقة. يُشترط حد أدنى ${params.minTrades} صفقات قبل عرض حالة مرتبة بدلًا من "عينة غير كافية".`,
    footerBeforeLink: "هل تريد تفاصيل كل صفقة، أو منحنى الأرباح، أو تغيير افتراضات رأس المال والتكاليف؟ افتح ",
    footerLink: "مختبر الاختبار الرجعي",
    footerAfterLink: ".",
  },

  strategyRankingTable: {
    rank: "#",
    strategy: "الاستراتيجية",
    historicalScore: "الدرجة التاريخية",
    winRate: "نسبة الفوز",
    profitFactor: "عامل الربح",
    expectancy: "القيمة المتوقعة",
    maxDrawdown: "أقصى تراجع",
    trades: "الصفقات",
    status: "الحالة",
  },

  backtestLabPage: {
    kicker: "متقدم · مختبر الاختبار الرجعي",
    title: "مختبر الاختبار الرجعي",
    intro:
      "يحاكي الاستراتيجية زمنيًا بالتسلسل، دون تحيز استباقي، ويعرض بالضبط ما حدث — دون معايير محسّنة ودون انتقاء للنتائج.",
    performanceSummary: "ملخص الأداء",
    summaryLine: (strategyName: string, timeframe: string, candleCount: string) =>
      `${strategyName} · ${timeframe} · ${candleCount} شمعة`,
    historicalScoreBadge: (score: string, status: string) => `الدرجة التاريخية: ${score} (${status})`,
    dataQuality: "جودة البيانات",
    equityCurve: "منحنى الأرباح",
    tradeHistory: "سجل الصفقات",
    byRegime: "الأداء حسب نمط السوق",
    bySession: "الأداء حسب جلسة التداول",
    assumptionsTitle: "الافتراضات وقابلية إعادة الإنتاج",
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
      `مصدر البيانات: ${params.dataSourceLabel}${params.dateRange ? ` · ${params.dateRange}` : ""}. صفقة واحدة مفتوحة في كل مرة، دون رافعة مالية. يُفترض أن الشمعة التي تلامس وقف الخسارة وهدف الربح معًا تصيب وقف الخسارة أولًا (افتراض متحفظ). سبريد ${params.spread}$/أونصة، انزلاق سعري ${params.slippage}$/أونصة، عمولة ${params.commission}$/صفقة، هدف جني الأرباح ${params.tpTarget}، رأس مال ابتدائي ${params.capital}$، مخاطرة ${params.riskPct}% لكل صفقة.`,
    historicalDisclaimer: "هذا اختبار رجعي تاريخي افتراضي، وليس نتيجة مباشرة أو تنبؤًا أو ضمانًا للأداء المستقبلي.",
    demoDisclaimer: "هذا اختبار رجعي تجريبي وليس ممثلًا لأداء السوق المباشر.",
    sessionCaveat:
      "يعتمد تصنيف الجلسة على دالة حتمية لساعة التوقيت العالمي المنسق (UTC). ونظرًا للجدول الزمني التجريبي الاصطناعي الحالي، لا تتوافق الطوابع الزمنية مع الجلسات التقويمية الحقيقية بأي معنى فعلي في السوق، لذا تُظهر النتائج هنا آلية العمل وليس سلوك الجلسات الحقيقي.",
  },

  demoBacktestNotice: {
    title: "اختبار رجعي تجريبي",
    body: "تمت المحاكاة على شموع تجريبية حتمية لأونصة الذهب مقابل الدولار — وليست بيانات سوق تاريخية حقيقية. النتائج افتراضية، وليست ممثلة لأداء السوق المباشر، ولا تضمن نتائج مستقبلية.",
  },

  historicalBacktestNotice: {
    title: "اختبار رجعي تاريخي لأونصة الذهب مقابل الدولار",
    body: "تمت المحاكاة على شموع فورية تاريخية حقيقية لأونصة الذهب مقابل الدولار من Twelve Data — وهي ليست بيانات مباشرة، وليست تنبؤًا، وليست ضمانًا لنتائج مستقبلية. قد تختلف الأسعار والسبريد والطوابع الزمنية وبناء الشموع قليلًا بين المزودين والوسطاء، لذا تعتمد النتائج على مصدر البيانات المختار.",
  },

  dataQualityPanel: {
    title: "جودة البيانات",
    symbol: "الرمز",
    timeframe: "الإطار الزمني",
    coverage: "التغطية",
    candles: "الشموع",
    missingIntervals: "الفترات المفقودة",
    duplicates: "التكرارات",
    invalidCandles: "الشموع غير الصالحة",
    footnote:
      "تُحصى الشموع المفقودة والصفوف غير الصالحة، ولا تُختلق أو تُملأ أبدًا. قد تختلف الأسعار والسبريد والطوابع الزمنية وبناء الشموع قليلًا بين مزودي البيانات والوسطاء — تعتمد نتائج الاختبار الرجعي على مصدر البيانات المختار.",
  },

  performanceSummary: {
    insufficientTitle: "بيانات غير كافية",
    insufficientBody:
      "لم يتم توليد أي صفقات وفق هذا الإعداد على مجموعة البيانات التجريبية. جرّب استراتيجية أو إطارًا زمنيًا مختلفًا — فقد تكون سلسلة الشموع الأساسية قصيرة جدًا أو مسطحة جدًا لتحقق شروط هذه الاستراتيجية.",
    totalTrades: "إجمالي الصفقات",
    winRate: "نسبة الفوز",
    profitFactor: "عامل الربح",
    expectancy: "القيمة المتوقعة ($)",
    averageR: "متوسط R",
    netReturn: "صافي العائد",
    maxDrawdown: "أقصى تراجع",
    netProfit: "صافي الربح",
    sampleWarning: (trades: number, minimum: number) =>
      `حجم العينة (${trades} صفقة) أقل من الحد الأدنى البالغ ${minimum} صفقة المعتمد للترتيب — تعامل مع هذه الأرقام كتوضيحية، لا كدليل موثوق.`,
    winning: "الرابحة",
    losing: "الخاسرة",
    bestTrade: "أفضل صفقة",
    worstTrade: "أسوأ صفقة",
    winningStreak: "سلسلة الفوز",
    losingStreak: "سلسلة الخسارة",
    initialCapital: "رأس المال الابتدائي",
    finalCapital: "رأس المال النهائي",
  },

  equityCurveChart: {
    notEnoughTrades: "لا توجد صفقات كافية لرسم منحنى الأرباح.",
    ariaLabel: "منحنى أرباح الاختبار الرجعي",
  },

  tradeHistoryTable: {
    showingRecent: (shown: number, total: number) => `عرض أحدث ${shown} من أصل ${total} صفقة.`,
    noTrades: "لا توجد صفقات لعرضها.",
    date: "التاريخ",
    strategy: "الاستراتيجية",
    direction: "الاتجاه",
    entry: "الدخول",
    exit: "الخروج",
    sl: "وقف",
    tp: "هدف",
    r: "R",
    pnl: "الربح/الخسارة",
    result: "النتيجة",
    exitReason: "سبب الخروج",
    exitReasons: {
      TP1: "هدف 1",
      TP2: "هدف 2",
      STOP_LOSS: "وقف الخسارة",
      SIGNAL_INVALIDATED: "إشارة مُبطَلة",
      END_OF_DATA: "نهاية البيانات",
    },
  },

  breakdownTable: {
    noTradesYet: "لا توجد صفقات لتحليلها بعد.",
    segment: "الفئة",
    trades: "الصفقات",
    winRate: "نسبة الفوز",
    profitFactor: "عامل الربح",
    avgR: "متوسط R",
    maxDD: "أقصى تراجع",
  },

  backtestConfigForm: {
    kicker: "إعداد الاختبار الرجعي",
    demoData: "بيانات تجريبية",
    realHistoricalData: "بيانات تاريخية حقيقية",
    requiresKey: "تتطلب البيانات التاريخية الحقيقية إعداد TWELVE_DATA_API_KEY على الخادم.",
    startDate: "تاريخ البداية",
    endDate: "تاريخ النهاية",
    strategy: "الاستراتيجية",
    timeframe: "الإطار الزمني",
    takeProfitTarget: "هدف جني الأرباح",
    initialCapital: "رأس المال الابتدائي ($)",
    riskPerTrade: "المخاطرة لكل صفقة (%)",
    spread: "السبريد ($/أونصة)",
    slippage: "الانزلاق السعري ($/أونصة)",
    commission: "العمولة ($/صفقة)",
    runBacktest: "تشغيل الاختبار الرجعي",
    footnote:
      "تدعم البيانات التجريبية الأطر الزمنية 1H / 4H / 1D فقط (تُستخدم 1H كبديل لغيرها). التكاليف صفر افتراضيًا ولا تُخفى أبدًا — اضبط السبريد والانزلاق والعمولة أعلاه لنمذجة افتراضات واقعية.",
  },

  loading: {
    dashboard: "جارٍ تحميل لوحة المعلومات",
    strategies: "جارٍ تحميل ترتيب الاستراتيجيات",
    backtest: "جارٍ تحميل مختبر الاختبار الرجعي",
  },
};
