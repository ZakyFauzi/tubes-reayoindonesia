import { store, formatRp } from '../../data/store.js';
import { predictKasRunway } from '../../data/predictionEngine.js';
import { esc, statusBadge, avatarHtml, renderPlayerShell, openModal, closeModal, showToast } from '../../components/ui.js';

// M19 — Turnamen & Roster (Integritas Roster & Verifikasi)
export function renderTournamentRosterScreen(root) {
  let selectedTournamentID = store.state.tournaments[0]?.turnamenID || 100;

  function draw() {
    const t = store.state.tournaments.find((x) => x.turnamenID === selectedTournamentID) || store.state.tournaments[0];
    const rosterStatus = t.anggotaRoster.map((a) => ({
      ...a,
      verif: store.getUserVerification(a.userID),
    }));
    const verifiedCount = rosterStatus.filter((r) => r.verif.statusVerifikasi === 'Terverifikasi').length;
    const unverifiedList = rosterStatus.filter((r) => r.verif.statusVerifikasi !== 'Terverifikasi');
    const canSubmit = unverifiedList.length === 0 && !t.rosterLocked;

    const curUser = store.getCurrentUser();
    const isSelfUnverified = unverifiedList.some((u) => u.userID === curUser.userID);
    const isManager = curUser.clubRole === 'Manajer';

    const contentHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          ${statusBadge(t.rosterLocked ? 'Roster terkunci' : t.statusTurnamen)}
          <h2 class="t-page-title" style="margin-top:8px;">${esc(t.namaTurnamen)}</h2>
          <p class="t-secondary">${esc(t.namaTim)} · ${esc(curUser.clubRole || 'Pemain')}</p>
        </div>
        <select id="tr-select" class="select-brand" aria-label="Pilih turnamen">
          ${store.state.tournaments
            .map((tr) => `<option value="${tr.turnamenID}" ${tr.turnamenID === selectedTournamentID ? 'selected' : ''}>${esc(tr.namaTurnamen)}</option>`)
            .join('')}
        </select>
      </div>

      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="kv-list">
          <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Batas kirim</span><span class="kv-val">${esc(t.batasLabel)}</span></div>
          <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Roster terpilih</span><span class="kv-val">${rosterStatus.length} dari ${rosterStatus.length} pemain</span></div>
        </div>
        <p class="t-meta">Dokumen identitas hanya diisi oleh pemain. Manajer hanya melihat status kelayakan verifikasi.</p>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:10px;">
        <h3 class="t-card-title">${verifiedCount} layak · ${unverifiedList.length} perlu tindakan</h3>
        <div class="kv-list">
          ${rosterStatus
            .map((r) => {
              const ok = r.verif.statusVerifikasi === 'Terverifikasi';
              return `
              <div class="kv-row">
                <div>
                  <div class="t-label">${esc(r.nama)}</div>
                  <div class="t-meta">Status roster: ${esc(r.statusRoster)}</div>
                </div>
                <span class="${ok ? 't-success' : 't-brand'}" style="font-weight:600;">${esc(r.verif.statusVerifikasi)}</span>
              </div>
            `;
            })
            .join('')}
        </div>
        <p class="t-meta">${esc(t.terakhirDiubah)}</p>
      </section>

      ${
        t.rosterLocked
          ? `
        <div class="alert alert-success">
          <span class="alert-title">✓ Roster resmi dikirim &amp; terkunci</span>
          <span>Seluruh pemain terverifikasi. Roster dikunci untuk menjaga integritas turnamen hingga pertandingan selesai.</span>
        </div>
      `
          : unverifiedList.length > 0
          ? `
        <div class="alert alert-error">
          <span class="alert-title">Roster belum dapat dikirim</span>
          <span>${esc(unverifiedList[0].nama)} belum terverifikasi. Setiap pemain wajib menyelesaikan verifikasi identitas dari akunnya sendiri.</span>
        </div>
        ${
          isSelfUnverified
            ? `<a href="#/m20" class="btn btn-primary btn-full">Verifikasi identitas saya sekarang</a>`
            : `<button type="button" class="btn btn-secondary btn-full" id="btn-remind-kyc">Kirim pengingat ke ${esc(unverifiedList[0].nama)}</button>`
        }
        <button type="button" class="btn btn-primary btn-full" disabled>Kirim roster</button>
      `
          : `
        <div class="alert alert-success">
          <span class="alert-title">Semua pemain terverifikasi!</span>
          <span>Roster siap dikirim dan dikunci sebelum tenggat waktu ${esc(t.batasLabel)}.</span>
        </div>
        ${
          isManager
            ? `<button type="button" class="btn btn-primary btn-full" id="btn-submit-roster">Kirim &amp; kunci roster</button>`
            : `<p class="t-meta" style="text-align:center;">Menunggu manajer tim mengirim dan mengunci roster.</p>`
        }
      `
      }
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Turnamen & roster',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m09',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#tr-select')?.addEventListener('change', (e) => {
      selectedTournamentID = Number(e.target.value);
      draw();
    });

    root.querySelector('#btn-remind-kyc')?.addEventListener('click', () => {
      showToast(`Pengingat verifikasi identitas dikirim ke ${unverifiedList[0].nama}.`, 'success');
    });

    root.querySelector('#btn-submit-roster')?.addEventListener('click', () => {
      const res = store.submitTournamentRoster(selectedTournamentID);
      if (!res.ok) return showToast(res.error, 'error');
      showToast('Roster berhasil dikirim & dikunci!', 'success');
      draw();
    });
  }

  draw();
}

// M20 — Profil & Verifikasi Identitas (KYC e-KTP)
export function renderProfileKycScreen(root) {
  const user = store.getCurrentUser();
  const verif = store.getUserVerification(user.userID);

  let kycStep = verif.statusVerifikasi === 'Terverifikasi' ? 'verified' : 'intro'; // intro | form | processing | verified | duplicate
  let consentChecked = true;
  let nikInput = '3273015407990101';
  let ktpFileName = 'ekTP_dita_pramesti.jpg';
  let errorMsg = '';

  function draw() {
    const curUser = store.getCurrentUser();
    const curVerif = store.getUserVerification(curUser.userID);

    let kycCardHtml = '';
    if (kycStep === 'intro') {
      kycCardHtml = `
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <p class="t-meta">Akun pemain · ${esc(curUser.nama.split(' ')[0])}</p>
            <h2 class="t-page-title" style="margin-top:4px;">Bermain jujur, data aman.</h2>
            <p class="t-secondary">Verifikasi satu identitas untuk satu pemain.</p>
          </div>

          <div class="card-subtle" style="display:flex;flex-direction:column;gap:10px;">
            <h3 class="t-card-title">Mengapa perlu e-KTP?</h3>
            <p class="t-secondary">Identitas diperiksa untuk mencegah pemain ganda dan menjaga integritas roster turnamen.</p>
            <hr class="divider" style="margin:2px 0;" />
            <div class="t-label">Yang dilihat manajer</div>
            <p class="t-secondary">Hanya status kelayakan, bukan nomor NIK atau foto dokumen.</p>
            <span class="t-meta t-brand" style="font-weight:500;">Data tersimpan terenkripsi &amp; tersamarkan</span>
          </div>

          <label class="card-subtle" style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;">
            <input type="checkbox" id="kyc-consent" ${consentChecked ? 'checked' : ''} style="margin-top:3px;width:18px;height:18px;accent-color:var(--brand-primary);" />
            <span>
              <span class="t-label" style="display:block;">Saya menyetujui pemeriksaan identitas untuk pendaftaran turnamen.</span>
              <span class="t-meta">Dokumen tidak dibagikan ke anggota tim.</span>
            </span>
          </label>

          <button type="button" class="btn btn-primary btn-full" id="btn-kyc-start" ${!consentChecked ? 'disabled' : ''}>Setuju &amp; isi identitas</button>
          <a href="#/m19" class="btn btn-outline btn-full">Nanti saja</a>
        </div>
      `;
    } else if (kycStep === 'form' || kycStep === 'duplicate') {
      kycCardHtml = `
        <form id="kyc-submit-form" class="card" style="display:flex;flex-direction:column;gap:14px;">
          <h2 class="t-section-title">Isi identitas pemain</h2>
          ${
            errorMsg
              ? `<div class="alert alert-error"><span class="alert-title">Perlu perbaikan identitas</span><span>${esc(errorMsg)}</span></div>`
              : ''
          }
          <div class="field">
            <label class="field-label" for="kyc-nik">NIK e-KTP (16 digit)</label>
            <input id="kyc-nik" class="input ${errorMsg ? 'is-error' : ''}" maxlength="16" value="${esc(nikInput)}" placeholder="3273xxxxxxxxxxxx" required />
            <span class="field-hint">Hanya disimpan terenkripsi untuk pencegahan duplikasi identitas.</span>
          </div>
          <div class="field">
            <label class="field-label" for="kyc-file">Foto e-KTP</label>
            <input id="kyc-file" type="file" accept="image/*" class="input" style="padding:8px;" />
            <span class="field-hint">Berkas terpilih: ${esc(ktpFileName)}</span>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Kirim verifikasi identitas</button>
        </form>
      `;
    } else if (kycStep === 'processing') {
      kycCardHtml = `
        <div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;padding:32px 20px;">
          <span class="badge badge-waiting">Memeriksa identitas...</span>
          <h2 class="t-section-title">Pemeriksaan sedang berlangsung</h2>
          <p class="t-secondary">Memvalidasi kecocokan format NIK 16 digit dan memastikan belum dipakai akun lain.</p>
          <div class="skeleton" style="width:100%;height:12px;"></div>
        </div>
      `;
    } else {
      kycCardHtml = `
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <div><span class="badge badge-success">✓ Identitas terverifikasi</span></div>
          <h2 class="t-section-title">Akun siap didaftarkan ke turnamen</h2>
          <div class="kv-list">
            <div class="kv-row"><span class="kv-key">Nama pemain</span><span class="kv-val">${esc(curUser.nama)}</span></div>
            <div class="kv-row"><span class="kv-key">NIK tersamarkan</span><span class="kv-val">${curVerif.nik ? `${curVerif.nik.slice(0, 6)}••••••${curVerif.nik.slice(-4)}` : '327301••••••0101'}</span></div>
            <div class="kv-row"><span class="kv-key">Status kelayakan</span><span class="kv-val t-success">Terverifikasi</span></div>
          </div>
          <a href="#/m19" class="btn btn-primary btn-full">Lihat status roster turnamen</a>
        </div>
      `;
    }

    const contentHtml = `
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:12px;">
            ${avatarHtml(curUser.nama, curUser.avatar, 48)}
            <div>
              <h2 class="t-card-title">${esc(curUser.nama)}</h2>
              <p class="t-meta">${esc(curUser.email)} · ${esc(curUser.nomorHp || '-')}</p>
              <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;">
                <span class="badge badge-brand">Saldo AYO: ${formatRp(curUser.saldoAyo || 0)}</span>
                ${statusBadge(curVerif.statusVerifikasi)}
              </div>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-topup-saldo">+ Isi Saldo AYO</button>
            <button type="button" class="btn btn-outline btn-sm" data-logout="1">Keluar</button>
          </div>
        </div>
      </section>

      ${kycCardHtml}
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Profil & Verifikasi',
      activeTab: 'profil',
      showBack: true,
      backHash: '#/m02',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#kyc-consent')?.addEventListener('change', (e) => {
      consentChecked = e.target.checked;
      draw();
    });

    root.querySelector('#btn-kyc-start')?.addEventListener('click', () => {
      kycStep = 'form';
      errorMsg = '';
      draw();
    });

    root.querySelector('#kyc-file')?.addEventListener('change', (e) => {
      if (e.target.files?.[0]) ktpFileName = e.target.files[0].name;
    });

    root.querySelector('#kyc-submit-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      nikInput = root.querySelector('#kyc-nik').value;
      kycStep = 'processing';
      draw();
      setTimeout(() => {
        const res = store.submitIdentityVerification({ userID: curUser.userID, nik: nikInput, fotoKtpName: ktpFileName });
        if (!res.ok) {
          errorMsg = res.error;
          kycStep = 'form';
          draw();
          return;
        }
        kycStep = 'verified';
        showToast('Verifikasi identitas berhasil! Status roster kini layak.', 'success');
        draw();
      }, 650);
    });

    root.querySelector('#btn-topup-saldo')?.addEventListener('click', () => {
      openModal({
        title: 'Isi Saldo AYO',
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <p class="t-secondary">Saldo saat ini: <strong>${formatRp(curUser.saldoAyo || 0)}</strong></p>
            <div class="grid-2-always">
              ${[50000, 100000, 200000, 500000]
                .map((nom) => `<button type="button" class="btn btn-outline btn-sm" data-topup-nom="${nom}">+${formatRp(nom)}</button>`)
                .join('')}
            </div>
          </div>
        `,
        actionsHtml: `<button type="button" class="btn btn-outline btn-full" id="tu-cancel">Tutup</button>`,
        onMount: (ov) => {
          ov.querySelector('#tu-cancel')?.addEventListener('click', closeModal);
          ov.querySelectorAll('[data-topup-nom]').forEach((b) => {
            b.addEventListener('click', () => {
              const res = store.topUpSaldo(Number(b.dataset.topupNom));
              if (res.ok) {
                closeModal();
                showToast(`Saldo AYO bertambah! Saldo kini ${formatRp(res.saldo)}.`, 'success');
                draw();
              }
            });
          });
        },
      });
    });
  }

  draw();
}

// M21 — Kas Bersama (Transparansi Kas Komunitas)
export function renderKasScreen(root) {
  let selectedKasID = store.state.kasKomunitas[0]?.kasID || 100;

  function draw() {
    const kas = store.state.kasKomunitas.find((k) => k.kasID === selectedKasID) || store.state.kasKomunitas[0];
    const mutations = store.state.mutasiKas.filter((m) => m.kasID === kas.kasID);
    const isAdminOrHost = store.state.session.playerPersona === 'manajer' || store.state.session.playerPersona === 'host';
    const kasForecast = predictKasRunway({ kas, mutations });

    const contentHtml = `
      <section class="card card-lg" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <span class="t-meta" style="font-weight:600;letter-spacing:0.04em;">KAS TIM · ${esc(kas.namaKomunitas.toUpperCase())}</span>
          <select id="kas-select" class="select-brand" aria-label="Pilih kas komunitas">
            ${store.state.kasKomunitas
              .map((k) => `<option value="${k.kasID}" ${k.kasID === selectedKasID ? 'selected' : ''}>${esc(k.namaKomunitas)}</option>`)
              .join('')}
          </select>
        </div>

        <div style="font-size:34px;line-height:42px;font-weight:700;">${formatRp(kas.totalSaldo)}</div>
        <div>
          <span class="badge ${isAdminOrHost ? 'badge-success' : 'badge-neutral'}">
            ${isAdminOrHost ? '✓ Pengurus · Akses pencairan aktif' : 'Anggota · Akses baca'}
          </span>
        </div>
        <p class="t-meta">Saldo awal ${formatRp(kas.saldoAwal)} · Setiap mutasi tercatat transparan (pelaku, nominal, tanggal &amp; tujuan).</p>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;" aria-label="Prediksi kecukupan kas komunitas">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <h2 class="t-card-title">Prediksi kecukupan kas</h2>
            <p class="t-meta">Berdasarkan pola iuran masuk &amp; target sewa ${formatRp(kasForecast.targetSewa)}/sesi</p>
          </div>
          <span class="badge badge-${kasForecast.statusTone}">${esc(kasForecast.statusLabel)}</span>
        </div>

        <div class="kas-forecast-grid">
          <div class="kas-forecast-metric">
            <span class="t-meta">Daya tahan saldo saat ini</span>
            <strong style="font-size:16px;">${kasForecast.sessionsCovered} sesi sewa</strong>
            <span class="t-meta">${kasForecast.cukupSesiBerikutnya ? `Sisa ${formatRp(kasForecast.sisaSetelah1Sewa)} pasca sewa` : `Kurang ${formatRp(Math.abs(kasForecast.sisaSetelah1Sewa))}`}</span>
          </div>
          <div class="kas-forecast-metric">
            <span class="t-meta">Proyeksi akhir bulan (4 sesi)</span>
            <strong style="font-size:16px;" class="${kasForecast.proyeksiAkhirBulan >= 0 ? 't-success' : 't-error'}">
              ${kasForecast.proyeksiAkhirBulan >= 0 ? `+${formatRp(kasForecast.proyeksiAkhirBulan)}` : `−${formatRp(kasForecast.defisitBulanan)}`}
            </strong>
            <span class="t-meta">Target 4 sesi: ${formatRp(kasForecast.kebutuhanSebulan)}</span>
          </div>
        </div>

        <div class="predict-advice" style="margin-top:0;">
          ${
            !kasForecast.cukupSesiBerikutnya
              ? `Saldo kas saat ini belum mencukupi jadwal sewa berikutnya (${formatRp(kasForecast.targetSewa)}). Disarankan menghimpun tambahan iuran minimal ${formatRp(Math.abs(kasForecast.sisaSetelah1Sewa))}.`
              : kasForecast.defisitBulanan > 0
                ? `Saldo cukup untuk jadwal terdekat, namun untuk 4 sesi sebulan ke depan disarankan iuran rutin sekitar ${formatRp(kasForecast.saranIuranPerAnggota)}/anggota.`
                : `Kas komunitas berada dalam kondisi sehat. Estimasi iuran masuk bulanan (${formatRp(kasForecast.estimasiMasukBulan)}) mencukupi jadwal rutin 4 sesi bulan depan.`
          }
        </div>
      </section>

      <section style="display:flex;flex-direction:column;gap:10px;">
        <div>
          <h2 class="t-section-title">Riwayat Mutasi</h2>
          <p class="t-secondary">Setiap transaksi dapat diperiksa anggota. Ketuk baris untuk melihat rincian.</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${mutations
            .map((m) => {
              const isIn = m.jenisMutasi === 'Masuk';
              return `
              <button type="button" class="mutation-item" style="text-align:left;" data-mut-id="${m.mutasiID}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                  <span class="mutation-amount ${isIn ? 't-success' : 't-brand'}">${isIn ? '+' : '−'} ${formatRp(m.nominal)}</span>
                  <span class="badge ${isIn ? 'badge-success' : 'badge-brand'}">${esc(m.jenisMutasi)}</span>
                </div>
                <div class="t-label">${esc(m.judul)}</div>
                <div class="t-meta">${esc(m.tglMutasi)} · Pelaku: ${esc(m.aktorNama)}</div>
                <div style="font-size:13px;color:var(--text-primary);">${esc(m.keteranganTujuan)} ›</div>
              </button>
            `;
            })
            .join('')}
        </div>
      </section>

      <div class="alert alert-waiting">
        <span class="alert-title">Transparansi pencairan dana</span>
        <span>${esc(kas.rencanaSewa)}</span>
      </div>

      ${
        isAdminOrHost
          ? `<a href="#/m22/${kas.kasID}" class="btn btn-primary btn-full">Ajukan pencairan dana kas</a>`
          : `<p class="t-meta" style="text-align:center;">Masuk menggunakan akun Manajer/Pengurus klub untuk mengajukan pencairan dana kas.</p>`
      }
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Kas bersama',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m09',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#kas-select')?.addEventListener('change', (e) => {
      selectedKasID = Number(e.target.value);
      draw();
    });

    root.querySelectorAll('[data-mut-id]').forEach((b) => {
      b.addEventListener('click', () => {
        const mut = mutations.find((x) => x.mutasiID === Number(b.dataset.mutId));
        if (!mut) return;
        const isIn = mut.jenisMutasi === 'Masuk';
        openModal({
          title: isIn ? 'Detail iuran masuk' : 'Detail pengeluaran kas',
          bodyHtml: `
            <div class="kv-list">
              <div class="kv-row"><span class="kv-key">Jenis mutasi</span><span class="kv-val ${isIn ? 't-success' : 't-brand'}">${esc(mut.jenisMutasi)}</span></div>
              <div class="kv-row"><span class="kv-key">Nominal</span><span class="kv-val" style="font-size:18px;font-weight:700;">${isIn ? '+' : '−'} ${formatRp(mut.nominal)}</span></div>
              <div class="kv-row"><span class="kv-key">Pelaku</span><span class="kv-val">${esc(mut.aktorNama)}</span></div>
              <div class="kv-row"><span class="kv-key">Waktu</span><span class="kv-val">${esc(mut.tglMutasi)}</span></div>
              <div class="kv-row"><span class="kv-key">Kanal / Rekening</span><span class="kv-val">${esc(mut.rekening || '-')}</span></div>
              <div class="kv-row"><span class="kv-key">Keterangan tujuan</span><span class="kv-val">${esc(mut.keteranganTujuan)}</span></div>
            </div>
          `,
          actionsHtml: `<button type="button" class="btn btn-primary btn-full" id="m-mut-ok">Tutup</button>`,
          onMount: (ov) => ov.querySelector('#m-mut-ok')?.addEventListener('click', closeModal),
        });
      });
    });
  }

  draw();
}

// M22 — Saldo & Pencairan Kas (Pengurus Berwenang + PIN)
export function renderDisburseScreen(root, kasIDParam) {
  const kas = store.state.kasKomunitas.find((k) => k.kasID === Number(kasIDParam)) || store.state.kasKomunitas[0];
  const user = store.getCurrentUser();

  let form = {
    nominal: '180000',
    rekening: 'BCA •••• 4821 · Raka P.',
    tujuan: 'Kontribusi sewa Futsal 1',
  };
  let errorMsg = '';
  let receipt = null;

  function draw() {
    const contentHtml = receipt
      ? `
      <section class="card card-lg" style="display:flex;flex-direction:column;gap:14px;">
        <div><span class="badge badge-success">✓ Pencairan berhasil</span></div>
        <h2 class="t-page-title">${formatRp(receipt.mutasi.nominal)}</h2>
        <p class="t-secondary">Dana telah dicairkan dan langsung tercatat di riwayat transparansi kas anggota.</p>
        <div class="kv-list">
          <div class="kv-row"><span class="kv-key">Sumber dana</span><span class="kv-val">${esc(kas.namaKomunitas)}</span></div>
          <div class="kv-row"><span class="kv-key">Rekening tujuan</span><span class="kv-val">${esc(receipt.mutasi.rekening)}</span></div>
          <div class="kv-row"><span class="kv-key">Tujuan penggunaan</span><span class="kv-val">${esc(receipt.mutasi.keteranganTujuan)}</span></div>
          <div class="kv-row"><span class="kv-key">Sisa saldo kas</span><span class="kv-val t-success" style="font-weight:700;">${formatRp(receipt.sisaSaldo)}</span></div>
        </div>
        <a href="#/m21" class="btn btn-primary btn-full">Lihat mutasi di Kas Bersama</a>
      </section>
    `
      : `
      <div>
        <span class="badge badge-success">Pengurus berwenang</span>
        <h2 class="t-page-title" style="margin-top:8px;">Ajukan pencairan</h2>
        <p class="t-secondary">Sumber dana harus jelas sebelum dikirim.</p>
      </div>

      <section class="card" style="display:flex;flex-direction:column;gap:8px;">
        <div class="kv-list">
          <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Pemilik</span><span class="kv-val">${esc(kas.namaKomunitas)}</span></div>
          <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Saldo tersedia</span><span class="kv-val" style="font-weight:700;">${formatRp(kas.totalSaldo)}</span></div>
          <div class="kv-row" style="padding:6px 0;"><span class="kv-key">Saldo pribadi AYO</span><span class="kv-val">${formatRp(user.saldoAyo || 85000)}</span></div>
        </div>
        <p class="t-meta">Saldo pribadi tidak dipakai untuk pencairan kas tim.</p>
      </section>

      ${errorMsg ? `<div class="alert alert-error"><span class="alert-title">Pencairan ditolak</span><span>${esc(errorMsg)}</span></div>` : ''}

      <form id="disburse-form" class="card" style="display:flex;flex-direction:column;gap:14px;" novalidate>
        <div class="field">
          <label class="field-label" for="db-nom">Nominal pencairan (Rp)</label>
          <input id="db-nom" class="input ${errorMsg ? 'is-error' : ''}" type="number" min="1000" step="1000" value="${esc(form.nominal)}" required />
        </div>
        <div class="field">
          <label class="field-label" for="db-rek">Rekening tujuan</label>
          <input id="db-rek" class="input" value="${esc(form.rekening)}" required />
        </div>
        <div class="field">
          <label class="field-label" for="db-tujuan">Tujuan penggunaan</label>
          <input id="db-tujuan" class="input" value="${esc(form.tujuan)}" required />
        </div>
        <p class="t-meta">27 Nov 2026 · 19.00–20.00 WIB</p>

        <button type="submit" class="btn btn-primary btn-full">Tinjau pencairan</button>
        <a href="#/m21" class="btn btn-outline btn-full">Batal</a>
      </form>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Saldo & pencairan',
      activeTab: 'klub',
      showBack: true,
      backHash: '#/m21',
      narrow: true,
      contentHtml,
    });

    root.querySelector('#disburse-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      form.nominal = root.querySelector('#db-nom').value;
      form.rekening = root.querySelector('#db-rek').value;
      form.tujuan = root.querySelector('#db-tujuan').value;

      const amt = Number(form.nominal);
      if (isNaN(amt) || amt <= 0) {
        errorMsg = 'Nominal pencairan harus lebih dari Rp0.';
        draw();
        return;
      }
      if (amt > kas.totalSaldo) {
        errorMsg = `Saldo kas (${formatRp(kas.totalSaldo)}) tidak mencukupi untuk pencairan ${formatRp(amt)}.`;
        draw();
        return;
      }
      errorMsg = '';

      // Open M22-PIN modal!
      openModal({
        title: 'Konfirmasi pencairan · PIN Pengurus',
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card-subtle kv-list">
              <div class="kv-row" style="padding:5px 0;"><span class="kv-key">Nominal</span><span class="kv-val t-brand" style="font-weight:700;">${formatRp(amt)}</span></div>
              <div class="kv-row" style="padding:5px 0;"><span class="kv-key">Tujuan</span><span class="kv-val">${esc(form.tujuan)}</span></div>
              <div class="kv-row" style="padding:5px 0;"><span class="kv-key">Rekening</span><span class="kv-val">${esc(form.rekening)}</span></div>
            </div>
            <div class="field">
              <label class="field-label" for="pin-input">Masukkan 6 digit PIN keamanan pengurus</label>
              <input id="pin-input" class="input" type="password" inputmode="numeric" maxlength="6" placeholder="••••••" />
              <span class="field-hint">Masukkan 6 digit angka PIN pengurus klub kamu.</span>
            </div>
          </div>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-primary btn-full" id="btn-confirm-pin">Verifikasi PIN &amp; cairkan dana</button>
          <button type="button" class="btn btn-outline btn-full" id="btn-cancel-pin">Batal</button>
        `,
        onMount: (ov) => {
          ov.querySelector('#btn-cancel-pin')?.addEventListener('click', closeModal);
          ov.querySelector('#btn-confirm-pin')?.addEventListener('click', () => {
            const pinVal = ov.querySelector('#pin-input').value;
            const res = store.disburseKas({
              kasID: kas.kasID,
              nominal: amt,
              rekening: form.rekening,
              tujuan: form.tujuan,
              pin: pinVal,
            });
            if (!res.ok) {
              showToast(res.error, 'error');
              return;
            }
            closeModal();
            receipt = res;
            showToast('Pencairan berhasil & tercatat di mutasi kas!', 'success');
            draw();
          });
        },
      });
    });
  }

  draw();
}
