import { store } from '../../data/store.js';
import { esc, openModal, closeModal, showToast } from '../../components/ui.js';

export function renderAuthScreen(root, initialMode = 'login') {
  let activeMode = initialMode; // 'login' | 'register'
  let showPassword = false;
  let errorMsg = '';
  let formValues = {
    identifier: '',
    password: '',
    nama: '',
    email: '',
    nomorHp: '',
    accountType: 'player',
  };

  function draw() {
    const isReg = activeMode === 'register';

    root.innerHTML = `
      <div class="auth-page">
        <section class="auth-hero" aria-label="Tentang AYO Indonesia">
          <div style="display:flex;flex-direction:column;gap:24px;">
            <div style="background:#FFFFFF;padding:10px 16px;border-radius:10px;align-self:flex-start;display:inline-flex;">
              <img src="assets/icons/ayo-logo.svg" alt="AYO Indonesia" width="72" height="38" class="ayo-logo-lg" />
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              <span class="auth-hero-pill">● Platform Olahraga &amp; Venue Management</span>
              <h1 style="font-size:34px;line-height:42px;font-weight:700;letter-spacing:-0.01em;">
                Satu platform untuk main, kelola klub, dan atur venue.
              </h1>
              <p style="font-size:15px;line-height:23px;color:var(--brand-on-dark-muted);max-width:440px;">
                Temukan lapangan terbaik di Bandung &amp; Cimahi, atur jadwal mabar, catat kas klub secara transparan, atau kelola operasional venue secara real-time.
              </p>
            </div>

            <img src="assets/images/arena-cendana.png" alt="Lapangan olahraga AYO Indonesia" class="auth-hero-photo" />
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.18);">
            <div>
              <div style="font-size:20px;font-weight:700;">${store.state.venues.length}+</div>
              <div style="font-size:12px;color:var(--brand-on-dark-muted);">Venue aktif</div>
            </div>
            <div>
              <div style="font-size:20px;font-weight:700;">${store.state.lapangan.length}+</div>
              <div style="font-size:12px;color:var(--brand-on-dark-muted);">Lapangan siap booking</div>
            </div>
            <div>
              <div style="font-size:20px;font-weight:700;">7</div>
              <div style="font-size:12px;color:var(--brand-on-dark-muted);">Cabang olahraga</div>
            </div>
          </div>
        </section>

        <main class="auth-main">
          <div class="auth-card">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <img src="assets/icons/ayo-logo.svg" alt="AYO Indonesia" width="64" height="34" class="ayo-logo-md" />
              <h2 style="font-size:26px;line-height:34px;font-weight:600;color:var(--text-primary);">
                ${isReg ? 'Buat akun AYO' : 'Selamat datang kembali'}
              </h2>
              <p class="t-secondary">
                ${isReg ? 'Daftar sebagai pemain komunitas atau mitra pengelola venue.' : 'Masuk untuk mengamankan jadwal main atau mengelola venuemu.'}
              </p>
            </div>

            <div class="tabs" role="tablist">
              <button type="button" class="tab-btn ${!isReg ? 'is-active' : ''}" id="tab-auth-login" role="tab" aria-selected="${!isReg}">Masuk</button>
              <button type="button" class="tab-btn ${isReg ? 'is-active' : ''}" id="tab-auth-register" role="tab" aria-selected="${isReg}">Daftar</button>
            </div>

            ${
              errorMsg
                ? `<div class="alert alert-error" role="alert"><span class="alert-title">Gagal ${isReg ? 'mendaftar' : 'masuk'}</span><span>${esc(errorMsg)}</span></div>`
                : ''
            }

            ${
              !isReg
                ? `
              <form id="auth-login-form" style="display:flex;flex-direction:column;gap:16px;" novalidate>
                <div class="field">
                  <label class="field-label" for="login-id">Email atau nomor ponsel</label>
                  <input id="login-id" class="input ${errorMsg ? 'is-error' : ''}" type="text" autocomplete="username" value="${esc(formValues.identifier)}" placeholder="nama@email.com atau 0812xxxxxxxx" required />
                </div>

                <div class="field">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <label class="field-label" for="login-pw">Kata sandi</label>
                    <button type="button" class="btn btn-text btn-sm" id="btn-toggle-pw" style="min-height:24px;font-size:12px;">
                      ${showPassword ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                  </div>
                  <input id="login-pw" class="input ${errorMsg ? 'is-error' : ''}" type="${showPassword ? 'text' : 'password'}" autocomplete="current-password" value="${esc(formValues.password)}" placeholder="Masukkan kata sandi" required />
                </div>

                <div style="display:flex;justify-content:flex-end;margin-top:-6px;">
                  <button type="button" class="btn btn-text btn-sm" id="btn-forgot-pw" style="min-height:28px;">Lupa kata sandi?</button>
                </div>

                <button type="submit" class="btn btn-primary btn-full">Masuk</button>
              </form>

              <details class="auth-disclosure">
                <summary>
                  <span>Info akun terdaftar (Pemain / Host / Manajer / Pengelola)</span>
                  <span>⌄</span>
                </summary>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  <button type="button" class="auth-acc-row" data-fill-email="dita.pramesti@contoh.id">
                    <div>
                      <div style="font-size:13px;font-weight:600;">Dita Pramesti</div>
                      <div class="t-meta">dita.pramesti@contoh.id</div>
                    </div>
                    <span class="badge badge-neutral">Pemain</span>
                  </button>
                  <button type="button" class="auth-acc-row" data-fill-email="fajar.maulana@contoh.id">
                    <div>
                      <div style="font-size:13px;font-weight:600;">Fajar Maulana</div>
                      <div class="t-meta">fajar.maulana@contoh.id</div>
                    </div>
                    <span class="badge badge-waiting">Host Mabar</span>
                  </button>
                  <button type="button" class="auth-acc-row" data-fill-email="raka.putra@contoh.id">
                    <div>
                      <div style="font-size:13px;font-weight:600;">Raka Putra</div>
                      <div class="t-meta">raka.putra@contoh.id</div>
                    </div>
                    <span class="badge badge-brand">Manajer Klub</span>
                  </button>
                  <button type="button" class="auth-acc-row" data-fill-email="budi.santoso@ayo.co.id">
                    <div>
                      <div style="font-size:13px;font-weight:600;">Budi Santoso</div>
                      <div class="t-meta">budi.santoso@ayo.co.id</div>
                    </div>
                    <span class="badge badge-success">Pengelola Venue</span>
                  </button>
                  <p class="t-meta" style="margin-top:2px;">Klik salah satu baris untuk mengisi email &amp; kata sandi, atau ketik salah satu dari 50 email user di database SQL (kata sandi min. 6 karakter).</p>
                </div>
              </details>
            `
                : `
              <form id="auth-register-form" style="display:flex;flex-direction:column;gap:14px;" novalidate>
                <div class="field">
                  <label class="field-label">Daftar sebagai</label>
                  <div class="grid-2-always">
                    <button type="button" class="btn ${formValues.accountType === 'player' ? 'btn-primary' : 'btn-outline'} btn-sm" data-acct-type="player">Pemain / Komunitas</button>
                    <button type="button" class="btn ${formValues.accountType === 'admin' ? 'btn-primary' : 'btn-outline'} btn-sm" data-acct-type="admin">Pengelola Venue</button>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="reg-nama">Nama lengkap</label>
                  <input id="reg-nama" class="input" type="text" value="${esc(formValues.nama)}" placeholder="Contoh: Raka Pratama" required />
                </div>
                <div class="field">
                  <label class="field-label" for="reg-email">Email</label>
                  <input id="reg-email" class="input" type="email" value="${esc(formValues.email)}" placeholder="nama@email.com" required />
                </div>
                <div class="field">
                  <label class="field-label" for="reg-hp">Nomor ponsel</label>
                  <input id="reg-hp" class="input" type="tel" value="${esc(formValues.nomorHp)}" placeholder="0812xxxxxxxx" />
                </div>
                <div class="field">
                  <label class="field-label" for="reg-pw">Kata sandi</label>
                  <input id="reg-pw" class="input" type="password" placeholder="Minimal 6 karakter" required />
                </div>
                <button type="submit" class="btn btn-primary btn-full">Daftar &amp; masuk</button>
              </form>
            `
            }

            <p class="t-meta" style="text-align:center;">
              Dengan melanjutkan, kamu menyetujui Syarat &amp; Ketentuan serta Kebijakan Privasi AYO Indonesia.
            </p>
          </div>
        </main>
      </div>
    `;

    root.querySelector('#tab-auth-login')?.addEventListener('click', () => {
      activeMode = 'login';
      errorMsg = '';
      draw();
    });

    root.querySelector('#tab-auth-register')?.addEventListener('click', () => {
      activeMode = 'register';
      errorMsg = '';
      draw();
    });

    root.querySelector('#btn-toggle-pw')?.addEventListener('click', () => {
      formValues.identifier = root.querySelector('#login-id')?.value || '';
      formValues.password = root.querySelector('#login-pw')?.value || '';
      showPassword = !showPassword;
      draw();
    });

    root.querySelector('#btn-forgot-pw')?.addEventListener('click', () => {
      openModal({
        title: 'Reset kata sandi',
        bodyHtml: `
          <div style="display:flex;flex-direction:column;gap:12px;">
            <p class="t-secondary">Masukkan alamat email akun AYO kamu untuk menerima tautan pengaturan ulang kata sandi.</p>
            <div class="field">
              <label class="field-label" for="fp-email">Email terdaftar</label>
              <input id="fp-email" class="input" type="email" placeholder="nama@email.com" value="${esc(formValues.identifier)}" />
            </div>
          </div>
        `,
        actionsHtml: `
          <button type="button" class="btn btn-primary btn-full" id="fp-send">Kirim tautan reset</button>
          <button type="button" class="btn btn-outline btn-full" id="fp-cancel">Batal</button>
        `,
        onMount: (ov) => {
          ov.querySelector('#fp-cancel')?.addEventListener('click', closeModal);
          ov.querySelector('#fp-send')?.addEventListener('click', () => {
            const em = ov.querySelector('#fp-email').value.trim();
            if (!em || !em.includes('@')) {
              showToast('Masukkan alamat email yang valid.', 'error');
              return;
            }
            closeModal();
            showToast(`Instruksi reset kata sandi dikirim ke ${em}.`, 'success');
          });
        },
      });
    });

    root.querySelectorAll('[data-fill-email]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const email = btn.dataset.fillEmail;
        formValues.identifier = email;
        formValues.password = 'ayo2026';
        errorMsg = '';
        const idEl = root.querySelector('#login-id');
        const pwEl = root.querySelector('#login-pw');
        if (idEl) idEl.value = email;
        if (pwEl) pwEl.value = 'ayo2026';
        idEl?.focus();
      });
    });

    root.querySelectorAll('[data-acct-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        formValues.nama = root.querySelector('#reg-nama')?.value || '';
        formValues.email = root.querySelector('#reg-email')?.value || '';
        formValues.nomorHp = root.querySelector('#reg-hp')?.value || '';
        formValues.accountType = btn.dataset.acctType;
        draw();
      });
    });

    root.querySelector('#auth-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      formValues.identifier = root.querySelector('#login-id').value;
      formValues.password = root.querySelector('#login-pw').value;
      const res = store.login(formValues.identifier, formValues.password);
      if (!res.ok) {
        errorMsg = res.error;
        draw();
        return;
      }
      showToast(`Selamat datang, ${res.user.nama}!`, 'success');
      window.location.hash = res.isAdmin ? '#/d01' : '#/m02';
    });

    root.querySelector('#auth-register-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      formValues.nama = root.querySelector('#reg-nama').value;
      formValues.email = root.querySelector('#reg-email').value;
      formValues.nomorHp = root.querySelector('#reg-hp').value;
      const pw = root.querySelector('#reg-pw').value;
      const res = store.register({
        nama: formValues.nama,
        email: formValues.email,
        nomorHp: formValues.nomorHp,
        kataSandi: pw,
        accountType: formValues.accountType,
      });
      if (!res.ok) {
        errorMsg = res.error;
        draw();
        return;
      }
      showToast(`Akun ${res.user.nama} berhasil dibuat!`, 'success');
      window.location.hash = res.isAdmin ? '#/d01' : '#/m02';
    });
  }

  draw();
}
