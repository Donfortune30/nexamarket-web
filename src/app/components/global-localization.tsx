'use client';

import { useEffect, useRef } from 'react';
import { useMarketplacePreferences, type MarketLanguage } from './marketplace-preferences';

const phrases: Partial<Record<MarketLanguage, Record<string,string>>> = {
  fr: {
    'Language':'Langue','Currency':'Devise','Shopping preferences':'Préférences d’achat','Loading products…':'Chargement des produits…','No products found':'Aucun produit trouvé','Your cart is empty':'Votre panier est vide','Delivery information':'Informations de livraison','Submit order request':'Envoyer la demande','In stock':'En stock','Out of stock':'Épuisé','All categories':'Toutes les catégories','Sort by':'Trier par','Newest':'Plus récents','Price: low to high':'Prix : croissant','Price: high to low':'Prix : décroissant','Page':'Page','Product image':'Image du produit','Search products and stores':'Rechercher des produits et magasins','Shop':'Boutique','Stores':'Magasins','Cart':'Panier','Saved':'Favoris','Account':'Compte','Sign in':'Se connecter','Create account':'Créer un compte','Become a vendor':'Devenir vendeur','Products':'Produits','Orders':'Commandes','Overview':'Vue d’ensemble','Vendors':'Vendeurs','Market':'Marché',
    'Customer sign-in form':'Formulaire de connexion client','Customer registration form':'Formulaire d’inscription client','Administrator sign-in form':'Formulaire de connexion administrateur','Vendor application form':'Formulaire de candidature vendeur','Required':'Obligatoire','Optional':'Facultatif','First name':'Prénom','Last name':'Nom','Email address':'Adresse e-mail','Password':'Mot de passe','Full name':'Nom complet','Phone number':'Numéro de téléphone','Street address':'Adresse','Apartment, suite or landmark':'Appartement, suite ou repère','City':'Ville','State':'Région','Postal code':'Code postal','Country':'Pays','Delivery instructions':'Instructions de livraison','Search':'Rechercher','Search products, brands or stores':'Rechercher des produits, marques ou magasins','Category':'Catégorie','Description':'Description','Product name':'Nom du produit','Price (NGN)':'Prix (NGN)','Available stock':'Stock disponible','Submit application':'Envoyer la candidature','Create customer account':'Créer un compte client','Sign in securely':'Se connecter en toute sécurité','Continue shopping':'Continuer les achats','Your cart':'Votre panier','Order summary':'Récapitulatif de commande','Subtotal':'Sous-total','Delivery':'Livraison','Estimated total':'Total estimé','Previous':'Précédent','Next':'Suivant'
  },
  es: {
    'Language':'Idioma','Currency':'Moneda','Shopping preferences':'Preferencias de compra','Loading products…':'Cargando productos…','No products found':'No se encontraron productos','Your cart is empty':'Tu carrito está vacío','Delivery information':'Información de entrega','Submit order request':'Enviar solicitud de pedido','In stock':'Disponible','Out of stock':'Agotado','All categories':'Todas las categorías','Sort by':'Ordenar por','Newest':'Más recientes','Price: low to high':'Precio: menor a mayor','Price: high to low':'Precio: mayor a menor','Page':'Página','Product image':'Imagen del producto','Search products and stores':'Buscar productos y tiendas','Shop':'Comprar','Stores':'Tiendas','Cart':'Carrito','Saved':'Favoritos','Account':'Cuenta','Sign in':'Iniciar sesión','Create account':'Crear cuenta','Become a vendor':'Convertirse en vendedor','Products':'Productos','Orders':'Pedidos','Overview':'Resumen','Vendors':'Vendedores','Market':'Mercado',
    'Customer sign-in form':'Formulario de acceso de cliente','Customer registration form':'Formulario de registro de cliente','Administrator sign-in form':'Formulario de acceso de administrador','Vendor application form':'Solicitud de vendedor','Required':'Obligatorio','Optional':'Opcional','First name':'Nombre','Last name':'Apellidos','Email address':'Correo electrónico','Password':'Contraseña','Full name':'Nombre completo','Phone number':'Número de teléfono','Street address':'Dirección','Apartment, suite or landmark':'Apartamento, suite o referencia','City':'Ciudad','State':'Estado o provincia','Postal code':'Código postal','Country':'País','Delivery instructions':'Instrucciones de entrega','Search':'Buscar','Search products, brands or stores':'Buscar productos, marcas o tiendas','Category':'Categoría','Description':'Descripción','Product name':'Nombre del producto','Price (NGN)':'Precio (NGN)','Available stock':'Existencias disponibles','Submit application':'Enviar solicitud','Create customer account':'Crear cuenta de cliente','Sign in securely':'Iniciar sesión de forma segura','Continue shopping':'Seguir comprando','Your cart':'Tu carrito','Order summary':'Resumen del pedido','Subtotal':'Subtotal','Delivery':'Entrega','Estimated total':'Total estimado','Previous':'Anterior','Next':'Siguiente'
  },
  pt: {
    'Language':'Idioma','Currency':'Moeda','Shopping preferences':'Preferências de compra','Loading products…':'A carregar produtos…','No products found':'Nenhum produto encontrado','Your cart is empty':'O seu carrinho está vazio','Delivery information':'Informações de entrega','Submit order request':'Enviar pedido','In stock':'Em stock','Out of stock':'Esgotado','All categories':'Todas as categorias','Sort by':'Ordenar por','Newest':'Mais recentes','Price: low to high':'Preço: crescente','Price: high to low':'Preço: decrescente','Page':'Página','Product image':'Imagem do produto','Search products and stores':'Pesquisar produtos e lojas','Shop':'Comprar','Stores':'Lojas','Cart':'Carrinho','Saved':'Guardados','Account':'Conta','Sign in':'Entrar','Create account':'Criar conta','Become a vendor':'Tornar-se vendedor','Products':'Produtos','Orders':'Pedidos','Overview':'Visão geral','Vendors':'Vendedores','Market':'Mercado',
    'Customer sign-in form':'Formulário de acesso do cliente','Customer registration form':'Formulário de registo do cliente','Administrator sign-in form':'Formulário de acesso do administrador','Vendor application form':'Candidatura de vendedor','Required':'Obrigatório','Optional':'Opcional','First name':'Nome próprio','Last name':'Apelido','Email address':'Endereço de e-mail','Password':'Palavra-passe','Full name':'Nome completo','Phone number':'Número de telefone','Street address':'Morada','Apartment, suite or landmark':'Apartamento, suite ou referência','City':'Cidade','State':'Estado','Postal code':'Código postal','Country':'País','Delivery instructions':'Instruções de entrega','Search':'Pesquisar','Search products, brands or stores':'Pesquisar produtos, marcas ou lojas','Category':'Categoria','Description':'Descrição','Product name':'Nome do produto','Price (NGN)':'Preço (NGN)','Available stock':'Stock disponível','Submit application':'Enviar candidatura','Create customer account':'Criar conta de cliente','Sign in securely':'Entrar em segurança','Continue shopping':'Continuar a comprar','Your cart':'O seu carrinho','Order summary':'Resumo do pedido','Subtotal':'Subtotal','Delivery':'Entrega','Estimated total':'Total estimado','Previous':'Anterior','Next':'Seguinte'
  },
  de: {
    'Language':'Sprache','Currency':'Währung','Shopping preferences':'Einkaufseinstellungen','Loading products…':'Produkte werden geladen…','No products found':'Keine Produkte gefunden','Your cart is empty':'Ihr Warenkorb ist leer','Delivery information':'Lieferinformationen','Submit order request':'Bestellanfrage senden','In stock':'Auf Lager','Out of stock':'Nicht auf Lager','All categories':'Alle Kategorien','Sort by':'Sortieren nach','Newest':'Neueste','Price: low to high':'Preis: aufsteigend','Price: high to low':'Preis: absteigend','Page':'Seite','Product image':'Produktbild','Search products and stores':'Produkte und Shops suchen','Shop':'Shop','Stores':'Shops','Cart':'Warenkorb','Saved':'Merkliste','Account':'Konto','Sign in':'Anmelden','Create account':'Konto erstellen','Become a vendor':'Verkäufer werden','Products':'Produkte','Orders':'Bestellungen','Overview':'Übersicht','Vendors':'Verkäufer','Market':'Marktplatz',
    'Customer sign-in form':'Kunden-Anmeldeformular','Customer registration form':'Kunden-Registrierungsformular','Administrator sign-in form':'Administrator-Anmeldeformular','Vendor application form':'Verkäuferbewerbung','Required':'Pflichtfeld','Optional':'Optional','First name':'Vorname','Last name':'Nachname','Email address':'E-Mail-Adresse','Password':'Passwort','Full name':'Vollständiger Name','Phone number':'Telefonnummer','Street address':'Straße und Hausnummer','Apartment, suite or landmark':'Wohnung, Suite oder Orientierungspunkt','City':'Stadt','State':'Bundesland','Postal code':'Postleitzahl','Country':'Land','Delivery instructions':'Lieferhinweise','Search':'Suchen','Search products, brands or stores':'Produkte, Marken oder Shops suchen','Category':'Kategorie','Description':'Beschreibung','Product name':'Produktname','Price (NGN)':'Preis (NGN)','Available stock':'Verfügbarer Bestand','Submit application':'Bewerbung senden','Create customer account':'Kundenkonto erstellen','Sign in securely':'Sicher anmelden','Continue shopping':'Weiter einkaufen','Your cart':'Ihr Warenkorb','Order summary':'Bestellübersicht','Subtotal':'Zwischensumme','Delivery':'Lieferung','Estimated total':'Voraussichtlicher Gesamtbetrag','Previous':'Zurück','Next':'Weiter'
  },
  ar: {
    'Language':'اللغة','Currency':'العملة','Shopping preferences':'تفضيلات التسوق','Loading products…':'جارٍ تحميل المنتجات…','No products found':'لم يتم العثور على منتجات','Your cart is empty':'سلة التسوق فارغة','Delivery information':'معلومات التوصيل','Submit order request':'إرسال طلب الشراء','In stock':'متوفر','Out of stock':'غير متوفر','All categories':'جميع الفئات','Sort by':'ترتيب حسب','Newest':'الأحدث','Price: low to high':'السعر: من الأقل إلى الأعلى','Price: high to low':'السعر: من الأعلى إلى الأقل','Page':'صفحة','Product image':'صورة المنتج','Search products and stores':'ابحث عن المنتجات والمتاجر','Shop':'تسوّق','Stores':'المتاجر','Cart':'السلة','Saved':'المحفوظات','Account':'الحساب','Sign in':'تسجيل الدخول','Create account':'إنشاء حساب','Become a vendor':'أصبح بائعاً','Products':'المنتجات','Orders':'الطلبات','Overview':'نظرة عامة','Vendors':'البائعون','Market':'السوق',
    'Customer sign-in form':'نموذج دخول العميل','Customer registration form':'نموذج تسجيل العميل','Administrator sign-in form':'نموذج دخول المسؤول','Vendor application form':'طلب الانضمام كبائع','Required':'مطلوب','Optional':'اختياري','First name':'الاسم الأول','Last name':'اسم العائلة','Email address':'البريد الإلكتروني','Password':'كلمة المرور','Full name':'الاسم الكامل','Phone number':'رقم الهاتف','Street address':'عنوان الشارع','Apartment, suite or landmark':'الشقة أو الجناح أو معلم قريب','City':'المدينة','State':'الولاية','Postal code':'الرمز البريدي','Country':'الدولة','Delivery instructions':'تعليمات التوصيل','Search':'بحث','Search products, brands or stores':'ابحث عن المنتجات أو العلامات أو المتاجر','Category':'الفئة','Description':'الوصف','Product name':'اسم المنتج','Price (NGN)':'السعر (NGN)','Available stock':'المخزون المتاح','Submit application':'إرسال الطلب','Create customer account':'إنشاء حساب عميل','Sign in securely':'تسجيل الدخول بأمان','Continue shopping':'متابعة التسوق','Your cart':'سلتك','Order summary':'ملخص الطلب','Subtotal':'المجموع الفرعي','Delivery':'التوصيل','Estimated total':'الإجمالي التقديري','Previous':'السابق','Next':'التالي'
  },
  zh: {
    'Language':'语言','Currency':'货币','Shopping preferences':'购物偏好','Loading products…':'正在加载商品…','No products found':'未找到商品','Your cart is empty':'购物车为空','Delivery information':'配送信息','Submit order request':'提交订单请求','In stock':'有货','Out of stock':'缺货','All categories':'所有类别','Sort by':'排序方式','Newest':'最新','Price: low to high':'价格从低到高','Price: high to low':'价格从高到低','Page':'页','Product image':'商品图片','Search products and stores':'搜索商品和商店','Shop':'购物','Stores':'商店','Cart':'购物车','Saved':'收藏','Account':'账户','Sign in':'登录','Create account':'创建账户','Become a vendor':'成为卖家','Products':'商品','Orders':'订单','Overview':'概览','Vendors':'卖家','Market':'商城',
    'Customer sign-in form':'客户登录表单','Customer registration form':'客户注册表单','Administrator sign-in form':'管理员登录表单','Vendor application form':'卖家申请表','Required':'必填','Optional':'选填','First name':'名字','Last name':'姓氏','Email address':'电子邮箱','Password':'密码','Full name':'姓名','Phone number':'电话号码','Street address':'街道地址','Apartment, suite or landmark':'公寓、套房或地标','City':'城市','State':'州/省','Postal code':'邮政编码','Country':'国家','Delivery instructions':'配送说明','Search':'搜索','Search products, brands or stores':'搜索商品、品牌或商店','Category':'类别','Description':'描述','Product name':'商品名称','Price (NGN)':'价格 (NGN)','Available stock':'可用库存','Submit application':'提交申请','Create customer account':'创建客户账户','Sign in securely':'安全登录','Continue shopping':'继续购物','Your cart':'购物车','Order summary':'订单摘要','Subtotal':'小计','Delivery':'配送','Estimated total':'预计总额','Previous':'上一页','Next':'下一页'
  },
  hi: {
    'Language':'भाषा','Currency':'मुद्रा','Shopping preferences':'खरीदारी प्राथमिकताएँ','Loading products…':'उत्पाद लोड हो रहे हैं…','No products found':'कोई उत्पाद नहीं मिला','Your cart is empty':'आपकी कार्ट खाली है','Delivery information':'डिलीवरी जानकारी','Submit order request':'ऑर्डर अनुरोध भेजें','In stock':'स्टॉक में उपलब्ध','Out of stock':'स्टॉक में नहीं','All categories':'सभी श्रेणियाँ','Sort by':'क्रमबद्ध करें','Newest':'नवीनतम','Price: low to high':'कीमत: कम से अधिक','Price: high to low':'कीमत: अधिक से कम','Page':'पृष्ठ','Product image':'उत्पाद की छवि','Search products and stores':'उत्पाद और दुकानें खोजें','Shop':'खरीदें','Stores':'दुकानें','Cart':'कार्ट','Saved':'पसंदीदा','Account':'खाता','Sign in':'साइन इन','Create account':'खाता बनाएँ','Become a vendor':'विक्रेता बनें','Products':'उत्पाद','Orders':'ऑर्डर','Overview':'अवलोकन','Vendors':'विक्रेता','Market':'मार्केट',
    'Customer sign-in form':'ग्राहक लॉगिन फ़ॉर्म','Customer registration form':'ग्राहक पंजीकरण फ़ॉर्म','Administrator sign-in form':'प्रशासक लॉगिन फ़ॉर्म','Vendor application form':'विक्रेता आवेदन फ़ॉर्म','Required':'अनिवार्य','Optional':'वैकल्पिक','First name':'पहला नाम','Last name':'उपनाम','Email address':'ईमेल पता','Password':'पासवर्ड','Full name':'पूरा नाम','Phone number':'फ़ोन नंबर','Street address':'सड़क का पता','Apartment, suite or landmark':'अपार्टमेंट, सुइट या पहचान-चिह्न','City':'शहर','State':'राज्य','Postal code':'डाक कोड','Country':'देश','Delivery instructions':'डिलीवरी निर्देश','Search':'खोजें','Search products, brands or stores':'उत्पाद, ब्रांड या दुकान खोजें','Category':'श्रेणी','Description':'विवरण','Product name':'उत्पाद का नाम','Price (NGN)':'कीमत (NGN)','Available stock':'उपलब्ध स्टॉक','Submit application':'आवेदन जमा करें','Create customer account':'ग्राहक खाता बनाएँ','Sign in securely':'सुरक्षित रूप से साइन इन करें','Continue shopping':'खरीदारी जारी रखें','Your cart':'आपकी कार्ट','Order summary':'ऑर्डर सारांश','Subtotal':'उप-योग','Delivery':'डिलीवरी','Estimated total':'अनुमानित कुल','Previous':'पिछला','Next':'अगला'
  },
  sw: {
    'Language':'Lugha','Currency':'Sarafu','Shopping preferences':'Mapendeleo ya ununuzi','Loading products…':'Inapakia bidhaa…','No products found':'Hakuna bidhaa zilizopatikana','Your cart is empty':'Kikapu chako hakina kitu','Delivery information':'Maelezo ya uwasilishaji','Submit order request':'Wasilisha ombi la agizo','In stock':'Inapatikana','Out of stock':'Haipatikani','All categories':'Aina zote','Sort by':'Panga kwa','Newest':'Mpya zaidi','Price: low to high':'Bei: ndogo hadi kubwa','Price: high to low':'Bei: kubwa hadi ndogo','Page':'Ukurasa','Product image':'Picha ya bidhaa','Search products and stores':'Tafuta bidhaa na maduka','Shop':'Nunua','Stores':'Maduka','Cart':'Kikapu','Saved':'Vilivyohifadhiwa','Account':'Akaunti','Sign in':'Ingia','Create account':'Fungua akaunti','Become a vendor':'Kuwa muuzaji','Products':'Bidhaa','Orders':'Maagizo','Overview':'Muhtasari','Vendors':'Wauzaji','Market':'Soko',
    'Customer sign-in form':'Fomu ya kuingia kwa mteja','Customer registration form':'Fomu ya usajili wa mteja','Administrator sign-in form':'Fomu ya kuingia kwa msimamizi','Vendor application form':'Fomu ya maombi ya muuzaji','Required':'Lazima','Optional':'Si lazima','First name':'Jina la kwanza','Last name':'Jina la ukoo','Email address':'Barua pepe','Password':'Nenosiri','Full name':'Jina kamili','Phone number':'Nambari ya simu','Street address':'Anwani ya mtaa','Apartment, suite or landmark':'Ghorofa, chumba au alama ya karibu','City':'Jiji','State':'Jimbo','Postal code':'Msimbo wa posta','Country':'Nchi','Delivery instructions':'Maelekezo ya uwasilishaji','Search':'Tafuta','Search products, brands or stores':'Tafuta bidhaa, chapa au maduka','Category':'Aina','Description':'Maelezo','Product name':'Jina la bidhaa','Price (NGN)':'Bei (NGN)','Available stock':'Bidhaa zilizopo','Submit application':'Wasilisha ombi','Create customer account':'Fungua akaunti ya mteja','Sign in securely':'Ingia kwa usalama','Continue shopping':'Endelea kununua','Your cart':'Kikapu chako','Order summary':'Muhtasari wa agizo','Subtotal':'Jumla ndogo','Delivery':'Uwasilishaji','Estimated total':'Jumla inayokadiriwa','Previous':'Iliyotangulia','Next':'Inayofuata'
  },
  ha: {'Shop':'Siyayya','Stores':'Shaguna','Cart':'Kwali','Saved':'Abubuwan da aka ajiye','Account':'Asusu','Sign in':'Shiga','Create account':'Ƙirƙiri asusu','Become a vendor':'Zama mai sayarwa','Required':'Tilas','Optional':'Ba tilas ba','First name':'Sunan farko','Last name':'Sunan ƙarshe','Email address':'Adireshin imel','Password':'Kalmar sirri','Phone number':'Lambar waya','City':'Birni','Country':'Ƙasa','Search':'Nema','Category':'Rukuni','Description':'Bayani','Products':'Kaya','Orders':'Oda','Previous':'Na baya','Next':'Na gaba'},
  yo: {'Shop':'Ra ọja','Stores':'Àwọn ilé ìtajà','Cart':'Kẹ̀kẹ́','Saved':'Àwọn ohun tí a fi pamọ́','Account':'Àkọọ́lẹ̀','Sign in':'Wọlé','Create account':'Ṣẹ̀dá àkọọ́lẹ̀','Become a vendor':'Di olùtajà','Required':'Ó pọn dandan','Optional':'Àṣàyàn','First name':'Orúkọ àkọ́kọ́','Last name':'Orúkọ ìdílé','Email address':'Àdírẹ́sì ímeèlì','Password':'Ọ̀rọ̀ aṣínà','Phone number':'Nọ́mbà fóònù','City':'Ìlú','Country':'Orílẹ̀-èdè','Search':'Wá','Category':'Ẹ̀ka','Description':'Àpèjúwe','Products':'Ọjà','Orders':'Àwọn àṣẹ','Previous':'Ti tẹlẹ','Next':'Itele'},
  ig: {'Shop':'Zụọ ahịa','Stores':'Ụlọ ahịa','Cart':'Ụgbọ ibu','Saved':'Ihe echekwara','Account':'Akaụntụ','Sign in':'Banye','Create account':'Mepụta akaụntụ','Become a vendor':'Bụrụ onye na-ere ahịa','Required':'Ọ dị mkpa','Optional':'Nhọrọ','First name':'Aha mbụ','Last name':'Aha nna','Email address':'Adreesị ozi-e','Password':'Okwuntughe','Phone number':'Nọmba ekwentị','City':'Obodo','Country':'Mba','Search':'Chọọ','Category':'Ụdị','Description':'Nkọwa','Products':'Ngwaahịa','Orders':'Iwu','Previous':'Nke gara aga','Next':'Nke na-esote'}
};

export default function GlobalLocalization() {
  const { language } = useMarketplacePreferences();
  const originalsRef = useRef(new WeakMap<Text, string>());
  const translatedRef = useRef(new WeakMap<Text, string>());
  const attrOriginalsRef = useRef(new WeakMap<Element, Map<string, string>>());
  const attrTranslatedRef = useRef(new WeakMap<Element, Map<string, string>>());
  useEffect(() => {
    const originals = originalsRef.current;
    const translated = translatedRef.current;
    const attrOriginals = attrOriginalsRef.current;
    const attrTranslated = attrTranslatedRef.current;
    const dictionary = phrases[language] || {};
    let applying = false;
    const translateText = (node: Text) => {
      const parent = node.parentElement;
      if (!parent || parent.closest('script,style,textarea,code,pre,[data-no-translate]')) return;
      let original = originals.get(node);
      const current = node.nodeValue || '';
      const last = translated.get(node);
      if (original === undefined || (current !== last && current !== original)) {
        original = current;
        originals.set(node, original);
      }
      const trimmed = original.trim();
      const result = dictionary[trimmed];
      if (result) {
        const start = original.match(/^\s*/)?.[0] || '';
        const end = original.match(/\s*$/)?.[0] || '';
        const next = start + result + end;
        if (node.nodeValue !== next) { node.nodeValue = next; translated.set(node, next); }
      } else if (last && node.nodeValue !== original) {
        node.nodeValue = original;
        translated.delete(node);
      }
    };
    const translateElement = (element: Element) => {
      for (const attr of ['placeholder','title','aria-label']) {
        const value = element.getAttribute(attr);
        if (value === null) continue;
        let saved = attrOriginals.get(element);
        if (!saved) { saved = new Map(); attrOriginals.set(element, saved); }
        let lastMap = attrTranslated.get(element);
        if (!lastMap) { lastMap = new Map(); attrTranslated.set(element, lastMap); }
        let original = saved.get(attr);
        if (original === undefined || (value !== lastMap.get(attr) && value !== original)) { original = value; saved.set(attr, original); }
        const next = dictionary[original.trim()];
        if (next && value !== next) { element.setAttribute(attr, next); lastMap.set(attr, next); }
        else if (!next && lastMap.has(attr) && value === lastMap.get(attr)) { element.setAttribute(attr, original); lastMap.delete(attr); }
      }
    };
    const scan = (root: ParentNode) => {
      if (applying) return;
      applying = true;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) translateText(node as Text);
      if (root instanceof Element) translateElement(root);
      root.querySelectorAll?.('*').forEach(translateElement);
      applying = false;
    };
    scan(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData' && record.target instanceof Text) translateText(record.target);
        record.addedNodes.forEach(node => { if (node instanceof Element || node instanceof DocumentFragment) scan(node); else if (node instanceof Text) translateText(node); });
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [language]);
  return null;
}
