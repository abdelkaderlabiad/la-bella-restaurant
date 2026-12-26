
const dayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
let hours;
const $ = id => document.getElementById(id);
let token = sessionStorage.getItem("lbAdmin") || "";
async function api(url, body, method = body ? "POST" : "GET") {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (res.status === 401) { $("app").hidden = true; $("login").hidden = false; }
  if (!res.ok) throw new Error(data.error);
  return data;
}
const run = async fn => { try { $("msg").textContent = ""; await fn(); } catch (e) { $("msg").textContent = window.dashboardLanguage.t("خطأ") + ": " + e.message; } };
function card(box, text, actions, status) {
  const row = document.createElement("div");
  row.className = "item-row";
  const label = document.createElement("span");
  label.className = "item-text"; const value = document.createElement("span"); value.dataset.noTranslate = ""; value.textContent = text; label.append(value); if (status) { const badge = document.createElement("span"); badge.className = "badge"; badge.textContent = status; label.append(" ", badge); } row.append(label);
  const controls = document.createElement("div"); controls.className = "actions";
  for (const [label, fn] of actions) {
    const button = document.createElement("button");
    button.className = "btn small " + (label === "حذف" ? "danger" : "secondary");
    button.type = "button"; button.textContent = label; button.onclick = () => run(fn);
    controls.append(button);
  }
  row.append(controls); $(box).append(row);
}
const del = url => async () => { if (confirm(window.dashboardLanguage.t("حذف؟"))) { await api(url, null, "DELETE"); await load(); } };
async function load() {
  const d = await api("/api/admin/data");
  $("login").hidden = true; $("app").hidden = false;
  ["products", "promos", "socials"].forEach(i => $(i).textContent = "");
  d.products.forEach(p => card("products", `${p.name} — ${p.price} DA`, [
    ["تعديل", () => { for (const k in p) if ($("product").elements[k]) $("product").elements[k].value = p[k] ?? ""; $("product").scrollIntoView(); }],
    ["حذف", del("/api/products/" + encodeURIComponent(p.id))]], p.available ? "متوفر" : "غير متوفر"));
  d.promos.forEach(p => card("promos", `${p.title} — ${p.subtitle}%`, [["حذف", del("/api/promos/" + encodeURIComponent(p.id))]]));
  d.socials.forEach(s => card("socials", `${s.platform} — ${s.url}`, [
    ["تعديل", () => { for (const k in s) if ($("social").elements[k]) $("social").elements[k].value = s[k] ?? ""; }],
    ["حذف", del("/api/socials/" + encodeURIComponent(s.id))]]));
  for (const id of ["products", "promos", "socials"]) {
    if (!$(id).children.length) { const empty = document.createElement("p"); empty.className = "empty"; empty.textContent = "لا توجد عناصر حتى الآن"; $(id).append(empty); }
  }
  hours = d.hours || { slotMinutes: 60, lastBookingBefore: 60, days: dayNames.map(() => ({ closed: false, periods: [{ open: "12:00", close: "22:00" }] })) };
  $("days").innerHTML = hours.days.map((day, i) => `<div class="day-row"><strong>${dayNames[i]}</strong> <label><input type="checkbox" name="closed${i}" ${day.closed ? "checked" : ""}>مغلق</label> <label class="field">من <input type="time" name="open${i}" required></label><label class="field">إلى <input type="time" name="close${i}" required></label></div>`).join("");
  hours.days.forEach((day, i) => { const p = day.periods[0] || { open: "12:00", close: "22:00" }; $("hours").elements["open" + i].value = p.open; $("hours").elements["close" + i].value = p.close; });
}
function onSubmit(id, fn) {
  $(id).onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); run(async () => { await fn(v); e.target.reset(); e.target.querySelectorAll("[type=hidden]").forEach(i => i.value = ""); await load(); }); };
}
$("hours").onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements;
  hours.days = hours.days.map((day, i) => ({ closed: f["closed" + i].checked, periods: [{ open: f["open" + i].value, close: f["close" + i].value }, ...day.periods.slice(1)] }));
  run(async () => { await api("/api/settings", { hours }); await load(); $("msg").textContent = "تم الحفظ";  });
};
$("login").onsubmit = e => { e.preventDefault(); run(async () => { token = (await api("/api/login", { password: $("pw").value })).token; sessionStorage.setItem("lbAdmin", token); $("pw").value = ""; await load(); }); };
onSubmit("product", v => api("/api/products", { ...v, available: v.available === "1" }));
onSubmit("promo", v => api("/api/promos", { id: v.code, title: v.code, subtitle: v.value, badge: "percent" }));
onSubmit("social", v => api("/api/socials", v));
onSubmit("wa", v => api("/api/settings", v));
$("refresh").onclick = () => run(load);
$("product").onreset = e => e.target.querySelectorAll("[type=hidden]").forEach(i => i.value = "");
$("social").onreset = $("product").onreset;
if (token) run(load);


