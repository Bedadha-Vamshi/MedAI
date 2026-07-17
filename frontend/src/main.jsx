import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './admin.css';
import './customer.css';
import './ai.css';

// ── Pre-boot: clear any stale/expired JWT before React mounts ──────────────
// This runs synchronously, before AuthContext even initialises.
// Prevents the stale-token → 401 → /login?expired=true redirect loop.
(function clearStaleTokens() {
  ['localStorage', 'sessionStorage'].forEach((storeName) => {
    const store = window[storeName];
    const token = store.getItem('token');
    if (!token) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp && Date.now() / 1000 > payload.exp;
      if (isExpired) {
        store.removeItem('token');
        store.removeItem('user');
        console.info(`[PharmaCare] Cleared expired token from ${storeName}`);
      }
    } catch {
      // Malformed token — remove it
      store.removeItem('token');
      store.removeItem('user');
      console.warn(`[PharmaCare] Removed malformed token from ${storeName}`);
    }
  });
})();
// ───────────────────────────────────────────────────────────────────────────

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
