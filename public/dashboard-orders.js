const $ = id => document.getElementById(id);
const names = { delivery: "توصيل للمنزل", table: "طلبات الطاولة", reservation: "الحجوزات" };
const states = { new: "جديد", confirmed: "مؤكد", done: "منتهي", cancelled: "ملغى" };
let token = sessionStorage.getItem("lbStaff") || "", tab = "delivery", list = [], lastId = null, audio, signature = "", loading = false;
async function api(url, body) {
  const res = await fetch(url, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body && JSON.stringify(body) });
  const data = await res.json();
  if (res.status === 401) {
    token = ""; sessionStorage.removeItem("lbStaff");
    $("app").hidden = true; $("login-box").hidden = false; $("connection").hidden = true;
  }
  if (!res.ok) throw new Error(data.error || "تعذر الاتصال");
  return data;
}
function beep() {
  if (!audio || audio.state !== "running") return;
  const o = audio.createOscillator(), gain = audio.createGain();
  o.frequency.value = 660; gain.gain.value = .08;
  o.connect(gain); gain.connect(audio.destination); o.start(); o.stop(audio.currentTime + .25);
}
function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function draw() {
  $("new-count").textContent = list.filter(r => r.status === "new").length;
  $("confirmed-count").textContent = list.filter(r => r.status === "confirmed").length;
  $("total-count").textContent = list.length;
  $("tabs").replaceChildren(); $("list").replaceChildren();
  for (const [type, label] of Object.entries(names)) {
    const b = element("button", type === tab ? "on" : "", window.dashboardLanguage.t(label) + " (" + list.filter(r => r.type === type && r.status === "new").length + ")");
    b.type = "button"; b.setAttribute("aria-pressed", String(type === tab));
    b.onclick = () => { tab = type; draw(); };
    $("tabs").append(b);
  }
  $("list-title").textContent = names[tab];
  const filter = $("filter").value;
  const rows = list.filter(r => r.type === tab && (filter === "all" || r.status === filter));
  if (!rows.length) {
    $("list").append(element("p", "empty full", "لا توجد طلبات في هذا القسم حالياً."));
    return;
  }
  for (const r of rows) {
    const card = element("article", "request-card " + r.status);
    const head = element("div", "request-head");
    head.append(element("span", "request-id", "#" + r.id), element("span", "badge " + r.status, states[r.status] || r.status));
    const time = element("p", "request-time", new Date(r.created).toLocaleString(window.dashboardLanguage.locale));
    const details = element("div", "request-details", r.details);
    const actions = element("div", "actions");
    for (const [status, label] of Object.entries({ confirmed: "تأكيد", done: "إنهاء", cancelled: "إلغاء" })) {
      if (r.status === status) continue;
      const b = element("button", "btn small " + (status === "cancelled" ? "danger" : status === "done" ? "secondary" : ""), label);
      b.type = "button";
      b.onclick = async () => {
        b.disabled = true;
        try { await api("/api/requests/" + r.id, { status }); signature = ""; await load(); }
        catch (e) { $("msg").textContent = window.dashboardLanguage.t("خطأ") + ": " + e.message; b.disabled = false; }
      };
      actions.append(b);
    }
    card.append(head, time, details, actions); $("list").append(card);
  }
}
async function load() {
  if (!token || loading) return;
  loading = true;
  try {
    const data = await api("/api/requests");
    const newest = data[0]?.id || 0;
    if (lastId !== null && newest > lastId) beep();
    lastId = newest; list = data;
    const next = JSON.stringify(data);
    if (next !== signature) { signature = next; draw(); }
    $("msg").textContent = ""; $("login-box").hidden = true; $("app").hidden = false; $("connection").hidden = false;
  } catch (e) { $("msg").textContent = "خطأ: " + e.message; $("connection").hidden = true; }
  finally { loading = false; }
}
$("login").onsubmit = async e => {
  e.preventDefault();
  try {
    if (window.AudioContext) { audio = new AudioContext(); await audio.resume(); }
    token = (await api("/api/staff/login", { password: $("pw").value })).token;
    sessionStorage.setItem("lbStaff", token); $("pw").value = ""; await load();
  } catch (err) { $("msg").textContent = window.dashboardLanguage.t("خطأ") + ": " + err.message; }
};
document.addEventListener("click", () => {
  if (window.AudioContext && !audio) audio = new AudioContext();
  if (audio?.state === "suspended") audio.resume().catch(() => {});
}, { once: true });
$("filter").onchange = draw;
load(); setInterval(load, 5000);

document.addEventListener("dashboardlanguagechange", draw);
