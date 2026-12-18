(function () {
  'use strict';

  var STORAGE_KEY = 'depilamachos_holiday_2026_dismissed';

  function isDismissed() {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function markDismissed() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  var supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS || !window.CSS.supports || !window.CSS.supports('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    var probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    window.getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = window.getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS && window.CSS.supports && window.CSS.supports('overlay', 'auto') && canTransitionDisplay());
  }

  function closeTopLayer(dialog) {
    if (!dialog.open) return;
    if (supportsTopLayerExit()) {
      dialog.close();
      return;
    }
    if (dialog.hasAttribute('data-closing')) return;
    dialog.setAttribute('data-closing', '');
    var animations = typeof dialog.getAnimations === 'function' ? dialog.getAnimations({ subtree: true }) : [];
    if (animations.length > 0) {
      Promise.race([
        Promise.allSettled(animations.map(function (a) { return a.finished; })),
        new Promise(function (resolve) { window.setTimeout(resolve, 400); })
      ]).then(function () {
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
        dialog.close();
      });
    } else {
      dialog.removeAttribute('data-closing');
      dialog.close();
    }
  }

  function initHolidayModal() {
    if (isDismissed()) return;
    if (!document.body || typeof HTMLDialogElement === 'undefined') return;

    var htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    var isEnglish = htmlLang.indexOf('en') === 0 || /^\/en(\/|$)/.test(window.location.pathname);
    var lang = isEnglish ? 'en' : 'es';

    var copy = isEnglish
      ? {
          dialogLabel: 'Year-end holiday notice — DepilaMachos',
          closeLabel: 'Close notice',
          imgAlt: 'DepilaMachos year-end holiday notice: temporarily closed, returning January 12, 2027'
        }
      : {
          dialogLabel: 'Aviso de vacaciones de fin de año — DepilaMachos',
          closeLabel: 'Cerrar aviso',
          imgAlt: 'Aviso de vacaciones de fin de año DepilaMachos: cerraremos temporalmente y regresamos el 12 de enero de 2027'
        };

    var dialog = document.createElement('dialog');
    dialog.id = 'dm-holiday-modal';
    dialog.className = 'dm-holiday-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-label', copy.dialogLabel);

    var card = document.createElement('div');
    card.className = 'dm-holiday-card';

    var form = document.createElement('form');
    form.method = 'dialog';
    form.className = 'dm-holiday-close-form';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'submit';
    closeBtn.className = 'dm-holiday-close-btn';
    closeBtn.setAttribute('aria-label', copy.closeLabel);
    closeBtn.setAttribute('autofocus', '');
    closeBtn.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"></line>' +
      '<line x1="6" y1="6" x2="18" y2="18"></line>' +
      '</svg>';

    form.appendChild(closeBtn);

    var img = document.createElement('img');
    img.className = 'dm-holiday-img';
    img.src = '/assets/img/aviso-vacaciones-2026-' + lang + '-1024.webp';
    img.srcset =
      '/assets/img/aviso-vacaciones-2026-' + lang + '-420.webp 420w, ' +
      '/assets/img/aviso-vacaciones-2026-' + lang + '-680.webp 680w, ' +
      '/assets/img/aviso-vacaciones-2026-' + lang + '-1024.webp 1024w';
    img.sizes = '(min-width: 608px) 560px, 92vw';
    img.width = 1024;
    img.height = 1024;
    img.alt = copy.imgAlt;
    img.decoding = 'async';

    card.appendChild(form);
    card.appendChild(img);
    dialog.appendChild(card);
    document.body.appendChild(dialog);

    form.addEventListener('submit', function (event) {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeTopLayer(dialog);
      }
    });

    dialog.addEventListener('cancel', function (event) {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeTopLayer(dialog);
      }
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      var pressedOutside = false;
      var isOutside = function (e) {
        var r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialog.addEventListener('pointerdown', function (e) {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', function (e) {
        if (pressedOutside && isOutside(e)) {
          closeTopLayer(dialog);
        }
        pressedOutside = false;
      });
    }

    dialog.addEventListener('close', function () {
      markDismissed();
      dialog.returnValue = '';
    });

    dialog.showModal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHolidayModal, { once: true });
  } else {
    initHolidayModal();
  }
})();
