import { store, formatRp, formatLongDate, formatShortDate } from '../../data/store.js';
import { esc, statusBadge, renderQrSvg, renderPlayerShell, openModal, closeModal, showToast } from '../../components/ui.js';

// M05 — Ringkasan Booking
export function renderBookingSummaryScreen(root) {
  const draft = store.state.draftBooking;
  const venue = store.getVenue(draft.venueID);
  const field = store.getField(draft.lapanganID) || store.getVenueFields(venue.venueID)[0];
  const hours = (draft.selectedHours && draft.selectedHours.length ? draft.selectedHours : ['20:00']).slice().sort();
  const tarif = field?.tarifPerJam || 180000;
  const total = tarif * hours.length;
  const user = store.getCurrentUser();

  const timeRanges = hours.map((h) => {
    const endH = `${String(parseInt(h.split(':')[0], 10) + 1).padStart(2, '0')}.00`;
    return `${h.replace(':', '.')}–${endH} WIB`;
  });

  const contentHtml = `
    <section class="card card-lg" style="display:flex;flex-direction:column;gap:16px;">
      <div>
        <span class="badge badge-brand">${hours.length} slot dipilih</span>
        <h2 class="t-section-title" style="margin-top:8px;">Periksa rincian reservasi</h2>
        <p class="t-meta">Slot akan dikunci selama 15 menit setelah kamu lanjut ke pembayaran.</p>
      </div>

      <div class="kv-list">
        <div class="kv-row"><span class="kv-key">Pemesan</span><span class="kv-val">${esc(user.nama)}</span></div>
        <div class="kv-row"><span class="kv-key">Venue</span><span class="kv-val">${esc(venue.namaVenue)}</span></div>
        <div class="kv-row"><span class="kv-key">Lapangan</span><span class="kv-val">${esc(field?.namaLapangan || 'Futsal 1')} (${esc(field?.jenisOlahraga || 'Futsal')})</span></div>
        <div class="kv-row"><span class="kv-key">Tanggal</span><span class="kv-val">${formatLongDate(draft.tanggal)}</span></div>
        <div class="kv-row"><span class="kv-key">Jam main</span><span class="kv-val">${timeRanges.join(', ')}</span></div>
        <div class="kv-row"><span class="kv-key">Tarif per jam</span><span class="kv-val">${formatRp(tarif)} × ${hours.length} jam</span></div>
        <div class="kv-row">
          <span class="t-card-title">Total pembayaran</span>
          <span style="font-size:20px;font-weight:700;color:var(--brand-primary);">${formatRp(total)}</span>
        </div>
      </div>

      <div class="alert alert-neutral">
        <span class="alert-title">Aturan penguncian slot</span>
        <span class="t-meta">Jika pembayaran tidak selesai dalam 15 menit, status booking otomatis menjadi Kedaluwarsa dan slot dilepas kembali.</span>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn-primary btn-full" id="btn-go-pay">Lanjut bayar · ${formatRp(total)}</button>
        <a href="#/m04/${venue.venueID}" class="btn btn-secondary btn-full">Ubah jadwal</a>
      </div>
    </section>
  `;

  root.innerHTML = renderPlayerShell({
    title: 'Ringkasan booking',
    activeTab: 'beranda',
    showBack: true,
    backHash: `#/m04/${venue.venueID}`,
    narrow: true,
    contentHtml,
  });

  root.querySelector('#btn-go-pay')?.addEventListener('click', () => {
    const res = store.createPendingBooking({
      venueID: venue.venueID,
      lapanganID: field.lapanganID,
      tanggal: draft.tanggal,
      hours,
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      window.location.hash = `#/m04/${venue.venueID}`;
      return;
    }
    showToast(`Slot dikunci · Kode ${res.booking.kodeBooking}`, 'waiting');
    window.location.hash = '#/m06';
  });
}

// M06 — Pembayaran (Booking & Mabar Iuran)
export function renderPaymentScreen(root, contextOverride = null) {
  const draft = store.state.draftBooking;
  const isMabar = (contextOverride || draft.paymentContext) === 'mabar';
  const user = store.getCurrentUser();

  const mabar = isMabar ? store.state.mabarList.find((m) => m.mabarID === Number(draft.mabarID)) || store.state.mabarList[0] : null;
  const booking = !isMabar ? store.getBookingFull(draft.activeBookingID) : null;

  let selectedMethod = draft.paymentMethod || 'QRIS';
  let secondsLeft = 14 * 60 + 32;
  let payState = 'ready'; // ready | checking | expired | insufficient
  let timerId = null;

  const amount = isMabar ? mabar?.iuran || 30000 : booking?.payment?.jumlahBayar || 180000;
  const refCode = isMabar ? `IURAN-MABAR-${mabar?.mabarID || 1}` : booking?.kodeBooking || 'AYO-2511-014';

  function formatCountdown(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function cleanup() {
    if (timerId) clearInterval(timerId);
  }

  function draw() {
    cleanup();
    const methods = [
      { id: 'QRIS', label: 'QRIS' },
      { id: 'Virtual Account', label: 'Virtual account' },
      { id: 'E-Wallet', label: 'E-wallet' },
      { id: 'Saldo AYO', label: `Saldo AYO · ${formatRp(user.saldoAyo || 0)}` },
    ];

    let stateBlock = '';
    if (payState === 'checking') {
      stateBlock = `
        <div class="alert alert-waiting">
          <span class="alert-title">Pembayaran sedang diperiksa</span>
          <span>Sistem menunggu konfirmasi kanal ${esc(selectedMethod)}. Status booking saat ini Menunggu dan slot tetap terkunci sementara.</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="btn btn-primary btn-full" id="btn-sim-success">Konfirmasi berhasil sekarang</button>
          <a href="#/m08" class="btn btn-secondary btn-full">Periksa status di Aktivitas Saya</a>
        </div>
      `;
    } else if (payState === 'expired') {
      stateBlock = `
        <div class="alert alert-error">
          <span class="alert-title">Waktu pembayaran habis (Kedaluwarsa)</span>
          <span>Batas waktu 15 menit telah lewat. Booking berstatus Kedaluwarsa dan slot dilepas kembali menjadi Tersedia.</span>
        </div>
        <a href="${isMabar ? '#/m10' : `#/m04/${booking?.venueID ?? 0}`}" class="btn btn-primary btn-full">Pilih jadwal lagi</a>
      `;
    } else if (payState === 'insufficient') {
      stateBlock = `
        <div class="alert alert-error">
          <span class="alert-title">Saldo AYO tidak mencukupi</span>
          <span>Saldo AYO kamu ${formatRp(user.saldoAyo || 0)}, sedangkan total tagihan ${formatRp(amount)}. Silakan pilih metode pembayaran lain.</span>
        </div>
        <button type="button" class="btn btn-primary btn-full" id="btn-back-methods">Pilih metode lain</button>
      `;
    } else {
      stateBlock = `
        <div class="grid-2-always">
          ${methods
            .map(
              (m) => `
            <button type="button" class="btn ${selectedMethod === m.id ? 'btn-primary' : 'btn-secondary'} btn-full" data-pay-method="${esc(m.id)}" style="font-size:13px;padding:0 10px;">
              ${esc(m.label)}${selectedMethod === m.id ? ' ✓' : ''}
            </button>
          `
            )
            .join('')}
        </div>

        <div class="card-subtle" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px;">
          ${
            selectedMethod === 'QRIS'
              ? `
            <div class="qr-box">${renderQrSvg(refCode)}</div>
            <p class="t-meta" style="text-align:center;">Pindai kode QRIS dengan aplikasi perbankan atau e-wallet kamu.</p>
          `
              : selectedMethod === 'Virtual Account'
              ? `
            <span class="badge badge-neutral">Virtual Account BCA / Mandiri</span>
            <div style="font-size:22px;font-weight:700;letter-spacing:0.06em;">8808 0812 3456 7421</div>
            <p class="t-meta" style="text-align:center;">Transfer tepat sebesar ${formatRp(amount)} untuk verifikasi otomatis.</p>
          `
              : selectedMethod === 'E-Wallet'
              ? `
            <span class="badge badge-neutral">GoPay / OVO / DANA / ShopeePay</span>
            <p class="t-label">Terhubung ke ${esc(user.nomorHp || '081234567421')}</p>
            <p class="t-meta" style="text-align:center;">Konfirmasi notifikasi di aplikasi e-wallet kamu.</p>
          `
              : `
            <span class="badge ${user.saldoAyo >= amount ? 'badge-success' : 'badge-error'}">Saldo AYO: ${formatRp(user.saldoAyo || 0)}</span>
            <p class="t-meta" style="text-align:center;">${
              user.saldoAyo >= amount
                ? 'Saldo mencukupi untuk pembayaran instan.'
                : `Kurang ${formatRp(amount - (user.saldoAyo || 0))} untuk menyelesaikan transaksi ini.`
            }</p>
          `
          }
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="btn btn-primary btn-full" id="btn-sim-success">Saya sudah bayar · Konfirmasi</button>
          ${
            !isMabar
              ? `
            <button type="button" class="btn btn-secondary btn-full" id="btn-sim-checking">Periksa status pembayaran</button>
            <button type="button" class="btn btn-outline btn-full" id="btn-sim-expired">Batalkan transaksi</button>
          `
              : `<a href="#/m11/${mabar?.mabarID || 1}" class="btn btn-outline btn-full">Kembali ke detail mabar</a>`
          }
        </div>
      `;
    }

    const contentHtml = `
      <section class="card card-lg" style="display:flex;flex-direction:column;gap:18px;">
        <div>
          <p class="t-secondary">${isMabar ? `Iuran Main Bareng · ${esc(mabar?.judul || '')}` : 'Total pembayaran'}</p>
          <div style="font-size:32px;line-height:40px;font-weight:700;margin-top:4px;">${formatRp(amount)}</div>
          <p class="t-waiting" style="font-weight:500;margin-top:6px;">
            ${esc(refCode)} · Sisa waktu <span id="pay-countdown">${formatCountdown(secondsLeft)}</span>
          </p>
        </div>

        ${stateBlock}
      </section>
    `;

    root.innerHTML = renderPlayerShell({
      title: isMabar ? 'Pembayaran iuran' : 'Pembayaran',
      activeTab: isMabar ? 'klub' : 'beranda',
      showBack: true,
      backHash: isMabar ? `#/m11/${mabar?.mabarID || 1}` : '#/m05',
      narrow: true,
      contentHtml,
    });

    if (payState === 'ready') {
      timerId = setInterval(() => {
        if (!document.getElementById('pay-countdown')) {
          cleanup();
          return;
        }
        secondsLeft = Math.max(0, secondsLeft - 1);
        document.getElementById('pay-countdown').textContent = formatCountdown(secondsLeft);
      }, 1000);
    }

    root.querySelectorAll('[data-pay-method]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedMethod = b.dataset.payMethod;
        if (selectedMethod === 'Saldo AYO' && (user.saldoAyo || 0) < amount) {
          payState = 'insufficient';
        }
        draw();
      });
    });

    root.querySelector('#btn-back-methods')?.addEventListener('click', () => {
      selectedMethod = 'QRIS';
      payState = 'ready';
      draw();
    });

    root.querySelector('#btn-sim-success')?.addEventListener('click', () => {
      cleanup();
      if (isMabar) {
        const res = store.joinMabar(mabar.mabarID, selectedMethod);
        if (!res.ok) {
          if (res.insufficientBalance) {
            payState = 'insufficient';
            draw();
            return;
          }
          showToast(res.error, 'error');
          return;
        }
        showToast(`Pembayaran iuran berhasil! Kamu resmi terdaftar di ${mabar.judul}.`, 'success');
        window.location.hash = `#/m11/${mabar.mabarID}`;
        return;
      }

      const res = store.completePayment(booking.bookingID, selectedMethod);
      if (!res.ok) {
        if (res.insufficientBalance) {
          payState = 'insufficient';
          draw();
          return;
        }
        showToast(res.error, 'error');
        return;
      }
      showToast('Pembayaran berhasil! E-tiket aktif & tersinkron ke Pengelola Venue.', 'success');
      window.location.hash = `#/m07/${booking.bookingID}`;
    });

    root.querySelector('#btn-sim-checking')?.addEventListener('click', () => {
      if (booking) store.markPaymentChecking(booking.bookingID, selectedMethod);
      payState = 'checking';
      draw();
    });

    root.querySelector('#btn-sim-expired')?.addEventListener('click', () => {
      cleanup();
      if (booking) store.expireBooking(booking.bookingID);
      payState = 'expired';
      showToast('Waktu pembayaran habis · Slot dilepas kembali.', 'waiting');
      draw();
    });
  }

  draw();
}

// M07 — Bukti Booking / E-Tiket
export function renderBookingReceiptScreen(root, bookingIDParam) {
  const bid = bookingIDParam || store.state.draftBooking.activeBookingID || 1001;
  const booking = store.getBookingFull(bid) || store.getBookingFull(1001);

  const slotLabels = (booking.slots || []).map(
    (s) => `${s.jamMulai.replace(':', '.')}–${s.jamSelesai.replace(':', '.')} WIB`
  );
  const tanggal = booking.slots?.[0]?.tanggal || '2026-11-27';

  const contentHtml = `
    <div style="display:flex;flex-direction:column;gap:6px;">
      <h2 style="font-size:22px;line-height:30px;font-weight:600;color:var(--status-success);">✓  Pembayaran berhasil</h2>
      <p class="t-secondary">Jadwal mainmu sudah aman dan tercatat otomatis pada sistem pengelola venue.</p>
    </div>

    <article class="eticket-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div>
          <span class="t-meta t-brand" style="font-weight:600;letter-spacing:0.04em;">E-TIKET · ${esc((booking.field?.jenisOlahraga || 'FUTSAL').toUpperCase())}</span>
          <h3 style="font-size:24px;line-height:32px;font-weight:700;margin-top:6px;">${esc(booking.kodeBooking)}</h3>
        </div>
        ${statusBadge(booking.statusBooking)}
      </div>

      <div>
        <div style="font-size:16px;font-weight:500;">${esc(booking.pemesanNama)}</div>
        <div style="font-size:18px;font-weight:600;margin-top:8px;">${esc(booking.venue?.namaVenue || 'Arena Cendana Bandung')}</div>
        <div class="t-secondary">${esc(booking.field?.namaLapangan || 'Futsal 1')}</div>
      </div>

      <div style="font-size:16px;font-weight:500;">
        <div>${formatLongDate(tanggal)}</div>
        <div>${slotLabels.join(', ') || '19.00–20.00 WIB'}</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:3px;color:var(--status-success);font-weight:500;">
        <div>Booking: ${esc(booking.statusBooking)}</div>
        <div>Pembayaran: ${esc(booking.payment?.statusBayar || 'Berhasil')} · ${esc(booking.payment?.metodeBayar || 'QRIS')}</div>
        <div>Slot: ${esc(booking.slots?.[0]?.status || 'Dipesan')}</div>
      </div>

      <hr class="eticket-perforation" />

      <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
        <div>
          <div class="t-meta">Total dibayar</div>
          <div style="font-size:20px;font-weight:700;">${formatRp(booking.payment?.jumlahBayar || 180000)}</div>
        </div>
        <div style="width:92px;height:92px;border:1px solid var(--border-default);border-radius:8px;padding:6px;display:flex;align-items:center;justify-content:center;">
          ${renderQrSvg(booking.kodeBooking)}
        </div>
      </div>
    </article>

    <p class="t-meta">Tunjukkan e-tiket ini saat tiba di venue.</p>

    <div style="display:flex;flex-direction:column;gap:10px;">
      <a href="#/m08" class="btn btn-primary btn-full">Lihat Aktivitas Saya</a>
      <a href="#/m02" class="btn btn-secondary btn-full">Kembali ke Beranda</a>
    </div>
  `;

  root.innerHTML = renderPlayerShell({
    title: 'Bukti booking',
    activeTab: 'aktivitas',
    showBack: true,
    backHash: '#/m08',
    narrow: true,
    contentHtml,
  });
}

// M08 — Aktivitas Saya
export function renderMyActivityScreen(root) {
  let tab = 'mendatang'; // mendatang | riwayat

  function draw() {
    const user = store.getCurrentUser();
    const firstName = user.nama.split(' ')[0];

    const myBookings = store.state.bookings
      .filter((b) => b.userID === user.userID || (user.userID === 101 && b.kodeBooking === 'AYO-2511-014'))
      .map((b) => store.getBookingFull(b.bookingID))
      .filter(Boolean);

    const visibleBookings = myBookings.filter((b) =>
      tab === 'mendatang'
        ? b.statusBooking === 'Lunas' || b.statusBooking === 'Menunggu'
        : b.statusBooking === 'Kedaluwarsa' || b.statusBooking === 'Dibatalkan'
    );

    const myMabar = store.state.mabarList.filter((m) => m.peserta.includes(firstName) || m.hostUserID === user.userID);

    const contentHtml = `
      <div class="tabs" role="tablist">
        <button type="button" class="tab-btn ${tab === 'mendatang' ? 'is-active' : ''}" data-act-tab="mendatang">Mendatang</button>
        <button type="button" class="tab-btn ${tab === 'riwayat' ? 'is-active' : ''}" data-act-tab="riwayat">Riwayat</button>
      </div>

      <section style="display:flex;flex-direction:column;gap:12px;">
        <h2 class="t-section-title">Booking lapangan</h2>
        ${
          visibleBookings.length === 0
            ? `
          <div class="empty-state">
            <h3 class="t-card-title">Belum ada booking di tab ini</h3>
            <p class="t-secondary">Cari lapangan favoritmu dan amankan jadwal main sekarang.</p>
            <a href="#/m03" class="btn btn-primary">Cari venue</a>
          </div>
        `
            : `
          <div class="grid-2">
            ${visibleBookings
              .map((b) => {
                const slot = b.slots?.[0];
                const slotRange = (b.slots || [])
                  .map((s) => `${s.jamMulai.replace(':', '.')}–${s.jamSelesai.replace(':', '.')}`)
                  .join(', ');
                const isWaiting = b.statusBooking === 'Menunggu';
                return `
                <article class="card" style="display:flex;flex-direction:column;gap:10px;">
                  <div>${statusBadge(`${b.statusBooking} · Pembayaran ${b.payment?.statusBayar || b.statusBooking}`)}</div>
                  <div>
                    <h3 style="font-size:18px;font-weight:600;">${esc(b.venue?.namaVenue || 'Arena Cendana Bandung')}</h3>
                    <p class="t-label" style="margin-top:2px;">${esc(b.field?.namaLapangan || 'Futsal 1')}</p>
                    <p class="t-secondary">${formatShortDate(slot?.tanggal || '2026-11-27')} · ${slotRange || '19.00–20.00'} WIB</p>
                  </div>
                  <p class="t-label">${esc(b.kodeBooking)} · ${formatRp(b.payment?.jumlahBayar || 180000)}</p>
                  ${
                    isWaiting
                      ? `<button type="button" class="btn btn-primary btn-full" data-resume-pay="${b.bookingID}">Lanjutkan pembayaran</button>`
                      : `<a href="#/m07/${b.bookingID}" class="btn btn-primary btn-full">Buka e-tiket</a>`
                  }
                </article>
              `;
              })
              .join('')}
          </div>
        `
        }
      </section>

      <section style="display:flex;flex-direction:column;gap:12px;">
        <h2 class="t-section-title">Aktivitas komunitas &amp; Gametime</h2>
        <div class="grid-2">
          ${myMabar
            .map(
              (m) => `
            <a href="#/m11/${m.mabarID}" class="card card-interactive" style="display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="t-card-title">${esc(m.judul)}</span>
                <span class="badge badge-success">Terdaftar</span>
              </div>
              <p class="t-meta">${formatShortDate(m.tanggal)} · ${m.jamMulai.replace(':', '.')}–${m.jamSelesai.replace(':', '.')} WIB</p>
              <p class="t-meta">${m.peserta.length}/${m.kuota} peserta · ${esc(m.namaVenue)}</p>
            </a>
          `
            )
            .join('')}

          <a href="#/m16" class="card card-interactive" style="display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="t-card-title">Gametime &amp; Leaderboard</span>
              <span class="badge badge-brand">Cendana FC 3–2 Garuda FC</span>
            </div>
            <p class="t-meta">Catat skor laga, lihat klasemen tim, dan tonton klip MatchCam.</p>
          </a>

          <a href="#/m18" class="card card-interactive" style="display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="t-card-title">MatchCam · Klip Highlight ›</span>
              <span class="badge badge-neutral">${store.state.matchcamClips.length} klip</span>
            </div>
            <p class="t-meta">Putar ulang dan unduh gol terbaik pertandinganmu.</p>
          </a>
        </div>
      </section>
    `;

    root.innerHTML = renderPlayerShell({
      title: 'Aktivitas Saya',
      activeTab: 'aktivitas',
      showBack: true,
      backHash: '#/m02',
      contentHtml,
    });

    root.querySelectorAll('[data-act-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.actTab;
        draw();
      });
    });

    root.querySelectorAll('[data-resume-pay]').forEach((b) => {
      b.addEventListener('click', () => {
        store.setDraftBooking({ activeBookingID: Number(b.dataset.resumePay), paymentContext: 'booking' });
        window.location.hash = '#/m06';
      });
    });
  }

  draw();
}
