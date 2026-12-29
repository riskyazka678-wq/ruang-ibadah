if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

const SHOLAWAT = [
  {
    id: "simtudduror",
    title: "Maulid Simtudduror (Pembuka & Inti)",
    note: "Karya Habib Ali bin Muhammad Al-Habsyi — dapat ditambah bait lanjutannya.",
    items: [
      { ar: "الْحَمْدُ لِلَّهِ الْقَوِيِّ سُلْطَانُهُ، الْوَاضِحِ بُرْهَانُهُ، الْعَظِيمِ شَأْنُهُ، الْمُتَعَالِي بُنْيَانُهُ", id: "Segala puji bagi Allah yang Maha Kuat kekuasaan-Nya dan jelas bukti-Nya." },
      { ar: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ، نُورِكَ السَّارِي وَمَدَدِكَ الْجَارِي", id: "Ya Allah, limpahkan sholawat, salam, dan berkah kepada Nabi Muhammad ﷺ." },
      { ar: "مَحَلُّ الْقِيَامِ: يَا نَبِي سَلَامٌ عَلَيْكَ، يَا رَسُولَ سَلَامٌ عَلَيْكَ، يَا حَبِيبَ سَلَامٌ عَلَيْكَ، صَلَوَاتُ اللَّهِ عَلَيْكَ", id: "Wahai Nabi, salam sejahtera atasmu; wahai Rasul, salam sejahtera atasmu." }
    ]
  },
  { id: "nariyah", title: "Sholawat Nariyah", note: "Memohon kelapangan urusan.", items: [{ ar: "اللَّهُمَّ صَلِّ صَلَاةً كَامِلَةً وَسَلِّمْ سَلَاةً تَامَّةً عَلَى نَبِيٍّ تَنْحَلُّ بِهِ الْعُقَدُ", id: "Ya Allah, limpahkan sholawat yang sempurna atas Nabi yang dengannya terurai segala ikatan." }] },
  { id: "ibrahimiyah", title: "Sholawat Ibrahimiyah", note: "Bacaan sholawat dalam tasyahud akhir.", items: [{ ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ", id: "Ya Allah, limpahkan sholawat atas Muhammad dan keluarganya sebagaimana atas Ibrahim." }] },
  { id: "asyghil", title: "Sholawat Al-Asyghil", note: "Perlindungan dari kezaliman.", items: [{ ar: "اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَأَشْغِلِ الظَّالِمِينَ بِالظَّالِمِينَ", id: "Ya Allah, limpahkan sholawat atas Nabi Muhammad dan sibukkan orang zalim dengan sesamanya." }] }
];

const DOA = [
  { title: "Doa Sebelum Makan", cat: "harian", ar: "اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ", id: "Ya Allah, berkahilah rezeki kami dan jagalah kami dari siksa neraka." },
  { title: "Doa Keluar Rumah", cat: "safar", ar: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", id: "Dengan nama Allah, aku bertawakal kepada Allah." },
  { title: "Sayyidul Istighfar", cat: "pagi", ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ", id: "Ya Allah, Engkaulah Tuhanku, tiada tuhan selain Engkau." }
];
const CHANNELS = [
  { name: "Makkah Live", url: "https://www.youtube.com/results?search_query=makkah+live+quran+tv" },
  { name: "Madinah Live", url: "https://www.youtube.com/results?search_query=madinah+live+quran+tv" },
  { name: "Tilawah & Kajian", url: "https://www.youtube.com/results?search_query=tilawah+al+quran+live" }
];
const FALLBACK = { Fajr: "04:35", Dhuhr: "11:58", Asr: "15:20", Maghrib: "18:08", Isha: "19:22" };
const ORDER = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const LABEL = { Fajr: "Subuh", Dhuhr: "Dzuhur", Asr: "Ashar", Maghrib: "Maghrib", Isha: "Isya" };

let timings = { ...FALLBACK }, nextSlotKey = "Fajr", snoozeUntil = 0, triggeredKey = "", activePrayerKey = "Dhuhr";
let arabicSize = 1.4, scrollTimer = null, toastTimer = null;

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add("hidden"), 2500);
}
function stopAutoScroll() {
  if (scrollTimer) { clearInterval(scrollTimer); scrollTimer = null; }
  const btn = document.getElementById("autoScrollBtn");
  if (btn) btn.textContent = "Auto-Scroll: OFF";
}
document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
  stopAutoScroll();
  document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
  document.querySelectorAll(".panel").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); document.getElementById("tab-" + b.dataset.tab).classList.add("active");
}));
const shSel = document.getElementById("sholawatSelect"), shBox = document.getElementById("sholawatBox");
shSel.innerHTML = SHOLAWAT.map((s) => `<option value="${s.id}">${s.title}</option>`).join("");
function renderSholawat() {
  const cur = SHOLAWAT.find((s) => s.id === shSel.value) || SHOLAWAT[0];
  shBox.innerHTML = `<p class="muted" style="margin-bottom:8px;">${cur.note}</p>` + cur.items.map((it, i) => `<div class="bait-item"><div class="arabic" style="font-size:${arabicSize}rem;">${it.ar}</div><div class="muted">${i + 1}. ${it.id}</div></div>`).join("");
}
shSel.addEventListener("change", () => { stopAutoScroll(); shBox.scrollTop = 0; renderSholawat(); });
document.getElementById("fontMinusBtn").addEventListener("click", () => { arabicSize = Math.max(1.05, +(arabicSize - 0.15).toFixed(2)); renderSholawat(); });
document.getElementById("fontPlusBtn").addEventListener("click", () => { arabicSize = Math.min(2.3, +(arabicSize + 0.15).toFixed(2)); renderSholawat(); });
document.getElementById("autoScrollBtn").addEventListener("click", (e) => {
  if (scrollTimer) return stopAutoScroll();
  scrollTimer = setInterval(() => { shBox.scrollTop += 1; if (shBox.scrollTop + shBox.clientHeight >= shBox.scrollHeight) shBox.scrollTop = 0; }, 45);
  e.target.textContent = "Auto-Scroll: ON";
});
renderSholawat();

const liveEl = document.getElementById("liveChannels");
if (liveEl) {
  liveEl.innerHTML = CHANNELS.map((c, i) => `<div class="channel-item"><div><strong>${c.name}</strong><div class="pill-live">● YOUTUBE LIVE</div></div><button type="button" class="btn-secondary live-open-btn" data-idx="${i}">Buka</button></div>`).join("");
  liveEl.querySelectorAll(".live-open-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ch = CHANNELS[Number(btn.dataset.idx)];
      if (!ch) return;
      const win = window.open(ch.url, "_blank", "noopener,noreferrer");
      if (!win) window.location.href = ch.url;
    });
  });
}

const surahSel = document.getElementById("surahSelect");
async function initQuran() {
  try {
    const j = await (await fetch("https://equran.id/api/v2/surat")).json();
    surahSel.innerHTML = (j.data || []).map((s) => `<option value="${s.nomor}">${s.nomor}. ${s.namaLatin}</option>`).join("");
  } catch { surahSel.innerHTML = `<option value="1">1. Al-Fatihah</option><option value="112">112. Al-Ikhlas</option>`; }
}
async function loadSurah() {
  const no = surahSel.value || 1, st = document.getElementById("quranStatus"), box = document.getElementById("ayatList");
  st.textContent = "Memuat ayat...";
  try {
    const j = await (await fetch(`https://equran.id/api/v2/surat/${no}`)).json();
    const ayats = j.data?.ayat || [];
    box.innerHTML = ayats.map((a) => `<div class="ayat-item"><div class="arabic">${a.teksArab}</div><div class="muted">${a.nomorAyat}. ${a.teksIndonesia}</div></div>`).join("");
    st.textContent = `${j.data.namaLatin} (${ayats.length} ayat)`;
  } catch { st.textContent = "Gagal memuat ayat."; }
}
document.getElementById("loadSurahBtn").addEventListener("click", loadSurah);
initQuran();

function renderDoa() {
  const q = document.getElementById("doaSearch").value.trim().toLowerCase(), cat = document.getElementById("doaCat").value;
  const list = DOA.filter((d) => (cat === "all" || d.cat === cat) && (d.title + d.id).toLowerCase().includes(q));
  document.getElementById("doaList").innerHTML = list.map((d) => `<div class="doa-item"><strong>${d.title}</strong><div class="arabic">${d.ar}</div><div class="muted">${d.id}</div></div>`).join("");
}
renderDoa();
document.getElementById("doaSearch").addEventListener("input", renderDoa);
document.getElementById("doaCat").addEventListener("change", renderDoa);

let count = Number(localStorage.getItem("tasbih_count") || 0);
const countEl = document.getElementById("tasbihCount"), targetEl = document.getElementById("tasbihTarget"), progEl = document.getElementById("tasbihProgress");
function syncTasbih() { localStorage.setItem("tasbih_count", String(count)); countEl.textContent = count; progEl.textContent = `${document.getElementById("tasbihPhrase").value}: ${count} / ${targetEl.value}`; }
syncTasbih();
document.getElementById("tasbihPlus").addEventListener("click", () => { count++; if (navigator.vibrate) navigator.vibrate(25); syncTasbih(); });
document.getElementById("tasbihReset").addEventListener("click", () => { count = 0; syncTasbih(); });
targetEl.addEventListener("change", syncTasbih); document.getElementById("tasbihPhrase").addEventListener("change", syncTasbih);

const todayKey = () => "sholat_" + new Date().toISOString().slice(0, 10);
const getDone = () => { try { return JSON.parse(localStorage.getItem(todayKey()) || "{}"); } catch { return {}; } };
function renderChecklist() {
  const done = getDone(), box = document.getElementById("checklistBox");
  box.innerHTML = ORDER.map((k) => `<button class="check-btn ${done[k] ? "done" : ""}" data-k="${k}" type="button">${done[k] ? "✓ " : "○ "}${LABEL[k]}</button>`).join("");
  box.querySelectorAll(".check-btn").forEach((b) => b.addEventListener("click", () => { const m = getDone(); m[b.dataset.k] = !m[b.dataset.k]; localStorage.setItem(todayKey(), JSON.stringify(m)); renderChecklist(); }));
}
renderChecklist();
document.getElementById("resetChecklistBtn").addEventListener("click", () => { localStorage.removeItem(todayKey()); renderChecklist(); });

document.getElementById("hitungZakatBtn").addEventListener("click", () => {
  const aset = Number(document.getElementById("asetInput").value || 0), nishab = Number(document.getElementById("nishabInput").value || 0);
  document.getElementById("zakatResult").textContent = aset <= 0 ? "Masukkan aset." : aset < nishab ? "Belum mencapai nishab." : `Zakat Maal: Rp ${Math.round(aset * 0.025).toLocaleString("id-ID")}`;
});
document.getElementById("hitungFitrahBtn").addEventListener("click", () => {
  const jiwa = Math.max(1, Number(document.getElementById("jiwaInput").value || 1)), tarif = Math.max(0, Number(document.getElementById("tarifFitrahInput").value || 0));
  document.getElementById("fitrahResult").textContent = `Zakat Fitrah (${jiwa} jiwa): Rp ${(jiwa * tarif).toLocaleString("id-ID")}`;
});
function calcQibla(lat, lon) {
  const r = (d) => (d * Math.PI) / 180, d = (x) => (x * 180) / Math.PI;
  const y = Math.sin(r(39.8262 - lon)) * Math.cos(r(21.4225));
  const x = Math.cos(r(lat)) * Math.sin(r(21.4225)) - Math.sin(r(lat)) * Math.cos(r(21.4225)) * Math.cos(r(39.8262 - lon));
  return (d(Math.atan2(y, x)) + 360) % 360;
}
let qiblaDeg = calcQibla(-6.8694, 109.1402);
const setNeedle = (h) => { document.getElementById("qiblaNeedle").style.transform = `rotate(${(qiblaDeg - h + 360) % 360}deg)`; };
setNeedle(0);
document.getElementById("manualHeading").addEventListener("input", (e) => setNeedle(Number(e.target.value || 0)));
document.getElementById("enableCompassBtn").addEventListener("click", async () => {
  try {
    if (typeof DeviceOrientationEvent?.requestPermission === "function") await DeviceOrientationEvent.requestPermission();
    window.addEventListener("deviceorientationabsolute", (ev) => { if (typeof ev.alpha === "number") setNeedle(360 - ev.alpha); }, true);
    document.getElementById("qiblaInfo").textContent = `Kiblat ~${qiblaDeg.toFixed(1)}° (kompas aktif).`;
  } catch { document.getElementById("qiblaInfo").textContent = "Pakai simulasi derajat jika sensor tidak aktif."; }
});

function renderJadwal() { document.getElementById("jadwalGrid").innerHTML = ORDER.map((k) => `<div class="slot ${k === nextSlotKey ? "next" : ""}"><span class="muted">${LABEL[k]}</span><strong>${(timings[k] || "--:--").slice(0, 5)}</strong></div>`).join(""); }
async function fetchJadwal(coords = null) {
  const st = document.getElementById("jadwalStatus");
  try {
    const url = coords ? `https://api.aladhan.com/v1/timings?latitude=${coords.latitude}&longitude=${coords.longitude}&method=20` : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(document.getElementById("cityInput").value.trim() || "Tegal")}&country=${encodeURIComponent(document.getElementById("countryInput").value.trim() || "Indonesia")}&method=20`;
    const j = await (await fetch(url)).json();
    if (j?.data?.timings) { timings = j.data.timings; localStorage.setItem("cached_timings", JSON.stringify(timings)); st.textContent = "Jadwal live diperbarui."; }
  } catch { const c = localStorage.getItem("cached_timings"); if (c) timings = JSON.parse(c); st.textContent = "Mode cadangan/offline."; }
  renderJadwal();
}
document.getElementById("loadJadwalBtn").addEventListener("click", () => fetchJadwal());
document.getElementById("gpsBtn").addEventListener("click", () => navigator.geolocation?.getCurrentPosition((p) => { qiblaDeg = calcQibla(p.coords.latitude, p.coords.longitude); document.getElementById("qiblaInfo").textContent = `Kiblat ~${qiblaDeg.toFixed(1)}° (GPS).`; fetchJadwal(p.coords); }));
fetchJadwal();

document.getElementById("notifBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) return showToast("Notifikasi tidak didukung.");
  showToast((await Notification.requestPermission()) === "granted" ? "Notifikasi aktif." : "Notifikasi ditolak.");
});
function playBeep() { try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(); o.frequency.value = 528; o.connect(c.destination); o.start(); setTimeout(() => { o.stop(); c.close(); }, 600); } catch {} }
document.getElementById("playBeepBtn").addEventListener("click", playBeep);

const lockEl = document.getElementById("prayerLock");
function openLock(k) {
  if (Date.now() < snoozeUntil) return;
  activePrayerKey = k;
  document.getElementById("lockTitle").textContent = `Masuk Waktu ${LABEL[k]}`;
  lockEl.classList.remove("hidden");
  if (Notification.permission === "granted") new Notification("Waktu Sholat Tiba", { body: `Saatnya ${LABEL[k]}` });
}
document.getElementById("testLockBtn").addEventListener("click", () => openLock("Dhuhr"));
document.getElementById("snoozeBtn").addEventListener("click", () => { snoozeUntil = Date.now() + 300000; lockEl.classList.add("hidden"); showToast("Ditunda 5 menit."); });
document.getElementById("donePrayBtn").addEventListener("click", () => { const m = getDone(); m[activePrayerKey] = true; localStorage.setItem(todayKey(), JSON.stringify(m)); renderChecklist(); lockEl.classList.add("hidden"); showToast("Tercatat di Mutabaah."); });

setInterval(() => {
  const now = new Date(), hh = String(now.getHours()).padStart(2, "0"), mm = String(now.getMinutes()).padStart(2, "0"), ss = String(now.getSeconds()).padStart(2, "0");
  document.getElementById("clockInfo").textContent = `${hh}:${mm}:${ss}`;
  const secNow = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  let found = null;
  for (const k of ORDER) { const [h, m] = (timings[k] || "00:00").slice(0, 5).split(":").map(Number); const s = h * 3600 + m * 60; if (s > secNow) { found = { k, d: s - secNow }; break; } }
  if (!found) { const [h, m] = (timings.Fajr || "04:35").slice(0, 5).split(":").map(Number); found = { k: "Fajr", d: 86400 - secNow + h * 3600 + m * 60 }; }
  nextSlotKey = found.k;
  const dh = String(Math.floor(found.d / 3600)).padStart(2, "0"), dm = String(Math.floor((found.d % 3600) / 60)).padStart(2, "0"), ds = String(found.d % 60).padStart(2, "0");
  document.getElementById("countdownInfo").textContent = `Menuju ${LABEL[found.k]}: ${dh}:${dm}:${ds}`;
  const cur = `${hh}:${mm}`;
  for (const k of ORDER) { const t = (timings[k] || "").slice(0, 5), key = `${now.toDateString()}-${k}`; if (t === cur && triggeredKey !== key) { triggeredKey = key; openLock(k); } }
}, 1000);
