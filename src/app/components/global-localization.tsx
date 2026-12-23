'use client';

import { useEffect, useRef } from 'react';
import { useMarketplacePreferences, type MarketLanguage } from './marketplace-preferences';

const phrases: Partial<Record<MarketLanguage, Record<string,string>>> = {
  fr: {
    'Customer checkout form':'Formulaire de commande client','Customer delivery address form':'Formulaire d’adresse de livraison client','Vendor product listing form':'Formulaire de création de produit vendeur','Admin account setup form':'Formulaire de configuration administrateur','Customer review form':'Formulaire d’avis client','Sign in to admin workspace':'Se connecter à l’espace administrateur','Return to customer sign in':'Retour à la connexion client','Search stores or business types':'Rechercher des magasins ou types d’activité',
    'Your orders':'Vos commandes','Loading your orders…':'Chargement de vos commandes…','No orders yet':'Aucune commande pour le moment','Notifications':'Notifications','Your wishlist is empty':'Votre liste de favoris est vide','Loading your wishlist…':'Chargement de vos favoris…','No verified stores yet':'Aucun magasin vérifié pour le moment','Search stores':'Rechercher des magasins','Clear cart':'Vider le panier','Quantity':'Quantité','Remove':'Retirer','Continue to delivery details':'Continuer vers les informations de livraison','Delivery address':'Adresse de livraison','Customer account':'Compte client','Seller workspace':'Espace vendeur','Products & inventory':'Produits et stock','Customer orders':'Commandes clients','Refresh':'Actualiser','Fulfilment queue':'File de traitement','No customer orders yet':'Aucune commande client pour le moment','Your account':'Votre compte',
    'Language':'Langue','Currency':'Devise','Shopping preferences':'Préférences d’achat','Loading products…':'Chargement des produits…','No products found':'Aucun produit trouvé','Your cart is empty':'Votre panier est vide','Delivery information':'Informations de livraison','Submit order request':'Envoyer la demande','In stock':'En stock','Out of stock':'Épuisé','All categories':'Toutes les catégories','Sort by':'Trier par','Newest':'Plus récents','Price: low to high':'Prix : croissant','Price: high to low':'Prix : décroissant','Page':'Page','Product image':'Image du produit','Search products and stores':'Rechercher des produits et magasins','Shop':'Boutique','Stores':'Magasins','Cart':'Panier','Saved':'Favoris','Account':'Compte','Sign in':'Se connecter','Create account':'Créer un compte','Become a vendor':'Devenir vendeur','Products':'Produits','Orders':'Commandes','Overview':'Vue d’ensemble','Vendors':'Vendeurs','Market':'Marché',
    'Customer sign-in form':'Formulaire de connexion client','Customer registration form':'Formulaire d’inscription client','Administrator sign-in form':'Formulaire de connexion administrateur','Vendor application form':'Formulaire de candidature vendeur','Required':'Obligatoire','Optional':'Facultatif','First name':'Prénom','Last name':'Nom','Email address':'Adresse e-mail','Password':'Mot de passe','Full name':'Nom complet','Phone number':'Numéro de téléphone','Street address':'Adresse','Apartment, suite or landmark':'Appartement, suite ou repère','City':'Ville','State':'Région','Postal code':'Code postal','Country':'Pays','Delivery instructions':'Instructions de livraison','Search':'Rechercher','Search products, brands or stores':'Rechercher des produits, marques ou magasins','Category':'Catégorie','Description':'Description','Product name':'Nom du produit','Price (NGN)':'Prix (NGN)','Available stock':'Stock disponible','Submit application':'Envoyer la candidature','Create customer account':'Créer un compte client','Sign in securely':'Se connecter en toute sécurité','Continue shopping':'Continuer les achats','Your cart':'Votre panier','Order summary':'Récapitulatif de commande','Subtotal':'Sous-total','Delivery':'Livraison','Estimated total':'Total estimé','Previous':'Précédent','Next':'Suivant'
  },
  es: {
    'Customer checkout form':'Formulario de compra del cliente','Customer delivery address form':'Formulario de dirección de entrega','Vendor product listing form':'Formulario de publicación de productos del vendedor','Admin account setup form':'Formulario de configuración del administrador','Customer review form':'Formulario de reseña del cliente','Sign in to admin workspace':'Entrar al espacio de administración','Return to customer sign in':'Volver al acceso de clientes','Search stores or business types':'Buscar tiendas o tipos de negocio',
    'Your orders':'Tus pedidos','Loading your orders…':'Cargando tus pedidos…','No orders yet':'Aún no hay pedidos','Notifications':'Notificaciones','Your wishlist is empty':'Tu lista de deseos está vacía','Loading your wishlist…':'Cargando tu lista de deseos…','No verified stores yet':'Aún no hay tiendas verificadas','Search stores':'Buscar tiendas','Clear cart':'Vaciar carrito','Quantity':'Cantidad','Remove':'Quitar','Continue to delivery details':'Continuar con los datos de entrega','Delivery address':'Dirección de entrega','Customer account':'Cuenta de cliente','Seller workspace':'Espacio del vendedor','Products & inventory':'Productos e inventario','Customer orders':'Pedidos de clientes','Refresh':'Actualizar','Fulfilment queue':'Cola de preparación','No customer orders yet':'Aún no hay pedidos de clientes','Your account':'Tu cuenta',
    'Language':'Idioma','Currency':'Moneda','Shopping preferences':'Preferencias de compra','Loading products…':'Cargando productos…','No products found':'No se encontraron productos','Your cart is empty':'Tu carrito está vacío','Delivery information':'Información de entrega','Submit order request':'Enviar solicitud de pedido','In stock':'Disponible','Out of stock':'Agotado','All categories':'Todas las categorías','Sort by':'Ordenar por','Newest':'Más recientes','Price: low to high':'Precio: menor a mayor','Price: high to low':'Precio: mayor a menor','Page':'Página','Product image':'Imagen del producto','Search products and stores':'Buscar productos y tiendas','Shop':'Comprar','Stores':'Tiendas','Cart':'Carrito','Saved':'Favoritos','Account':'Cuenta','Sign in':'Iniciar sesión','Create account':'Crear cuenta','Become a vendor':'Convertirse en vendedor','Products':'Productos','Orders':'Pedidos','Overview':'Resumen','Vendors':'Vendedores','Market':'Mercado',
    'Customer sign-in form':'Formulario de acceso de cliente','Customer registration form':'Formulario de registro de cliente','Administrator sign-in form':'Formulario de acceso de administrador','Vendor application form':'Solicitud de vendedor','Required':'Obligatorio','Optional':'Opcional','First name':'Nombre','Last name':'Apellidos','Email address':'Correo electrónico','Password':'Contraseña','Full name':'Nombre completo','Phone number':'Número de teléfono','Street address':'Dirección','Apartment, suite or landmark':'Apartamento, suite o referencia','City':'Ciudad','State':'Estado o provincia','Postal code':'Código postal','Country':'País','Delivery instructions':'Instrucciones de entrega','Search':'Buscar','Search products, brands or stores':'Buscar productos, marcas o tiendas','Category':'Categoría','Description':'Descripción','Product name':'Nombre del producto','Price (NGN)':'Precio (NGN)','Available stock':'Existencias disponibles','Submit application':'Enviar solicitud','Create customer account':'Crear cuenta de cliente','Sign in securely':'Iniciar sesión de forma segura','Continue shopping':'Seguir comprando','Your cart':'Tu carrito','Order summary':'Resumen del pedido','Subtotal':'Subtotal','Delivery':'Entrega','Estimated total':'Total estimado','Previous':'Anterior','Next':'Siguiente'
  },
  pt: {
    'Customer checkout form':'Formulário de compra do cliente','Customer delivery address form':'Formulário de morada de entrega','Vendor product listing form':'Formulário de anúncio de produtos do vendedor','Admin account setup form':'Formulário de configuração do administrador','Customer review form':'Formulário de avaliação do cliente','Sign in to admin workspace':'Entrar na área de administração','Return to customer sign in':'Voltar ao acesso do cliente','Search stores or business types':'Pesquisar lojas ou tipos de negócio',
    'Your orders':'Os seus pedidos','Loading your orders…':'A carregar os seus pedidos…','No orders yet':'Ainda não há pedidos','Notifications':'Notificações','Your wishlist is empty':'A sua lista de desejos está vazia','Loading your wishlist…':'A carregar a sua lista de desejos…','No verified stores yet':'Ainda não há lojas verificadas','Search stores':'Pesquisar lojas','Clear cart':'Esvaziar carrinho','Quantity':'Quantidade','Remove':'Remover','Continue to delivery details':'Continuar para os dados de entrega','Delivery address':'Morada de entrega','Customer account':'Conta de cliente','Seller workspace':'Área do vendedor','Products & inventory':'Produtos e inventário','Customer orders':'Pedidos de clientes','Refresh':'Atualizar','Fulfilment queue':'Fila de preparação','No customer orders yet':'Ainda não há pedidos de clientes','Your account':'A sua conta',
    'Language':'Idioma','Currency':'Moeda','Shopping preferences':'Preferências de compra','Loading products…':'A carregar produtos…','No products found':'Nenhum produto encontrado','Your cart is empty':'O seu carrinho está vazio','Delivery information':'Informações de entrega','Submit order request':'Enviar pedido','In stock':'Em stock','Out of stock':'Esgotado','All categories':'Todas as categorias','Sort by':'Ordenar por','Newest':'Mais recentes','Price: low to high':'Preço: crescente','Price: high to low':'Preço: decrescente','Page':'Página','Product image':'Imagem do produto','Search products and stores':'Pesquisar produtos e lojas','Shop':'Comprar','Stores':'Lojas','Cart':'Carrinho','Saved':'Guardados','Account':'Conta','Sign in':'Entrar','Create account':'Criar conta','Become a vendor':'Tornar-se vendedor','Products':'Produtos','Orders':'Pedidos','Overview':'Visão geral','Vendors':'Vendedores','Market':'Mercado',
    'Customer sign-in form':'Formulário de acesso do cliente','Customer registration form':'Formulário de registo do cliente','Administrator sign-in form':'Formulário de acesso do administrador','Vendor application form':'Candidatura de vendedor','Required':'Obrigatório','Optional':'Opcional','First name':'Nome próprio','Last name':'Apelido','Email address':'Endereço de e-mail','Password':'Palavra-passe','Full name':'Nome completo','Phone number':'Número de telefone','Street address':'Morada','Apartment, suite or landmark':'Apartamento, suite ou referência','City':'Cidade','State':'Estado','Postal code':'Código postal','Country':'País','Delivery instructions':'Instruções de entrega','Search':'Pesquisar','Search products, brands or stores':'Pesquisar produtos, marcas ou lojas','Category':'Categoria','Description':'Descrição','Product name':'Nome do produto','Price (NGN)':'Preço (NGN)','Available stock':'Stock disponível','Submit application':'Enviar candidatura','Create customer account':'Criar conta de cliente','Sign in securely':'Entrar em segurança','Continue shopping':'Continuar a comprar','Your cart':'O seu carrinho','Order summary':'Resumo do pedido','Subtotal':'Subtotal','Delivery':'Entrega','Estimated total':'Total estimado','Previous':'Anterior','Next':'Seguinte'
  },
  de: {
    'Customer checkout form':'Kunden-Checkoutformular','Customer delivery address form':'Formular für Kunden-Lieferadressen','Vendor product listing form':'Formular für Verkäufer-Produktangebote','Admin account setup form':'Formular zur Administratoreinrichtung','Customer review form':'Kunden-Bewertungsformular','Sign in to admin workspace':'Im Adminbereich anmelden','Return to customer sign in':'Zur Kundenanmeldung','Search stores or business types':'Shops oder Geschäftsarten suchen',
    'Your orders':'Ihre Bestellungen','Loading your orders…':'Bestellungen werden geladen…','No orders yet':'Noch keine Bestellungen','Notifications':'Benachrichtigungen','Your wishlist is empty':'Ihre Merkliste ist leer','Loading your wishlist…':'Merkliste wird geladen…','No verified stores yet':'Noch keine geprüften Shops','Search stores':'Shops suchen','Clear cart':'Warenkorb leeren','Quantity':'Menge','Remove':'Entfernen','Continue to delivery details':'Weiter zu den Lieferdaten','Delivery address':'Lieferadresse','Customer account':'Kundenkonto','Seller workspace':'Verkäuferbereich','Products & inventory':'Produkte und Bestand','Customer orders':'Kundenbestellungen','Refresh':'Aktualisieren','Fulfilment queue':'Bearbeitungswarteschlange','No customer orders yet':'Noch keine Kundenbestellungen','Your account':'Ihr Konto',
    'Language':'Sprache','Currency':'Währung','Shopping preferences':'Einkaufseinstellungen','Loading products…':'Produkte werden geladen…','No products found':'Keine Produkte gefunden','Your cart is empty':'Ihr Warenkorb ist leer','Delivery information':'Lieferinformationen','Submit order request':'Bestellanfrage senden','In stock':'Auf Lager','Out of stock':'Nicht auf Lager','All categories':'Alle Kategorien','Sort by':'Sortieren nach','Newest':'Neueste','Price: low to high':'Preis: aufsteigend','Price: high to low':'Preis: absteigend','Page':'Seite','Product image':'Produktbild','Search products and stores':'Produkte und Shops suchen','Shop':'Shop','Stores':'Shops','Cart':'Warenkorb','Saved':'Merkliste','Account':'Konto','Sign in':'Anmelden','Create account':'Konto erstellen','Become a vendor':'Verkäufer werden','Products':'Produkte','Orders':'Bestellungen','Overview':'Übersicht','Vendors':'Verkäufer','Market':'Marktplatz',
    'Customer sign-in form':'Kunden-Anmeldeformular','Customer registration form':'Kunden-Registrierungsformular','Administrator sign-in form':'Administrator-Anmeldeformular','Vendor application form':'Verkäuferbewerbung','Required':'Pflichtfeld','Optional':'Optional','First name':'Vorname','Last name':'Nachname','Email address':'E-Mail-Adresse','Password':'Passwort','Full name':'Vollständiger Name','Phone number':'Telefonnummer','Street address':'Straße und Hausnummer','Apartment, suite or landmark':'Wohnung, Suite oder Orientierungspunkt','City':'Stadt','State':'Bundesland','Postal code':'Postleitzahl','Country':'Land','Delivery instructions':'Lieferhinweise','Search':'Suchen','Search products, brands or stores':'Produkte, Marken oder Shops suchen','Category':'Kategorie','Description':'Beschreibung','Product name':'Produktname','Price (NGN)':'Preis (NGN)','Available stock':'Verfügbarer Bestand','Submit application':'Bewerbung senden','Create customer account':'Kundenkonto erstellen','Sign in securely':'Sicher anmelden','Continue shopping':'Weiter einkaufen','Your cart':'Ihr Warenkorb','Order summary':'Bestellübersicht','Subtotal':'Zwischensumme','Delivery':'Lieferung','Estimated total':'Voraussichtlicher Gesamtbetrag','Previous':'Zurück','Next':'Weiter'
  },
  ar: {
    'Customer checkout form':'نموذج إتمام شراء العميل','Customer delivery address form':'نموذج عنوان توصيل العميل','Vendor product listing form':'نموذج إدراج منتجات البائع','Admin account setup form':'نموذج إعداد حساب المسؤول','Customer review form':'نموذج تقييم العميل','Sign in to admin workspace':'تسجيل الدخول إلى مساحة المسؤول','Return to customer sign in':'العودة إلى تسجيل دخول العميل','Search stores or business types':'ابحث عن المتاجر أو أنواع الأعمال',
    'Your orders':'طلباتك','Loading your orders…':'جارٍ تحميل طلباتك…','No orders yet':'لا توجد طلبات بعد','Notifications':'الإشعارات','Your wishlist is empty':'قائمة المفضلة فارغة','Loading your wishlist…':'جارٍ تحميل المفضلة…','No verified stores yet':'لا توجد متاجر موثقة بعد','Search stores':'ابحث عن المتاجر','Clear cart':'إفراغ السلة','Quantity':'الكمية','Remove':'إزالة','Continue to delivery details':'متابعة إلى تفاصيل التوصيل','Delivery address':'عنوان التوصيل','Customer account':'حساب العميل','Seller workspace':'مساحة البائع','Products & inventory':'المنتجات والمخزون','Customer orders':'طلبات العملاء','Refresh':'تحديث','Fulfilment queue':'قائمة تجهيز الطلبات','No customer orders yet':'لا توجد طلبات عملاء بعد','Your account':'حسابك',
    'Language':'اللغة','Currency':'العملة','Shopping preferences':'تفضيلات التسوق','Loading products…':'جارٍ تحميل المنتجات…','No products found':'لم يتم العثور على منتجات','Your cart is empty':'سلة التسوق فارغة','Delivery information':'معلومات التوصيل','Submit order request':'إرسال طلب الشراء','In stock':'متوفر','Out of stock':'غير متوفر','All categories':'جميع الفئات','Sort by':'ترتيب حسب','Newest':'الأحدث','Price: low to high':'السعر: من الأقل إلى الأعلى','Price: high to low':'السعر: من الأعلى إلى الأقل','Page':'صفحة','Product image':'صورة المنتج','Search products and stores':'ابحث عن المنتجات والمتاجر','Shop':'تسوّق','Stores':'المتاجر','Cart':'السلة','Saved':'المحفوظات','Account':'الحساب','Sign in':'تسجيل الدخول','Create account':'إنشاء حساب','Become a vendor':'أصبح بائعاً','Products':'المنتجات','Orders':'الطلبات','Overview':'نظرة عامة','Vendors':'البائعون','Market':'السوق',
    'Customer sign-in form':'نموذج دخول العميل','Customer registration form':'نموذج تسجيل العميل','Administrator sign-in form':'نموذج دخول المسؤول','Vendor application form':'طلب الانضمام كبائع','Required':'مطلوب','Optional':'اختياري','First name':'الاسم الأول','Last name':'اسم العائلة','Email address':'البريد الإلكتروني','Password':'كلمة المرور','Full name':'الاسم الكامل','Phone number':'رقم الهاتف','Street address':'عنوان الشارع','Apartment, suite or landmark':'الشقة أو الجناح أو معلم قريب','City':'المدينة','State':'الولاية','Postal code':'الرمز البريدي','Country':'الدولة','Delivery instructions':'تعليمات التوصيل','Search':'بحث','Search products, brands or stores':'ابحث عن المنتجات أو العلامات أو المتاجر','Category':'الفئة','Description':'الوصف','Product name':'اسم المنتج','Price (NGN)':'السعر (NGN)','Available stock':'المخزون المتاح','Submit application':'إرسال الطلب','Create customer account':'إنشاء حساب عميل','Sign in securely':'تسجيل الدخول بأمان','Continue shopping':'متابعة التسوق','Your cart':'سلتك','Order summary':'ملخص الطلب','Subtotal':'المجموع الفرعي','Delivery':'التوصيل','Estimated total':'الإجمالي التقديري','Previous':'السابق','Next':'التالي'
  },
  zh: {
    'Customer checkout form':'客户结账表单','Customer delivery address form':'客户配送地址表单','Vendor product listing form':'卖家商品发布表单','Admin account setup form':'管理员账户设置表单','Customer review form':'客户评价表单','Sign in to admin workspace':'登录管理工作区','Return to customer sign in':'返回客户登录','Search stores or business types':'搜索商店或业务类型',
    'Your orders':'我的订单','Loading your orders…':'正在加载订单…','No orders yet':'暂无订单','Notifications':'通知','Your wishlist is empty':'收藏列表为空','Loading your wishlist…':'正在加载收藏…','No verified stores yet':'暂无已验证商店','Search stores':'搜索商店','Clear cart':'清空购物车','Quantity':'数量','Remove':'移除','Continue to delivery details':'继续填写配送信息','Delivery address':'配送地址','Customer account':'客户账户','Seller workspace':'卖家工作区','Products & inventory':'商品与库存','Customer orders':'客户订单','Refresh':'刷新','Fulfilment queue':'订单处理队列','No customer orders yet':'暂无客户订单','Your account':'我的账户',
    'Language':'语言','Currency':'货币','Shopping preferences':'购物偏好','Loading products…':'正在加载商品…','No products found':'未找到商品','Your cart is empty':'购物车为空','Delivery information':'配送信息','Submit order request':'提交订单请求','In stock':'有货','Out of stock':'缺货','All categories':'所有类别','Sort by':'排序方式','Newest':'最新','Price: low to high':'价格从低到高','Price: high to low':'价格从高到低','Page':'页','Product image':'商品图片','Search products and stores':'搜索商品和商店','Shop':'购物','Stores':'商店','Cart':'购物车','Saved':'收藏','Account':'账户','Sign in':'登录','Create account':'创建账户','Become a vendor':'成为卖家','Products':'商品','Orders':'订单','Overview':'概览','Vendors':'卖家','Market':'商城',
    'Customer sign-in form':'客户登录表单','Customer registration form':'客户注册表单','Administrator sign-in form':'管理员登录表单','Vendor application form':'卖家申请表','Required':'必填','Optional':'选填','First name':'名字','Last name':'姓氏','Email address':'电子邮箱','Password':'密码','Full name':'姓名','Phone number':'电话号码','Street address':'街道地址','Apartment, suite or landmark':'公寓、套房或地标','City':'城市','State':'州/省','Postal code':'邮政编码','Country':'国家','Delivery instructions':'配送说明','Search':'搜索','Search products, brands or stores':'搜索商品、品牌或商店','Category':'类别','Description':'描述','Product name':'商品名称','Price (NGN)':'价格 (NGN)','Available stock':'可用库存','Submit application':'提交申请','Create customer account':'创建客户账户','Sign in securely':'安全登录','Continue shopping':'继续购物','Your cart':'购物车','Order summary':'订单摘要','Subtotal':'小计','Delivery':'配送','Estimated total':'预计总额','Previous':'上一页','Next':'下一页'
  },
  hi: {
    'Customer checkout form':'ग्राहक चेकआउट फ़ॉर्म','Customer delivery address form':'ग्राहक डिलीवरी पता फ़ॉर्म','Vendor product listing form':'विक्रेता उत्पाद सूची फ़ॉर्म','Admin account setup form':'प्रशासक खाता सेटअप फ़ॉर्म','Customer review form':'ग्राहक समीक्षा फ़ॉर्म','Sign in to admin workspace':'प्रशासन कार्यक्षेत्र में साइन इन करें','Return to customer sign in':'ग्राहक लॉगिन पर लौटें','Search stores or business types':'दुकानें या व्यवसाय प्रकार खोजें',
    'Your orders':'आपके ऑर्डर','Loading your orders…':'आपके ऑर्डर लोड हो रहे हैं…','No orders yet':'अभी कोई ऑर्डर नहीं है','Notifications':'सूचनाएँ','Your wishlist is empty':'आपकी पसंदीदा सूची खाली है','Loading your wishlist…':'पसंदीदा सूची लोड हो रही है…','No verified stores yet':'अभी कोई सत्यापित दुकान नहीं है','Search stores':'दुकानें खोजें','Clear cart':'कार्ट खाली करें','Quantity':'मात्रा','Remove':'हटाएँ','Continue to delivery details':'डिलीवरी विवरण पर जाएँ','Delivery address':'डिलीवरी पता','Customer account':'ग्राहक खाता','Seller workspace':'विक्रेता कार्यक्षेत्र','Products & inventory':'उत्पाद और स्टॉक','Customer orders':'ग्राहक ऑर्डर','Refresh':'रीफ़्रेश करें','Fulfilment queue':'ऑर्डर तैयारी सूची','No customer orders yet':'अभी कोई ग्राहक ऑर्डर नहीं है','Your account':'आपका खाता',
    'Language':'भाषा','Currency':'मुद्रा','Shopping preferences':'खरीदारी प्राथमिकताएँ','Loading products…':'उत्पाद लोड हो रहे हैं…','No products found':'कोई उत्पाद नहीं मिला','Your cart is empty':'आपकी कार्ट खाली है','Delivery information':'डिलीवरी जानकारी','Submit order request':'ऑर्डर अनुरोध भेजें','In stock':'स्टॉक में उपलब्ध','Out of stock':'स्टॉक में नहीं','All categories':'सभी श्रेणियाँ','Sort by':'क्रमबद्ध करें','Newest':'नवीनतम','Price: low to high':'कीमत: कम से अधिक','Price: high to low':'कीमत: अधिक से कम','Page':'पृष्ठ','Product image':'उत्पाद की छवि','Search products and stores':'उत्पाद और दुकानें खोजें','Shop':'खरीदें','Stores':'दुकानें','Cart':'कार्ट','Saved':'पसंदीदा','Account':'खाता','Sign in':'साइन इन','Create account':'खाता बनाएँ','Become a vendor':'विक्रेता बनें','Products':'उत्पाद','Orders':'ऑर्डर','Overview':'अवलोकन','Vendors':'विक्रेता','Market':'मार्केट',
    'Customer sign-in form':'ग्राहक लॉगिन फ़ॉर्म','Customer registration form':'ग्राहक पंजीकरण फ़ॉर्म','Administrator sign-in form':'प्रशासक लॉगिन फ़ॉर्म','Vendor application form':'विक्रेता आवेदन फ़ॉर्म','Required':'अनिवार्य','Optional':'वैकल्पिक','First name':'पहला नाम','Last name':'उपनाम','Email address':'ईमेल पता','Password':'पासवर्ड','Full name':'पूरा नाम','Phone number':'फ़ोन नंबर','Street address':'सड़क का पता','Apartment, suite or landmark':'अपार्टमेंट, सुइट या पहचान-चिह्न','City':'शहर','State':'राज्य','Postal code':'डाक कोड','Country':'देश','Delivery instructions':'डिलीवरी निर्देश','Search':'खोजें','Search products, brands or stores':'उत्पाद, ब्रांड या दुकान खोजें','Category':'श्रेणी','Description':'विवरण','Product name':'उत्पाद का नाम','Price (NGN)':'कीमत (NGN)','Available stock':'उपलब्ध स्टॉक','Submit application':'आवेदन जमा करें','Create customer account':'ग्राहक खाता बनाएँ','Sign in securely':'सुरक्षित रूप से साइन इन करें','Continue shopping':'खरीदारी जारी रखें','Your cart':'आपकी कार्ट','Order summary':'ऑर्डर सारांश','Subtotal':'उप-योग','Delivery':'डिलीवरी','Estimated total':'अनुमानित कुल','Previous':'पिछला','Next':'अगला'
  },
  sw: {
    'Customer checkout form':'Fomu ya malipo ya mteja','Customer delivery address form':'Fomu ya anwani ya uwasilishaji ya mteja','Vendor product listing form':'Fomu ya kuweka bidhaa za muuzaji','Admin account setup form':'Fomu ya kusanidi akaunti ya msimamizi','Customer review form':'Fomu ya tathmini ya mteja','Sign in to admin workspace':'Ingia kwenye eneo la msimamizi','Return to customer sign in':'Rudi kwenye kuingia kwa mteja','Search stores or business types':'Tafuta maduka au aina za biashara',
    'Your orders':'Maagizo yako','Loading your orders…':'Inapakia maagizo yako…','No orders yet':'Bado hakuna maagizo','Notifications':'Arifa','Your wishlist is empty':'Orodha yako ya vipendwa haina kitu','Loading your wishlist…':'Inapakia orodha ya vipendwa…','No verified stores yet':'Bado hakuna maduka yaliyothibitishwa','Search stores':'Tafuta maduka','Clear cart':'Futa kikapu','Quantity':'Idadi','Remove':'Ondoa','Continue to delivery details':'Endelea kwenye maelezo ya uwasilishaji','Delivery address':'Anwani ya uwasilishaji','Customer account':'Akaunti ya mteja','Seller workspace':'Eneo la muuzaji','Products & inventory':'Bidhaa na hesabu ya stoo','Customer orders':'Maagizo ya wateja','Refresh':'Onyesha upya','Fulfilment queue':'Foleni ya maandalizi','No customer orders yet':'Bado hakuna maagizo ya wateja','Your account':'Akaunti yako',
    'Language':'Lugha','Currency':'Sarafu','Shopping preferences':'Mapendeleo ya ununuzi','Loading products…':'Inapakia bidhaa…','No products found':'Hakuna bidhaa zilizopatikana','Your cart is empty':'Kikapu chako hakina kitu','Delivery information':'Maelezo ya uwasilishaji','Submit order request':'Wasilisha ombi la agizo','In stock':'Inapatikana','Out of stock':'Haipatikani','All categories':'Aina zote','Sort by':'Panga kwa','Newest':'Mpya zaidi','Price: low to high':'Bei: ndogo hadi kubwa','Price: high to low':'Bei: kubwa hadi ndogo','Page':'Ukurasa','Product image':'Picha ya bidhaa','Search products and stores':'Tafuta bidhaa na maduka','Shop':'Nunua','Stores':'Maduka','Cart':'Kikapu','Saved':'Vilivyohifadhiwa','Account':'Akaunti','Sign in':'Ingia','Create account':'Fungua akaunti','Become a vendor':'Kuwa muuzaji','Products':'Bidhaa','Orders':'Maagizo','Overview':'Muhtasari','Vendors':'Wauzaji','Market':'Soko',
    'Customer sign-in form':'Fomu ya kuingia kwa mteja','Customer registration form':'Fomu ya usajili wa mteja','Administrator sign-in form':'Fomu ya kuingia kwa msimamizi','Vendor application form':'Fomu ya maombi ya muuzaji','Required':'Lazima','Optional':'Si lazima','First name':'Jina la kwanza','Last name':'Jina la ukoo','Email address':'Barua pepe','Password':'Nenosiri','Full name':'Jina kamili','Phone number':'Nambari ya simu','Street address':'Anwani ya mtaa','Apartment, suite or landmark':'Ghorofa, chumba au alama ya karibu','City':'Jiji','State':'Jimbo','Postal code':'Msimbo wa posta','Country':'Nchi','Delivery instructions':'Maelekezo ya uwasilishaji','Search':'Tafuta','Search products, brands or stores':'Tafuta bidhaa, chapa au maduka','Category':'Aina','Description':'Maelezo','Product name':'Jina la bidhaa','Price (NGN)':'Bei (NGN)','Available stock':'Bidhaa zilizopo','Submit application':'Wasilisha ombi','Create customer account':'Fungua akaunti ya mteja','Sign in securely':'Ingia kwa usalama','Continue shopping':'Endelea kununua','Your cart':'Kikapu chako','Order summary':'Muhtasari wa agizo','Subtotal':'Jumla ndogo','Delivery':'Uwasilishaji','Estimated total':'Jumla inayokadiriwa','Previous':'Iliyotangulia','Next':'Inayofuata'
  },
  ha: {
    'Customer checkout form':'Fom ɗin kammala sayayya','Customer delivery address form':'Fom ɗin adireshin isarwa','Vendor product listing form':'Fom ɗin saka kayan mai sayarwa','Admin account setup form':'Fom ɗin saitin asusun admin','Customer review form':'Fom ɗin sharhin abokin ciniki','Sign in to admin workspace':'Shiga wurin gudanarwa','Return to customer sign in':'Koma shigar abokin ciniki','Search stores or business types':"Nemo shaguna da rukunin kasuwanci",
    'Your orders':'Oda ɗinka','Loading your orders…':'Ana loda oda ɗinka…','No orders yet':'Babu oda tukuna','Notifications':'Sanarwa','Your wishlist is empty':'Jerin abubuwan da kake so babu komai','Loading your wishlist…':'Ana loda jerin abubuwan so…','No verified stores yet':'Babu shaguna da aka tabbatar tukuna','Search stores':'Nemo shaguna','Clear cart':'Share kwali','Quantity':'Adadi','Remove':'Cire','Continue to delivery details':'Ci gaba zuwa bayanin isarwa','Delivery address':'Adireshin isarwa','Customer account':'Asusun abokin ciniki','Seller workspace':'Wurin mai sayarwa','Products & inventory':'Kaya da haja','Customer orders':'Odan abokan ciniki','Refresh':'Sabunta','Fulfilment queue':'Jerin sarrafa oda','No customer orders yet':'Babu odan abokan ciniki tukuna','Your account':'Asusunka','Shop':'Siyayya','Stores':'Shaguna','Cart':'Kwali','Saved':'Abubuwan da aka ajiye','Account':'Asusu','Sign in':'Shiga','Create account':'Ƙirƙiri asusu','Become a vendor':'Zama mai sayarwa','Required':'Tilas','Optional':'Ba tilas ba','First name':'Sunan farko','Last name':'Sunan ƙarshe','Email address':'Adireshin imel','Password':'Kalmar sirri','Phone number':'Lambar waya','City':'Birni','Country':'Ƙasa','Search':'Nema','Category':'Rukuni','Description':'Bayani','Products':'Kaya','Orders':'Oda','Previous':'Na baya','Next':'Na gaba'},
  yo: {
    'Customer checkout form':'Fọ́ọ̀mù ìparí ríra oníbàárà','Customer delivery address form':'Fọ́ọ̀mù àdírẹ́sì ìfiránṣẹ́ oníbàárà','Vendor product listing form':'Fọ́ọ̀mù fífi ọjà olùtajà síta','Admin account setup form':'Fọ́ọ̀mù ìṣètò àkọọ́lẹ̀ alákóso','Customer review form':'Fọ́ọ̀mù àyẹ̀wò oníbàárà','Sign in to admin workspace':'Wọlé sí ibi iṣẹ́ alákóso','Return to customer sign in':'Padà sí ìwọlé oníbàárà','Search stores or business types':'Wá àwọn ilé ìtajà tàbí irú iṣẹ́',
    'Your orders':'Àwọn àṣẹ rẹ','Loading your orders…':'Ń ṣí àwọn àṣẹ rẹ…','No orders yet':'Kò sí àṣẹ kankan síbẹ̀','Notifications':'Àwọn ìfitónilétí','Your wishlist is empty':'Àkójọ àwọn ohun tí o fẹ́ ṣófo','Loading your wishlist…':'Ń ṣí àkójọ àwọn ohun tí o fẹ́…','No verified stores yet':'Kò sí ilé ìtajà tí a fọwọ́sí síbẹ̀','Search stores':'Wá àwọn ilé ìtajà','Clear cart':'Pa kẹ̀kẹ́ rẹ rẹ́','Quantity':'Iye','Remove':'Yọ kúrò','Continue to delivery details':'Tẹ̀síwájú sí àlàyé ìfiránṣẹ́','Delivery address':'Àdírẹ́sì ìfiránṣẹ́','Customer account':'Àkọọ́lẹ̀ oníbàárà','Seller workspace':'Ibi iṣẹ́ olùtajà','Products & inventory':'Ọjà àti ọjà tó kù','Customer orders':'Àwọn àṣẹ oníbàárà','Refresh':'Tún ṣe','Fulfilment queue':'Àkójọ ìmúṣẹ àṣẹ','No customer orders yet':'Kò sí àṣẹ oníbàárà síbẹ̀','Your account':'Àkọọ́lẹ̀ rẹ','Shop':'Ra ọja','Stores':'Àwọn ilé ìtajà','Cart':'Kẹ̀kẹ́','Saved':'Àwọn ohun tí a fi pamọ́','Account':'Àkọọ́lẹ̀','Sign in':'Wọlé','Create account':'Ṣẹ̀dá àkọọ́lẹ̀','Become a vendor':'Di olùtajà','Required':'Ó pọn dandan','Optional':'Àṣàyàn','First name':'Orúkọ àkọ́kọ́','Last name':'Orúkọ ìdílé','Email address':'Àdírẹ́sì ímeèlì','Password':'Ọ̀rọ̀ aṣínà','Phone number':'Nọ́mbà fóònù','City':'Ìlú','Country':'Orílẹ̀-èdè','Search':'Wá','Category':'Ẹ̀ka','Description':'Àpèjúwe','Products':'Ọjà','Orders':'Àwọn àṣẹ','Previous':'Ti tẹlẹ','Next':'Itele'},
  ig: {
    'Customer checkout form':'Ụdị mmecha ịzụta onye ahịa','Customer delivery address form':'Ụdị adreesị nnyefe onye ahịa','Vendor product listing form':'Ụdị itinye ngwaahịa onye na-ere ahịa','Admin account setup form':'Ụdị nhazi akaụntụ onye nchịkwa','Customer review form':'Ụdị nyocha onye ahịa','Sign in to admin workspace':'Banye na ebe ọrụ onye nchịkwa','Return to customer sign in':'Laghachi na nbanye onye ahịa','Search stores or business types':'Chọọ ụlọ ahịa ma ọ bụ ụdị azụmahịa',
    'Your orders':'Iwu gị','Loading your orders…':'Na-ebunye iwu gị…','No orders yet':'Enweghị iwu ọ bụla ugbu a','Notifications':'Ọkwa ozi','Your wishlist is empty':'Ndepụta ihe masịrị gị tọgbọ chakoo','Loading your wishlist…':'Na-ebunye ndepụta ihe masịrị gị…','No verified stores yet':'Enweghị ụlọ ahịa akwadoro ugbu a','Search stores':'Chọọ ụlọ ahịa','Clear cart':'Hichapụ ụgbọ ibu','Quantity':'Ọnụọgụ','Remove':'Wepụ','Continue to delivery details':"Gaa gaba zuwa alaye gbigbe",'Delivery address':'Adreesị nnyefe','Customer account':'Akaụntụ onye ahịa','Seller workspace':'Ebe ọrụ onye na-ere ahịa','Products & inventory':'Ngwaahịa na ngwongwo','Customer orders':'Iwu ndị ahịa','Refresh':'Melite','Fulfilment queue':'Ahịrị nhazi iwu','No customer orders yet':'Enweghị iwu ndị ahịa ugbu a','Your account':'Akaụntụ gị','Shop':'Zụọ ahịa','Stores':'Ụlọ ahịa','Cart':'Ụgbọ ibu','Saved':'Ihe echekwara','Account':'Akaụntụ','Sign in':'Banye','Create account':'Mepụta akaụntụ','Become a vendor':'Bụrụ onye na-ere ahịa','Required':'Ọ dị mkpa','Optional':'Nhọrọ','First name':'Aha mbụ','Last name':'Aha nna','Email address':'Adreesị ozi-e','Password':'Okwuntughe','Phone number':'Nọmba ekwentị','City':'Obodo','Country':'Mba','Search':'Chọọ','Category':'Ụdị','Description':'Nkọwa','Products':'Ngwaahịa','Orders':'Iwu','Previous':'Nke gara aga','Next':'Nke na-esote'}
};


const extendedPhrases: Partial<Record<MarketLanguage, Record<string, string>>> = {
  fr: {
    "Preparing checkout…":"Préparation du paiement…","Add products before continuing to checkout.":"Ajoutez des produits avant de poursuivre le paiement.","Browse products":"Parcourir les produits","Confirm where your order should be delivered.":"Confirmez l’adresse de livraison de votre commande.","Manage saved addresses":"Gérer les adresses enregistrées","Use a saved address":"Utiliser une adresse enregistrée","Enter a new address":"Saisir une nouvelle adresse","Delivery estimate":"Estimation de livraison","Checking delivery options…":"Vérification des options de livraison…","Delivery is not currently available for this destination.":"La livraison n’est pas disponible actuellement à cette destination.","Payment method":"Mode de paiement","Pay online":"Payer en ligne","Direct bank transfer":"Virement bancaire direct","Cash on delivery (COD)":"Paiement à la livraison (COD)","Pay when your order is delivered.":"Payez lorsque votre commande est livrée.","Final delivery charges are revalidated by the marketplace when your order is created.":"Les frais de livraison définitifs sont recalculés par la marketplace lors de la création de votre commande.","Track orders and view the sellers handling each part of your purchase.":"Suivez vos commandes et consultez les vendeurs qui traitent chaque partie de votre achat.","Explore products":"Découvrir les produits","View order details →":"Voir les détails de la commande →","Order status refreshes automatically while this page is open.":"Le statut de la commande s’actualise automatiquement tant que cette page reste ouverte.","Payment confirmed":"Paiement confirmé","Cash on delivery selected":"Paiement à la livraison sélectionné","Cancel order":"Annuler la commande","Fulfilment overview":"Vue d’ensemble du traitement","Shipment tracking":"Suivi de livraison","Delivery fee":"Frais de livraison","Current order total":"Total actuel de la commande","Contact your sellers":"Contacter vos vendeurs","How can we help?":"Comment pouvons-nous vous aider ?","Contact support":"Contacter le support","Your support requests":"Vos demandes d’assistance","No support requests yet":"Aucune demande d’assistance pour le moment","Your reply":"Votre réponse","Send reply":"Envoyer la réponse",
    "Become a seller": "Devenir vendeur",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "UNE PLACE DE MARCHÉ. DE NOMBREUSES POSSIBILITÉS.",
    "Good finds. Great stores. All in one place.": "De belles trouvailles. De superbes boutiques. Tout au même endroit.",
    "Explore marketplace": "Explorer la marketplace",
    "Start selling": "Commencer à vendre",
    "A simpler way to discover and shop from multiple sellers": "Une façon plus simple de découvrir et d’acheter auprès de plusieurs vendeurs",
    "FIND WHAT YOU NEED": "TROUVEZ CE QU’IL VOUS FAUT",
    "Shop by category": "Parcourir par catégorie",
    "View marketplace": "Voir la marketplace",
    "Browse products in this category": "Parcourir les produits de cette catégorie",
    "Your marketplace, your way": "Votre marketplace, à votre façon",
    "For shoppers": "Pour les acheteurs",
    "For businesses": "Pour les entreprises",
    "Explore the vendor workspace": "Découvrir l’espace vendeur",
    "Storefront section": "Section de la vitrine",
    "All listings": "Toutes les annonces",
    "Regular listings": "Annonces classiques",
    "New arrivals": "Nouveautés",
    "Special offers": "Offres spéciales",
    "Business type": "Type d’activité",
    "About your store": "À propos de votre boutique",
    "Business address": "Adresse de l’entreprise",
    "Business phone number": "Téléphone professionnel",
    "Business email": "E-mail professionnel",
    "Add a product": "Ajouter un produit",
    "Choose a category": "Choisir une catégorie",
    "Storefront display section": "Section d’affichage de la vitrine",
    "Regular store listing": "Annonce classique de la boutique",
    "Product photos (3–6 required)": "Photos du produit (3 à 6 requises)",
    "Publication": "Publication",
    "Publish now": "Publier maintenant",
    "Save as draft": "Enregistrer comme brouillon",
    "Schedule publication (optional)": "Programmer la publication (facultatif)",
    "Your inventory": "Votre stock",
    "Loading your inventory…": "Chargement de votre stock…",
    "No products yet": "Aucun produit pour le moment",
    "Stock quantity": "Quantité en stock",
    "Update stock": "Mettre à jour le stock",
    "No stock adjustments recorded yet.": "Aucun ajustement de stock enregistré.",
    "Archive": "Archiver",
    "Uncategorised": "Sans catégorie"
  },
  es: {
    "Preparing checkout…":"Preparando la compra…","Add products before continuing to checkout.":"Añade productos antes de continuar con la compra.","Browse products":"Ver productos","Confirm where your order should be delivered.":"Confirma dónde debe entregarse tu pedido.","Manage saved addresses":"Gestionar direcciones guardadas","Use a saved address":"Usar una dirección guardada","Enter a new address":"Introducir una nueva dirección","Delivery estimate":"Estimación de entrega","Checking delivery options…":"Comprobando opciones de entrega…","Delivery is not currently available for this destination.":"La entrega no está disponible actualmente para este destino.","Payment method":"Método de pago","Pay online":"Pagar en línea","Direct bank transfer":"Transferencia bancaria directa","Cash on delivery (COD)":"Pago contra entrega (COD)","Pay when your order is delivered.":"Paga cuando recibas tu pedido.","Final delivery charges are revalidated by the marketplace when your order is created.":"El marketplace vuelve a validar el coste final de entrega al crear tu pedido.","Track orders and view the sellers handling each part of your purchase.":"Sigue tus pedidos y consulta qué vendedores gestionan cada parte de tu compra.","Explore products":"Explorar productos","View order details →":"Ver detalles del pedido →","Order status refreshes automatically while this page is open.":"El estado del pedido se actualiza automáticamente mientras esta página esté abierta.","Payment confirmed":"Pago confirmado","Cash on delivery selected":"Pago contra entrega seleccionado","Cancel order":"Cancelar pedido","Fulfilment overview":"Resumen de preparación","Shipment tracking":"Seguimiento del envío","Delivery fee":"Coste de entrega","Current order total":"Total actual del pedido","Contact your sellers":"Contactar con tus vendedores","How can we help?":"¿Cómo podemos ayudarte?","Contact support":"Contactar con soporte","Your support requests":"Tus solicitudes de soporte","No support requests yet":"Aún no tienes solicitudes de soporte","Your reply":"Tu respuesta","Send reply":"Enviar respuesta",
    "Become a seller": "Convertirse en vendedor",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "UN MERCADO. MUCHAS POSIBILIDADES.",
    "Good finds. Great stores. All in one place.": "Grandes hallazgos. Grandes tiendas. Todo en un solo lugar.",
    "Explore marketplace": "Explorar el mercado",
    "Start selling": "Empezar a vender",
    "A simpler way to discover and shop from multiple sellers": "Una forma más sencilla de descubrir y comprar a varios vendedores",
    "FIND WHAT YOU NEED": "ENCUENTRA LO QUE NECESITAS",
    "Shop by category": "Comprar por categoría",
    "View marketplace": "Ver el mercado",
    "Browse products in this category": "Ver productos de esta categoría",
    "Your marketplace, your way": "Tu mercado, a tu manera",
    "For shoppers": "Para compradores",
    "For businesses": "Para empresas",
    "Explore the vendor workspace": "Explorar el espacio del vendedor",
    "Storefront section": "Sección de la tienda",
    "All listings": "Todos los anuncios",
    "Regular listings": "Anuncios habituales",
    "New arrivals": "Novedades",
    "Special offers": "Ofertas especiales",
    "Business type": "Tipo de negocio",
    "About your store": "Acerca de tu tienda",
    "Business address": "Dirección comercial",
    "Business phone number": "Teléfono comercial",
    "Business email": "Correo comercial",
    "Add a product": "Añadir un producto",
    "Choose a category": "Elegir una categoría",
    "Storefront display section": "Sección de visualización de la tienda",
    "Regular store listing": "Anuncio habitual de la tienda",
    "Product photos (3–6 required)": "Fotos del producto (se requieren de 3 a 6)",
    "Publication": "Publicación",
    "Publish now": "Publicar ahora",
    "Save as draft": "Guardar como borrador",
    "Schedule publication (optional)": "Programar publicación (opcional)",
    "Your inventory": "Tu inventario",
    "Loading your inventory…": "Cargando tu inventario…",
    "No products yet": "Aún no hay productos",
    "Stock quantity": "Cantidad en stock",
    "Update stock": "Actualizar stock",
    "No stock adjustments recorded yet.": "No hay ajustes de stock registrados.",
    "Archive": "Archivar",
    "Uncategorised": "Sin categoría"
  },
  pt: {
    "Preparing checkout…":"A preparar a compra…","Add products before continuing to checkout.":"Adicione produtos antes de continuar para a finalização da compra.","Browse products":"Ver produtos","Confirm where your order should be delivered.":"Confirme onde a sua encomenda deve ser entregue.","Manage saved addresses":"Gerir moradas guardadas","Use a saved address":"Utilizar uma morada guardada","Enter a new address":"Introduzir uma nova morada","Delivery estimate":"Previsão de entrega","Checking delivery options…":"A verificar opções de entrega…","Delivery is not currently available for this destination.":"A entrega não está disponível neste destino neste momento.","Payment method":"Método de pagamento","Pay online":"Pagar online","Direct bank transfer":"Transferência bancária direta","Cash on delivery (COD)":"Pagamento na entrega (COD)","Pay when your order is delivered.":"Pague quando a sua encomenda for entregue.","Final delivery charges are revalidated by the marketplace when your order is created.":"O marketplace volta a validar o custo final de entrega quando a encomenda é criada.","Track orders and view the sellers handling each part of your purchase.":"Acompanhe as encomendas e veja quais vendedores tratam de cada parte da sua compra.","Explore products":"Explorar produtos","View order details →":"Ver detalhes da encomenda →","Order status refreshes automatically while this page is open.":"O estado da encomenda é atualizado automaticamente enquanto esta página estiver aberta.","Payment confirmed":"Pagamento confirmado","Cash on delivery selected":"Pagamento na entrega selecionado","Cancel order":"Cancelar encomenda","Fulfilment overview":"Resumo do processamento","Shipment tracking":"Rastreamento da entrega","Delivery fee":"Taxa de entrega","Current order total":"Total atual da encomenda","Contact your sellers":"Contactar os vendedores","How can we help?":"Como podemos ajudar?","Contact support":"Contactar o suporte","Your support requests":"Os seus pedidos de suporte","No support requests yet":"Ainda não existem pedidos de suporte","Your reply":"A sua resposta","Send reply":"Enviar resposta",
    "Become a seller": "Tornar-se vendedor",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "UM MERCADO. MUITAS POSSIBILIDADES.",
    "Good finds. Great stores. All in one place.": "Boas descobertas. Ótimas lojas. Tudo num só lugar.",
    "Explore marketplace": "Explorar o marketplace",
    "Start selling": "Começar a vender",
    "A simpler way to discover and shop from multiple sellers": "Uma forma mais simples de descobrir e comprar a vários vendedores",
    "FIND WHAT YOU NEED": "ENCONTRE O QUE PRECISA",
    "Shop by category": "Comprar por categoria",
    "View marketplace": "Ver marketplace",
    "Browse products in this category": "Ver produtos nesta categoria",
    "Your marketplace, your way": "O seu marketplace, à sua maneira",
    "For shoppers": "Para compradores",
    "For businesses": "Para empresas",
    "Explore the vendor workspace": "Explorar a área do vendedor",
    "Storefront section": "Secção da loja",
    "All listings": "Todos os anúncios",
    "Regular listings": "Anúncios regulares",
    "New arrivals": "Novidades",
    "Special offers": "Ofertas especiais",
    "Business type": "Tipo de negócio",
    "About your store": "Sobre a sua loja",
    "Business address": "Morada da empresa",
    "Business phone number": "Telefone da empresa",
    "Business email": "E-mail da empresa",
    "Add a product": "Adicionar um produto",
    "Choose a category": "Escolher uma categoria",
    "Storefront display section": "Secção de apresentação da loja",
    "Regular store listing": "Anúncio regular da loja",
    "Product photos (3–6 required)": "Fotos do produto (3 a 6 obrigatórias)",
    "Publication": "Publicação",
    "Publish now": "Publicar agora",
    "Save as draft": "Guardar como rascunho",
    "Schedule publication (optional)": "Agendar publicação (opcional)",
    "Your inventory": "O seu inventário",
    "Loading your inventory…": "A carregar o seu inventário…",
    "No products yet": "Ainda não existem produtos",
    "Stock quantity": "Quantidade em stock",
    "Update stock": "Atualizar stock",
    "No stock adjustments recorded yet.": "Não existem ajustes de stock registados.",
    "Archive": "Arquivar",
    "Uncategorised": "Sem categoria"
  },
  de: {
    "Preparing checkout…":"Kasse wird vorbereitet…","Add products before continuing to checkout.":"Fügen Sie Produkte hinzu, bevor Sie mit dem Checkout fortfahren.","Browse products":"Produkte durchsuchen","Confirm where your order should be delivered.":"Bestätigen Sie, wohin Ihre Bestellung geliefert werden soll.","Manage saved addresses":"Gespeicherte Adressen verwalten","Use a saved address":"Gespeicherte Adresse verwenden","Enter a new address":"Neue Adresse eingeben","Delivery estimate":"Voraussichtliche Lieferung","Checking delivery options…":"Lieferoptionen werden geprüft…","Delivery is not currently available for this destination.":"Eine Lieferung an dieses Ziel ist derzeit nicht verfügbar.","Payment method":"Zahlungsmethode","Pay online":"Online bezahlen","Direct bank transfer":"Direkte Banküberweisung","Cash on delivery (COD)":"Nachnahme (COD)","Pay when your order is delivered.":"Bezahlen Sie bei Lieferung Ihrer Bestellung.","Final delivery charges are revalidated by the marketplace when your order is created.":"Die endgültigen Lieferkosten werden vom Marktplatz bei Erstellung Ihrer Bestellung erneut geprüft.","Track orders and view the sellers handling each part of your purchase.":"Verfolgen Sie Bestellungen und sehen Sie, welche Verkäufer die einzelnen Teile Ihres Einkaufs bearbeiten.","Explore products":"Produkte entdecken","View order details →":"Bestelldetails anzeigen →","Order status refreshes automatically while this page is open.":"Der Bestellstatus wird automatisch aktualisiert, solange diese Seite geöffnet ist.","Payment confirmed":"Zahlung bestätigt","Cash on delivery selected":"Nachnahme ausgewählt","Cancel order":"Bestellung stornieren","Fulfilment overview":"Abwicklungsübersicht","Shipment tracking":"Sendungsverfolgung","Delivery fee":"Liefergebühr","Current order total":"Aktueller Bestellbetrag","Contact your sellers":"Verkäufer kontaktieren","How can we help?":"Wie können wir helfen?","Contact support":"Support kontaktieren","Your support requests":"Ihre Supportanfragen","No support requests yet":"Noch keine Supportanfragen","Your reply":"Ihre Antwort","Send reply":"Antwort senden",
    "Become a seller": "Verkäufer werden",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "EIN MARKTPLATZ. VIELE MÖGLICHKEITEN.",
    "Good finds. Great stores. All in one place.": "Tolle Fundstücke. Großartige Shops. Alles an einem Ort.",
    "Explore marketplace": "Marktplatz entdecken",
    "Start selling": "Mit dem Verkaufen beginnen",
    "A simpler way to discover and shop from multiple sellers": "Eine einfachere Möglichkeit, Produkte mehrerer Verkäufer zu entdecken und zu kaufen",
    "FIND WHAT YOU NEED": "FINDEN SIE, WAS SIE BRAUCHEN",
    "Shop by category": "Nach Kategorie einkaufen",
    "View marketplace": "Marktplatz ansehen",
    "Browse products in this category": "Produkte in dieser Kategorie durchsuchen",
    "Your marketplace, your way": "Ihr Marktplatz, ganz nach Ihren Wünschen",
    "For shoppers": "Für Käufer",
    "For businesses": "Für Unternehmen",
    "Explore the vendor workspace": "Verkäuferbereich entdecken",
    "Storefront section": "Shop-Bereich",
    "All listings": "Alle Angebote",
    "Regular listings": "Reguläre Angebote",
    "New arrivals": "Neuheiten",
    "Special offers": "Sonderangebote",
    "Business type": "Geschäftsart",
    "About your store": "Über Ihren Shop",
    "Business address": "Geschäftsadresse",
    "Business phone number": "Geschäftstelefon",
    "Business email": "Geschäftliche E-Mail",
    "Add a product": "Produkt hinzufügen",
    "Choose a category": "Kategorie auswählen",
    "Storefront display section": "Shop-Anzeigebereich",
    "Regular store listing": "Reguläres Shop-Angebot",
    "Product photos (3–6 required)": "Produktfotos (3–6 erforderlich)",
    "Publication": "Veröffentlichung",
    "Publish now": "Jetzt veröffentlichen",
    "Save as draft": "Als Entwurf speichern",
    "Schedule publication (optional)": "Veröffentlichung planen (optional)",
    "Your inventory": "Ihr Lagerbestand",
    "Loading your inventory…": "Ihr Lagerbestand wird geladen…",
    "No products yet": "Noch keine Produkte",
    "Stock quantity": "Lagerbestand",
    "Update stock": "Bestand aktualisieren",
    "No stock adjustments recorded yet.": "Keine Bestandsanpassungen erfasst.",
    "Archive": "Archivieren",
    "Uncategorised": "Ohne Kategorie"
  },
  ar: {
    "Preparing checkout…":"جارٍ تجهيز إتمام الطلب…","Add products before continuing to checkout.":"أضف منتجات قبل متابعة إتمام الطلب.","Browse products":"تصفح المنتجات","Confirm where your order should be delivered.":"أكد عنوان تسليم طلبك.","Manage saved addresses":"إدارة العناوين المحفوظة","Use a saved address":"استخدم عنواناً محفوظاً","Enter a new address":"أدخل عنواناً جديداً","Delivery estimate":"تقدير التوصيل","Checking delivery options…":"جارٍ التحقق من خيارات التوصيل…","Delivery is not currently available for this destination.":"التوصيل غير متاح حالياً إلى هذا الموقع.","Payment method":"طريقة الدفع","Pay online":"الدفع عبر الإنترنت","Direct bank transfer":"تحويل مصرفي مباشر","Cash on delivery (COD)":"الدفع عند الاستلام","Pay when your order is delivered.":"ادفع عند تسليم طلبك.","Final delivery charges are revalidated by the marketplace when your order is created.":"يعيد السوق التحقق من رسوم التوصيل النهائية عند إنشاء طلبك.","Track orders and view the sellers handling each part of your purchase.":"تتبع طلباتك واعرف البائعين الذين يتولون كل جزء من مشترياتك.","Explore products":"استكشف المنتجات","View order details →":"عرض تفاصيل الطلب →","Order status refreshes automatically while this page is open.":"يتم تحديث حالة الطلب تلقائياً أثناء بقاء هذه الصفحة مفتوحة.","Payment confirmed":"تم تأكيد الدفع","Cash on delivery selected":"تم اختيار الدفع عند الاستلام","Cancel order":"إلغاء الطلب","Fulfilment overview":"نظرة عامة على تنفيذ الطلب","Shipment tracking":"تتبع الشحنة","Delivery fee":"رسوم التوصيل","Current order total":"إجمالي الطلب الحالي","Contact your sellers":"تواصل مع البائعين","How can we help?":"كيف يمكننا مساعدتك؟","Contact support":"تواصل مع الدعم","Your support requests":"طلبات الدعم الخاصة بك","No support requests yet":"لا توجد طلبات دعم بعد","Your reply":"ردك","Send reply":"إرسال الرد",
    "Become a seller": "كن بائعاً",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "سوق واحد. إمكانيات كثيرة.",
    "Good finds. Great stores. All in one place.": "اكتشافات رائعة. متاجر مميزة. كل شيء في مكان واحد.",
    "Explore marketplace": "استكشف السوق",
    "Start selling": "ابدأ البيع",
    "A simpler way to discover and shop from multiple sellers": "طريقة أسهل لاكتشاف المنتجات والشراء من عدة بائعين",
    "FIND WHAT YOU NEED": "اعثر على ما تحتاج إليه",
    "Shop by category": "تسوق حسب الفئة",
    "View marketplace": "عرض السوق",
    "Browse products in this category": "تصفح منتجات هذه الفئة",
    "Your marketplace, your way": "سوقك، بطريقتك",
    "For shoppers": "للمتسوقين",
    "For businesses": "للشركات",
    "Explore the vendor workspace": "استكشف مساحة البائع",
    "Storefront section": "قسم واجهة المتجر",
    "All listings": "جميع القوائم",
    "Regular listings": "القوائم العادية",
    "New arrivals": "وصل حديثاً",
    "Special offers": "عروض خاصة",
    "Business type": "نوع النشاط التجاري",
    "About your store": "نبذة عن متجرك",
    "Business address": "عنوان النشاط التجاري",
    "Business phone number": "هاتف النشاط التجاري",
    "Business email": "البريد الإلكتروني للنشاط التجاري",
    "Add a product": "إضافة منتج",
    "Choose a category": "اختر فئة",
    "Storefront display section": "قسم عرض واجهة المتجر",
    "Regular store listing": "قائمة المتجر العادية",
    "Product photos (3–6 required)": "صور المنتج (مطلوب من 3 إلى 6)",
    "Publication": "النشر",
    "Publish now": "انشر الآن",
    "Save as draft": "حفظ كمسودة",
    "Schedule publication (optional)": "جدولة النشر (اختياري)",
    "Your inventory": "مخزونك",
    "Loading your inventory…": "جارٍ تحميل مخزونك…",
    "No products yet": "لا توجد منتجات بعد",
    "Stock quantity": "كمية المخزون",
    "Update stock": "تحديث المخزون",
    "No stock adjustments recorded yet.": "لم يتم تسجيل تعديلات على المخزون.",
    "Archive": "أرشفة",
    "Uncategorised": "غير مصنف"
  },
  zh: {
    "Preparing checkout…":"正在准备结账…","Add products before continuing to checkout.":"请先添加商品，再继续结账。","Browse products":"浏览商品","Confirm where your order should be delivered.":"确认订单的收货地址。","Manage saved addresses":"管理已保存的地址","Use a saved address":"使用已保存的地址","Enter a new address":"输入新地址","Delivery estimate":"预计配送时间","Checking delivery options…":"正在检查配送选项…","Delivery is not currently available for this destination.":"目前无法配送到此目的地。","Payment method":"付款方式","Pay online":"在线支付","Direct bank transfer":"直接银行转账","Cash on delivery (COD)":"货到付款（COD）","Pay when your order is delivered.":"收到订单时付款。","Final delivery charges are revalidated by the marketplace when your order is created.":"创建订单时，平台会重新核实最终配送费用。","Track orders and view the sellers handling each part of your purchase.":"跟踪订单并查看负责处理各部分商品的卖家。","Explore products":"探索商品","View order details →":"查看订单详情 →","Order status refreshes automatically while this page is open.":"此页面打开期间，订单状态会自动刷新。","Payment confirmed":"付款已确认","Cash on delivery selected":"已选择货到付款","Cancel order":"取消订单","Fulfilment overview":"订单处理概览","Shipment tracking":"物流跟踪","Delivery fee":"配送费","Current order total":"当前订单总额","Contact your sellers":"联系卖家","How can we help?":"我们能为您提供什么帮助？","Contact support":"联系支持团队","Your support requests":"您的支持请求","No support requests yet":"暂无支持请求","Your reply":"您的回复","Send reply":"发送回复",
    "Become a seller": "成为卖家",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "一个市场，更多可能。",
    "Good finds. Great stores. All in one place.": "好物发现。优质商店。尽在一处。",
    "Explore marketplace": "探索商城",
    "Start selling": "开始销售",
    "A simpler way to discover and shop from multiple sellers": "更轻松地发现商品并向多个卖家购物",
    "FIND WHAT YOU NEED": "找到您需要的商品",
    "Shop by category": "按类别购物",
    "View marketplace": "查看商城",
    "Browse products in this category": "浏览此类别中的商品",
    "Your marketplace, your way": "您的商城，由您做主",
    "For shoppers": "面向购物者",
    "For businesses": "面向企业",
    "Explore the vendor workspace": "进入卖家工作区",
    "Storefront section": "店铺展示区域",
    "All listings": "所有商品",
    "Regular listings": "普通商品",
    "New arrivals": "新品上架",
    "Special offers": "特别优惠",
    "Business type": "业务类型",
    "About your store": "关于您的店铺",
    "Business address": "营业地址",
    "Business phone number": "联系电话",
    "Business email": "业务邮箱",
    "Add a product": "添加商品",
    "Choose a category": "选择类别",
    "Storefront display section": "店铺展示分类",
    "Regular store listing": "普通店铺商品",
    "Product photos (3–6 required)": "商品照片（需要3至6张）",
    "Publication": "发布",
    "Publish now": "立即发布",
    "Save as draft": "保存为草稿",
    "Schedule publication (optional)": "安排发布时间（可选）",
    "Your inventory": "您的库存",
    "Loading your inventory…": "正在加载库存…",
    "No products yet": "暂无商品",
    "Stock quantity": "库存数量",
    "Update stock": "更新库存",
    "No stock adjustments recorded yet.": "尚无库存调整记录。",
    "Archive": "归档",
    "Uncategorised": "未分类"
  },
  hi: {
    "Preparing checkout…":"चेकआउट तैयार किया जा रहा है…","Add products before continuing to checkout.":"चेकआउट जारी रखने से पहले उत्पाद जोड़ें।","Browse products":"उत्पाद देखें","Confirm where your order should be delivered.":"पुष्टि करें कि आपका ऑर्डर कहाँ पहुँचाया जाना चाहिए।","Manage saved addresses":"सहेजे गए पते प्रबंधित करें","Use a saved address":"सहेजे गए पते का उपयोग करें","Enter a new address":"नया पता दर्ज करें","Delivery estimate":"डिलीवरी का अनुमान","Checking delivery options…":"डिलीवरी विकल्प जाँचे जा रहे हैं…","Delivery is not currently available for this destination.":"इस गंतव्य पर अभी डिलीवरी उपलब्ध नहीं है।","Payment method":"भुगतान का तरीका","Pay online":"ऑनलाइन भुगतान करें","Direct bank transfer":"सीधा बैंक ट्रांसफ़र","Cash on delivery (COD)":"डिलीवरी पर नकद भुगतान (COD)","Pay when your order is delivered.":"ऑर्डर मिलने पर भुगतान करें।","Final delivery charges are revalidated by the marketplace when your order is created.":"ऑर्डर बनाते समय मार्केटप्लेस अंतिम डिलीवरी शुल्क की फिर से पुष्टि करता है।","Track orders and view the sellers handling each part of your purchase.":"अपने ऑर्डर ट्रैक करें और देखें कि आपकी खरीद के प्रत्येक हिस्से को कौन-से विक्रेता संभाल रहे हैं।","Explore products":"उत्पाद देखें","View order details →":"ऑर्डर विवरण देखें →","Order status refreshes automatically while this page is open.":"यह पेज खुला रहने पर ऑर्डर की स्थिति अपने आप अपडेट होती है।","Payment confirmed":"भुगतान की पुष्टि हो गई","Cash on delivery selected":"डिलीवरी पर भुगतान चुना गया","Cancel order":"ऑर्डर रद्द करें","Fulfilment overview":"ऑर्डर पूर्ति का अवलोकन","Shipment tracking":"शिपमेंट ट्रैकिंग","Delivery fee":"डिलीवरी शुल्क","Current order total":"ऑर्डर का वर्तमान कुल","Contact your sellers":"अपने विक्रेताओं से संपर्क करें","How can we help?":"हम आपकी कैसे मदद कर सकते हैं?","Contact support":"सहायता से संपर्क करें","Your support requests":"आपके सहायता अनुरोध","No support requests yet":"अभी कोई सहायता अनुरोध नहीं है","Your reply":"आपका जवाब","Send reply":"जवाब भेजें",
    "Become a seller": "विक्रेता बनें",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "एक मार्केटप्लेस। अनेक संभावनाएँ।",
    "Good finds. Great stores. All in one place.": "बेहतरीन खोज। शानदार दुकानें। सब कुछ एक ही जगह।",
    "Explore marketplace": "मार्केटप्लेस देखें",
    "Start selling": "बेचना शुरू करें",
    "A simpler way to discover and shop from multiple sellers": "कई विक्रेताओं से उत्पाद खोजने और खरीदने का आसान तरीका",
    "FIND WHAT YOU NEED": "अपनी ज़रूरत की चीज़ें खोजें",
    "Shop by category": "श्रेणी के अनुसार खरीदें",
    "View marketplace": "मार्केटप्लेस देखें",
    "Browse products in this category": "इस श्रेणी के उत्पाद देखें",
    "Your marketplace, your way": "आपका मार्केटप्लेस, आपके तरीके से",
    "For shoppers": "खरीदारों के लिए",
    "For businesses": "व्यवसायों के लिए",
    "Explore the vendor workspace": "विक्रेता कार्यक्षेत्र देखें",
    "Storefront section": "स्टोरफ़्रंट अनुभाग",
    "All listings": "सभी लिस्टिंग",
    "Regular listings": "सामान्य लिस्टिंग",
    "New arrivals": "नए उत्पाद",
    "Special offers": "विशेष ऑफ़र",
    "Business type": "व्यवसाय का प्रकार",
    "About your store": "आपकी दुकान के बारे में",
    "Business address": "व्यवसाय का पता",
    "Business phone number": "व्यवसाय का फ़ोन नंबर",
    "Business email": "व्यवसाय का ईमेल",
    "Add a product": "उत्पाद जोड़ें",
    "Choose a category": "श्रेणी चुनें",
    "Storefront display section": "स्टोरफ़्रंट प्रदर्शन अनुभाग",
    "Regular store listing": "सामान्य स्टोर लिस्टिंग",
    "Product photos (3–6 required)": "उत्पाद की तस्वीरें (3–6 आवश्यक)",
    "Publication": "प्रकाशन",
    "Publish now": "अभी प्रकाशित करें",
    "Save as draft": "ड्राफ़्ट के रूप में सहेजें",
    "Schedule publication (optional)": "प्रकाशन शेड्यूल करें (वैकल्पिक)",
    "Your inventory": "आपकी इन्वेंटरी",
    "Loading your inventory…": "आपकी इन्वेंटरी लोड हो रही है…",
    "No products yet": "अभी कोई उत्पाद नहीं",
    "Stock quantity": "स्टॉक की मात्रा",
    "Update stock": "स्टॉक अपडेट करें",
    "No stock adjustments recorded yet.": "स्टॉक में कोई बदलाव दर्ज नहीं है।",
    "Archive": "आर्काइव करें",
    "Uncategorised": "अवर्गीकृत"
  },
  sw: {
    "Preparing checkout…":"Inaandaa malipo…","Add products before continuing to checkout.":"Ongeza bidhaa kabla ya kuendelea kulipa.","Browse products":"Vinjari bidhaa","Confirm where your order should be delivered.":"Thibitisha mahali agizo lako linapaswa kupelekwa.","Manage saved addresses":"Dhibiti anwani zilizohifadhiwa","Use a saved address":"Tumia anwani iliyohifadhiwa","Enter a new address":"Weka anwani mpya","Delivery estimate":"Makadirio ya uwasilishaji","Checking delivery options…":"Inakagua chaguo za uwasilishaji…","Delivery is not currently available for this destination.":"Uwasilishaji haupatikani kwa sasa katika eneo hili.","Payment method":"Njia ya malipo","Pay online":"Lipa mtandaoni","Direct bank transfer":"Uhamisho wa benki wa moja kwa moja","Cash on delivery (COD)":"Lipa unapoletewa (COD)","Pay when your order is delivered.":"Lipa agizo lako litakapowasilishwa.","Final delivery charges are revalidated by the marketplace when your order is created.":"Soko litathibitisha tena gharama za mwisho za uwasilishaji agizo lako linapoundwa.","Track orders and view the sellers handling each part of your purchase.":"Fuatilia maagizo yako na uone wauzaji wanaoshughulikia kila sehemu ya ununuzi wako.","Explore products":"Gundua bidhaa","View order details →":"Tazama maelezo ya agizo →","Order status refreshes automatically while this page is open.":"Hali ya agizo husasishwa kiotomatiki ukurasa huu unapokuwa wazi.","Payment confirmed":"Malipo yamethibitishwa","Cash on delivery selected":"Malipo wakati wa kuwasilishwa yamechaguliwa","Cancel order":"Ghairi agizo","Fulfilment overview":"Muhtasari wa utimilifu wa agizo","Shipment tracking":"Ufuatiliaji wa usafirishaji","Delivery fee":"Ada ya uwasilishaji","Current order total":"Jumla ya sasa ya agizo","Contact your sellers":"Wasiliana na wauzaji wako","How can we help?":"Tunawezaje kukusaidia?","Contact support":"Wasiliana na usaidizi","Your support requests":"Maombi yako ya usaidizi","No support requests yet":"Bado hakuna maombi ya usaidizi","Your reply":"Jibu lako","Send reply":"Tuma jibu",
    "Become a seller": "Kuwa muuzaji",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "SOKO MOJA. UWEZEKANO MWINGI.",
    "Good finds. Great stores. All in one place.": "Bidhaa nzuri. Maduka bora. Vyote sehemu moja.",
    "Explore marketplace": "Gundua soko",
    "Start selling": "Anza kuuza",
    "A simpler way to discover and shop from multiple sellers": "Njia rahisi ya kugundua na kununua kutoka kwa wauzaji wengi",
    "FIND WHAT YOU NEED": "PATA UNACHOHITAJI",
    "Shop by category": "Nunua kwa kategoria",
    "View marketplace": "Tazama soko",
    "Browse products in this category": "Vinjari bidhaa katika kategoria hii",
    "Your marketplace, your way": "Soko lako, kwa njia yako",
    "For shoppers": "Kwa wanunuzi",
    "For businesses": "Kwa biashara",
    "Explore the vendor workspace": "Fungua eneo la muuzaji",
    "Storefront section": "Sehemu ya duka",
    "All listings": "Orodha zote",
    "Regular listings": "Bidhaa za kawaida",
    "New arrivals": "Bidhaa mpya",
    "Special offers": "Ofa maalum",
    "Business type": "Aina ya biashara",
    "About your store": "Kuhusu duka lako",
    "Business address": "Anwani ya biashara",
    "Business phone number": "Nambari ya simu ya biashara",
    "Business email": "Barua pepe ya biashara",
    "Add a product": "Ongeza bidhaa",
    "Choose a category": "Chagua kategoria",
    "Storefront display section": "Sehemu ya kuonyesha duka",
    "Regular store listing": "Orodha ya kawaida ya duka",
    "Product photos (3–6 required)": "Picha za bidhaa (3–6 zinahitajika)",
    "Publication": "Uchapishaji",
    "Publish now": "Chapisha sasa",
    "Save as draft": "Hifadhi kama rasimu",
    "Schedule publication (optional)": "Panga uchapishaji (hiari)",
    "Your inventory": "Hesabu yako ya bidhaa",
    "Loading your inventory…": "Inapakia hesabu yako…",
    "No products yet": "Bado hakuna bidhaa",
    "Stock quantity": "Kiasi cha bidhaa",
    "Update stock": "Sasisha hesabu",
    "No stock adjustments recorded yet.": "Hakuna marekebisho ya hesabu yaliyorekodiwa.",
    "Archive": "Hifadhi kwenye kumbukumbu",
    "Uncategorised": "Bila kategoria"
  },
  ha: {
    "Preparing checkout…":"Ana shirya kammala sayayya…","Add products before continuing to checkout.":"Ƙara kaya kafin ci gaba da kammala sayayya.","Browse products":"Duba kaya","Confirm where your order should be delivered.":"Tabbatar da inda za a kai odarka.","Manage saved addresses":"Sarrafa adireshin da aka adana","Use a saved address":"Yi amfani da adireshin da aka adana","Enter a new address":"Shigar da sabon adireshi","Delivery estimate":"Hasashen isarwa","Checking delivery options…":"Ana duba hanyoyin isarwa…","Delivery is not currently available for this destination.":"Ba a samun isarwa zuwa wannan wuri a yanzu.","Payment method":"Hanyar biyan kuɗi","Pay online":"Biya ta intanet","Direct bank transfer":"Canja wurin kuɗi kai tsaye ta banki","Cash on delivery (COD)":"Biya lokacin isarwa (COD)","Pay when your order is delivered.":"Biya idan an kawo maka odarka.","Final delivery charges are revalidated by the marketplace when your order is created.":"Kasuwar za ta sake tabbatar da kuɗin isarwa na ƙarshe lokacin ƙirƙirar odarka.","Track orders and view the sellers handling each part of your purchase.":"Bibiyi odarka kuma duba masu sayarwa da ke kula da kowane ɓangare na sayayyarka.","Explore products":"Duba kaya","View order details →":"Duba bayanan oda →","Order status refreshes automatically while this page is open.":"Matsayin oda yana sabuntawa kai tsaye yayin da wannan shafin yake buɗe.","Payment confirmed":"An tabbatar da biyan kuɗi","Cash on delivery selected":"An zaɓi biya lokacin isarwa","Cancel order":"Soke oda","Fulfilment overview":"Taƙaitaccen sarrafa oda","Shipment tracking":"Bibiyar kaya","Delivery fee":"Kuɗin isarwa","Current order total":"Jimillar kuɗin oda na yanzu","Contact your sellers":"Tuntuɓi masu sayarwarka","How can we help?":"Ta yaya za mu taimaka maka?","Contact support":"Tuntuɓi taimako","Your support requests":"Buƙatun taimakonka","No support requests yet":"Babu buƙatar taimako tukuna","Your reply":"Amsarka","Send reply":"Aika amsa",
    "Become a seller": "Zama mai sayarwa",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "KASUWA ƊAYA. DAMAMAR DAMA.",
    "Good finds. Great stores. All in one place.": "Kaya masu kyau. Shaguna masu kyau. Komai a wuri ɗaya.",
    "Explore marketplace": "Gano kasuwa",
    "Start selling": "Fara sayarwa",
    "A simpler way to discover and shop from multiple sellers": "Hanya mafi sauƙi ta gano kaya da saya daga masu sayarwa da yawa",
    "FIND WHAT YOU NEED": "NEMI ABIN DA KAKE BUKATA",
    "Shop by category": "Sayi bisa rukuni",
    "View marketplace": "Duba kasuwa",
    "Browse products in this category": "Duba kaya a wannan rukuni",
    "Your marketplace, your way": "Kasuwarka, yadda kake so",
    "For shoppers": "Ga masu saye",
    "For businesses": "Ga kamfanoni",
    "Explore the vendor workspace": "Bude wurin mai sayarwa",
    "Storefront section": "Sashen shagon yanar gizo",
    "All listings": "Dukkan jerin kaya",
    "Regular listings": "Jerin kaya na yau da kullum",
    "New arrivals": "Sabbin kaya",
    "Special offers": "Tallace-tallace na musamman",
    "Business type": "Nau'in kasuwanci",
    "About your store": "Game da shaguna",
    "Business address": "Adireshin kasuwanci",
    "Business phone number": "Lambar wayar kasuwanci",
    "Business email": "Imel na kasuwanci",
    "Add a product": "Ƙara kaya",
    "Choose a category": "Zaɓi rukuni",
    "Storefront display section": "Sashen nuna shago",
    "Regular store listing": "Jerin kayan shago na yau da kullum",
    "Product photos (3–6 required)": "Hotunan kaya (ana buƙatar 3 zuwa 6)",
    "Publication": "Wallafawa",
    "Publish now": "Wallafa yanzu",
    "Save as draft": "Ajiye a matsayin daftari",
    "Schedule publication (optional)": "Tsara lokacin wallafawa (zaɓi ne)",
    "Your inventory": "Hajarka",
    "Loading your inventory…": "Ana loda hajarka…",
    "No products yet": "Babu kaya tukuna",
    "Stock quantity": "Adadin haja",
    "Update stock": "Sabunta haja",
    "No stock adjustments recorded yet.": "Ba a rubuta gyaran haja ba tukuna.",
    "Archive": "Ajiye a taska",
    "Uncategorised": "Ba a ware ba"
  },
  yo: {
    "Preparing checkout…":"A ń pèsè ìparí ríra…","Add products before continuing to checkout.":"Fi àwọn ọjà kún un kí o tó tẹ̀síwájú sí ìparí ríra.","Browse products":"Wo àwọn ọjà","Confirm where your order should be delivered.":"Jẹ́rìí ibi tí a ó ti fi àṣẹ rẹ dé.","Manage saved addresses":"Ṣàkóso àwọn àdírẹ́sì tí a fi pamọ́","Use a saved address":"Lo àdírẹ́sì tí a ti fi pamọ́","Enter a new address":"Tẹ àdírẹ́sì tuntun sílẹ̀","Delivery estimate":"Àfojúsùn ìfiránṣẹ́","Checking delivery options…":"Ń ṣàyẹ̀wò àwọn àṣàyàn ìfiránṣẹ́…","Delivery is not currently available for this destination.":"Ìfiránṣẹ́ kò sí fún ibi yìí lọ́wọ́lọ́wọ́.","Payment method":"Ọ̀nà ìsanwó","Pay online":"Sanwó lórí ayélujára","Direct bank transfer":"Gbigbe owó banki taara","Cash on delivery (COD)":"Sanwó nígbà tí a bá dé (COD)","Pay when your order is delivered.":"Sanwó nígbà tí a bá fi àṣẹ rẹ dé.","Final delivery charges are revalidated by the marketplace when your order is created.":"Ọjà wa yóò tún jẹ́rìí iye owó ìfiránṣẹ́ ìkẹyìn nígbà tí a bá dá àṣẹ rẹ sílẹ̀.","Track orders and view the sellers handling each part of your purchase.":"Tọ́pa àwọn àṣẹ rẹ kí o sì wo àwọn olùtajà tó ń bójú tó apá kọ̀ọ̀kan ti rírà rẹ.","Explore products":"Ṣàwárí àwọn ọjà","View order details →":"Wo àlàyé àṣẹ →","Order status refreshes automatically while this page is open.":"Ipò àṣẹ máa ń tún ara rẹ̀ ṣe bí ojúewé yìí ṣe ṣí sílẹ̀.","Payment confirmed":"A ti jẹ́rìí ìsanwó","Cash on delivery selected":"A ti yan ìsanwó nígbà ìfiránṣẹ́","Cancel order":"Fagilé àṣẹ","Fulfilment overview":"Àkótán ìmúṣẹ àṣẹ","Shipment tracking":"Tọ́pa ìfiránṣẹ́","Delivery fee":"Owó ìfiránṣẹ́","Current order total":"Àpapọ̀ àṣẹ lọ́wọ́lọ́wọ́","Contact your sellers":"Kàn sí àwọn olùtajà rẹ","How can we help?":"Báwo la ṣe lè ràn ọ́ lọ́wọ́?","Contact support":"Kàn sí ẹgbẹ́ ìrànlọ́wọ́","Your support requests":"Àwọn ìbéèrè ìrànlọ́wọ́ rẹ","No support requests yet":"Kò sí ìbéèrè ìrànlọ́wọ́ síbẹ̀","Your reply":"Ìdáhùn rẹ","Send reply":"Fi ìdáhùn ránṣẹ́",
    "Become a seller": "Di olùtajà",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "Ọ̀JÀ KAN. Ọ̀PỌ̀ ÀṢÀYÀN.",
    "Good finds. Great stores. All in one place.": "Àwọn ọjà tó dára. Àwọn ilé ìtajà tó dára. Gbogbo wọn ní ibi kan.",
    "Explore marketplace": "Ṣàwárí ọjà",
    "Start selling": "Bẹ̀rẹ̀ sí í tà",
    "A simpler way to discover and shop from multiple sellers": "Ọ̀nà tó rọrùn láti ṣàwárí àti ra ọjà lọ́wọ́ ọ̀pọ̀ olùtajà",
    "FIND WHAT YOU NEED": "RÍ OHUN TÍ O NÍLÒ",
    "Shop by category": "Ra nípa ẹ̀ka",
    "View marketplace": "Wo ọjà",
    "Browse products in this category": "Wo àwọn ọjà nínú ẹ̀ka yìí",
    "Your marketplace, your way": "Ọjà rẹ, ní ọ̀nà rẹ",
    "For shoppers": "Fún àwọn olùrà",
    "For businesses": "Fún àwọn ilé iṣẹ́",
    "Explore the vendor workspace": "Ṣí ibi iṣẹ́ olùtajà",
    "Storefront section": "Apá ìfihàn ilé ìtajà",
    "All listings": "Gbogbo àwọn ọjà",
    "Regular listings": "Àwọn ọjà déédéé",
    "New arrivals": "Àwọn ọjà tuntun",
    "Special offers": "Àwọn ìfilọ́lẹ̀ pàtàkì",
    "Business type": "Irú iṣẹ́",
    "About your store": "Nípa ilé ìtajà rẹ",
    "Business address": "Àdírẹ́sì iṣẹ́",
    "Business phone number": "Nọ́mbà fóònù iṣẹ́",
    "Business email": "Ímeèlì iṣẹ́",
    "Add a product": "Fi ọjà kún un",
    "Choose a category": "Yan ẹ̀ka",
    "Storefront display section": "Apá ìfihàn ilé ìtajà",
    "Regular store listing": "Ọjà déédéé ilé ìtajà",
    "Product photos (3–6 required)": "Àwọn fọ́tò ọjà (3 sí 6 ni a nílò)",
    "Publication": "Títẹ̀jáde",
    "Publish now": "Tẹ̀jáde báyìí",
    "Save as draft": "Fi pamọ́ gẹ́gẹ́ bí àkọsílẹ̀",
    "Schedule publication (optional)": "Ṣètò àkókò títẹ̀jáde (àṣàyàn)",
    "Your inventory": "Ọjà inú ilé ìtajà rẹ",
    "Loading your inventory…": "Ń ṣí ọjà inú ilé ìtajà rẹ…",
    "No products yet": "Kò sí ọjà síbẹ̀",
    "Stock quantity": "Iye ọjà tó wà",
    "Update stock": "Tún iye ọjà ṣe",
    "No stock adjustments recorded yet.": "A kò tíì gba àkọsílẹ̀ àtúnṣe ọjà kankan.",
    "Archive": "Fi pamọ́ sí àpamọ́",
    "Uncategorised": "Kò sí ẹ̀ka"
  },
  ig: {
    "Preparing checkout…":"A na-akwadebe ịkwụ ụgwọ…","Add products before continuing to checkout.":"Tinye ngwaahịa tupu ịga n'ihu n'ịkwụ ụgwọ.","Browse products":"Lelee ngwaahịa","Confirm where your order should be delivered.":"Kwenye ebe a ga-ebuga iwu gị.","Manage saved addresses":"Jikwaa adreesị echekwara","Use a saved address":"Jiri adreesị echekwara","Enter a new address":"Tinye adreesị ọhụrụ","Delivery estimate":"Atụmatụ nnyefe","Checking delivery options…":"Na-enyocha nhọrọ nnyefe…","Delivery is not currently available for this destination.":"Nnyefe adịghị ugbu a n'ebe a.","Payment method":"Ụzọ ịkwụ ụgwọ","Pay online":"Kwụọ ụgwọ n'ịntanetị","Direct bank transfer":"Nyefe ego ụlọ akụ ozugbo","Cash on delivery (COD)":"Kwụọ ụgwọ mgbe e wetara ya (COD)","Pay when your order is delivered.":"Kwụọ ụgwọ mgbe e nyefere iwu gị.","Final delivery charges are revalidated by the marketplace when your order is created.":"Ahịa ga-enyocha ụgwọ nnyefe ikpeazụ ọzọ mgbe e mepụtara iwu gị.","Track orders and view the sellers handling each part of your purchase.":"Soro iwu gị ma hụ ndị na-ere ahịa na-elekọta akụkụ ọ bụla nke ịzụrụ gị.","Explore products":"Chọpụta ngwaahịa","View order details →":"Lee nkọwa iwu →","Order status refreshes automatically while this page is open.":"Ọnọdụ iwu na-emelite onwe ya mgbe ibe a mepere.","Payment confirmed":"Ekwenyela ịkwụ ụgwọ","Cash on delivery selected":"Ahọpụtara ịkwụ ụgwọ mgbe nnyefe","Cancel order":"Kagbuo iwu","Fulfilment overview":"Nchịkọta mmezu iwu","Shipment tracking":"Nsochi mbupu","Delivery fee":"Ụgwọ nnyefe","Current order total":"Ngụkọta iwu ugbu a","Contact your sellers":"Kpọtụrụ ndị na-ere ahịa gị","How can we help?":"Kedu ka anyị ga-esi nyere gị aka?","Contact support":"Kpọtụrụ nkwado","Your support requests":"Arịrịọ nkwado gị","No support requests yet":"Enweghị arịrịọ nkwado ugbu a","Your reply":"Azịza gị","Send reply":"Zipu azịza",
    "Become a seller": "Bụrụ onye na-ere ahịa",
    "ONE MARKETPLACE. MANY POSSIBILITIES.": "Ahịa Otu. Ọtụtụ Ohere.",
    "Good finds. Great stores. All in one place.": "Ngwaahịa mara mma. Ụlọ ahịa dị mma. Ha niile n'otu ebe.",
    "Explore marketplace": "Chọpụta ahịa",
    "Start selling": "Malite ire ere",
    "A simpler way to discover and shop from multiple sellers": "Ụzọ dị mfe iji chọpụta ma zụta n'aka ọtụtụ ndị na-ere ahịa",
    "FIND WHAT YOU NEED": "CHỌTA IHE Ị CHỌRỌ",
    "Shop by category": "Zụta site n'ụdị",
    "View marketplace": "Lee ahịa",
    "Browse products in this category": "Lelee ngwaahịa dị n'ụdị a",
    "Your marketplace, your way": "Ahịa gị, n'ụzọ gị",
    "For shoppers": "Maka ndị na-azụ ahịa",
    "For businesses": "Maka azụmahịa",
    "Explore the vendor workspace": "Mepee ebe ọrụ onye na-ere ahịa",
    "Storefront section": "Akụkụ ngosi ụlọ ahịa",
    "All listings": "Ndepụta niile",
    "Regular listings": "Ndepụta nkịtị",
    "New arrivals": "Ngwaahịa ọhụrụ",
    "Special offers": "Nnye pụrụ iche",
    "Business type": "Ụdị azụmahịa",
    "About your store": "Banyere ụlọ ahịa gị",
    "Business address": "Adreesị azụmahịa",
    "Business phone number": "Nọmba ekwentị azụmahịa",
    "Business email": "Email azụmahịa",
    "Add a product": "Tinye ngwaahịa",
    "Choose a category": "Họrọ ụdị",
    "Storefront display section": "Akụkụ ngosi ụlọ ahịa",
    "Regular store listing": "Ndepụta nkịtị ụlọ ahịa",
    "Product photos (3–6 required)": "Foto ngwaahịa (3–6 dị mkpa)",
    "Publication": "Mbipụta",
    "Publish now": "Bipụta ugbu a",
    "Save as draft": "Chekwaa dịka ihe edemede",
    "Schedule publication (optional)": "Hazie oge mbipụta (nhọrọ)",
    "Your inventory": "Ngwaahịa gị",
    "Loading your inventory…": "Na-ebunye ngwaahịa gị…",
    "No products yet": "Enweghị ngwaahịa ugbu a",
    "Stock quantity": "Ọnụọgụ ngwaahịa dị",
    "Update stock": "Melite ngwaahịa dị",
    "No stock adjustments recorded yet.": "Edebeghị mgbanwe ngwaahịa ọ bụla.",
    "Archive": "Debe n'archive",
    "Uncategorised": "Enweghị ụdị"
  }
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
    const dictionary = { ...(phrases[language] || {}), ...(extendedPhrases[language] || {}) };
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
      if (element.classList.contains('field-optional')) element.setAttribute('data-optional-label', `${dictionary.Optional || 'Optional'} · `);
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
