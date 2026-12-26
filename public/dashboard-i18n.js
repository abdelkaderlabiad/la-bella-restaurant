(() => {
  if (document.querySelector(".language-select")) return;
  const translations = {
    "لوحة الإدارة | La Bella":["Admin dashboard | La Bella","Administration | La Bella"],
    "الطلبات | La Bella":["Orders | La Bella","Commandes | La Bella"],
    "لوحة الإدارة":["Admin dashboard","Tableau de bord"],
    "لوحة التحكم":["Dashboard","Tableau de bord"],
    "إدارة المطعم":["Restaurant management","Gestion du restaurant"],
    "الموقع":["Website","Site web"],
    "الطلبات":["Orders","Commandes"],
    "الإدارة":["Administration","Administration"],
    "التنقل":["Navigation","Navigation"],
    "إدارة قائمة المطعم وإعداداته من مكان واحد.":["Manage the menu and restaurant settings in one place.","Gérez le menu et les paramètres du restaurant au même endroit."],
    "تحديث البيانات":["Refresh data","Actualiser les données"],
    "تسجيل الدخول":["Sign in","Connexion"],
    "أدخل كلمة سر الإدارة للوصول إلى الإعدادات.":["Enter the admin password to access settings.","Saisissez le mot de passe administrateur pour accéder aux paramètres."],
    "كلمة السر":["Password","Mot de passe"],
    "دخول الإدارة":["Admin sign in","Connexion admin"],
    "أقسام الإدارة":["Admin sections","Sections d’administration"],
    "قائمة الطعام":["Menu","Menu"],
    "إضافة المنتجات وتعديل الأسعار والتوفر.":["Add products and edit prices and availability.","Ajoutez des produits et modifiez les prix et disponibilités."],
    "اسم المنتج":["Product name","Nom du produit"],
    "التصنيف":["Category","Catégorie"],
    "السعر (DA)":["Price (DA)","Prix (DA)"],
    "التوفر":["Availability","Disponibilité"],
    "متوفر":["Available","Disponible"],
    "غير متوفر":["Unavailable","Indisponible"],
    "رابط الصورة":["Image URL","Lien de l’image"],
    "حفظ المنتج":["Save product","Enregistrer le produit"],
    "منتج جديد":["New product","Nouveau produit"],
    "أكواد الخصم":["Discount codes","Codes de réduction"],
    "إنشاء كود وتحديد نسبة الخصم.":["Create a code and set the discount percentage.","Créez un code et définissez le pourcentage de réduction."],
    "الكود":["Code","Code"],
    "النسبة %":["Percentage %","Pourcentage %"],
    "حفظ الكود":["Save code","Enregistrer le code"],
    "روابط التواصل":["Social links","Réseaux sociaux"],
    "إدارة حسابات المطعم وروابطها.":["Manage restaurant accounts and links.","Gérez les comptes et liens du restaurant."],
    "المنصة":["Platform","Plateforme"],
    "الرابط":["URL","Lien"],
    "الاسم الظاهر":["Display name","Nom affiché"],
    "اختياري":["Optional","Facultatif"],
    "حفظ الرابط":["Save link","Enregistrer le lien"],
    "رابط جديد":["New link","Nouveau lien"],
    "أوقات العمل":["Opening hours","Horaires d’ouverture"],
    "حدد ساعات الفتح والإغلاق لكل يوم.":["Set opening and closing times for each day.","Définissez les horaires pour chaque jour."],
    "حفظ الأوقات":["Save hours","Enregistrer les horaires"],
    "واتساب":["WhatsApp","WhatsApp"],
    "رقم واتساب":["WhatsApp number","Numéro WhatsApp"],
    "الرقم المستخدم للتواصل مع المطعم.":["Number used to contact the restaurant.","Numéro utilisé pour contacter le restaurant."],
    "الرقم الدولي":["International number","Numéro international"],
    "حفظ الرقم":["Save number","Enregistrer le numéro"],
    "حفظ":["Save","Enregistrer"],
    "تعديل":["Edit","Modifier"],
    "حذف":["Delete","Supprimer"],
    "لا توجد عناصر حتى الآن":["No items yet","Aucun élément pour le moment"],
    "الأحد":["Sunday","Dimanche"],"الإثنين":["Monday","Lundi"],"الثلاثاء":["Tuesday","Mardi"],
    "الأربعاء":["Wednesday","Mercredi"],"الخميس":["Thursday","Jeudi"],"الجمعة":["Friday","Vendredi"],"السبت":["Saturday","Samedi"],
    "مغلق":["Closed","Fermé"],"من":["From","De"],"إلى":["To","À"],
    "تم الحفظ":["Saved","Enregistré"],
    "مركز الطلبات":["Order center","Centre des commandes"],
    "تابع الطلبات والحجوزات وحدّث حالتها من هنا.":["Track orders and reservations and update their status.","Suivez les commandes et réservations et mettez leur statut à jour."],
    "تحديث تلقائي":["Auto refresh","Actualisation auto"],
    "دخول العاملين":["Staff sign in","Connexion du personnel"],
    "أدخل كلمة سر العمال لعرض الطلبات.":["Enter the staff password to view orders.","Saisissez le mot de passe du personnel pour voir les commandes."],
    "دخول الطلبات":["Sign in to orders","Accéder aux commandes"],
    "ملخص الطلبات":["Order summary","Résumé des commandes"],
    "طلبات جديدة":["New orders","Nouvelles commandes"],
    "طلبات مؤكدة":["Confirmed orders","Commandes confirmées"],
    "إجمالي المعروض":["Total displayed","Total affiché"],
    "نوع الطلب":["Order type","Type de commande"],
    "توصيل للمنزل":["Home delivery","Livraison à domicile"],
    "طلبات التوصيل":["Delivery orders","Livraisons"],
    "طلبات الطاولة":["Table orders","Commandes à table"],
    "الحجوزات":["Reservations","Réservations"],
    "تتحدث القائمة تلقائياً كل 5 ثوانٍ.":["The list refreshes every 5 seconds.","La liste s’actualise toutes les 5 secondes."],
    "الحالة":["Status","Statut"],"كل الحالات":["All statuses","Tous les statuts"],
    "جديد":["New","Nouveau"],"مؤكد":["Confirmed","Confirmé"],"منتهي":["Completed","Terminé"],"ملغى":["Cancelled","Annulé"],
    "تأكيد":["Confirm","Confirmer"],"إنهاء":["Complete","Terminer"],"إلغاء":["Cancel","Annuler"],
    "لا توجد طلبات في هذا القسم حالياً.":["No orders in this section yet.","Aucune commande dans cette section pour le moment."],
    "اللغة":["Language","Langue"]
  };
  let lang = localStorage.getItem("lbDashboardLanguage") || "ar";
  if (!["ar","en","fr"].includes(lang)) lang = "ar";
  const original = new WeakMap();
  const translate = text => {
    if (lang === "ar") return text;
    const entry = translations[text];
    if (entry) return entry[lang === "en" ? 0 : 1];
    if (text.startsWith("خطأ: ")) return (lang === "en" ? "Error: " : "Erreur : ") + text.slice(5);
    for (const key of ["توصيل للمنزل","طلبات الطاولة","الحجوزات"]) {
      if (text.startsWith(key + " (")) return translate(key) + text.slice(key.length);
    }
    for (const key of ["متوفر","غير متوفر"]) {
      if (text.endsWith(" — " + key)) return text.slice(0, -key.length) + translate(key);
    }
    return text;
  };
  function visit(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      if (root.parentElement?.closest("script,style,option,[data-no-translate]")) return;
      if (!original.has(root)) original.set(root, root.data);
      const source = original.get(root), trimmed = source.trim();
      const result = source.replace(trimmed, translate(trimmed));
      if (root.data !== result) root.data = result;
      return;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(visit);
  }
  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    visit(document.body);
    for (const el of document.querySelectorAll("option")) {
      if (!el.dataset.arLabel && translations[el.textContent]) el.dataset.arLabel = el.textContent;
      if (el.dataset.arLabel) el.textContent = translate(el.dataset.arLabel);
    }
    for (const el of document.querySelectorAll("[placeholder],[aria-label]")) {
      for (const attr of ["placeholder","aria-label"]) {
        const key = "ar" + (attr === "placeholder" ? "Placeholder" : "Aria");
        if (!el.dataset[key] && translations[el.getAttribute(attr)]) el.dataset[key] = el.getAttribute(attr);
        if (el.dataset[key]) el.setAttribute(attr, translate(el.dataset[key]));
      }
    }
    document.title = translate(document.body.dataset.arTitle);
    select.value = lang;
    select.setAttribute("aria-label", translate("اللغة"));
  }
  const select = document.createElement("select");
  select.className = "language-select"; select.setAttribute("data-no-translate", "");
  for (const [code,label] of [["ar","العربية"],["en","English"],["fr","Français"]]) {
    const option = document.createElement("option"); option.value = code; option.textContent = label; select.append(option);
  }
  const nav = document.querySelector(".top-links");
  if (nav) nav.append(select);
  document.body.dataset.arTitle = document.title;
  select.addEventListener("change", () => { lang = select.value; localStorage.setItem("lbDashboardLanguage", lang); apply(); });
  apply();
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) visit(node);
    }
  }).observe(document.body, {childList:true,subtree:true});
  window.dashboardTranslate = translate;
})();
