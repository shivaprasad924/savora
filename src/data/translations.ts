import { Language, ListingCategory } from '../types';

export interface TranslationPack {
  tagline: string;
  location: string;
  searchPlaceholder: string;
  listView: string;
  mapView: string;
  signInJoin: string;
  filters: Record<ListingCategory, string>;
  leftLabel: string;
  soldOut: string;
  fssaiVerified: string;
  cookedMealBadge: string;
  surpriseBag: string;
  safetyInfoTitle: string;
  madeAt: string;
  storage: string;
  consumeBy: string;
  ngoToggleTitle: string;
  ngoToggleSub: string;
  reserveAndPay: string;
  quantity: string;
  pickupWindow: string;
  navDiscover: string;
  navSaved: string;
  navOrders: string;
  navImpact: string;
  orderConfirmedTitle: string;
  pickupCodeLabel: string;
  statusConfirmed: string;
  statusReady: string;
  statusCollected: string;
  mealsSaved: string;
  moneySaved: string;
  co2Avoided: string;
  noResultsTitle: string;
  noResultsSub: string;
  clearFilters: string;
  savedEmptyTitle: string;
  savedEmptySub: string;
  ordersEmptyTitle: string;
  ordersEmptySub: string;
  saveItem: string;
  savedItem: string;
  done: string;
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  en: {
    tagline: 'Fresh surplus food from local restaurants, bakeries, and cafes before closing time',
    location: 'Secunderabad, Telangana',
    searchPlaceholder: 'Search biryani, paneer combo, puffs, bakeries...',
    listView: 'List View',
    mapView: 'Map View',
    signInJoin: 'Sign In / Join Savora',
    filters: {
      all: 'All',
      restaurants: 'Restaurants',
      bakeries_cafes: 'Bakeries & Cafes',
      meals_combos: 'Meals & Combos',
      biryani_curries: 'Biryani & Curries',
      surprise: 'Surprise Bags',
      under50: 'Under ₹50',
      closing: 'Closing Soon',
    },
    leftLabel: 'left',
    soldOut: 'Sold out',
    fssaiVerified: 'FSSAI Verified',
    cookedMealBadge: 'Cooked Meal · Short Window',
    surpriseBag: 'Surprise Bag',
    safetyInfoTitle: 'Mandatory Safety Info',
    madeAt: 'Made at',
    storage: 'Storage',
    consumeBy: 'Consume by',
    ngoToggleTitle: 'Add ₹30 to Donate a Meal to an NGO',
    ngoToggleSub: 'Funds one fresh meal via Robin Hood Army Secunderabad',
    reserveAndPay: 'Reserve & Pay (UPI / Card)',
    quantity: 'Quantity',
    pickupWindow: 'Pickup Window',
    navDiscover: 'Discover',
    navSaved: 'Saved',
    navOrders: 'Orders',
    navImpact: 'Impact',
    orderConfirmedTitle: 'Order Confirmed',
    pickupCodeLabel: '4-Digit Pickup Code',
    statusConfirmed: 'Confirmed',
    statusReady: 'Ready',
    statusCollected: 'Collected',
    mealsSaved: 'Meals Saved',
    moneySaved: 'Money Saved',
    co2Avoided: 'CO₂ Avoided',
    noResultsTitle: 'No surplus bags match your search',
    noResultsSub: 'Try clearing a filter or searching another restaurant or bakery nearby.',
    clearFilters: 'Clear filters',
    savedEmptyTitle: 'No saved items yet',
    savedEmptySub: 'Tap Save on any listing to track it before closing time.',
    ordersEmptyTitle: 'No active orders',
    ordersEmptySub: 'Reserve a surplus meal or bakery bag to get your pickup code.',
    saveItem: 'Save',
    savedItem: 'Saved',
    done: 'View My Orders',
  },
  te: {
    tagline: 'మూసివేసే ముందు స్థానిక రెస్టారెంట్లు, బేకరీల నుండి తాజా మిగులు ఆహారం',
    location: 'సికింద్రాబాద్, తెలంగాణ',
    searchPlaceholder: 'బిర్యానీ, పనీర్ కాంబో, పఫ్స్, బేకరీలు వెతకండి...',
    listView: 'జాబితా',
    mapView: 'మ్యాప్',
    signInJoin: 'సైన్ ఇన్ / చేరండి',
    filters: {
      all: 'అన్నీ',
      restaurants: 'రెస్టారెంట్లు',
      bakeries_cafes: 'బేకరీలు & కేఫ్‌లు',
      meals_combos: 'భోజనం & కాంబోలు',
      biryani_curries: 'బిర్యానీ & కర్రీలు',
      surprise: 'సర్ప్రైజ్ బ్యాగ్స్',
      under50: '₹50 లోపు',
      closing: 'త్వరలో మూసివేత',
    },
    leftLabel: 'మిగిలాయి',
    soldOut: 'అమ్ముడైపోయింది',
    fssaiVerified: 'FSSAI ధృవీకరించబడింది',
    cookedMealBadge: 'వండిన ఆహారం · తక్కువ గడువు',
    surpriseBag: 'సర్ప్రైజ్ బ్యాగ్',
    safetyInfoTitle: 'తప్పనిసరి భద్రతా సమాచారం',
    madeAt: 'తయారైన సమయం',
    storage: 'నిల్వ విధానం',
    consumeBy: 'తీసుకోవాల్సిన గడువు',
    ngoToggleTitle: 'NGO కు భోజన దానం కోసం ₹30 జతచేయండి',
    ngoToggleSub: 'స్థానిక స్వచ్ఛంద సంస్థ ద్వారా ఒక తాజా భోజనం అందుతుంది',
    reserveAndPay: 'రిజర్వ్ & పే (UPI / కార్డ్)',
    quantity: 'పరిమాణం',
    pickupWindow: 'పికప్ సమయం',
    navDiscover: 'కనుగొనండి',
    navSaved: 'సేవ్ చేసినవి',
    navOrders: 'ఆర్డర్లు',
    navImpact: 'ప్రభావం',
    orderConfirmedTitle: 'ఆర్డర్ నిర్ధారించబడింది',
    pickupCodeLabel: '4-అంకెల పికప్ కోడ్',
    statusConfirmed: 'నిర్ధారించబడింది',
    statusReady: 'సిద్ధంగా ఉంది',
    statusCollected: 'తీసుకున్నారు',
    mealsSaved: 'ఆదా అయిన భోజనాలు',
    moneySaved: 'ఆదా అయిన డబ్బు',
    co2Avoided: 'తగ్గిన CO₂',
    noResultsTitle: 'మీ శోధనకు సరిపోయే ఆహారం లేదు',
    noResultsSub: 'మరొక ఫిల్టర్ లేదా రెస్టారెంట్ ఐటెమ్‌ను ప్రయత్నించండి.',
    clearFilters: 'ఫిల్టర్లు తొలగించండి',
    savedEmptyTitle: 'సేవ్ చేసినవి లేవు',
    savedEmptySub: 'నచ్చిన ఐటెమ్‌ను సేవ్ చేసి త్వరగా పికప్ చేసుకోండి.',
    ordersEmptyTitle: 'యాక్టివ్ ఆర్డర్లు లేవు',
    ordersEmptySub: 'మీ పికప్ కోడ్ పొందడానికి దగ్గరలోని షాప్ నుండి ఆర్డర్ చేయండి.',
    saveItem: 'సేవ్',
    savedItem: 'సేవ్ అయింది',
    done: 'నా ఆర్డర్లు చూడండి',
  },
  hi: {
    tagline: 'बंद होने से पहले स्थानीय रेस्तरां, बेकरी और कैफ़े से ताज़ा अधिशेष भोजन',
    location: 'सिकंदराबाद, तेलंगाना',
    searchPlaceholder: 'बिरयानी, पनीर कॉम्बो, पफ या बेकरी खोजें...',
    listView: 'सूची',
    mapView: 'मैप',
    signInJoin: 'साइन इन / जुड़ें',
    filters: {
      all: 'सभी',
      restaurants: 'रेस्तरां',
      bakeries_cafes: 'बेकरी और कैफ़े',
      meals_combos: 'मील्स व कॉम्बो',
      biryani_curries: 'बिरयानी व करी',
      surprise: 'सरप्राइज़ बैग',
      under50: '₹50 से कम',
      closing: 'जल्द बंद',
    },
    leftLabel: 'बचे हैं',
    soldOut: 'खत्म',
    fssaiVerified: 'FSSAI प्रमाणित',
    cookedMealBadge: 'पका हुआ भोजन · कम समय-सीमा',
    surpriseBag: 'सरप्राइज़ बैग',
    safetyInfoTitle: 'अनिवार्य सुरक्षा जानकारी',
    madeAt: 'बनाने का समय',
    storage: 'स्टोरेज',
    consumeBy: 'खाने की समय-सीमा',
    ngoToggleTitle: 'NGO में भोजन दान के लिए ₹30 जोड़ें',
    ngoToggleSub: 'स्थानीय NGO के माध्यम से एक ताज़ा भोजन प्रदान करता है',
    reserveAndPay: 'रिज़र्व और पे (UPI / कार्ड)',
    quantity: 'मात्रा',
    pickupWindow: 'पिकअप समय',
    navDiscover: 'खोजें',
    navSaved: 'सेव किए गए',
    navOrders: 'ऑर्डर',
    navImpact: 'प्रभाव',
    orderConfirmedTitle: 'ऑर्डर कन्फर्म हुआ',
    pickupCodeLabel: '4-अंकीय पिकअप कोड',
    statusConfirmed: 'कन्फर्म',
    statusReady: 'तैयार',
    statusCollected: 'प्राप्त हुआ',
    mealsSaved: 'बचाए गए भोजन',
    moneySaved: 'बचत',
    co2Avoided: 'कम हुई CO₂',
    noResultsTitle: 'कोई अधिशेष भोजन नहीं मिला',
    noResultsSub: 'फ़िल्टर हटाएँ या कोई अन्य रेस्तरां/बेकरी खोजें।',
    clearFilters: 'फ़िल्टर हटाएँ',
    savedEmptyTitle: 'अभी कुछ सेव नहीं है',
    savedEmptySub: 'बंद होने से पहले बचाने के लिए किसी भी आइटम को सेव करें।',
    ordersEmptyTitle: 'कोई सक्रिय ऑर्डर नहीं',
    ordersEmptySub: 'अपना पिकअप कोड पाने के लिए नज़दीकी बेकरी या रेस्तरां से ऑर्डर करें।',
    saveItem: 'सेव करें',
    savedItem: 'सेव किया',
    done: 'मेरे ऑर्डर देखें',
  },
};
