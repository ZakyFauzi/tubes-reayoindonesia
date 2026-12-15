import { store } from './data/store.js';
import { showToast } from './components/ui.js';

import { renderAuthScreen } from './views/player/auth.js';
import { renderHomeScreen } from './views/player/home.js';
import { renderVenueSearchScreen, renderVenueDetailScreen } from './views/player/venues.js';
import { renderBookingSummaryScreen, renderPaymentScreen, renderBookingReceiptScreen, renderMyActivityScreen } from './views/player/booking.js';
import { renderClubScreen, renderMabarListScreen, renderMabarDetailScreen, renderCreateMabarScreen } from './views/player/club.js';
import { renderSparringScreen, renderMatchChatScreen, renderTacticsBoardScreen, renderGametimeScreen, renderLeaderboardScreen, renderMatchCamScreen } from './views/player/match.js';
import { renderTournamentRosterScreen, renderProfileKycScreen, renderKasScreen, renderDisburseScreen } from './views/player/governance.js';

import { renderAdminDashboardScreen } from './views/admin/dashboard.js';
import { renderAdminScheduleScreen } from './views/admin/schedule.js';
import { renderAdminBookingsScreen, renderAdminBookingDetailScreen } from './views/admin/bookings.js';
import { renderAdminVenueScreen } from './views/admin/venue.js';
import { renderAdminAnalyticsScreen } from './views/admin/analytics.js';

const root = document.getElementById('app');

function parseHash() {
  const raw = window.location.hash || '#/login';
  const cleaned = raw.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  return { route: (parts[0] || 'login').toLowerCase(), param: parts[1] || null };
}

function isUserTyping() {
  const el = document.activeElement;
  if (!el) return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}

function renderRoute(preserveScroll = false) {
  const { route, param } = parseHash();
  const authed = store.isAuthenticated();
  const isAuthRoute = route === 'login' || route === 'register' || route === 'm01' || route === 'm01-register';

  // Route Guard 1: Must log in first
  if (!authed && !isAuthRoute) {
    window.location.hash = '#/login';
    return;
  }

  // Route Guard 2: Already logged in -> redirect away from login page to role home
  if (authed && isAuthRoute) {
    window.location.hash = store.state.session.mode === 'admin' ? '#/d01' : '#/m02';
    return;
  }

  // Route Guard 3: Prevent cross-role URL access
  if (authed) {
    if (store.state.session.mode === 'admin' && route.startsWith('m')) {
      window.location.hash = '#/d01';
      return;
    }
    if (store.state.session.mode === 'player' && route.startsWith('d')) {
      window.location.hash = '#/m02';
      return;
    }
  }

  if (!preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  switch (route) {
    // Public Auth Portal (M01)
    case 'login':
    case 'm01':
      return renderAuthScreen(root, 'login');
    case 'register':
    case 'm01-register':
      return renderAuthScreen(root, 'register');

    // Player / Host / Club PWA (M02 - M22)
    case 'm02':
      return renderHomeScreen(root);
    case 'm03':
      return renderVenueSearchScreen(root);
    case 'm04':
      return renderVenueDetailScreen(root, param);
    case 'm05':
      return renderBookingSummaryScreen(root);
    case 'm06':
      return renderPaymentScreen(root, 'booking');
    case 'm06-iuran':
      return renderPaymentScreen(root, 'mabar');
    case 'm07':
      return renderBookingReceiptScreen(root, param);
    case 'm08':
      return renderMyActivityScreen(root);
    case 'm09':
      return renderClubScreen(root);
    case 'm10':
      return renderMabarListScreen(root);
    case 'm11':
      return renderMabarDetailScreen(root, param);
    case 'm12':
      return renderCreateMabarScreen(root);
    case 'm13':
      return renderSparringScreen(root);
    case 'm14':
      return renderMatchChatScreen(root);
    case 'm15':
      return renderTacticsBoardScreen(root);
    case 'm16':
      return renderGametimeScreen(root);
    case 'm17':
      return renderLeaderboardScreen(root);
    case 'm18':
      return renderMatchCamScreen(root);
    case 'm19':
      return renderTournamentRosterScreen(root);
    case 'm20':
      return renderProfileKycScreen(root);
    case 'm21':
      return renderKasScreen(root);
    case 'm22':
      return renderDisburseScreen(root, param);

    // Venue Manager / Admin Dashboard (D01 - D06)
    case 'd01':
      return renderAdminDashboardScreen(root);
    case 'd02':
      return renderAdminScheduleScreen(root);
    case 'd03':
      return renderAdminBookingsScreen(root);
    case 'd04':
      return renderAdminBookingDetailScreen(root, param);
    case 'd05':
      return renderAdminVenueScreen(root);
    case 'd06':
      return renderAdminAnalyticsScreen(root);

    default:
      window.location.hash = authed ? (store.state.session.mode === 'admin' ? '#/d01' : '#/m02') : '#/login';
  }
}

// Global delegated logout handler
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-logout]')) {
    store.logout();
    showToast('Kamu telah keluar dari akun.');
    window.location.hash = '#/login';
  }
});

// Capture PWA install prompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__ayoDeferredInstallPrompt = e;
  if ((window.location.hash || '').startsWith('#/m02')) {
    renderRoute();
  }
});

// Register Service Worker for offline PWA capability
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('SW registration skipped:', err);
    });
  });
}

async function syncCloudAndRefresh(force = false) {
  const updated = await store.hydrateFromSupabase(force);
  if (updated && !isUserTyping()) {
    renderRoute(true);
  }
}

window.addEventListener('hashchange', () => {
  renderRoute(false);
  syncCloudAndRefresh(false);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    syncCloudAndRefresh(true);
  }
});

if (!window.location.hash) {
  window.location.hash = store.isAuthenticated()
    ? store.state.session.mode === 'admin'
      ? '#/d01'
      : '#/m02'
    : '#/login';
}
renderRoute(false);
syncCloudAndRefresh(true);
