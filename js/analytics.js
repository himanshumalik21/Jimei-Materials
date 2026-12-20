/**
 * Shenzhen Jimei Technology Co., Ltd. — Standardized Content Analytics & Consent Engine
 * Guarantees strictly equal tracking granularity across all 7 product lines and all target locales.
 *
 * Canonical Events Fired Identically Across Every Product Line:
 *   1. content_view
 *   2. content_engaged        (>=30s active visible reading OR >=50% scroll depth)
 *   3. deep_read              (>=75% scroll depth AND >=30s active reading)
 *   4. spec_or_asset_download (PDF, CAD, STEP, DXF, DOCX, XLSX, ZIP, CSV)
 *   5. product_cta_click      (RFQ / quote, contact sales, demo, sample, mailto, tel, product cards)
 *   6. email_click            (opens the visitor's email client)
 *   7. generate_lead          (fired from js/rfq-handler.js after the RFQ is accepted)
 */
(function (window, document) {
  "use strict";

  var CONSENT_STORAGE_KEY = "jm_consent_v2";
  var ASSET_EXT_RE = /\.(pdf|step|stp|igs|iges|dxf|dwg|xlsx|xls|docx|doc|zip|csv)(?:[?#]|$)/i;

  function getContext() {
    if (window.JimeiTaxonomy && typeof window.JimeiTaxonomy.getContext === "function") {
      return window.JimeiTaxonomy.getContext();
    }
    var rawPath = (window.location.pathname || "/").split("?")[0].split("#")[0].toLowerCase();
    var slug = rawPath.replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "") || "index";
    return {
      product_line: "multi_product",
      product_id: slug,
      page_slug: slug,
      content_type: "product_hub",
      market_region: "OTHER",
      page_locale: document.documentElement.getAttribute("lang") || "en-US",
      traffic_intent: "direct",
      is_europe_consent_zone: false
    };
  }

  function withBaseTaxonomy(extraParams) {
    var ctx = getContext();
    var payload = {
      product_line: ctx.product_line,
      product_id: ctx.product_id,
      page_slug: ctx.page_slug,
      content_type: ctx.content_type,
      market_region: ctx.market_region,
      page_locale: ctx.page_locale,
      traffic_intent: ctx.traffic_intent
    };
    if (extraParams && typeof extraParams === "object") {
      Object.keys(extraParams).forEach(function (k) {
        if (extraParams[k] !== undefined && extraParams[k] !== null && extraParams[k] !== "") {
          payload[k] = extraParams[k];
        }
      });
    }
    return payload;
  }

  function emitStandardEvent(eventName, extraParams) {
    var payload = withBaseTaxonomy(extraParams);
    if (window["ga-disable-G-MF30RCX51H"]) return payload;
    window.dataLayer = window.dataLayer || [];
    // Push clean GTM-compatible mirror object for Tag Assistant & GTM variable debugging
    window.dataLayer.push(Object.assign({ event: "jm_" + eventName, ga4_event_name: eventName }, payload));
    // Fire single deduplicated GA4 event
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }
    return payload;
  }

  function inferTargetProductLine(el, fallbackProductLine) {
    if (!el) return fallbackProductLine;
    var explicit = el.getAttribute("data-product-line") || el.getAttribute("data-product");
    if (explicit && window.JimeiTaxonomy) {
      return window.JimeiTaxonomy.mapSelectToProductLine(explicit, fallbackProductLine);
    }
    var href = (el.getAttribute("href") || "").toLowerCase();
    if (!href) return fallbackProductLine;
    if (href.indexOf("technology=") !== -1 && window.JimeiTaxonomy) {
      var m = href.match(/technology=([^&#]+)/i);
      if (m) return window.JimeiTaxonomy.mapSelectToProductLine(decodeURIComponent(m[1]), fallbackProductLine);
    }
    if (window.JimeiTaxonomy && href.indexOf(".html") !== -1) {
      var targetSlug = window.JimeiTaxonomy.normalizeSlug(href.split("?")[0].split("#")[0]);
      if (window.JimeiTaxonomy.MAP[targetSlug]) {
        var mapped = window.JimeiTaxonomy.MAP[targetSlug].product_line;
        if (mapped !== "corporate") return mapped;
      }
      var inferred = window.JimeiTaxonomy.inferProductLine(targetSlug);
      if (inferred !== "multi_product") return inferred;
    }
    return fallbackProductLine;
  }

  // --- Regional Privacy & Consent Mode v2 Banner (GDPR / UK GDPR / CCPA / PIPEDA / APPI / PIPA) ---
  function readSavedConsent() {
    try {
      var raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveConsentPreference(analyticsGranted, sourceAction) {
    var state = analyticsGranted ? "granted" : "denied";
    var record = {
      analytics_storage: state,
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      updated_at: new Date().toISOString(),
      market_region: getContext().market_region
    };
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch (e) {}

    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: state,
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        functionality_storage: "granted",
        security_storage: "granted"
      });
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({
      event: "jm_consent_update",
      consent_action: sourceAction || (analyticsGranted ? "accept_analytics" : "reject_analytics"),
      consent_analytics_state: state
    }, withBaseTaxonomy()));

    removeConsentBanner();
    return record;
  }

  function removeConsentBanner() {
    var el = document.getElementById("jmConsentBanner");
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function renderConsentBanner(forceOpen) {
    if (document.getElementById("jmConsentBanner")) return;
    var ctx = getContext();
    var saved = readSavedConsent();
    if (!forceOpen && (!ctx.is_europe_consent_zone || saved)) return;

    var banner = document.createElement("div");
    banner.id = "jmConsentBanner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", "Privacy and Cookie Preferences");
    banner.style.cssText = [
      "position:fixed", "left:16px", "right:16px", "bottom:16px", "z-index:1080",
      "max-width:760px", "margin:0 auto", "background:#1e3a4c", "color:#f8fafc",
      "border:1px solid rgba(56,189,248,0.35)", "border-radius:10px",
      "padding:16px 20px", "box-shadow:0 12px 32px rgba(15,23,42,0.35)",
      "font-family:Inter,system-ui,-apple-system,sans-serif", "font-size:13px", "line-height:1.5"
    ].join(";");

    var copyText = ctx.is_europe_consent_zone
      ? "We use privacy-safe analytics cookies (disabled by default in EEA/UK/CH) to measure technical documentation and product interest equally across product lines—without advertising trackers."
      : "We collect privacy-safe first-party analytics (no ad personalization) to improve our ceramic engineering resources. You may opt out at any time.";

    var policyHref = (window.JimeiTaxonomy && /^\/(en-us|en-ca|fr-ca|en-gb|de-de|fr-fr|es-es|it-it|nl-nl|ja-jp|ko-kr)\//i.test(window.location.pathname))
      ? "../privacy-policy.html"
      : "./privacy-policy.html";

    banner.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">' +
        '<div style="flex:1 1 380px;">' +
          '<div style="font-weight:700;color:#ffffff;margin-bottom:4px;">Privacy &amp; Analytics Preferences (' + ctx.market_region + ')</div>' +
          '<div style="color:#cbd5e1;">' + copyText + ' <a href="' + policyHref + '" style="color:#38bdf8;text-decoration:underline;">Privacy Policy</a></div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" id="jmConsentReject" style="background:transparent;color:#e2e8f0;border:1px solid #64748b;border-radius:6px;padding:7px 14px;font-weight:600;cursor:pointer;">Decline Analytics</button>' +
          '<button type="button" id="jmConsentAccept" style="background:#0284c7;color:#ffffff;border:1px solid #0284c7;border-radius:6px;padding:7px 14px;font-weight:600;cursor:pointer;">Accept Analytics</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);
    document.getElementById("jmConsentAccept").addEventListener("click", function () {
      saveConsentPreference(true, "banner_accept");
    });
    document.getElementById("jmConsentReject").addEventListener("click", function () {
      saveConsentPreference(false, "banner_decline");
    });
  }

  function injectFooterPrivacyControl() {
    var footerBottom = document.querySelector(".jm-footer-bottom > div:last-child");
    if (!footerBottom || document.getElementById("jmOpenConsentBtn")) return;
    var btn = document.createElement("button");
    btn.id = "jmOpenConsentBtn";
    btn.type = "button";
    btn.textContent = "Privacy / Cookie Choices";
    btn.style.cssText = "background:none;border:none;padding:0;color:inherit;font:inherit;cursor:pointer;text-decoration:underline;";
    btn.addEventListener("click", function () {
      renderConsentBanner(true);
    });
    footerBottom.appendChild(btn);
  }

  // --- Standardized Equal-Weightage Event Lifecycle ---
  var lifecycle = {
    contentViewSent: false,
    engagedSent: false,
    deepReadSent: false,
    activeSeconds: 0,
    maxScrollPct: 0
  };

  function getScrollPct() {
    var docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    return Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
  }

  function evaluateEngagement(triggerHint) {
    if (!lifecycle.engagedSent && (lifecycle.activeSeconds >= 30 || lifecycle.maxScrollPct >= 50)) {
      lifecycle.engagedSent = true;
      emitStandardEvent("content_engaged", {
        engagement_trigger: triggerHint || (lifecycle.activeSeconds >= 30 ? "active_time_30s" : "scroll_50"),
        engagement_time_sec: lifecycle.activeSeconds,
        scroll_depth_pct: lifecycle.maxScrollPct
      });
    }
    if (!lifecycle.deepReadSent && lifecycle.maxScrollPct >= 75 && lifecycle.activeSeconds >= 30) {
      lifecycle.deepReadSent = true;
      emitStandardEvent("deep_read", {
        engagement_time_sec: lifecycle.activeSeconds,
        scroll_depth_pct: lifecycle.maxScrollPct
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var ctx = getContext();

    // 1. Standardized Event: content_view (fires once per page view)
    if (!lifecycle.contentViewSent) {
      lifecycle.contentViewSent = true;
      emitStandardEvent("content_view", {
        page_path: window.location.pathname || "/",
        page_title: document.title || ""
      });
    }

    // 2. Active Reading Timer + Scroll Depth Monitor (content_engaged & deep_read)
    lifecycle.maxScrollPct = getScrollPct();
    window.addEventListener("scroll", function () {
      var currentPct = getScrollPct();
      if (currentPct > lifecycle.maxScrollPct) {
        lifecycle.maxScrollPct = currentPct;
      }
      evaluateEngagement(lifecycle.maxScrollPct >= 50 ? "scroll_50" : undefined);
    }, { passive: true });

    window.setInterval(function () {
      if (document.visibilityState === "visible") {
        lifecycle.activeSeconds += 1;
        evaluateEngagement("active_time_30s");
      }
    }, 1000);

    // 3. Standardized Event: spec_or_asset_download (PDF, CAD, brochure, catalog links)
    document.addEventListener("click", function (ev) {
      var link = ev.target && ev.target.closest ? ev.target.closest("a, button") : null;
      if (!link) return;

      var href = link.getAttribute("href") || "";
      var isAssetDownload = Boolean(
        link.hasAttribute("download") ||
        link.classList.contains("ga-asset-download") ||
        link.hasAttribute("data-asset-download") ||
        ASSET_EXT_RE.test(href)
      );

      if (isAssetDownload) {
        var cleanUrl = href.split("?")[0].split("#")[0];
        var extMatch = cleanUrl.match(/\.([a-z0-9]+)$/i);
        var assetFormat = extMatch ? extMatch[1].toLowerCase() : (link.getAttribute("data-asset-format") || "document");
        var assetName = link.getAttribute("data-asset-name") || cleanUrl.split("/").pop() || (link.textContent || "").trim().slice(0, 80);

        emitStandardEvent("spec_or_asset_download", {
          asset_name: assetName,
          asset_format: assetFormat,
          asset_url: cleanUrl,
          target_product_line: inferTargetProductLine(link, ctx.product_line)
        });
        return;
      }

      // 4. Standardized Event: product_cta_click (RFQ, Contact Sales, Email, Phone, Sample, Product Cards)
      var isQuoteOrContact = Boolean(
        href.indexOf("contact.html") !== -1 ||
        href === "#rfq" ||
        link.classList.contains("ga-rfq") ||
        link.classList.contains("btn-jm-primary") ||
        link.classList.contains("ga-resource-cta") ||
        link.classList.contains("ga-product-card")
      );
      var isEmail = /^mailto:/i.test(href);
      var isPhone = /^tel:/i.test(href);
      var isMailOrTel = isEmail || isPhone;
      var textLower = (link.textContent || "").toLowerCase();
      var isCommercialAction = isQuoteOrContact || isMailOrTel || /\b(quote|rfq|sample|demo|contact|inquiry|order|buy|specs|manufacturer)\b/.test(textLower);

      if (isCommercialAction && link.tagName === "A") {
        var loc = link.closest("nav") ? "navbar" : (link.closest("footer") ? "footer" : (link.closest(".jm-hero") ? "hero" : "page_body"));
        var ctaType = "product_explore";
        if (isEmail) ctaType = "email_click";
        else if (isPhone) ctaType = "phone_click";
        else if (textLower.indexOf("sample") !== -1) ctaType = "sample_request";
        else if (textLower.indexOf("demo") !== -1) ctaType = "demo_request";
        else if (href.indexOf("contact.html") !== -1 || href === "#rfq" || textLower.indexOf("quote") !== -1 || textLower.indexOf("rfq") !== -1) ctaType = "quote_request";
        else if (textLower.indexOf("contact") !== -1 || textLower.indexOf("sales") !== -1) ctaType = "contact_sales";

        var ctaLabel = isMailOrTel
          ? ctaType
          : (link.getAttribute("data-product") || link.getAttribute("data-label") || link.textContent || "").trim().slice(0, 80);
        var targetProductLine = inferTargetProductLine(link, ctx.product_line);
        if (isEmail) {
          emitStandardEvent("email_click", {
            cta_location: loc,
            target_product_line: targetProductLine,
            source_page: window.location.pathname || "/"
          });
        }
        emitStandardEvent("product_cta_click", {
          cta_type: ctaType,
          cta_label: ctaLabel,
          cta_location: loc,
          cta_url: isMailOrTel ? undefined : href.split(/[?#]/)[0],
          target_product_line: targetProductLine
        });
      }
    });

    // 5. FAQ Accordion & Filter Interaction Diagnostics (inherits standardized dimensions)
    document.querySelectorAll(".accordion-button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("collapsed")) {
          emitStandardEvent("faq_expand", {
            question: (btn.textContent || "").trim().slice(0, 100)
          });
        }
      });
    });

    // 6. Initialize Privacy Footer Link & EEA/UK/CH Consent Banner
    injectFooterPrivacyControl();
    renderConsentBanner(false);
  });

  window.JimeiAnalytics = {
    getState: function () {
      return {
        taxonomy: getContext(),
        consent: readSavedConsent(),
        lifecycle: Object.assign({}, lifecycle)
      };
    },
    emitEvent: emitStandardEvent,
    trackAssetDownload: function (name, format, url, targetProductLine) {
      return emitStandardEvent("spec_or_asset_download", {
        asset_name: name,
        asset_format: format || "pdf",
        asset_url: (url || "").split(/[?#]/)[0],
        target_product_line: targetProductLine || getContext().product_line
      });
    },
    updateConsent: saveConsentPreference,
    openConsentBanner: function () {
      renderConsentBanner(true);
    }
  };
})(window, document);
