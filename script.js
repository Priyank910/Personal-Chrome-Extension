/* =====================================================================
   AURA — Dusk Courtyard Concrete  |  script.js
   Preserves all existing chrome.storage.local keys verbatim:
   - aura_user
   - aura_favs
   - aura_notes ({ id, title, body, cr, up, ... })
   - cache_weather_cache / cache_weather_cache_ip
   Adds only non-destructive key: aura_notes_masked (default true)
   ===================================================================== */
(function () {
  'use strict';

  /* ─── Storage (non-destructive wrapper) ─── */
  const Store = {
    _c: typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local,
    async get(k) {
      if (this._c) {
        try {
          return new Promise(resolve => {
            chrome.storage.local.get([k], data => {
              if (chrome.runtime?.lastError) {
                console.warn('Storage read error:', chrome.runtime.lastError);
                resolve(null);
              } else {
                resolve(data && k in data ? data[k] : null);
              }
            });
          });
        } catch (err) {
          console.warn('Storage API inaccessible:', err);
          return null;
        }
      }
      try {
        const raw = localStorage.getItem(k);
        return raw === null ? null : JSON.parse(raw);
      } catch {
        return localStorage.getItem(k);
      }
    },
    async set(k, v) {
      if (this._c) {
        try {
          return new Promise(resolve => {
            chrome.storage.local.set({ [k]: v }, () => {
              if (chrome.runtime?.lastError) {
                console.warn('Storage write error:', chrome.runtime.lastError);
              }
              resolve();
            });
          });
        } catch (err) {
          console.warn('Storage API inaccessible:', err);
          return;
        }
      }
      localStorage.setItem(k, JSON.stringify(v));
    }
  };

  /* ─── SVG Icons (consistent 1.75px stroke) ─── */
  const ICONS = {
    eye: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    copy: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    edit: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    close: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    cloudSun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M17.66 6.34l1.41-1.41M16 12a4 4 0 0 0-7.75-1.35"/><path d="M17.5 19H7a4 4 0 1 1 .9-7.9 5.5 5.5 0 0 1 10.6 1.9A3 3 0 0 1 17.5 19z"/></svg>',
    cloud: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H7a4 4 0 1 1 .9-7.9 5.5 5.5 0 0 1 10.6 1.9A3 3 0 0 1 17.5 19z"/></svg>',
    rain: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15H7a4 4 0 1 1 .9-7.9 5.5 5.5 0 0 1 10.6 1.9A3 3 0 0 1 17.5 15z"/><line x1="9" y1="18" x2="8" y2="21"/><line x1="13" y1="18" x2="12" y2="21"/><line x1="17" y1="18" x2="16" y2="21"/></svg>',
    storm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15H7a4 4 0 1 1 .9-7.9 5.5 5.5 0 0 1 10.6 1.9A3 3 0 0 1 17.5 15z"/><polyline points="13 15 10 19 13.5 19 11.5 22"/></svg>',
    fog: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="6" y1="13" x2="18" y2="13"/><line x1="3" y1="17" x2="21" y2="17"/></svg>',
    snow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/><line x1="18.4" y1="5.6" x2="5.6" y2="18.4"/></svg>',
    moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
  };

  /* ─── Helpers ─── */
  function esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function uid() {
    return Math.random().toString(36).substring(2, 11);
  }

  function fmtDate(d) {
    const date = d instanceof Date ? d : new Date(d);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function shortUrl(url) {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./, '') + (u.pathname !== '/' ? u.pathname : '');
    } catch {
      return url;
    }
  }

  function hashWidth(str, minPct, maxPct) {
    let h = 0;
    const s = String(str || 'note');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return minPct + (h % (maxPct - minPct));
  }

  /* ─── DOM ─── */
  const $ = s => document.querySelector(s);
  const DOM = {
    weatherIcon:   $('#weather-icon'),
    weatherTemp:   $('#weather-temp'),
    weatherCity:   $('#weather-city'),
    greeting:      $('#greeting'),
    heroName:      $('#hero-name'),
    settingsBtn:   $('#settings-btn'),

    arcProgress:   $('#arc-progress'),
    arcMarker:     $('#arc-marker'),
    arcHalo:       $('#arc-marker-halo'),
    arcStart:      $('#arc-start-label'),
    arcPhase:      $('#arc-phase-label'),
    arcEnd:        $('#arc-end-label'),

    clockHM:       $('#clock-hm'),
    clockSec:      $('#clock-sec'),
    clockAMPM:     $('#clock-ampm'),
    dayName:       $('#day-name'),
    fullDate:      $('#full-date'),

    searchInput:   $('#search-input'),
    searchResults: $('#search-results'),

    favTrack:      $('#favorites-track'),

    notesCount:    $('#notes-count'),
    notesList:     $('#notes-list'),
    notesEmpty:    $('#notes-empty'),
    notesEmptyAdd: $('#notes-empty-add'),
    addNoteBtn:    $('#add-note-btn'),
    toggleMaskBtn: $('#toggle-mask-btn'),
    maskIcon:      $('#mask-icon'),
    maskLabel:     $('#mask-label'),

    jokeSetup:     $('#joke-setup'),
    jokePunch:     $('#joke-punchline'),
    jokeRefresh:   $('#joke-refresh'),
    jokeCategory:  $('#joke-category'),

    toast:         $('#toast'),

    onboardDlg:    $('#onboarding-dialog'),
    onboardForm:   $('#onboarding-form'),
    onboardName:   $('#onboarding-name'),

    favDlg:        $('#fav-dialog'),
    favForm:       $('#fav-form'),
    favTitle:      $('#fav-dialog-title'),
    favNameIn:     $('#fav-name-input'),
    favUrlIn:      $('#fav-url-input'),
    favError:      $('#fav-error'),
    favCancelBtn:  $('#fav-cancel-btn'),

    noteDlg:       $('#note-dialog'),
    noteForm:      $('#note-form'),
    noteTitle:     $('#note-dialog-title'),
    noteTitleIn:   $('#note-title-input'),
    noteBodyIn:    $('#note-body-input'),
    noteMetaInfo:  $('#note-meta-info'),
    noteCopyBtn:   $('#note-modal-copy'),
    noteDeleteBtn: $('#note-delete-btn'),
    noteCancelBtn: $('#note-cancel-btn'),

    settingsDlg:      $('#settings-dialog'),
    settingsForm:     $('#settings-form'),
    settingsName:     $('#settings-name'),
    settingsMaskDef:  $('#settings-mask-default'),
    settingsCancelBtn:$('#settings-cancel-btn')
  };

  /* ─── State ─── */
  let userName = '';
  let favorites = [];
  let notes = [];
  let notesMaskedByDefault = true;
  const revealedNoteIds = new Set();

  let editFavIdx = -1;
  let editNoteId = null;
  let deleteConfirmTimer = null;
  let deleteArmed = false;
  let toastTimer = null;
  let punchTimer = null;
  let srIdx = -1;

  /* ─── Dialog Light-Dismiss Fallback (for browsers without closedBy) ─── */
  function setupDialogs() {
    document.querySelectorAll('[data-close-dialog]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close('cancel');
      });
    });

    // Clear returnValue cleanly on close so stale values never leak
    document.querySelectorAll('dialog.aura-dialog').forEach(dlg => {
      dlg.addEventListener('close', () => {
        dlg.returnValue = '';
      });
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dlg) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog[closedby="any"]').forEach(dlg => {
        let pressedOutside = false;
        dlg.addEventListener('pointerdown', e => {
          pressedOutside = isOutside(e, dlg);
        });
        dlg.addEventListener('pointerup', e => {
          if (pressedOutside && isOutside(e, dlg)) dlg.close('backdrop');
        });
      });
    }

    // Prevent Escape from bypassing onboarding when no name is saved
    DOM.onboardDlg.addEventListener('cancel', e => {
      if (!userName) e.preventDefault();
    });
  }

  /* ─── Toast ─── */
  function showToast(message) {
    DOM.toast.textContent = message;
    DOM.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      DOM.toast.classList.remove('show');
    }, 2100);
  }

  /* ─── Clipboard Helper ─── */
  async function copyText(text, label = 'Copied to clipboard') {
    const value = String(text ?? '');
    try {
      await navigator.clipboard.writeText(value);
      showToast(label);
      return true;
    } catch {
      // Fallback for restricted contexts
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(label);
        return true;
      } catch {
        showToast('Copy failed — select text manually');
        return false;
      } finally {
        ta.remove();
      }
    }
  }

  /* ─── Subtle Obsidian Pointer Spotlight (60fps smooth) ─── */
  function setupSpotlight() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = 50, ty = 40, cx = 50, cy = 40, raf = null;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      document.documentElement.style.setProperty('--mx', `${cx.toFixed(2)}%`);
      document.documentElement.style.setProperty('--my', `${cy.toFixed(2)}%`);
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    };

    document.addEventListener('pointermove', e => {
      tx = (e.clientX / window.innerWidth) * 100;
      ty = (e.clientY / window.innerHeight) * 100;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* =================================================================
     CLOCK, GREETING & MINIMAL ORBITAL TIME ARC
     ================================================================= */
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  const ARC_CX = 270;
  const ARC_CY = 250;
  const ARC_R = 222;
  const ARC_LEN = Math.PI * ARC_R;

  function greetText(h) {
    if (h >= 5 && h < 12) return 'Good morning,';
    if (h >= 12 && h < 17) return 'Good afternoon,';
    if (h >= 17 && h < 21) return 'Good evening,';
    return 'Good night,';
  }

  function updateSolarArc(now) {
    if (!DOM.arcProgress || !DOM.arcMarker) return;
    const hrs = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const isDay = hrs >= 6 && hrs < 18;
    const rawProgress = isDay ? (hrs - 6) / 12 : (hrs >= 18 ? hrs - 18 : hrs + 6) / 12;
    const progress = Math.max(0, Math.min(1, rawProgress));

    if (DOM.arcPhase) {
      DOM.arcPhase.textContent = `${isDay ? 'Day' : 'Night'} ${Math.round(progress * 100)}%`;
    }

    DOM.arcProgress.setAttribute('stroke-dasharray', `${ARC_LEN}`);
    DOM.arcProgress.setAttribute('stroke-dashoffset', `${ARC_LEN * (1 - progress)}`);

    const angle = Math.PI * (1 - progress);
    const x = ARC_CX + ARC_R * Math.cos(angle);
    const y = ARC_CY - ARC_R * Math.sin(angle);
    DOM.arcMarker.setAttribute('cx', x.toFixed(1));
    DOM.arcMarker.setAttribute('cy', y.toFixed(1));
    DOM.arcHalo.setAttribute('cx', x.toFixed(1));
    DOM.arcHalo.setAttribute('cy', y.toFixed(1));
  }

  function tickClock() {
    const now = new Date();
    const h = now.getHours();
    const h12 = h % 12 || 12;
    DOM.clockHM.textContent = `${h12}:${String(now.getMinutes()).padStart(2, '0')}`;
    DOM.clockSec.textContent = String(now.getSeconds()).padStart(2, '0');
    DOM.clockAMPM.textContent = h >= 12 ? 'PM' : 'AM';
    DOM.dayName.textContent = DAYS[now.getDay()];
    DOM.fullDate.textContent = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
    DOM.greeting.textContent = greetText(h);
    updateSolarArc(now);
  }

  /* =================================================================
     USER / ONBOARDING (preserves aura_user)
     ================================================================= */
  async function initUser() {
    userName = (await Store.get('aura_user')) || '';
    if (!userName) {
      DOM.heroName.textContent = 'Welcome';
      DOM.onboardDlg.showModal();
      DOM.onboardName.focus();
    } else {
      DOM.heroName.textContent = userName;
    }
  }

  DOM.onboardForm.addEventListener('submit', e => {
    e.preventDefault();
    userName = DOM.onboardName.value.trim() || 'Priyank';
    Store.set('aura_user', userName);
    DOM.heroName.textContent = userName;
    DOM.onboardDlg.close('save');
  });

  /* =================================================================
     FAVORITES (preserves aura_favs)
     ================================================================= */
  const DEF_FAVS = [
    { name: 'Google',         url: 'https://google.com' },
    { name: 'YouTube',        url: 'https://youtube.com' },
    { name: 'GitHub',         url: 'https://github.com' },
    { name: 'Gmail',          url: 'https://mail.google.com' },
    { name: 'Twitter',        url: 'https://x.com' },
    { name: 'Reddit',         url: 'https://reddit.com' },
    { name: 'ChatGPT',        url: 'https://chatgpt.com' },
    { name: 'Stack Overflow', url: 'https://stackoverflow.com' }
  ];

  function favIcon(url) {
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
    } catch {
      return '';
    }
  }

  function renderFavs() {
    DOM.favTrack.innerHTML = '';

    favorites.forEach((fav, i) => {
      const cell = document.createElement('a');
      cell.className = 'fav-cell';
      cell.href = /^https?:\/\//i.test(fav.url) ? fav.url : '#';
      cell.target = '_blank';
      cell.rel = 'noopener noreferrer';

      const ico = favIcon(fav.url);
      cell.innerHTML = `
        <div class="fav-actions">
          <button type="button" class="fav-act edit" data-i="${i}" title="Edit ${esc(fav.name)}" aria-label="Edit ${esc(fav.name)}">${ICONS.edit}</button>
          <button type="button" class="fav-act delete" data-i="${i}" title="Remove ${esc(fav.name)}" aria-label="Remove ${esc(fav.name)}">${ICONS.close}</button>
        </div>
        <div class="fav-icon">
          ${ico ? `<img src="${ico}" alt="" loading="lazy" />` : ICONS.globe}
        </div>
        <span class="fav-label">${esc(fav.name)}</span>
      `;

      // Graceful fallback if favicon fails to load
      const img = cell.querySelector('img');
      if (img) {
        img.addEventListener('error', () => {
          img.parentElement.innerHTML = ICONS.globe;
        }, { once: true });
      }

      DOM.favTrack.appendChild(cell);
    });

    const divider = document.createElement('div');
    divider.className = 'fav-divider';
    divider.setAttribute('aria-hidden', 'true');
    DOM.favTrack.appendChild(divider);

    const addCell = document.createElement('button');
    addCell.type = 'button';
    addCell.className = 'fav-add-cell';
    addCell.title = 'Add favorite';
    addCell.setAttribute('aria-label', 'Add favorite');
    addCell.innerHTML = `<div class="fav-add-icon">${ICONS.plus}</div><span>Add</span>`;
    addCell.addEventListener('click', () => openFavModal(-1));
    DOM.favTrack.appendChild(addCell);

    DOM.favTrack.querySelectorAll('.fav-act.edit').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        openFavModal(Number(btn.dataset.i));
      });
    });

    DOM.favTrack.querySelectorAll('.fav-act.delete').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(btn.dataset.i);
        const removed = favorites[idx]?.name;
        favorites.splice(idx, 1);
        saveFavs();
        renderFavs();
        if (removed) showToast(`Removed ${removed}`);
      });
    });
  }

  async function loadFavs() {
    const s = await Store.get('aura_favs');
    favorites = Array.isArray(s) ? s : [...DEF_FAVS];
    renderFavs();
  }

  function saveFavs() {
    Store.set('aura_favs', favorites);
  }

  function openFavModal(idx) {
    editFavIdx = idx;
    DOM.favError.textContent = '';
    if (idx >= 0 && favorites[idx]) {
      DOM.favTitle.textContent = 'Edit Favorite';
      DOM.favNameIn.value = favorites[idx].name || '';
      DOM.favUrlIn.value = favorites[idx].url || '';
    } else {
      DOM.favTitle.textContent = 'Add Favorite';
      DOM.favNameIn.value = '';
      DOM.favUrlIn.value = '';
    }
    DOM.favDlg.showModal();
    DOM.favNameIn.focus();
  }

  DOM.favCancelBtn.addEventListener('click', () => DOM.favDlg.close('cancel'));

  DOM.favForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = DOM.favNameIn.value.trim();
    let url = DOM.favUrlIn.value.trim();

    if (!name || !url) {
      DOM.favError.textContent = 'Enter both a name and a URL.';
      return;
    }

    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    try {
      new URL(url);
    } catch {
      DOM.favError.textContent = 'Enter a valid web address.';
      return;
    }

    if (editFavIdx >= 0 && favorites[editFavIdx]) {
      favorites[editFavIdx] = { ...favorites[editFavIdx], name, url };
      showToast(`Updated ${name}`);
    } else {
      favorites.push({ name, url });
      showToast(`Added ${name}`);
    }
    saveFavs();
    renderFavs();
    DOM.favDlg.close('save');
  });

  /* =================================================================
     SEARCH (Google + Favorites filter — zero AI)
     ================================================================= */
  function hideSearchDropdown() {
    DOM.searchResults.classList.add('hidden');
    DOM.searchInput.setAttribute('aria-expanded', 'false');
    srIdx = -1;
  }

  function doSearch(q) {
    const raw = q.trim();
    const t = raw.toLowerCase();
    DOM.searchResults.innerHTML = '';
    srIdx = -1;

    if (!t) {
      hideSearchDropdown();
      return;
    }

    const hits = favorites.filter(
      f => (f.name || '').toLowerCase().includes(t) || (f.url || '').toLowerCase().includes(t)
    );

    hits.forEach(h => {
      const el = document.createElement('div');
      el.className = 'sr-item';
      el.setAttribute('role', 'option');
      const ic = favIcon(h.url);
      el.innerHTML = `
        ${ic ? `<img src="${ic}" alt="" />` : ICONS.globe}
        <span class="sr-name">${esc(h.name)}</span>
        <span class="sr-url">${esc(shortUrl(h.url))}</span>
      `;
      el.addEventListener('click', () => {
        if (/^https?:\/\//i.test(h.url)) {
          window.open(h.url, '_blank', 'noopener,noreferrer');
        }
        hideSearchDropdown();
      });
      DOM.searchResults.appendChild(el);
    });

    if (hits.length) {
      const div = document.createElement('div');
      div.className = 'sr-divider';
      DOM.searchResults.appendChild(div);
    }

    const web = document.createElement('div');
    web.className = 'sr-web';
    web.setAttribute('role', 'option');
    web.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <span>Search Google for “<strong>${esc(raw)}</strong>”</span>
    `;
    web.addEventListener('click', () => {
      window.location.href = `https://www.google.com/search?q=${encodeURIComponent(raw)}`;
    });
    DOM.searchResults.appendChild(web);

    DOM.searchResults.classList.remove('hidden');
    DOM.searchInput.setAttribute('aria-expanded', 'true');
  }

  function markActive(items) {
    items.forEach((it, i) => it.classList.toggle('active', i === srIdx));
  }

  DOM.searchInput.addEventListener('input', e => doSearch(e.target.value));

  DOM.searchInput.addEventListener('keydown', e => {
    const items = DOM.searchResults.querySelectorAll('[role="option"]');
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      srIdx = Math.min(srIdx + 1, items.length - 1);
      markActive(items);
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      srIdx = Math.max(srIdx - 1, 0);
      markActive(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (srIdx >= 0 && items[srIdx]) {
        items[srIdx].click();
      } else {
        const q = DOM.searchInput.value.trim();
        if (q) window.location.href = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
      }
    } else if (e.key === 'Escape') {
      hideSearchDropdown();
      DOM.searchInput.blur();
    }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-dock')) hideSearchDropdown();
  });

  // Quick focus search with "/" when not typing or in a dialog
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    e.preventDefault();
    DOM.searchInput.focus();
  });

  /* =================================================================
     NOTES (preserves aura_notes schema & all stored entries verbatim)
     ================================================================= */
  function isNoteRevealed(id) {
    return !notesMaskedByDefault || revealedNoteIds.has(id);
  }

  function updateMaskToggleUI() {
    DOM.toggleMaskBtn.setAttribute('aria-pressed', String(notesMaskedByDefault));
    DOM.maskIcon.innerHTML = notesMaskedByDefault ? ICONS.eyeOff : ICONS.eye;
    DOM.maskLabel.textContent = notesMaskedByDefault ? 'Masked' : 'Visible';
    DOM.toggleMaskBtn.title = notesMaskedByDefault
      ? 'Notes are masked — click to reveal all'
      : 'Notes are visible — click to mask all';
  }

  async function loadNotes() {
    const [storedNotes, storedMask] = await Promise.all([
      Store.get('aura_notes'),
      Store.get('aura_notes_masked')
    ]);
    notes = Array.isArray(storedNotes) ? storedNotes : [];
    notesMaskedByDefault = typeof storedMask === 'boolean' ? storedMask : true;
    updateMaskToggleUI();
    renderNotes();
  }

  function saveNotes() {
    Store.set('aura_notes', notes);
  }

  function renderNotes() {
    DOM.notesCount.textContent = String(notes.length);
    DOM.notesList.innerHTML = '';

    if (!notes.length) {
      DOM.notesEmpty.classList.remove('hidden');
      return;
    }
    DOM.notesEmpty.classList.add('hidden');

    const sorted = [...notes].sort((a, b) => (b.up || 0) - (a.up || 0));

    sorted.forEach(n => {
      const revealed = isNoteRevealed(n.id);
      const card = document.createElement('article');
      card.className = 'note-card';
      card.setAttribute('role', 'listitem');
      card.setAttribute('tabindex', '0');

      const w1 = hashWidth((n.id || '') + n.title, 26, 44);
      const w2 = hashWidth((n.body || '') + n.title, 20, 38);
      const w3 = hashWidth((n.title || '') + 'x', 18, 34);

      const bodyMarkup = revealed
        ? `<div class="note-preview">${esc(n.body || 'Empty note')}</div>`
        : `<div class="note-redacted" aria-label="Note content hidden">
             <div class="redact-row">
               <span class="redact-seg" style="width:${w1}%"></span>
               <span class="redact-seg" style="width:${w2}%"></span>
               <span class="redact-seg dim" style="width:14%"></span>
             </div>
             <div class="redact-row">
               <span class="redact-seg dim" style="width:${w3}%"></span>
               <span class="redact-seg dim" style="width:18%"></span>
             </div>
           </div>`;

      card.innerHTML = `
        <div class="note-head">
          <div class="note-title">${esc(n.title || 'Untitled')}</div>
          <div class="note-actions">
            <button type="button" class="note-act-btn note-peek-btn ${revealed && notesMaskedByDefault ? 'active' : ''}"
              title="${revealed ? 'Hide preview' : 'Reveal preview'}"
              aria-label="${revealed ? 'Hide' : 'Reveal'} ${esc(n.title || 'note')}">
              ${revealed ? ICONS.eyeOff : ICONS.eye}
            </button>
            <button type="button" class="note-act-btn note-copy-btn"
              title="Copy content"
              aria-label="Copy ${esc(n.title || 'note')}">
              ${ICONS.copy}<span>Copy</span>
            </button>
          </div>
        </div>
        ${bodyMarkup}
        <div class="note-foot">
          <span class="note-status ${revealed ? 'revealed' : ''}">${revealed ? 'Visible' : 'Masked'}</span>
          <span>${fmtDate(n.up || n.cr)}</span>
        </div>
      `;

      // Open editor on card click / Enter
      card.addEventListener('click', () => openNoteModal(n.id));
      card.addEventListener('keydown', e => {
        if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          openNoteModal(n.id);
        }
      });

      // Per-note reveal/hide
      const peekBtn = card.querySelector('.note-peek-btn');
      if (peekBtn) {
        peekBtn.addEventListener('click', e => {
          e.stopPropagation();
          if (notesMaskedByDefault) {
            if (revealedNoteIds.has(n.id)) revealedNoteIds.delete(n.id);
            else revealedNoteIds.add(n.id);
            renderNotes();
          } else {
            // If globally visible, clicking eye switches back to masked mode cleanly
            notesMaskedByDefault = true;
            revealedNoteIds.clear();
            Store.set('aura_notes_masked', true);
            updateMaskToggleUI();
            renderNotes();
          }
        });
      }

      // One-click copy (works even when masked!)
      const copyBtn = card.querySelector('.note-copy-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async e => {
          e.stopPropagation();
          const ok = await copyText(n.body || n.title || '', `Copied “${n.title || 'note'}”`);
          if (ok) {
            copyBtn.classList.add('copied');
            copyBtn.innerHTML = `${ICONS.check}<span>Copied</span>`;
            setTimeout(() => {
              copyBtn.classList.remove('copied');
              copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
            }, 1600);
          }
        });
      }

      DOM.notesList.appendChild(card);
    });
  }

  DOM.toggleMaskBtn.addEventListener('click', () => {
    notesMaskedByDefault = !notesMaskedByDefault;
    if (notesMaskedByDefault) revealedNoteIds.clear();
    Store.set('aura_notes_masked', notesMaskedByDefault);
    updateMaskToggleUI();
    renderNotes();
    showToast(notesMaskedByDefault ? 'Notes masked' : 'Notes visible');
  });

  function resetDeleteConfirm() {
    deleteArmed = false;
    clearTimeout(deleteConfirmTimer);
    DOM.noteDeleteBtn.classList.remove('confirming');
    DOM.noteDeleteBtn.textContent = 'Delete';
  }

  function openNoteModal(id) {
    resetDeleteConfirm();
    if (id) {
      const n = notes.find(x => x.id === id);
      if (!n) return;
      editNoteId = id;
      DOM.noteTitle.textContent = 'Edit Note';
      DOM.noteTitleIn.value = n.title || '';
      DOM.noteBodyIn.value = n.body || '';
      DOM.noteMetaInfo.textContent = n.up ? `Last updated ${fmtDate(n.up)}` : '';
      DOM.noteDeleteBtn.classList.remove('hidden');
      DOM.noteCopyBtn.classList.remove('hidden');
    } else {
      editNoteId = null;
      DOM.noteTitle.textContent = 'New Note';
      DOM.noteTitleIn.value = '';
      DOM.noteBodyIn.value = '';
      DOM.noteMetaInfo.textContent = '';
      DOM.noteDeleteBtn.classList.add('hidden');
      DOM.noteCopyBtn.classList.add('hidden');
    }
    DOM.noteDlg.showModal();
    DOM.noteTitleIn.focus();
  }

  DOM.addNoteBtn.addEventListener('click', () => openNoteModal(null));
  DOM.notesEmptyAdd.addEventListener('click', () => openNoteModal(null));
  DOM.noteCancelBtn.addEventListener('click', () => DOM.noteDlg.close('cancel'));

  DOM.noteCopyBtn.addEventListener('click', () => {
    copyText(DOM.noteBodyIn.value || DOM.noteTitleIn.value || '', 'Note copied to clipboard');
  });

  DOM.noteForm.addEventListener('submit', e => {
    e.preventDefault();
    const title = DOM.noteTitleIn.value.trim();
    const body = DOM.noteBodyIn.value.trim();
    if (!title && !body) return;
    const now = Date.now();
    if (editNoteId) {
      const idx = notes.findIndex(x => x.id === editNoteId);
      if (idx >= 0) {
        // Spread preserves any extra fields on stored notes
        notes[idx] = { ...notes[idx], title: title || 'Untitled', body, up: now };
      }
      showToast('Note updated');
    } else {
      notes.push({ id: uid(), title: title || 'Untitled', body, cr: now, up: now });
      showToast('Note saved');
    }
    saveNotes();
    renderNotes();
    DOM.noteDlg.close('save');
  });

  DOM.noteDeleteBtn.addEventListener('click', () => {
    if (!editNoteId) return;
    if (!deleteArmed) {
      deleteArmed = true;
      DOM.noteDeleteBtn.classList.add('confirming');
      DOM.noteDeleteBtn.textContent = 'Confirm delete';
      deleteConfirmTimer = setTimeout(resetDeleteConfirm, 4000);
      return;
    }
    notes = notes.filter(x => x.id !== editNoteId);
    revealedNoteIds.delete(editNoteId);
    saveNotes();
    renderNotes();
    resetDeleteConfirm();
    DOM.noteDlg.close('delete');
    showToast('Note deleted');
  });

  /* =================================================================
     SETTINGS (preserves aura_user, adds aura_notes_masked preference)
     ================================================================= */
  DOM.settingsBtn.addEventListener('click', () => {
    DOM.settingsName.value = userName;
    DOM.settingsMaskDef.checked = notesMaskedByDefault;
    DOM.settingsDlg.showModal();
    DOM.settingsName.focus();
  });

  DOM.settingsCancelBtn.addEventListener('click', () => DOM.settingsDlg.close('cancel'));

  DOM.settingsForm.addEventListener('submit', e => {
    e.preventDefault();
    const n = DOM.settingsName.value.trim();
    if (n) {
      userName = n;
      Store.set('aura_user', userName);
      DOM.heroName.textContent = userName;
    }
    notesMaskedByDefault = DOM.settingsMaskDef.checked;
    if (notesMaskedByDefault) revealedNoteIds.clear();
    Store.set('aura_notes_masked', notesMaskedByDefault);
    updateMaskToggleUI();
    renderNotes();
    DOM.settingsDlg.close('save');
    showToast('Settings saved');
  });

  /* =================================================================
     CACHED FETCH UTILITY
     ================================================================= */
  const Cache = {
    async get(key) {
      const data = await Store.get('cache_' + key);
      if (data && data.expiry > Date.now()) return data.value;
      return null;
    },
    async set(key, value, ttlMs) {
      await Store.set('cache_' + key, { value, expiry: Date.now() + ttlMs });
    },
    async fetch(key, url, ttlMs) {
      const cached = await this.get(key);
      if (cached) return cached;
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error('Fetch failed');
        const text = await r.text();
        let value = text;
        try { value = JSON.parse(text); } catch {}
        await this.set(key, value, ttlMs);
        return value;
      } catch (err) {
        const stale = await Store.get('cache_' + key);
        if (stale && stale.value) return stale.value;
        throw err;
      }
    }
  };

  /* =================================================================
     DAILY JOKE (JokeAPI v2 + local fallback)
     ================================================================= */
  const FALLBACK_JOKES = [
    { s: 'Why do programmers prefer dark mode?', p: 'Because light attracts bugs.', c: 'Programming' },
    { s: "What's a programmer's favorite place?", p: 'Foo Bar.', c: 'Programming' },
    { s: 'Why do Java devs wear glasses?', p: "Because they can't C#.", c: 'Programming' },
    { s: 'How many programmers does it take to change a lightbulb?', p: "None — that's a hardware problem.", c: 'Programming' },
    { s: 'Why was the JavaScript dev sad?', p: "He didn't Node how to Express himself.", c: 'Programming' }
  ];

  async function fetchJoke() {
    clearTimeout(punchTimer);
    DOM.jokeSetup.textContent = 'Fetching a joke…';
    DOM.jokeSetup.classList.add('joke-loading');
    DOM.jokePunch.textContent = '';
    DOM.jokePunch.classList.remove('show');

    const spinIcon = DOM.jokeRefresh.querySelector('.refresh-svg');
    if (spinIcon) {
      spinIcon.classList.remove('spinning');
      void spinIcon.offsetWidth;
      spinIcon.classList.add('spinning');
    }

    try {
      const r = await fetch('https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist&type=twopart,single');
      if (!r.ok) throw new Error('Joke API failed');
      const d = await r.json();
      DOM.jokeSetup.classList.remove('joke-loading');
      DOM.jokeCategory.textContent = d.category || 'Daily humor';

      if (d.type === 'twopart') {
        DOM.jokeSetup.textContent = d.setup;
        DOM.jokePunch.textContent = d.delivery;
        punchTimer = setTimeout(() => DOM.jokePunch.classList.add('show'), 650);
      } else {
        DOM.jokeSetup.textContent = d.joke;
        DOM.jokePunch.textContent = '';
      }
    } catch {
      DOM.jokeSetup.classList.remove('joke-loading');
      const j = FALLBACK_JOKES[Math.floor(Math.random() * FALLBACK_JOKES.length)];
      DOM.jokeCategory.textContent = j.c;
      DOM.jokeSetup.textContent = j.s;
      DOM.jokePunch.textContent = j.p;
      punchTimer = setTimeout(() => DOM.jokePunch.classList.add('show'), 650);
    }
  }

  DOM.jokeRefresh.addEventListener('click', fetchJoke);

  /* =================================================================
     WEATHER (wttr.in — keeps exact cache keys)
     ================================================================= */
  function weatherSvg(code) {
    const c = Number(code);
    const isNight = new Date().getHours() < 6 || new Date().getHours() >= 19;
    if (c === 113) return isNight ? ICONS.moon : ICONS.sun;
    if (c === 116) return ICONS.cloudSun;
    if (c === 119 || c === 122) return ICONS.cloud;
    if ([143, 248, 260].includes(c)) return ICONS.fog;
    if ([176, 263, 266, 293, 296, 299, 302, 305, 308, 353, 356, 359].includes(c)) return ICONS.rain;
    if ([179, 182, 185, 227, 230, 281, 284, 311, 314, 317, 320, 323, 326, 329, 332, 335, 338, 362, 365, 368, 371, 374, 377].includes(c)) return ICONS.snow;
    if ([200, 386, 389, 392, 395].includes(c)) return ICONS.storm;
    return ICONS.cloudSun;
  }

  function applyWeather(d) {
    const c = d?.current_condition?.[0];
    const a = d?.nearest_area?.[0];
    if (!c || !a) return;
    DOM.weatherIcon.innerHTML = weatherSvg(c.weatherCode);
    DOM.weatherTemp.textContent = `${c.temp_C}°`;
    DOM.weatherCity.textContent = a.areaName?.[0]?.value || 'Local';
  }

  async function loadWeather() {
    DOM.weatherIcon.innerHTML = ICONS.cloudSun;
    try {
      const pos = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject();
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
      });
      const { latitude: lat, longitude: lon } = pos.coords;
      const d = await Cache.fetch('weather_cache', `https://wttr.in/${lat},${lon}?format=j1`, 15 * 60 * 1000);
      applyWeather(d);
    } catch {
      try {
        const d = await Cache.fetch('weather_cache_ip', 'https://wttr.in/?format=j1', 15 * 60 * 1000);
        applyWeather(d);
      } catch {
        DOM.weatherIcon.innerHTML = ICONS.cloud;
        DOM.weatherTemp.textContent = '--°';
        DOM.weatherCity.textContent = 'Unavailable';
      }
    }
  }

  /* =================================================================
     BOOT
     ================================================================= */
  async function boot() {
    try { setupDialogs(); } catch (e) { console.error('Dialog setup failed:', e); }
    try { setupSpotlight(); } catch (e) { console.error('Spotlight failed:', e); }
    try { tickClock(); setInterval(tickClock, 1000); } catch (e) { console.error('Clock failed:', e); }
    try { await initUser(); } catch (e) { console.error('User init failed:', e); }
    try { await loadFavs(); } catch (e) { console.error('Favorites load failed:', e); }
    try { await loadNotes(); } catch (e) { console.error('Notes load failed:', e); }
    try { fetchJoke(); } catch (e) { console.error('Joke fetch failed:', e); }
    try { loadWeather(); } catch (e) { console.error('Weather load failed:', e); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
