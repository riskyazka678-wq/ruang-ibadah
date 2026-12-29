const CUSTOM_KEY = 'ruang_ibadah_sholawat_custom_v1';

export async function mountSholawatAndMarquee() {
  let cfg = { runningText: 'Ruang Ibadah Live • Sholawat Majelis', majelis: [] };
  try {
    const r = await fetch('./sholawat-data.json', { cache: 'no-store' });
    if (r.ok) cfg = await r.json();
  } catch (_) {}

  const topbar = document.querySelector('.topbar');
  if (topbar && !document.querySelector('.marquee-wrap')) {
    const wrap = document.createElement('div');
    wrap.className = 'marquee-wrap';
    wrap.innerHTML = `<div class="marquee-track">${cfg.runningText}</div>`;
    topbar.insertAdjacentElement('afterend', wrap);
  }

  const panel = document.querySelector('#tab-sholawat');
  if (!panel) return;

  const custom = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '{}');
  let activeId = cfg.majelis[0]?.id || 'azzahir';

  panel.innerHTML = `
    <div class="card sholawat-box">
      <h3>Audio Sholawat Majelis</h3>
      <div class="sholawat-chips" id="majelisChips"></div>
      <div class="sholawat-meta" id="majelisMeta"></div>
      <div id="trackRows"></div>
      <audio id="audioPlayer" controls preload="none" style="width:100%;margin-top:12px;"></audio>
      <div class="row" style="margin-top:12px;grid-template-columns:1fr 1.4fr auto;">
        <input id="trackTitle" placeholder="Judul sholawat" />
        <input id="trackUrl" placeholder="URL audio (.mp3 / stream)" />
        <button id="saveTrack" class="btn-primary" type="button">Tambah</button>
      </div>
    </div>
  `;

  const render = () => {
    const m = cfg.majelis.find((x) => x.id === activeId) || cfg.majelis[0];
    if (!m) return;
    const chips = panel.querySelector('#majelisChips');
    const meta = panel.querySelector('#majelisMeta');
    const rows = panel.querySelector('#trackRows');
    const audio = panel.querySelector('#audioPlayer');

    chips.innerHTML = cfg.majelis.map((x) =>
      `<button type="button" class="tab ${x.id === m.id ? 'active' : ''}" data-id="${x.id}">${x.nama}</button>`
    ).join('');
    meta.textContent = `${m.nama} • ${m.kota}`;

    const list = [...(m.tracks || []), ...(custom[m.id] || [])];
    rows.innerHTML = list.map((t, i) => `
      <div class="sholawat-item">
        <div>
          <strong>${i + 1}. ${t.judul}</strong>
          <div class="muted">${t.durasi || 'Audio'} ${t.url ? '' : '• Isi URL dulu'}</div>
        </div>
        <button type="button" class="btn-secondary play-t" data-url="${t.url || ''}" data-title="${t.judul}">Putar</button>
      </div>
    `).join('');

    chips.querySelectorAll('button').forEach((b) => {
      b.onclick = () => { activeId = b.dataset.id; render(); };
    });
    rows.querySelectorAll('.play-t').forEach((b) => {
      b.onclick = () => {
        if (!b.dataset.url) {
          meta.textContent = `Belum ada URL untuk "${b.dataset.title}" — tambahkan link di bawah.`;
          return;
        }
        audio.src = b.dataset.url;
        audio.play().catch(() => {});
        meta.textContent = `Memutar: ${b.dataset.title} (${m.nama})`;
      };
    });
  };

  panel.querySelector('#saveTrack').onclick = () => {
    const judul = panel.querySelector('#trackTitle').value.trim() || 'Sholawat Kustom';
    const url = panel.querySelector('#trackUrl').value.trim();
    if (!url) return;
    custom[activeId] = custom[activeId] || [];
    custom[activeId].push({ judul, durasi: 'Custom', url });
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
    panel.querySelector('#trackTitle').value = '';
    panel.querySelector('#trackUrl').value = '';
    render();
  };
  render();
}
