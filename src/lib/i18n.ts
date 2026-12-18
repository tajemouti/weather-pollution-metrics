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
  remainingLabel: string;
  nearMe: string;
  locating: string;
  nearMeDenied: string;
  nearMeOutsideMorocco: string;
  jumpToRabat: string;
  pinnedFavoritesTitle: string;
  unpinCity: string;
  mapTitle: string;
  mapSubtitle: string;
  mapToggleShow: string;
  mapToggleHide: string;
  mapLayerTemp: string;
  mapLayerAqi: string;
  mapOpenForecast: string;
  cherguiUvTitle: string;
  cherguiDustLabel: string;
  uvSafetyLabel: string;
  peakSunWindow: string;
  dustAlertPill: string;
  uvAlertPill: string;
  coastalWindTitle: string;
  windGusts: string;
  windDirection: string;
  coastalFeel: string;
  solarArcTitle: string;
  sunrise: string;
  sunset: string;
  daylightDuration: string;
  morningGoldenHour: string;
  eveningGoldenHour: string;
  belowHorizon: string;
  travelVerdictTitle: string;
  compareSearchPlaceholder: string;
  popularCities: string;
  swapCities: string;
  sevenDayComparison: string;
  breezierCity: string;
  extremesWarmest: string;
  extremesCoolest: string;
  extremesCleanest: string;
  extremesWindiest: string;
  activityPlannerTitle: string;
  activityPlannerSubtitle: string;
  activityRun: string;
  activityWalk: string;
  activityVentilation: string;
  activityBeach: string;
  activityStargazing: string;
  suitabilityIdeal: string;
  suitabilityGood: string;
  suitabilityCaution: string;
  hourlyComfortBarLabel: string;
  lifestyleTitle: string;
  lifestyleOutfit: string;
  lifestyleSleep: string;
  lifestyleLaundry: string;
  lifestyleCarWash: string;
  roadTripNav: string;
  roadTripTitle: string;
  roadTripSubtitle: string;
  roadTripOrigin: string;
  roadTripDestination: string;
  roadTripPresets: string;
  roadTripEstimatedDist: string;
  roadTripDrivingAdvisory: string;
  roadTripLoading: string;
  shareCardBtn: string;
  shareCardTitle: string;
  downloadPng: string;
  shareAction: string;
  copiedToast: string;
  drawerMenuLabel: string;
  drawerDashboardDesc: string;
  drawerCompareDesc: string;
  drawerRoadTripDesc: string;
  drawerLanguageLabel: string;
  drawerThemeLabel: string;
  lightMode: string;
  darkMode: string;
  mapBasemapStandard: string;
  mapBasemapSatellite: string;
  mapOverlayNone: string;
  mapOverlayClouds: string;
  mapOverlayRadar: string;
  mapMarkersHidden: string;
  mapPlay: string;
  mapPause: string;
  mapOpacity: string;
  mapLiveTag: string;
  mapForecastTag: string;
  tickerLiveLabel: string;
  alertsCalmMessage: string;
  alertsActiveHeader: string;
  voiceListenBtn: string;
  voiceStopBtn: string;
  voiceLoadingBtn: string;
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
  remainingLabel: "remaining",
  nearMe: "Near Me",
  locating: "Locating…",
  nearMeDenied: "Location permission was denied. Jump to Rabat or search your city.",
  nearMeOutsideMorocco: "Your location appears outside Morocco. Explore Rabat or pick any Moroccan city.",
  jumpToRabat: "Open Rabat",
  pinnedFavoritesTitle: "Pinned Favorites",
  unpinCity: "Unpin",
  mapTitle: "Interactive Morocco Weather & AQI Map",
  mapSubtitle: "Explore live temperature and WHO air quality across 20 major Moroccan cities",
  mapToggleShow: "Show Map",
  mapToggleHide: "Hide Map",
  mapLayerTemp: "Temperature (°C)",
  mapLayerAqi: "Air Quality (AQI)",
  mapOpenForecast: "Open City Forecast",
  cherguiUvTitle: "Chergui Dust & UV Protection",
  cherguiDustLabel: "Chergui / Saharan Dust Risk",
  uvSafetyLabel: "UV Sun-Safety",
  peakSunWindow: "Peak UV Window",
  dustAlertPill: "Dust",
  uvAlertPill: "High UV",
  coastalWindTitle: "Coastal & Wind Conditions",
  windGusts: "Wind Gusts",
  windDirection: "Direction",
  coastalFeel: "Coastal Feel",
  solarArcTitle: "Solar Path & Golden Hour",
  sunrise: "Sunrise",
  sunset: "Sunset",
  daylightDuration: "Daylight",
  morningGoldenHour: "Morning Golden Hour",
  eveningGoldenHour: "Evening Golden Hour",
  belowHorizon: "Sun below horizon",
  travelVerdictTitle: "Travel & Packing Verdict",
  compareSearchPlaceholder: "Search any Moroccan city, town, or village…",
  popularCities: "Popular destinations",
  swapCities: "Swap Cities",
  sevenDayComparison: "7-Day High Temperature Comparison",
  breezierCity: "Breezier",
  extremesWarmest: "Warmest Now",
  extremesCoolest: "Coolest Now",
  extremesCleanest: "Cleanest Air",
  extremesWindiest: "Windiest City",
  activityPlannerTitle: "Best Time to Go Out (Next 24h)",
  activityPlannerSubtitle: "Optimal 2–3 hour windows based on temperature, UV, wind & dust",
  activityRun: "Run / Exercise",
  activityWalk: "Walk / Outdoor Café",
  activityVentilation: "Home Ventilation",
  activityBeach: "Beach & Leisure",
  activityStargazing: "Night Stargazing",
  suitabilityIdeal: "Ideal",
  suitabilityGood: "Good",
  suitabilityCaution: "Caution",
  hourlyComfortBarLabel: "24-Hour Comfort Index",
  lifestyleTitle: "Daily Lifestyle & Comfort Guide",
  lifestyleOutfit: "What to Wear Today",
  lifestyleSleep: "Overnight Sleep Comfort",
  lifestyleLaundry: "Laundry Drying Index",
  lifestyleCarWash: "Car Wash Forecast (48h)",
  roadTripNav: "Road Trip",
  roadTripTitle: "Morocco Road Trip Weather Corridor",
  roadTripSubtitle: "Check live weather, crosswinds, dust visibility & AQI at every checkpoint along your Moroccan drive.",
  roadTripOrigin: "Origin",
  roadTripDestination: "Destination",
  roadTripPresets: "Iconic Moroccan Routes",
  roadTripEstimatedDist: "Est. Road Distance",
  roadTripDrivingAdvisory: "Corridor Driving Advisory",
  roadTripLoading: "Fetching live corridor telemetry…",
  shareCardBtn: "Share Weather Card",
  shareCardTitle: "Shareable Weather Postcard (4:5)",
  downloadPng: "Download PNG",
  shareAction: "Share",
  copiedToast: "Weather summary copied to clipboard!",
  drawerMenuLabel: "Menu",
  drawerDashboardDesc: "20 major cities, live map & national alerts",
  drawerCompareDesc: "Compare any two Moroccan destinations",
  drawerRoadTripDesc: "Checkpoint weather along Moroccan highways",
  drawerLanguageLabel: "Language",
  drawerThemeLabel: "Appearance",
  lightMode: "Light",
  darkMode: "Dark",
  mapBasemapStandard: "Standard",
  mapBasemapSatellite: "Satellite Earth",
  mapOverlayNone: "No Overlay",
  mapOverlayClouds: "IR Clouds",
  mapOverlayRadar: "Rain Radar",
  mapMarkersHidden: "Hide Pins",
  mapPlay: "Play",
  mapPause: "Pause",
  mapOpacity: "Opacity",
  mapLiveTag: "LIVE",
  mapForecastTag: "FORECAST",
  tickerLiveLabel: "MOROCCO LIVE",
  alertsCalmMessage: "Calm & Stable Conditions Across Major Moroccan Cities",
  alertsActiveHeader: "Morocco Weather Bulletin Alerts",
  voiceListenBtn: "Listen to Bulletin",
  voiceStopBtn: "Stop Bulletin",
  voiceLoadingBtn: "Preparing audio…",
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
  remainingLabel: "restantes",
  nearMe: "Ma position",
  locating: "Localisation…",
  nearMeDenied: "Accès à la position refusé. Ouvrez Rabat ou recherchez votre ville.",
  nearMeOutsideMorocco: "Votre position semble hors du Maroc. Découvrez Rabat ou une autre ville marocaine.",
  jumpToRabat: "Ouvrir Rabat",
  pinnedFavoritesTitle: "Villes favorites",
  unpinCity: "Retirer",
  mapTitle: "Carte interactive Météo & AQI du Maroc",
  mapSubtitle: "Explorez la température et la qualité de l'air en direct dans 20 grandes villes marocaines",
  mapToggleShow: "Afficher la carte",
  mapToggleHide: "Masquer la carte",
  mapLayerTemp: "Température (°C)",
  mapLayerAqi: "Qualité de l'air (AQI)",
  mapOpenForecast: "Voir les prévisions",
  cherguiUvTitle: "Poussière Chergui & Protection UV",
  cherguiDustLabel: "Risque Chergui / Poussière saharienne",
  uvSafetyLabel: "Sécurité Solaire UV",
  peakSunWindow: "Pic UV",
  dustAlertPill: "Poussière",
  uvAlertPill: "UV élevé",
  coastalWindTitle: "Conditions Côtières & Vent",
  windGusts: "Rafales",
  windDirection: "Direction",
  coastalFeel: "Ambiance côtière",
  solarArcTitle: "Trajectoire Solaire & Heure Dorée",
  sunrise: "Lever du soleil",
  sunset: "Coucher du soleil",
  daylightDuration: "Durée du jour",
  morningGoldenHour: "Heure dorée (matin)",
  eveningGoldenHour: "Heure dorée (soir)",
  belowHorizon: "Soleil sous l'horizon",
  travelVerdictTitle: "Conseil Voyage & Bagages",
  compareSearchPlaceholder: "Rechercher n'importe quelle ville ou village du Maroc…",
  popularCities: "Destinations populaires",
  swapCities: "Inverser",
  sevenDayComparison: "Comparaison des maximales sur 7 jours",
  breezierCity: "Plus venteuse",
  extremesWarmest: "Plus chaude",
  extremesCoolest: "Plus fraîche",
  extremesCleanest: "Air le plus pur",
  extremesWindiest: "Plus venteuse",
  activityPlannerTitle: "Meilleurs créneaux de sortie (24 h)",
  activityPlannerSubtitle: "Créneaux optimaux selon la température, les UV, le vent et la poussière",
  activityRun: "Course / Sport",
  activityWalk: "Balade / Café",
  activityVentilation: "Aération maison",
  activityBeach: "Plage & Loisirs",
  activityStargazing: "Observation étoiles",
  suitabilityIdeal: "Idéal",
  suitabilityGood: "Bon",
  suitabilityCaution: "Prudence",
  hourlyComfortBarLabel: "Indice de confort sur 24 h",
  lifestyleTitle: "Guide Quotidien & Confort",
  lifestyleOutfit: "Tenue du jour",
  lifestyleSleep: "Confort nocturne",
  lifestyleLaundry: "Séchage du linge",
  lifestyleCarWash: "Lavage auto (48 h)",
  roadTripNav: "Road Trip",
  roadTripTitle: "Corridor Météo Road Trip Maroc",
  roadTripSubtitle: "Vérifiez la météo, les vents latéraux, la poussière et l'AQI à chaque étape de votre trajet.",
  roadTripOrigin: "Départ",
  roadTripDestination: "Destination",
  roadTripPresets: "Itinéraires emblématiques",
  roadTripEstimatedDist: "Distance routière est.",
  roadTripDrivingAdvisory: "Conseil de conduite",
  roadTripLoading: "Chargement de la météo sur l'itinéraire…",
  shareCardBtn: "Partager la carte",
  shareCardTitle: "Carte Météo à Partager (4:5)",
  downloadPng: "Télécharger PNG",
  shareAction: "Partager",
  copiedToast: "Résumé météo copié dans le presse-papiers !",
  drawerMenuLabel: "Menu",
  drawerDashboardDesc: "20 grandes villes, carte satellite & alertes",
  drawerCompareDesc: "Comparez deux destinations marocaines",
  drawerRoadTripDesc: "Météo par étape sur les routes du Maroc",
  drawerLanguageLabel: "Langue",
  drawerThemeLabel: "Apparence",
  lightMode: "Clair",
  darkMode: "Sombre",
  mapBasemapStandard: "Standard",
  mapBasemapSatellite: "Satellite Terre",
  mapOverlayNone: "Sans calque",
  mapOverlayClouds: "Nuages IR",
  mapOverlayRadar: "Radar Pluie",
  mapMarkersHidden: "Masquer",
  mapPlay: "Lire",
  mapPause: "Pause",
  mapOpacity: "Opacité",
  mapLiveTag: "DIRECT",
  mapForecastTag: "PRÉVISION",
  tickerLiveLabel: "MAROC DIRECT",
  alertsCalmMessage: "Conditions calmes et stables dans les grandes villes du Maroc",
  alertsActiveHeader: "Bulletin d'Alertes Météo — Maroc",
  voiceListenBtn: "Écouter le bulletin",
  voiceStopBtn: "Arrêter",
  voiceLoadingBtn: "Préparation audio…",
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
  remainingLabel: "متبقي",
  nearMe: "موقعي الحالي",
  locating: "جارٍ تحديد الموقع…",
  nearMeDenied: "تم رفض إذن الموقع. يمكنك استعراض الرباط أو البحث عن مدينتك.",
  nearMeOutsideMorocco: "يبدو أن موقعك خارج المغرب. استكشف الرباط أو اختر أي مدينة مغربية.",
  jumpToRabat: "فتح الرباط",
  pinnedFavoritesTitle: "المدن المفضلة",
  unpinCity: "إزالة",
  mapTitle: "خريطة المغرب التفاعلية للطقس وجودة الهواء",
  mapSubtitle: "استكشف درجات الحرارة ومؤشر جودة الهواء مباشرة في 20 مدينة مغربية كبرى",
  mapToggleShow: "إظهار الخريطة",
  mapToggleHide: "إخفاء الخريطة",
  mapLayerTemp: "الحرارة (°C)",
  mapLayerAqi: "جودة الهواء (AQI)",
  mapOpenForecast: "فتح توقعات المدينة",
  cherguiUvTitle: "مؤشر الشرگي والغبار والحماية من الشمس",
  cherguiDustLabel: "مؤشر الشرگي والغبار",
  uvSafetyLabel: "مؤشر الأشعة فوق البنفسجية",
  peakSunWindow: "ذروة الشمس",
  dustAlertPill: "غبار",
  uvAlertPill: "أشعة قوية",
  coastalWindTitle: "أحوال الساحل والرياح",
  windGusts: "هبات الرياح",
  windDirection: "الاتجاه",
  coastalFeel: "الإحساس الساحلي",
  solarArcTitle: "مسار الشمس والساعة الذهبية",
  sunrise: "الشروق",
  sunset: "الغروب",
  daylightDuration: "ساعات النهار",
  morningGoldenHour: "الساعة الذهبية صباحاً",
  eveningGoldenHour: "الساعة الذهبية مساءً",
  belowHorizon: "الشمس تحت الأفق",
  travelVerdictTitle: "خلاصة السفر وتحضير الحقيبة",
  compareSearchPlaceholder: "ابحث عن أي مدينة أو بلدة أو قرية في المغرب…",
  popularCities: "وجهات شائعة",
  swapCities: "تبديل المدينتين",
  sevenDayComparison: "مقارنة الحرارة القصوى خلال 7 أيام",
  breezierCity: "أكثر رياحاً",
  extremesWarmest: "الأكثر دفئاً الآن",
  extremesCoolest: "الأبرد الآن",
  extremesCleanest: "أنقى هواء",
  extremesWindiest: "الأكثر رياحاً",
  activityPlannerTitle: "أفضل أوقات الخروج والأنشطة (24 ساعة)",
  activityPlannerSubtitle: "أفضل الفترات الزمنية حسب الحرارة والأشعة فوق البنفسجية والرياح والغبار",
  activityRun: "الجري والرياضة",
  activityWalk: "نزهة ومقهى",
  activityVentilation: "تهوية المنزل",
  activityBeach: "الشاطئ والترفيه",
  activityStargazing: "مراقبة النجوم",
  suitabilityIdeal: "مثالي",
  suitabilityGood: "جيد",
  suitabilityCaution: "حذر",
  hourlyComfortBarLabel: "مؤشر الراحة خلال 24 ساعة",
  lifestyleTitle: "دليل اللباس والحياة اليومية",
  lifestyleOutfit: "دليل اللباس اليوم",
  lifestyleSleep: "راحة النوم ليلاً",
  lifestyleLaundry: "نشر الغسيل",
  lifestyleCarWash: "غسل السيارة (48 ساعة)",
  roadTripNav: "رحلة برية",
  roadTripTitle: "ممر طقس الرحلات البرية في المغرب",
  roadTripSubtitle: "تابع الطقس المباشر والرياح الجانبية والغبار وجودة الهواء في كل محطة على طريقك.",
  roadTripOrigin: "نقطة الانطلاق",
  roadTripDestination: "الوجهة",
  roadTripPresets: "مسارات مغربية شهيرة",
  roadTripEstimatedDist: "المسافة التقريبية",
  roadTripDrivingAdvisory: "توجيهات القيادة على المسار",
  roadTripLoading: "جارٍ تحميل حالة الطقس على المسار…",
  shareCardBtn: "مشاركة بطاقة الطقس",
  shareCardTitle: "بطاقة طقس جاهزة للمشاركة (4:5)",
  downloadPng: "تحميل PNG",
  shareAction: "مشاركة",
  copiedToast: "تم نسخ ملخص الطقس بنجاح!",
  drawerMenuLabel: "القائمة",
  drawerDashboardDesc: "20 مدينة كبرى، خريطة الأقمار والتنبيهات",
  drawerCompareDesc: "قارن بين أي مدينتين في المغرب",
  drawerRoadTripDesc: "حالة الطقس على طول الطرقات المغربية",
  drawerLanguageLabel: "اللغة",
  drawerThemeLabel: "المظهر",
  lightMode: "نهاري",
  darkMode: "ليلي",
  mapBasemapStandard: "خريطة عادية",
  mapBasemapSatellite: "القمر الاصطناعي",
  mapOverlayNone: "بدون طبقة",
  mapOverlayClouds: "السحب بالأقمار",
  mapOverlayRadar: "رادار الأمطار",
  mapMarkersHidden: "إخفاء الرموز",
  mapPlay: "تشغيل",
  mapPause: "إيقاف",
  mapOpacity: "الشفافية",
  mapLiveTag: "مباشر",
  mapForecastTag: "توقع",
  tickerLiveLabel: "المغرب مباشر",
  alertsCalmMessage: "أجواء هادئة ومستقرة في مختلف المدن المغربية الكبرى",
  alertsActiveHeader: "نشرة التنبيهات الجوية — المغرب",
  voiceListenBtn: "استمع للنشرة الجوية",
  voiceStopBtn: "إيقاف النشرة",
  voiceLoadingBtn: "جارٍ تحضير الصوت…",
};

export const ALL_TRANSLATIONS: Record<Locale, Translations> = {
  en: EN,
  fr: FR,
  ar: AR,
};

export function getTranslations(locale: Locale): Translations {
  return ALL_TRANSLATIONS[locale];
}
