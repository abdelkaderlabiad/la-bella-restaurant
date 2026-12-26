
/* ========== BACKEND API BRIDGE (SQLite + Express + JWT) ========== */
(function () {
  let adminToken = sessionStorage.getItem("laBellaToken") || "";

  async function api(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }
    if (adminToken) {
      headers["Authorization"] = "Bearer " + adminToken;
    }
    const res = await fetch(url, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");
    return data;
  }

  // 1. Sync database state from server on startup (seeds defaults if DB is empty)
  async function syncFromServer() {
    try {
      const data = await api("/api/data");
      const allProducts = data.products || [];

      {
        const meals = [];
        const drinks = [];
        allProducts.forEach(p => {
          const isDrink = (p.category || "").startsWith("drink:");
          const cleanCat = (p.category || "").replace(/^(meal:|drink:)/, "") || "other";
          let desc = p.description || "";
          let badge = undefined;
          const badgeMatch = desc.match(/^\[badge:([a-z0-9_-]+)\]\s*/i);
          if (badgeMatch) {
            badge = badgeMatch[1];
            desc = desc.slice(badgeMatch[0].length);
          }
          const item = {
            id: p.id,
            name: p.name,
            description: desc,
            price: Number(p.price),
            category: cleanCat,
            image: p.image || "",
            available: Boolean(p.available),
            ...(badge ? { badge } : {})
          };
          if (isDrink) drinks.push(item);
          else meals.push(item);
        });
        catalog.meal = meals;
        catalog.drink = drinks;
      }

      if (Array.isArray(data.promos)) {
        promos = data.promos.map(pr => ({
          code: pr.title,
          type: pr.badge === "fixed" ? "fixed" : "percent",
          value: Number(pr.subtitle) || 10,
          active: Boolean(pr.active)
        }));
      }

      if (Array.isArray(data.socials)) {
        socials = data.socials.map(s => ({
          id: s.id,
          platform: s.platform in SOCIAL_PLATFORMS ? s.platform : "other",
          label: s.handle || "",
          url: s.url || ""
        }));
      }

      if (data.settings) {
        if (data.settings.whatsapp) whatsappNumber = data.settings.whatsapp;
        if (data.settings.location) restaurantLocation = data.settings.location;
        if (data.settings.delivery) delivery = data.settings.delivery;
        if (data.settings.hours) hoursSettings = data.settings.hours;
        if (data.settings.heroImage) {
          applyHeroImage(data.settings.heroImage);
          if (validImageURL(data.settings.heroImage)) heroImageURL.value = data.settings.heroImage;
        }
      }

      try { if (window.__cart) localStorage.setItem(CART_KEY, window.__cart); } catch {}
      cart = loadCart();
      refreshAll();
      updateOpenStatus();
      updateTimeSlots();
    } catch (err) {
      console.warn("Running with local fallback (server sync skipped):", err.message);
    }
  }

  // Helper to push full current state to SQLite when admin logs in for the first time
  async function seedIfEmpty() {
    try {
      const data = await api("/api/data");
      if (!data.products || data.products.length === 0) {
        for (const m of catalog.meal) {
          await saveProductToServer("meal", m);
        }
        for (const d of catalog.drink) {
          await saveProductToServer("drink", d);
        }
        for (const pr of promos) {
          await api("/api/promos", {
            method: "POST",
            body: JSON.stringify({ id: pr.code, title: pr.code, subtitle: String(pr.value), badge: pr.type, active: pr.active })
          });
        }
        for (const s of socials) {
          await api("/api/socials", {
            method: "POST",
            body: JSON.stringify({ id: s.id, platform: s.platform, handle: s.label, url: s.url })
          });
        }
        await api("/api/settings", {
          method: "POST",
          body: JSON.stringify({
            whatsapp: whatsappNumber,
            location: restaurantLocation,
            delivery: delivery,
            hours: hoursSettings
          })
        });
      }
    } catch (e) {
      console.error("Seed error:", e);
    }
  }

  async function saveProductToServer(kind, item) {
    const descWithBadge = (item.badge ? `[badge:${item.badge}] ` : "") + item.description;
    await api("/api/products", {
      method: "POST",
      body: JSON.stringify({
        id: item.id,
        name: item.name,
        category: `${kind}:${item.category || "other"}`,
        price: item.price,
        description: descWithBadge,
        image: item.image,
        available: item.available
      })
    });
  }

  // 2. Replace Admin Login with real server JWT authentication
  const oldLogin = $("adminLoginForm");
  if (oldLogin) {
    const newLogin = oldLogin.cloneNode(true);
    oldLogin.parentNode.replaceChild(newLogin, oldLogin);
    newLogin.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pw = $("adminPassword");
      try {
        const { token } = await api("/api/login", {
          method: "POST",
          body: JSON.stringify({ password: pw.value })
        });
        adminToken = token;
        sessionStorage.setItem("laBellaToken", token);
        isAdminLoggedIn = true;
        $("adminLogin").classList.add("hidden");
        $("adminDashboard").classList.remove("hidden");
        $("loginError").textContent = "";
        pw.value = "";
        await seedIfEmpty();
        renderAdminLists();
        fillDeliveryForm();
        fillHoursForm();
        fillLocationForm();
      } catch (err) {
        $("loginError").textContent = err.message || "Incorrect password.";
        pw.value = "";
        pw.focus();
      }
    });
  }

  const logoutBtn = $("logoutButton");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      adminToken = "";
      sessionStorage.removeItem("laBellaToken");
    });
  }

  // 3. Persist Product Add / Edit / Toggle / Delete to SQLite
  const origCommit = commit;
  commit = function (kind, mutate) {
    const prev = clone(catalog[kind]);
    const ok = origCommit(kind, mutate);
    if (!ok || !adminToken) return ok;

    const next = catalog[kind];
    (async () => {
      try {
        const deleted = prev.filter(p => !next.some(n => n.id === p.id));
        for (const d of deleted) {
          await api(`/api/products/${encodeURIComponent(d.id)}`, { method: "DELETE" });
        }
        for (const item of next) {
          const old = prev.find(p => p.id === item.id);
          if (!old || JSON.stringify(old) !== JSON.stringify(item)) {
            await saveProductToServer(kind, item);
          }
        }
      } catch (err) {
        console.error("Failed to save product change to server:", err);
      }
    })();
    return ok;
  };

  // 4. Persist Promo Codes to SQLite
  const origCommitPromos = commitPromos;
  commitPromos = function (mutate) {
    const prev = clone(promos);
    const ok = origCommitPromos(mutate);
    if (!ok || !adminToken) return ok;

    (async () => {
      try {
        const deleted = prev.filter(p => !promos.some(n => n.code === p.code));
        for (const d of deleted) {
          await api(`/api/promos/${encodeURIComponent(d.code)}`, { method: "DELETE" });
        }
        for (const pr of promos) {
          await api("/api/promos", {
            method: "POST",
            body: JSON.stringify({
              id: pr.code,
              title: pr.code,
              subtitle: String(pr.value),
              badge: pr.type,
              active: pr.active
            })
          });
        }
      } catch (err) {
        console.error("Failed to save promos to server:", err);
      }
    })();
    return ok;
  };

  // 5. Persist Social Links to SQLite
  const origCommitSocials = commitSocials;
  commitSocials = function (mutate) {
    const prev = clone(socials);
    const ok = origCommitSocials(mutate);
    if (!ok || !adminToken) return ok;

    (async () => {
      try {
        const deleted = prev.filter(s => !socials.some(n => n.id === s.id));
        for (const d of deleted) {
          await api(`/api/socials/${encodeURIComponent(d.id)}`, { method: "DELETE" });
        }
        for (const s of socials) {
          await api("/api/socials", {
            method: "POST",
            body: JSON.stringify({
              id: s.id,
              platform: s.platform,
              handle: s.label,
              url: s.url
            })
          });
        }
      } catch (err) {
        console.error("Failed to save socials to server:", err);
      }
    })();
    return ok;
  };

  // 6. Persist Settings (WhatsApp, Location, Delivery Fees, Opening Hours, Hero Image)
  const origApplyHours = applyHours;
  applyHours = function (next, successText) {
    origApplyHours(next, successText);
    if (adminToken) {
      api("/api/settings", { method: "POST", body: JSON.stringify({ hours: hoursSettings }) }).catch(console.error);
    }
  };

  const origApplyDelivery = applyDelivery;
  applyDelivery = function (next, successText) {
    origApplyDelivery(next, successText);
    if (adminToken) {
      api("/api/settings", { method: "POST", body: JSON.stringify({ delivery }) }).catch(console.error);
    }
  };

  $("locationForm")?.addEventListener("submit", () => {
    setTimeout(() => {
      if (adminToken) {
        api("/api/settings", { method: "POST", body: JSON.stringify({ location: restaurantLocation }) }).catch(console.error);
      }
    }, 50);
  });

  $("whatsappForm")?.addEventListener("submit", () => {
    setTimeout(() => {
      if (adminToken) {
        api("/api/settings", { method: "POST", body: JSON.stringify({ whatsapp: whatsappNumber }) }).catch(console.error);
      }
    }, 50);
  });

  $("saveHeroButton")?.addEventListener("click", () => {
    setTimeout(() => {
      if (!adminToken) return;
      const saved = localStorage.getItem(HERO_IMAGE_KEY) || "";
      if (saved) {
        api("/api/settings", { method: "POST", body: JSON.stringify({ heroImage: saved }) }).catch(console.error);
      }
    }, 400);
  });

  $("resetHeroButton")?.addEventListener("click", () => {
    setTimeout(() => {
      if (adminToken) {
        api("/api/settings", { method: "POST", body: JSON.stringify({ heroImage: "" }) }).catch(console.error);
      }
    }, 100);
  });

  // Run initial sync with SQLite backend
  syncFromServer();
})();
