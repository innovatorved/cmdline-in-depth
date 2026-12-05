/**
 * Command Line In Depth — incident challenges.
 * Each incident breaks a real Linux machine with a `setup` script; the learner
 * investigates in the terminal, and the `check` script (exit 0) verifies the fix.
 * Solved state is stored through Progress as "challenge:<id>".
 */
(function (root) {
  'use strict';

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var md = function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); };

  var DIFFICULTY = ['all', 'easy', 'medium', 'hard'];

  var ChallengesController = {
    _container: null,
    _id: null,
    _filter: 'all',
    _picked: null,
    _hints: 0,
    _ac: null,

    mount: function (container, options) {
      this.unmount();
      this._container = container;
      if (!container) return;
      this._id = (options && options.challengeId) || null;
      this._picked = null;
      this._hints = 0;
      this._ac = new AbortController();
      this.render();
      container.addEventListener('click', this._onClick.bind(this), { signal: this._ac.signal });
      container.addEventListener('change', this._onChange.bind(this), { signal: this._ac.signal });
    },

    unmount: function () {
      if (this._ac) { this._ac.abort(); this._ac = null; }
      if (this._container) this._container.innerHTML = '';
      this._container = null;
      this._id = null;
    },

    _all: function () { return Array.isArray(root.CHALLENGES_DATA) ? root.CHALLENGES_DATA : []; },
    _find: function (id) { return this._all().filter(function (c) { return c.id === id; })[0] || null; },
    isChallengeSolved: function (id) {
      var p = root.Progress;
      return Boolean(p && typeof p.isCompleted === 'function' && p.isCompleted('challenge:' + id));
    },

    render: function () {
      if (!this._container) return;
      var ch = this._id ? this._find(this._id) : null;
      this._container.innerHTML = ch ? this._detail(ch) : this._list();
    },

    _list: function () {
      var self = this;
      var all = this._all();
      var shown = all.filter(function (c) { return self._filter === 'all' || c.difficulty === self._filter; });
      var solved = all.filter(function (c) { return self.isChallengeSolved(c.id); }).length;
      return '' +
        '<div class="inc">' +
          '<header class="inc__head">' +
            '<h1 class="inc__title">Incident challenges</h1>' +
            '<p class="inc__lede">Each incident breaks a real Linux machine in your browser. Read the symptoms, pick the root cause, then fix the machine in the terminal. A check script decides whether the fix worked.</p>' +
            '<p class="inc__meta"><span>' + all.length + ' incidents</span><span>' + solved + ' solved</span></p>' +
          '</header>' +
          '<div class="inc__filters" role="group" aria-label="Filter by difficulty">' +
            DIFFICULTY.map(function (d) {
              return '<button type="button" class="inc__chip' + (self._filter === d ? ' is-active' : '') + '" data-inc-filter="' + d + '" aria-pressed="' + (self._filter === d) + '">' + (d === 'all' ? 'All' : d[0].toUpperCase() + d.slice(1)) + '</button>';
            }).join('') +
          '</div>' +
          '<ul class="inc__list">' +
            shown.map(function (c) {
              var done = self.isChallengeSolved(c.id);
              return '<li><a class="inc-card' + (done ? ' is-solved' : '') + '" href="/challenges/' + esc(c.id) + '/" data-inc-open="' + esc(c.id) + '">' +
                '<span class="inc-card__top"><span class="inc-sev inc-sev--' + esc(String(c.severity).toLowerCase()) + '">' + esc(c.severity) + '</span>' +
                '<span class="inc-card__cat">' + esc(c.category) + '</span>' +
                (done ? '<span class="inc-card__solved">Solved</span>' : '') + '</span>' +
                '<span class="inc-card__title">' + esc(c.title) + '</span>' +
                '<span class="inc-card__sub">' + esc(c.subtitle) + '</span>' +
                '<span class="inc-card__foot"><span>' + esc(c.difficulty) + '</span><span>~' + Number(c.estimatedMinutes || 15) + ' min</span><span>' + Number(c.xp || 0) + ' XP</span></span>' +
              '</a></li>';
            }).join('') +
          '</ul>' +
        '</div>';
    },

    _detail: function (c) {
      var self = this;
      var done = this.isChallengeSolved(c.id);
      var picked = this._picked;
      var rc = (c.rootCauses || []).filter(function (r) { return r.id === picked; })[0];
      var logs = (c.metricsAndLogs && c.metricsAndLogs.logs) || [];
      var findTitle = function (slug) {
        var parts = (root.CURRICULUM_DATA && root.CURRICULUM_DATA.parts) || [];
        for (var i = 0; i < parts.length; i++) for (var j = 0; j < parts[i].modules.length; j++) {
          var u = parts[i].modules[j].units.filter(function (x) { return x.slug === slug; })[0];
          if (u) return u.title;
        }
        return null;
      };
      return '' +
        '<div class="inc">' +
          '<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/challenges/" data-inc-back>Incidents</a><span class="breadcrumbs__sep">›</span><span class="breadcrumbs__current">' + esc(c.title) + '</span></nav>' +
          '<header class="inc__head">' +
            '<p class="inc__meta"><span class="inc-sev inc-sev--' + esc(String(c.severity).toLowerCase()) + '">' + esc(c.severity) + '</span><span>' + esc(c.category) + '</span><span>' + esc(c.difficulty) + '</span><span>~' + Number(c.estimatedMinutes || 15) + ' min</span><span>' + Number(c.xp || 0) + ' XP</span>' + (done ? '<span class="inc-card__solved">Solved</span>' : '') + '</p>' +
            '<h1 class="inc__title">' + esc(c.title) + '</h1>' +
            '<p class="inc__lede">' + esc(c.subtitle) + '</p>' +
          '</header>' +

          '<section class="inc-panel" aria-labelledby="inc-symptoms">' +
            '<h2 id="inc-symptoms">What the on-call engineer sees</h2>' +
            '<ul>' + (c.symptoms || []).map(function (s) { return '<li>' + md(s) + '</li>'; }).join('') + '</ul>' +
            (logs.length ? '<div class="inc-logs" role="log" aria-label="Logs">' + logs.map(function (l) {
              return '<div class="inc-logs__line inc-logs__line--' + esc(String(l.level).toLowerCase()) + '"><span>' + esc(l.timestamp) + '</span> <span>' + esc(l.level) + '</span> <span>' + esc(l.service) + ':</span> ' + esc(l.message) + '</div>';
            }).join('') + '</div>' : '') +
          '</section>' +

          '<section class="inc-panel" aria-labelledby="inc-rc">' +
            '<h2 id="inc-rc">1. What is the root cause?</h2>' +
            '<div class="inc-rc" role="radiogroup" aria-labelledby="inc-rc">' + (c.rootCauses || []).map(function (r) {
              var state = picked === r.id ? (r.correct ? ' is-right' : ' is-wrong') : '';
              return '<label class="inc-rc__opt' + state + '"><input type="radio" name="inc-rc" value="' + esc(r.id) + '"' + (picked === r.id ? ' checked' : '') + '> <span>' + md(r.description) + '</span></label>';
            }).join('') + '</div>' +
            (rc ? '<p class="inc-rc__fb ' + (rc.correct ? 'is-right' : 'is-wrong') + '" aria-live="polite">' + (rc.correct ? 'Right. ' : 'Not quite. ') + md(rc.feedback) + '</p>' : '') +
          '</section>' +

          '<section class="inc-panel" aria-labelledby="inc-fix">' +
            '<h2 id="inc-fix">2. Fix the machine</h2>' +
            '<p>' + md(c.task) + '</p>' +
            '<p class="inc-panel__note">Opening the terminal boots a fresh machine and breaks it. Investigate, fix it, then press <strong>Verify</strong> in the lab.</p>' +
            '<button type="button" class="btn btn--primary" data-inc-lab>Open the broken machine</button>' +
            (c.hints && c.hints.length ? '<div class="inc-hints">' + c.hints.slice(0, this._hints).map(function (h, i) { return '<p><strong>Hint ' + (i + 1) + '.</strong> ' + md(h) + '</p>'; }).join('') +
              (this._hints < c.hints.length ? '<button type="button" class="btn btn--sm btn--secondary" data-inc-hint>Show hint ' + (this._hints + 1) + ' of ' + c.hints.length + '</button>' : '') + '</div>' : '') +
          '</section>' +

          '<section class="inc-panel" aria-labelledby="inc-pm">' +
            '<h2 id="inc-pm">3. Postmortem</h2>' +
            (done ? '<p>' + md(c.postmortem) + '</p>' : '<details><summary>Read it now (spoilers)</summary><p>' + md(c.postmortem) + '</p></details>') +
            ((c.relatedSlugs || []).length ? '<p class="inc-panel__note">Lessons: ' + c.relatedSlugs.map(function (s) {
              var t = findTitle(s);
              return t ? '<a href="/topic/' + esc(s) + '/" data-nav="topic" data-slug="' + esc(s) + '">' + esc(t) + '</a>' : '';
            }).filter(Boolean).join(', ') + '</p>' : '') +
          '</section>' +
        '</div>';
    },

    _openLab: function (c) {
      var self = this;
      if (!root.LinuxLab) return;
      root.Analytics && root.Analytics.trackCodeLabOpen && root.Analytics.trackCodeLabOpen('challenge-' + c.id, 'guided', 'sh');
      root.LinuxLab.open({
        labId: 'challenge-' + c.id,
        title: c.title,
        summary: c.subtitle,
        steps: [{
          id: 'fix',
          title: 'Fix the incident',
          instructions: ['**Symptoms:** ' + (c.symptoms || []).join(' '), '**Your task:** ' + c.task],
          hint: (c.hints || [])[0] || '',
          setup: c.setup,
          check: c.check
        }],
        onLabComplete: function () {
          root.Progress && root.Progress.markComplete && root.Progress.markComplete('challenge:' + c.id);
          if (self._container && self._id === c.id) self.render();
        }
      });
    },

    _onClick: function (e) {
      var t = e.target;
      var f = t.closest('[data-inc-filter]');
      if (f) { this._filter = f.getAttribute('data-inc-filter'); this.render(); return; }
      var open = t.closest('[data-inc-open]');
      if (open && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
        e.preventDefault();
        e.stopPropagation();
        if (root.App && root.App.navigateToChallenges) root.App.navigateToChallenges(open.getAttribute('data-inc-open'));
        return;
      }
      if (t.closest('[data-inc-back]') && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
        e.preventDefault();
        e.stopPropagation();
        if (root.App && root.App.navigateToChallenges) root.App.navigateToChallenges(null);
        return;
      }
      var c = this._id && this._find(this._id);
      if (!c) return;
      if (t.closest('[data-inc-hint]')) { this._hints++; this.render(); return; }
      if (t.closest('[data-inc-lab]')) this._openLab(c);
    },

    _onChange: function (e) {
      if (e.target.name === 'inc-rc') { this._picked = e.target.value; this.render(); }
    }
  };

  root.ChallengesController = ChallengesController;
})(typeof window !== 'undefined' ? window : globalThis);
