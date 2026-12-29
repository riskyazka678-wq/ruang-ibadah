const CUSTOM_KEY = 'ruang_ibadah_sholawat_custom_v1';

export async function mountSholawatAndMarquee() {
  let cfg = { runningText: 'Ruang Ibadah Live • Sholawat Majelis', majelis: [] };
  try {
    const r = await fetch('./sholawat-data.json', { cache: 'no-store' });
    if (r.ok) cfg = await r.json();
  } catch (_) {}

  const topbar = document.querySelector('.topbar');
  if (topbar && !document.querySelector('.marquee-wrap')) {
    const w = document.createElement('div');
    w.className = 'marquee-wrap';
    w.innerHTML = `<div class="marquee-track">${cfg.runningText}</div>`;
    topbar.insertAdjacentElement('afterend', w);
  }
cat <<'EOF' >> www/sholawat.js
  const panel = document.querySelector('#tab-sholawat');
  if (!panel) return;
  const custom = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '{}');
  let activeId = cfg.majelis[0]?.id || 'azzahir';
  let queue = [], qIdx = -1;

  panel.innerHTML = `<div class="card sholawat-box"><h3>Audio Sholawat Majelis</h3><div class="sholawat-chips" id="majelisChips"></div><div class="sholawat-meta" id="majelisMeta"></div><div id="trackRows"></div><audio id="audioPlayer" controls preload="none" style="width:100%;margin-top:12px;"></audio><div class="row" style="margin-top:12px;grid-template-columns:1fr 1.4fr auto;"><input id="trackTitle" placeholder="Judul sholawat" /><input id="trackUrl" placeholder="URL audio (.mp3 / stream)" /><button id="saveTrack" class="btn-primary" type="button">Tambah</button></div></div>`;
  const audio = panel.querySelector('#audioPlayer');
  const meta = panel.querySelector('#majelisMeta');
  const openExt = (u) => { const w = window.open(u, '_blank', 'noopener,noreferrer'); if (!w) location.href = u; };

  function playIndex(idx, mName) {
    const item = queue[idx];
    if (!item) return;
    if (!item.url) { meta.textContent = `Belum ada URL untuk "${item.judul}".`; return; }
    qIdx = idx;
    audio.src = item.url;
    audio.play().catch(() => { meta.textContent = `Gagal memutar "${item.judul}".`; });
    meta.textContent = `Memutar: ${item.judul} (${mName})`;
  }
  audio.addEventListener('ended', () => {
    const n = queue.findIndex((t, i) => i > qIdx && t.url);
    if (n !== -1) playIndex(n, 'Playlist');
  });
  const render = () => {
    const m = cfg.majelis.find((x) => x.id === activeId) || cfg.majelis[0];
    if (!m) return;
    const chips = panel.querySelector('#majelisChips');
    const rows = panel.querySelector('#trackRows');
    const qUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(m.searchQuery || m.nama + ' full album')}`;
    chips.innerHTML = cfg.majelis.map((x) => `<button type="button" class="tab ${x.id === m.id ? 'active' : ''}" data-id="${x.id}">${x.nama}</button>`).join('');
    meta.innerHTML = `${m.nama} • ${m.kota} — <button type="button" class="btn-ghost" id="searchAlbumBtn" style="height:30px;padding:0 10px;">Cari Full Album</button>`;
    queue = [...(m.tracks || []), ...(custom[m.id] || [])];
    rows.innerHTML = queue.map((t, i) => `<div class="sholawat-item"><div><strong>${i + 1}. ${t.judul}</strong><div class="muted">${t.durasi || 'Audio'} ${t.url ? '• Siap putar' : '• Perlu URL'}</div></div><button type="button" class="btn-secondary play-t" data-i="${i}">Putar</button></div>`).join('');
    panel.querySelector('#searchAlbumBtn').onclick = () => openExt(qUrl);
    chips.querySelectorAll('button').forEach((b) => { b.onclick = () => { activeId = b.dataset.id; render(); }; });
    rows.querySelectorAll('.play-t').forEach((b) => { b.onclick = () => playIndex(Number(b.dataset.i), m.nama); });
  };
  panel.querySelector('#saveTrack').onclick = () => {
    const judul = panel.querySelector('#trackTitle').value.trim() || 'Sholawat Kustom';
    const url = panel.querySelector('#trackUrl').value.trim();
    if (!url) return;
    custom[activeId] = custom[activeId] || [];
    custom[activeId].push({ judul, durasi: 'Custom', url });
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
    panel.querySelector('#trackTitle').value = ''; panel.querySelector('#trackUrl').value = '';
    render();
  };
  render();
}
