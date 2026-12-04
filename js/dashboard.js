/**
 * Command Line In Depth — Learner Dashboard & Study Hub Controller
 * Handles /dashboard view: Gamification stats, SRS flashcards queue, notes, bookmarks, and export/import.
 */
(function(root) {
  'use strict';

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var DashboardController = {
    _container: null,
    _activeTab: 'overview', // overview | srs | notes | toolkit
    _cardIndex: 0,
    _cardFlipped: false,
    _srsCategoryFilter: 'all',
    _reviewedTodayCount: 0,
    _selectedNoteSlug: 'ram-model-vs-modern-cpu',
    _importFeedback: null,
    _abortController: null,
    _latencyScaleMode: 'actual', // actual | humanized
    _matrixCategory: 'all', // all | hashing | trees | graphs | strings | dp-sorting
    _capState: {
      inputN: 100000,
      queriesQ: 100000,
      timeLimitSec: 1.0,
      opsPerSec: 100000000,
      elemBytes: 8,
      nodeOverheadBytes: 24,
      cacheLineBytes: 64,
      memoryLimitMb: 256
    },

    mount: function(container, options) {
      if (this._abortController) {
        this._abortController.abort();
        this._abortController = null;
      }
      this._container = container;
      if (!container) return;
      options = options || {};
      var urlTab = null;
      try {
        if (typeof window !== 'undefined' && window.location && window.location.search) {
          urlTab = new URLSearchParams(window.location.search).get('tab');
        }
      } catch (e) {}
      this._activeTab = options.tab || urlTab || 'overview';
      this._cardFlipped = false;
      this._importFeedback = null;

      this.render();
      this._bindEvents();
    },

    unmount: function(container) {
      if (this._abortController) {
        this._abortController.abort();
        this._abortController = null;
      }
      if (this._container) {
        this._container.innerHTML = '';
        this._container = null;
      }
    },

    _getDueDeck: function() {
      var allCards = Array.isArray(root.SRS_CARDS_DATA) ? root.SRS_CARDS_DATA : [];
      var cat = this._srsCategoryFilter || 'all';
      var nowIso = new Date().toISOString();
      var prog = root.Progress;

      return allCards.filter(function(c) {
        if (cat !== 'all' && c.category !== cat) return false;
        if (!prog || typeof prog.getSrsState !== 'function') return true;
        var st = prog.getSrsState(c.id);
        if (!st || !st.dueAt) return true;
        return st.dueAt <= nowIso;
      });
    },

    rateCurrentCard: function(quality) {
      var deck = this._getDueDeck();
      if (deck.length === 0) return;
      var idx = this._cardIndex % deck.length;
      var card = deck[idx];
      if (!card || !root.Progress) return;

      var prev = root.Progress.getSrsState(card.id) || { interval: 0, repetition: 0, efactor: 2.5 };
      var interval = prev.interval || 0;
      var repetition = prev.repetition || 0;
      var efactor = prev.efactor || 2.5;

      // SuperMemo SM-2 calculation
      if (quality < 3) {
        repetition = 0;
        interval = 0;
      } else {
        if (repetition === 0) interval = 1;
        else if (repetition === 1) interval = 3;
        else if (quality === 5) interval = Math.max(7, Math.round(interval * efactor * 1.3));
        else interval = Math.round(interval * efactor);
        repetition += 1;
      }

      efactor = efactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      if (efactor < 1.3) efactor = 1.3;

      var dueTimeMs = Date.now() + (interval > 0 ? interval * 86400000 : 60000);
      var newState = {
        interval: interval,
        repetition: repetition,
        efactor: Number(efactor.toFixed(2)),
        dueAt: new Date(dueTimeMs).toISOString(),
        lastReviewedAt: new Date().toISOString()
      };

      root.Progress.updateSrs(card.id, newState);
      if (root.Analytics && typeof root.Analytics.trackSrsReview === 'function') {
        root.Analytics.trackSrsReview(card.id, quality, interval);
      }
      if (typeof root.Progress.updateStreak === 'function') {
        root.Progress.updateStreak();
      }
      this._reviewedTodayCount += 1;
      this._cardFlipped = false;
      if (interval === 0) {
        this._cardIndex = (this._cardIndex + 1) % Math.max(1, deck.length);
      } else {
        this._cardIndex = 0;
      }
      this.render();
    },

    render: function() {
      if (!this._container) return;

      var prog = root.Progress;
      var xp = prog && prog.getXP ? prog.getXP() : 0;
      var streak = prog && prog.getStreak ? prog.getStreak() : { current: 0, longest: 0 };

      this._container.innerHTML =
        '<div class="view-canvas dashboard-view">' +
          '<header class="view-header">' +
            '<div class="view-header__top">' +
              '<div class="view-header__content">' +
                '<div class="view-badge-row">' +
                  '<span class="eco-pill eco-pill--accent">' + xp + ' Total XP</span>' +
                  '<span class="eco-pill">' + (streak.current || 0) + ' Day Streak</span>' +
                '</div>' +
                '<h1 class="view-title">Learner Dashboard &amp; Study Hub</h1>' +
                '<p class="view-subtitle">Track your mastery streak, review SuperMemo SM-2 spaced-repetition flashcards, and manage study notes.</p>' +
              '</div>' +
              '<div class="view-tabs" role="tablist">' +
                '<button class="view-tab ' + (this._activeTab === 'overview' ? 'active' : '') + '" data-dash-tab="overview" role="tab" aria-selected="' + (this._activeTab === 'overview') + '">Overview &amp; XP</button>' +
                '<button class="view-tab ' + (this._activeTab === 'srs' ? 'active' : '') + '" data-dash-tab="srs" role="tab" aria-selected="' + (this._activeTab === 'srs') + '">SRS Flashcards</button>' +
                '<button class="view-tab ' + (this._activeTab === 'toolkit' ? 'active' : '') + '" data-dash-tab="toolkit" role="tab" aria-selected="' + (this._activeTab === 'toolkit') + '">Reference &amp; Capacity Toolkit</button>' +
                '<button class="view-tab ' + (this._activeTab === 'notes' ? 'active' : '') + '" data-dash-tab="notes" role="tab" aria-selected="' + (this._activeTab === 'notes') + '">Notes &amp; Bookmarks</button>' +
              '</div>' +
            '</div>' +
          '</header>' +
          '<main class="view-body" id="dashboard-mount-target">' +
            this._renderTabBody() +
          '</main>' +
        '</div>';
    },

    _renderTabBody: function() {
      if (this._activeTab === 'srs') return this._renderSrsTab();
      if (this._activeTab === 'toolkit') return this._renderToolkitTab();
      if (this._activeTab === 'notes') return this._renderNotesTab();
      return this._renderOverviewTab();
    },

    _renderOverviewTab: function() {
      var prog = root.Progress;
      var xp = prog && prog.getXP ? prog.getXP() : 0;
      var streak = prog && prog.getStreak ? prog.getStreak() : { current: 0, longest: 0 };
      var timeSpent = prog && prog.getTimeSpent ? prog.getTimeSpent() : { formatted: '0m' };
      var completedCount = prog && prog.getCompletedCount ? prog.getCompletedCount() : 0;
      var totalUnits = prog && prog.getTotalUnits ? prog.getTotalUnits() : 200;
      var pct = prog && prog.getPercentage ? prog.getPercentage() : 0;
      var deck = this._getDueDeck();

      var challenges = (root.CHALLENGES_DATA && Array.isArray(root.CHALLENGES_DATA.challenges))
        ? root.CHALLENGES_DATA.challenges
        : (Array.isArray(root.CHALLENGES_DATA) ? root.CHALLENGES_DATA : []);
      var solvedChallenges = challenges.filter(function(c) {
        return prog && prog.isCompleted && (prog.isCompleted('challenge:' + c.id) || prog.isCompleted(c.id));
      }).length;

      var blueprints = (root.WHITEBOARD_DATA && Array.isArray(root.WHITEBOARD_DATA.blueprints))
        ? root.WHITEBOARD_DATA.blueprints
        : (Array.isArray(root.WHITEBOARD_BLUEPRINTS) ? root.WHITEBOARD_BLUEPRINTS : []);
      var blueprintCount = blueprints.length || 10;

      var buildSlugs = root.IMPLEMENTATIONS_DATA ? Object.keys(root.IMPLEMENTATIONS_DATA) : [];
      var totalBuilds = buildSlugs.length || 20;
      var completedBuilds = buildSlugs.filter(function(slug) {
        if (!prog) return false;
        if (prog.getBuildProgress) {
          var bp = prog.getBuildProgress(slug);
          if (bp && bp.completed) return true;
        }
        return prog.isCompleted && (prog.isCompleted('build:' + slug) || prog.isCompleted(slug));
      }).length;

      var paths = (root.ROADMAP_DATA && (root.ROADMAP_DATA.careerPaths || root.ROADMAP_DATA.paths)) || [];
      var pathsHtml = paths.map(function(p) {
        var steps = p.steps || [];
        var done = 0;
        steps.forEach(function(s) {
          if (prog && prog.isCompleted && (prog.isCompleted(s.slug || s.id) || prog.isCompleted('challenge:' + s.id) || prog.isCompleted('sandbox:' + s.id) || prog.isCompleted('build:' + s.slug))) {
            done++;
          }
        });
        var pPct = steps.length > 0 ? Math.round((done / steps.length) * 100) : 0;
        return (
          '<div class="dash-path-row">' +
            '<div class="dash-path-info">' +
              '<strong>' + escapeHtml(p.title) + '</strong>' +
              '<span>' + done + ' / ' + steps.length + ' steps (' + pPct + '%)</span>' +
            '</div>' +
            '<div class="eco-progress-bar"><div class="eco-progress-fill" style="width:' + pPct + '%"></div></div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="dashboard-overview-grid">' +
          '<div class="eco-grid eco-grid--4 dash-kpi-row">' +
            '<div class="eco-card dash-kpi-card">' +
              '<span class="kpi-label">Active Streak</span>' +
              '<strong class="kpi-val" id="dash-streak-val">' + (streak.current || 0) + ' Days</strong>' +
              '<span class="kpi-sub">Longest: ' + (streak.longest || 0) + ' days</span>' +
            '</div>' +
            '<div class="eco-card dash-kpi-card">' +
              '<span class="kpi-label">Experience Points</span>' +
              '<strong class="kpi-val" id="dash-xp-val">' + xp.toLocaleString() + ' XP</strong>' +
              '<span class="kpi-sub">' + completedBuilds + '/' + totalBuilds + ' Build Labs Completed</span>' +
            '</div>' +
            '<div class="eco-card dash-kpi-card">' +
              '<span class="kpi-label">Curriculum Mastery</span>' +
              '<strong class="kpi-val" id="dash-completion-val">' + pct + '%</strong>' +
              '<span class="kpi-sub">' + completedCount + ' of ' + totalUnits + ' items completed</span>' +
            '</div>' +
            '<div class="eco-card dash-kpi-card">' +
              '<span class="kpi-label">Total Study Time</span>' +
              '<strong class="kpi-val" id="dash-time-val">' + escapeHtml(timeSpent.formatted || '0m') + '</strong>' +
              '<span class="kpi-sub">' + solvedChallenges + '/12 Challenges · ' + blueprintCount + ' Blueprints</span>' +
            '</div>' +
          '</div>' +

          '<div class="eco-grid eco-grid--2" style="margin-top:24px;">' +
            '<section class="eco-card">' +
              '<h2 class="eco-card__title">Career Path Progress</h2>' +
              '<p class="eco-card__desc">Your real-time completion across the 5 role-based engineering tracks.</p>' +
              '<div class="dash-paths-stack">' + pathsHtml + '</div>' +
              '<div style="margin-top:16px;">' +
                '<button class="eco-btn eco-btn--sm" data-dash-nav="roadmap">Explore Full Visual Roadmap →</button>' +
              '</div>' +
            '</section>' +
            '<section class="eco-card">' +
              '<h2 class="eco-card__title">Recommended Next Actions</h2>' +
              '<p class="eco-card__desc">High-impact engineering exercises queued for your current mastery level.</p>' +
              '<div class="recommended-actions-list">' +
                '<div class="rec-action-item">' +
                  '<div><strong>Spaced Repetition Queue</strong><p>' + deck.length + ' flashcards ready for active recall review.</p></div>' +
                  '<button class="eco-btn eco-btn--sm eco-btn--primary" data-dash-tab="srs">Review Cards →</button>' +
                '</div>' +
                '<div class="rec-action-item">' +
                  '<div><strong>Reference &amp; Capacity Toolkit</strong><p>Interactive Napkin-Math Calculator, Hardware Latency Numbers &amp; Trade-Off Matrix.</p></div>' +
                  '<button class="eco-btn eco-btn--sm" data-dash-tab="toolkit">Open Toolkit →</button>' +
                '</div>' +
                '<div class="rec-action-item">' +
                  '<div><strong>Incident Troubleshooting Simulators</strong><p>' + (12 - solvedChallenges) + ' production outage scenarios with CodeLab hotfixes.</p></div>' +
                  '<button class="eco-btn eco-btn--sm" data-dash-nav="challenges">Open Challenges →</button>' +
                '</div>' +
                '<div class="rec-action-item">' +
                  '<div><strong>Interactive Architecture Sandbox</strong><p>Model multi-tab system topologies across ' + blueprintCount + ' blueprints &amp; run live rubric audits.</p></div>' +
                  '<button class="eco-btn eco-btn--sm" data-dash-nav="sandbox">Launch Sandbox →</button>' +
                '</div>' +
              '</div>' +
            '</section>' +
          '</div>' +
        '</div>'
      );
    },

    _renderSrsTab: function() {
      var allCards = Array.isArray(root.SRS_CARDS_DATA) ? root.SRS_CARDS_DATA : [];
      var deck = this._getDueDeck();

      var categories = ['all'];
      var seenCat = {};
      allCards.forEach(function(c) {
        if (c.category && !seenCat[c.category]) {
          seenCat[c.category] = true;
          categories.push(c.category);
        }
      });

      var self = this;
      var catOptions = categories.map(function(cat) {
        return '<option value="' + escapeHtml(cat) + '" ' + (self._srsCategoryFilter === cat ? 'selected' : '') + '>' +
          (cat === 'all' ? 'All Categories (' + allCards.length + ' cards)' : escapeHtml(cat)) +
        '</option>';
      }).join('');

      if (deck.length === 0) {
        return (
          '<div class="srs-empty-state eco-card">' +
            '<h2>All Due Flashcards Reviewed</h2>' +
            '<p>You have completed all due cards in this category for today.</p>' +
            '<button class="eco-btn eco-btn--primary" data-srs-reset-filter="true">Show All Categories</button>' +
          '</div>'
        );
      }

      var idx = this._cardIndex % deck.length;
      var card = deck[idx];

      return (
        '<div class="srs-review-container">' +
          '<div class="eco-controls-bar">' +
            '<div class="srs-stats-row">' +
              '<span class="eco-pill eco-pill--accent">Due Queue: ' + deck.length + ' cards</span>' +
              '<span class="eco-pill">Reviewed This Session: ' + this._reviewedTodayCount + '</span>' +
              '<span class="eco-pill">Card ' + (idx + 1) + ' of ' + deck.length + '</span>' +
            '</div>' +
            '<select class="knob-select" id="srs-category-select" style="max-width:320px;">' + catOptions + '</select>' +
          '</div>' +

          '<div class="srs-flashcard ' + (this._cardFlipped ? 'is-flipped' : '') + '" id="srs-active-card" data-card-id="' + escapeHtml(card.id) + '">' +
            '<div class="srs-flashcard__meta">' +
              '<span class="eco-pill">' + escapeHtml(card.category || 'Command Line') + '</span>' +
              '<span class="eco-pill">' + escapeHtml(card.unitTitle || card.topicSlug || '') + '</span>' +
              '<span class="eco-pill">' + escapeHtml((card.type || 'concept').toUpperCase()) + '</span>' +
            '</div>' +
            '<div class="srs-flashcard__prompt">' +
              '<div class="card-side-label">QUESTION / PROMPT</div>' +
              '<h3>' + escapeHtml(card.prompt) + '</h3>' +
            '</div>' +
            (this._cardFlipped ? (
              '<div class="srs-flashcard__answer" id="srs-card-answer">' +
                '<div class="card-side-label">ARCHITECTURAL ANSWER</div>' +
                '<p>' + escapeHtml(card.answer) + '</p>' +
              '</div>'
            ) : (
              '<div class="srs-flashcard__flip-cta">' +
                '<button class="eco-btn eco-btn--primary eco-btn--lg" id="srs-flip-btn" data-srs-flip="true">Reveal Answer (Space / Click)</button>' +
              '</div>'
            )) +
          '</div>' +

          (this._cardFlipped ? (
            '<div class="srs-rating-bar" id="srs-rating-controls">' +
              '<span class="rating-prompt">Rate recall difficulty (SuperMemo SM-2):</span>' +
              '<div class="srs-rating-buttons">' +
                '<button class="eco-btn srs-btn--again" data-srs-rate="1">Again (1m)</button>' +
                '<button class="eco-btn srs-btn--hard" data-srs-rate="3">Hard (1d)</button>' +
                '<button class="eco-btn srs-btn--good" data-srs-rate="4">Good (3d)</button>' +
                '<button class="eco-btn eco-btn--primary srs-btn--easy" data-srs-rate="5">Easy (7d+)</button>' +
              '</div>' +
            '</div>'
          ) : '') +
        '</div>'
      );
    },

    _renderNotesTab: function() {
      var prog = root.Progress;
      var bookmarks = (prog && prog.getBookmarks) ? prog.getBookmarks() : [];
      var currentNote = (prog && prog.getNote) ? prog.getNote(this._selectedNoteSlug) : '';

      var units = [];
      if (root.CURRICULUM_DATA && root.CURRICULUM_DATA.parts) {
        root.CURRICULUM_DATA.parts.forEach(function(p) {
          (p.modules || []).forEach(function(m) {
            (m.units || []).forEach(function(u) {
              units.push({ slug: u.slug, title: u.title });
            });
          });
        });
      }
      if (units.length === 0) {
        units = [
          { slug: 'ram-model-vs-modern-cpu', title: 'RAM Model vs Modern CPU Cache Hierarchy' },
          { slug: 'robin-hood-cuckoo-hashing', title: 'Robin Hood & Cuckoo Hashing' },
          { slug: 'red-black-llrb-isomorphism', title: 'Left-Leaning Red-Black (LLRB) Trees' }
        ];
      }

      var self = this;
      var unitOptions = units.slice(0, 60).map(function(u) {
        return '<option value="' + escapeHtml(u.slug) + '" ' + (self._selectedNoteSlug === u.slug ? 'selected' : '') + '>' + escapeHtml(u.title) + '</option>';
      }).join('');

      var bookmarksHtml = bookmarks.length > 0 ? bookmarks.map(function(slug) {
        return (
          '<div class="bookmark-item" data-bookmark-item="' + escapeHtml(slug) + '">' +
            '<a href="/topic/' + escapeHtml(slug) + '/" class="bookmark-link" data-open-topic="' + escapeHtml(slug) + '">' + escapeHtml(slug.replace(/-/g, ' ')) + '</a>' +
            '<button class="eco-btn eco-btn--sm" data-remove-bookmark="' + escapeHtml(slug) + '">Remove</button>' +
          '</div>'
        );
      }).join('') : '<p class="eco-muted">No bookmarked topics yet. Bookmark any topic or use Quick Bookmark below.</p>';

      var exportedJson = (prog && prog.exportData) ? prog.exportData() : '{}';

      return (
        '<div class="eco-grid eco-grid--2 dashboard-notes-grid">' +
          '<section class="eco-card">' +
            '<h2 class="eco-card__title">Personal Study Notes</h2>' +
            '<p class="eco-card__desc">Write persistent Markdown study notes linked to any curriculum topic.</p>' +
            '<div class="notes-selector-row">' +
              '<label for="dash-note-topic-select">Topic:</label>' +
              '<select class="knob-select" id="dash-note-topic-select">' + unitOptions + '</select>' +
              '<button class="eco-btn eco-btn--sm" id="dash-toggle-bookmark-btn" data-bookmark-slug="' + escapeHtml(this._selectedNoteSlug) + '">' +
                (prog && prog.isBookmarked && prog.isBookmarked(this._selectedNoteSlug) ? '★ Bookmarked' : '☆ Bookmark Topic') +
              '</button>' +
            '</div>' +
            '<textarea class="eco-textarea" id="dash-note-textarea" rows="7" placeholder="Write architectural notes, invariants, or trade-offs for this topic…">' + escapeHtml(currentNote) + '</textarea>' +
            '<div class="notes-actions-row">' +
              '<button class="eco-btn eco-btn--primary" id="dash-save-note-btn" data-save-note="true">Save Note</button>' +
              '<span class="notes-save-status" id="dash-note-status">Saved to localStorage</span>' +
            '</div>' +

            '<h3 class="eco-card__title" style="margin-top:24px;">Bookmarked Topics (' + bookmarks.length + ')</h3>' +
            '<div class="bookmarks-list" id="dash-bookmarks-list">' + bookmarksHtml + '</div>' +
          '</section>' +

          '<section class="eco-card">' +
            '<h2 class="eco-card__title">Data Portability (JSON Export / Import)</h2>' +
            '<p class="eco-card__desc">Back up your entire learning state (completed units, XP, SRS schedule, streak, and notes) or restore from a JSON snapshot.</p>' +
            (this._importFeedback ? (
              '<div class="exam-field-feedback ' + (this._importFeedback.success ? 'fb--correct' : 'fb--wrong') + '" id="dash-import-feedback">' +
                escapeHtml(this._importFeedback.message) +
              '</div>'
            ) : '') +
            '<textarea class="eco-textarea" id="dash-portability-json" rows="9">' + escapeHtml(exportedJson) + '</textarea>' +
            '<div class="notes-actions-row">' +
              '<button class="eco-btn" id="dash-export-btn" data-portability-action="export">Refresh Export JSON</button>' +
              '<button class="eco-btn eco-btn--primary" id="dash-import-btn" data-portability-action="import">Import &amp; Restore JSON</button>' +
            '</div>' +
          '</section>' +
        '</div>'
      );
    },

    _renderToolkitTab: function() {
      var cap = this._capState || {
        inputN: 100000,
        queriesQ: 100000,
        timeLimitSec: 1.0,
        opsPerSec: 100000000,
        elemBytes: 8,
        nodeOverheadBytes: 24,
        cacheLineBytes: 64,
        memoryLimitMb: 256
      };

      var n = Math.max(1, cap.inputN || 100000);
      var q = Math.max(1, cap.queriesQ || 100000);
      var budgetOps = Math.round((cap.timeLimitSec || 1.0) * (cap.opsPerSec || 100000000));
      var log2N = Math.max(1, Math.ceil(Math.log2(n)));
      var nLogN = Math.round(n * log2N);

      var maxClass = 'O(N log N) / O(N)';
      var recommendedPatterns = 'Sorting, Segment/Fenwick Tree, Heap, Two Pointers, Monotonic Stack';
      if (n <= 11) {
        maxClass = 'O(N!) / O(2^N)';
        recommendedPatterns = 'Permutations, Backtracking, Exact Branch-and-Bound';
      } else if (n <= 22) {
        maxClass = 'O(2^N · N)';
        recommendedPatterns = 'Bitmask DP, Meet-in-the-Middle (2^(N/2)), SOS DP';
      } else if (n <= 450) {
        maxClass = 'O(N^3)';
        recommendedPatterns = 'Floyd-Warshall, Interval DP, Gaussian Elimination, Edmonds-Karp';
      } else if (n <= 5000) {
        maxClass = 'O(N^2)';
        recommendedPatterns = '2D DP, Quadratic Graph Scan, All-Pairs Distance';
      } else if (n <= 300000) {
        maxClass = 'O(N log N) or O(N √N)';
        recommendedPatterns = 'Merge/IntroSort, Dijkstra, Lazy Segment Tree, Mo\'s Algorithm';
      } else if (n <= 5000000) {
        maxClass = 'O(N) Linear';
        recommendedPatterns = 'Sliding Window, KMP/Z-Algorithm, Monotonic Deque, Linear Sieve';
      } else {
        maxClass = 'O(log N) / O(1)';
        recommendedPatterns = 'Binary Search on Answer, Matrix Exponentiation, Closed-Form Math';
      }

      var flatVectorMb = ((n * cap.elemBytes) / (1024 * 1024)).toFixed(2);
      var pointerNodeMb = ((n * (cap.elemBytes + cap.nodeOverheadBytes)) / (1024 * 1024)).toFixed(2);
      var segTreeMb = ((4 * n * cap.elemBytes) / (1024 * 1024)).toFixed(2);
      var cacheLinesScanned = Math.ceil((n * cap.elemBytes) / Math.max(16, cap.cacheLineBytes));

      var latencyItems = [
        { op: 'L1 Cache Reference', ns: 1, real: '1 ns', human: '1 sec', category: 'CPU / SRAM', note: 'Register & L1 SRAM hit (64B cache line)' },
        { op: 'Branch Mispredict', ns: 3, real: '3 ns', human: '3 sec', category: 'CPU Pipeline', note: 'Unsorted pivot partition penalty (~15-20 cycles)' },
        { op: 'L2 Cache Reference', ns: 4, real: '4 ns', human: '4 sec', category: 'CPU / SRAM', note: 'Core-local L2 SRAM cache access' },
        { op: 'Atomic CAS / Lock Instruction', ns: 17, real: '17 ns', human: '17 sec', category: 'Concurrency', note: 'Uncontended hardware compare-and-swap' },
        { op: 'Main Memory (DRAM) Pointer Chase', ns: 100, real: '100 ns', human: '1 min 40 sec', category: 'DRAM', note: 'std::map / linked-list node hop (cache miss cost)' },
        { op: '1,000 Sequential 64-bit Array Adds', ns: 250, real: '250 ns', human: '4 min 10 sec', category: 'SIMD / RAM', note: 'Hardware prefetcher + AVX2 vectorized loop' },
        { op: '1,000 Pointer-Chasing Tree Hops', ns: 100000, real: '100 µs', human: '1.15 days', category: 'DRAM', note: 'Why flat B-Trees / Eytzinger layout beat pointer BSTs' },
        { op: 'Read 1 MB Contiguous std::vector', ns: 64000, real: '64 µs', human: '18 hours', category: 'DRAM', note: 'Sequential scan saturates memory bus bandwidth' },
        { op: 'Sort 10^6 64-bit Integers (std::sort)', ns: 45000000, real: '45 ms', human: '1.4 years', category: 'Algorithm', note: 'Introsort / pdqsort (~20M log2(1M) ops)' },
        { op: 'Sort 10^6 64-bit Integers (Radix Sort)', ns: 8000000, real: '8 ms', human: '3 months', category: 'Algorithm', note: '4-pass LSD 16-bit bucket sweep without comparisons' }
      ];

      var isHumanScale = this._latencyScaleMode === 'human';
      var latencyRowsHtml = latencyItems.map(function(item) {
        var logPct = Math.min(100, Math.max(6, Math.round((Math.log10(item.ns + 1) / Math.log10(150000000)) * 100)));
        return (
          '<tr>' +
            '<td><strong>' + escapeHtml(item.op) + '</strong></td>' +
            '<td><span class="eco-pill">' + escapeHtml(item.category) + '</span></td>' +
            '<td class="latency-val-cell">' + escapeHtml(isHumanScale ? item.human : item.real) + '</td>' +
            '<td style="min-width:140px;">' +
              '<div class="latency-bar-track">' +
                '<div class="latency-bar-fill" style="width:' + logPct + '%;"></div>' +
              '</div>' +
            '</td>' +
            '<td class="latency-note-cell">' + escapeHtml(item.note) + '</td>' +
          '</tr>'
        );
      }).join('');

      var matrixRows = [
        { cat: 'hashing', name: 'Robin Hood / SwissTable Open Addressing', write: 'O(1) amortized flat-array insert with PSL swap or SIMD 16-way probe', read: 'O(1) expected lookup with L1 cache locality & bounded probe variance', bestFor: 'High-throughput in-memory hash tables, compiler symbol tables, dedup indexes', watchOut: 'Load factor > 87.5% requires full array resize & rehash spike', slug: 'robin-hood-cuckoo-hashing', buildId: 'build-robin-hood-hash-map' },
        { cat: 'hashing', name: 'Bloom / Cuckoo / Xor Probabilistic Filter', write: 'O(k) bitwise hash sets or Cuckoo 2-choice kick relocation', read: 'O(1) membership test (~7-10 bits/key at 1% false-positive rate)', bestFor: 'Eliminating negative disk/SSTable lookups and CDN one-hit-wonder filtering', watchOut: 'Standard Bloom filters forbid deletion; Cuckoo insertion can cycle past load 95%', slug: 'bloom-filters-counting-xor', buildId: 'build-bloom-cuckoo-filter' },
        { cat: 'hashing', name: 'Intrusive O(1) LRU / LFU Eviction Cache', write: 'O(1) hash map + intrusive doubly-linked frequency/recency list splice', read: 'Strict O(1) worst-case lookup + recency/frequency promotion', bestFor: 'Hot working-set caching under skewed Zipfian traffic distributions', watchOut: 'Pure LRU suffers scan pollution on sequential scans; W-TinyLFU or LFU bucket needed', slug: 'lru-lfu-eviction-structures', buildId: 'build-lfu-lru-cache' },
        { cat: 'trees', name: 'Left-Leaning Red-Black (LLRB) / Order-Statistic Tree', write: 'O(log N) insert/delete with at most 2 rotations per level + size maintenance', read: 'O(log N) exact lookup, predecessor/successor, rank(k), and select(i)', bestFor: 'Adversarial-resistant ordered dictionaries and live percentile rank queries', watchOut: 'Pointer chasing incurs ~100ns DRAM miss per tree level vs flat B-Trees', slug: 'red-black-llrb-isomorphism', buildId: 'build-llrb-order-statistic-tree' },
        { cat: 'trees', name: 'Lazy Segment Tree vs Fenwick Tree (BIT)', write: 'O(log N) range update via O(1) lazy tag composition or lowbit prefix delta', read: 'O(log N) arbitrary monoid range query (min, max, sum, GCD, affine)', bestFor: 'Dynamic range-update + range-query workloads over N <= 10^6 elements', watchOut: 'Segment tree uses 4N memory; Fenwick requires invertible group operation for arbitrary ranges', slug: 'lazy-propagation-segment-tree-beats', buildId: 'build-lazy-segment-tree' },
        { cat: 'graphs', name: 'Bidirectional A* & 4-Ary Indexed Heap Dijkstra', write: 'O(log_4 V) decreaseKey via flat position-indexed 4-ary heap', read: 'O((V + E) log_4 V) shortest path; A* prunes search space via admissible heuristic', bestFor: 'Road network routing, dependency resolution, and non-negative weighted graphs', watchOut: 'Fails on negative edge weights (requires Bellman-Ford / Johnson reweighting)', slug: 'dijkstra-relaxation-invariants', buildId: 'build-astar-bidirectional-router' },
        { cat: 'graphs', name: 'Indexed D-Ary Priority Queue & Timer Wheel', write: 'O(log_d N) siftUp/siftDown with cache-aligned d=4 children per cache line', read: 'O(1) peekMin and O(log_d N) extractMin / key mutation by handle', bestFor: 'Event-driven schedulers, network packet pacing, and Dijkstra/Prim kernels', watchOut: 'Unindexed binary heaps require lazy deletion duplicates bloated to O(E) memory', slug: 'binary-d-ary-heaps', buildId: 'build-indexed-d-ary-priority-queue' },
        { cat: 'strings', name: 'Aho-Corasick Multi-Pattern Automaton', write: 'O(sum(|P|) * |Sigma|) trie construction + BFS failure & dictionary suffix links', read: 'Single-pass O(N + Z) text scan regardless of pattern dictionary size k', bestFor: 'Intrusion detection (IDS), log scrubbing, and multi-keyword lexer engines', watchOut: 'Full 256-way transition tables consume high RAM unless compressed or bit-packed', slug: 'aho-corasick-trie-automaton', buildId: 'build-aho-corasick-scanner' },
        { cat: 'dp-sorting', name: 'Convex Hull Trick (Li Chao Segment Tree)', write: 'O(log X) line insertion f(x) = m*x + b via midpoint dominance split', read: 'O(log X) minimum/maximum envelope evaluation at arbitrary query coordinate x', bestFor: 'Reducing O(N^2) 1D/1D dynamic programming recurrences with bilinear cost to O(N log N)', watchOut: 'Standard monotonic deque CHT fails when slopes m_j or queries x_i are non-monotonic', slug: 'convex-hull-trick-li-chao-tree', buildId: 'build-li-chao-convex-hull-dp' },
        { cat: 'dp-sorting', name: 'Hybrid Introsort & Adaptive TimSort', write: '3-way Dutch Flag quicksort + heapsort depth guard + galloping natural run merge', read: 'O(N log N) worst-case guaranteed; O(N) on partially sorted real-world data', bestFor: 'General-purpose standard library sorting (unstable primitives vs stable objects)', watchOut: 'Naive Lomuto/2-way quicksort degrades to O(N^2) on all-equal duplicate keys', slug: 'case-timsort-pdqsort', buildId: 'build-hybrid-introsort-timsort' }
      ];

      var activeCat = this._matrixCategory || 'all';
      var filteredMatrix = matrixRows.filter(function(r) {
        return activeCat === 'all' || r.cat === activeCat;
      });

      var matrixHtml = filteredMatrix.map(function(r) {
        return (
          '<tr>' +
            '<td><strong>' + escapeHtml(r.name) + '</strong><br><span class="eco-pill" style="margin-top:4px;display:inline-block;">' + escapeHtml(r.cat.toUpperCase()) + '</span></td>' +
            '<td style="font-size:0.84rem;">' + escapeHtml(r.write) + '</td>' +
            '<td style="font-size:0.84rem;">' + escapeHtml(r.read) + '</td>' +
            '<td style="font-size:0.84rem;">' + escapeHtml(r.bestFor) + '</td>' +
            '<td style="font-size:0.84rem;color:var(--fg-muted);">' + escapeHtml(r.watchOut) + '</td>' +
            '<td style="white-space:nowrap;">' +
              '<button class="eco-btn eco-btn--sm" data-open-topic="' + escapeHtml(r.slug) + '">Topic →</button> ' +
              '<button class="eco-btn eco-btn--sm eco-btn--primary" data-open-build="' + escapeHtml(r.buildId) + '">CodeLab →</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<div class="dashboard-toolkit-wrap">' +
          '<section class="eco-card" style="margin-bottom:24px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px;">' +
              '<div>' +
                '<h2 class="eco-card__title">Interactive Constraints → Complexity &amp; Memory Footprint Calculator</h2>' +
                '<p class="eco-card__desc">Enter problem input size N, query count Q, time limit, and element byte size to determine maximum feasible Big-O complexity and cache/DRAM footprint.</p>' +
              '</div>' +
              '<button class="eco-btn eco-btn--primary" data-action="open-capacity-codelab">Benchmark Complexity in CodeLab</button>' +
            '</div>' +

            '<div class="eco-grid eco-grid--4" style="gap:12px;margin-bottom:20px;">' +
              '<label class="cap-input-group"><span class="kpi-label">Input Size (N)</span><input type="number" class="knob-select" data-cap-field="inputN" value="' + cap.inputN + '" min="1" step="1000"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">Queries (Q)</span><input type="number" class="knob-select" data-cap-field="queriesQ" value="' + cap.queriesQ + '" min="1" step="1000"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">Time Limit (sec)</span><input type="number" class="knob-select" data-cap-field="timeLimitSec" value="' + cap.timeLimitSec + '" min="0.1" max="10" step="0.5"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">CPU Ops / Sec Budget</span><input type="number" class="knob-select" data-cap-field="opsPerSec" value="' + cap.opsPerSec + '" min="1000000" step="10000000"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">Element Size (Bytes)</span><input type="number" class="knob-select" data-cap-field="elemBytes" value="' + cap.elemBytes + '" min="1" max="128" step="4"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">Pointer Node Overhead (B)</span><input type="number" class="knob-select" data-cap-field="nodeOverheadBytes" value="' + cap.nodeOverheadBytes + '" min="0" max="64" step="8"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">CPU Cache Line (Bytes)</span><input type="number" class="knob-select" data-cap-field="cacheLineBytes" value="' + cap.cacheLineBytes + '" min="32" max="128" step="32"></label>' +
              '<label class="cap-input-group"><span class="kpi-label">Memory Limit (MB)</span><input type="number" class="knob-select" data-cap-field="memoryLimitMb" value="' + cap.memoryLimitMb + '" min="16" max="2048" step="64"></label>' +
            '</div>' +

            '<div class="eco-grid eco-grid--4" id="dash-cap-results">' +
              '<div class="eco-card dash-kpi-card">' +
                '<span class="kpi-label">Max Feasible Time Complexity</span>' +
                '<strong class="kpi-val" id="cap-peak-qps">' + escapeHtml(maxClass) + '</strong>' +
                '<span class="kpi-sub">Budget: ~' + budgetOps.toLocaleString() + ' ops (' + cap.timeLimitSec + 's)</span>' +
              '</div>' +
              '<div class="eco-card dash-kpi-card">' +
                '<span class="kpi-label">N log₂ N Operations</span>' +
                '<strong class="kpi-val" id="cap-concurrency">' + nLogN.toLocaleString() + ' ops</strong>' +
                '<span class="kpi-sub">log₂(N) = ' + log2N + ' levels · Q log₂ N = ' + (q * log2N).toLocaleString() + '</span>' +
              '</div>' +
              '<div class="eco-card dash-kpi-card">' +
                '<span class="kpi-label">Contiguous vs Pointer Memory</span>' +
                '<strong class="kpi-val" id="cap-bandwidth">' + flatVectorMb + ' MB Flat Array</strong>' +
                '<span class="kpi-sub">Pointer Nodes: ' + pointerNodeMb + ' MB · 4N SegTree: ' + segTreeMb + ' MB</span>' +
              '</div>' +
              '<div class="eco-card dash-kpi-card">' +
                '<span class="kpi-label">Recommended Algorithmic Patterns</span>' +
                '<strong class="kpi-val" id="cap-storage" style="font-size:0.92rem;">' + escapeHtml(recommendedPatterns) + '</strong>' +
                '<span class="kpi-sub">Sequential Scan: ' + cacheLinesScanned.toLocaleString() + ' cache lines (' + cap.cacheLineBytes + 'B)</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<section class="eco-card" style="margin-bottom:24px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">' +
              '<div>' +
                '<h2 class="eco-card__title">Hardware Latency &amp; Algorithmic Operation Timings</h2>' +
                '<p class="eco-card__desc">Why cache locality and flat arrays beat pointer chasing in practice (if 1 ns = 1 second, 1,000 pointer-chasing tree hops take 1.15 days).</p>' +
              '</div>' +
              '<div style="display:flex;gap:8px;">' +
                '<button class="eco-btn eco-btn--sm ' + (!isHumanScale ? 'eco-btn--primary' : '') + '" data-latency-scale="real">Actual Hardware (ns / ms)</button>' +
                '<button class="eco-btn eco-btn--sm ' + (isHumanScale ? 'eco-btn--primary' : '') + '" data-latency-scale="human">Humanized Scale (1 ns = 1 sec)</button>' +
              '</div>' +
            '</div>' +
            '<div class="eco-table-wrap">' +
              '<table class="eco-table">' +
                '<thead><tr>' +
                  '<th>Operation</th>' +
                  '<th>Layer</th>' +
                  '<th>' + (isHumanScale ? 'Humanized (1ns=1s)' : 'Typical Latency') + '</th>' +
                  '<th>Log10 Scale</th>' +
                  '<th>Algorithmic Implication</th>' +
                '</tr></thead>' +
                '<tbody>' + latencyRowsHtml + '</tbody>' +
              '</table>' +
            '</div>' +
          '</section>' +

          '<section class="eco-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">' +
              '<div>' +
                '<h2 class="eco-card__title">Algorithm &amp; Data Structure Trade-Off Matrix</h2>' +
                '<p class="eco-card__desc">Side-by-side comparison of hashing schemes, balanced trees, range query structures, graph shortest-path kernels, string automata, and DP optimizations.</p>' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                ['all', 'hashing', 'trees', 'graphs', 'strings', 'dp-sorting'].map(function(cat) {
                  return '<button class="eco-btn eco-btn--sm ' + (activeCat === cat ? 'eco-btn--primary' : '') + '" data-matrix-cat="' + cat + '">' +
                    (cat === 'all' ? 'All Primitives' : cat.toUpperCase()) +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="eco-table-wrap">' +
              '<table class="eco-table">' +
                '<thead><tr>' +
                  '<th>Data Structure / Algorithm</th>' +
                  '<th>Update / Build Cost</th>' +
                  '<th>Query Cost</th>' +
                  '<th>Sweet Spot</th>' +
                  '<th>Degenerate Case / Watch Out</th>' +
                  '<th>Deep Dive &amp; Lab</th>' +
                '</tr></thead>' +
                '<tbody>' + matrixHtml + '</tbody>' +
              '</table>' +
            '</div>' +
          '</section>' +
        '</div>'
      );
    },

    _openCapacityCodeLab: function() {
      var cap = this._capState;
      var code = [
        '// Constraints -> Complexity & Memory Footprint Simulator',
        '// Edit the parameters below and click Run to evaluate asymptotic feasibility!',
        '',
        'const config = ' + JSON.stringify(cap, null, 2) + ';',
        '',
        'const N = config.inputN;',
        'const Q = config.queriesQ;',
        'const budgetOps = config.timeLimitSec * config.opsPerSec;',
        'const log2N = Math.ceil(Math.log2(Math.max(2, N)));',
        'const nLogN = N * log2N;',
        'const flatMb = (N * config.elemBytes) / (1024 * 1024);',
        'const nodeMb = (N * (config.elemBytes + config.nodeOverheadBytes)) / (1024 * 1024);',
        'const segTreeMb = (4 * N * config.elemBytes) / (1024 * 1024);',
        '',
        'console.log("=== COMPLEXITY & MEMORY FOOTPRINT REPORT ===");',
        'console.log(`Input Size (N)     : ${N.toLocaleString()} | Queries (Q): ${Q.toLocaleString()}`);',
        'console.log(`Operation Budget   : ${budgetOps.toLocaleString()} ops in ${config.timeLimitSec}s`);',
        'console.log(`O(N log2 N) Cost   : ${nLogN.toLocaleString()} ops (${((nLogN / budgetOps) * 100).toFixed(1)}% of budget)`);',
        'console.log(`O(N^2) Cost        : ${(N * N).toLocaleString()} ops (${N * N <= budgetOps ? "FEASIBLE" : "TLE - Exceeds Budget"})`);',
        'console.log(`Flat Vector Memory : ${flatMb.toFixed(2)} MB (${Math.ceil((N * config.elemBytes) / config.cacheLineBytes).toLocaleString()} cache lines)`);',
        'console.log(`Pointer Node Memory: ${nodeMb.toFixed(2)} MB (std::set / pointer tree overhead)`);',
        'console.log(`4N Segment Tree    : ${segTreeMb.toFixed(2)} MB (Limit: ${config.memoryLimitMb} MB)`);'
      ].join('\n');

      if (root.App && typeof root.App.openGlobalCodeLab === 'function') {
        root.App.openGlobalCodeLab({
          labId: 'complexity-estimator',
          title: 'Complexity & Memory Footprint Simulator',
          summary: 'Interactive Constraints-to-Big-O & Cache Footprint Model',
          mode: 'sandbox',
          entry: 'complexity-model.js',
          files: {
            'complexity-model.js': code,
            'README.md': '# Complexity & Memory Footprint Simulator\n\nClick **Run** to evaluate time-complexity feasibility ($O(N \\log N)$ vs $O(N^2)$) and memory footprint across flat vectors, pointer nodes, and $4N$ segment trees.\n'
          }
        });
      }
    },

    _bindEvents: function() {
      var self = this;
      var container = this._container;
      if (!container) return;
      if (this._abortController) this._abortController.abort();
      this._abortController = new AbortController();
      var sig = { signal: this._abortController.signal };

      container.addEventListener('click', function(e) {
        var tabBtn = e.target.closest('[data-dash-tab]');
        if (tabBtn) {
          self._activeTab = tabBtn.getAttribute('data-dash-tab');
          if (root.Analytics && typeof root.Analytics.trackDashboardTab === 'function') {
            root.Analytics.trackDashboardTab(self._activeTab);
          }
          self.render();
          return;
        }

        var navBtn = e.target.closest('[data-dash-nav]');
        if (navBtn && root.App) {
          var dest = navBtn.getAttribute('data-dash-nav');
          if (dest === 'roadmap' && root.App.navigateToRoadmap) root.App.navigateToRoadmap();
          else if (dest === 'challenges' && root.App.navigateToChallenges) root.App.navigateToChallenges();
          else if (dest === 'sandbox' && root.App.navigateToSandbox) root.App.navigateToSandbox();
          return;
        }

        var flipBtn = e.target.closest('[data-srs-flip]') || e.target.closest('.srs-flashcard');
        if (flipBtn && !e.target.closest('[data-srs-rate]')) {
          if (!self._cardFlipped) {
            self._cardFlipped = true;
            self.render();
          }
          return;
        }

        var rateBtn = e.target.closest('[data-srs-rate]');
        if (rateBtn) {
          var q = parseInt(rateBtn.getAttribute('data-srs-rate'), 10) || 4;
          self.rateCurrentCard(q);
          return;
        }

        var resetFilterBtn = e.target.closest('[data-srs-reset-filter]');
        if (resetFilterBtn) {
          self._srsCategoryFilter = 'all';
          self._cardIndex = 0;
          self.render();
          return;
        }

        var saveNoteBtn = e.target.closest('[data-save-note]');
        if (saveNoteBtn && root.Progress) {
          var ta = container.querySelector('#dash-note-textarea');
          if (ta) {
            root.Progress.setNote(self._selectedNoteSlug, ta.value);
            var st = container.querySelector('#dash-note-status');
            if (st) st.textContent = '✓ Note saved!';
          }
          return;
        }

        var bmBtn = e.target.closest('[data-bookmark-slug]');
        if (bmBtn && root.Progress) {
          root.Progress.toggleBookmark(bmBtn.getAttribute('data-bookmark-slug'));
          self.render();
          return;
        }

        var rmBmBtn = e.target.closest('[data-remove-bookmark]');
        if (rmBmBtn && root.Progress) {
          root.Progress.toggleBookmark(rmBmBtn.getAttribute('data-remove-bookmark'));
          self.render();
          return;
        }

        var openTopicLink = e.target.closest('[data-open-topic]');
        if (openTopicLink && root.App && root.App.navigateTo) {
          e.preventDefault();
          root.App.navigateTo(openTopicLink.getAttribute('data-open-topic'));
          return;
        }

        var openBuildBtn = e.target.closest('[data-open-build]');
        if (openBuildBtn && root.App && root.App.navigateToBuild) {
          e.preventDefault();
          root.App.navigateToBuild(openBuildBtn.getAttribute('data-open-build') + '?mode=guided', e);
          return;
        }

        var capCodeLabBtn = e.target.closest('[data-action="open-capacity-codelab"]');
        if (capCodeLabBtn) {
          if (root.Analytics && typeof root.Analytics.trackToolkitUse === 'function') {
            root.Analytics.trackToolkitUse('open_capacity_codelab', JSON.stringify(self._capState));
          }
          self._openCapacityCodeLab();
          return;
        }

        var scaleBtn = e.target.closest('[data-latency-scale]');
        if (scaleBtn) {
          self._latencyScaleMode = scaleBtn.getAttribute('data-latency-scale') || 'real';
          if (root.Analytics && typeof root.Analytics.trackToolkitUse === 'function') {
            root.Analytics.trackToolkitUse('latency_scale', self._latencyScaleMode);
          }
          self.render();
          return;
        }

        var matrixCatBtn = e.target.closest('[data-matrix-cat]');
        if (matrixCatBtn) {
          self._matrixCategory = matrixCatBtn.getAttribute('data-matrix-cat') || 'all';
          if (root.Analytics && typeof root.Analytics.trackToolkitUse === 'function') {
            root.Analytics.trackToolkitUse('matrix_category', self._matrixCategory);
          }
          self.render();
          return;
        }

        var portBtn = e.target.closest('[data-portability-action]');
        if (portBtn && root.Progress) {
          var act = portBtn.getAttribute('data-portability-action');
          var jsonTa = container.querySelector('#dash-portability-json');
          if (act === 'export' && jsonTa) {
            jsonTa.value = root.Progress.exportData();
            self._importFeedback = { success: true, message: 'Exported latest progress snapshot.' };
            self.render();
          } else if (act === 'import' && jsonTa) {
            var res = root.Progress.importData(jsonTa.value);
            if (res && res.success) {
              self._importFeedback = { success: true, message: '✓ Progress data imported and restored!' };
            } else {
              self._importFeedback = { success: false, message: 'Import failed: ' + ((res && res.error) || 'Invalid JSON') };
            }
            self.render();
          }
        }
      }, sig);

      container.addEventListener('change', function(e) {
        if (e.target && e.target.id === 'srs-category-select') {
          self._srsCategoryFilter = e.target.value;
          self._cardIndex = 0;
          self._cardFlipped = false;
          self.render();
          return;
        }

        if (e.target && e.target.id === 'dash-note-topic-select') {
          self._selectedNoteSlug = e.target.value;
          self.render();
          return;
        }

        var capField = e.target && e.target.getAttribute && e.target.getAttribute('data-cap-field');
        if (capField && self._capState) {
          var val = parseFloat(e.target.value);
          if (!isNaN(val) && val > 0) {
            self._capState[capField] = val;
            self.render();
          }
        }
      }, sig);
    }
  };

  if (root && typeof root === 'object') {
    root.DashboardController = DashboardController;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
