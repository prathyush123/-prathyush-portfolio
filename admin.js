/* Private dashboard. Use the same Supabase project as analytics.js.
   The anon/public key is safe to expose only when database RLS policies are enabled. */
(() => {
  const SUPABASE_URL = "https://nxxnryvdgsljqxklkdda.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_C4MQUXuDPxb9W0yas01KBg_oc9DR4ks";
  const TABLE = "portfolio_events";
  const login = document.getElementById("login");
  const app = document.getElementById("app");
  const configured = !SUPABASE_URL.includes("YOUR-PROJECT") && !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
  const note = document.getElementById("config-note");
  let db = null;
  let allEvents = [];

  if (!configured || !window.supabase) {
    note.hidden = false;
    note.textContent = "Setup required: add your Supabase project URL and anon/public key to admin.js and analytics.js, then run supabase-setup.sql in the Supabase SQL Editor.";
  } else {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  function showLogin() { login.hidden = false; app.hidden = true; }
  function showApp() { login.hidden = true; app.hidden = false; loadData(); }

  document.getElementById("login-form").addEventListener("submit", async e => {
    e.preventDefault();
    const errorEl = document.getElementById("login-error");
    errorEl.textContent = "";
    if (!db) { errorEl.textContent = "Complete the Supabase configuration first."; return; }
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) { errorEl.textContent = "Login failed. Check your credentials and Supabase setup."; return; }
    showApp();
  });

  document.getElementById("logout").addEventListener("click", async () => {
    if (db) await db.auth.signOut();
    showLogin();
  });
  document.getElementById("refresh").addEventListener("click", loadData);
  document.getElementById("range").addEventListener("change", loadData);

  async function loadData() {
    if (!db) return;
    const { data: { user } } = await db.auth.getUser();
    if (!user) { showLogin(); return; }

    const days = document.getElementById("range").value;
    let query = db.from(TABLE).select("*").order("created_at", { ascending: false }).limit(5000);
    if (days !== "all") {
      const since = new Date(Date.now() - Number(days) * 86400000).toISOString();
      query = query.gte("created_at", since);
    }
    const { data, error } = await query;
    if (error) {
      document.getElementById("events").innerHTML = `<tr><td colspan="6" class="error">Unable to read analytics. Check the admin SELECT policy and account permissions.</td></tr>`;
      return;
    }
    allEvents = data || [];
    render();
  }

  function render() {
    const events = allEvents;
    const pageViews = events.filter(e => e.event_name === "page_view").length;
    const visitors = new Set(events.map(e => e.visitor_id).filter(Boolean)).size;
    const activeCutoff = Date.now() - 5 * 60 * 1000;
    const active = new Set(events.filter(e => new Date(e.created_at).getTime() >= activeCutoff).map(e => e.visitor_id).filter(Boolean)).size;
    const sessions = new Set(events.map(e => e.session_id).filter(Boolean)).size;
    document.getElementById("page-views").textContent = pageViews.toLocaleString();
    document.getElementById("visitors").textContent = visitors.toLocaleString();
    document.getElementById("active").textContent = active.toLocaleString();
    document.getElementById("sessions").textContent = sessions.toLocaleString();

    const sectionCounts = countBy(events.filter(e => e.event_name === "section_view"), e => e.section_name || "Other");
    const interactionCounts = countBy(events.filter(e => !["page_view","section_view","session_end"].includes(e.event_name)), e => e.event_name);
    drawBars("sections", sectionCounts, "No section views recorded yet.");
    drawBars("interactions", interactionCounts, "No interactions recorded yet.");

    const tbody = document.getElementById("events");
    if (!events.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty">No data yet. Visit your public portfolio, accept analytics consent, and interact with a few sections.</td></tr>';
      return;
    }
    tbody.innerHTML = events.slice(0,100).map(e => {
      const when = new Date(e.created_at).toLocaleString();
      const visitor = (e.visitor_id || "").slice(0,8) || "—";
      const label = e.item_name || e.section_name || "—";
      return `<tr><td>${escapeHtml(when)}</td><td>${escapeHtml(visitor)}</td><td>${escapeHtml(e.event_name)}</td><td>${escapeHtml(label)}</td><td>${escapeHtml([e.device_type,e.browser_name].filter(Boolean).join(" / ") || "—")}</td><td>${escapeHtml(e.referrer_host || "direct")}</td></tr>`;
    }).join("");
  }

  function countBy(items, keyFn) {
    const counts = {};
    items.forEach(item => { const key = keyFn(item); counts[key] = (counts[key] || 0) + 1; });
    return Object.entries(counts).sort((a,b) => b[1]-a[1]).slice(0,12);
  }
  function drawBars(id, values, emptyText) {
    const el = document.getElementById(id);
    if (!values.length) { el.innerHTML = `<p class="empty">${emptyText}</p>`; return; }
    const max = Math.max(...values.map(v => v[1]), 1);
    el.innerHTML = values.map(([name,count]) => `<div class="barrow"><span>${escapeHtml(name.replaceAll("_"," "))}</span><div class="track"><div class="fill" style="width:${Math.max(2,count/max*100)}%"></div></div><b>${count}</b></div>`).join("");
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
  }

  if (db) {
    db.auth.getSession().then(({ data }) => {
      if (data.session) showApp(); else showLogin();
    });
    db.auth.onAuthStateChange((_event, session) => {
      if (session) { login.hidden = true; app.hidden = false; }
      else showLogin();
    });
  } else showLogin();
})();
