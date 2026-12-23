/**
 * Shenzhen Jimei Technology Co., Ltd. — Consent Mode v2 + Equal-Weight Taxonomy Bootstrap
 * Must load synchronously BEFORE gtag.js / GTM so Consent Mode v2 defaults and
 * dataLayer taxonomy parameters are attached to the very first hit on every page.
 */
(function (window, document) {
  "use strict";

  var staffPreferenceKey = "jm_staff_analytics";
  var staffHash = window.location.hash;
  var staffMode = staffHash === "#jm-analytics-off";
  try {
    if (staffMode) {
      window.localStorage.setItem(staffPreferenceKey, "off");
    } else if (staffHash === "#jm-analytics-on") {
      window.localStorage.removeItem(staffPreferenceKey);
    } else {
      staffMode = window.localStorage.getItem(staffPreferenceKey) === "off";
    }
  } catch (e) {
    // The current page can still honor the link if browser storage is unavailable.
  }
  if (staffMode) window["ga-disable-G-MF30RCX51H"] = true;
  if (staffHash === "#jm-analytics-off" || staffHash === "#jm-analytics-on") {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }
  window.addEventListener("hashchange", function () {
    if (window.location.hash === "#jm-analytics-off" || window.location.hash === "#jm-analytics-on") {
      window.location.reload();
    }
  });

  // Explicit ?lang= query routing (historical ?lang=ko / ?lang=de etc.) without automatic IP/GeoIP redirects
  var LANG_QUERY_PREFIX_MAP = {
    "en": "",
    "en-us": "/en-us",
    "en_us": "/en-us",
    "en-ca": "/en-ca",
    "en_ca": "/en-ca",
    "fr-ca": "/fr-ca",
    "fr_ca": "/fr-ca",
    "en-gb": "/en-gb",
    "en_gb": "/en-gb",
    "en-uk": "/en-gb",
    "de": "/de-de",
    "de-de": "/de-de",
    "de_de": "/de-de",
    "fr": "/fr-fr",
    "fr-fr": "/fr-fr",
    "fr_fr": "/fr-fr",
    "es": "/es-es",
    "es-es": "/es-es",
    "es_es": "/es-es",
    "it": "/it-it",
    "it-it": "/it-it",
    "it_it": "/it-it",
    "nl": "/nl-nl",
    "nl-nl": "/nl-nl",
    "nl_nl": "/nl-nl",
    "ja": "/ja-jp",
    "jp": "/ja-jp",
    "ja-jp": "/ja-jp",
    "ja_jp": "/ja-jp",
    "ko": "/ko-kr",
    "kr": "/ko-kr",
    "ko-kr": "/ko-kr",
    "ko_kr": "/ko-kr"
  };

  var LOCALE_SUPPORTED_SLUGS = {
    "index": true,
    "products": true,
    "ceramic-powder": true,
    "bare-ceramic-substrates": true,
    "precision-ceramic-products": true,
    "dpc-ceramic-substrate": true,
    "dbc-ceramic-substrate": true,
    "amb-ceramic-substrate": true,
    "mo-mn-ceramic-metallization": true,
    "tungsten-ceramic-metallization": true,
    "htcc-ceramic-substrates": true,
    "about": true,
    "contact": true
  };

  function resolveExplicitLangRedirect(searchStr, pathnameStr, hashStr) {
    try {
      var params = new URLSearchParams(searchStr || "");
      var rawLang = (params.get("lang") || "").trim().toLowerCase();
      if (!rawLang || !Object.prototype.hasOwnProperty.call(LANG_QUERY_PREFIX_MAP, rawLang)) {
        return null;
      }
      var targetPrefix = LANG_QUERY_PREFIX_MAP[rawLang];
      var cleanPath = (pathnameStr || "/").replace(/^(?:\/(en-us|en-ca|fr-ca|en-gb|de-de|fr-fr|es-es|it-it|nl-nl|ja-jp|ko-kr))(?=\/|$)/i, "") || "/";
      var bareSlug = cleanPath.replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "") || "index";
      var destFile = LOCALE_SUPPORTED_SLUGS[bareSlug] ? (bareSlug === "index" ? "/" : "/" + bareSlug + ".html") : "/";
      var destPath = targetPrefix ? (targetPrefix + destFile) : destFile;
      params.delete("lang");
      var remainingQs = params.toString();
      var fullDest = destPath + (remainingQs ? "?" + remainingQs : "") + (hashStr || "");
      if (fullDest === (pathnameStr || "/") + (searchStr || "") + (hashStr || "")) {
        return null;
      }
      return fullDest;
    } catch (e) {
      return null;
    }
  }

  var langRedirectTarget = resolveExplicitLangRedirect(window.location.search, window.location.pathname, window.location.hash);
  if (langRedirectTarget && window.location && typeof window.location.replace === "function") {
    window.location.replace(langRedirectTarget);
  }

  var EEA_UK_CH_REGIONS = [
    "AT", "BE", "BG", "CH", "CY", "CZ", "DE", "DK", "EE", "ES",
    "FI", "FR", "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI",
    "LT", "LU", "LV", "MT", "NL", "NO", "PL", "PT", "RO", "SE",
    "SI", "SK"
  ];

  // Deterministic equal-weight product line mapping across all 27 indexable pages + 404
  var PAGE_TAXONOMY_MAP = {
    // 1. Ceramic Powder
    "ceramic-powder": { product_line: "ceramic_powder", content_type: "product_hub" },

    // 2. Ceramic Substrate (Bare AlN, Al2O3, ZTA, Si3N4, ZrO2)
    "bare-ceramic-substrates": { product_line: "ceramic_substrate", content_type: "product_hub" },
    "bare-ceramic-substrates-explained": { product_line: "ceramic_substrate", content_type: "blog_guide" },

    // 3. Fine Ceramics (AlN Heating Plates & Structural Parts)
    "precision-ceramic-products": { product_line: "fine_ceramics", content_type: "product_hub" },
    "aln-heating-plates-semiconductor-pvd-cvd-etch": { product_line: "fine_ceramics", content_type: "product_detail" },
    "aln-vs-alumina-vs-zirconia-precision-ceramics-guide": { product_line: "fine_ceramics", content_type: "comparison" },
    "precision-ceramic-forming-machining-metrology-guide": { product_line: "fine_ceramics", content_type: "blog_guide" },
    "precision-structural-ceramics-aln-cim-cip": { product_line: "fine_ceramics", content_type: "blog_guide" },

    // 4. DPC Ceramic Substrates (Direct Plated Copper)
    "dpc-ceramic-substrate": { product_line: "dpc_ceramic_substrates", content_type: "product_hub" },
    "dpc-technology-explained": { product_line: "dpc_ceramic_substrates", content_type: "blog_guide" },
    "dpc-encapsulation-dam": { product_line: "dpc_ceramic_substrates", content_type: "case_study" },
    "dpc-ceramic-metallization-tec-teg": { product_line: "dpc_ceramic_substrates", content_type: "case_study" },

    // 5. DBC Ceramic Substrates (Direct Bonded Copper)
    "dbc-ceramic-substrate": { product_line: "dbc_ceramic_substrates", content_type: "product_hub" },
    "understanding-dbc-substrates": { product_line: "dbc_ceramic_substrates", content_type: "blog_guide" },

    // 6. AMB Ceramic Substrates (Active Metal Brazing)
    "amb-ceramic-substrate": { product_line: "amb_ceramic_substrates", content_type: "product_hub" },
    "amb-vs-dbc-sic-power-substrates": { product_line: "amb_ceramic_substrates", content_type: "comparison" },

    // 7. Mo-Mn Ceramic Metallization
    "mo-mn-ceramic-metallization": { product_line: "mo_mn_metallization", content_type: "product_hub" },
    "mo-mn-ceramic-metallization-guide": { product_line: "mo_mn_metallization", content_type: "blog_guide" },

    // 8. Tungsten Ceramic Metallization
    "tungsten-ceramic-metallization": { product_line: "tungsten_metallization", content_type: "product_hub" },
    "tungsten-ceramic-metallization-guide": { product_line: "tungsten_metallization", content_type: "blog_guide" },

    // 9. HTCC Ceramic Packages
    "htcc-ceramic-substrates": { product_line: "htcc_ceramic_packages", content_type: "product_hub" },
    "understanding-htcc-ceramic-packaging": { product_line: "htcc_ceramic_packages", content_type: "blog_guide" },

    // Multi-Product Hubs & Cross-Technology Comparisons
    "index": { product_line: "multi_product", content_type: "product_hub" },
    "products": { product_line: "multi_product", content_type: "comparison" },
    "ceramic-metallization-processes": { product_line: "multi_product", content_type: "comparison" },
    "technical-resources": { product_line: "multi_product", content_type: "product_hub" },

    // Corporate & Support Pages
    "about": { product_line: "corporate", content_type: "faq" },
    "contact": { product_line: "corporate", content_type: "product_detail" },
    "privacy-policy": { product_line: "corporate", content_type: "faq" },
    "terms-of-service": { product_line: "corporate", content_type: "faq" },
    "sitemap": { product_line: "corporate", content_type: "faq" },
    "404": { product_line: "corporate", content_type: "faq" }
  };

  var URL_TO_PRODUCT_LINE = {
    "ceramic-powder": "ceramic_powder",
    "bare-ceramic-substrates": "ceramic_substrate",
    "bare-ceramic-substrates-explained": "ceramic_substrate",
    "precision-ceramic-products": "fine_ceramics",
    "aln-heating-plates-semiconductor-pvd-cvd-etch": "fine_ceramics",
    "aln-vs-alumina-vs-zirconia-precision-ceramics-guide": "fine_ceramics",
    "precision-ceramic-forming-machining-metrology-guide": "fine_ceramics",
    "precision-structural-ceramics-aln-cim-cip": "fine_ceramics",
    "dpc-ceramic-substrate": "dpc_ceramic_substrates",
    "dpc-technology-explained": "dpc_ceramic_substrates",
    "dpc-encapsulation-dam": "dpc_ceramic_substrates",
    "dpc-ceramic-metallization-tec-teg": "dpc_ceramic_substrates",
    "dbc-ceramic-substrate": "dbc_ceramic_substrates",
    "understanding-dbc-substrates": "dbc_ceramic_substrates",
    "amb-ceramic-substrate": "amb_ceramic_substrates",
    "amb-vs-dbc-sic-power-substrates": "amb_ceramic_substrates",
    "mo-mn-ceramic-metallization": "mo_mn_metallization",
    "mo-mn-ceramic-metallization-guide": "mo_mn_metallization",
    "tungsten-ceramic-metallization": "tungsten_metallization",
    "tungsten-ceramic-metallization-guide": "tungsten_metallization",
    "htcc-ceramic-substrates": "htcc_ceramic_packages",
    "understanding-htcc-ceramic-packaging": "htcc_ceramic_packages"
  };

  function extractUrlLocalePrefix(rawPath) {
    var m = (rawPath || window.location.pathname || "/").toLowerCase().match(/^\/(en-us|en-ca|fr-ca|en-gb|de-de|fr-fr|es-es|it-it|nl-nl|ja-jp|ko-kr)(?:\/|$)/);
    return m ? m[1] : null;
  }

  function normalizeSlug(rawPath) {
    var path = (rawPath || window.location.pathname || "/").split("?")[0].split("#")[0].toLowerCase();
    path = path.replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "");
    if (!path || path === "index") return "index";
    // Strip optional locale prefixes across all 11 supported international subdirectories
    path = path.replace(/^(en|de|fr|es|it|nl|ja|ko)(?:-[a-z]{2})?(?:\/|$)/i, "");
    path = path.replace(/\/index$/i, "");
    return path || "index";
  }

  function inferProductLine(slug) {
    if (PAGE_TAXONOMY_MAP[slug]) return PAGE_TAXONOMY_MAP[slug].product_line;
    if (URL_TO_PRODUCT_LINE[slug]) return URL_TO_PRODUCT_LINE[slug];
    if (slug.indexOf("powder") !== -1) return "ceramic_powder";
    if (slug.indexOf("bare-ceramic") !== -1) return "ceramic_substrate";
    if (slug.indexOf("heating-plate") !== -1 || slug.indexOf("precision") !== -1 || slug.indexOf("zirconia") !== -1) return "fine_ceramics";
    if (slug.indexOf("dpc") !== -1) return "dpc_ceramic_substrates";
    if (slug.indexOf("dbc") !== -1 || slug.indexOf("dcb") !== -1) return "dbc_ceramic_substrates";
    if (slug.indexOf("amb") !== -1) return "amb_ceramic_substrates";
    if (slug.indexOf("mo-mn") !== -1 || slug.indexOf("molybdenum") !== -1) return "mo_mn_metallization";
    if (slug.indexOf("tungsten") !== -1) return "tungsten_metallization";
    if (slug.indexOf("htcc") !== -1) return "htcc_ceramic_packages";
    return "multi_product";
  }

  function mapSelectToProductLine(techValue, fallback) {
    var val = String(techValue || "").toLowerCase();
    if (!val) return fallback || "multi_product";
    if (val.indexOf("powder") !== -1) return "ceramic_powder";
    if (val.indexOf("fine ceramic") !== -1 || val.indexOf("precision ceramic") !== -1 || val.indexOf("heater") !== -1) return "fine_ceramics";
    if (val.indexOf("dpc") !== -1 || val.indexOf("direct plated") !== -1) return "dpc_ceramic_substrates";
    if (val.indexOf("dbc") !== -1 || val.indexOf("direct bonded") !== -1 || val.indexOf("dcb") !== -1) return "dbc_ceramic_substrates";
    if (val.indexOf("amb") !== -1 || val.indexOf("active metal") !== -1) return "amb_ceramic_substrates";
    if (val.indexOf("mo-mn") !== -1 || val.indexOf("molybdenum") !== -1) return "mo_mn_metallization";
    if (val.indexOf("tungsten") !== -1) return "tungsten_metallization";
    if (val.indexOf("htcc") !== -1) return "htcc_ceramic_packages";
    if (val.indexOf("ceramic substrate") !== -1 || val.indexOf("bare") !== -1) return "ceramic_substrate";
    return fallback || "multi_product";
  }

  var SUBDIR_TO_MARKET = {
    "en-us": { market: "US", locale: "en-US" },
    "en-ca": { market: "CA", locale: "en-CA" },
    "fr-ca": { market: "CA", locale: "fr-CA" },
    "en-gb": { market: "UK", locale: "en-GB" },
    "de-de": { market: "EU", locale: "de-DE" },
    "fr-fr": { market: "EU", locale: "fr-FR" },
    "es-es": { market: "EU", locale: "es-ES" },
    "it-it": { market: "EU", locale: "it-IT" },
    "nl-nl": { market: "EU", locale: "nl-NL" },
    "ja-jp": { market: "JP", locale: "ja-JP" },
    "ko-kr": { market: "KR", locale: "ko-KR" }
  };

  function detectMarketRegion() {
    var params = new URLSearchParams(window.location.search);
    var override = (params.get("jm_region") || "").toUpperCase();
    if (["US", "CA", "EU", "UK", "JP", "KR", "OTHER"].indexOf(override) !== -1) {
      return override;
    }

    var subdir = extractUrlLocalePrefix(window.location.pathname);
    if (subdir && SUBDIR_TO_MARKET[subdir]) {
      return SUBDIR_TO_MARKET[subdir].market;
    }

    var tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (e) {}

    var langs = [];
    try {
      langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en-US"]);
    } catch (e) {}
    var primaryLang = String(langs[0] || "en-US");

    // Timezone-first mapping for target countries
    if (tz === "Europe/London" || tz === "Europe/Belfast" || tz === "Europe/Jersey" || tz === "Europe/Guernsey" || tz === "Europe/Isle_of_Man") {
      return "UK";
    }
    if (tz.indexOf("Europe/") === 0 || tz === "Atlantic/Reykjavik" || tz === "Atlantic/Canary" || tz === "Atlantic/Madeira" || tz === "Atlantic/Azores") {
      return "EU";
    }
    if (tz === "Asia/Tokyo") return "JP";
    if (tz === "Asia/Seoul") return "KR";
    if (/^America\/(Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Calgary|Ottawa)/i.test(tz)) {
      return "CA";
    }
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indianapolis|Kentucky|Boise|Adak)|^Pacific\/Honolulu/i.test(tz)) {
      return "US";
    }

    // Locale fallback if timezone unavailable or ambiguous
    var upperLang = primaryLang.toUpperCase();
    if (upperLang.indexOf("-GB") !== -1) return "UK";
    if (upperLang.indexOf("-CA") !== -1) return "CA";
    if (upperLang.indexOf("-US") !== -1) return "US";
    if (upperLang.indexOf("-JP") !== -1 || upperLang.indexOf("JA") === 0) return "JP";
    if (upperLang.indexOf("-KR") !== -1 || upperLang.indexOf("KO") === 0) return "KR";
    if (/-(DE|FR|IT|ES|NL|PL|SE|DK|FI|NO|CH|AT|BE|PT|IE|CZ|GR|HU|RO|SK|BG|HR|LT|LV|EE|SI|LU|MT|CY|IS|LI)$/.test(upperLang)) {
      return "EU";
    }
    return "OTHER";
  }

  function detectPageLocale(marketRegion) {

    var subdir = extractUrlLocalePrefix(window.location.pathname);
    if (subdir && SUBDIR_TO_MARKET[subdir]) {
      return SUBDIR_TO_MARKET[subdir].locale;
    }

    var metaLocale = document.querySelector('meta[name="jm:locale"]');
    if (metaLocale && metaLocale.content) return metaLocale.content;

    var docLang = (document.documentElement.getAttribute("lang") || "en").trim();
    var navLang = (navigator.language || "").trim();
    if (docLang.indexOf("-") !== -1) return docLang;
    if (navLang && navLang.indexOf("-") !== -1) return navLang;

    var regionDefaults = {
      US: "en-US",
      CA: navLang.toLowerCase().indexOf("fr") === 0 ? "fr-CA" : "en-CA",
      UK: "en-GB",
      EU: navLang || "en-GB",
      JP: "ja-JP",
      KR: "ko-KR",
      OTHER: navLang || "en-US"
    };
    return regionDefaults[marketRegion] || "en-US";
  }

  function classifyTrafficIntent() {
    // Preserve session attribution across internal page navigation
    try {
      var cached = window.sessionStorage.getItem("jm_traffic_intent");
      var urlParamsCheck = new URLSearchParams(window.location.search);
      var hasNewCampaign = urlParamsCheck.has("utm_source") || urlParamsCheck.has("utm_medium") || urlParamsCheck.has("gclid") || urlParamsCheck.has("msclkid");
      if (cached && !hasNewCampaign) return cached;
    } catch (e) {}

    var params = new URLSearchParams(window.location.search);
    var utmSource = (params.get("utm_source") || "").toLowerCase();
    var utmMedium = (params.get("utm_medium") || "").toLowerCase();
    var ref = (document.referrer || "").toLowerCase();
    var refHost = "";
    try {
      if (ref) refHost = new URL(ref).hostname.toLowerCase();
    } catch (e) {}

    var intent = "direct";
    var aiDomains = [
      "chatgpt.com", "chat.openai.com", "perplexity.ai", "claude.ai",
      "gemini.google.com", "copilot.microsoft.com", "you.com", "phind.com", "kagi.com"
    ];
    var searchDomains = [
      "google.", "bing.com", "search.yahoo.co.jp", "yahoo.co.jp", "yahoo.com",
      "search.naver.com", "m.search.naver.com", "naver.com",
      "search.daum.net", "daum.net", "duckduckgo.com", "ecosia.org",
      "qwant.com", "baidu.com", "yandex."
    ];
    var socialDomains = [
      "linkedin.com", "lnkd.in", "t.co", "twitter.com", "x.com",
      "facebook.com", "m.facebook.com", "instagram.com", "youtube.com", "reddit.com"
    ];

    var matchesHost = function (list, val) {
      return list.some(function (d) { return val === d || val.indexOf("." + d) !== -1 || val.indexOf(d) !== -1; });
    };

    if (matchesHost(aiDomains, refHost) || matchesHost(aiDomains, utmSource) || utmSource === "chatgpt.com") {
      intent = "ai_search_referral";
    } else if (params.has("gclid") || params.has("msclkid") || params.has("gbraid") || params.has("wbraid") || /^(cpc|ppc|paidsearch|paid_social|display|cpm)$/.test(utmMedium)) {
      intent = "paid";
    } else if (matchesHost(searchDomains, refHost) || utmMedium === "organic") {
      intent = "organic_search";
    } else if (matchesHost(socialDomains, refHost) || /^(social|social-network|social-media)$/.test(utmMedium)) {
      intent = "social";
    } else if (refHost && refHost.indexOf("jimei-materials.com") === -1 && refHost !== window.location.hostname.toLowerCase()) {
      intent = "referral";
    }

    try {
      window.sessionStorage.setItem("jm_traffic_intent", intent);
    } catch (e) {}
    return intent;
  }

  function resolveContext() {
    var slug = normalizeSlug(window.location.pathname);
    var entry = PAGE_TAXONOMY_MAP[slug] || {
      product_line: inferProductLine(slug),
      content_type: "product_detail"
    };

    var metaPL = document.querySelector('meta[name="jm:product-line"]');
    var metaCT = document.querySelector('meta[name="jm:content-type"]');
    var region = detectMarketRegion();
    var locale = detectPageLocale(region);

    return {
      product_line: (metaPL && metaPL.content) || entry.product_line,
      product_id: slug,
      page_slug: slug,
      content_type: (metaCT && metaCT.content) || entry.content_type,
      market_region: region,
      page_locale: locale,
      traffic_intent: classifyTrafficIntent(),
      is_europe_consent_zone: (region === "EU" || region === "UK")
    };
  }

  // --- Bootstrap DataLayer & Consent Mode v2 BEFORE gtag.js / GTM ---
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }

  // 1. Default strict GDPR deny for EEA + UK + EFTA + Switzerland
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500,
    region: EEA_UK_CH_REGIONS
  });

  // 2. Default global privacy-safe analytics for US, CA, JP, KR & rest of world (opt-out supported)
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500
  });

  // 3. Cookieless / modeled telemetry signals when consent declined in Europe
  window.gtag("set", "url_passthrough", true);
  window.gtag("set", "ads_data_redaction", true);

  // 4. Restore persisted user consent preference immediately if already stored
  var savedConsent = null;
  try {
    var raw = window.localStorage.getItem("jm_consent_v2");
    if (raw) savedConsent = JSON.parse(raw);
  } catch (e) {}

  if (savedConsent && typeof savedConsent.analytics_storage === "string") {
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: savedConsent.analytics_storage,
      functionality_storage: "granted",
      security_storage: "granted"
    });
  }

  var ctx = resolveContext();

  // 5. Attach standardized taxonomy as default event parameters + dataLayer state
  window.gtag("set", {
    product_line: ctx.product_line,
    product_id: ctx.product_id,
    page_slug: ctx.page_slug,
    content_type: ctx.content_type,
    market_region: ctx.market_region,
    page_locale: ctx.page_locale,
    traffic_intent: ctx.traffic_intent
  });

  window.dataLayer.push({
    event: "jm_taxonomy_ready",
    product_line: ctx.product_line,
    product_id: ctx.product_id,
    page_slug: ctx.page_slug,
    content_type: ctx.content_type,
    market_region: ctx.market_region,
    page_locale: ctx.page_locale,
    traffic_intent: ctx.traffic_intent,
    consent_analytics_state: savedConsent ? savedConsent.analytics_storage : (ctx.is_europe_consent_zone ? "denied" : "granted")
  });

  window.JimeiTaxonomy = {
    MAP: PAGE_TAXONOMY_MAP,
    URL_TO_PRODUCT_LINE: URL_TO_PRODUCT_LINE,
    normalizeSlug: normalizeSlug,
    inferProductLine: inferProductLine,
    mapSelectToProductLine: mapSelectToProductLine,
    resolveExplicitLangRedirect: resolveExplicitLangRedirect,
    getContext: resolveContext
  };
})(window, document);
