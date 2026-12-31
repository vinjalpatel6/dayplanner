'use strict';
/*
 * Google sign-in return page.
 * Google puts a short-lived, read-only access token in the "#..." part of this page's address
 * (that part is never sent to any server). This script:
 *   1. removes it from the address bar and browser history straight away,
 *   2. hands it only to DayPlanner windows on this same site (a BroadcastChannel cannot be
 *      read by any other website),
 *   3. closes itself (pop-up) or returns to the planner (full-page sign-in).
 * DayPlanner checks the "state" value it created before accepting anything.
 */
(function () {
  const out = document.getElementById('msg');
  const p = new URLSearchParams(location.hash.slice(1) || location.search.slice(1));
  history.replaceState(null, '', location.pathname);

  const m = /^([A-Za-z0-9_-]{16,64})\.(p|r)$/.exec(p.get('state') || '');
  if (!m) { out.textContent = 'Nothing to do here. You can close this window.'; return; }
  const msg = {
    state: m[1],
    token: p.get('access_token') || '',
    expires: p.get('expires_in') || '',
    scope: p.get('scope') || '',
    error: p.get('error') || '',
  };

  if (m[2] === 'p') {
    // Pop-up: tell the planner window, then close.
    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel('dp-oauth'); bc.postMessage(msg); bc.close();
    } else {
      // Older browsers: a same-site storage event, removed immediately.
      try { localStorage.setItem('dp.oauth.msg', JSON.stringify(msg)); localStorage.removeItem('dp.oauth.msg'); } catch (e) { /* ignore */ }
    }
    out.textContent = msg.error ? 'Sign-in was cancelled. You can close this window.' : 'Connected ✓ You can close this window.';
    setTimeout(() => window.close(), 400);
  } else {
    // Full-page sign-in (pop-ups blocked): pass it back within this tab only.
    try { sessionStorage.setItem('dp.g.handoff', JSON.stringify(msg)); } catch (e) { /* ignore */ }
    let back = '#/today';
    try { back = sessionStorage.getItem('dp.g.return') || back; sessionStorage.removeItem('dp.g.return'); } catch (e) { /* ignore */ }
    location.replace('./' + (/^#\/[a-z]+$/.test(back) ? back : '#/today'));
  }
})();
