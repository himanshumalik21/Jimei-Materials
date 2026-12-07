/**
 * Jimei Materials — Centralized GA4 Conversion, Engagement & Scroll Analytics
 * Measures RFQ intent, direct mailto/tel clicks, content engagement, and navigation flow.
 */
(function () {
  "use strict";

  function sendEvent(name, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", name, params || {});
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var pagePath = window.location.pathname || "/";

    // 1. Track Quote / RFQ / Contact CTAs across all pages
    document.querySelectorAll('a[href*="contact.html"], .ga-rfq, .btn-jm-primary').forEach(function (el) {
      el.addEventListener("click", function () {
        var href = el.getAttribute("href") || "";
        var inNav = Boolean(el.closest("nav"));
        var inFooter = Boolean(el.closest("footer"));
        var loc = inNav ? "navbar" : (inFooter ? "footer" : "page_body");
        var label = el.getAttribute("data-product") || (el.textContent || "").trim().slice(0, 80);

        if (href.indexOf("contact.html") !== -1 || el.classList.contains("ga-rfq")) {
          sendEvent("generate_lead", {
            event_category: "RFQ",
            event_label: label || "Engineering Inquiry",
            cta_location: loc,
            source_page: pagePath
          });
        }
      });
    });

    // 2. Track Direct Email & Telephone Engagement
    document.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]').forEach(function (el) {
      el.addEventListener("click", function () {
        sendEvent("contact_click", {
          event_category: "DirectContact",
          event_label: el.getAttribute("href") || "",
          source_page: pagePath
        });
      });
    });

    // 3. Track Technical Resource & Product Card Clicks
    document.querySelectorAll(".ga-product-card, .ga-resource-cta, .resource-card a, .filter-btn").forEach(function (el) {
      el.addEventListener("click", function () {
        var label = el.getAttribute("data-name") || el.getAttribute("data-label") || el.getAttribute("data-filter") || (el.textContent || "").trim().slice(0, 80);
        sendEvent("select_content", {
          content_type: el.classList.contains("filter-btn") ? "product_filter" : "technical_navigation",
          item_id: label,
          source_page: pagePath
        });
      });
    });

    // 4. Track Engineering FAQ Accordion Expansion for Content Intent Insights
    document.querySelectorAll(".accordion-button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("collapsed")) {
          sendEvent("faq_expand", {
            question: (btn.textContent || "").trim().slice(0, 100),
            source_page: pagePath
          });
        }
      });
    });

    // 4. Scroll Depth Milestones (50% and 90%) for content optimization auditing
    var fired50 = false;
    var fired90 = false;
    window.addEventListener("scroll", function () {
      var docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      var pct = (window.scrollY / docHeight) * 100;
      if (!fired50 && pct >= 50) {
        fired50 = true;
        sendEvent("scroll_depth", { percent_scrolled: 50, page_path: pagePath });
      }
      if (!fired90 && pct >= 90) {
        fired90 = true;
        sendEvent("scroll_depth", { percent_scrolled: 90, page_path: pagePath });
      }
    }, { passive: true });
  });
})();
