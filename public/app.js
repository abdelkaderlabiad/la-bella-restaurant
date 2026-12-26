
"use strict";

/* ========== CONFIGURATION ========== */
// DEMONSTRATION COORDINATES ONLY: the owner sets the real location in the Admin Panel.
const LOCATION_KEY = "laBellaLocationV1";
const DEFAULT_LOCATION = { lat: SITE_CONFIG.lat, lng: SITE_CONFIG.lng };
const ADMIN_PASSWORD = SITE_CONFIG.adminPassword; // Demo only: client-side passwords are NOT secure.
const MAX_QUANTITY = 50;
const MAX_PRICE = 100000000;
const MAX_HERO_IMAGE_SIZE = 2 * 1024 * 1024;
const HERO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const HERO_IMAGE_KEY = "laBellaHeroImageV1";
const DEFAULT_HERO_IMAGE = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80";
const STORAGE_KEYS = { meal: "laBellaMenuV1", drink: "laBellaDrinksV1" };
const DRINK_CATEGORIES = SITE_CONFIG.drinkCats || { soda: "Soft Drinks", juice: "Natural Juices", water: "Mineral Water", hot: "Hot Drinks", other: "Other Drinks" };
const MEAL_CATEGORIES = SITE_CONFIG.mealCats || { pizza: "Pizza", grill: "Grills", other: "Other Meals" };
const CATEGORIES = { meal: MEAL_CATEGORIES, drink: DRINK_CATEGORIES };
const BADGE_COLORS = SITE_CONFIG.badgeColors || {};
const BADGES = SITE_CONFIG.badges || { popular: "Most Popular", new: "New", spicy: "Spicy" };
// The WhatsApp number and social links below are only the starting values: the owner edits them in the Admin Panel.
const WHATSAPP_KEY = "laBellaWhatsappV1";
const DEFAULT_WHATSAPP = SITE_CONFIG.whatsapp; // international format, no "+" and no leading 0
const SOCIAL_KEY = "laBellaSocialV1";
const SOCIAL_PLATFORMS = {
  facebook: { icon: "fa-brands fa-facebook", name: "Facebook", sub: "Follow our page" },
  instagram: { icon: "fa-brands fa-instagram", name: "Instagram", sub: "See our dishes" },
  tiktok: { icon: "fa-brands fa-tiktok", name: "TikTok", sub: "Watch our videos" },
  youtube: { icon: "fa-brands fa-youtube", name: "YouTube", sub: "Watch our videos" },
  snapchat: { icon: "fa-brands fa-snapchat", name: "Snapchat", sub: "Follow our page" },
  x: { icon: "fa-brands fa-x-twitter", name: "X (Twitter)", sub: "Follow our page" },
  telegram: { icon: "fa-brands fa-telegram", name: "Telegram", sub: "Contact us" },
  website: { icon: "fa-solid fa-globe", name: "Website", sub: "Visit our website" },
  other: { icon: "fa-solid fa-link", name: "Link", sub: "Follow our page" }
};
const DEFAULT_SOCIALS = SITE_CONFIG.socials || [
  { id: "social-1", platform: "facebook", label: "", url: "https://www.facebook.com/" },
  { id: "social-2", platform: "instagram", label: "", url: "https://www.instagram.com/" },
  { id: "social-3", platform: "tiktok", label: "", url: "https://www.tiktok.com/" }
];
// Discount codes are now managed by the restaurant owner from the Admin Panel.
const PROMO_KEY = "laBellaPromosV1";
const DEFAULT_PROMOS = SITE_CONFIG.promoCode ? [{ code: SITE_CONFIG.promoCode, type: "percent", value: SITE_CONFIG.promoPercent, active: true }] : [];
// Delivery fees are only starting values: the owner edits them in the Admin Panel.
// mode "km": amount = DA per kilometer (minFee applies). mode "flat": amount = one fixed fee.
// freeOver: delivery is free when the products total is above this (0 = never free).
const DELIVERY_KEY = "laBellaDeliveryV1";
const DEFAULT_DELIVERY = SITE_CONFIG.delivery || { mode: "km", amount: 70, minFee: 0, freeOver: 1350 };
const CART_KEY = "laBellaCartV1";
const OPENING_HOURS = { timeZone: SITE_CONFIG.timeZone };
// Opening hours are only starting values: the owner edits them in the Admin Panel.
// days[0] = Sunday ... days[6] = Saturday. Each open day has 1-2 shifts ("HH:MM", same-day).
const HOURS_KEY = "laBellaHoursV1";
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SLOT_CHOICES = [15, 30, 45, 60, 90, 120];
const BEFORE_CHOICES = [0, 15, 30, 60, 90, 120];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DEFAULT_HOURS = SITE_CONFIG.hours || {
  slotMinutes: 60,
  lastBookingBefore: 60,
  days: DAY_NAMES.map(() => ({ closed: false, periods: [{ open: "12:00", close: "22:00" }] }))
};
const unsplash = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const DEFAULTS = SITE_CONFIG.menu || {
  meal: [
    { id: "meal-1", name: "Italian Pizza", description: "Fresh tomatoes, mozzarella cheese and Italian herbs.", price: 900, category: "pizza", badge: "popular", image: unsplash("1513104890138-7c749659a591"), available: true },
    { id: "meal-2", name: "Grilled Chicken", description: "Tender grilled chicken served with fresh vegetables.", price: 1200, category: "grill", image: unsplash("1532550907401-a500c9a57435"), available: true },
    { id: "meal-3", name: "Special Pizza", description: "A delicious pizza with fresh ingredients and cheese.", price: 1100, category: "pizza", badge: "new", image: unsplash("1565299624946-b28f40a0ae38"), available: true }
  ],
  drink: [
    { id: "drink-1", name: "Coca-Cola", description: "Classic refreshing soft drink.", price: 150, category: "soda", image: unsplash("1554866585-cd94860890b7"), available: true },
    { id: "drink-2", name: "Fresh Orange Juice", description: "Refreshing orange juice.", price: 250, category: "juice", image: unsplash("1600271886742-f049cd451bba"), available: true },
    { id: "drink-3", name: "Mineral Water", description: "Fresh mineral water.", price: 80, category: "water", image: unsplash("1564419320461-6870880221ad"), available: true },
    { id: "drink-4", name: "Coffee", description: "A warm cup of freshly brewed coffee.", price: 180, category: "hot", image: unsplash("1509042239860-f550ce710b93"), available: true },
    { id: "drink-5", name: "Milkshake", description: "A creamy and delicious milkshake.", price: 350, category: "other", image: unsplash("1572490122747-3968b75cc699"), available: true }
  ]
};

/* ========== TRANSLATIONS (English is the source text) ========== */
const I18N_ROWS = [
["Home","Accueil","الرئيسية"],["Meals","Plats","الوجبات"],["Drinks","Boissons","المشروبات"],["About","À propos","من نحن"],
["Reservation","Réservation","الحجز"],["Delivery","Livraison","التوصيل"],["Order","Commander","اطلب"],["Order to my table","Commander à ma table","اطلب إلى طاولتي"],["Order to home","Commander à domicile","اطلب إلى المنزل"],["Order Food & Drinks","Commander à manger et à boire","اطلب الطعام والمشروبات"],["Choose your meals and drinks, then have them delivered or served at your table.","Choisissez vos plats et boissons, puis faites-vous livrer ou servir à table.","اختر وجباتك ومشروباتك، ثم اطلب التوصيل أو التقديم على طاولتك."],["How do you want to order?","Comment souhaitez-vous commander ?","كيف تريد الطلب؟"],["At my table","À ma table","على طاولتي"],["Table number","Numéro de table","رقم الطاولة"],["Send Table Order","Envoyer la commande de table","إرسال طلب الطاولة عبر واتساب"],["Opening WhatsApp…","Ouverture de WhatsApp…","جارٍ فتح واتساب…"],["Your table order is ready","Votre commande de table est prête","طلب طاولتك جاهز"],["Add products to your order first.","Ajoutez d'abord des produits à votre commande.","أضف منتجات إلى طلبك أولاً."],["Social Media","Réseaux sociaux","التواصل الاجتماعي"],["Admin Panel","Espace admin","لوحة الإدارة"],
["Dark","Sombre","داكن"],["Light","Clair","فاتح"],
["Search meals and drinks...","Rechercher plats et boissons...","ابحث عن وجبة أو مشروب..."],
["Found {m} meals and {d} drinks.","{m} plat(s) et {d} boisson(s) trouvé(s).","تم العثور على {m} وجبة و{d} مشروب."],
["Welcome to La Bella","Bienvenue chez La Bella","مرحباً بكم في لابيلا"],
["Delicious food, unforgettable moments.","Une cuisine délicieuse, des moments inoubliables.","طعام لذيذ ولحظات لا تُنسى."],
["Explore Our Menu","Découvrir notre menu","استكشف قائمتنا"],
["Open now — until {t}","Ouvert — jusqu'à {t}","مفتوح الآن — حتى {t}"],
["Closed now — opens at {t}","Fermé — ouvre à {t}","مغلق الآن — يفتح {t}"],
["Closed now — opens {d} at {t}","Fermé — ouvre {d} à {t}","مغلق الآن — يفتح {d} الساعة {t}"],
["Closed now","Fermé actuellement","مغلق حالياً"],
["Our Special Meals","Nos plats signature","وجباتنا المميزة"],
["Discover our delicious dishes, prepared with love.","Découvrez nos plats savoureux, préparés avec amour.","اكتشف أطباقنا اللذيذة المحضّرة بحب."],
["All Meals","Tous les plats","كل الوجبات"],["Pizza","Pizza","بيتزا"],["Grills","Grillades","مشويات"],["Other Meals","Autres plats","وجبات أخرى"],
["Our Drinks","Nos boissons","مشروباتنا"],
["Choose from our selection of refreshing drinks.","Choisissez parmi nos boissons rafraîchissantes.","اختر من مجموعة مشروباتنا المنعشة."],
["All Drinks","Toutes les boissons","كل المشروبات"],["Soft Drinks","Sodas","مشروبات غازية"],["Natural Juices","Jus naturels","عصائر طبيعية"],
["Mineral Water","Eau minérale","مياه معدنية"],["Hot Drinks","Boissons chaudes","مشروبات ساخنة"],["Other Drinks","Autres boissons","مشروبات أخرى"],
["Most Popular","Le plus demandé","الأكثر طلباً"],["New","Nouveau","جديد"],["Spicy","Épicé","حار"],
["Soft Drinks","Sodas","مشروبات غازية"],["Natural Juices","Jus naturels","عصائر طبيعية"],["Mineral Water","Eau minérale","مياه معدنية"],["Hot Drinks","Boissons chaudes","مشروبات ساخنة"],["Other Drinks","Autres boissons","مشروبات أخرى"],
["Available","Disponible","متوفر"],["Currently unavailable","Indisponible","غير متوفر حالياً"],
["No meals available.","Aucun plat disponible.","لا توجد وجبات."],["No meals match your search.","Aucun plat ne correspond.","لا توجد وجبات مطابقة."],
["No products match your search.","Aucun produit ne correspond.","لا توجد منتجات مطابقة."],
["No drinks in this category yet.","Aucune boisson dans cette catégorie.","لا توجد مشروبات في هذه الفئة."],["No drinks match your search.","Aucune boisson ne correspond.","لا توجد مشروبات مطابقة."],
["About Us","Qui sommes-nous","من نحن"],
["Welcome to La Bella, where great food meets a warm atmosphere. Our goal is to offer delicious meals and memorable experiences for every guest.","Bienvenue chez La Bella, où la bonne cuisine rencontre une ambiance chaleureuse. Notre objectif : offrir des plats délicieux et des moments mémorables à chaque client.","أهلاً بكم في لابيلا، حيث يلتقي الطعام الرائع بالأجواء الدافئة. هدفنا تقديم وجبات لذيذة وتجارب لا تُنسى لكل ضيف."],
["Whether you are planning a family dinner, a romantic evening, or a gathering with friends, we look forward to welcoming you.","Dîner en famille, soirée romantique ou repas entre amis, nous serons ravis de vous accueillir.","سواء كنتم تخططون لعشاء عائلي أو أمسية رومانسية أو لقاء مع الأصدقاء، يسعدنا استقبالكم."],
["Reserve Your Table","Réservez votre table","احجز طاولتك"],
["Fill out the form below to request a reservation.","Remplissez le formulaire pour demander une réservation.","املأ النموذج أدناه لطلب الحجز."],
["Full Name","Nom complet","الاسم الكامل"],["Email Address","Adresse e-mail","البريد الإلكتروني"],["Reservation Date","Date de réservation","تاريخ الحجز"],
["Reservation Time","Heure de réservation","وقت الحجز"],["Choose a time","Choisir une heure","اختر الوقت"],
["12:00 PM","12h00","12:00 ظهراً"],["1:00 PM","13h00","1:00 مساءً"],["2:00 PM","14h00","2:00 مساءً"],["6:00 PM","18h00","6:00 مساءً"],["7:00 PM","19h00","7:00 مساءً"],["8:00 PM","20h00","8:00 مساءً"],["9:00 PM","21h00","9:00 مساءً"],
["Number of Guests","Nombre de personnes","عدد الأشخاص"],["1 person","1 personne","شخص واحد"],["2 people","2 personnes","شخصان"],
["Special Requests (Optional)","Demandes spéciales (facultatif)","طلبات خاصة (اختياري)"],
["Send Reservation","Envoyer la réservation sur WhatsApp","أرسل الحجز عبر واتساب"],
["Reservation request ready","Demande de réservation prête","طلب الحجز جاهز"],
["WhatsApp should open with your request. Your table is confirmed only after the restaurant replies.","WhatsApp devrait s'ouvrir avec votre demande. Votre table n'est confirmée qu'après la réponse du restaurant.","سيفتح واتساب مع طلبك. لا يتأكد الحجز إلا بعد رد المطعم."],
["Open WhatsApp to send your request","Ouvrir WhatsApp pour envoyer la demande","افتح واتساب لإرسال الطلب"],
["Home Delivery","Livraison à domicile","التوصيل للمنزل"],
["Choose meals and drinks and request delivery to your GPS location.","Choisissez vos plats et boissons et demandez la livraison à votre position GPS.","اختر الوجبات والمشروبات واطلب التوصيل إلى موقعك."],
["Delivery Fee","Frais de livraison","رسوم التوصيل"],["Delivery costs {r} per kilometer.","La livraison coûte {r} par kilomètre.","تكلفة التوصيل {r} لكل كيلومتر."],
["Minimum delivery fee: {m}.","Frais de livraison minimum : {m}.","الحد الأدنى لرسوم التوصيل: {m}."],
["Flat delivery fee: {r}.","Frais de livraison fixes : {r}.","رسوم التوصيل ثابتة: {r}."],
["Delivery is free for all orders.","La livraison est gratuite pour toutes les commandes.","التوصيل مجاني لجميع الطلبات."],
["Free delivery for orders over {n}.","Livraison gratuite dès {n} d'achat.","توصيل مجاني للطلبات التي تتجاوز {n}."],
["The displayed estimate uses the straight-line distance from the restaurant to your GPS location, not the actual road distance.","L'estimation utilise la distance à vol d'oiseau entre le restaurant et votre position, pas la distance routière réelle.","التقدير المعروض يعتمد على المسافة المباشرة بين المطعم وموقعك، وليس مسافة الطريق الفعلية."],
["Phone Number","Numéro de téléphone","رقم الهاتف"],["Delivery Address / Landmark","Adresse de livraison / repère","عنوان التوصيل / معلم قريب"],
["Choose Products","Choisir les produits","اختر المنتجات"],
["Choose Meals","Choisir les plats","اختر الوجبات"],["Choose Drinks","Choisir les boissons","اختر المشروبات"],
["Tip: you can also tap any meal or drink in the menu to add it to your order.","Astuce : touchez un plat ou une boisson dans le menu pour l'ajouter à votre commande.","نصيحة: يمكنك أيضاً النقر على أي وجبة أو مشروب في القائمة لإضافته إلى طلبك."],
["Do you want to order this?","Voulez-vous commander ceci ?","هل تريد طلب هذا المنتج؟"],
["Yes, add to my order","Oui, ajouter à ma commande","نعم، أضف إلى طلبي"],["Cancel","Annuler","إلغاء"],
["Added to your order.","Ajouté à votre commande.","تمت الإضافة إلى طلبك."],["View my order","Voir ma commande","عرض طلبي"],
["Maximum quantity per product is {n}.","Quantité maximale par produit : {n}.","الحد الأقصى للكمية لكل منتج: {n}."],["Product Type","Type de produit","نوع المنتج"],["Product","Produit","المنتج"],["Quantity","Quantité","الكمية"],
["Add to Order","Ajouter à la commande","أضف إلى الطلب"],["Select a product","Choisir un produit","اختر منتجاً"],
["Your Order","Votre commande","طلبك"],["Your order is empty.","Votre commande est vide.","طلبك فارغ."],["Remove","Retirer","حذف"],
["Your GPS Location","Votre position GPS","موقعك الجغرافي"],
["Allow location access in your browser to calculate the delivery estimate.","Autorisez la localisation dans votre navigateur pour estimer la livraison.","اسمح بالوصول للموقع في المتصفح لحساب تكلفة التوصيل."],
["Detect My Location","Détecter ma position","حدد موقعي"],["Open My Location on Map","Voir ma position sur la carte","افتح موقعي على الخريطة"],
["Location not detected.","Position non détectée.","لم يتم تحديد الموقع."],["Detecting your location...","Détection en cours...","جارٍ تحديد موقعك..."],
["Location detected. Estimated straight-line distance: {d} km.","Position détectée. Distance à vol d'oiseau estimée : {d} km.","تم تحديد الموقع. المسافة المباشرة التقريبية: {d} كم."],
["Your browser does not support GPS location.","Votre navigateur ne prend pas en charge la géolocalisation.","متصفحك لا يدعم تحديد الموقع."],
["GPS only works on a secure (https://) website. Please open the website from its https:// link.","La géolocalisation ne fonctionne que sur un site sécurisé (https://). Veuillez ouvrir le site via son lien https://.","تحديد الموقع يعمل فقط على المواقع الآمنة (https://). افتح الموقع من رابطه الذي يبدأ بـ https://."],
["Location permission denied. Allow location access in your browser.","Autorisation refusée. Autorisez la localisation dans votre navigateur.","تم رفض إذن الموقع. اسمح بالوصول للموقع في المتصفح."],
["Your location is unavailable. Please try again.","Position indisponible. Veuillez réessayer.","الموقع غير متاح. حاول مرة أخرى."],
["GPS request timed out. Please try again.","Délai GPS dépassé. Veuillez réessayer.","انتهت مهلة تحديد الموقع. حاول مرة أخرى."],
["Could not detect location.","Impossible de détecter la position.","تعذر تحديد الموقع."],
["Discount Code","Code de réduction","كود الخصم"],["Apply","Appliquer","تطبيق"],
["Your request has been sent","Votre demande a été envoyée","تم إرسال طلبك"],["Could not send. Please try again.","Échec de l'envoi. Réessayez.","تعذر الإرسال، حاول مرة أخرى"],["Send Order","Envoyer la commande","إرسال الطلب"],["Send Table Order","Envoyer la commande de table","إرسال طلب الطاولة"],["Send Reservation","Envoyer la réservation","إرسال الحجز"],["Reserve a Table","Réserver une table","احجز طاولة"],["Code applied: {r} off your products.","Code appliqué : {r} de réduction sur les produits.","تم تطبيق الكود: خصم {r} على المنتجات."],["Invalid discount code.","Code de réduction invalide.","كود الخصم غير صحيح."],
["Order Summary","Récapitulatif","ملخص الطلب"],["Distance:","Distance :","المسافة:"],["Products:","Produits :","المنتجات:"],["Discount:","Réduction :","الخصم:"],
["Delivery Fee:","Frais de livraison :","رسوم التوصيل:"],["Total:","Total :","الإجمالي:"],["Free","Gratuite","مجاني"],["Waiting for GPS","En attente du GPS","بانتظار الموقع"],
["You qualify for free delivery!","Vous bénéficiez de la livraison gratuite !","حصلت على توصيل مجاني!"],
["Add {n} more for free delivery.","Ajoutez {n} pour la livraison gratuite.","أضف {n} للحصول على توصيل مجاني."],
["Send Order","Envoyer la commande sur WhatsApp","أرسل الطلب عبر واتساب"],["Your order is ready","Votre commande est prête","طلبك جاهز"],
["WhatsApp should open with your order. If it did not, use the link below. Your order is placed only after you send the message.","WhatsApp devrait s'ouvrir avec votre commande. Sinon, utilisez le lien ci-dessous. La commande n'est passée qu'après l'envoi du message.","سيفتح واتساب مع طلبك. إن لم يفتح، استخدم الرابط أدناه. لا يتم الطلب إلا بعد إرسال الرسالة."],
["Open WhatsApp to send your order","Ouvrir WhatsApp pour envoyer la commande","افتح واتساب لإرسال الطلب"],
["Please select today or a future date.","Veuillez choisir aujourd'hui ou une date future.","اختر تاريخ اليوم أو تاريخاً لاحقاً."],
["Please select a product and a valid quantity.","Veuillez choisir un produit et une quantité valide.","اختر منتجاً وكمية صحيحة."],
["This product is no longer available.","Ce produit n'est plus disponible.","هذا المنتج لم يعد متوفراً."],
["Add products and detect your GPS location first.","Ajoutez des produits et détectez votre position d'abord.","أضف منتجات وحدد موقعك أولاً."],
["Follow La Bella","Suivez La Bella","تابع لابيلا"],["Follow us for new dishes, drinks and special offers.","Suivez-nous pour les nouveautés et offres spéciales.","تابعنا للاطلاع على الأطباق الجديدة والعروض."],
["Follow our page","Suivez notre page","تابع صفحتنا"],["Visit our website","Visitez notre site","زوروا موقعنا"],["See our dishes","Voir nos plats","شاهد أطباقنا"],["Watch our videos","Regardez nos vidéos","شاهد فيديوهاتنا"],["Contact us","Contactez-nous","تواصل معنا"],
["Good Food. Great Memories.","Bonne cuisine. Beaux souvenirs.","طعام رائع. ذكريات جميلة."],["Opening Hours:","Horaires :","ساعات العمل:"],["Closed","Fermé","مغلق"],["Every day","Tous les jours","كل يوم"],
["Select a date to see the available times.","Choisissez une date pour voir les horaires disponibles.","اختر تاريخاً لعرض الأوقات المتاحة."],
["The restaurant is closed on this day. Please choose another date.","Le restaurant est fermé ce jour-là. Veuillez choisir une autre date.","المطعم مغلق في هذا اليوم. اختر تاريخاً آخر."],
["No more times are available today. Please choose another date.","Plus aucun horaire disponible aujourd'hui. Veuillez choisir une autre date.","لا توجد أوقات متاحة اليوم. اختر تاريخاً آخر."]
,
  ...[3, 4, 5, 6, 7, 8].map(n => [n + " people", n + " personnes", n + " أشخاص"])
];
const DICT = { fr: {}, ar: {} };
I18N_ROWS.forEach(([en, fr, ar]) => { DICT.fr[en] = fr; DICT.ar[en] = ar; });
const LOCALE = {};
const LANG_KEY = "laBellaLangV1";
let currentLang = "en";
const t = key => (currentLang === "en" ? key : DICT[currentLang][key]) || key;

/* ========== HELPERS ========== */
const $ = id => document.getElementById(id);
const clone = items => items.map(item => ({ ...item }));
const showElement = (el, visible) => { el.hidden = !visible; };

function makeElement(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined && text !== null) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function formatDA(value) {
  return Number(value).toLocaleString("en-US") + " DA";
}

function validImageURL(value) {
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

// Accepts web URLs and uploaded images (stored as data URLs).
function validHeroSource(value) {
  return validImageURL(value) || /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value);
}

function createImage(url, alt) {
  const img = document.createElement("img");
  img.alt = alt;
  img.loading = "lazy";
  img.addEventListener("error", () => { img.removeAttribute("src"); img.alt = "Image unavailable"; }, { once: true });
  if (validHeroSource(url)) img.src = url;
  return img;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("The image could not be loaded. Please try another image."));
    img.src = src;
  });
}

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : "item-" + Date.now() + "-" + Math.random().toString(36).slice(2);
}

/* ========== STORAGE & CATALOG STATE ========== */
function isValidItem(item, kind) {
  return Boolean(item) &&
    typeof item.id === "string" && typeof item.name === "string" &&
    typeof item.description === "string" && typeof item.image === "string" &&
    typeof item.available === "boolean" && Number.isFinite(item.price) && item.price >= 0 &&
    (item.category === undefined ? kind === "meal" : item.category in CATEGORIES[kind]) &&
    (item.badge === undefined || item.badge in BADGES);
}

function loadCatalog(kind) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[kind]);
    if (raw === null) return clone(DEFAULTS[kind]);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(item => isValidItem(item, kind))) throw new Error("Invalid saved data");
    return parsed;
  } catch (error) {
    console.error("Storage load failed:", kind, error);
    return clone(DEFAULTS[kind]);
  }
}

function persist(kind) {
  try {
    localStorage.setItem(STORAGE_KEYS[kind], JSON.stringify(catalog[kind]));
    return true;
  } catch (error) {
    console.error("Storage save failed:", error);
    alert(t("Could not save changes. Browser storage may be unavailable or full."));
    return false;
  }
}

const catalog = { meal: loadCatalog("meal"), drink: loadCatalog("drink") };
let cart = loadCart();
let appliedCode = null;
let promoState = null;
let gpsState = { key: "Location not detected." };
const mealFilter = { category: "all" };
let searchQuery = "";
let customerLocation = null;
let distanceKm = null;
let isAdminLoggedIn = false;

/* ========== DISCOUNT CODES (STATE) ========== */
function isValidPromo(p) {
  return Boolean(p) && typeof p.code === "string" && /^[A-Za-z0-9_-]{3,30}$/.test(p.code) &&
    (p.type === "percent" || p.type === "fixed") && Number.isInteger(p.value) && p.value >= 1 &&
    (p.type === "percent" ? p.value <= 100 : p.value <= MAX_PRICE) && typeof p.active === "boolean";
}

function loadPromos() {
  try {
    const raw = localStorage.getItem(PROMO_KEY);
    if (raw === null) return clone(DEFAULT_PROMOS);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidPromo)) throw new Error("Invalid saved data");
    return parsed;
  } catch (error) {
    console.error("Promo load failed:", error);
    return clone(DEFAULT_PROMOS);
  }
}

let promos = loadPromos();

const promoLabel = p => (p.type === "percent" ? p.value + "%" : formatDA(p.value));
// Always looks the code up live, so deactivating/deleting it removes the discount immediately.
const activePromo = () => (appliedCode ? promos.find(p => p.active && p.code === appliedCode) || null : null);
const calcDiscount = (p, total) => (p.type === "percent" ? Math.round(total * p.value / 100) : Math.min(p.value, total));

/* ========== RESTAURANT LOCATION (STATE) ========== */
function isValidLocation(location) {
  return Boolean(location) && Number.isFinite(location.lat) && Number.isFinite(location.lng) &&
    Math.abs(location.lat) <= 90 && Math.abs(location.lng) <= 180;
}

function loadLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_KEY);
    if (raw === null) return { ...DEFAULT_LOCATION };
    const parsed = JSON.parse(raw);
    if (!isValidLocation(parsed)) throw new Error("Invalid saved data");
    return { lat: parsed.lat, lng: parsed.lng };
  } catch (error) {
    console.error("Restaurant location load failed:", error);
    return { ...DEFAULT_LOCATION };
  }
}

let restaurantLocation = loadLocation();

/** Reads "36.7538, 3.0588" or a Google Maps link (…@lat,lng… / ?q=lat,lng / …!3dlat!4dlng…). */
function parseCoordinates(text) {
  const number = "(-?\\d+(?:\\.\\d+)?)";
  const patterns = [
    new RegExp("^\\s*" + number + "\\s*[,;\\s]\\s*" + number + "\\s*$"),
    new RegExp("@" + number + "," + number),
    new RegExp("!3d" + number + "!4d" + number),
    new RegExp("[?&](?:q|ll|query|center|destination)=" + number + "(?:,|%2C)\\s*" + number)
  ];
  let decoded = text;
  try { decoded = decodeURIComponent(text); } catch { /* keep the raw text */ }
  for (const candidate of [text.trim(), decoded.trim()]) {
    for (const pattern of patterns) {
      const match = candidate.match(pattern);
      if (match) {
        const found = { lat: Number(match[1]), lng: Number(match[2]) };
        if (isValidLocation(found)) return found;
      }
    }
  }
  return null;
}

/* ========== OPENING HOURS (STATE) ========== */
const cloneHours = hours => JSON.parse(JSON.stringify(hours));
const toMin = text => Number(text.slice(0, 2)) * 60 + Number(text.slice(3, 5));
const minToStr = minutes => String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");

/** Shows a time of day in the current language: 7:00 PM / 19h00 / 7:00 مساءً. */
function formatTime(minutes) {
  const h = Math.floor(minutes / 60), mm = String(minutes % 60).padStart(2, "0");
  if (currentLang === "fr") return String(h).padStart(2, "0") + "h" + mm;
  if (!["en", "fr", "ar"].includes(currentLang)) return new Intl.DateTimeFormat(LOCALE[currentLang] || currentLang, { hour: "numeric", minute: "2-digit" }).format(new Date(2023, 0, 1, h, minutes % 60));
  const h12 = h % 12 || 12;
  if (currentLang === "ar") return h12 + ":" + mm + " " + (h === 12 ? "ظهراً" : h > 12 ? "مساءً" : "صباحاً");
  return h12 + ":" + mm + " " + (h < 12 ? "AM" : "PM");
}

const weekdayName = index => new Intl.DateTimeFormat(LOCALE[currentLang] || currentLang, { weekday: "long" }).format(new Date(2023, 0, 1 + index));
const weekdayOf = dateString => new Date(dateString + "T12:00:00").getDay();

/** Reservation times offered on one weekday: every slot in each shift, up to the last-booking margin. */
function slotsForDay(dayIndex, hours = hoursSettings) {
  const day = hours.days[dayIndex];
  if (!day || day.closed) return [];
  const slots = [];
  day.periods.forEach(period => {
    const last = toMin(period.close) - hours.lastBookingBefore;
    for (let minute = toMin(period.open); minute <= last; minute += hours.slotMinutes) slots.push(minute);
  });
  return slots;
}

/** Returns a message describing the first problem, or "" when the hours are valid. */
function hoursError(h) {
  if (!SLOT_CHOICES.includes(h.slotMinutes) || !BEFORE_CHOICES.includes(h.lastBookingBefore)) return "Choose valid reservation settings.";
  for (let i = 0; i < 7; i++) {
    const day = h.days[i], name = DAY_NAMES[i];
    if (day.closed) continue;
    if (!day.periods.length) return name + ": enter opening and closing times, or mark the day as closed.";
    for (const period of day.periods) {
      if (!TIME_RE.test(period.open) || !TIME_RE.test(period.close)) return name + ": fill in both the opening and closing time of each shift.";
      if (toMin(period.open) >= toMin(period.close)) return name + ": closing time must be after opening time (the latest is 23:59).";
    }
    if (day.periods.length === 2 && toMin(day.periods[1].open) < toMin(day.periods[0].close)) return name + ": the second shift must start after the first one ends.";
    if (!slotsForDay(i, h).length) return name + ": no reservation time fits. Lower the \"last reservation before closing\" setting or open earlier.";
  }
  return "";
}

function isValidHours(h) {
  return Boolean(h) && Array.isArray(h.days) && h.days.length === 7 &&
    h.days.every(day => day && typeof day.closed === "boolean" && Array.isArray(day.periods) && day.periods.length <= 2 &&
      day.periods.every(period => period && typeof period.open === "string" && typeof period.close === "string")) &&
    hoursError(h) === "";
}

function loadHours() {
  try {
    const raw = localStorage.getItem(HOURS_KEY);
    if (raw === null) return cloneHours(DEFAULT_HOURS);
    const parsed = JSON.parse(raw);
    if (!isValidHours(parsed)) throw new Error("Invalid saved data");
    return parsed;
  } catch (error) {
    console.error("Opening hours load failed:", error);
    return cloneHours(DEFAULT_HOURS);
  }
}

let hoursSettings = loadHours();

/** Footer: groups neighbouring days that share the same hours (e.g. "Sunday – Thursday: 12:00 PM – 10:00 PM"). */
function renderFooterHours() {
  const box = $("footerHours");
  box.replaceChildren(makeElement("p", t("Opening Hours:")));
  const overnight = p => (p.length === 2 && p[0].close === "23:59" && p[1].open === "00:00" ? [{ open: p[0].open, close: p[1].close }] : p);
  const signature = day => (day.closed ? "closed" : day.periods.map(period => period.open + "-" + period.close).join("|"));
  const describe = day => (day.closed ? t("Closed") : overnight(day.periods).map(period => formatTime(toMin(period.open)) + " – " + formatTime(toMin(period.close))).join("  |  "));
  const groups = [];
  hoursSettings.days.forEach((day, index) => {
    const last = groups[groups.length - 1];
    if (last && last.signature === signature(day)) last.to = index;
    else groups.push({ signature: signature(day), from: index, to: index, day });
  });
  groups.forEach(group => {
    const label = groups.length === 1 ? t("Every day")
      : group.from === group.to ? weekdayName(group.from)
      : weekdayName(group.from) + " – " + weekdayName(group.to);
    box.appendChild(makeElement("p", label + ": " + describe(group.day)));
  });
}

/* ========== DELIVERY FEES (STATE) ========== */
function isValidDelivery(d) {
  return Boolean(d) && (d.mode === "km" || d.mode === "flat") &&
    [d.amount, d.minFee, d.freeOver].every(value => Number.isInteger(value) && value >= 0 && value <= MAX_PRICE);
}

function loadDelivery() {
  try {
    const raw = localStorage.getItem(DELIVERY_KEY);
    if (raw === null) return { ...DEFAULT_DELIVERY };
    const parsed = JSON.parse(raw);
    if (!isValidDelivery(parsed)) throw new Error("Invalid saved data");
    return parsed;
  } catch (error) {
    console.error("Delivery settings load failed:", error);
    return { ...DEFAULT_DELIVERY };
  }
}

let delivery = loadDelivery();

const deliveryIsFree = d => (d.mode === "flat" ? d.amount === 0 : d.amount === 0 && d.minFee === 0);

/** Public text above the delivery form, always built from the owner's current settings. */
function renderDeliveryNotice() {
  const d = delivery;
  const alwaysFree = deliveryIsFree(d);
  let line;
  if (alwaysFree) {
    line = t("Delivery is free for all orders.");
  } else if (d.mode === "flat") {
    line = t("Flat delivery fee: {r}.").replace("{r}", formatDA(d.amount));
  } else {
    line = t("Delivery costs {r} per kilometer.").replace("{r}", formatDA(d.amount));
    if (d.minFee > 0) line += " " + t("Minimum delivery fee: {m}.").replace("{m}", formatDA(d.minFee));
  }
  $("deliveryRateNotice").textContent = line;
  $("deliveryFreeNotice").textContent = t("Free delivery for orders over {n}.").replace("{n}", formatDA(d.freeOver));
  showElement($("deliveryFreeNotice"), d.freeOver > 0 && !alwaysFree);
  showElement($("deliveryDistanceNote"), d.mode === "km" && !alwaysFree);
}

/* ========== WHATSAPP NUMBER & SOCIAL LINKS (STATE) ========== */
const validWhatsapp = number => /^[1-9]\d{7,14}$/.test(number);

function loadWhatsapp() {
  try {
    const raw = localStorage.getItem(WHATSAPP_KEY);
    return raw !== null && validWhatsapp(raw) ? raw : DEFAULT_WHATSAPP;
  } catch {
    return DEFAULT_WHATSAPP;
  }
}

let whatsappNumber = loadWhatsapp();

function isValidSocial(link) {
  return Boolean(link) && typeof link.id === "string" && link.platform in SOCIAL_PLATFORMS &&
    typeof link.label === "string" && link.label.length <= 40 &&
    typeof link.url === "string" && validImageURL(link.url);
}

function loadSocials() {
  try {
    const raw = localStorage.getItem(SOCIAL_KEY);
    if (raw === null) return clone(DEFAULT_SOCIALS);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidSocial)) throw new Error("Invalid saved data");
    return parsed;
  } catch (error) {
    console.error("Social links load failed:", error);
    return clone(DEFAULT_SOCIALS);
  }
}

let socials = loadSocials();

// Lets the owner type "instagram.com/page" without "https://".
function normalizeLink(value) {
  const text = value.trim();
  return text && !/^[a-z][a-z0-9+.-]*:/i.test(text) ? "https://" + text : text;
}

/** Public "Follow La Bella" cards: the owner's links, plus a WhatsApp card that follows the saved number. */
function renderSocial() {
  const box = $("socialContainer");
  box.replaceChildren();
  const cards = [
    ...socials.map(link => ({ info: SOCIAL_PLATFORMS[link.platform], name: link.label || SOCIAL_PLATFORMS[link.platform].name, url: link.url })),
    { info: { icon: "fa-brands fa-whatsapp", sub: "Contact us" }, name: "WhatsApp", url: "https://wa.me/" + whatsappNumber }
  ];
  cards.forEach(({ info, name, url }) => {
    const card = makeElement("a", null, "social-card");
    card.href = url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    const icon = makeElement("span");
    icon.appendChild(makeElement("i", null, info.icon));
    card.append(icon, makeElement("h3", name), makeElement("p", t(info.sub)));
    box.appendChild(card);
  });
}

/** Applies a change to one catalog, saves it, and rolls back if saving fails. */
function commit(kind, mutate) {
  const previous = clone(catalog[kind]);
  catalog[kind] = mutate(catalog[kind]);
  if (!persist(kind)) {
    catalog[kind] = previous;
    return false;
  }
  refreshAll();
  return true;
}

function activeDrinkCategory() {
  return document.querySelector(".drink-filter.active")?.dataset.category || "all";
}

function refreshAll() {
  // Drop cart entries whose product was deleted.
  cart = cart.filter(entry => catalog[entry.kind].some(item => item.id === entry.id));
  renderPublicMenu();
  renderDrinks(activeDrinkCategory());
  renderAdminLists();
  updateProductOptions();
  renderCart();
  renderSocial();
  renderDeliveryNotice();
  renderFooterHours();
  updateSearchSummary();
  if (!$("searchResults").hidden) renderSearchResults();
}

/* ========== PUBLIC MENUS ========== */
function createProductCard(item, kind) {
  const prefix = kind === "drink" ? "drink" : "menu";
  const card = makeElement("article", null, prefix + "-card");
  card.dataset.productId = item.id;
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-haspopup", "dialog");
  card.addEventListener("click", () => openOrderModal(kind, item.id));
  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openOrderModal(kind, item.id); }
  });
  if (!item.available) card.classList.add("unavailable-card");

  const info = makeElement("div", null, prefix + "-info");
  if (item.badge && BADGES[item.badge]) {
    const badge = makeElement("span", t(BADGES[item.badge]), "badge");
    const color = BADGE_COLORS[item.badge];
    if (/^#[0-9a-f]{6}$/i.test(color || "")) {
      const n = parseInt(color.slice(1), 16);
      badge.style.background = color;
      badge.style.color = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? "#2b1a10" : "#fff";
    }
    info.appendChild(badge);
  }
  info.append(
    makeElement("h3", item.name),
    makeElement("p", item.description),
    makeElement("span", formatDA(item.price), kind === "drink" ? "drink-price" : "price"),
    makeElement("span", t(item.available ? "Available" : "Currently unavailable"),
      "availability " + (item.available ? "available" : "unavailable"))
  );
  card.append(createImage(item.image, item.name), info);
  return card;
}

function renderCards(containerId, items, emptyText, kind) {
  const container = $(containerId);
  container.replaceChildren();
  if (!items.length) {
    container.appendChild(makeElement("p", t(emptyText), "empty-menu"));
    return;
  }
  items.forEach(item => container.appendChild(createProductCard(item, kind)));
}

function renderPublicMenu() {
  const items = catalog.meal.filter(meal =>
    mealFilter.category === "all" || (meal.category || "other") === mealFilter.category);
  const filtered = mealFilter.category !== "all";
  renderCards("menuContainer", items, filtered ? "No meals match your search." : "No meals available.", "meal");
}

function buildMealFilters() {
  const box = $("mealCategories");
  box.replaceChildren();
  [["all", "All Meals"], ...Object.entries(MEAL_CATEGORIES)].forEach(([value, label]) => {
    const button = makeElement("button", t(label), "meal-filter" + (value === mealFilter.category ? " active" : ""));
    button.type = "button";
    button.addEventListener("click", () => {
      box.querySelectorAll(".meal-filter").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      mealFilter.category = value;
      renderPublicMenu();
    });
    box.appendChild(button);
  });
}

const matchesSearch = item => !searchQuery || searchScore(item) > 0;

function renderDrinks(category = "all") {
  const items = catalog.drink.filter(drink => category === "all" || drink.category === category);
  renderCards("drinksContainer", items, "No drinks in this category yet.", "drink");
}

document.querySelectorAll(".drink-filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".drink-filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderDrinks(button.dataset.category);
  });
});

/* ========== ADMIN PANEL ========== */
const adminSection = $("adminSection");
const productForm = $("productForm");

$("adminNavButton")?.addEventListener("click", () => {
  adminSection.classList.toggle("hidden");
  if (!adminSection.classList.contains("hidden")) {
    adminSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

$("adminLoginForm").addEventListener("submit", event => {
  event.preventDefault();
  const password = $("adminPassword");

  if (password.value === ADMIN_PASSWORD) {
    isAdminLoggedIn = true;
    $("adminLogin").classList.add("hidden");
    $("adminDashboard").classList.remove("hidden");
    $("loginError").textContent = "";
    password.value = "";
    renderAdminLists();
    fillDeliveryForm();
    fillHoursForm();
    fillLocationForm();
  } else {
    $("loginError").textContent = "Incorrect password.";
    password.value = "";
    password.focus();
  }
});

$("logoutButton").addEventListener("click", () => {
  isAdminLoggedIn = false;
  $("adminDashboard").classList.add("hidden");
  $("adminLogin").classList.remove("hidden");
  productForm.classList.add("hidden");
  $("adminLoginForm").reset();
  $("loginError").textContent = "";
});

function openProductForm(kind, id = "") {
  if (!isAdminLoggedIn) return;

  const isDrink = kind === "drink";
  const item = id ? catalog[kind].find(entry => entry.id === id) : null;
  if (id && !item) return;

  productForm.reset();
  resetProductImage(item ? item.image : "");
  $("productId").value = id;
  $("productKind").value = kind;
  $("productAvailable").value = "true";
  $("productCategory").replaceChildren(...Object.entries(CATEGORIES[kind]).map(([value, label]) => {
    const option = makeElement("option", label);
    option.value = value;
    return option;
  }));
  $("productBadge").value = "";
  $("productFormTitle").textContent = (id ? "Edit " : "Add ") + (isDrink ? "Drink" : "Meal");
  $("productFormMessage").textContent = "";

  if (item) {
    $("productName").value = item.name;
    $("productDescription").value = item.description;
    $("productPrice").value = item.price;
    $("productAvailable").value = String(item.available);
    $("productCategory").value = item.category || "other";
    $("productBadge").value = item.badge || "";
  }

  productForm.classList.remove("hidden");
  productForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

$("addMealButton").addEventListener("click", () => openProductForm("meal"));
$("addDrinkButton").addEventListener("click", () => openProductForm("drink"));
$("cancelProductButton").addEventListener("click", () => {
  productForm.reset();
  resetProductImage();
  productForm.classList.add("hidden");
});

/* ---------- Restaurant location (admin) ---------- */
function renderLocationAdmin() {
  $("locationCurrent").textContent = restaurantLocation.lat.toFixed(6) + ", " + restaurantLocation.lng.toFixed(6);
  $("locationMapLink").href = mapsURL(restaurantLocation);
}

/** Loads the saved coordinates into the form (only on login and save, so typing is never overwritten). */
function fillLocationForm() {
  $("locationLat").value = restaurantLocation.lat;
  $("locationLng").value = restaurantLocation.lng;
}

/** Reads the form; returns null (after showing the reason) when the coordinates are not valid. */
function readLocationForm() {
  const latText = $("locationLat").value.trim(), lngText = $("locationLng").value.trim();
  const location = { lat: Number(latText), lng: Number(lngText) };
  if (!latText || !lngText || !isValidLocation(location)) {
    setNote("locationMessage", "Enter a valid latitude (-90 to 90) and longitude (-180 to 180).", true);
    return null;
  }
  return { lat: Number(location.lat.toFixed(6)), lng: Number(location.lng.toFixed(6)) };
}

/** Browsers only allow GPS on https:// pages (or localhost), never on files opened from the phone's storage. */
function gpsAllowed() {
  return location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
}

/** WhatsApp / Facebook / Instagram... built-in browsers often block GPS without any prompt. */
const inAppBrowser = () => /FBAN|FBAV|Instagram|Line\/|Snapchat|Telegram|WhatsApp|MicroMessenger|TikTok|; wv\)/i.test(navigator.userAgent);

/** Asks for the position. Precise GPS is watched for up to 20 s and the BEST reading wins (the first one is often a rough network guess). If GPS never answers, an approximate position is used. */
function locate(onSuccess, onError, onFallback) {
  let best = null, done = false, watchId = null, timer = null;
  const stop = () => { done = true; clearTimeout(timer); if (watchId !== null) navigator.geolocation.clearWatch(watchId); };
  const fallback = () => {
    if (onFallback) onFallback();
    navigator.geolocation.getCurrentPosition(onSuccess, onError, { enableHighAccuracy: false, timeout: 15000, maximumAge: 0 });
  };
  timer = setTimeout(() => { if (done) return; stop(); if (best) onSuccess(best); else fallback(); }, 20000);
  watchId = navigator.geolocation.watchPosition(
    position => {
      if (done) return;
      if (!best || position.coords.accuracy < best.coords.accuracy) best = position;
      if (position.coords.accuracy <= 40) { stop(); onSuccess(best); }
    },
    error => {
      if (done) return;
      if (error.code === 1) { stop(); onError(error); return; } // permission denied: retrying cannot help
      if (!best) { stop(); fallback(); }
    },
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }
  );
}

const gpsNote = (text, isError) => setNote("locationGpsNote", text, isError);

$("locationGpsButton").addEventListener("click", () => {
  if (!isAdminLoggedIn) return;
  if (!navigator.geolocation) {
    gpsNote("This browser does not support GPS location. Enter the coordinates below instead.", true);
    return;
  }
  if (!gpsAllowed()) {
    gpsNote("GPS is blocked because this page was opened from a file or a non-secure address. Browsers only allow GPS on https:// websites, so no permission request can appear. Upload the site to a host (for example Netlify or GitHub Pages) and open it from its https:// link, or enter the coordinates below by hand or by pasting a Google Maps link.", true);
    return;
  }
  const button = $("locationGpsButton");
  const appHint = inAppBrowser() ? " You seem to be inside another app's browser (WhatsApp, Facebook, Instagram...). These often block GPS: open the link in Chrome or Safari instead." : "";
  button.disabled = true;
  gpsNote("Detecting your location... If your browser asks, choose Allow.", false);
  // Safety net: if the browser never answers, give the button back instead of leaving it stuck.
  const timer = setTimeout(() => {
    button.disabled = false;
    gpsNote("No answer from the browser. Turn on your phone's location (GPS), allow location for this website, then try again." + appHint, true);
  }, 40000);
  const finish = () => { clearTimeout(timer); button.disabled = false; };
  locate(
    position => {
      finish();
      $("locationLat").value = position.coords.latitude.toFixed(6);
      $("locationLng").value = position.coords.longitude.toFixed(6);
      const meters = Math.round(position.coords.accuracy);
      if (meters > 1000) {
        gpsNote("Location detected, but it is NOT accurate (about " + meters + " m off). It probably comes from your internet connection, not real GPS, which is common on computers. Do not save it: use your phone with Location turned on, or paste a Google Maps link of the restaurant below.", true);
      } else {
        gpsNote("Location detected (accuracy about " + meters + " m)." + (meters > 150 ? " This is approximate: go outside or near a window and try again, or enter the coordinates by hand." : "") + " Check it with Preview on Map, then press Save Location.", false);
      }
    },
    error => {
      finish();
      const reasons = {
        1: "Location is blocked for this website. Tap the lock (or settings) icon next to the address bar, open Permissions, set Location to Allow, reload the page and try again. Also check that Location is turned on in your phone's quick settings.",
        2: "Your location is unavailable. Turn on your phone's location (GPS) and try again.",
        3: "GPS request timed out. Go near a window or outside and try again."
      };
      gpsNote((reasons[error.code] || "Could not detect location.") + appHint + " [code " + error.code + "]", true);
    },
    () => gpsNote("No precise GPS signal yet, trying an approximate location...", false)
  );
});

$("locationPasteButton").addEventListener("click", () => {
  const found = parseCoordinates($("locationPaste").value);
  if (!found) {
    setNote("locationMessage", "Could not read coordinates from that text. Paste a full Google Maps link or \"latitude, longitude\" (short maps.app.goo.gl links cannot be read).", true);
    return;
  }
  $("locationLat").value = found.lat;
  $("locationLng").value = found.lng;
  $("locationPaste").value = "";
  setNote("locationMessage", "Coordinates filled in. Check them with Preview on Map, then press Save Location.", false);
});

$("locationPreviewButton").addEventListener("click", () => {
  const location = readLocationForm();
  if (location) window.open(mapsURL(location), "_blank", "noopener");
});

$("locationForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;
  const location = readLocationForm();
  if (!location) return;
  try {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(location));
  } catch (error) {
    console.error("Restaurant location save failed:", error);
    setNote("locationMessage", "Could not save the location. Browser storage may be unavailable or full.", true);
    return;
  }
  restaurantLocation = location;
  fillLocationForm();
  renderLocationAdmin();
  // A customer who already detected their position gets the new distance and fee straight away.
  if (customerLocation) {
    distanceKm = calculateDistanceKm(restaurantLocation, customerLocation);
    setGps("Location detected. Estimated straight-line distance: {d} km.", distanceKm.toFixed(2));
  }
  updateDeliverySummary();
  setNote("locationMessage", "Restaurant location saved. Delivery distances now use the new location.", false);
});

/* ---------- Opening hours (admin) ---------- */
const HOURS_FIELDS = [["from1", "Opens"], ["to1", "Closes"], ["from2", "2nd shift opens (optional)"], ["to2", "2nd shift closes"]];

function syncHoursDay(index) {
  const open = $("hoursOpen-" + index).checked;
  HOURS_FIELDS.forEach(([key]) => { $(`hours-${key}-${index}`).disabled = !open; });
  $("hoursOpen-" + index).closest(".hours-day").classList.toggle("is-closed", !open);
}

function buildHoursForm() {
  const box = $("hoursDays");
  DAY_NAMES.forEach((name, index) => {
    const check = document.createElement("input");
    check.type = "checkbox";
    check.id = "hoursOpen-" + index;
    check.addEventListener("change", () => syncHoursDay(index));
    const label = makeElement("label", null, "hours-day-name");
    label.htmlFor = check.id;
    label.append(check, " " + name + " — open");

    const head = makeElement("div", null, "hours-day-head");
    head.append(label, createActionButton("Copy to all days", "hours-copy", () => copyHoursToAllDays(index)));

    const grid = makeElement("div", null, "hours-times");
    HOURS_FIELDS.forEach(([key, caption]) => {
      const input = document.createElement("input");
      input.type = "time";
      input.id = `hours-${key}-${index}`;
      const field = makeElement("div");
      const fieldLabel = makeElement("label", caption);
      fieldLabel.htmlFor = input.id;
      field.append(fieldLabel, input);
      grid.appendChild(field);
    });

    const row = makeElement("div", null, "hours-day");
    row.append(head, grid);
    box.appendChild(row);
  });
}

/** Loads the saved hours into the form (only on login, save and reset, so typing is never overwritten). */
function fillHoursForm() {
  hoursSettings.days.forEach((day, index) => {
    $("hoursOpen-" + index).checked = !day.closed;
    const [first, second] = day.periods;
    const values = { from1: first ? first.open : "12:00", to1: first ? first.close : "22:00", from2: second ? second.open : "", to2: second ? second.close : "" };
    HOURS_FIELDS.forEach(([key]) => { $(`hours-${key}-${index}`).value = values[key]; });
    syncHoursDay(index);
  });
  $("hoursSlot").value = String(hoursSettings.slotMinutes);
  $("hoursLastBooking").value = String(hoursSettings.lastBookingBefore);
}

function copyHoursToAllDays(source) {
  const open = $("hoursOpen-" + source).checked;
  DAY_NAMES.forEach((name, index) => {
    $("hoursOpen-" + index).checked = open;
    HOURS_FIELDS.forEach(([key]) => { $(`hours-${key}-${index}`).value = $(`hours-${key}-${source}`).value; });
    syncHoursDay(index);
  });
}

function readHoursForm() {
  const days = DAY_NAMES.map((name, index) => {
    const open = $("hoursOpen-" + index).checked;
    const value = key => $(`hours-${key}-${index}`).value;
    const periods = [];
    if (open) {
      if (value("from1") || value("to1")) periods.push({ open: value("from1"), close: value("to1") });
      if (value("from2") || value("to2")) periods.push({ open: value("from2"), close: value("to2") });
    }
    return { closed: !open, periods };
  });
  return { slotMinutes: Number($("hoursSlot").value), lastBookingBefore: Number($("hoursLastBooking").value), days };
}

function applyHours(next, successText) {
  try {
    if (next === null) localStorage.removeItem(HOURS_KEY);
    else localStorage.setItem(HOURS_KEY, JSON.stringify(next));
  } catch (error) {
    console.error("Opening hours save failed:", error);
    setNote("hoursMessage", "Could not save the opening hours. Browser storage may be unavailable or full.", true);
    return;
  }
  hoursSettings = next === null ? cloneHours(DEFAULT_HOURS) : next;
  fillHoursForm();
  updateOpenStatus();
  renderFooterHours();
  updateTimeSlots();
  setNote("hoursMessage", successText, false);
}

$("hoursForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;
  const next = readHoursForm();
  const problem = hoursError(next);
  if (problem) { setNote("hoursMessage", problem, true); return; }
  applyHours(next, "Opening hours saved. The badge, footer and reservation times now follow them.");
});

$("resetHoursButton").addEventListener("click", () => {
  if (!isAdminLoggedIn || !confirm("Restore the default opening hours?")) return;
  applyHours(null, "Default opening hours restored.");
});

/* ---------- Delivery fees (admin) ---------- */
function describeDelivery(d) {
  const base = d.mode === "flat"
    ? formatDA(d.amount) + " flat fee"
    : formatDA(d.amount) + " per km" + (d.minFee ? " (minimum " + formatDA(d.minFee) + ")" : "");
  return base + " · " + (d.freeOver ? "free delivery over " + formatDA(d.freeOver) : "no free-delivery offer");
}

function renderDeliveryAdmin() {
  $("deliveryCurrent").textContent = describeDelivery(delivery);
}

function updateDeliveryFormMode() {
  const flat = $("deliveryMode").value === "flat";
  $("deliveryAmountLabel").textContent = flat ? "Flat delivery fee (DA)" : "Price per kilometer (DA)";
  $("deliveryMinGroup").hidden = flat;
}

/** Loads the saved fees into the form (only on login, save and reset, so typing is never overwritten). */
function fillDeliveryForm() {
  $("deliveryMode").value = delivery.mode;
  $("deliveryAmount").value = delivery.amount;
  $("deliveryMin").value = delivery.minFee;
  $("deliveryFreeOver").value = delivery.freeOver;
  updateDeliveryFormMode();
}

function applyDelivery(next, successText) {
  try {
    if (next === null) localStorage.removeItem(DELIVERY_KEY);
    else localStorage.setItem(DELIVERY_KEY, JSON.stringify(next));
  } catch (error) {
    console.error("Delivery settings save failed:", error);
    setNote("deliveryFeeMessage", "Could not save the delivery fees. Browser storage may be unavailable or full.", true);
    return;
  }
  delivery = next === null ? { ...DEFAULT_DELIVERY } : next;
  fillDeliveryForm();
  renderDeliveryAdmin();
  renderDeliveryNotice();
  updateDeliverySummary();
  setNote("deliveryFeeMessage", successText, false);
}

$("deliveryMode").addEventListener("change", updateDeliveryFormMode);

$("deliveryFeeForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;
  const mode = $("deliveryMode").value;
  const next = {
    mode,
    amount: Number($("deliveryAmount").value),
    minFee: mode === "flat" ? 0 : Number($("deliveryMin").value),
    freeOver: Number($("deliveryFreeOver").value)
  };
  if (!isValidDelivery(next)) {
    setNote("deliveryFeeMessage", "Enter whole numbers in DA (0 or more).", true);
    return;
  }
  applyDelivery(next, "Delivery fees saved. The new fees apply to every new order.");
});

$("resetDeliveryButton").addEventListener("click", () => {
  if (!isAdminLoggedIn || !confirm("Restore the default delivery fees?")) return;
  applyDelivery(null, "Default delivery fees restored.");
});

/* ---------- WhatsApp number (admin) ---------- */
function setNote(id, text, isError) {
  const el = $(id);
  el.textContent = text;
  el.className = "message " + (isError ? "error" : "success");
  el.hidden = false;
}

function renderWhatsappAdmin() {
  $("whatsappCurrent").textContent = "+" + whatsappNumber;
  $("whatsappTestLink").href = "https://wa.me/" + whatsappNumber;
}

$("whatsappForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;
  // Accept "+213 541-42-09-25", "00213..." etc. and keep digits only.
  const number = $("whatsappInput").value.trim().replace(/[\s().-]/g, "").replace(/^\+/, "").replace(/^00/, "");
  if (!validWhatsapp(number)) {
    setNote("whatsappMessage", "Enter the number with the country code and without a leading 0 (Algeria example: 213541420925).", true);
    return;
  }
  try {
    localStorage.setItem(WHATSAPP_KEY, number);
  } catch (error) {
    console.error("WhatsApp save failed:", error);
    setNote("whatsappMessage", "Could not save the number. Browser storage may be unavailable or full.", true);
    return;
  }
  whatsappNumber = number;
  $("whatsappInput").value = "";
  renderWhatsappAdmin();
  renderSocial();
  setNote("whatsappMessage", "WhatsApp number updated. New reservations and orders will go to +" + number + ".", false);
});

/* ---------- Social media links (admin) ---------- */
const socialForm = $("socialForm");

function commitSocials(mutate) {
  const previous = clone(socials);
  socials = mutate(socials);
  try {
    localStorage.setItem(SOCIAL_KEY, JSON.stringify(socials));
  } catch (error) {
    console.error("Social links save failed:", error);
    socials = previous;
    alert("Could not save changes. Browser storage may be unavailable or full.");
    return false;
  }
  renderSocial();
  renderSocialList();
  return true;
}

function resetSocialForm() {
  socialForm.reset();
  $("socialEditing").value = "";
  $("socialFormTitle").textContent = "Add Social Link";
  $("socialFormMessage").textContent = "";
}

function editSocial(id) {
  const link = socials.find(item => item.id === id);
  if (!link) return;
  $("socialEditing").value = link.id;
  $("socialPlatform").value = link.platform;
  $("socialLabel").value = link.label;
  $("socialUrl").value = link.url;
  $("socialFormTitle").textContent = "Edit Social Link";
  $("socialFormMessage").textContent = "";
  socialForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

socialForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;
  const editing = $("socialEditing").value;
  const message = $("socialFormMessage");
  const link = {
    id: editing || createId(),
    platform: $("socialPlatform").value,
    label: $("socialLabel").value.trim(),
    url: normalizeLink($("socialUrl").value)
  };
  if (!isValidSocial(link)) {
    message.textContent = "Enter a valid link starting with http:// or https:// (display name: up to 40 characters).";
    return;
  }
  if (link.platform === "other" && !link.label) {
    message.textContent = "Give this link a display name.";
    return;
  }
  if (commitSocials(list => editing ? list.map(item => (item.id === editing ? link : item)) : [...list, link])) resetSocialForm();
});

$("cancelSocialButton").addEventListener("click", resetSocialForm);

function renderSocialList() {
  const container = $("socialList");
  container.replaceChildren();
  if (!socials.length) {
    container.appendChild(makeElement("p", "No social links yet."));
    return;
  }
  socials.forEach(link => {
    const info = SOCIAL_PLATFORMS[link.platform];
    const content = makeElement("div", null, "admin-item-content");
    content.append(
      makeElement("h4", info.icon + " " + (link.label || info.name)),
      makeElement("p", link.url)
    );
    const actions = makeElement("div", null, "admin-item-actions");
    actions.append(
      createActionButton("Edit", "edit-button", () => editSocial(link.id)),
      createActionButton("Delete", "delete-button", () => {
        if (isAdminLoggedIn && confirm('Delete "' + (link.label || info.name) + '"?')) commitSocials(list => list.filter(item => item.id !== link.id));
      })
    );
    content.appendChild(actions);
    const row = makeElement("article", null, "admin-item");
    row.appendChild(content);
    container.appendChild(row);
  });
}

/* ---------- Product image: URL or upload ---------- */
const MAX_PRODUCT_UPLOAD = 5 * 1024 * 1024;
const PRODUCT_IMAGE_MAX_SIDE = 900;
let pendingImage = "";   // image chosen by upload (stored as a resized data URL)
let existingImage = "";  // image of the product being edited

function showProductPreview(src) {
  const preview = $("productImagePreview");
  if (src && validHeroSource(src)) {
    preview.src = src;
    preview.hidden = false;
  } else {
    preview.removeAttribute("src");
    preview.hidden = true;
  }
}

function resetProductImage(current = "") {
  pendingImage = "";
  existingImage = current;
  $("productImageFile").value = "";
  // Uploaded images are huge data URLs, so only real links are put in the URL field.
  $("productImage").value = current.startsWith("data:") ? "" : current;
  showProductPreview(current);
}

/** Reads an uploaded file and shrinks it so it fits comfortably in browser storage. */
async function prepareProductImage(file) {
  if (!HERO_TYPES.includes(file.type)) throw new Error("Please choose a JPG, PNG, WebP or GIF image.");
  if (file.size > MAX_PRODUCT_UPLOAD) throw new Error("The image must not exceed 5 MB.");
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read the selected image."));
    reader.readAsDataURL(file);
  });
  const img = await loadImage(source);
  const scale = Math.min(1, PRODUCT_IMAGE_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // transparent PNGs become white instead of black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

$("productImageFile").addEventListener("change", async () => {
  const input = $("productImageFile");
  const message = $("productFormMessage");
  const file = input.files[0];
  if (!file) return;
  message.textContent = "";
  try {
    pendingImage = await prepareProductImage(file);
    $("productImage").value = "";
    showProductPreview(pendingImage);
  } catch (error) {
    input.value = "";
    message.textContent = error.message;
  }
});

// Typing or pasting a link replaces any uploaded image.
$("productImage").addEventListener("input", () => {
  pendingImage = "";
  $("productImageFile").value = "";
  showProductPreview($("productImage").value.trim());
});

productForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;

  const id = $("productId").value;
  const kind = $("productKind").value;
  const message = $("productFormMessage");
  const product = {
    id: id || createId(),
    name: $("productName").value.trim(),
    description: $("productDescription").value.trim(),
    price: Number($("productPrice").value),
    image: pendingImage || $("productImage").value.trim() || (existingImage.startsWith("data:") ? existingImage : ""),
    available: $("productAvailable").value === "true"
  };
  product.category = $("productCategory").value;
  if ($("productBadge").value) product.badge = $("productBadge").value;

  if (!product.image) {
    message.textContent = "Add an image URL or upload an image.";
    return;
  }
  if (!isValidItem(product, kind) || !product.name || !product.description ||
      !Number.isInteger(product.price) || product.price > MAX_PRICE || !validHeroSource(product.image)) {
    message.textContent = "Please check the product details and image URL.";
    return;
  }

  if (id && !catalog[kind].some(item => item.id === id)) {
    message.textContent = "Product not found.";
    return;
  }

  const saved = commit(kind, items =>
    id ? items.map(item => (item.id === id ? product : item)) : [...items, product]);
  if (!saved) return;

  productForm.reset();
  resetProductImage();
  productForm.classList.add("hidden");
  const status = $("adminStatus");
  status.textContent = (id ? "Product updated." : "Product added.") + " Changes saved in this browser.";
  showElement(status, true);
});

function renderAdminLists() {
  if (!isAdminLoggedIn) return;
  renderAdminList("meal", "adminMealsList");
  renderAdminList("drink", "adminDrinksList");
  renderPromoList();
  renderWhatsappAdmin();
  renderSocialList();
  renderDeliveryAdmin();
  renderLocationAdmin();
}

function createActionButton(label, className, handler) {
  const button = makeElement("button", label, className);
  button.type = "button";
  button.addEventListener("click", handler);
  return button;
}

function renderAdminList(kind, targetId) {
  const container = $(targetId);
  const items = catalog[kind];
  container.replaceChildren();

  if (!items.length) {
    container.appendChild(makeElement("p", "No products added yet."));
    return;
  }

  items.forEach(item => {
    const content = makeElement("div", null, "admin-item-content");
    content.append(
      makeElement("h4", item.name),
      makeElement("p", item.description),
      makeElement("p", "Price: " + formatDA(item.price)),
      makeElement("p", "Status: " + (item.available ? "Available" : "Unavailable"))
    );
    content.appendChild(makeElement("p", "Category: " + (CATEGORIES[kind][item.category] || CATEGORIES[kind].other) + (item.badge ? " | Badge: " + BADGES[item.badge] : "")));

    const actions = makeElement("div", null, "admin-item-actions");
    actions.append(
      createActionButton("Edit", "edit-button", () => openProductForm(kind, item.id)),
      createActionButton(item.available ? "Mark Unavailable" : "Mark Available", "toggle-button", () => toggleProduct(kind, item.id)),
      createActionButton("Delete", "delete-button", () => deleteProduct(kind, item.id))
    );
    content.appendChild(actions);

    const row = makeElement("article", null, "admin-item");
    row.append(createImage(item.image, item.name), content);
    container.appendChild(row);
  });
}

/* ---------- Discount codes (admin) ---------- */
const promoForm = $("promoForm");

function commitPromos(mutate) {
  const previous = clone(promos);
  promos = mutate(promos);
  try {
    localStorage.setItem(PROMO_KEY, JSON.stringify(promos));
  } catch (error) {
    console.error("Promo save failed:", error);
    promos = previous;
    alert("Could not save changes. Browser storage may be unavailable or full.");
    return false;
  }
  renderPromoList();
  renderPromo();
  updateDeliverySummary();
  return true;
}

function resetPromoForm() {
  promoForm.reset();
  $("promoEditing").value = "";
  $("promoFormTitle").textContent = "Add Discount Code";
  $("promoFormMessage").textContent = "";
}

function editPromo(code) {
  const p = promos.find(item => item.code === code);
  if (!p) return;
  $("promoEditing").value = p.code;
  $("promoCodeInput").value = p.code;
  $("promoType").value = p.type;
  $("promoValue").value = p.value;
  $("promoActive").value = String(p.active);
  $("promoFormTitle").textContent = "Edit Discount Code";
  $("promoFormMessage").textContent = "";
  promoForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

promoForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!isAdminLoggedIn) return;
  const editing = $("promoEditing").value;
  const message = $("promoFormMessage");
  const promo = {
    code: $("promoCodeInput").value.trim(),
    type: $("promoType").value,
    value: Number($("promoValue").value),
    active: $("promoActive").value === "true"
  };
  if (!isValidPromo(promo)) {
    message.textContent = "Code: 3-30 letters/numbers/-/_ (no spaces). Percentage: 1-100. Fixed amount: a whole number in DA.";
    return;
  }
  if (promos.some(p => p.code.toLowerCase() === promo.code.toLowerCase() && p.code !== editing)) {
    message.textContent = "This code already exists.";
    return;
  }
  const saved = commitPromos(list => editing ? list.map(p => (p.code === editing ? promo : p)) : [...list, promo]);
  if (saved) resetPromoForm();
});

$("cancelPromoButton").addEventListener("click", resetPromoForm);

function renderPromoList() {
  const container = $("promoList");
  container.replaceChildren();
  if (!promos.length) {
    container.appendChild(makeElement("p", "No discount codes yet."));
    return;
  }
  promos.forEach(p => {
    const content = makeElement("div", null, "admin-item-content");
    content.append(
      makeElement("h4", p.code),
      makeElement("p", "Discount: " + promoLabel(p) + " off products"),
      makeElement("p", "Status: " + (p.active ? "Active" : "Disabled"))
    );
    const actions = makeElement("div", null, "admin-item-actions");
    actions.append(
      createActionButton("Edit", "edit-button", () => editPromo(p.code)),
      createActionButton(p.active ? "Disable" : "Enable", "toggle-button", () => {
        if (isAdminLoggedIn) commitPromos(list => list.map(x => (x.code === p.code ? { ...x, active: !x.active } : x)));
      }),
      createActionButton("Delete", "delete-button", () => {
        if (isAdminLoggedIn && confirm('Delete code "' + p.code + '"?')) commitPromos(list => list.filter(x => x.code !== p.code));
      })
    );
    content.appendChild(actions);
    const row = makeElement("article", null, "admin-item");
    row.appendChild(content);
    container.appendChild(row);
  });
}

function toggleProduct(kind, id) {
  if (!isAdminLoggedIn) return;
  commit(kind, items => items.map(item => (item.id === id ? { ...item, available: !item.available } : item)));
}

function deleteProduct(kind, id) {
  if (!isAdminLoggedIn) return;
  const item = catalog[kind].find(entry => entry.id === id);
  if (!item || !confirm('Delete "' + item.name + '"?')) return;
  commit(kind, items => items.filter(entry => entry.id !== id));
}

/* ========== DELIVERY: PRODUCTS & CART ========== */
// One independent picker per category, so meals and drinks are chosen separately.
const PICKERS = {
  meal: { select: "mealProduct", quantity: "mealQuantity", button: "addMealButton2" },
  drink: { select: "drinkProduct", quantity: "drinkQuantity", button: "addDrinkButton2" }
};

function updateProductOptions() {
  Object.entries(PICKERS).forEach(([kind, ids]) => {
    const select = $(ids.select);
    const previous = select.value;
    const products = catalog[kind].filter(item => item.available);
    select.replaceChildren();

    const placeholder = makeElement("option", t("Select a product"));
    placeholder.value = "";
    select.appendChild(placeholder);

    products.forEach(item => {
      const option = makeElement("option", item.name + " — " + formatDA(item.price));
      option.value = item.id;
      select.appendChild(option);
    });

    if (products.some(item => item.id === previous)) select.value = previous;
    $(ids.button).disabled = products.length === 0;
  });
}

/* ---------- Floating cart button: count badge + flying thumbnail ---------- */
function updateCartFab() {
  const fab = $("cartFab");
  if (!fab || Number(fab.dataset.flying || 0) > 0) return;   // wait for the thumbnail to land
  const badge = $("cartFabCount");
  const qty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const prev = fab.dataset.qty === undefined ? null : Number(fab.dataset.qty);
  fab.dataset.qty = qty;
  badge.textContent = qty > 99 ? "99+" : qty;
  badge.hidden = qty === 0;
  fab.setAttribute("aria-label", t("View my order") + (qty ? " (" + qty + ")" : ""));
  if (prev !== null && qty > prev) {
    badge.classList.remove("pop"); fab.classList.remove("catch");
    void fab.offsetWidth;
    badge.classList.add("pop"); fab.classList.add("catch");
  }
}

function playCartFly(kind, id) {
  const fab = $("cartFab");
  const item = catalog[kind].find(entry => entry.id === id);
  if (!fab || !item || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const modalImg = !$("orderModal").hidden && $("orderModalImage").firstElementChild;
  const from = (modalImg || document.activeElement || fab).getBoundingClientRect();
  const to = fab.getBoundingClientRect();
  const size = 76;
  const x0 = from.left + from.width / 2 - size / 2, y0 = from.top + from.height / 2 - size / 2;
  const x1 = to.left + to.width / 2 - size / 2, y1 = to.top + to.height / 2 - size / 2;
  const cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 170;   // control point: the thumbnail travels in an arc
  const flyer = makeElement("div", null, "cart-flyer");
  const img = createImage(item.image, item.name);
  img.loading = "eager";
  flyer.appendChild(img);
  document.body.appendChild(flyer);
  fab.dataset.flying = Number(fab.dataset.flying || 0) + 1;
  const land = () => {
    flyer.remove();
    fab.dataset.flying = Math.max(0, Number(fab.dataset.flying || 0) - 1);
    updateCartFab();
  };
  const frames = [];
  for (let i = 0; i <= 16; i++) {
    const p = i / 16, q = 1 - p;
    const x = q * q * x0 + 2 * q * p * cx + p * p * x1;
    const y = q * q * y0 + 2 * q * p * cy + p * p * y1;
    frames.push({ transform: `translate(${x}px, ${y}px) scale(${1 - 0.72 * p}) rotate(${p * 160}deg)`, opacity: p > 0.9 ? 1 - (p - 0.9) * 6 : 1 });
  }
  const anim = flyer.animate(frames, { duration: 900, easing: "cubic-bezier(.45,0,.35,1)", fill: "forwards" });
  anim.onfinish = land;
  anim.oncancel = land;
}

$("cartFab").addEventListener("click", () => {
  if (!$("cartList").offsetParent) return location.assign("order.html");
  $("cartList").scrollIntoView({ behavior: "smooth", block: "center" });
});

/** Adds a product to the cart. Returns null on success, or the (untranslated) error text. */
function addToCart(kind, id, quantity) {
  if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return "Please select a product and a valid quantity.";
  }
  const item = catalog[kind].find(entry => entry.id === id && entry.available);
  if (!item) return "This product is no longer available.";

  const existing = cart.find(entry => entry.kind === kind && entry.id === id);
  if (existing) {
    if (existing.quantity + quantity > MAX_QUANTITY) return "Maximum quantity per product is {n}.";
    existing.quantity += quantity;
  } else {
    cart.push({ kind, id, name: item.name, price: item.price, quantity });
  }
  playCartFly(kind, id);
  renderCart();
  return null;
}

const cartError = text => t(text).replace("{n}", MAX_QUANTITY);

Object.entries(PICKERS).forEach(([kind, ids]) => {
  $(ids.button).addEventListener("click", () => {
    const error = addToCart(kind, $(ids.select).value, Number($(ids.quantity).value));
    if (error) {
      alert(cartError(error));
      if (error.startsWith("This product")) updateProductOptions();
      return;
    }
    $(ids.quantity).value = "1";
  });
});

/* ---------- Click a product card: confirm, then add to the order ---------- */
let orderState = null;
let toastTimer = null;

function showToast(text, actionLabel, onAction) {
  const toast = $("toast");
  toast.replaceChildren(makeElement("span", text));
  if (actionLabel) {
    const button = makeElement("button", actionLabel);
    button.type = "button";
    button.addEventListener("click", () => { toast.hidden = true; onAction(); });
    toast.appendChild(button);
  }
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
}

function updateOrderModal() {
  const item = catalog[orderState.kind].find(entry => entry.id === orderState.id);
  $("orderQtyValue").textContent = orderState.quantity;
  $("orderModalPrice").textContent = item ? formatDA(item.price * orderState.quantity) : "";
}

function openOrderModal(kind, id) {
  const item = catalog[kind].find(entry => entry.id === id);
  if (!item) return;
  if (!item.available) { showToast(t("Currently unavailable")); return; }

  orderState = { kind, id, quantity: 1 };
  const image = createImage(item.image, item.name);
  image.loading = "eager";
  $("orderModalImage").replaceChildren(image);
  $("orderModalName").textContent = item.name;
  $("orderModalError").hidden = true;
  updateOrderModal();
  $("orderModal").hidden = false;
  document.body.style.overflow = "hidden";
  (orderType === "table" ? $("orderConfirmTable") : $("orderConfirm")).focus();
}

function closeOrderModal() {
  $("orderModal").hidden = true;
  document.body.style.overflow = "";
  orderState = null;
}

$("orderQtyMinus").addEventListener("click", () => {
  if (orderState && orderState.quantity > 1) { orderState.quantity--; updateOrderModal(); }
});
$("orderQtyPlus").addEventListener("click", () => {
  if (orderState && orderState.quantity < MAX_QUANTITY) { orderState.quantity++; updateOrderModal(); }
});
$("orderCancel").addEventListener("click", closeOrderModal);
$("orderModal").addEventListener("click", event => { if (event.target === $("orderModal")) closeOrderModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("orderModal").hidden) closeOrderModal(); });

function confirmOrder(type) {
  if (!orderState) return;
  const error = addToCart(orderState.kind, orderState.id, orderState.quantity);
  if (error) {
    const box = $("orderModalError");
    box.textContent = cartError(error);
    box.hidden = false;
    return;
  }
  closeOrderModal();
  setOrderType(type);
}
$("orderConfirm").addEventListener("click", () => confirmOrder("delivery"));
$("orderConfirmTable").addEventListener("click", () => confirmOrder("table"));

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return saved.flatMap(entry => {
      const item = catalog[entry.kind]?.find(product => product.id === entry.id && product.available);
      const valid = item && Number.isInteger(entry.quantity) && entry.quantity >= 1 && entry.quantity <= MAX_QUANTITY;
      return valid ? [{ kind: entry.kind, id: item.id, name: item.name, price: item.price, quantity: entry.quantity }] : [];
    });
  } catch {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (error) { console.error("Cart save failed:", error); }
}

function cartTrashIcon() {
  return '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<g class="lid"><path d="M3.5 6.5h17"/><path d="M9 6.5V4.8c0-.7.6-1.3 1.3-1.3h3.4c.7 0 1.3.6 1.3 1.3v1.7"/></g>'
    + '<path d="M5.8 6.5l.9 12.2c.1 1 .9 1.8 1.9 1.8h6.8c1 0 1.8-.8 1.9-1.8l.9-12.2"/><path d="M10 10.5v6M14 10.5v6"/></svg>';
}

/** Plays the removal animation on the row, then takes the entry out of the order. */
function removeCartEntry(entry, row) {
  if (row.classList.contains("removing")) return;
  const finish = () => {
    const index = cart.indexOf(entry);
    if (index > -1) cart.splice(index, 1);
    renderCart();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
  row.style.setProperty("--h", row.offsetHeight + "px");
  row.classList.add("removing");
  setTimeout(finish, 510);
}

function renderCart() {
  const container = $("cartList");
  container.replaceChildren();
  if (!cart.length) container.appendChild(makeElement("p", t("Your order is empty.")));

  ["meal", "drink"].forEach(kind => {
    const entries = cart.filter(entry => entry.kind === kind);
    if (!entries.length) return;
    container.appendChild(makeElement("h4", t(kind === "meal" ? "Meals" : "Drinks"), "cart-group"));
    entries.forEach(entry => {
      const row = makeElement("div", null, "cart-item");
      const label = makeElement("span", `${entry.name} × ${entry.quantity} — ${formatDA(entry.price * entry.quantity)}`);
      const remove = makeElement("button", null, "cart-remove");
      remove.type = "button";
      remove.innerHTML = cartTrashIcon();
      remove.title = t("Remove");
      remove.setAttribute("aria-label", t("Remove") + ": " + entry.name);
      remove.addEventListener("click", () => removeCartEntry(entry, row));
      row.append(label, remove);
      container.appendChild(row);
    });
  });

  saveCart();
  updateDeliverySummary();
  updateCartFab();
}

function updateDeliverySummary() {
  const productTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const promo = activePromo();
  const discount = promo ? calcDiscount(promo, productTotal) : 0;
  const freeDelivery = delivery.freeOver > 0 && productTotal > delivery.freeOver;
  const needsGps = delivery.mode === "km";
  // Per-km fees are rounded up to the next whole dinar and never go below the minimum fee.
  const dine = orderType === "table";
  const fee = dine || freeDelivery ? 0
    : delivery.mode === "flat" ? delivery.amount
    : distanceKm === null ? 0
    : Math.max(delivery.minFee, Math.ceil(distanceKm * delivery.amount));
  const total = productTotal - discount + fee;

  $("deliveryDistance").textContent = distanceKm === null ? "--" : distanceKm.toFixed(2) + " km";
  $("mealTotal").textContent = formatDA(productTotal);
  showElement($("discountRow"), discount > 0);
  $("discountAmount").textContent = "-" + formatDA(discount);
  $("deliveryFee").textContent = freeDelivery ? t("Free")
    : needsGps && distanceKm === null ? t("Waiting for GPS")
    : fee === 0 ? t("Free") : formatDA(fee);
  $("orderTotal").textContent = formatDA(total);

  const hint = $("freeDeliveryHint");
  showElement(hint, !dine && productTotal > 0 && delivery.freeOver > 0);
  hint.textContent = freeDelivery
    ? t("You qualify for free delivery!")
    : t("Add {n} more for free delivery.").replace("{n}", formatDA(delivery.freeOver + 1 - productTotal));

  $("submitDeliveryButton").disabled = !cart.length || (!dine && !customerLocation);
  return { productTotal, discount, fee, total };
}

function renderPromo() {
  const message = $("promoMessage");
  if (promoState === true && !activePromo()) promoState = null; // code was disabled/removed by the owner
  if (promoState === null) { message.textContent = ""; message.className = ""; return; }
  message.className = "message " + (promoState ? "success" : "error");
  message.textContent = promoState
    ? t("Code applied: {r} off your products.").replace("{r}", promoLabel(activePromo()))
    : t("Invalid discount code.");
}

function setGps(key, d = "") {
  gpsState = { key, d };
  $("gpsStatus").textContent = t(key).replace("{d}", d);
}

$("applyPromoButton").addEventListener("click", () => {
  const entered = $("promoCode").value.trim().toLowerCase();
  const promo = promos.find(p => p.active && p.code.toLowerCase() === entered);
  appliedCode = promo ? promo.code : null;
  promoState = Boolean(promo);
  renderPromo();
  updateDeliverySummary();
});

/* ========== GPS & DISTANCE ========== */
// Haversine formula: straight-line distance between two coordinates.
function calculateDistanceKm(a, b) {
  const earthRadiusKm = 6371;
  const rad = degrees => degrees * Math.PI / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(Math.min(1, h)));
}

const whatsappLink = text => "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(text);
const mapsURL = ({ lat, lng }) => "https://www.google.com/maps?q=" + lat + "," + lng;

$("getLocationButton").addEventListener("click", () => {
  const status = $("gpsStatus");
  const button = $("getLocationButton");

  if (!navigator.geolocation) {
    setGps("Your browser does not support GPS location.");
    return;
  }
  if (!gpsAllowed()) {
    setGps("GPS only works on a secure (https://) website. Please open the website from its https:// link.");
    return;
  }

  button.disabled = true;
  setGps("Detecting your location...");

  locate(
    position => {
      customerLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
      distanceKm = calculateDistanceKm(restaurantLocation, customerLocation);

      setGps("Location detected. Estimated straight-line distance: {d} km.", distanceKm.toFixed(2));
      $("mapLink").href = mapsURL(customerLocation);
      $("deliveryMapContainer").classList.remove("hidden");

      button.disabled = false;
      updateDeliverySummary();
    },
    error => {
      customerLocation = null;
      distanceKm = null;
      const messages = {
        1: "Location permission denied. Allow location access in your browser.",
        2: "Your location is unavailable. Please try again.",
        3: "GPS request timed out. Please try again."
      };
      setGps(messages[error.code] || "Could not detect location.");
      $("deliveryMapContainer").classList.add("hidden");
      button.disabled = false;
      updateDeliverySummary();
    }
  );
});

/* ========== ORDER TYPE: delivery or served at the table ========== */
var orderType = "delivery";
function setOrderType(type) {
  const radio = document.querySelector('input[name="orderType"][value="' + type + '"]');
  if (radio) radio.checked = true;
  applyOrderType(type);
}
function applyOrderType(type) {
  orderType = type;
  document.querySelector(".delivery-container").dataset.mode = type;
  const dine = type === "table";
  $("customerAddress").required = !dine;
  $("customerPhone").required = !dine;
  $("tableNumber").required = dine;
  updateDeliverySummary();
}
document.querySelectorAll('input[name="orderType"]').forEach(radio => radio.addEventListener("change", () => applyOrderType(radio.value)));

/* ========== SEND ANIMATION: the button becomes a bike / cloche / reserved table, then WhatsApp opens ========== */
const SEND_SCENES = {
  delivery: { ms: 1700, svg: '<svg viewBox="0 0 24 24" width="96" height="72" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><rect x="2" y="6" width="7" height="6" rx="1"/><path d="M5 14h6l2 3h3l1-5-2-6h3M9 12h6"/></svg>' },
  table: { ms: 1900, svg: '<svg viewBox="0 0 64 60" width="80" height="75" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 48h54"/><g class="sx-lid"><path d="M11 48a21 21 0 0 1 42 0z" fill="var(--gold)"/><circle cx="32" cy="23" r="2.6" fill="currentColor"/></g><path class="sx-steam" d="M22 22c-3-3 3-5 0-9" stroke-width="2"/><path class="sx-steam s2" d="M32 18c-3-3 3-5 0-9" stroke-width="2"/><path class="sx-steam s3" d="M42 22c-3-3 3-5 0-9" stroke-width="2"/><path class="sx-spark" d="M10 12v6M7 15h6" stroke-width="2"/><path class="sx-spark s2" d="M54 10v6M51 13h6" stroke-width="2"/></svg>' },
  reservation: { ms: 1900, svg: '<svg viewBox="0 0 64 60" width="80" height="75" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="38" rx="24" ry="6"/><path d="M32 44v10M22 54h20"/><rect x="29" y="25" width="6" height="12" rx="1.5" fill="var(--gold)"/><path class="sx-flame" d="M32 12c4 4 4 7 0 10-4-3-4-6 0-10z" fill="var(--gold)" stroke-width="1.6"/><g class="sx-badge"><circle cx="52" cy="12" r="9" fill="var(--brown-900)" stroke="var(--gold)" stroke-width="2"/><path class="sx-tick" d="M47.5 12.5l3 3 6-6.5" stroke="var(--gold)" stroke-width="2.6" pathLength="1"/></g></svg>' }
};

function playSendAnimation(button, kind) {
  const scene = SEND_SCENES[kind];
  if (!scene || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const host = button.parentElement;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const saved = button.getAttribute("style");
  const w = button.offsetWidth, h = button.offsetHeight;
  button.classList.add("sending");
  button.style.cssText += ";display:block;margin-inline:auto;width:" + w + "px";
  void button.offsetWidth;
  button.classList.add("morph");
  button.style.width = h + "px";                       // the button shrinks into a circle

  const run = host.clientWidth / 2 + 80;
  const overlay = makeElement("div", null, "send-overlay " + kind);
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText = "top:" + button.offsetTop + "px;width:" + host.clientWidth + "px;height:" + h + "px;--run:" + run + "px";
  overlay.innerHTML = '<div class="send-actor">' + scene.svg + "</div>";
  if (kind === "delivery") {
    for (let i = 0; i < 5; i++) overlay.insertAdjacentHTML("afterbegin",
      '<i class="send-puff" style="left:calc(50% + ' + Math.round(i * run / 4.4) + 'px);animation-delay:' + (0.3 + i * 0.27).toFixed(2) + 's"></i>');
  }

  return new Promise(resolve => {
    setTimeout(() => host.appendChild(overlay), 340);
    setTimeout(() => {
      overlay.remove();
      button.classList.remove("morph");
      button.classList.add("sent");
      button.style.width = w + "px";                   // and grows back with a short status
      const done = makeElement("span", t("Opening WhatsApp…"), "send-done");
      button.appendChild(done);
      resolve();
      setTimeout(() => {
        done.remove();
        button.classList.remove("sending", "sent");
        if (saved === null) button.removeAttribute("style"); else button.setAttribute("style", saved);
      }, 1800);
    }, 340 + scene.ms);
  });
}

/* ========== DELIVERY REQUEST ========== */
$("deliveryForm").addEventListener("submit", event => {
  event.preventDefault();

  const dine = orderType === "table";
  if ($("submitDeliveryButton").classList.contains("sending")) return;
  if (!cart.length || (!dine && !customerLocation)) {
    alert(t(dine ? "Add products to your order first." : "Add products and detect your GPS location first."));
    return;
  }

  // Re-check availability and current prices before showing the request.
  const verifiedCart = [];
  for (const entry of cart) {
    const current = catalog[entry.kind].find(item => item.id === entry.id && item.available);
    if (!current) {
      alert(entry.name + " is no longer available. Please update your order.");
      updateProductOptions();
      return;
    }
    verifiedCart.push({ ...entry, name: current.name, price: current.price });
  }
  cart = verifiedCart;

  const totals = updateDeliverySummary();
  const lines = [
    dine ? "*New table order — La Bella*" : "*New delivery order — La Bella*", "",
    "Name: " + $("customerName").value.trim(),
    ...(dine ? ["Table: " + $("tableNumber").value.trim()]
      : ["Phone: " + $("customerPhone").value.trim(), "Address: " + $("customerAddress").value.trim()]), "",
    ...["meal", "drink"].flatMap(kind => {
      const entries = cart.filter(item => item.kind === kind);
      return entries.length
        ? [kind === "meal" ? "*Meals:*" : "*Drinks:*", ...entries.map(item => `• ${item.name} × ${item.quantity} — ${formatDA(item.price * item.quantity)}`), ""]
        : [];
    }),
    "Products: " + formatDA(totals.productTotal)
  ];
  const usedPromo = activePromo();
  if (totals.discount && usedPromo) lines.push(`Discount (${usedPromo.code}): -${formatDA(totals.discount)}`);
  if (dine) lines.push("*Total: " + formatDA(totals.total) + "*");
  else lines.push(
    `Delivery (${distanceKm.toFixed(2)} km): ${totals.fee ? formatDA(totals.fee) : "Free"}`,
    "*Total: " + formatDA(totals.total) + "*", "",
    "Location: " + mapsURL(customerLocation)
  );

  const finish = () => saveRequest(dine ? "table" : "delivery", lines.join("\n").replace(/\*/g, ""), $("deliveryMessage"), () => {
    cart = [];
    renderCart();
    $("deliveryForm").reset();
    applyOrderType(orderType);
  });
  playSendAnimation($("submitDeliveryButton"), dine ? "table" : "delivery").then(finish);
});

/* ========== RESERVATION FORM ========== */
async function saveRequest(type, details, box, done) {
  let ok = false;
  try {
    const res = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, details }) });
    ok = res.ok;
  } catch (error) { console.error(error); }
  box.className = ok ? "message success" : "message";
  box.replaceChildren(makeElement("h3", t(ok ? "Your request has been sent" : "Could not send. Please try again.")));
  box.hidden = false;
  box.style.display = "block";
  if (ok) done();
}

function algiersNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: OPENING_HOURS.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "numeric", minute: "2-digit", hour12: false
  }).formatToParts(new Date()).map(part => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) % 24, minute: Number(parts.minute) };
}

const localDateString = () => algiersNow().date;

/** Which reservation times are available on a date, following the owner's opening hours. */
function reservationTimes(dateString) {
  if (!dateString) return { slots: [], hint: "Select a date to see the available times." };
  const dayIndex = weekdayOf(dateString);
  if (hoursSettings.days[dayIndex].closed) {
    return { slots: [], hint: "The restaurant is closed on this day. Please choose another date.", error: true };
  }
  let slots = slotsForDay(dayIndex);
  const now = algiersNow();
  if (dateString === now.date) {
    slots = slots.filter(minute => minute > now.hour * 60 + now.minute);
    if (!slots.length) return { slots, hint: "No more times are available today. Please choose another date.", error: true };
  }
  return { slots, hint: "" };
}

/** Rebuilds the time list for the chosen date (and keeps the current choice if it is still available). */
function updateTimeSlots() {
  const select = $("time");
  const previous = select.value;
  const { slots, hint, error } = reservationTimes(reservationDate.value);
  const placeholder = makeElement("option", t("Choose a time"));
  placeholder.value = "";
  select.replaceChildren(placeholder);
  slots.forEach(minute => {
    const option = makeElement("option", formatTime(minute));
    option.value = minToStr(minute);
    select.appendChild(option);
  });
  if (slots.some(minute => minToStr(minute) === previous)) select.value = previous;
  const hintBox = $("timeHint");
  hintBox.textContent = hint ? t(hint) : "";
  hintBox.hidden = !hint;
  hintBox.classList.toggle("hint-error", Boolean(error));
}

const reservationDate = $("date");
reservationDate.min = localDateString();
reservationDate.addEventListener("change", updateTimeSlots);

$("reservationForm").addEventListener("submit", event => {
  event.preventDefault();
  const sendButton = event.currentTarget.querySelector(".submit-button");
  if (sendButton.classList.contains("sending")) return;

  if (reservationDate.value < localDateString()) {
    alert(t("Please select today or a future date."));
    return;
  }

  const check = reservationTimes(reservationDate.value);
  if (!check.slots.some(minute => minToStr(minute) === $("time").value)) {
    alert(t(check.hint || "Choose a time"));
    updateTimeSlots();
    return;
  }

  const formattedDate = new Date(reservationDate.value + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric"
  });

  const details = [
    "Name: " + $("name").value.trim(),
    "Phone: " + $("phone").value.trim(),
    "Date: " + formattedDate,
    "Time: " + $("time").selectedOptions[0].text,
    "Guests: " + $("guests").value,
    "Special requests: " + ($("requests").value.trim() || "None")
  ];
  const finish = () => saveRequest("reservation", details.join("\n"), $("confirmation"), () => $("reservationForm").reset());
  playSendAnimation(sendButton, "reservation").then(finish);
});

/* ========== HERO (COVER) IMAGE ========== */
const heroSection = document.querySelector(".hero");
const heroImageURL = $("heroImageURL");
const heroImageFile = $("heroImageFile");
const heroImagePreview = $("heroImagePreview");

function showHeroMessage(text, isError = false) {
  const el = $("heroImageMessage");
  el.textContent = text;
  el.className = "message " + (isError ? "error" : "success");
  el.hidden = false;
}

function showHeroPreview(src) {
  heroImagePreview.src = src;
  heroImagePreview.hidden = false;
}

function applyHeroImage(src) {
  // Encode characters that could break out of the CSS url("...") value.
  const safe = src.replace(/["\\\n\r]/g, ch => encodeURIComponent(ch));
  heroSection.style.backgroundImage = `linear-gradient(var(--hero-overlay,#0009),var(--hero-overlay,#0009)), url("${safe}")`;
}

function readHeroFile(file) {
  return new Promise((resolve, reject) => {
    if (!HERO_TYPES.includes(file.type)) return reject(new Error("Please choose a JPG, PNG, WebP or GIF image."));
    if (file.size > MAX_HERO_IMAGE_SIZE) return reject(new Error("The image must not exceed 2 MB."));
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected image.")));
    reader.onerror = () => reject(new Error("Failed to read the selected image."));
    reader.readAsDataURL(file);
  });
}

/** Returns the chosen cover image source (uploaded file or URL) after validating it loads. */
async function resolveHeroSource() {
  const file = heroImageFile.files[0];
  const src = file ? await readHeroFile(file) : heroImageURL.value.trim();
  if (!validHeroSource(src)) throw new Error("Enter a valid HTTP/HTTPS image URL or upload an image.");
  await loadImage(src);
  return src;
}

function loadSavedHeroImage() {
  try {
    const saved = localStorage.getItem(HERO_IMAGE_KEY);
    if (saved && validHeroSource(saved)) {
      applyHeroImage(saved);
      if (validImageURL(saved)) heroImageURL.value = saved;
    }
  } catch (error) {
    console.error("Could not load saved hero image:", error);
  }
}

heroImageFile.addEventListener("change", async () => {
  const file = heroImageFile.files[0];
  if (!file) return;
  try {
    const data = await readHeroFile(file);
    heroImageURL.value = "";
    showHeroPreview(data);
    showHeroMessage("Image ready. Click Save Cover Image to apply it.");
  } catch (error) {
    heroImageFile.value = "";
    showHeroMessage(error.message, true);
  }
});

$("previewHeroButton").addEventListener("click", async () => {
  try {
    showHeroPreview(await resolveHeroSource());
    showHeroMessage("Preview ready. Save the image to apply it to the homepage.");
  } catch (error) {
    showHeroMessage(error.message, true);
  }
});

$("saveHeroButton").addEventListener("click", async () => {
  if (!isAdminLoggedIn) return showHeroMessage("Please log in as the restaurant administrator.", true);

  try {
    showHeroMessage("Checking image...");
    const wasUpload = Boolean(heroImageFile.files[0]);
    const src = await resolveHeroSource();

    try {
      localStorage.setItem(HERO_IMAGE_KEY, src);
    } catch (error) {
      console.error("Could not save hero image:", error);
      return showHeroMessage("Could not save the image. Browser storage may be full. Try a smaller image.", true);
    }

    applyHeroImage(src);
    showHeroPreview(src);
    heroImageURL.value = wasUpload ? "" : src;
    heroImageFile.value = "";
    showHeroMessage("Cover image saved successfully! It will remain on this browser after refreshing the page.");
  } catch (error) {
    showHeroMessage(error.message + " Nothing was changed.", true);
  }
});

$("resetHeroButton").addEventListener("click", () => {
  if (!isAdminLoggedIn) return showHeroMessage("Please log in as the restaurant administrator.", true);
  if (!confirm("Restore the original restaurant cover image?")) return;

  try {
    localStorage.removeItem(HERO_IMAGE_KEY);
  } catch (error) {
    console.error("Could not reset hero image:", error);
    return showHeroMessage("Could not restore the original image.", true);
  }

  heroImageURL.value = "";
  heroImageFile.value = "";
  showHeroPreview(DEFAULT_HERO_IMAGE);
  applyHeroImage(DEFAULT_HERO_IMAGE);
  showHeroMessage("The original cover image has been restored.");
});

/* ========== SITE SEARCH ========== */
/** Lower-case and strip accents so "creme" finds "Crème". */
function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Higher score = better match: name starts with > a word starts with > name contains > description contains. */
function searchScore(item) {
  const name = normalize(item.name);
  if (name.startsWith(searchQuery)) return 4;
  if (name.split(/\s+/).some(word => word.startsWith(searchQuery))) return 3;
  if (name.includes(searchQuery)) return 2;
  return normalize(item.description).includes(searchQuery) ? 1 : 0;
}

let activeResult = -1;
const MAX_SUGGESTIONS = 8;

function closeSearchResults() {
  $("searchResults").hidden = true;
  $("siteSearch").setAttribute("aria-expanded", "false");
  activeResult = -1;
}

/** Live suggestions shown right under the search bar, updated on every keystroke. */
function renderSearchResults() {
  const box = $("searchResults");
  box.replaceChildren();
  activeResult = -1;
  if (!searchQuery) { closeSearchResults(); return; }

  const matches = ["meal", "drink"]
    .flatMap(kind => catalog[kind].map(item => ({ item, kind, score: searchScore(item) })))
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SUGGESTIONS);

  if (!matches.length) box.appendChild(makeElement("p", t("No products match your search."), "search-empty"));

  matches.forEach(({ item, kind }) => {
    const row = makeElement("button", null, "search-item");
    row.type = "button";
    row.setAttribute("role", "option");
    const text = makeElement("span", null, "si-text");
    text.append(
      makeElement("strong", item.name),
      makeElement("small", t(kind === "meal" ? "Meals" : "Drinks") + (item.available ? "" : " · " + t("Currently unavailable")))
    );
    row.append(createImage(item.image, ""), text, makeElement("span", formatDA(item.price), "si-price"));
    row.addEventListener("click", () => goToProduct(kind, item.id));
    box.appendChild(row);
  });

  box.hidden = false;
  $("siteSearch").setAttribute("aria-expanded", "true");
}

/** Scrolls to the chosen product's card (clearing category filters first) and highlights it. */
function goToProduct(kind, id) {
  closeSearchResults();
  $("siteSearch").blur();
  if (kind === "meal") {
    mealFilter.category = "all";
    buildMealFilters();
    renderPublicMenu();
  } else {
    document.querySelectorAll(".drink-filter").forEach(button => button.classList.toggle("active", button.dataset.category === "all"));
    renderDrinks("all");
  }
  const card = $(kind === "meal" ? "menuContainer" : "drinksContainer").querySelector(`[data-product-id="${CSS.escape(id)}"]`);
  if (!card) return;
  card.scrollIntoView({ behavior: "smooth", block: "center" });
  card.classList.remove("product-flash");
  void card.offsetWidth; // restart the highlight animation
  card.classList.add("product-flash");
}

function updateSearchSummary() {
  const summary = $("searchSummary");
  if (!searchQuery) { summary.textContent = ""; return; }
  const meals = catalog.meal.filter(matchesSearch).length;
  const drinks = catalog.drink.filter(matchesSearch).length;
  summary.textContent = t("Found {m} meals and {d} drinks.").replace("{m}", meals).replace("{d}", drinks);
}

const siteSearch = $("siteSearch");

siteSearch.addEventListener("input", event => {
  searchQuery = normalize(event.target.value.trim());
  renderSearchResults();
  updateSearchSummary();
});

siteSearch.addEventListener("focus", () => { if (searchQuery) renderSearchResults(); });

siteSearch.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeSearchResults(); return; }
  const rows = [...$("searchResults").querySelectorAll(".search-item")];
  if (!rows.length || $("searchResults").hidden) return;

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    activeResult = event.key === "ArrowDown"
      ? (activeResult + 1) % rows.length
      : (activeResult <= 0 ? rows.length - 1 : activeResult - 1);
    rows.forEach((row, index) => row.classList.toggle("active", index === activeResult));
    rows[activeResult].scrollIntoView({ block: "nearest" });
  } else if (event.key === "Enter") {
    event.preventDefault();
    rows[Math.max(activeResult, 0)].click();
  }
});

document.addEventListener("click", event => {
  if (!event.target.closest(".search-bar")) closeSearchResults();
});

/* ========== DARK MODE ========== */
const THEME_KEY = "laBellaThemeV1";

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const input = $("themeInput"), label = t(theme === "dark" ? "Light" : "Dark");
  input.checked = theme === "dark";
  input.setAttribute("aria-label", label);
  $("themeToggle").title = label;
}

$("themeInput").addEventListener("change", () => {
  const next = $("themeInput").checked ? "dark" : "light";
  $("themeToggle").classList.add("spin");
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (error) { console.error("Theme save failed:", error); }
});

/* ========== OPEN / CLOSED STATUS ========== */
// A shift that ends at 23:59 and continues from 00:00 tomorrow is one overnight shift.
function closingMinutes(period, today) {
  const next = hoursSettings.days[(today + 1) % 7], tail = next.periods[0];
  return period.close === "23:59" && !next.closed && tail && tail.open === "00:00" ? toMin(tail.close) : toMin(period.close);
}

function updateOpenStatus() {
  const now = algiersNow();
  const nowMinutes = now.hour * 60 + now.minute;
  const today = weekdayOf(now.date);
  const todayHours = hoursSettings.days[today];
  const current = !todayHours.closed && todayHours.periods.find(period => nowMinutes >= toMin(period.open) && nowMinutes < toMin(period.close));

  let text;
  if (current) {
    text = t("Open now — until {t}").replace("{t}", formatTime(closingMinutes(current, today)));
  } else {
    // Find the next opening: later today first, then the following days.
    let next = null;
    for (let offset = 0; offset <= 7 && !next; offset++) {
      const index = (today + offset) % 7;
      const day = hoursSettings.days[index];
      if (day.closed) continue;
      const period = day.periods.find(item => offset > 0 || toMin(item.open) > nowMinutes);
      if (period) next = { offset, index, minutes: toMin(period.open) };
    }
    if (!next) text = t("Closed now");
    else if (next.offset === 0) text = t("Closed now — opens at {t}").replace("{t}", formatTime(next.minutes));
    else text = t("Closed now — opens {d} at {t}").replace("{d}", weekdayName(next.index)).replace("{t}", formatTime(next.minutes));
  }
  $("openStatus").textContent = text;
}

/* ========== HAMBURGER MENU ========== */
const menuToggle = $("menuToggle");
const mainMenu = $("mainMenu");

let menuCloseTimer;
function setMenu(open) {
  if (!open && mainMenu.classList.contains("closing")) return;
  clearTimeout(menuCloseTimer);
  mainMenu.classList.remove("closing");
  menuToggle.setAttribute("aria-expanded", String(open));
  if (open || mainMenu.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) { mainMenu.hidden = !open; return; }
  mainMenu.classList.add("closing"); // play the exit animation, then hide
  menuCloseTimer = setTimeout(() => { mainMenu.hidden = true; mainMenu.classList.remove("closing"); }, 280);
}

menuToggle.addEventListener("click", () => setMenu(mainMenu.hidden || mainMenu.classList.contains("closing")));
// Close after choosing a link or opening the admin panel (language/theme keep it open).
mainMenu.addEventListener("click", event => { if (event.target.closest("a, #adminNavButton")) setMenu(false); });
document.addEventListener("click", event => { if (!mainMenu.hidden && !event.target.closest("header")) setMenu(false); });
document.addEventListener("keydown", event => { if (event.key === "Escape") setMenu(false); });

/* ========== LANGUAGE ========== */
const originalText = new WeakMap();

function translatePage() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach(node => {
    if (node.parentElement.closest("#adminSection, script")) return;
    const source = originalText.get(node) ?? node.nodeValue;
    const key = source.trim();
    if (!key || !(key in DICT.fr)) return;
    originalText.set(node, source);
    node.nodeValue = source.replace(key, () => t(key));
  });
}

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = LOCALE[lang] || lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("languageSelect").value = lang;
  syncLangMenu();
  $("siteSearch").placeholder = t("Search meals and drinks...");
  translatePage();
  applyTheme(document.documentElement.dataset.theme || "light");
  buildMealFilters();
  refreshAll();
  updateOpenStatus();
  updateTimeSlots();
  setGps(gpsState.key, gpsState.d);
  renderPromo();
  $("deliveryMessage").replaceChildren();
  $("deliveryMessage").className = "";
  $("confirmation").replaceChildren();
  $("confirmation").style.display = "none";
}

/* Custom language list (.input / .value). The hidden #languageSelect stays the single source of truth. */
const langSelect = $("languageSelect");
const langBtn = $("langBtn");
const langMenu = $("langMenu");
const LANG_NAMES = { en: "English", fr: "Français", ar: "العربية" };

langMenu.replaceChildren(...[...langSelect.options].map(option => {
  const [flag, ...rest] = option.textContent.trim().split(" ");
  const item = document.createElement("button");
  item.type = "button";
  item.className = "value";
  item.tabIndex = -1;
  item.setAttribute("role", "option");
  item.dataset.lang = option.value;
  const flagEl = document.createElement("span");
  flagEl.textContent = flag;
  flagEl.setAttribute("aria-hidden", "true");
  const nameEl = document.createElement("span");
  nameEl.textContent = LANG_NAMES[option.value] || rest.join(" ") || option.value;
  item.append(flagEl, nameEl);
  return item;
}));

function syncLangMenu() {
  const current = langSelect.value;
  const option = langSelect.selectedOptions[0];
  $("langCurrent").textContent = option ? option.textContent.trim() : current.toUpperCase();
  langMenu.querySelectorAll(".value").forEach(item => item.setAttribute("aria-selected", String(item.dataset.lang === current)));
}

function setLangMenu(open, focusItem) {
  langMenu.hidden = !open;
  langBtn.setAttribute("aria-expanded", String(open));
  if (!open) return;
  setMenu(false);
  if (focusItem) (langMenu.querySelector('[aria-selected="true"]') || langMenu.firstElementChild)?.focus();
}

langBtn.addEventListener("click", () => setLangMenu(langMenu.hidden));
langBtn.addEventListener("keydown", event => { if (event.key === "ArrowDown") { event.preventDefault(); setLangMenu(true, true); } });
langMenu.addEventListener("click", event => {
  const item = event.target.closest(".value");
  if (!item) return;
  setLangMenu(false);
  langBtn.focus();
  if (langSelect.value !== item.dataset.lang) {
    langSelect.value = item.dataset.lang;
    langSelect.dispatchEvent(new Event("change"));
  }
});
langMenu.addEventListener("keydown", event => {
  const items = [...langMenu.querySelectorAll(".value")];
  const i = items.indexOf(document.activeElement);
  const target = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[event.key];
  if (target !== undefined) { event.preventDefault(); items[target].focus(); }
  else if (event.key === "Tab") setLangMenu(false);
});
document.addEventListener("keydown", event => { if (event.key === "Escape" && !langMenu.hidden) { setLangMenu(false); langBtn.focus(); } });
document.addEventListener("click", event => { if (!langMenu.hidden && !event.target.closest("#langWrap")) setLangMenu(false); });
menuToggle.addEventListener("click", () => setLangMenu(false));

$("languageSelect").addEventListener("change", event => {
  setLanguage(event.target.value);
  try { localStorage.setItem(LANG_KEY, event.target.value); } catch (error) { console.error("Language save failed:", error); }
});

function initialLanguage() {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch { /* storage unavailable */ }
  const guess = (navigator.language || "en").slice(0, 2);
  const avail = [...$("languageSelect").options].map(o => o.value);
  return avail.find(lang => lang === saved) || (avail.includes(guess) ? guess : "en");
}

/* ========== INITIALIZATION ========== */
$("productBadge").replaceChildren(...[["", "No badge"], ...Object.entries(BADGES)].map(([value, label]) => {
  const option = makeElement("option", label);
  option.value = value;
  return option;
}));
$("socialPlatform").replaceChildren(...Object.entries(SOCIAL_PLATFORMS).map(([value, info]) => {
  const option = makeElement("option", info.icon + " " + info.name);
  option.value = value;
  return option;
}));
buildHoursForm();
loadSavedHeroImage();
setLanguage(initialLanguage());
updateTimeSlots();
setInterval(() => {
  updateOpenStatus();
  if (reservationDate.value === algiersNow().date) updateTimeSlots(); // drop times that have just passed
}, 60000);
