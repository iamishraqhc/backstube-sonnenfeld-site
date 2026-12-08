/* ==========================================================
   Backstube Sonnenfeld – small helpers for the website
   1. Language switch (German / English)
   2. Mobile menu
   3. "Open now" status and today's row in the opening hours
   4. Cake pre-order form (prepares an email, sends nothing itself)
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var STORAGE_KEY = 'bs-lang';

  /* Opening hours in minutes after midnight (6:30 = 6 * 60 + 30).
     0 = Sunday, 1 = Monday ... 6 = Saturday. null = closed.
     IMPORTANT: if the hours change, update them here AND in the HTML pages. */
  var HOURS = {
    0: null,
    1: [6 * 60 + 30, 18 * 60],
    2: [6 * 60 + 30, 18 * 60],
    3: [6 * 60 + 30, 18 * 60],
    4: [6 * 60 + 30, 18 * 60],
    5: [6 * 60 + 30, 18 * 60],
    6: [7 * 60, 13 * 60]
  };
  var ORDER_LEAD_DAYS = 2; // cakes must be ordered at least this many days ahead
  var ORDER_EMAIL = 'hallo@backstube-sonnenfeld.de';

  var DAYS = {
    de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };

  var germanTitle = document.title;

  function lang() { return root.lang === 'en' ? 'en' : 'de'; }
  function tr(de, en) { return lang() === 'en' ? en : de; }
  function byId(id) { return document.getElementById(id); }
  function each(selector, fn) { Array.prototype.forEach.call(document.querySelectorAll(selector), fn); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function formatTime(minutes) {
    var h = Math.floor(minutes / 60), m = minutes % 60;
    if (lang() === 'en') return (h % 12 || 12) + ':' + pad(m) + (h < 12 ? ' am' : ' pm');
    return h + ':' + pad(m) + ' Uhr';
  }

  /* ---------- 1. Language ---------- */
  function applyLanguage() {
    var l = lang();
    var enTitle = document.querySelector('meta[name="title-en"]');
    document.title = (l === 'en' && enTitle) ? enTitle.content : germanTitle;

    each('[data-de][data-en]', function (el) { el.textContent = el.getAttribute('data-' + l); });
    each('[data-aria-de][data-aria-en]', function (el) { el.setAttribute('aria-label', el.getAttribute('data-aria-' + l)); });

    var money = new Intl.NumberFormat(l === 'en' ? 'en-GB' : 'de-DE', { style: 'currency', currency: 'EUR' });
    each('[data-price]', function (el) { el.textContent = money.format(parseFloat(el.getAttribute('data-price'))); });

    each('[data-lang-switch]', function (btn) {
      btn.textContent = l === 'de' ? 'English' : 'Deutsch';
      btn.setAttribute('aria-label', l === 'de' ? 'Switch to English' : 'Auf Deutsch umschalten');
    });

    renderOpenStatus();
    renderFormErrors();
  }

  each('[data-lang-switch]', function (btn) {
    btn.addEventListener('click', function () {
      root.lang = lang() === 'de' ? 'en' : 'de';
      try { localStorage.setItem(STORAGE_KEY, root.lang); } catch (e) { /* private mode: ignore */ }
      applyLanguage();
    });
  });

  /* ---------- 2. Mobile menu ---------- */
  var menuButton = document.querySelector('[data-menu-button]');
  var nav = byId('site-nav');
  if (menuButton && nav) {
    var setMenu = function (open) {
      menuButton.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    menuButton.addEventListener('click', function () {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuButton.focus();
      }
    });
  }

  /* ---------- 3. Open now? (always uses German time) ---------- */
  function berlinNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Berlin', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
      }).formatToParts(new Date());
      var p = {};
      parts.forEach(function (x) { p[x.type] = x.value; });
      return {
        day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday),
        minutes: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10)
      };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function openStatus(now) {
    var today = HOURS[now.day];
    if (today && now.minutes >= today[0] && now.minutes < today[1]) {
      return { open: true, text: tr('Jetzt geöffnet – bis ' + formatTime(today[1]), 'Open now – until ' + formatTime(today[1])) };
    }
    if (today && now.minutes < today[0]) {
      return { open: false, text: tr('Geschlossen – öffnet heute um ' + formatTime(today[0]), 'Closed – opens today at ' + formatTime(today[0])) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (now.day + i) % 7;
      if (HOURS[d]) {
        var when = i === 1 ? tr('morgen', 'tomorrow') : tr('am ' + DAYS.de[d], 'on ' + DAYS.en[d]);
        return { open: false, text: tr('Geschlossen – öffnet ' + when + ' um ' + formatTime(HOURS[d][0]), 'Closed – opens ' + when + ' at ' + formatTime(HOURS[d][0])) };
      }
    }
    return { open: false, text: '' };
  }

  function renderOpenStatus() {
    var now = berlinNow();
    var status = openStatus(now);

    each('[data-open-status]', function (el) {
      el.hidden = false;
      el.classList.toggle('is-open', status.open);
      el.textContent = '';
      var dot = document.createElement('span');
      dot.className = 'status-dot';
      dot.setAttribute('aria-hidden', 'true');
      var text = document.createElement('span');
      text.textContent = status.text;
      el.appendChild(dot);
      el.appendChild(text);
    });

    each('[data-days]', function (row) {
      var isToday = row.getAttribute('data-days').split(',').indexOf(String(now.day)) !== -1;
      row.classList.toggle('is-today', isToday);
      var old = row.querySelector('.today-label');
      if (old) old.remove();
      if (isToday) {
        var label = document.createElement('span');
        label.className = 'today-label';
        label.textContent = tr('heute', 'today');
        row.querySelector('th').appendChild(label);
      }
    });
  }

  setInterval(renderOpenStatus, 60 * 1000);

  /* ---------- 4. Cake pre-order form ---------- */
  var form = byId('order-form');
  var errors = null; // list of { id, key, args } while errors are shown

  var MESSAGES = {
    name: ['Bitte geben Sie Ihren Namen an.', 'Please enter your name.'],
    phone: ['Bitte geben Sie eine Telefonnummer an, damit wir Sie bei Rückfragen erreichen.', 'Please enter a phone number so we can reach you if we have questions.'],
    cake: ['Bitte wählen Sie einen Kuchen aus.', 'Please choose a cake.'],
    otherNeedsMessage: ['Bitte beschreiben Sie Ihren Kuchenwunsch hier.', 'Please describe the cake you would like here.'],
    qty: ['Bitte geben Sie eine Anzahl zwischen 1 und 10 an.', 'Please enter a quantity between 1 and 10.'],
    dateMissing: ['Bitte wählen Sie einen Abholtag.', 'Please choose a pick-up day.'],
    dateClosed: ['An diesem Tag haben wir geschlossen. Bitte wählen Sie einen anderen Tag.', 'We are closed on that day. Please choose another day.'],
    dateTooSoon: ['Bitte bestellen Sie mindestens zwei Tage im Voraus. Der früheste Abholtag ist {date}.', 'Please order at least two days ahead. The earliest pick-up day is {date}.'],
    timeMissing: ['Bitte wählen Sie eine Abholzeit.', 'Please choose a pick-up time.'],
    timeOutside: ['An diesem Tag können Sie zwischen {from} und {to} abholen.', 'On that day you can pick up between {from} and {to}.']
  };

  function message(err) {
    var text = MESSAGES[err.key][lang() === 'en' ? 1 : 0];
    var args = err.args || {};
    if (args.date) text = text.replace('{date}', longDate(args.date));
    if (args.from !== undefined) text = text.replace('{from}', formatTime(args.from)).replace('{to}', formatTime(args.to));
    return text;
  }

  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseIso(s) {
    var p = s.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function toMinutes(s) { var p = s.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function longDate(d) {
    return d.toLocaleDateString(lang() === 'en' ? 'en-GB' : 'de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function earliestPickup() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + ORDER_LEAD_DAYS);
    while (!HOURS[d.getDay()]) d.setDate(d.getDate() + 1);
    return d;
  }

  function validate() {
    var list = [];
    var cake = byId('f-cake').value;
    var qty = parseInt(byId('f-quantity').value, 10);
    var dateValue = byId('f-date').value;
    var timeValue = byId('f-time').value;
    var day = dateValue ? parseIso(dateValue) : null;
    var dateOk = false;

    if (!byId('f-name').value.trim()) list.push({ id: 'f-name', key: 'name' });
    if (byId('f-phone').value.replace(/\D/g, '').length < 5) list.push({ id: 'f-phone', key: 'phone' });
    if (!cake) list.push({ id: 'f-cake', key: 'cake' });
    if (!(qty >= 1 && qty <= 10)) list.push({ id: 'f-quantity', key: 'qty' });

    if (!day) list.push({ id: 'f-date', key: 'dateMissing' });
    else if (!HOURS[day.getDay()]) list.push({ id: 'f-date', key: 'dateClosed' });
    else if (day < earliestPickup()) list.push({ id: 'f-date', key: 'dateTooSoon', args: { date: earliestPickup() } });
    else dateOk = true;

    if (!timeValue) list.push({ id: 'f-time', key: 'timeMissing' });
    else if (dateOk) {
      var h = HOURS[day.getDay()], m = toMinutes(timeValue);
      if (m < h[0] || m >= h[1]) list.push({ id: 'f-time', key: 'timeOutside', args: { from: h[0], to: h[1] } });
    }

    if (cake === 'other' && !byId('f-message').value.trim()) list.push({ id: 'f-message', key: 'otherNeedsMessage' });
    return list;
  }

  function renderFormErrors() {
    if (!form) return;
    each('#order-form .field-error', function (p) { p.hidden = true; p.textContent = ''; });
    each('#order-form [aria-invalid]', function (el) {
      el.removeAttribute('aria-invalid');
      var hint = el.getAttribute('data-hint');
      if (hint) el.setAttribute('aria-describedby', hint); else el.removeAttribute('aria-describedby');
    });
    (errors || []).forEach(function (err) {
      var input = byId(err.id), p = byId(err.id + '-error');
      p.textContent = message(err);
      p.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', ((input.getAttribute('data-hint') || '') + ' ' + p.id).trim());
    });
  }

  function selectedText(id) { var s = byId(id); return s.options[s.selectedIndex].text; }

  function buildEmail() {
    var day = parseIso(byId('f-date').value);
    var when = longDate(day) + ', ' + formatTime(toMinutes(byId('f-time').value));
    var note = byId('f-message').value.trim();
    var name = byId('f-name').value.trim();
    var phone = byId('f-phone').value.trim();
    var qty = byId('f-quantity').value;
    var hasSize = byId('f-cake').value !== 'stollen'; // a Stollen has no "whole / half" size
    var lines;

    if (lang() === 'en') {
      lines = ['Hello Sonnenfeld family,', '', 'I would like to pre-order the following:', '', 'Cake: ' + selectedText('f-cake')];
      if (hasSize) lines.push('Size: ' + selectedText('f-size'));
      lines.push('Quantity: ' + qty, 'Pick-up: ' + when);
      if (note) lines.push('', 'Message:', note);
      lines.push('', 'Name: ' + name, 'Phone: ' + phone, '', 'Please confirm my order. Thank you!');
      return { subject: 'Cake order for ' + longDate(day), body: lines.join('\n') };
    }
    lines = ['Hallo Familie Sonnenfeld,', '', 'ich möchte gern Folgendes vorbestellen:', '', 'Kuchen: ' + selectedText('f-cake')];
    if (hasSize) lines.push('Größe: ' + selectedText('f-size'));
    lines.push('Anzahl: ' + qty, 'Abholung: ' + when);
    if (note) lines.push('', 'Nachricht:', note);
    lines.push('', 'Name: ' + name, 'Telefon: ' + phone, '', 'Bitte bestätigen Sie mir die Bestellung. Vielen Dank!');
    return { subject: 'Kuchenbestellung für ' + longDate(day), body: lines.join('\n') };
  }

  if (form) {
    var dateInput = byId('f-date');
    dateInput.min = isoDate(earliestPickup());
    var max = new Date();
    max.setDate(max.getDate() + 90);
    dateInput.max = isoDate(max);

    each('#order-form [aria-describedby]', function (el) { el.setAttribute('data-hint', el.getAttribute('aria-describedby')); });

    // Links like bestellen.html?kuchen=stollen pre-select that cake (used by the Christmas banner).
    var cakeSelect = byId('f-cake');
    var wanted = new URLSearchParams(window.location.search).get('kuchen');
    if (wanted && cakeSelect.querySelector('option[value="' + wanted.replace(/[^a-z]/g, '') + '"]')) cakeSelect.value = wanted;

    // Stollen has no "whole / half" size, so hide that question for it.
    var sizeField = byId('size-field');
    var updateSize = function () { if (sizeField) sizeField.hidden = cakeSelect.value === 'stollen'; };
    cakeSelect.addEventListener('change', updateSize);
    updateSize();

    // Once errors are shown, remove each one as soon as it is fixed.
    var recheck = function () {
      if (!errors) return;
      var now = validate();
      errors = now.filter(function (e2) { return errors.some(function (e1) { return e1.id === e2.id; }); });
      renderFormErrors();
    };
    form.addEventListener('input', recheck);
    form.addEventListener('change', recheck);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errors = validate();
      renderFormErrors();
      if (errors.length) {
        var ids = errors.map(function (x) { return x.id; });
        var first = Array.prototype.find.call(form.elements, function (el) { return ids.indexOf(el.id) !== -1; });
        if (first) first.focus();
        return;
      }
      errors = null;

      var mail = buildEmail();
      var href = 'mailto:' + ORDER_EMAIL + '?subject=' + encodeURIComponent(mail.subject) +
        '&body=' + encodeURIComponent(mail.body.replace(/\n/g, '\r\n'));

      byId('order-text').textContent = 'An / To: ' + ORDER_EMAIL + '\n' + tr('Betreff', 'Subject') + ': ' + mail.subject + '\n\n' + mail.body;
      byId('reopen-mail').href = href;
      byId('copy-feedback').textContent = '';
      var done = byId('order-done');
      done.hidden = false;
      done.focus();
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });

      window.location.href = href;
    });

    byId('copy-order').addEventListener('click', function () {
      var pre = byId('order-text');
      var feedback = byId('copy-feedback');
      var selectText = function () {
        var range = document.createRange();
        range.selectNodeContents(pre);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        feedback.textContent = tr('Text markiert – jetzt kopieren.', 'Text selected – now copy it.');
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(pre.textContent).then(function () {
          feedback.textContent = tr('Kopiert!', 'Copied!');
        }, selectText);
      } else {
        selectText();
      }
    });
  }

  applyLanguage();
})();
