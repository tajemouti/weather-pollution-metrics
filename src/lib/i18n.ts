import type { Locale, Region } from "@/types/weather";

export interface Translations {
  appName: string;
  appTagline: string;
  searchPlaceholder: string;
  searching: string;
  noSearchResults: string;
  compareCities: string;
  backToDashboard: string;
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
}

const EN: Translations = {
  appName: "AeroNorth Canada",
  appTagline: "Real-Time Canadian Weather & Air Quality Intelligence",
  searchPlaceholder: "Search any Canadian city or town...",
  searching: "Searching Canada...",
  noSearchResults: "No Canadian locations matched your search.",
  compareCities: "Compare Cities",
  backToDashboard: "All Canadian Cities",
  regionAll: "All Regions",
  regions: {
    West: "West",
    Prairies: "Prairies",
    Central: "Central",
    Atlantic: "Atlantic",
    North: "North",
  },
  sortLabel: "Sort",
  sortCleanest: "Cleanest Air (AQI ↑)",
  sortMostPolluted: "Highest AQI (↓)",
  sortWarmest: "Warmest (↓)",
  sortColdest: "Coldest (↑)",
  sortName: "Alphabetical (A–Z)",
  favoritesOnly: "Saved",
  nationalOverview: "Canada Atmospheric Snapshot",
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
  pollutantSubtitle: "Measured concentration (µg/m³) against WHO safe reference limits",
  whoLimit: "WHO limit",
  sevenDayOutlook: "7-Day Outlook",
  aiAdvisorTitle: "Environmental & Health Advisor",
  aiPowered: "AI Powered",
  ruleBased: "Rule-Based Analysis",
  outdoorScore: "Outdoor Score",
  healthAdvisory: "Health & Sensitive Groups",
  commuteAndGear: "Commute & Canadian Gear",
  airQualityOutlook: "24h Air Quality Outlook",
  loadingAdvisory: "Analyzing atmospheric & pollutant data...",
  refreshAdvisory: "Refresh",
  compareTitle: "Side-by-Side City Comparison",
  compareSubtitle: "Compare live weather, AQI deltas, and pollutant loads across any two Canadian cities.",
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
  footerDataAttribution: "Weather & air quality telemetry via Open-Meteo · WHO 2021 Guidelines",
  footerPortfolioLabel: "Portfolio",
  installApp: "Install App",
  appInstalled: "App Installed",
  loadingCity: "Loading…",
  loadingWeatherTitle: "Loading live Canadian telemetry…",
  loadingWeatherSubtitle: "Syncing weather, WHO air quality & 7-day forecast",
  cityErrorTitle: "Unable to load telemetry",
  cityErrorSubtitle: "The live weather service timed out or is temporarily unavailable. Please try again.",
};

const FR: Translations = {
  appName: "AeroNorth Canada",
  appTagline: "Intelligence Météo & Qualité de l'Air au Canada",
  searchPlaceholder: "Rechercher une ville ou municipalité canadienne...",
  searching: "Recherche au Canada...",
  noSearchResults: "Aucun lieu canadien ne correspond à votre recherche.",
  compareCities: "Comparer deux villes",
  backToDashboard: "Toutes les villes",
  regionAll: "Toutes les régions",
  regions: {
    West: "Ouest",
    Prairies: "Prairies",
    Central: "Centre",
    Atlantic: "Atlantique",
    North: "Nord",
  },
  sortLabel: "Trier",
  sortCleanest: "Air le plus pur (AQI ↑)",
  sortMostPolluted: "AQI le plus élevé (↓)",
  sortWarmest: "Plus chaud (↓)",
  sortColdest: "Plus froid (↑)",
  sortName: "Alphabétique (A–Z)",
  favoritesOnly: "Favoris",
  nationalOverview: "Aperçu atmosphérique du Canada",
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
  pollutantSubtitle: "Concentrations mesurées (µg/m³) par rapport aux limites OMS",
  whoLimit: "Seuil OMS",
  sevenDayOutlook: "Prévisions sur 7 jours",
  aiAdvisorTitle: "Conseiller Environnement & Santé",
  aiPowered: "Propulsé par IA",
  ruleBased: "Analyse par règles",
  outdoorScore: "Indice extérieur",
  healthAdvisory: "Santé & groupes sensibles",
  commuteAndGear: "Déplacements & équipement",
  airQualityOutlook: "Tendance qualité de l'air (24 h)",
  loadingAdvisory: "Analyse des données atmosphériques...",
  refreshAdvisory: "Actualiser",
  compareTitle: "Comparaison côte à côte",
  compareSubtitle: "Comparez la météo en direct, les écarts d'AQI et les polluants entre deux villes canadiennes.",
  cityA: "Première ville",
  cityB: "Deuxième ville",
  cleanerAir: "Air plus pur",
  warmerWeather: "Plus chaud",
  tie: "Égalité",
  tempDelta: "Écart de température",
  aqiDelta: "Écart d'AQI US",
  pollutantComparison: "Comparaison des polluants (µg/m³)",
  staleBanner: "Affichage des données en cache pendant la reconnexion au flux en direct.",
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
  footerDataAttribution: "Données météo et qualité de l'air par Open-Meteo · Lignes directrices OMS 2021",
  footerPortfolioLabel: "Portfolio",
  installApp: "Installer l'app",
  appInstalled: "App installée",
  loadingCity: "Chargement…",
  loadingWeatherTitle: "Chargement des données canadiennes…",
  loadingWeatherSubtitle: "Synchronisation météo, qualité de l'air OMS et prévisions 7 jours",
  cityErrorTitle: "Impossible de charger les données",
  cityErrorSubtitle: "Le service météo a expiré ou est temporairement indisponible. Veuillez réessayer.",
};

export function getTranslations(locale: Locale): Translations {
  return locale === "fr" ? FR : EN;
}
