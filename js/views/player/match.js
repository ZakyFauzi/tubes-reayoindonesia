import { store, formatShortDate } from '../../data/store.js';
import { esc, statusBadge, renderPlayerShell, openModal, closeModal, showToast } from '../../components/ui.js';

// M13 — Tantangan Sparring
export function renderSparringScreen(root) {
  let tab = 'masuk'; // masuk | terkirim

  function draw() {
    const incoming = store.state.sparringList.filter((s) => s.arah === 'masuk');
    const sent = store.state.sparringList.filter((s) => s.arah === 'terkirim');
    const list = tab === 'masuk' ? incoming : sent;

    const contentHtml = `
      <div>
        <h2 class="t-section-title">Lawan baru, semangat baru.</h2>
        <p class="t-secondary">${esc(store.state.club.namaKlub)} · Manajer tim</p>
      </div>

      <div class="tabs">
        <button type="button" class="tab-btn ${tab === 'masuk' ? 'is-active' : ''}" data-sp-tab="masuk">Masuk (${incoming.length})</button>
        <button type="button" class="tab-btn ${tab === 'terkirim' ? 'is-active' : ''}" data-sp-tab="terkirim">Terkirim (${sent.length})</button>
      </div>

      <div class="grid-2">
        ${list
          .map(
            (sp) => `
          <article class="card" style="display:flex;flex-direction:column;gap:12px;">
            <div>${statusBadge(sp.status)}</div>
            <div>
              <h3 style="font-size:24px;line-height:30px;font-weight:700;">${esc(sp.lawan)}</h3>
              <p class="t-secondary">${sp.arah === 'masuk' ? `Mengajak ${esc(store.state.club.namaKlub)} bertanding` : `Menunggu konfirmasi ${esc(sp.lawan)}`}</p>
            </div>
            <hr class="divider" style="margin:2px 0;" />
            <div class="kv-list">
              <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Tanggal</span><span class="kv-val">${formatShortDate(sp.tanggal)}</span></div>
              <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Waktu</span><span class="kv-val">${esc(sp.waktu)} WIB</span></div>
              <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Venue</span><span class="kv-val">${esc(sp.venue)}</span></div>
            </div>
            <p class="t-secondary" style="font-style:italic;">“${esc(sp.catatan)}”</p>

            ${
              sp.arah === 'masuk' && sp.status === 'Menunggu respons'
                ? `
              <button type="button" class="btn btn-primary btn-full" data-sp-accept="${sp.sparringID}">Terima &amp; buka chat</button>
              <button type="button" class="btn btn-outline btn-full" data-sp-decline="${sp.sparringID}">Tolak tantangan</button>
            `
                : sp.status === 'Diterima'
                ? `<a href="#/m14" class="btn btn-primary btn-full">Buka chat &amp; papan taktik</a>`
                : ''
            }
          </article>
        `
          )
          .join('')}
      </div>

      <button type="button" class="btn btn-outline btn-full" id="btn-new-sparring">Ajukan tantangan baru</button>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Tantangan sparring',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m09',
      contentHtml,
    });

    root.querySelectorAll('[data-sp-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.spTab;
        draw();
      });
    });

    root.querySelectorAll('[data-sp-accept]').forEach((b) => {
      b.addEventListener('click', () => {
        store.respondSparring(b.dataset.spAccept, 'Diterima');
        showToast('Tantangan diterima! Ruang chat & taktik dibuka.', 'success');
        window.location.hash = '#/m14';
      });
    });

    root.querySelectorAll('[data-sp-decline]').forEach((b) => {
      b.addEventListener('click', () => {
        store.respondSparring(b.dataset.spDecline, 'Ditolak');
        showToast('Tantangan sparring ditolak.', 'waiting');
        draw();
      });
    });

    root.querySelector('#btn-new-sparring')?.addEventListener('click', () => {
      openModal({
        title: 'Ajukan tantangan sparring',
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="field">
              <label class="field-label" for="ns-lawan">Nama klub lawan</label>
              <input id="ns-lawan" class="input" placeholder="Contoh: PUSAKA FC" />
            </div>
            <div class="grid-2-always">
              <div class="field">
                <label class="field-label" for="ns-tgl">Tanggal</label>
                <input id="ns-tgl" class="input" type="date" value="2026-12-05" />
              </div>
              <div class="field">
                <label class="field-label" for="ns-jam">Jam</label>
                <input id="ns-jam" class="input" value="19.00–20.00" />
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="ns-venue">Venue usulan</label>
              <input id="ns-venue" class="input" value="Arena Cendana Bandung" />
            </div>
            <div class="field">
              <label class="field-label" for="ns-note">Pesan tantangan</label>
              <input id="ns-note" class="input" value="Yuk sparring persahabatan!" />
            </div>
          </div>
        `,
        actionsHtml: `<button type="button" class="btn btn-primary btn-full" id="ns-send">Kirim tantangan</button>`,
        onMount: (ov) => {
          ov.querySelector('#ns-send')?.addEventListener('click', () => {
            const res = store.createSparring({
              lawan: ov.querySelector('#ns-lawan').value,
              tanggal: ov.querySelector('#ns-tgl').value,
              waktu: ov.querySelector('#ns-jam').value,
              venue: ov.querySelector('#ns-venue').value,
              catatan: ov.querySelector('#ns-note').value,
            });
            if (!res.ok) return showToast(res.error, 'error');
            closeModal();
            tab = 'terkirim';
            showToast(`Tantangan ke ${res.sparring.lawan} terkirim!`, 'success');
            draw();
          });
        },
      });
    });
  }

  draw();
}

// M14 — Chat Pertandingan
export function renderMatchChatScreen(root) {
  function draw() {
    const msgs = store.state.chatMessages;

    const contentHtml = `
      <section class="card" style="display:flex;flex-direction:column;gap:6px;">
        <div><span class="badge badge-success">✓ Sparring diterima</span></div>
        <h2 class="t-card-title">${esc(store.state.club.namaKlub)} × Garuda FC</h2>
        <p class="t-meta">27 Nov 2026 · 19.00–20.00 WIB · Arena Cendana Bandung</p>
      </section>

      <div class="chat-list">
        ${msgs
          .map(
            (m) => `
          <div class="chat-bubble ${m.isMine ? 'is-mine' : 'is-opponent'}">
            <div class="chat-sender ${m.isMine ? 't-brand' : 't-success'}">${esc(m.pengirim)}</div>
            <p>${esc(m.teks)}</p>
            ${
              m.tacticCard
                ? `
              <a href="#/m15" class="card-subtle card-interactive" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                  <span class="badge badge-brand">Formasi dibagikan</span>
                  <div class="t-label" style="margin-top:4px;">${esc(m.tacticCard.namaFormasi)} (${esc(m.tacticCard.skema)})</div>
                  <div class="t-meta">Ketuk untuk membuka di papan taktik ›</div>
                </div>
                <span style="font-size:20px;color:var(--pitch-green);">⚽</span>
              </a>
            `
                : ''
            }
            <div class="t-meta">${esc(m.waktu)}${m.status ? ` · ${esc(m.status)}` : ''}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="grid-2">
        <a href="#/m15" class="btn btn-primary btn-full">Buka papan taktik</a>
        <a href="#/m16" class="btn btn-outline btn-full">Selesai laga · Isi skor</a>
      </div>

      <form id="chat-send-form" class="card" style="display:flex;gap:10px;align-items:center;">
        <input id="chat-input" class="input" placeholder="Ketik pesan pertandingan..." style="flex:1;" />
        <button type="submit" class="btn btn-primary">Kirim</button>
      </form>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Chat pertandingan',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m13',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#chat-send-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = root.querySelector('#chat-input').value.trim();
      if (!val) return;
      store.sendChatMessage(val);
      draw();
    });
  }

  draw();
}

// M15 — Papan Taktik Digital (Interactive Drag & Drop!)
export function renderTacticsBoardScreen(root) {
  let activeFormationID = store.state.formations[0]?.formasiID || 100;
  let workingPlayers = JSON.parse(JSON.stringify(store.state.formations[0]?.pemain || []));
  let selectedNo = 10;
  let savedBanner = false;

  function loadFormation(id) {
    const f = store.state.formations.find((x) => x.formasiID === Number(id)) || store.state.formations[0];
    activeFormationID = f.formasiID;
    workingPlayers = JSON.parse(JSON.stringify(f.pemain));
    selectedNo = workingPlayers.find((p) => p.no === 10)?.no || workingPlayers[0]?.no || 1;
    savedBanner = false;
  }

  function draw() {
    const formation = store.state.formations.find((x) => x.formasiID === activeFormationID) || store.state.formations[0];

    const contentHtml = `
      <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:10px;">
        <div>
          <h2 class="t-page-title">${esc(formation.namaFormasi)}</h2>
          <p class="t-secondary">${esc(formation.tim)} · Skema ${esc(formation.skema)}</p>
        </div>
        <select id="tactic-select" class="select-brand" aria-label="Pilih formasi tersimpan">
          ${store.state.formations
            .map((f) => `<option value="${f.formasiID}" ${f.formasiID === activeFormationID ? 'selected' : ''}>${esc(f.namaFormasi)} (${esc(f.skema)})</option>`)
            .join('')}
        </select>
      </div>

      ${
        savedBanner
          ? `
        <div class="alert alert-success">
          <span class="alert-title">✓ Formasi tersimpan</span>
          <span>Koordinat pemain disimpan ke JSON formasi taktik dan siap dibagikan ke chat pertandingan.</span>
        </div>
      `
          : ''
      }

      <div class="grid-2" style="align-items:start;">
        <div class="pitch-board" id="pitch-board" aria-label="Papan taktik interaktif">
          <svg class="pitch-svg" viewBox="0 0 360 380" preserveAspectRatio="none">
            <rect x="14" y="14" width="332" height="352" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="1.5" />
            <line x1="14" y1="190" x2="346" y2="190" stroke="rgba(255,255,255,0.72)" stroke-width="1.5" />
            <circle cx="180" cy="190" r="36" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="1.5" />
            <rect x="112" y="14" width="136" height="44" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.2" />
            <rect x="112" y="322" width="136" height="44" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.2" />
          </svg>
          ${workingPlayers
            .map(
              (p) => `
            <div class="pitch-token ${p.no === selectedNo ? 'is-selected' : ''}" data-player-no="${p.no}" style="left:${p.x}%;top:${p.y}%;" role="button" tabindex="0" aria-label="Pemain ${p.no} ${esc(p.pos)}">
              <span>${p.no}</span>
              <span class="pitch-token-pos">${esc(p.nama || p.pos)}</span>
            </div>
          `
            )
            .join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="card">
            <p class="t-card-title">Geser pemain langsung di lapangan</p>
            <p class="t-meta" style="margin-top:4px;">Seret (drag) token pemain mana pun dengan mouse atau sentuhan jari. Pemain terpilih saat ini: <strong>#${selectedNo}</strong>.</p>
          </div>

          <button type="button" class="btn btn-outline btn-full" id="btn-move-10-right">Pindah pemain 10 ke kanan</button>
          <button type="button" class="btn btn-primary btn-full" id="btn-save-tactic">Simpan formasi</button>
          <button type="button" class="btn btn-secondary btn-full" id="btn-share-tactic">Bagikan ke chat pertandingan</button>
          <button type="button" class="btn btn-neutral btn-full" id="btn-reset-tactic">Batalkan perubahan</button>
        </div>
      </div>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Papan taktik',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m14',
      contentHtml,
    });

    // Wire real pointer drag-and-drop on pitch tokens!
    const board = root.querySelector('#pitch-board');
    let draggingNo = null;

    const updateTokenPos = (clientX, clientY) => {
      if (draggingNo === null || !board) return;
      const rect = board.getBoundingClientRect();
      const x = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100));
      const y = Math.max(10, Math.min(90, ((clientY - rect.top) / rect.height) * 100));
      const player = workingPlayers.find((p) => p.no === draggingNo);
      if (player) {
        player.x = Math.round(x);
        player.y = Math.round(y);
        const tokenEl = board.querySelector(`[data-player-no="${draggingNo}"]`);
        if (tokenEl) {
          tokenEl.style.left = `${player.x}%`;
          tokenEl.style.top = `${player.y}%`;
        }
      }
    };

    board?.querySelectorAll('[data-player-no]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        draggingNo = Number(el.dataset.playerNo);
        selectedNo = draggingNo;
        board.querySelectorAll('.pitch-token').forEach((t) => t.classList.remove('is-selected'));
        el.classList.add('is-selected');
        el.setPointerCapture?.(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        if (draggingNo === Number(el.dataset.playerNo)) {
          updateTokenPos(e.clientX, e.clientY);
        }
      });
      el.addEventListener('pointerup', () => {
        draggingNo = null;
      });
    });

    root.querySelector('#tactic-select')?.addEventListener('change', (e) => {
      loadFormation(e.target.value);
      draw();
    });

    root.querySelector('#btn-move-10-right')?.addEventListener('click', () => {
      const p10 = workingPlayers.find((p) => p.no === 10) || workingPlayers[0];
      if (p10) {
        p10.x = 74;
        p10.y = 32;
        selectedNo = p10.no;
        showToast(`Pemain #${p10.no} digeser ke sisi kanan untuk membuka ruang!`, 'success');
        draw();
      }
    });

    root.querySelector('#btn-save-tactic')?.addEventListener('click', () => {
      store.saveFormation(activeFormationID, JSON.parse(JSON.stringify(workingPlayers)));
      savedBanner = true;
      showToast('Formasi taktik berhasil disimpan!', 'success');
      draw();
    });

    root.querySelector('#btn-share-tactic')?.addEventListener('click', () => {
      const saved = store.saveFormation(activeFormationID, JSON.parse(JSON.stringify(workingPlayers)));
      store.sendChatMessage(`Formasi "${saved.namaFormasi}" (${saved.skema}) telah diperbarui dan siap digunakan!`, {
        formasiID: saved.formasiID,
        namaFormasi: saved.namaFormasi,
        skema: saved.skema,
      });
      showToast('Kartu formasi dibagikan ke chat pertandingan!', 'success');
      window.location.hash = '#/m14';
    });

    root.querySelector('#btn-reset-tactic')?.addEventListener('click', () => {
      loadFormation(activeFormationID);
      showToast('Posisi pemain dikembalikan ke versi tersimpan.');
      draw();
    });
  }

  draw();
}

// M16 — Gametime (Skor & Statistik Pertandingan)
export function renderGametimeScreen(root) {
  let draft = { ...store.state.gametime };
  let step = 'edit'; // edit | confirm

  function draw() {
    const contentHtml =
      step === 'edit'
        ? `
      <div>
        <span class="badge ${draft.confirmed ? 'badge-success' : 'badge-waiting'}">
          ${draft.confirmed ? '✓ Hasil sudah dikonfirmasi' : 'Hasil belum dikonfirmasi'}
        </span>
        <h2 class="t-page-title" style="margin-top:8px;">Catat hasil pertandingan</h2>
        <p class="t-secondary">${esc(draft.tanggal)} · ${esc(draft.jenis)}</p>
      </div>

      <section class="card" style="display:flex;flex-direction:column;gap:16px;">
        <div class="scoreboard">
          <div style="text-align:center;">
            <div class="t-label">${esc(draft.timA)}</div>
            <div class="score-num t-brand">${draft.skorA}</div>
            <div class="stepper" style="margin-top:6px;">
              <button type="button" class="stepper-btn" data-step="skorA:-1">−</button>
              <button type="button" class="stepper-btn" data-step="skorA:1">+</button>
            </div>
          </div>
          <span style="font-size:22px;font-weight:700;color:var(--text-secondary);">×</span>
          <div style="text-align:center;">
            <div class="t-label">${esc(draft.timB)}</div>
            <div class="score-num">${draft.skorB}</div>
            <div class="stepper" style="margin-top:6px;">
              <button type="button" class="stepper-btn" data-step="skorB:-1">−</button>
              <button type="button" class="stepper-btn" data-step="skorB:1">+</button>
            </div>
          </div>
        </div>

        <hr class="divider" />

        <div class="kv-list">
          ${[
            ['golDita', 'Gol Dita Pramesti'],
            ['assistDita', 'Assist Dita'],
            ['kartuKuning', 'Kartu kuning'],
          ]
            .map(
              ([key, label]) => `
            <div class="kv-row">
              <span class="kv-key">${label}</span>
              <div class="stepper">
                <button type="button" class="stepper-btn" data-step="${key}:-1">−</button>
                <span style="min-width:24px;text-align:center;font-weight:600;">${draft[key]}</span>
                <button type="button" class="stepper-btn" data-step="${key}:1">+</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <p class="t-meta">Skor dan statistik menggunakan bilangan bulat ≥ 0.</p>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="t-card-title">Ringkasan Dita Pramesti</div>
        <p class="t-secondary">${draft.golDita} gol · ${draft.assistDita} assist · ${draft.kartuKuning} kartu</p>
        <button type="button" class="btn btn-primary btn-full" id="btn-gt-review">Tinjau &amp; konfirmasi hasil</button>
        <a href="#/m17" class="btn btn-outline btn-full">Lihat leaderboard saat ini</a>
      </section>
    `
        : `
      <section class="card card-lg" style="display:flex;flex-direction:column;gap:16px;">
        <span class="badge badge-waiting" style="align-self:flex-start;">Konfirmasi akhir</span>
        <h2 class="t-section-title">Konfirmasi skor ${esc(draft.timA)} ${draft.skorA}–${draft.skorB} ${esc(draft.timB)}?</h2>
        <p class="t-secondary">Setelah dikonfirmasi, poin klasemen tim dan statistik gol pemain di Leaderboard akan langsung diperbarui.</p>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-key">Skor akhir</span><span class="kv-val">${draft.skorA} – ${draft.skorB}</span></div>
          <div class="kv-row"><span class="kv-key">Statistik Dita</span><span class="kv-val">${draft.golDita} gol · ${draft.assistDita} assist</span></div>
        </div>
        <button type="button" class="btn btn-primary btn-full" id="btn-gt-confirm">Konfirmasi &amp; lihat klasemen</button>
        <button type="button" class="btn btn-outline btn-full" id="btn-gt-back">Perbaiki nilai</button>
      </section>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Gametime',
      activeTab: 'aktivitas',
      showBack: true,
      backHash: '#/m14',
      narrow: true,
      contentHtml,
    });

    root.querySelectorAll('[data-step]').forEach((b) => {
      b.addEventListener('click', () => {
        const [k, delta] = b.dataset.step.split(':');
        draft[k] = Math.max(0, (draft[k] || 0) + Number(delta));
        draw();
      });
    });

    root.querySelector('#btn-gt-review')?.addEventListener('click', () => {
      step = 'confirm';
      draw();
    });

    root.querySelector('#btn-gt-back')?.addEventListener('click', () => {
      step = 'edit';
      draw();
    });

    root.querySelector('#btn-gt-confirm')?.addEventListener('click', () => {
      store.confirmGametime(draft);
      showToast('Hasil pertandingan disimpan & klasemen diperbarui!', 'success');
      window.location.hash = '#/m17';
    });
  }

  draw();
}

// M17 — Leaderboard & Statistik
export function renderLeaderboardScreen(root) {
  let tab = 'tim'; // tim | pemain | gol

  function draw() {
    const teams = store.state.leaderboardTeams;
    const players = [...store.state.leaderboardPlayers].sort((a, b) =>
      tab === 'gol' ? b.gol - a.gol : b.rating - a.rating
    );
    const gt = store.state.gametime;

    const contentHtml = `
      <div>
        <h2 class="t-page-title">Peringkat komunitas</h2>
        <p class="t-secondary">Bandung · Futsal · November 2026</p>
      </div>

      <div class="tabs">
        <button type="button" class="tab-btn ${tab === 'tim' ? 'is-active' : ''}" data-lb-tab="tim">Tim</button>
        <button type="button" class="tab-btn ${tab === 'pemain' ? 'is-active' : ''}" data-lb-tab="pemain">Pemain</button>
        <button type="button" class="tab-btn ${tab === 'gol' ? 'is-active' : ''}" data-lb-tab="gol">Gol</button>
      </div>

      <section class="card" style="padding:0;overflow:hidden;">
        <div class="table-wrap">
          ${
            tab === 'tim'
              ? `
            <table class="ayo-table" style="min-width:340px;">
              <thead>
                <tr><th>#</th><th>TIM</th><th>MAIN</th><th>M/S/K</th><th>POIN</th></tr>
              </thead>
              <tbody>
                ${teams
                  .map(
                    (t, idx) => `
                  <tr class="${idx === 0 ? 'is-highlighted' : ''}">
                    <td><strong>${idx + 1}</strong></td>
                    <td><strong>${esc(t.tim)}</strong></td>
                    <td class="${idx === 0 ? 't-brand' : ''}"><strong>${t.main}</strong></td>
                    <td class="t-meta">${t.menang}/${t.seri}/${t.kalah}</td>
                    <td class="${idx === 0 ? 't-brand' : ''}"><strong>${t.poin}</strong></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          `
              : `
            <table class="ayo-table" style="min-width:340px;">
              <thead>
                <tr><th>#</th><th>PEMAIN</th><th>TIM</th><th>GOL</th><th>ASSIST</th><th>RATING</th></tr>
              </thead>
              <tbody>
                ${players
                  .map(
                    (p, idx) => `
                  <tr class="${idx === 0 ? 'is-highlighted' : ''}">
                    <td><strong>${idx + 1}</strong></td>
                    <td><strong>${esc(p.nama)}</strong></td>
                    <td class="t-meta">${esc(p.tim)}</td>
                    <td class="t-brand"><strong>${p.gol}</strong></td>
                    <td>${p.assist}</td>
                    <td><span class="badge badge-success">${p.rating}</span></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          `
          }
        </div>
      </section>

      <div class="alert alert-success">
        <span class="alert-title">Hasil terbaru tersimpan</span>
        <span>${esc(gt.timA)} ${gt.skorA}–${gt.skorB} ${esc(gt.timB)}. Peringkat diperbarui otomatis setelah konfirmasi Gametime.</span>
      </div>

      <a href="#/m18" class="card card-interactive" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="t-card-title">Lihat klip MatchCam  ›</div>
          <p class="t-meta">Momen terbaik pertandingan ini</p>
        </div>
        <span class="badge badge-brand">▶ ${store.state.matchcamClips.length} klip</span>
      </a>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Leaderboard',
      activeTab: 'aktivitas',
      showBack: true,
      backHash: '#/m16',
      narrow: true,
      contentHtml,
    });

    root.querySelectorAll('[data-lb-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.lbTab;
        draw();
      });
    });
  }

  draw();
}

// M18 — MatchCam (Video Highlight Player, Download, Loading, Error Retry)
export function renderMatchCamScreen(root) {
  let viewState = 'ready'; // ready | loading | error
  let activeClip = store.state.matchcamClips[0];

  function openClipPlayer(clip) {
    let playing = true;
    let sec = 0;
    let interval = null;

    openModal({
      title: clip.judul,
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="matchcam-stage">
            <img src="${esc(clip.thumb)}" alt="${esc(clip.judul)}" />
            <div class="matchcam-overlay" id="mc-stage-ov">
              <div style="background:rgba(158,6,32,0.92);color:#fff;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:600;">
                ● MATCHCAM REPLAY · HD 1080p
              </div>
              <div id="mc-ball-anim" style="font-size:28px;transition:transform 0.4s ease;">⚽</div>
              <div id="mc-time-label" style="color:#fff;font-size:13px;font-weight:600;">00:00 / ${esc(clip.durasi)}</div>
            </div>
          </div>
          <div class="hbar-track"><div id="mc-progress" class="hbar-fill" style="width:0%;"></div></div>
          <p class="t-meta">${esc(clip.pertandingan)} · ${esc(clip.sub)}</p>
        </div>
      `,
      actionsHtml: `
        <div class="grid-2-always">
          <button type="button" class="btn btn-primary btn-full" id="mc-toggle-play">⏸ Jeda</button>
          <button type="button" class="btn btn-secondary btn-full" id="mc-dl-modal">Unduh klip</button>
        </div>
      `,
      onMount: (ov) => {
        const tick = () => {
          if (!document.getElementById('mc-progress')) {
            clearInterval(interval);
            return;
          }
          if (!playing) return;
          sec = (sec + 1) % (clip.durasiDetik + 1);
          const pct = Math.round((sec / clip.durasiDetik) * 100);
          ov.querySelector('#mc-progress').style.width = `${pct}%`;
          ov.querySelector('#mc-time-label').textContent = `00:${String(sec).padStart(2, '0')} / ${clip.durasi}`;
          const ball = ov.querySelector('#mc-ball-anim');
          if (ball) ball.style.transform = `translateX(${((sec % 5) - 2) * 32}px)`;
        };
        interval = setInterval(tick, 500);

        ov.querySelector('#mc-toggle-play')?.addEventListener('click', (e) => {
          playing = !playing;
          e.target.textContent = playing ? '⏸ Jeda' : '▶ Putar';
        });

        ov.querySelector('#mc-dl-modal')?.addEventListener('click', () => {
          store.markClipDownloaded(clip.clipID);
          showToast(`Klip "${clip.judul}" berhasil diunduh ke perangkat!`, 'success');
          closeModal();
          draw();
        });
      },
    });
  }

  function draw() {
    const clips = store.state.matchcamClips;
    const primary = activeClip || clips[0];

    const contentHtml = `
      <div>
        <h2 class="t-page-title">Putar lagi momen terbaik.</h2>
        <p class="t-secondary">${esc(primary.pertandingan)}</p>
      </div>

      ${
        viewState === 'loading'
          ? `
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="skeleton" style="height:200px;"></div>
          <div class="skeleton" style="height:24px;width:60%;"></div>
          <div class="skeleton" style="height:44px;"></div>
          <p class="t-meta" style="text-align:center;">Memuat rekaman MatchCam dari server arena...</p>
        </div>
      `
          : viewState === 'error'
          ? `
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <div class="alert alert-error">
            <span class="alert-title">MatchCam belum tersedia</span>
            <span>Koneksi terputus atau klip masih dalam proses sinkronisasi kamera lapangan.</span>
          </div>
          <button type="button" class="btn btn-primary btn-full" id="btn-mc-retry">Coba lagi</button>
        </div>
      `
          : `
        <section class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div class="matchcam-stage">
            <img src="${esc(primary.thumb)}" alt="${esc(primary.judul)}" />
            <div class="matchcam-overlay">
              <button type="button" class="btn btn-primary" id="btn-mc-play">▶  Putar ${esc(primary.durasi)}</button>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <h3 class="t-card-title">${esc(primary.judul)}</h3>
              <p class="t-meta">${esc(primary.sub)}</p>
            </div>
            ${primary.downloaded ? `<span class="badge badge-success">✓ Tersimpan</span>` : ''}
          </div>
          <button type="button" class="btn btn-outline btn-full" id="btn-mc-download">
            ${primary.downloaded ? 'Unduh ulang klip' : 'Unduh klip'}
          </button>
        </section>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${clips
            .filter((c) => c.clipID !== primary.clipID)
            .map(
              (c) => `
            <button type="button" class="card card-interactive" style="text-align:left;display:flex;justify-content:space-between;align-items:center;" data-pick-clip="${c.clipID}">
              <div>
                <div class="t-card-title">${esc(c.judul)} ›</div>
                <div class="t-meta">${esc(c.sub)}</div>
              </div>
              <span class="badge badge-neutral">▶ ${esc(c.durasi)}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <div>
          <button type="button" class="btn btn-outline btn-full" id="btn-mc-reload">Muat ulang klip</button>
        </div>
      `
      }
    `;

    root.innerHTML = renderPlayerShell({
      title: 'MatchCam',
      activeTab: 'aktivitas',
      showBack: true,
      backHash: '#/m17',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#btn-mc-play')?.addEventListener('click', () => openClipPlayer(primary));

    root.querySelector('#btn-mc-download')?.addEventListener('click', () => {
      store.markClipDownloaded(primary.clipID);
      showToast(`Klip "${primary.judul}" tersimpan untuk ditonton offline!`, 'success');
      draw();
    });

    root.querySelectorAll('[data-pick-clip]').forEach((b) => {
      b.addEventListener('click', () => {
        const picked = clips.find((c) => c.clipID === Number(b.dataset.pickClip));
        if (picked) {
          activeClip = picked;
          viewState = 'loading';
          draw();
          setTimeout(() => {
            viewState = 'ready';
            draw();
          }, 350);
        }
      });
    });

    root.querySelector('#btn-mc-reload')?.addEventListener('click', () => {
      viewState = 'loading';
      draw();
      setTimeout(() => {
        viewState = 'ready';
        draw();
      }, 450);
    });

    root.querySelector('#btn-mc-error')?.addEventListener('click', () => {
      viewState = 'error';
      draw();
    });

    root.querySelector('#btn-mc-retry')?.addEventListener('click', () => {
      viewState = 'loading';
      draw();
      setTimeout(() => {
        viewState = 'ready';
        draw();
      }, 450);
    });
  }

  draw();
}
