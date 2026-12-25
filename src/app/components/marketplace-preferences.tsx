'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type MarketLanguage = 'en' | 'fr' | 'es' | 'pt' | 'de' | 'ar' | 'zh' | 'hi' | 'sw' | 'ha' | 'yo' | 'ig';
export type MarketCurrency = string;

const languages: { code: MarketLanguage; label: string; locale: string }[] = [
  { code: 'en', label: 'English', locale: 'en-NG' },
  { code: 'fr', label: 'Français', locale: 'fr-FR' },
  { code: 'es', label: 'Español', locale: 'es-ES' },
  { code: 'pt', label: 'Português', locale: 'pt-PT' },
  { code: 'de', label: 'Deutsch', locale: 'de-DE' },
  { code: 'ar', label: 'العربية', locale: 'ar' },
  { code: 'zh', label: '中文', locale: 'zh-CN' },
  { code: 'hi', label: 'हिन्दी', locale: 'hi-IN' },
  { code: 'sw', label: 'Kiswahili', locale: 'sw-KE' },
  { code: 'ha', label: 'Hausa', locale: 'ha-NG' },
  { code: 'yo', label: 'Yorùbá', locale: 'yo-NG' },
  { code: 'ig', label: 'Igbo', locale: 'ig-NG' },
];
const messages: Partial<Record<MarketLanguage, Record<string, string>>> = {
  en: { product: 'product', products: 'products', loadingProducts: 'Loading products…', noProducts: 'No products found', tryAnotherSearch: 'Try another search or category. New stores and products are being added.', previous: 'Previous', next: 'Next', page: 'Page', productImage: 'Product image', searchProductsLabel: 'Search products and stores', shop: 'Shop', stores: 'Stores', cart: 'Cart', wishlist: 'Wishlist', account: 'Account', signIn: 'Sign in', createAccount: 'Create account', preferences: 'Shopping preferences', language: 'Language', currency: 'Currency', ratesUnavailable: 'Live exchange rates are unavailable. Prices are shown in NGN.', searchProducts: 'Search products, brands or stores', search: 'Search', category: 'Category', allCategories: 'All categories', sortBy: 'Sort by', newest: 'Newest', priceLowHigh: 'Price: low to high', priceHighLow: 'Price: high to low', inStock: 'In stock', outOfStock: 'Out of stock', yourCart: 'Your cart', emptyCart: 'Your cart is empty', continueShopping: 'Continue shopping', orderSummary: 'Order summary', subtotal: 'Subtotal', delivery: 'Delivery', estimatedTotal: 'Estimated total', deliveryInfo: 'Delivery information', submitOrder: 'Submit order request' },
  ha: { product: 'kaya', products: 'kaya', loadingProducts: 'Ana loda kaya…', noProducts: 'Ba a sami kaya ba', tryAnotherSearch: 'Gwada wani bincike ko rukuni. Ana ƙara sababbin shaguna da kaya.', previous: 'Na baya', next: 'Na gaba', page: 'Shafi', productImage: 'Hoton kaya', searchProductsLabel: 'Nemo kaya da shaguna', shop: 'Kasuwa', stores: 'Shaguna', cart: 'Kwali', wishlist: 'Abubuwan so', account: 'Asusu', signIn: 'Shiga', createAccount: 'Ƙirƙiri asusu', preferences: 'Zaɓin sayayya', language: 'Harshe', currency: 'Kuɗi', ratesUnavailable: 'Ba a samu farashin musayar kai tsaye ba. Ana nuna farashi a NGN.', searchProducts: 'Nemo kaya, alamu ko shaguna', search: 'Nema', category: 'Rukuni', allCategories: 'Dukkan rukuni', sortBy: 'Tsara ta', newest: 'Sababbi', priceLowHigh: 'Farashi: daga ƙasa zuwa sama', priceHighLow: 'Farashi: daga sama zuwa ƙasa', inStock: 'Akwai kaya', outOfStock: 'Kaya sun ƙare', yourCart: 'Kwalinka', emptyCart: 'Kwalinka babu komai', continueShopping: 'Ci gaba da sayayya', orderSummary: 'Taƙaitaccen oda', subtotal: 'Jimilla', delivery: 'Isarwa', estimatedTotal: 'Jimillar da aka ƙiyasta', deliveryInfo: 'Bayanin isarwa', submitOrder: 'Aika buƙatar oda' },
  yo: { product: 'ọjà', products: 'ọjà', loadingProducts: 'Ń ṣí àwọn ọjà…', noProducts: 'A kò rí ọjà kankan', tryAnotherSearch: 'Gbìyànjú ìwádìí tàbí ẹ̀ka mìíràn. A ń fi àwọn ọjà àti ilé ìtajà tuntun kún un.', previous: 'Ti tẹlẹ', next: 'Itele', page: 'Ojúewé', productImage: 'Àwòrán ọjà', searchProductsLabel: 'Wá ọjà àti ilé ìtajà', shop: 'Ọjà', stores: 'Àwọn ilé ìtajà', cart: 'Kẹ̀kẹ́', wishlist: 'Àwọn ohun tí mo fẹ́', account: 'Àkọọ́lẹ̀', signIn: 'Wọlé', createAccount: 'Ṣẹ̀dá àkọọ́lẹ̀', preferences: 'Àwọn àṣàyàn ríra', language: 'Èdè', currency: 'Owó', ratesUnavailable: 'A kò rí oṣùwọ̀n pàṣípààrọ̀ tuntun. A ń fi iye owó NGN hàn.', searchProducts: 'Wá ọjà, àmì ọjà tàbí ilé ìtajà', search: 'Wá', category: 'Ẹ̀ka', allCategories: 'Gbogbo ẹ̀ka', sortBy: 'To lẹ́sẹẹsẹ', newest: 'Tuntun jù', priceLowHigh: 'Iye: kékeré sí ńlá', priceHighLow: 'Iye: ńlá sí kékeré', inStock: 'Ó wà ní ọjà', outOfStock: 'Ó tán', yourCart: 'Kẹ̀kẹ́ rẹ', emptyCart: 'Kẹ̀kẹ́ rẹ ṣófo', continueShopping: 'Tẹ̀síwájú ríra', orderSummary: 'Àkótán àṣẹ', subtotal: 'Àpapọ̀ kékeré', delivery: 'Ìfiránṣẹ́', estimatedTotal: 'Àpapọ̀ àfojúsùn', deliveryInfo: 'Àlàyé ìfiránṣẹ́', submitOrder: 'Fi ìbéèrè àṣẹ ránṣẹ́' },
  ig: { product: 'ngwaahịa', products: 'ngwaahịa', loadingProducts: 'Na-ebunye ngwaahịa…', noProducts: 'Ahụghị ngwaahịa ọ bụla', tryAnotherSearch: 'Gbalịa ọchụchọ ma ọ bụ ụdị ọzọ. A na-agbakwunye ụlọ ahịa na ngwaahịa ọhụrụ.', previous: 'Nke gara aga', next: 'Nke na-esote', page: 'Ibe', productImage: 'Foto ngwaahịa', searchProductsLabel: 'Chọọ ngwaahịa na ụlọ ahịa', shop: 'Ahịa', stores: 'Ụlọ ahịa', cart: 'Ụgbọ ibu', wishlist: 'Ihe masịrị m', account: 'Akaụntụ', signIn: 'Banye', createAccount: 'Mepụta akaụntụ', preferences: 'Nhọrọ ịzụ ahịa', language: 'Asụsụ', currency: 'Ego', ratesUnavailable: 'Ọnụego mgbanwe adịghị ugbu a. A na-egosi ọnụahịa na NGN.', searchProducts: 'Chọọ ngwaahịa, akara ma ọ bụ ụlọ ahịa', search: 'Chọọ', category: 'Ụdị', allCategories: 'Ụdị niile', sortBy: 'Hazie site na', newest: 'Ndị kacha ọhụrụ', priceLowHigh: 'Ọnụahịa: obere ruo nnukwu', priceHighLow: 'Ọnụahịa: nnukwu ruo obere', inStock: 'Ọ dị n’ụlọ ahịa', outOfStock: 'Ọ gwụla', yourCart: 'Ụgbọ ibu gị', emptyCart: 'Ụgbọ ibu gị tọgbọ chakoo', continueShopping: 'Gaa n’ihu ịzụ ahịa', orderSummary: 'Nchịkọta iwu', subtotal: 'Ngụkọta obere', delivery: 'Nnyefe', estimatedTotal: 'Ngụkọta atụmatụ', deliveryInfo: 'Ozi nnyefe', submitOrder: 'Nyefee arịrịọ iwu' },
  fr: { product: 'produit', products: 'produits', loadingProducts: 'Chargement des produits…', noProducts: 'Aucun produit trouvé', tryAnotherSearch: 'Essayez une autre recherche ou catégorie. De nouveaux magasins et produits sont ajoutés.', previous: 'Précédent', next: 'Suivant', page: 'Page', productImage: 'Image du produit', searchProductsLabel: 'Rechercher des produits et magasins', shop: 'Boutique', stores: 'Magasins', cart: 'Panier', wishlist: 'Favoris', account: 'Compte', signIn: 'Se connecter', createAccount: 'Créer un compte', preferences: 'Préférences d’achat', language: 'Langue', currency: 'Devise', ratesUnavailable: 'Les taux de change en direct sont indisponibles. Les prix sont affichés en NGN.', searchProducts: 'Rechercher des produits, marques ou magasins', search: 'Rechercher', category: 'Catégorie', allCategories: 'Toutes les catégories', sortBy: 'Trier par', newest: 'Plus récents', priceLowHigh: 'Prix : croissant', priceHighLow: 'Prix : décroissant', inStock: 'En stock', outOfStock: 'Épuisé', yourCart: 'Votre panier', emptyCart: 'Votre panier est vide', continueShopping: 'Continuer les achats', orderSummary: 'Récapitulatif', subtotal: 'Sous-total', delivery: 'Livraison', estimatedTotal: 'Total estimé', deliveryInfo: 'Informations de livraison', submitOrder: 'Envoyer la demande' },
};

type PreferencesContextValue = {
  language: MarketLanguage;
  currency: MarketCurrency;
  displayCurrency: MarketCurrency;
  toBaseAmount: (value: number | string) => number;
  ratesReady: boolean;
  rateError: boolean;
  setLanguage: (value: MarketLanguage) => void;
  setCurrency: (value: MarketCurrency) => void;
  t: (key: string) => string;
  formatMoney: (value: number | string) => string;
};
const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function MarketplacePreferencesProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<MarketLanguage>('en');
  const [currency, setCurrencyState] = useState<MarketCurrency>('NGN');
  const [rates, setRates] = useState<Partial<Record<MarketCurrency, number>>>({ NGN: 1 });
  const [ratesReady, setRatesReady] = useState(false);
  const [rateError, setRateError] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [accountPreferencesLoaded, setAccountPreferencesLoaded] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nexa-market-preferences') || '{}');
      if (languages.some(item => item.code === saved.language)) setLanguageState(saved.language);
      if (typeof saved.currency === 'string' && /^[A-Z]{3}$/.test(saved.currency)) setCurrencyState(saved.currency);
    } catch { /* Keep safe defaults when local storage is unavailable. */ }
    const browserLocale = navigator.languages?.[0] || navigator.language || 'en-NG';
    const localeParts = browserLocale.split('-');
    const region = localeParts.slice(1).find(part => /^[A-Za-z]{2}$/.test(part))?.toUpperCase();
    const languageCode = localeParts[0]?.toLowerCase();
    if (languages.some(item => item.code === languageCode)) setLanguageState(languageCode as MarketLanguage);
    let hasSavedCurrency = false;
    try {
      const saved = JSON.parse(localStorage.getItem('nexa-market-preferences') || '{}');
      hasSavedCurrency = typeof saved.currency === 'string' && /^[A-Z]{3}$/.test(saved.currency);
    } catch { /* Use device defaults. */ }
    if (!hasSavedCurrency) {
      const detectCurrency = async () => {
        try {
          const response = await fetch('https://ipapi.co/json/', { cache: 'no-store' });
          const location = response.ok ? await response.json() : null;
          const detected = location?.currency;
          if (typeof detected === 'string' && /^[A-Z]{3}$/.test(detected)) {
            setCurrencyState(detected);
            return;
          }
        } catch { /* Fall back to the phone's configured region. */ }
        if (region) {
          try {
            const response = await fetch('https://restcountries.com/v3.1/alpha/' + encodeURIComponent(region) + '?fields=currencies', { cache: 'force-cache' });
            const country = response.ok ? await response.json() : null;
            const detected = Object.keys(country?.currencies || {})[0];
            if (detected && /^[A-Z]{3}$/.test(detected)) setCurrencyState(detected);
          } catch { /* Keep NGN if both automatic lookups are unavailable. */ }
        }
      };
      void detectCurrency();
    }
    setHydrated(true);
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(profile => {
        if (!active) return;
        if (profile && languages.some(item => item.code === profile.preferredLanguage)) {
          setLanguageState(profile.preferredLanguage);
          setSignedIn(true);
        }
        setAccountPreferencesLoaded(true);
      })
      .catch(() => { if (active) setAccountPreferencesLoaded(true); });
    fetch('https://open.er-api.com/v6/latest/NGN', { cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error('Exchange rates unavailable'); return response.json(); })
      .then(data => {
        if (!active || data?.result !== 'success' || data?.base_code !== 'NGN') throw new Error('Invalid exchange-rate response');
        const next: Partial<Record<MarketCurrency, number>> = { NGN: 1 };
        for (const [code, rate] of Object.entries(data.rates || {})) {
          if (/^[A-Z]{3}$/.test(code) && Number.isFinite(rate) && Number(rate) > 0) next[code] = Number(rate);
        }
        setRates(next);
        setRatesReady(true);
      })
      .catch(() => { if (active) { setRateError(true); setRatesReady(true); } });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem('nexa-market-preferences', JSON.stringify({ language, currency })); } catch { /* Preferences remain usable for this session. */ }
    const locale = languages.find(item => item.code === language)?.locale || 'en-NG';
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.marketLanguage = language;
    void locale;
  }, [language, currency, hydrated]);

  useEffect(() => {
    if (!hydrated || !accountPreferencesLoaded || !signedIn) return;
    const controller = new AbortController();
    fetch('/api/auth/preferences', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, currency }),
      cache: 'no-store',
      signal: controller.signal,
    }).catch(() => { /* Local preferences remain available if the account service is temporarily offline. */ });
    return () => controller.abort();
  }, [language, currency, hydrated, accountPreferencesLoaded, signedIn]);

  const value = useMemo<PreferencesContextValue>(() => ({
    language,
    currency,
    displayCurrency: currency !== 'NGN' && (!ratesReady || !rates[currency]) ? 'NGN' : currency,
    toBaseAmount: (amount: number | string) => {
      const numeric = Number(amount);
      if (!Number.isFinite(numeric)) return Number.NaN;
      const effectiveCurrency = currency !== 'NGN' && (!ratesReady || !rates[currency]) ? 'NGN' : currency;
      return numeric / (rates[effectiveCurrency] || 1);
    },
    ratesReady, rateError,
    setLanguage: setLanguageState,
    setCurrency: setCurrencyState,
    t: (key: string) => messages[language]?.[key] || messages.en?.[key] || key,
    formatMoney: (amount: number | string) => {
      const numeric = Number(amount);
      if (!Number.isFinite(numeric)) return '—';
      const selectedRate = rates[currency];
      if (currency !== 'NGN' && (!ratesReady || !selectedRate)) {
        return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(numeric);
      }
      const locale = languages.find(item => item.code === language)?.locale || 'en-NG';
      return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(numeric * (selectedRate || 1));
    },
  }), [language, currency, rates, ratesReady, rateError]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useMarketplacePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('useMarketplacePreferences must be used inside MarketplacePreferencesProvider');
  return value;
}

export function MarketplacePreferencesBar() { return null; }
