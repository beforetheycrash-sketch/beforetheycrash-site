(function () {
  var cfg = window.BTC_SUPABASE;
  if (!cfg || !window.supabase) return;
  var client = window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage,
      storageKey: "btc-website-auth"
    }
  });
  var modal = document.getElementById("auth-modal");
  var pendingSlug = null;
  var pendingConfirmEmail = "";
  var sessionUser = null;
  var status = null;
  var ensuringRow = false;
  var pendingUpgrade = false;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function showErr(form, msg) {
    var el = form && form.querySelector("[data-auth-err]");
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || "";
  }
  function showOk(form, msg) {
    var el = form && form.querySelector("[data-auth-ok]");
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || "";
  }
  function firstNameOf(user) {
    var meta = (user && user.user_metadata) || {};
    return meta.first_name || (meta.full_name || "").split(" ")[0] || "";
  }
  function isConfirmed(user) {
    return !!(user && (user.email_confirmed_at || user.confirmed_at));
  }
  function siteHome() {
    if (cfg.siteUrl) return String(cfg.siteUrl).replace(/\/$/, "") + "/";
    var script = document.querySelector('script[src*="auth.js"]');
    if (script && script.src) return new URL(script.src, location.href).href.replace(/assets\/auth\.js.*$/, "");
    return new URL("./", location.href).href;
  }
  function emailRedirectTo() {
    return siteHome();
  }
  function setTab(name) {
    if (!modal) return;
    modal.querySelectorAll("[data-auth-tab]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-auth-tab") === name);
    });
    var su = $("#signup-form"), li = $("#login-form"), cw = $("#confirm-wait");
    if (su) su.hidden = name !== "signup";
    if (li) li.hidden = name !== "login";
    if (cw) cw.hidden = name !== "confirm";
    showErr(su, "");
    showErr(li, "");
    showErr(cw, "");
    showOk(cw, "");
  }
  function showConfirm(email) {
    pendingConfirmEmail = email || pendingConfirmEmail || "";
    if (!modal) return;
    setTab("confirm");
    var label = modal.querySelector("[data-confirm-email]");
    if (label) label.textContent = pendingConfirmEmail || "your email";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function openModal(opts) {
    if (!modal) return;
    pendingSlug = (opts && opts.slug) || pendingSlug;
    if (opts && opts.email) pendingConfirmEmail = opts.email;
    if (opts && opts.email) {
      var emailVal = String(opts.email).trim();
      var su = $("#signup-form"), li = $("#login-form");
      if (su && su.elements.email) su.elements.email.value = emailVal;
      if (li && li.elements.email) li.elements.email.value = emailVal;
    }
    if (opts && opts.newsletter) {
      var suNews = $("#signup-form");
      if (suNews && suNews.elements.newsletter) suNews.elements.newsletter.checked = true;
    }
    if (opts && opts.tab === "confirm") {
      showConfirm(pendingConfirmEmail);
      return;
    }
    setTab((opts && opts.tab) || "signup");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var form = modal.querySelector("form:not([hidden])");
    if (form) {
      var inputs = form.querySelectorAll("input:not([type=hidden]):not([type=checkbox])");
      var target = null;
      for (var i = 0; i < inputs.length; i++) {
        if (!String(inputs[i].value || "").trim()) { target = inputs[i]; break; }
      }
      (target || inputs[0] || form.querySelector("input")).focus();
    }
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  function showLimit(message) {
    var box = $("#limit-toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "limit-toast";
      box.className = "limit-toast";
      box.setAttribute("role", "status");
      document.body.appendChild(box);
    }
    box.innerHTML = "<p></p><button type='button' class='btn go-unlim' data-go-unlimited>Go Unlimited $4.99/mo</button><button type='button' class='text-logout' data-limit-close>Close</button>";
    box.querySelector("p").textContent = message;
    box.hidden = false;
  }
  function readyUser(user) {
    return isConfirmed(user) ? user : null;
  }
  function updateAuthUi(user) {
    var ready = readyUser(user);
    var name = firstNameOf(ready || user);
    var headerBtn = document.getElementById("auth-open");
    var headerChip = document.querySelector("[data-header-signed]");
    if (headerBtn) {
      headerBtn.hidden = !!ready;
      headerBtn.textContent = "Log in";
      headerBtn.removeAttribute("data-signed-in");
    }
    if (headerChip) {
      headerChip.hidden = !ready;
      var hn = headerChip.querySelector("[data-first-name]");
      if (hn) hn.textContent = name || "friend";
    }
    var cta = document.getElementById("signup-cta");
    var box = document.querySelector("[data-signed-box]");
    if (cta && box) {
      cta.hidden = !!ready;
      box.hidden = !ready;
      var n = box.querySelector("[data-first-name]");
      if (n) n.textContent = name || "friend";
    }
    var paid = !!(status && status.membership === "unlimited");
    $all("[data-member-badge]").forEach(function (el) { el.hidden = !ready || !paid; });
    $all("[data-manage-subscription]").forEach(function (el) { el.hidden = !ready || !paid; });
    $all("[data-account-upgrade]").forEach(function (el) { el.hidden = !ready || paid; });
    renderNotifyForms(user);
  }
  function newsletterOptIn(user) {
    var meta = (user && user.user_metadata) || {};
    return meta.newsletter_opt_in === true || meta.newsletter_opt_in === "true";
  }
  function renderNotifyForms(user) {
    var ready = !!readyUser(user);
    var opted = ready && newsletterOptIn(user);
    $all("[data-pdf-notify]").forEach(function (el) { el.hidden = ready; });
    $all("[data-pdf-notify-done]").forEach(function (el) { el.hidden = !opted; });
    $all("[data-pdf-notify-wrap]").forEach(function (el) { el.hidden = ready && !opted; });
  }
  function renderStatus() {
    var signed = !!readyUser(sessionUser);
    $all("#dl-status, .dl-status").forEach(function (el) {
      var paid = !!(signed && status && status.ok && status.membership === "unlimited");
      el.hidden = false;
      var guest = el.querySelector("[data-dl-guest]");
      var freeBox = el.querySelector(".dl-free");
      var paidBox = el.querySelector(".dl-paid");
      if (guest) guest.hidden = signed;
      if (freeBox) freeBox.hidden = !(signed && !paid && status && status.ok);
      if (paidBox) paidBox.hidden = !paid;
      var used = el.querySelector("[data-dl-used]");
      if (used && status) used.textContent = String(status.used == null ? 0 : status.used);
      var go = el.querySelector("[data-go-unlimited]");
      if (go) go.hidden = paid;
    });
    updateAuthUi(sessionUser);
  }
  async function refreshStatus() {
    if (!readyUser(sessionUser)) { status = null; renderStatus(); return; }
    var res = await client.rpc("get_pdf_download_status");
    if (res.error) { console.warn(res.error.message); return; }
    status = res.data || null;
    renderStatus();
  }
  async function refreshUnlocks() {
    if (!readyUser(sessionUser)) {
      if (window.BTCProgress) window.BTCProgress.render();
      return;
    }
    try {
      var res = await client.from("pdf_downloads").select("pdf_slug");
      if (res.error) {
        console.warn(res.error.message);
        if (window.BTCProgress) window.BTCProgress.render();
        return;
      }
      var slugs = (res.data || []).map(function (row) { return row.pdf_slug; }).filter(Boolean);
      if (window.BTCProgress) window.BTCProgress.record(slugs);
    } catch (err) {
      if (window.BTCProgress) window.BTCProgress.render();
    }
  }
  async function ensureSignupRow(user) {
    if (!readyUser(user) || ensuringRow) return;
    ensuringRow = true;
    try {
      var existing = await client.from("signups").select("id").eq("id", user.id).maybeSingle();
      if (existing.data && existing.data.id) return;
      var meta = user.user_metadata || {};
      var newsletter = meta.newsletter_opt_in === true || meta.newsletter_opt_in === "true";
      var row = {
        id: user.id,
        first_name: meta.first_name || (meta.full_name || "").split(" ")[0] || "",
        last_name: meta.last_name || "",
        email: user.email,
        newsletter_opt_in: newsletter,
        opted_in_at: newsletter ? (meta.opted_in_at || new Date().toISOString()) : null,
        terms_accepted_at: meta.terms_accepted_at || new Date().toISOString(),
        terms_version: meta.terms_version || cfg.termsVersion
      };
      var ins = await client.from("signups").insert(row);
      if (ins.error) {
        var code = ins.error.code || "";
        var msg = (ins.error.message || "").toLowerCase();
        if (code !== "23505" && msg.indexOf("duplicate") === -1) console.warn(ins.error.message);
      }
    } finally {
      ensuringRow = false;
    }
  }
  function showNotice(message) {
    var box = $("#limit-toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "limit-toast";
      box.className = "limit-toast";
      box.setAttribute("role", "status");
      document.body.appendChild(box);
    }
    box.innerHTML = "<p></p><button type='button' class='text-logout' data-limit-close>Close</button>";
    box.querySelector("p").textContent = message;
    box.hidden = false;
  }
  function unlimitedOn() { return cfg.unlimitedCheckout === true; }
  async function fnErrorMessage(error, fallback) {
    try {
      if (error && error.context && typeof error.context.json === "function") {
        var body = await error.context.json();
        if (body && body.message) return body.message;
      }
    } catch (e) { /* ignore */ }
    return fallback;
  }
  function setBusy(btn, busy, label) {
    if (!btn) return;
    if (busy) {
      btn.setAttribute("data-label", btn.textContent);
      btn.disabled = true;
      if (label) btn.textContent = label;
    } else {
      btn.disabled = false;
      var l = btn.getAttribute("data-label");
      if (l) { btn.textContent = l; btn.removeAttribute("data-label"); }
    }
  }
  async function startCheckout(btn) {
    if (!unlimitedOn()) {
      var note = document.querySelector("[data-coming-soon-note]");
      if (note) {
        note.hidden = false;
        note.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else {
        showNotice("Unlimited checkout isn’t available right now. You haven’t been charged. Please try again soon.");
      }
      return;
    }
    if (!sessionUser) {
      pendingUpgrade = true;
      openModal({ tab: "signup" });
      return;
    }
    if (!isConfirmed(sessionUser)) { showConfirm(sessionUser.email); return; }
    if (status && status.membership === "unlimited") { openPortal(btn); return; }
    setBusy(btn, true, "Opening checkout…");
    try {
      var res = await client.functions.invoke("create-checkout-session");
      if (res.error) throw res.error;
      if (res.data && res.data.url) { window.location.assign(res.data.url); return; }
      throw new Error("no url");
    } catch (err) {
      setBusy(btn, false);
      showNotice(await fnErrorMessage(err, "We couldn’t start checkout. Please try again."));
    }
  }
  async function openPortal(btn) {
    if (!unlimitedOn() || !readyUser(sessionUser)) return;
    setBusy(btn, true, "Opening…");
    try {
      var res = await client.functions.invoke("create-portal-session");
      if (res.error) throw res.error;
      if (res.data && res.data.url) { window.location.assign(res.data.url); return; }
      throw new Error("no url");
    } catch (err) {
      setBusy(btn, false);
      showNotice(await fnErrorMessage(err, "We couldn’t open subscription settings. Please try again."));
    }
  }
  function consumePendingUpgrade() {
    if (!pendingUpgrade) return;
    pendingUpgrade = false;
    closeModal();
    startCheckout(null);
  }
  async function handleUpgradedReturn() {
    // Back from Stripe Checkout (?upgraded=1). The webhook flips membership a moment later.
    var params = new URLSearchParams(location.search);
    if (params.get("upgraded") !== "1") return;
    params.delete("upgraded");
    var q = params.toString();
    try { history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash); } catch (e) { /* ignore */ }
    showNotice("Thanks! Finishing your Unlimited upgrade…");
    for (var i = 0; i < 12; i++) {
      await refreshStatus();
      if (status && status.membership === "unlimited") {
        showNotice("You’re Unlimited! Download as many PDFs as you like.");
        return;
      }
      await new Promise(function (r) { setTimeout(r, 2500); });
    }
    showNotice("Payment received. Your Unlimited access can take a minute to turn on. Refresh this page shortly.");
  }
  async function downloadSlug(slug) {
    if (!slug) return;
    if (!sessionUser) {
      openModal({ tab: "signup", slug: slug });
      return;
    }
    if (!isConfirmed(sessionUser)) {
      showConfirm(sessionUser.email);
      return;
    }
    var res = await client.rpc("request_pdf_download", { p_slug: slug });
    if (res.error) {
      showLimit(res.error.message || "Could not start the download. Please try again.");
      return;
    }
    var data = res.data || {};
    if (data.ok) {
      status = {
        ok: true,
        membership: data.membership,
        used: data.used,
        remaining: data.remaining,
        limit: data.limit,
        resets_at: data.resets_at
      };
      renderStatus();
      try {
        if (window.BTCProgress) window.BTCProgress.record(slug);
        else document.dispatchEvent(new CustomEvent("btc:pdf-downloaded", { detail: { slug: slug } }));
      } catch (err) { /* ignore */ }
      if (data.url) window.open(data.url, "_blank", "noopener");
      return;
    }
    if (data.code === "auth") {
      openModal({ tab: "login", slug: slug });
      return;
    }
    if (data.used != null) {
      status = {
        ok: true,
        membership: data.membership || "free",
        used: data.used,
        remaining: data.remaining,
        limit: data.limit,
        resets_at: data.resets_at
      };
      renderStatus();
    }
    showLimit(data.message || "You can’t download that right now.");
  }
  async function afterAuth() {
    closeModal();
    await ensureSignupRow(sessionUser);
    await refreshStatus();
    await refreshUnlocks();
    if (pendingSlug) {
      var slug = pendingSlug;
      pendingSlug = null;
      await downloadSlug(slug);
    }
    consumePendingUpgrade();
  }
  async function signOut() {
    await client.auth.signOut();
    sessionUser = null;
    status = null;
    updateAuthUi(null);
    renderStatus();
  }
  async function resendConfirmation() {
    var panel = $("#confirm-wait");
    showErr(panel, "");
    showOk(panel, "");
    var email = pendingConfirmEmail;
    if (!email) {
      showErr(panel, "Enter your email on the Sign up tab and try again.");
      return;
    }
    var btn = panel && panel.querySelector("[data-resend-confirm]");
    if (btn) btn.disabled = true;
    try {
      var res = await client.auth.resend({
        type: "signup",
        email: email,
        options: { emailRedirectTo: emailRedirectTo() }
      });
      if (res.error) throw res.error;
      showOk(panel, "We sent another confirmation link. Check your inbox (and spam).");
    } catch (err) {
      showErr(panel, (err && err.message) || "Could not resend the confirmation email. Please wait a minute and try again.");
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  async function acceptSession(user) {
    if (!user) {
      sessionUser = null;
      updateAuthUi(null);
      await refreshStatus();
      return;
    }
    if (!isConfirmed(user)) {
      sessionUser = null;
      updateAuthUi(null);
      renderStatus();
      showConfirm(user.email);
      return;
    }
    sessionUser = user;
    updateAuthUi(user);
    await afterAuth();
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-resend-confirm]")) {
      e.preventDefault();
      resendConfirmation();
      return;
    }
    var tab = e.target.closest("[data-auth-tab]");
    if (tab) { setTab(tab.getAttribute("data-auth-tab")); return; }
    if (e.target.closest(".auth-close") || e.target === modal) { closeModal(); return; }
    if (e.target.closest("[data-limit-close]")) {
      var t = document.getElementById("limit-toast");
      if (t) t.hidden = true;
      return;
    }
    if (e.target.closest("[data-logout]")) { signOut(); return; }
    var goBtn = e.target.closest("[data-go-unlimited]");
    if (goBtn) { startCheckout(goBtn); return; }
    var manageBtn = e.target.closest("[data-manage-subscription]");
    if (manageBtn) { openPortal(manageBtn); return; }
    var openSignup = e.target.closest("[data-auth-open-signup], #signup-cta");
    if (openSignup) {
      if (readyUser(sessionUser)) return;
      openModal({ tab: "signup" });
      return;
    }
    var openBtn = e.target.closest("[data-auth-open], #auth-open");
    if (openBtn) {
      openModal({ tab: "login" });
      return;
    }
    var dl = e.target.closest(".pdf-download");
    if (dl) {
      e.preventDefault();
      downloadSlug(dl.getAttribute("data-slug"));
      return;
    }
    var gate = e.target.closest(".needs-auth");
    if (gate) {
      e.preventDefault();
      var slug = gate.getAttribute("data-slug");
      if (slug) downloadSlug(slug);
      else if (!readyUser(sessionUser)) openModal({ tab: "signup" });
      else if (gate.getAttribute("data-download") || gate.href) window.open(gate.getAttribute("data-download") || gate.href, "_blank", "noopener");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  document.addEventListener("submit", function (e) {
    var form = e.target && e.target.closest && e.target.closest("[data-pdf-notify]");
    if (!form) return;
    e.preventDefault();
    var input = form.querySelector('input[type="email"]');
    if (!input) return;
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
    var email = String(input.value || "").trim();
    if (!email) {
      input.reportValidity();
      return;
    }
    openModal({ tab: "signup", email: email, newsletter: true });
  });

  var signup = $("#signup-form");
  if (signup) signup.addEventListener("submit", async function (e) {
    e.preventDefault();
    showErr(signup, "");
    if (!signup.elements.terms || !signup.elements.terms.checked) {
      showErr(signup, "Please agree to the Terms and Conditions to create an account.");
      return;
    }
    var fd = new FormData(signup);
    var first = String(fd.get("first_name") || "").trim();
    var last = String(fd.get("last_name") || "").trim();
    var email = String(fd.get("email") || "").trim();
    var password = String(fd.get("password") || "");
    var newsletter = !!(signup.elements.newsletter && signup.elements.newsletter.checked);
    if (password.length < 8) { showErr(signup, "Please choose a password with at least 8 characters."); return; }
    var now = new Date().toISOString();
    var btn = signup.querySelector("[type=submit]");
    btn.disabled = true;
    try {
      var signed = await client.auth.signUp({
        email: email,
        password: password,
        options: {
          emailRedirectTo: emailRedirectTo(),
          data: {
            first_name: first,
            last_name: last,
            full_name: first + " " + last,
            newsletter_opt_in: newsletter,
            opted_in_at: newsletter ? now : null,
            terms_accepted_at: now,
            terms_version: cfg.termsVersion
          }
        }
      });
      if (signed.error) throw signed.error;
      var user = signed.data && signed.data.user;
      var session = signed.data && signed.data.session;
      if (session && user && isConfirmed(user)) {
        sessionUser = user;
        updateAuthUi(user);
        await afterAuth();
        return;
      }
      showConfirm(email);
    } catch (err) {
      showErr(signup, (err && err.message) || "Could not create the account. Please try again.");
    } finally {
      btn.disabled = false;
    }
  });

  var login = $("#login-form");
  if (login) login.addEventListener("submit", async function (e) {
    e.preventDefault();
    showErr(login, "");
    var email = String(new FormData(login).get("email") || "").trim();
    var password = String(new FormData(login).get("password") || "");
    var btn = login.querySelector("[type=submit]");
    btn.disabled = true;
    try {
      var res = await client.auth.signInWithPassword({ email: email, password: password });
      if (res.error) {
        var msg = (res.error.message || "").toLowerCase();
        if (msg.indexOf("not confirmed") !== -1 || msg.indexOf("email not confirmed") !== -1) {
          showConfirm(email);
          showErr($("#confirm-wait"), "Please confirm your email first. We can resend the link below.");
          return;
        }
        throw res.error;
      }
      var user = res.data && res.data.user;
      if (!isConfirmed(user)) {
        showConfirm(email);
        showErr($("#confirm-wait"), "Please confirm your email first. We can resend the link below.");
        return;
      }
      sessionUser = user;
      updateAuthUi(user);
      await afterAuth();
    } catch (err) {
      showErr(login, (err && err.message) || "Could not log in. Check your email and password.");
    } finally {
      btn.disabled = false;
    }
  });

  client.auth.getSession().then(async function (res) {
    var user = res.data && res.data.session && res.data.session.user;
    if (user && isConfirmed(user)) {
      sessionUser = user;
      updateAuthUi(user);
      await ensureSignupRow(user);
      await refreshStatus();
      await refreshUnlocks();
      await handleUpgradedReturn();
    } else {
      sessionUser = null;
      updateAuthUi(null);
      renderStatus();
    }
  });
  // IMPORTANT: supabase-js holds an internal lock while it runs this callback (notably for the
  // INITIAL_SESSION event on every page load). Calling client.rpc()/client.from() inside it and
  // awaiting would deadlock, so only update the UI synchronously here and defer all client calls.
  client.auth.onAuthStateChange(function (event, sess) {
    var user = sess && sess.user;
    if (event === "SIGNED_OUT") {
      sessionUser = null;
      status = null;
      updateAuthUi(null);
      renderStatus();
      return;
    }
    if (user && isConfirmed(user)) {
      sessionUser = user;
      updateAuthUi(user);
      setTimeout(async function () {
        try {
          if (event === "SIGNED_IN" || event === "USER_UPDATED") {
            await ensureSignupRow(user);
            await refreshStatus();
            await refreshUnlocks();
            if (pendingSlug && event === "SIGNED_IN") {
              var slug = pendingSlug;
              pendingSlug = null;
              closeModal();
              await downloadSlug(slug);
            }
            if (event === "SIGNED_IN") consumePendingUpgrade();
          } else {
            await refreshStatus();
            await refreshUnlocks();
          }
        } catch (err) {
          console.warn(err && err.message);
        }
      }, 0);
    } else if (user && (event === "SIGNED_IN" || event === "USER_UPDATED")) {
      sessionUser = null;
      updateAuthUi(null);
      renderStatus();
      showConfirm(user.email);
    }
  });

})();
