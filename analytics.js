/* Anonymous portfolio analytics.
   Configure SUPABASE_URL and SUPABASE_ANON_KEY below after creating your Supabase project.
   Never put a service-role key in this file. Events are sent only after visitor consent. */
(() => {
  "use strict";

  const SUPABASE_URL = "https://nxxnryvdgsljqxklkdda.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_C4MQUXuDPxb9W0yas01KBg_oc9DR4ks";
  const TABLE = "portfolio_events";
  const CONSENT_KEY = "pn_analytics_consent";
  const VISITOR_KEY = "pn_visitor_id";
  const SESSION_KEY = "pn_session_id";

  const configured = !SUPABASE_URL.includes("YOUR-PROJECT") &&
                     !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
  let client = null;
  let consent = localStorage.getItem(CONSENT_KEY);
  let visitorId = null;
  let sessionId = null;
  const startedAt = Date.now();
  const seenSections = new Set();
  let maxScroll = 0;

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }

  function initClient() {
    if (!configured || !window.supabase || client) return;
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  }

  function getIds() {
    visitorId = localStorage.getItem(VISITOR_KEY);
    if (!visitorId) {
      visitorId = uuid();
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
    sessionId = sessionStorage.getItem(SESSION_KEY);
    if (!sessionId) {
      sessionId = uuid();
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
  }

  async function track(eventName, details = {}) {
    if (consent !== "accepted" || !configured) return;
    initClient();
    if (!client) return;
    getIds();
    const payload = {
      visitor_id: visitorId,
      session_id: sessionId,
      event_name: eventName,
      page_path: location.pathname,
      section_name: details.section || null,
      item_name: details.item || null,
      referrer_host: safeReferrer(),
      device_type: deviceType(),
      browser_name: browserName(),
      metadata: details.metadata || {}
    };
    try {
      const { error } = await client.from(TABLE).insert(payload);
      if (error) console.warn("Analytics event was not saved:", error.message);
    } catch (e) {
      console.warn("Analytics is temporarily unavailable.");
    }
  }

  function safeReferrer() {
    try { return document.referrer ? new URL(document.referrer).hostname : "direct"; }
    catch (_) { return "unknown"; }
  }
  function deviceType() {
    const ua = navigator.userAgent || "";
    if (/tablet|ipad/i.test(ua)) return "tablet";
    if (/mobi|android|iphone/i.test(ua)) return "mobile";
    return "desktop";
  }
  function browserName() {
    const ua = navigator.userAgent || "";
    if (ua.includes("Edg/")) return "Edge";
    if (ua.includes("Firefox/")) return "Firefox";
    if (ua.includes("Chrome/")) return "Chrome";
    if (ua.includes("Safari/")) return "Safari";
    return "Other";
  }

  function showConsent() {
    const panel = document.getElementById("analytics-consent");
    if (!panel || consent) return;
    panel.hidden = false;
    document.getElementById("analytics-accept")?.addEventListener("click", () => {
      localStorage.setItem(CONSENT_KEY, "accepted");
      consent = "accepted";
      panel.hidden = true;
      getIds();
      track("page_view");
      observeSections();
    });
    document.getElementById("analytics-reject")?.addEventListener("click", () => {
      localStorage.setItem(CONSENT_KEY, "rejected");
      consent = "rejected";
      panel.hidden = true;
    });
  }

  function observeSections() {
    if (consent !== "accepted" || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          const section = entry.target.dataset.analyticsSection || entry.target.id;
          if (section && !seenSections.has(section)) {
            seenSections.add(section);
            track("section_view", { section });
          }
        }
      });
    }, { threshold: [0.35, 0.6] });
    document.querySelectorAll("[data-analytics-section], main section[id]").forEach(el => observer.observe(el));
  }

  function installListeners() {
    document.addEventListener("click", event => {
      const target = event.target.closest("a, button, [data-analytics-item]");
      if (!target) return;
      const label = (target.innerText || target.getAttribute("aria-label") || target.getAttribute("href") || "interactive element")
        .trim().replace(/\s+/g, " ").slice(0, 120);
      const href = target.getAttribute("href") || "";
      let name = "click";
      if (href.startsWith("mailto:")) name = "email_click";
      else if (/linkedin\.com/i.test(href)) name = "linkedin_click";
      else if (/\.pdf($|\?)/i.test(href)) name = "resume_download";
      else if (target.dataset.analyticsItem) name = "project_interaction";
      track(name, {
        section: target.closest("section")?.id || null,
        item: target.dataset.analyticsItem || label,
        metadata: { element: target.tagName.toLowerCase(), destination_type: href.startsWith("mailto:") ? "email" : (href ? "link" : "button") }
      });
    }, { passive: true });

    document.addEventListener("scroll", () => {
      if (consent !== "accepted") return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const depth = Math.round((window.scrollY / max) * 100);
      const bucket = depth >= 90 ? 100 : depth >= 70 ? 75 : depth >= 45 ? 50 : depth >= 20 ? 25 : 0;
      if (bucket > maxScroll) {
        maxScroll = bucket;
        track("scroll_depth", { metadata: { depth_percent: bucket } });
      }
    }, { passive: true });

    document.querySelector("#cf")?.addEventListener("focusin", () => track("contact_form_interaction", { section: "contact" }), { once: true });
    document.querySelector("#cf")?.addEventListener("submit", () => track("contact_form_submit", { section: "contact" }));
    window.addEventListener("beforeunload", () => {
      if (consent === "accepted") {
        const duration = Math.max(0, Math.round((Date.now() - startedAt) / 1000));
        track("session_end", { metadata: { page_duration_seconds: duration } });
      }
    });
  }

  // Existing consent is respected. A new visitor is asked before analytics starts.
  document.addEventListener("DOMContentLoaded", () => {
    showConsent();
    if (consent === "accepted") {
      getIds();
      track("page_view");
      observeSections();
    }
    installListeners();
  });
})();
