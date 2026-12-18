import type { Locale, Region } from "@/types/weather";

export interface Translations {
  appName: string;
  appTagline: string;
  searchPlaceholder: string;
  searching: string;
  noSearchResults: string;
  compareCities: string;
  backToDashboard: string;
  majorCitiesHeading: string;
  showMoreCities: string;
  showLessCities: string;
  searchHintText: string;
  searchHintCta: string;
  regionAll: string;
  regions: Record<Region, string>;
  sortLabel: string;
  sortCleanest: string;
  sortMostPolluted: string;
  sortWarmest: string;
  sortColdest: string;
  sortName: string;
  favoritesOnly: string;
  nationalOverview: string;
  cleanestAir: string;
  highestAqi: string;
  nationalAvgTemp: string;
  monitoredCities: string;
  usAqi: string;
  euAqi: string;
  feelsLike: string;
  humidity: string;
  wind: string;
  uvIndex: string;
  precipitation: string;
  cloudCover: string;
  hourlyForecast: string;
  hourlySubtitle: string;
  pollutantBreakdown: string;
  pollutantSubtitle: string;
  whoLimit: string;
  sevenDayOutlook: string;
  aiAdvisorTitle: string;
  aiPowered: string;
  ruleBased: string;
  outdoorScore: string;
  healthAdvisory: string;
  commuteAndGear: string;
  airQualityOutlook: string;
  loadingAdvisory: string;
  refreshAdvisory: string;
  compareTitle: string;
  compareSubtitle: string;
  cityA: string;
  cityB: string;
  cleanerAir: string;
  warmerWeather: string;
  tie: string;
  tempDelta: string;
  aqiDelta: string;
  pollutantComparison: string;
  staleBanner: string;
  errorLoading: string;
  retry: string;
  updatedAt: string;
  dataSourceNote: string;
  viewDetails: string;
  addToFavorites: string;
  removeFromFavorites: string;
  safe: string;
  elevated: string;
  exceeded: string;
  tempLabel: string;
  precipProbLabel: string;
  footerBuiltBy: string;
  footerDataAttribution: string;
  footerPortfolioLabel: string;
  installApp: string;
  appInstalled: string;
  loadingCity: string;
  loadingWeatherTitle: string;
  loadingWeatherSubtitle: string;
  cityErrorTitle: string;
  cityErrorSubtitle: string;
  customizePhoto: string;
  customPhotoTitle: string;
  customPhotoUrlLabel: string;
  customPhotoUrlPlaceholder: string;
  customPhotoUploadLabel: string;
  savePhoto: string;
  resetPhoto: string;
  cancel: string;
  countryName: string;
}

const EN: Translations = {
  appName: "AtlasAir Morocco",
  appTagline: "Morocco Weather & Air Quality Intelligence",
  searchPlaceholder: "Search any Moroccan city, town, or village...",
  searching: "Searching Morocco...",
  noSearchResults: "No Moroccan locations matched your search.",
  compareCities: "Compare Cities",
  backToDashboard: "Major Moroccan Cities",
  majorCitiesHeading: "Major Moroccan Cities",
  showMoreCities: "Show More Cities",
  showLessCities: "Show Less",
  searchHintText:
    "Looking for another town or village? Search anywhere in Morocco (Bouznika, Merzouga, Beni Mellal, Chefchaouen…)",
  searchHintCta: "Search Any City",
  regionAll: "All Regions",
  regions: {
    Atlantic: "Atlantic",
    Mediterranean: "Mediterranean",
    Imperial: "Imperial Cities",
    Atlas: "Atlas",
    Sahara: "Sahara",
  },
  sortLabel: "Sort",
  sortCleanest: "Cleanest Air (AQI ↑)",
  sortMostPolluted: "Highest AQI (↓)",
  sortWarmest: "Warmest (↓)",
  sortColdest: "Coldest (↑)",
  sortName: "Alphabetical (A–Z)",
  favoritesOnly: "Saved",
  nationalOverview: "Morocco Atmospheric Snapshot",
  cleanestAir: "Cleanest Air",
  highestAqi: "Highest AQI",
  nationalAvgTemp: "National Mean",
  monitoredCities: "Stations Live",
  usAqi: "US AQI",
  euAqi: "EU AQI",
  feelsLike: "Feels like",
  humidity: "Humidity",
  wind: "Wind",
  uvIndex: "UV Index",
  precipitation: "Precipitation",
  cloudCover: "Cloud Cover",
  hourlyForecast: "24-Hour Temperature & Precipitation",
  hourlySubtitle: "Interactive hourly meteorological trend",
  pollutantBreakdown: "Pollutants vs. WHO 24h Guidelines",
  pollutantSubtitle:
    "Measured concentration (µg/m³) against WHO safe reference limits",
  whoLimit: "WHO limit",
  sevenDayOutlook: "7-Day Outlook",
  aiAdvisorTitle: "Environmental & Health Advisor",
  aiPowered: "AI Powered",
  ruleBased: "Rule-Based Analysis",
  outdoorScore: "Outdoor Score",
  healthAdvisory: "Health & Sensitive Groups",
  commuteAndGear: "Commute & Local Gear",
  airQualityOutlook: "24h Air Quality Outlook",
  loadingAdvisory: "Analyzing atmospheric & pollutant data...",
  refreshAdvisory: "Refresh",
  compareTitle: "Side-by-Side City Comparison",
  compareSubtitle:
    "Compare live weather, AQI deltas, and pollutant loads across any two Moroccan cities.",
  cityA: "First City",
  cityB: "Second City",
  cleanerAir: "Cleaner Air",
  warmerWeather: "Warmer Weather",
  tie: "Equal",
  tempDelta: "Temperature Delta",
  aqiDelta: "US AQI Delta",
  pollutantComparison: "Pollutant Concentration Comparison (µg/m³)",
  staleBanner: "Showing cached telemetry while live upstream reconnects.",
  errorLoading: "Unable to load live atmospheric data right now.",
  retry: "Retry",
  updatedAt: "Updated",
  dataSourceNote: "Live telemetry via Open-Meteo · WHO 2021 Air Quality Guidelines",
  viewDetails: "Inspect telemetry",
  addToFavorites: "Bookmark city",
  removeFromFavorites: "Remove bookmark",
  safe: "Within WHO limit",
  elevated: "Near WHO limit",
  exceeded: "Above WHO limit",
  tempLabel: "Temperature",
  precipProbLabel: "Precip. Prob.",
  footerBuiltBy: "Designed & Built by",
  footerDataAttribution:
    "Weather & air quality telemetry via Open-Meteo · WHO 2021 Guidelines",
  footerPortfolioLabel: "Portfolio",
  installApp: "Install App",
  appInstalled: "App Installed",
  loadingCity: "Loading…",
  loadingWeatherTitle: "Loading live Moroccan telemetry…",
  loadingWeatherSubtitle: "Syncing weather, WHO air quality & 7-day forecast",
  cityErrorTitle: "Unable to load telemetry",
  cityErrorSubtitle:
    "The live weather service timed out or is temporarily unavailable. Please try again.",
  customizePhoto: "Customize Photo",
  customPhotoTitle: "Customize City Backdrop",
  customPhotoUrlLabel: "Image URL (https://…)",
  customPhotoUrlPlaceholder: "https://example.com/morocco-photo.jpg",
  customPhotoUploadLabel: "Or choose an image from your device",
  savePhoto: "Apply Photo",
  resetPhoto: "Reset Default Photo",
  cancel: "Cancel",
  countryName: "Morocco",
};

const FR: Translations = {
  appName: "AtlasAir Maroc",
  appTagline: "Météo & Qualité de l'Air — Maroc",
  searchPlaceholder: "Rechercher une ville ou village au Maroc...",
  searching: "Recherche au Maroc...",
  noSearchResults: "Aucun lieu au Maroc ne correspond à votre recherche.",
  compareCities: "Comparer deux villes",
  backToDashboard: "Grandes villes du Maroc",
  majorCitiesHeading: "Grandes villes du Maroc",
  showMoreCities: "Afficher plus de villes",
  showLessCities: "Afficher moins",
  searchHintText:
    "Vous cherchez une autre ville ou village ? Recherchez partout au Maroc (Bouznika, Merzouga, Béni Mellal, Chefchaouen…)",
  searchHintCta: "Rechercher une ville",
  regionAll: "Toutes les régions",
  regions: {
    Atlantic: "Atlantique",
    Mediterranean: "Méditerranée",
    Imperial: "Villes Impériales",
    Atlas: "Atlas",
    Sahara: "Sahara",
  },
  sortLabel: "Trier",
  sortCleanest: "Air le plus pur (AQI ↑)",
  sortMostPolluted: "AQI le plus élevé (↓)",
  sortWarmest: "Plus chaud (↓)",
  sortColdest: "Plus froid (↑)",
  sortName: "Alphabétique (A–Z)",
  favoritesOnly: "Favoris",
  nationalOverview: "Aperçu atmosphérique du Maroc",
  cleanestAir: "Air le plus pur",
  highestAqi: "AQI le plus élevé",
  nationalAvgTemp: "Moyenne nationale",
  monitoredCities: "Stations actives",
  usAqi: "AQI US",
  euAqi: "AQI UE",
  feelsLike: "Ressenti",
  humidity: "Humidité",
  wind: "Vent",
  uvIndex: "Indice UV",
  precipitation: "Précipitations",
  cloudCover: "Couverture nuageuse",
  hourlyForecast: "Température et précipitations (24 h)",
  hourlySubtitle: "Tendance météorologique horaire interactive",
  pollutantBreakdown: "Polluants vs seuils OMS (24 h)",
  pollutantSubtitle:
    "Concentrations mesurées (µg/m³) par rapport aux limites OMS",
  whoLimit: "Seuil OMS",
  sevenDayOutlook: "Prévisions sur 7 jours",
  aiAdvisorTitle: "Conseiller Environnement & Santé",
  aiPowered: "Propulsé par IA",
  ruleBased: "Analyse par règles",
  outdoorScore: "Indice extérieur",
  healthAdvisory: "Santé & groupes sensibles",
  commuteAndGear: "Déplacements & tenue",
  airQualityOutlook: "Tendance qualité de l'air (24 h)",
  loadingAdvisory: "Analyse des données atmosphériques...",
  refreshAdvisory: "Actualiser",
  compareTitle: "Comparaison côte à côte",
  compareSubtitle:
    "Comparez la météo en direct, les écarts d'AQI et les polluants entre deux villes marocaines.",
  cityA: "Première ville",
  cityB: "Deuxième ville",
  cleanerAir: "Air plus pur",
  warmerWeather: "Plus chaud",
  tie: "Égalité",
  tempDelta: "Écart de température",
  aqiDelta: "Écart d'AQI US",
  pollutantComparison: "Comparaison des polluants (µg/m³)",
  staleBanner:
    "Affichage des données en cache pendant la reconnexion au flux en direct.",
  errorLoading: "Impossible de charger les données atmosphériques pour le moment.",
  retry: "Réessayer",
  updatedAt: "Mis à jour",
  dataSourceNote: "Données en direct Open-Meteo · Lignes directrices OMS 2021",
  viewDetails: "Voir la télémétrie",
  addToFavorites: "Ajouter aux favoris",
  removeFromFavorites: "Retirer des favoris",
  safe: "Sous le seuil OMS",
  elevated: "Proche du seuil OMS",
  exceeded: "Au-dessus du seuil OMS",
  tempLabel: "Température",
  precipProbLabel: "Prob. précip.",
  footerBuiltBy: "Conçu et développé par",
  footerDataAttribution:
    "Données météo et qualité de l'air par Open-Meteo · Lignes directrices OMS 2021",
  footerPortfolioLabel: "Portfolio",
  installApp: "Installer l'app",
  appInstalled: "App installée",
  loadingCity: "Chargement…",
  loadingWeatherTitle: "Chargement des données du Maroc…",
  loadingWeatherSubtitle:
    "Synchronisation météo, qualité de l'air OMS et prévisions 7 jours",
  cityErrorTitle: "Impossible de charger les données",
  cityErrorSubtitle:
    "Le service météo a expiré ou est temporairement indisponible. Veuillez réessayer.",
  customizePhoto: "Personnaliser la photo",
  customPhotoTitle: "Personnaliser l'arrière-plan",
  customPhotoUrlLabel: "URL de l'image (https://…)",
  customPhotoUrlPlaceholder: "https://exemple.com/photo-maroc.jpg",
  customPhotoUploadLabel: "Ou importer une image depuis votre appareil",
  savePhoto: "Appliquer",
  resetPhoto: "Réinitialiser la photo",
  cancel: "Annuler",
  countryName: "Maroc",
};

const AR: Translations = {
  appName: "أطلس إير المغرب",
  appTagline: "الطقس وجودة الهواء المباشرة — المغرب",
  searchPlaceholder: "ابحث عن أي مدينة أو قرية في المغرب...",
  searching: "جارٍ البحث في المغرب...",
  noSearchResults: "لم يتم العثور على أي موقع مغربي يطابق بحثك.",
  compareCities: "مقارنة مدينتين",
  backToDashboard: "المدن المغربية الكبرى",
  majorCitiesHeading: "المدن المغربية الكبرى",
  showMoreCities: "عرض المزيد من المدن",
  showLessCities: "عرض أقل",
  searchHintText:
    "تبحث عن مدينة أو بلدة أو قرية أخرى؟ ابحث في أي مكان بالمغرب (بوزنيقة، مرزوقة، بني ملال، شفشاون…)",
  searchHintCta: "ابحث عن أي مدينة",
  regionAll: "كل الجهات",
  regions: {
    Atlantic: "الأطلسي",
    Mediterranean: "المتوسطي",
    Imperial: "المدن الإمبراطورية",
    Atlas: "الأطلس",
    Sahara: "الصحراء",
  },
  sortLabel: "ترتيب",
  sortCleanest: "أنقى هواء (AQI ↑)",
  sortMostPolluted: "أعلى مؤشر تلوث (↓)",
  sortWarmest: "الأكثر دفئاً (↓)",
  sortColdest: "الأكثر برودة (↑)",
  sortName: "ترتيب أبجدي",
  favoritesOnly: "المفضلة",
  nationalOverview: "نظرة جوية عامة على المغرب",
  cleanestAir: "أنقى هواء",
  highestAqi: "أعلى مؤشر AQI",
  nationalAvgTemp: "المعدل الوطني",
  monitoredCities: "محطة نشطة",
  usAqi: "مؤشر AQI الأمريكي",
  euAqi: "المؤشر الأوروبي",
  feelsLike: "الإحساس",
  humidity: "الرطوبة",
  wind: "الرياح",
  uvIndex: "الأشعة فوق البنفسجية",
  precipitation: "التساقطات",
  cloudCover: "الغطاء السحابي",
  hourlyForecast: "الحرارة والتساقطات خلال 24 ساعة",
  hourlySubtitle: "تطور الأحوال الجوية ساعة بساعة",
  pollutantBreakdown: "الملوثات مقارنة بمعايير منظمة الصحة العالمية",
  pollutantSubtitle:
    "التركيزات المقاسة (µg/m³) مقابل الحدود الآمنة لمنظمة الصحة العالمية (24 ساعة)",
  whoLimit: "حد منظمة الصحة",
  sevenDayOutlook: "توقعات 7 أيام",
  aiAdvisorTitle: "مستشار البيئة والصحة",
  aiPowered: "مدعوم بالذكاء الاصطناعي",
  ruleBased: "تحليل علمي بالقواعد",
  outdoorScore: "مؤشر الخروج",
  healthAdvisory: "الصحة والفئات الحساسة",
  commuteAndGear: "التنقل واللباس المناسب",
  airQualityOutlook: "توقعات جودة الهواء (24 ساعة)",
  loadingAdvisory: "جارٍ تحليل بيانات الطقس والملوثات...",
  refreshAdvisory: "تحديث",
  compareTitle: "مقارنة مدينتين جنباً إلى جنب",
  compareSubtitle:
    "قارن الطقس المباشر وفوارق جودة الهواء والملوثات بين أي مدينتين مغربيتين.",
  cityA: "المدينة الأولى",
  cityB: "المدينة الثانية",
  cleanerAir: "هواء أنقى",
  warmerWeather: "طقس أدفأ",
  tie: "متساويان",
  tempDelta: "فارق الحرارة",
  aqiDelta: "فارق مؤشر AQI",
  pollutantComparison: "مقارنة تركيز الملوثات (µg/m³)",
  staleBanner: "يتم عرض بيانات مخزنة مؤقتاً ريثما يتم تحديث الاتصال المباشر.",
  errorLoading: "تعذر تحميل بيانات الطقس المباشرة حالياً.",
  retry: "إعادة المحاولة",
  updatedAt: "آخر تحديث",
  dataSourceNote:
    "بيانات مباشرة عبر Open-Meteo · إرشادات منظمة الصحة العالمية 2021",
  viewDetails: "استعراض البيانات",
  addToFavorites: "حفظ في المفضلة",
  removeFromFavorites: "إزالة من المفضلة",
  safe: "ضمن حد منظمة الصحة",
  elevated: "قريب من الحد",
  exceeded: "يتجاوز حد منظمة الصحة",
  tempLabel: "الحرارة",
  precipProbLabel: "احتمال المطر",
  footerBuiltBy: "تصميم وتطوير",
  footerDataAttribution:
    "بيانات الطقس وجودة الهواء عبر Open-Meteo · معايير منظمة الصحة العالمية 2021",
  footerPortfolioLabel: "المعرض",
  installApp: "تثبيت التطبيق",
  appInstalled: "تم التثبيت",
  loadingCity: "جارٍ التحميل…",
  loadingWeatherTitle: "جارٍ تحميل بيانات الطقس المغربية…",
  loadingWeatherSubtitle:
    "مزامنة الطقس وجودة الهواء وتوقعات 7 أيام",
  cityErrorTitle: "تعذر تحميل البيانات",
  cityErrorSubtitle:
    "انتهت مهلة الاتصال بخدمة الطقس أو أنها غير متاحة مؤقتاً. يرجى المحاولة مجدداً.",
  customizePhoto: "تخصيص الصورة",
  customPhotoTitle: "تخصيص خلفية المدينة",
  customPhotoUrlLabel: "رابط الصورة (https://…)",
  customPhotoUrlPlaceholder: "https://example.com/morocco-photo.jpg",
  customPhotoUploadLabel: "أو اختر صورة من جهازك",
  savePhoto: "تطبيق الصورة",
  resetPhoto: "استعادة الصورة الافتراضية",
  cancel: "إلغاء",
  countryName: "المغرب",
};

export const ALL_TRANSLATIONS: Record<Locale, Translations> = {
  en: EN,
  fr: FR,
  ar: AR,
};

export function getTranslations(locale: Locale): Translations {
  return ALL_TRANSLATIONS[locale];
}
