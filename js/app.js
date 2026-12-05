/* ═══════════════════════════════════════════════════════════════
   App Controller — Main application logic, routing, sidebar
   ═══════════════════════════════════════════════════════════════ */

window.MODULE_CONTENT = window.MODULE_CONTENT || {};

window.App = (() => {
  // State
  let currentView = 'home';     // home | topic | build | roadmap | challenges | dashboard | sandbox
  let currentSlug = null;
  let activeTab = 'curriculum';  // curriculum | builds
  let sidebarOpen = false;
  let activeSimulator = null;
  let activeCodeLab = null;
  let activeRoadmap = null;
  let activeChallenge = null;
  let activeDashboard = null;
  let activeSandbox = null;
  let currentBuildParams = new URLSearchParams();
  let currentRouteParams = new URLSearchParams();
  let landingCleanup = null;  // live demo on the landing page
  let _tocScrollCleanup = null;
  let _toastTimer = null;
  const collapsedModules = new Set();
  let collapsedModulesInitialized = false;

  function getAllModuleIds() {
    const ids = [];
    const data = window.CURRICULUM_DATA;
    if (!data) return ids;
    for (const p of data.parts) {
      for (const m of p.modules) {
        ids.push(m.id);
      }
    }
    return ids;
  }

  function ensureDefaultCollapsedModules() {
    if (collapsedModulesInitialized) return;
    collapsedModulesInitialized = true;
  }

  function toggleDesktopSidebar(forceCollapsed) {
    const isOverlaySidebar = window.innerWidth <= 1024 ||
      document.body.classList.contains('view-landing') ||
      document.body.classList.contains('view-ecosystem');
    if (isOverlaySidebar && sidebarOpen) {
      closeSidebar();
      return;
    }
    const isCollapsed = typeof forceCollapsed === 'boolean'
      ? forceCollapsed
      : !document.body.classList.contains('sidebar-collapsed');
    document.body.classList.toggle('sidebar-collapsed', isCollapsed);
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const expandBtn = document.getElementById('sidebar-expand-btn');
    if (collapseBtn) collapseBtn.setAttribute('aria-expanded', String(!isCollapsed));
    if (expandBtn) expandBtn.setAttribute('aria-expanded', String(!isCollapsed));
  }

  // Helper: find module ID for a given slug
  function getModuleIdForSlug(slug) {
    const data = window.CURRICULUM_DATA;
    if (!data) return null;
    for (const p of data.parts) {
      for (const m of p.modules) {
        for (const u of m.units) {
          if (u.slug === slug) return m.id;
        }
      }
    }
    return null;
  }

  // ── Initialization ────────────────────────────────────────
  function init() {
    // Initialize Analytics
    if (window.Analytics?.init) {
      window.Analytics.init();
    }

    // Parse hash route
    parseRoute();

    // Render sidebar
    renderSidebar();

    // Render content
    renderCurrentView();

    // Setup event listeners
    setupEventListeners();

    // Initialize search
    window.Search.init();

    // Update progress UI
    window.Progress.updateProgressUI();

    // Load module content for current view
    if (currentSlug) loadModuleContent(currentSlug);

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      parseRoute();
      if (currentSlug && currentView === 'topic') loadModuleContent(currentSlug);
      renderCurrentView();
      updateSidebarActive();
    });

    // Listen for history popstate (forward/back)
    window.addEventListener('popstate', () => {
      const prevView = currentView;
      const prevSlug = currentSlug;
      parseRoute();
      if (currentView === prevView && currentSlug === prevSlug) return;
      if (currentSlug && currentView === 'topic') loadModuleContent(currentSlug);
      renderCurrentView();
      updateSidebarActive();
    });
  }

  // ── Routing ───────────────────────────────────────────────
  function parseRoute() {
    const path = window.location.pathname.replace(/^\/|\/$/g, '');
    const hash = window.location.hash.slice(1);

    // Clean up legacy #projects hash to /projects
    if (hash === 'projects' || hash.startsWith('projects/') || hash.startsWith('project/')) {
      const slug = hash.startsWith('project/') ? hash.slice(8) : null;
      history.replaceState(null, '', '/projects' + (slug ? ('#project-' + slug) : ''));
      currentView = 'projects';
      currentSlug = slug;
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    if (path === 'projects' || path.startsWith('projects/')) {
      currentView = 'projects';
      currentSlug = hash.startsWith('project-') ? hash.slice(8) : (hash.startsWith('project/') ? hash.slice(8) : null);
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Build pages: /build/<slug>/ (or legacy #build/<slug>)
    if (hash.startsWith('build/') || path.startsWith('build/')) {
      const rawPart = hash.startsWith('build/') ? hash.slice(6) : path.slice(6);
      const [rawBuildSlug, queryStr] = rawPart.split('?');
      currentSlug = rawBuildSlug.replace(/\/+$/, '');
      currentBuildParams = new URLSearchParams(queryStr || window.location.search);
      if (hash.startsWith('build/')) history.replaceState(null, '', '/build/' + currentSlug + '/');
      currentView = 'build';
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Roadmap route: /roadmap or #/roadmap
    if (path === 'roadmap' || path.startsWith('roadmap/') || hash === 'roadmap' || hash === '/roadmap' || hash.startsWith('roadmap/') || hash.startsWith('/roadmap')) {
      const query = window.location.search || (hash.includes('?') ? '?' + hash.split('?')[1] : '');
      currentRouteParams = new URLSearchParams(query);
      let sub = null;
      if (path.startsWith('roadmap/')) sub = path.slice(8).replace(/\/+$/, '');
      else if (hash.includes('roadmap/')) sub = hash.split('roadmap/')[1].split('?')[0].replace(/\/+$/, '');
      currentView = 'roadmap';
      currentSlug = sub || currentRouteParams.get('tab') || 'graph';
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Challenges route: /challenges, /challenges/<id> or #/challenges
    if (path === 'challenges' || path.startsWith('challenges/') || hash === 'challenges' || hash === '/challenges' || hash.startsWith('challenges/') || hash.startsWith('/challenges')) {
      let sub = null;
      if (path.startsWith('challenges/')) {
        sub = path.slice(11).replace(/\/+$/, '');
      } else if (hash.includes('challenges/')) {
        sub = hash.split('challenges/')[1].split('?')[0].replace(/\/+$/, '');
      }
      currentRouteParams = new URLSearchParams(window.location.search);
      currentView = 'challenges';
      currentSlug = sub || null;
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // SRS alias route: /srs or #/srs
    if (path === 'srs' || path.startsWith('srs/') || hash === 'srs' || hash === '/srs') {
      currentView = 'dashboard';
      currentSlug = 'cards';
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Blueprint alias route: /blueprint or #/blueprint
    if (path === 'blueprint' || path.startsWith('blueprint/') || hash === 'blueprint' || hash === '/blueprint') {
      currentView = 'sandbox';
      currentSlug = null;
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Dashboard route: /dashboard or #/dashboard
    if (path === 'dashboard' || path.startsWith('dashboard/') || hash === 'dashboard' || hash === '/dashboard' || hash.startsWith('dashboard/') || hash.startsWith('/dashboard')) {
      const query = window.location.search || (hash.includes('?') ? '?' + hash.split('?')[1] : '');
      currentRouteParams = new URLSearchParams(query);
      let sub = null;
      if (path.startsWith('dashboard/')) sub = path.slice(10).replace(/\/+$/, '');
      else if (hash.includes('dashboard/')) sub = hash.split('dashboard/')[1].split('?')[0].replace(/\/+$/, '');
      currentView = 'dashboard';
      currentSlug = sub || currentRouteParams.get('tab') || 'overview';
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Sandbox route: /sandbox, /sandbox/<id> or #/sandbox
    if (path === 'sandbox' || path.startsWith('sandbox/') || hash === 'sandbox' || hash === '/sandbox' || hash.startsWith('sandbox/') || hash.startsWith('/sandbox')) {
      let sub = null;
      if (path.startsWith('sandbox/')) {
        sub = path.slice(8).replace(/\/+$/, '');
      } else if (hash.includes('sandbox/')) {
        sub = hash.split('sandbox/')[1].split('?')[0].replace(/\/+$/, '');
      }
      currentRouteParams = new URLSearchParams(window.location.search);
      currentView = 'sandbox';
      currentSlug = sub || currentRouteParams.get('blueprint') || null;
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    if (hash === '/review' || hash === 'review' || hash === '/cards' || hash === 'cards') {
      window.location.hash = '';
      return;
    }
    if (hash === '/glossary' || hash === 'glossary' || path === 'glossary' || path.startsWith('glossary/')) {
      currentView = 'glossary';
      currentSlug = null;
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }
    if (hash.startsWith('cheatsheet/')) {
      currentView = 'cheatsheet';
      currentSlug = hash.slice(11);
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }
    if (hash.startsWith('topic/')) {
      currentView = 'topic';
      currentSlug = hash.slice(6).replace(/\/+$/, '');
      if (currentSlug === 'write-ahead-log') currentSlug = 'database-wal-and-recovery';
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    // Clean URL topic route: topic/<slug> or /topic/<slug>
    if (path.startsWith('topic/')) {
      currentView = 'topic';
      currentSlug = path.slice(6).replace(/\/+$/, '');
      if (currentSlug === 'write-ahead-log') currentSlug = 'database-wal-and-recovery';
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    if (!hash || hash === '/') {
      currentView = 'home';
      currentSlug = null;
      activeTab = 'curriculum';
      syncSidebarTabs();
      return;
    }

    currentView = 'topic';
    currentSlug = hash;
    if (currentSlug === 'write-ahead-log') currentSlug = 'database-wal-and-recovery';
    activeTab = 'curriculum';
    syncSidebarTabs();
  }

  function syncSidebarTabs() {
    activeTab = 'curriculum';
    document.querySelectorAll('.sidebar__tab').forEach(tab => {
      const match = tab.dataset.tab === 'curriculum';
      tab.classList.toggle('active', match);
      tab.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    renderSidebar();
  }

  function navigateTo(slug, event) {
    if (event && event.preventDefault) event.preventDefault();
    if (!slug) return;
    loadModuleContent(slug);
    history.pushState(null, '', '/topic/' + slug + '/');
    parseRoute();
    renderCurrentView();
    window.Progress.setLastVisited(slug);
    updateSidebarActive();
    closeSidebar();
    window.scrollTo(0, 0);
  }

  function navigateToBuild(buildId, event) {
    if (event && event.preventDefault) event.preventDefault();
    if (!buildId) return;
    const [rawSlug, queryStr] = String(buildId).replace(/^\/build\//, '').split('?');
    const cleanId = rawSlug.replace(/\/+$/, '');
    history.pushState(null, '', '/build/' + cleanId + '/' + (queryStr ? '?' + queryStr : ''));
    parseRoute();
    renderCurrentView();
    closeSidebar();
    window.scrollTo(0, 0);
  }


  function navigate(pathOrUrl, event) {
    if (event && event.preventDefault) event.preventDefault();
    if (!pathOrUrl) return;
    const str = String(pathOrUrl);
    if (str.startsWith('/build/')) {
      navigateToBuild(str.slice(7), event);
      return;
    }
    if (str.startsWith('/topic/')) {
      navigateTo(str.slice(7).replace(/\/+$/, ''), event);
      return;
    }
    if (str.startsWith('/challenges')) {
      const sub = str.replace(/^\/challenges\/?/, '').replace(/\/+$/, '');
      navigateToChallenges(sub || null, event);
      return;
    }
    if (str.startsWith('/sandbox')) {
      const qIdx = str.indexOf('?');
      const params = qIdx >= 0 ? new URLSearchParams(str.slice(qIdx)) : null;
      const sub = str.split('?')[0].replace(/^\/sandbox\/?/, '').replace(/\/+$/, '');
      navigateToSandbox(sub || params?.get('blueprint') || null, event);
      return;
    }
    history.pushState(null, '', str);
    parseRoute();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  function navigateToProject(projectId, event) {
    if (event && event.preventDefault) event.preventDefault();
    const targetUrl = '/projects' + (projectId ? ('#project-' + projectId) : '');
    if (window.location.pathname !== '/projects' || window.location.hash !== (projectId ? ('#project-' + projectId) : '')) {
      history.pushState(null, '', targetUrl);
    }
    currentView = 'projects';
    currentSlug = projectId || null;
    closeSidebar();
    renderCurrentView();
    if (projectId) {
      setTimeout(() => {
        const el = document.getElementById('project-' + projectId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    } else {
      window.scrollTo(0, 0);
    }
  }

  function navigateToModule(moduleId) {
    // Navigate to first unit in module
    const data = window.CURRICULUM_DATA;
    if (!data) return;
    for (const p of data.parts) {
      for (const m of p.modules) {
        if (m.id === moduleId && m.units.length > 0) {
          navigateTo(m.units[0].slug);
          return;
        }
      }
    }
  }

  function navigateToGlossary(event) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (event) event.preventDefault();
    if (window.location.pathname !== '/glossary/' || window.location.hash) {
      history.pushState(null, '', '/glossary/');
    }
    currentView = 'glossary';
    currentSlug = null;
    closeSidebar();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  function navigateToRoadmap(tab, event) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (event) event.preventDefault();
    const targetPath = tab && tab !== 'graph' ? `/roadmap/${tab}/` : '/roadmap/';
    if (window.location.pathname !== targetPath || window.location.hash) {
      history.pushState(null, '', targetPath);
    }
    currentView = 'roadmap';
    currentSlug = tab || 'graph';
    closeSidebar();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  function navigateToChallenges(challengeId, event) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (event) event.preventDefault();
    const targetPath = challengeId ? `/challenges/${challengeId}/` : '/challenges/';
    if (window.location.pathname !== targetPath || window.location.hash) {
      history.pushState(null, '', targetPath);
    }
    currentView = 'challenges';
    currentSlug = challengeId || null;
    closeSidebar();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  function navigateToDashboard(tab, event) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (event) event.preventDefault();
    const targetPath = tab && tab !== 'overview' ? `/dashboard/${tab}/` : '/dashboard/';
    if (window.location.pathname !== targetPath || window.location.hash) {
      history.pushState(null, '', targetPath);
    }
    currentView = 'dashboard';
    currentSlug = tab || 'overview';
    closeSidebar();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  function navigateToSandbox(blueprintId, event) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    if (event) event.preventDefault();
    const targetPath = blueprintId ? `/sandbox/${blueprintId}/` : '/sandbox/';
    if (window.location.pathname !== targetPath || window.location.hash) {
      history.pushState(null, '', targetPath);
    }
    currentView = 'sandbox';
    currentSlug = blueprintId || null;
    closeSidebar();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  function navigateHome() {
    if (window.location.pathname !== '/' || window.location.hash) {
      history.pushState(null, '', '/');
    }
    currentView = 'home';
    currentSlug = null;
    activeTab = 'curriculum';
    syncSidebarTabs();
    closeSidebar();
    renderCurrentView();
    window.scrollTo(0, 0);
  }

  // ── Content Rendering ─────────────────────────────────────
  function renderCurrentView() {
    const reader = document.getElementById('reader');
    if (!reader) return;

    // Pause any active audio from previous view
    document.querySelectorAll('audio').forEach(a => a.pause());

    if (activeSimulator) {
      activeSimulator.unmount(reader);
      activeSimulator = null;
    }
    if (activeCodeLab) {
      if (window.CodeLab?.unmount) window.CodeLab.unmount(activeCodeLab);
      else if (activeCodeLab.destroy) activeCodeLab.destroy();
      activeCodeLab = null;
    }
    if (landingCleanup) {
      landingCleanup();
      landingCleanup = null;
    }
    if (activeRoadmap) {
      if (window.RoadmapController?.unmount) window.RoadmapController.unmount();
      activeRoadmap = false;
    }
    if (activeChallenge) {
      if (window.ChallengesController?.unmount) window.ChallengesController.unmount();
      activeChallenge = false;
    }
    if (activeDashboard) {
      if (window.DashboardController?.unmount) window.DashboardController.unmount();
      activeDashboard = false;
    }
    if (activeSandbox) {
      if (window.SandboxController?.unmount) window.SandboxController.unmount();
      activeSandbox = false;
    }
    if (_tocScrollCleanup) {
      _tocScrollCleanup();
      _tocScrollCleanup = null;
    }

    // Landing page & ecosystem hubs are full-width
    const isEcosystemView = ['roadmap', 'challenges', 'dashboard', 'sandbox'].includes(currentView);
    document.body.classList.toggle('view-landing', currentView === 'home' && !!window.Landing);
    document.body.classList.toggle('view-build', currentView === 'build');
    document.body.classList.toggle('view-ecosystem', isEcosystemView);

    // Highlight active topbar link
    document.querySelectorAll('.topbar__link[data-nav], .topbar__nav-link[data-nav]').forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-nav') === currentView);
    });

    switch (currentView) {
      case 'home':
        if (window.Landing) {
          // Keep the prerendered landing (already personalised inline in index.html) so nothing re-renders
          const shell = reader.querySelector('.landing-shell');
          if (shell) shell.classList.remove('landing-shell');
          else reader.innerHTML = window.Landing.render();
          landingCleanup = window.Landing.mount(reader);
        } else {
          reader.innerHTML = window.Renderer.renderOverview();
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Command Line In Depth - Home', '/', window.location.href);
        }
        break;

      case 'roadmap':
        if (window.RoadmapController) {
          window.RoadmapController.mount(reader, { tab: currentSlug || 'graph' });
          activeRoadmap = true;
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Interactive Command Line Roadmap | Command Line In Depth', '/roadmap', window.location.href);
        }
        break;

      case 'challenges':
        if (window.ChallengesController) {
          window.ChallengesController.mount(reader, { challengeId: currentSlug });
          activeChallenge = true;
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Production Incident Challenges | Command Line In Depth', '/challenges', window.location.href);
        }
        break;

      case 'dashboard': {
        const mountDash = () => {
          if (currentView !== 'dashboard' || !window.DashboardController) return;
          window.DashboardController.mount(reader, { tab: currentSlug || 'overview' });
          activeDashboard = true;
        };
        if (window.SRS_CARDS_DATA || !window.loadScript) {
          mountDash();
        } else {
          window.loadScript('data/srs-cards.js').catch(() => {}).then(mountDash);
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Learner Study Hub & SRS Flashcards | Command Line In Depth', '/dashboard', window.location.href);
        }
        break;
      }

      case 'sandbox':
        if (window.SandboxController) {
          window.SandboxController.mount(reader);
          activeSandbox = true;
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Linux Terminal Sandbox | Command Line In Depth', '/sandbox', window.location.href);
        }
        break;

      case 'glossary': {
        const renderGloss = () => {
          if (currentView !== 'glossary') return;
          reader.innerHTML = window.Renderer.renderGlossary();
        };
        if (window.GLOSSARY_DATA || window.GLOSSARY || !window.loadScript) {
          renderGloss();
        } else {
          window.loadScript('data/glossary.js').catch(() => {}).then(renderGloss);
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Command Line Glossary | Command Line In Depth', '/glossary/', window.location.href);
        }
        break;
      }
      case 'cheatsheet':
        loadModuleContent(currentSlug);
        reader.innerHTML = window.Renderer.renderCheatSheet(currentSlug);
        if (window.Analytics) {
          window.Analytics.trackPageView('Cheat Sheet', '/#cheatsheet/' + currentSlug, window.location.href);
        }
        break;
      case 'topic':
        if (currentSlug) {
          loadModuleContent(currentSlug);
        }

        const isPrerendered = reader.getAttribute('data-prerendered') === currentSlug;
        if (isPrerendered) {
          const toggleBtn = reader.querySelector('.completion-toggle');
          if (toggleBtn && window.Progress) {
            const isCompleted = window.Progress.isCompleted(currentSlug);
            toggleBtn.classList.toggle('completed', isCompleted);
            toggleBtn.innerHTML = isCompleted
              ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg> Completed'
              : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/></svg> Mark Complete';
          }
        } else {
          reader.removeAttribute('data-prerendered');
          reader.innerHTML = window.Renderer.renderLesson(currentSlug);
        }
        
        const handleSimulator = () => {
          const mountedSims = [];
          const mounts = reader.querySelectorAll('.simulator-mount[data-sim]');
          if (mounts.length > 0) {
            mounts.forEach(mountEl => {
              const simId = mountEl.getAttribute('data-sim');
              const sim = window.SIMULATORS?.[simId];
              if (sim) {
                try {
                  if (!mountEl.querySelector('.sh-sim') && typeof sim.render === 'function') {
                    mountEl.innerHTML = sim.render();
                  }
                  if (typeof sim.mount === 'function') {
                    sim.mount(mountEl);
                  }
                  mountedSims.push({ sim, el: mountEl });
                } catch (err) {
                  console.error('[Inline simulator mount error]', simId, err);
                }
              }
            });
          } else if (window.Simulators && window.Simulators.getSimulatorForUnit) {
            const simData = window.Simulators.getSimulatorForUnit(currentSlug);
            if (simData && simData.sim) {
              try {
                const placeholder = reader.querySelector(`.sim-card-placeholder[data-sim-slug="${currentSlug}"]`);
                if (placeholder) {
                  const wrapper = document.createElement('div');
                  wrapper.className = 'simulator-mount';
                  wrapper.id = placeholder.id || ('topic-simulator-' + currentSlug);
                  wrapper.setAttribute('data-sim', simData.sim.id);
                  wrapper.innerHTML = simData.html;
                  placeholder.replaceWith(wrapper);
                  simData.sim.mount(wrapper);
                  mountedSims.push({ sim: simData.sim, el: wrapper });
                } else {
                  simData.sim.mount(reader);
                  mountedSims.push({ sim: simData.sim, el: reader });
                }
              } catch (err) {
                console.error('[Simulator mount error]', err);
              }
            }
          }
          if (mountedSims.length > 0) {
            activeSimulator = {
              unmount() {
                mountedSims.forEach(({ sim, el }) => {
                  try { sim.unmount?.(el); } catch (_) {}
                });
              }
            };
          }
        };

        const simFile = window.SIMULATOR_SCRIPT_MAP?.[currentSlug];
        if (simFile && window.loadScript) {
          const core = window.Simulators ? Promise.resolve() : window.loadScript('js/simulators.js');
          core.then(() => window.loadScript(simFile)).then(handleSimulator).catch(err => {
            console.error('[Failed to load simulator script]', simFile, err);
          });
        } else {
          handleSimulator();
        }
        
        initMermaid();
        setupLessonTocScrollSpy(reader);
        if (window.TopicCodeLab && typeof window.TopicCodeLab.init === 'function') {
          window.TopicCodeLab.init(reader);
        }
        if (window.setupAudioListeners) {
          window.setupAudioListeners(currentSlug);
        }
        if (window.Analytics) {
          const data = window.CURRICULUM_DATA;
          let foundUnit = null, foundMod = null, foundPart = null;
          if (data) {
            for (const p of data.parts) {
              for (const m of p.modules) {
                for (const u of m.units) {
                  if (u.slug === currentSlug) {
                    foundUnit = u; foundMod = m; foundPart = p;
                    break;
                  }
                }
                if (foundUnit) break;
              }
              if (foundUnit) break;
            }
          }
          const title = foundUnit?.title || currentSlug;
          window.Analytics.trackPageView(title + ' | Command Line In Depth', '/topic/' + currentSlug + '/', window.location.href);
          window.Analytics.trackTopicView({
            slug: currentSlug,
            title: title,
            moduleTitle: foundMod?.title || '',
            moduleNumber: foundMod?.number || '',
            partNumber: foundPart?.number || '',
            kind: foundUnit?.kind || 'lesson',
            wordCount: foundUnit?.archive?.wordCount || 0,
            readingTimeMin: foundUnit?.archive?.wordCount ? Math.ceil(foundUnit.archive.wordCount / 200) : 0
          });
        }
        break;
      case 'projects':
        reader.innerHTML = window.Renderer.renderProjects(currentSlug);
        if (currentSlug) {
          setTimeout(() => {
            const el = document.getElementById('project-' + currentSlug);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 80);
        }
        if (window.Analytics) {
          window.Analytics.trackPageView('Top Projects | @innovatorved', '/projects/', window.location.href);
        }
        break;
      case 'build':
        reader.removeAttribute('data-prerendered');
        const isPrerenderedBuild = reader.getAttribute('data-prerendered-build') === currentSlug;
        const renderBuildView = () => {
          document.body.classList.remove('codelab-fullscreen-lock');
          if (reader.getAttribute('data-prerendered-build') !== currentSlug) {
            reader.innerHTML = window.Renderer.renderBuild(currentSlug);
          }
          reader.removeAttribute('data-prerendered-build');
          const build = window.IMPLEMENTATIONS_DATA?.[currentSlug];
          const openLab = () => window.LinuxLab?.openTopic(currentSlug);
          const openRef = () => {
            if (!build || !window.LinuxLab) return;
            const files = Object.fromEntries(Object.entries(build.files || {}).filter(([f]) => !f.endsWith('.md')));
            window.LinuxLab.open({ labId: 'ref-' + currentSlug, title: build.title + ' (reference)', files });
          };
          reader.querySelectorAll('[data-action="open-build-lab"]').forEach(btn => btn.addEventListener('click', openLab));
          reader.querySelectorAll('[data-action="open-build-ref"]').forEach(btn => btn.addEventListener('click', openRef));
          if (currentBuildParams.get('lab') === 'open') openLab();
          if (window.Analytics) {
            const title = build?.title || currentSlug;
            window.Analytics.trackPageView(title + ' | Command Line In Depth', '/build/' + currentSlug + '/', window.location.href);
            window.Analytics.trackBuildView({ buildId: currentSlug, title });
          }
        };

        const neededBuildScripts = [];
        if (!window.IMPLEMENTATIONS_DATA || !window.IMPLEMENTATIONS_DATA[currentSlug]) neededBuildScripts.push('data/implementations_code.js');
        if (!window.GUIDED_LABS_DATA) neededBuildScripts.push('data/guided_labs.js');
        if (neededBuildScripts.length > 0 && window.loadScript) {
          if (!isPrerenderedBuild) {
            reader.innerHTML = '<div class="prose"><p style="padding:2rem 0;color:var(--fg-muted);">Loading the build…</p></div>';
          }
          Promise.all(neededBuildScripts.map(s => window.loadScript(s))).then(renderBuildView).catch(err => {
            console.error('[Failed to load build scripts]', err);
            renderBuildView();
          });
        } else {
          renderBuildView();
        }
        break;
    }

    // Add click handlers for internal navigation links
    reader.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const nav = el.dataset.nav;
        if (nav === 'home') navigateHome();
        else if (nav === 'projects') navigateToProject(el.dataset.project);
        else if (nav === 'topic') navigateTo(el.dataset.slug);
        else if (nav === 'module') navigateToModule(el.dataset.module);
        else if (nav === 'roadmap') navigateToRoadmap(el.dataset.tab);
        else if (nav === 'challenges') navigateToChallenges(el.dataset.challenge);
        else if (nav === 'dashboard') navigateToDashboard(el.dataset.tab);
        else if (nav === 'sandbox') navigateToSandbox(el.dataset.blueprint);
        else if (nav === 'glossary') navigateToGlossary();
      });
    });
  }

  // ── Module Content Loading ────────────────────────────────
  // Lesson content and question banks load per module on demand (see js/lazy.js).
  const loadedModules = new Set();

  function findModule(key) {
    for (const p of window.CURRICULUM_DATA?.parts || []) {
      for (const m of p.modules) {
        if (m.id === key || m.number === key || m.legacyNumber === key || m.units.some(u => u.slug === key)) return m;
      }
    }
    return null;
  }

  function loadModuleContent(key) {
    const mod = findModule(key);
    if (!mod || loadedModules.has(mod.id) || !window.Lazy) return;
    loadedModules.add(mod.id);
    const num = String(mod.legacyNumber || mod.number).padStart(2, '0');
    const tasks = [window.Lazy.module(num)];
    if (window.loadScript) {
      if (!window.IMPLEMENTATIONS_DATA) tasks.push(window.loadScript('data/implementations_code.js').catch(() => {}));
      if (!window.CHALLENGES_DATA) tasks.push(window.loadScript('data/challenges.js').catch(() => {}));
      if (!window.GUIDED_LABS) tasks.push(window.loadScript('data/guided_labs.js').catch(() => {}));
    }
    Promise.all(tasks).then(() => {
      // Re-render if the learner is still on a view that needs this module
      const needed = (currentView === 'topic' && getModuleIdForSlug(currentSlug) === mod.id) ||
        (currentView === 'cheatsheet' && findModule(currentSlug)?.id === mod.id);
      if (needed) {
        const reader = document.getElementById('reader');
        const isPrerenderedTopic = reader && reader.getAttribute('data-prerendered') === currentSlug;
        if (!isPrerenderedTopic && reader) {
          reader.removeAttribute('data-prerendered');
        }
        renderCurrentView();
      }
    }).catch(err => {
      loadedModules.delete(mod.id);
      console.warn('Failed to load content for module:', mod.id, err);
    });
  }

  // ── Sidebar ───────────────────────────────────────────────
  function renderSidebar() {
    const container = document.getElementById('sidebar-content');
    if (!container) return;

    activeTab = 'curriculum';
    renderCurriculumSidebar(container);
    updateSidebarActive();
  }

  function renderCurriculumSidebar(container) {
    const data = window.CURRICULUM_DATA;
    if (!data) { container.innerHTML = '<p style="padding:16px;color:var(--fg-muted)">Loading...</p>'; return; }

    ensureDefaultCollapsedModules();
    let html = '';
    for (const part of data.parts) {
      html += `<div style="padding:${part.number > 1 ? '8px' : '4px'} 16px 4px;font-size:11px;font-weight:600;color:var(--fg-faint);text-transform:uppercase;letter-spacing:0.05em;">${part.title}</div>`;

      for (const mod of part.modules) {
        const hasActiveUnit = mod.units.some(u => u.slug === currentSlug);
        if (hasActiveUnit) collapsedModules.delete(mod.id);
        const isCollapsed = collapsedModules.has(mod.id);
        const prog = window.Progress.getModuleProgress(mod.id);
        const progPct = prog.total > 0 ? Math.round((prog.completed / prog.total) * 100) : 0;

        html += `<div class="module-group${isCollapsed ? ' collapsed' : ''}" data-module="${mod.id}">
          <div class="module-group__header">
            <span class="module-group__chevron">${window.Renderer.icons.chevronDown}</span>
            <span class="module-group__number">${mod.number}</span>
            <span class="module-group__title">${mod.title}</span>
            <div class="module-group__progress"><div class="module-group__progress-fill" style="width:${progPct}%"></div></div>
          </div>
          <div class="module-group__units">`;

        for (const unit of mod.units) {
          const completed = window.Progress.isCompleted(unit.slug);
          const active = currentSlug === unit.slug;
          const statusClass = completed ? 'completed' : active ? 'active' : 'pending';
          const statusIcon = completed ? window.Renderer.icons.check : active ? window.Renderer.icons.circle : window.Renderer.icons.dot;

          html += `<a class="unit-item${active ? ' active' : ''}" data-slug="${unit.slug}" href="/topic/${unit.slug}/">
            <span class="unit-item__status unit-item__status--${statusClass}">${statusIcon}</span>
            <span class="unit-item__title">${unit.title}</span>
          </a>`;
        }

        html += '</div></div>';
      }
    }

    container.innerHTML = html;
  }

  function renderBuildsSidebar(container) {
    renderCurriculumSidebar(container);
  }

  function updateSidebarActive() {
    document.querySelectorAll('.unit-item').forEach(el => {
      const slug = el.dataset.slug || el.dataset.build || el.dataset.project;
      const isActive = Boolean(currentSlug && slug === currentSlug);
      el.classList.toggle('active', isActive);
      const statusEl = el.querySelector('.unit-item__status');
      if (statusEl && slug && window.Renderer?.icons) {
        const completed = Boolean(window.Progress?.isCompleted && window.Progress.isCompleted(slug));
        const statusClass = completed ? 'completed' : isActive ? 'active' : 'pending';
        statusEl.className = 'unit-item__status unit-item__status--' + statusClass;
        statusEl.innerHTML = completed
          ? window.Renderer.icons.check
          : isActive
            ? window.Renderer.icons.circle
            : window.Renderer.icons.dot;
      }
      if (isActive) {
        const group = el.closest('.module-group');
        if (group) {
          group.classList.remove('collapsed');
          if (group.dataset.module) collapsedModules.delete(group.dataset.module);
        }
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  }

  function toggleModule(moduleId) {
    if (collapsedModules.has(moduleId)) {
      collapsedModules.delete(moduleId);
    } else {
      collapsedModules.add(moduleId);
    }
    const group = document.querySelector(`.module-group[data-module="${moduleId}"]`);
    if (group) group.classList.toggle('collapsed');
    if (window.Analytics) {
      window.Analytics.trackModuleToggle(moduleId, !collapsedModules.has(moduleId));
    }
  }

  // ── Mobile Sidebar ────────────────────────────────────────
  function openSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.classList.add('open');
      sidebarOpen = true;
    }
    document.getElementById('sidebar-overlay')?.classList.add('open');
    document.getElementById('sidebar-expand-btn')?.setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.classList.remove('open');
      sidebarOpen = false;
    }
    document.getElementById('sidebar-overlay')?.classList.remove('open');
    document.getElementById('sidebar-expand-btn')?.setAttribute('aria-expanded', 'false');
  }

  // ── Theme ─────────────────────────────────────────────────
  function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);

    // Update icons
    const isDark = next === 'dark';
    const sunIcon = document.querySelector('.icon-sun');
    const moonIcon = document.querySelector('.icon-moon');
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isDark ? '' : 'none';
      moonIcon.style.display = isDark ? 'none' : '';
    }

    // Update theme-color meta
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#0f0f10' : '#f7f7f5');

    // Re-init mermaid with correct theme
    if (window.mermaid) {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: 'base', // base honours themeVariables; 'default'/'dark' override them
        themeVariables: {
          darkMode: next === 'dark',
          background: next === 'dark' ? '#171719' : '#ffffff',
          primaryColor: next === 'dark' ? '#1f1f22' : '#f7f7f5',
          primaryTextColor: next === 'dark' ? '#f3f3f4' : '#141413',
          primaryBorderColor: next === 'dark' ? '#3a3a40' : '#d6d5d0',
          lineColor: next === 'dark' ? '#a1a1aa' : '#575653',
          secondaryColor: next === 'dark' ? '#171719' : '#efefec',
          tertiaryColor: next === 'dark' ? '#26262a' : '#e6e5e0',
          mainBkg: (next === 'dark') ? '#1f1f22' : '#f7f7f5',
          nodeBorder: (next === 'dark') ? '#3a3a40' : '#d6d5d0',
          clusterBkg: (next === 'dark') ? '#171719' : '#ffffff',
          clusterBorder: (next === 'dark') ? '#26262a' : '#e6e5e0',
          textColor: (next === 'dark') ? '#f3f3f4' : '#141413',
          edgeLabelBackground: (next === 'dark') ? '#171719' : '#ffffff',
          actorBkg: (next === 'dark') ? '#1f1f22' : '#f7f7f5',
          actorBorder: (next === 'dark') ? '#3a3a40' : '#d6d5d0',
          actorTextColor: (next === 'dark') ? '#f3f3f4' : '#141413',
          signalColor: (next === 'dark') ? '#a1a1aa' : '#575653',
          signalTextColor: (next === 'dark') ? '#f3f3f4' : '#141413',
          noteBkgColor: (next === 'dark') ? '#26262a' : '#efefec',
          noteBorderColor: (next === 'dark') ? '#3a3a40' : '#d6d5d0',
          noteTextColor: (next === 'dark') ? '#f3f3f4' : '#141413',
          fontFamily: '"Geist", -apple-system, sans-serif',
          fontSize: '13px'
        }
      });
      // Restore original source and remove data-processed so Mermaid re-renders cleanly
      document.querySelectorAll('.mermaid[data-original-src]').forEach(el => {
        el.textContent = el.getAttribute('data-original-src');
        el.removeAttribute('data-processed');
      });
      initMermaid();
    }

    try { localStorage.setItem('sd-theme', next); } catch {}
    if (window.Analytics?.trackThemeChange) {
      window.Analytics.trackThemeChange(next);
    }
  }

  // ── Mermaid ───────────────────────────────────────────────
  function initMermaid() {
    const diagrams = document.querySelectorAll('.mermaid:not([data-processed])');
    if (diagrams.length === 0) {
      attachMermaidZoomControls();
      return;
    }

    window.loadMermaid().then(() => {
      // Store original source on each element before rendering
      diagrams.forEach(el => {
        if (!el.getAttribute('data-original-src')) {
          el.setAttribute('data-original-src', el.textContent.trim());
        }
      });
      // Call mermaid.run directly on the nodes (mermaid manages data-processed internally)
      window.mermaid.run({ nodes: Array.from(diagrams) }).then(() => {
        attachMermaidZoomControls();
      }).catch(err => {
        console.warn('Mermaid render warning:', err);
        attachMermaidZoomControls();
      });
    }).catch(err => {
      console.warn('Failed to load Mermaid:', err);
    });
  }

  // ── Diagram Lightbox & Zoom ───────────────────────────────
  let lightboxState = {
    isOpen: false,
    scale: 1,
    translateX: 0,
    translateY: 0,
    isDragging: false,
    startX: 0,
    startY: 0
  };

  function updateLightboxTransform() {
    const stage = document.getElementById('diagram-lightbox-stage');
    const zoomLevel = document.getElementById('diagram-zoom-level');
    if (!stage) return;
    stage.style.transform = `translate(${lightboxState.translateX}px, ${lightboxState.translateY}px) scale(${lightboxState.scale})`;
    if (zoomLevel) {
      zoomLevel.textContent = Math.round(lightboxState.scale * 100) + '%';
    }
  }

  function openDiagramLightbox(mermaidEl) {
    const modal = document.getElementById('diagram-lightbox');
    const stage = document.getElementById('diagram-lightbox-stage');
    const body = document.getElementById('diagram-lightbox-body');
    if (!modal || !stage) return;

    if (window.Analytics) {
      window.Analytics.trackDiagramOpen();
    }

    const svg = mermaidEl.querySelector('svg');
    if (!svg) return;

    // Show modal first so container dimensions can be accurately measured
    modal.classList.add('open');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Reset view transform state
    lightboxState.isOpen = true;
    lightboxState.scale = 1.0;
    lightboxState.translateX = 0;
    lightboxState.translateY = 0;
    updateLightboxTransform();

    // Preserve scoped styles by replacing original ID with a unique lightbox ID.
    // Calling removeAttribute('id') broke all internal <style> selectors (#mermaid-xxx ...)
    // which caused edges (.edgePath .path) to lose stroke and nodes to lose styles.
    const originalId = svg.getAttribute('id');
    const newId = originalId ? (originalId + '-lightbox') : ('mermaid-lb-' + Date.now());

    let svgHtml = svg.outerHTML;
    if (originalId) {
      svgHtml = svgHtml.replaceAll(originalId, newId);
    }

    stage.innerHTML = svgHtml;

    const lbSvg = stage.querySelector('svg');
    if (lbSvg) {
      // Remove restrictive inline max-width from original element
      lbSvg.removeAttribute('style');

      // Extract viewBox dimensions
      let vbW = 0, vbH = 0;
      const vb = lbSvg.getAttribute('viewBox');
      if (vb) {
        const parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          vbW = parts[2];
          vbH = parts[3];
        }
      }

      // If no viewBox, fallback to client dimensions
      if (!vbW || !vbH) {
        const rect = svg.getBoundingClientRect();
        vbW = rect.width || 800;
        vbH = rect.height || 500;
      }

      // Compute available space in the modal body
      const bodyW = (body && body.clientWidth) || (body ? body.getBoundingClientRect().width : 0) || (window.innerWidth * 0.92);
      const bodyH = (body && body.clientHeight) || (body ? body.getBoundingClientRect().height : 0) || (window.innerHeight * 0.82);
      const availW = Math.max(320, bodyW - 48);
      const availH = Math.max(240, bodyH - 48);

      // Determine scale to make diagram comfortably big while fitting inside modal
      const scaleX = availW / vbW;
      const scaleY = availH / vbH;
      let fitScale = Math.min(scaleX, scaleY);
      if (fitScale > 1.8) fitScale = 1.8;
      if (fitScale < 0.2) fitScale = 0.2;

      const renderW = Math.round(vbW * fitScale);
      const renderH = Math.round(vbH * fitScale);

      lbSvg.setAttribute('width', renderW);
      lbSvg.setAttribute('height', renderH);
      lbSvg.style.width = renderW + 'px';
      lbSvg.style.height = renderH + 'px';
      lbSvg.style.maxWidth = 'none';
      lbSvg.style.maxHeight = 'none';
      lbSvg.style.display = 'block';
    }
  }

  function closeDiagramLightbox() {
    const modal = document.getElementById('diagram-lightbox');
    if (!modal) return;
    modal.classList.remove('open');
    modal.style.display = 'none';
    document.body.style.overflow = '';
    lightboxState.isOpen = false;
    if (window.Analytics) {
      window.Analytics.trackDiagramClose();
    }
  }

  function attachMermaidAccessibility() {
    const diagrams = document.querySelectorAll('.mermaid');
    const topicTitleEl = document.querySelector('.lesson-header__title');
    const topicTitle = topicTitleEl ? topicTitleEl.textContent.trim() : 'Algorithm & Data Structure';
    diagrams.forEach(el => {
      const svg = el.querySelector('svg');
      if (svg) {
        if (!svg.hasAttribute('role')) {
          svg.setAttribute('role', 'img');
        }
        if (!svg.hasAttribute('aria-label')) {
          svg.setAttribute('aria-label', `Algorithm & Data Structure Diagram for ${topicTitle}`);
        }
      }
    });
  }

  function attachMermaidZoomControls() {
    attachMermaidAccessibility();
    const diagrams = document.querySelectorAll('.mermaid');
    diagrams.forEach(el => {
      const svg = el.querySelector('svg');
      if (!svg) return;

      // Avoid double-attaching button
      if (!el.querySelector('.mermaid-expand-btn')) {
        const btn = document.createElement('button');
        btn.className = 'mermaid-expand-btn';
        btn.setAttribute('type', 'button');
        btn.setAttribute('title', 'View diagram full size');
        btn.setAttribute('aria-label', 'Expand diagram');
        btn.innerHTML = `
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 3 21 3 21 9"/>
            <polyline points="9 21 3 21 3 15"/>
            <line x1="21" y1="3" x2="14" y2="10"/>
            <line x1="3" y1="21" x2="10" y2="14"/>
          </svg>
          <span>Expand</span>
        `;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openDiagramLightbox(el);
        });
        el.appendChild(btn);
      }

      if (!el._zoomClickAttached) {
        el._zoomClickAttached = true;
        el.addEventListener('click', () => {
          openDiagramLightbox(el);
        });
      }
    });
  }

  function setupDiagramLightboxEvents() {
    const modal = document.getElementById('diagram-lightbox');
    const backdrop = document.getElementById('diagram-lightbox-backdrop');
    const closeBtn = document.getElementById('diagram-lightbox-close');
    const zoomInBtn = document.getElementById('diagram-zoom-in');
    const zoomOutBtn = document.getElementById('diagram-zoom-out');
    const zoomResetBtn = document.getElementById('diagram-zoom-reset');
    const body = document.getElementById('diagram-lightbox-body');

    if (!modal) return;

    if (backdrop) backdrop.addEventListener('click', closeDiagramLightbox);
    if (closeBtn) closeBtn.addEventListener('click', closeDiagramLightbox);

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        lightboxState.scale = Math.min(lightboxState.scale * 1.25, 4.0);
        updateLightboxTransform();
        if (window.Analytics) {
          window.Analytics.trackDiagramZoom('zoom_in', lightboxState.scale);
        }
      });
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        lightboxState.scale = Math.max(lightboxState.scale / 1.25, 0.35);
        updateLightboxTransform();
        if (window.Analytics) {
          window.Analytics.trackDiagramZoom('zoom_out', lightboxState.scale);
        }
      });
    }

    if (zoomResetBtn) {
      zoomResetBtn.addEventListener('click', () => {
        lightboxState.scale = 1.0;
        lightboxState.translateX = 0;
        lightboxState.translateY = 0;
        updateLightboxTransform();
        if (window.Analytics) {
          window.Analytics.trackDiagramZoom('zoom_reset', lightboxState.scale);
        }
      });
    }

    if (body) {
      // Mouse wheel zoom
      body.addEventListener('wheel', (e) => {
        if (!lightboxState.isOpen) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 0.85;
        lightboxState.scale = Math.max(0.35, Math.min(4.0, lightboxState.scale * factor));
        updateLightboxTransform();
      }, { passive: false });

      // Click and drag panning
      body.addEventListener('mousedown', (e) => {
        if (e.target.closest('.diagram-lightbox__actions')) return;
        lightboxState.isDragging = true;
        lightboxState.startX = e.clientX - lightboxState.translateX;
        lightboxState.startY = e.clientY - lightboxState.translateY;
        body.classList.add('panning');
      });

      window.addEventListener('mousemove', (e) => {
        if (!lightboxState.isDragging || !lightboxState.isOpen) return;
        lightboxState.translateX = e.clientX - lightboxState.startX;
        lightboxState.translateY = e.clientY - lightboxState.startY;
        updateLightboxTransform();
      });

      window.addEventListener('mouseup', () => {
        if (lightboxState.isDragging) {
          lightboxState.isDragging = false;
          body.classList.remove('panning');
        }
      });

      // Touch panning for mobile
      let touchStartX = 0, touchStartY = 0;
      body.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX - lightboxState.translateX;
          touchStartY = e.touches[0].clientY - lightboxState.translateY;
        }
      }, { passive: true });

      body.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && lightboxState.isOpen) {
          lightboxState.translateX = e.touches[0].clientX - touchStartX;
          lightboxState.translateY = e.touches[0].clientY - touchStartY;
          updateLightboxTransform();
        }
      }, { passive: true });
    }

    // Keyboard shortcut (Escape to close)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxState.isOpen) {
        closeDiagramLightbox();
      }
    });
  }

  // ── Progress ──────────────────────────────────────────────
  function toggleComplete(slug) {
    const completed = window.Progress.toggleComplete(slug);
    renderCurrentView();
    renderSidebar();

    if (window.Analytics) {
      const data = window.CURRICULUM_DATA;
      let title = slug;
      if (data) {
        for (const p of data.parts) {
          for (const m of p.modules) {
            for (const u of m.units) {
              if (u.slug === slug) {
                title = u.title;
                break;
              }
            }
          }
        }
      }
      if (completed) {
        window.Analytics.trackTopicComplete({
          slug: slug,
          title: title,
          totalCompleted: window.Progress.getCompletedCount(),
          percentage: window.Progress.getPercentage()
        });
      } else {
        window.Analytics.trackTopicUncomplete({
          slug: slug,
          title: title
        });
      }
    }
  }

  // ── Event Listeners ───────────────────────────────────────
  function setupEventListeners() {
    // Diagram Lightbox
    setupDiagramLightboxEvents();

    // Theme toggle
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    // Update theme icon on load
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const sunIcon = document.querySelector('.icon-sun');
    const moonIcon = document.querySelector('.icon-moon');
    if (sunIcon && moonIcon) {
      sunIcon.style.display = isDark ? '' : 'none';
      moonIcon.style.display = isDark ? 'none' : '';
    }

    // Brand logo click
    const brand = document.querySelector('.topbar__brand');
    if (brand) {
      brand.addEventListener('click', (e) => {
        e.preventDefault();
        navigateHome();
      });
    }

    // Sidebar tabs
    document.querySelectorAll('.sidebar__tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.sidebar__tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        activeTab = tab.dataset.tab;
        if (window.Analytics?.trackTabSwitch) {
          window.Analytics.trackTabSwitch(activeTab);
        }
        renderSidebar();
      });
    });

    // Hamburger menu
    const hamburger = document.getElementById('hamburger-btn');
    if (hamburger) {
      hamburger.addEventListener('click', () => {
        const body = document.body;
        const hasDockedSidebar = window.innerWidth > 1024 &&
          !body.classList.contains('view-landing') &&
          !body.classList.contains('view-ecosystem');
        if (hasDockedSidebar && body.classList.contains('sidebar-collapsed')) {
          toggleDesktopSidebar(false);
          return;
        }
        sidebarOpen ? closeSidebar() : openSidebar();
      });
    }

    // Minimal sidebar collapse & reopen buttons + '[' keyboard shortcut
    const sidebarCollapseBtn = document.getElementById('sidebar-collapse-btn');
    if (sidebarCollapseBtn) {
      sidebarCollapseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleDesktopSidebar(true);
      });
    }
    const sidebarExpandBtn = document.getElementById('sidebar-expand-btn');
    if (sidebarExpandBtn) {
      sidebarExpandBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.innerWidth <= 1024 || document.body.classList.contains('view-landing') || document.body.classList.contains('view-ecosystem')) {
          openSidebar();
          return;
        }
        toggleDesktopSidebar(false);
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key !== '[' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable || t.closest?.('.cm-editor, code-lab'))) return;
      const body = document.body;
      const hasDockedSidebar = window.innerWidth > 1024 &&
        !body.classList.contains('view-landing') &&
        !body.classList.contains('view-ecosystem');
      if (hasDockedSidebar) {
        e.preventDefault();
        toggleDesktopSidebar();
      }
    });

    // Sidebar overlay
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.addEventListener('click', closeSidebar);

    // Delegated click handler on sidebar (handles module toggle and unit item navigation without inline onclick)
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.addEventListener('click', (e) => {
        // Module group toggle
        const groupHeader = e.target.closest('.module-group__header');
        if (groupHeader) {
          const group = groupHeader.closest('.module-group');
          const modId = group?.dataset?.module;
          if (modId) {
            e.preventDefault();
            toggleModule(modId);
          }
          return;
        }

        // Unit item navigation (topic, build, project)
        const unitItem = e.target.closest('.unit-item');
        if (unitItem) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
            return; // Allow native behavior (new tab/window)
          }
          if (unitItem.dataset.slug) {
            e.preventDefault();
            navigateTo(unitItem.dataset.slug, e);
            return;
          }
          if (unitItem.dataset.build) {
            e.preventDefault();
            navigateToBuild(unitItem.dataset.build, e);
            return;
          }
          if (unitItem.dataset.project) {
            e.preventDefault();
            navigateToProject(unitItem.dataset.project, e);
            return;
          }
        }
      });
    }

    // Video thumbnail error fallback (CSP-compliant, no inline onerror)
    window.addEventListener('error', (e) => {
      const target = e.target;
      if (target && target.tagName === 'IMG' && target.classList.contains('video-embed__thumb')) {
        const src = target.getAttribute('src') || '';
        if (src.includes('/hqdefault.jpg')) {
          target.src = src.replace('/hqdefault.jpg', '/default.jpg');
        }
      }
    }, true);

    // Delegated input listener for glossary filter (CSP-compliant, no inline oninput)
    document.addEventListener('input', (e) => {
      const target = e.target;
      if (target && target.matches('[data-action="filter-glossary"]')) {
        const q = target.value.toLowerCase();
        document.querySelectorAll('.glossary-item').forEach(item => {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(q) ? 'block' : 'none';
        });
      }
    });

    // Delegated click listener for interactive actions and navigation (CSP-compliant, no inline onclick)
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!target) return;

      // 1. Navigation links with [data-nav]
      const navEl = target.closest('[data-nav]');
      if (navEl) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const nav = navEl.dataset.nav;
        if (nav === 'home') navigateHome();
        else if (nav === 'projects') navigateToProject(navEl.dataset.project);
        else if (nav === 'topic') navigateTo(navEl.dataset.slug);
        else if (nav === 'module') navigateToModule(navEl.dataset.module);
        else if (nav === 'roadmap') navigateToRoadmap(navEl.dataset.tab);
        else if (nav === 'challenges') navigateToChallenges(navEl.dataset.challenge);
        else if (nav === 'dashboard') navigateToDashboard(navEl.dataset.tab);
        else if (nav === 'sandbox') navigateToSandbox(navEl.dataset.blueprint);
        else if (nav === 'glossary') navigateToGlossary();
        return;
      }

      // 2. Module card navigation
      const modCard = target.closest('[data-action="navigate-module"]');
      if (modCard) {
        const modId = modCard.getAttribute('data-module-id') || modCard.getAttribute('data-module');
        if (modId) {
          e.preventDefault();
          navigateToModule(modId);
        }
        return;
      }

      // 3. Mark complete toggle
      const compBtn = target.closest('[data-action="toggle-complete"]');
      if (compBtn) {
        const slug = compBtn.getAttribute('data-slug');
        if (slug) {
          e.preventDefault();
          toggleComplete(slug);
        }
        return;
      }

      // 4. Audio player controls
      const audioBtn = target.closest('[data-action="toggle-audio"]');
      if (audioBtn) {
        const slug = audioBtn.getAttribute('data-slug');
        if (slug && typeof window.toggleAudio === 'function') {
          e.preventDefault();
          window.toggleAudio(slug);
        }
        return;
      }

      const seekTrack = target.closest('[data-action="seek-audio"]');
      if (seekTrack) {
        const slug = seekTrack.getAttribute('data-slug');
        if (slug && typeof window.seekAudio === 'function') {
          e.preventDefault();
          window.seekAudio(slug, e);
        }
        return;
      }

      const speedBtn = target.closest('[data-action="cycle-audio-speed"]');
      if (speedBtn) {
        const slug = speedBtn.getAttribute('data-slug');
        if (slug && typeof window.cycleAudioSpeed === 'function') {
          e.preventDefault();
          window.cycleAudioSpeed(slug);
        }
        return;
      }

      // 5. Build & code actions
      const buildBtn = target.closest('[data-action="navigate-build"]');
      if (buildBtn) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const buildId = buildBtn.getAttribute('data-build-id');
        if (buildId) {
          e.preventDefault();
          navigateToBuild(buildId, e);
        }
        return;
      }

      const copyScriptBtn = target.closest('[data-action="copy-build-script"]');
      if (copyScriptBtn) {
        const buildId = copyScriptBtn.getAttribute('data-build-id');
        if (buildId && typeof window.copyBuildScript === 'function') {
          e.preventDefault();
          window.copyBuildScript(buildId, copyScriptBtn);
        }
        return;
      }

      const scrollFileBtn = target.closest('[data-action="scroll-to-file"]');
      if (scrollFileBtn) {
        const targetId = scrollFileBtn.getAttribute('data-target');
        if (targetId) {
          e.preventDefault();
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      const toggleBtn = target.closest('[data-action="toggle-code"]');
      if (toggleBtn) {
        e.preventDefault();
        e.stopPropagation();
        const block = toggleBtn.closest('.code-block');
        if (block) {
          const isCollapsed = block.classList.toggle('code-block--collapsed');
          const toggleText = block.querySelector('.code-block__toggle-text');
          const chevron = block.querySelector('.code-block__chevron');
          if (toggleText) toggleText.textContent = isCollapsed ? 'Expand' : 'Collapse';
          if (chevron) chevron.textContent = isCollapsed ? '▼' : '▲';
          toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
        }
        return;
      }

      const codeHeader = target.closest('[data-action="toggle-code-header"]');
      if (codeHeader && !target.closest('button')) {
        e.preventDefault();
        const block = codeHeader.closest('.code-block');
        if (block) {
          const isCollapsed = block.classList.toggle('code-block--collapsed');
          const toggleText = block.querySelector('.code-block__toggle-text');
          const chevron = block.querySelector('.code-block__chevron');
          const btn = block.querySelector('[data-action="toggle-code"]');
          if (toggleText) toggleText.textContent = isCollapsed ? 'Expand' : 'Collapse';
          if (chevron) chevron.textContent = isCollapsed ? '▼' : '▲';
          if (btn) btn.setAttribute('aria-expanded', String(!isCollapsed));
        }
        return;
      }

      const copyBtn = target.closest('[data-action="copy-code"]');
      if (copyBtn) {
        e.preventDefault();
        if (typeof window.copyCode === 'function') {
          window.copyCode(copyBtn);
        }
        return;
      }

      const runSnippetBtn = target.closest('[data-action="run-snippet-codelab"]');
      if (runSnippetBtn) {
        e.preventDefault();
        const block = runSnippetBtn.closest('.code-block');
        const codeEl = block?.querySelector('code');
        const code = codeEl ? codeEl.textContent : '';
        const lang = runSnippetBtn.getAttribute('data-lang') || 'javascript';
        const titleEl = document.querySelector('.lesson__title, h1');
        const title = titleEl ? `${titleEl.textContent.trim()} — Live Snippet` : 'Lesson Code Snippet';
        openSnippetInCodeLab(code, lang, title);
        return;
      }

      const openTopicLabBtn = target.closest('[data-action="open-topic-codelab"]');
      if (openTopicLabBtn) {
        e.preventDefault();
        const slug = openTopicLabBtn.getAttribute('data-slug') || currentSlug;
        const mode = openTopicLabBtn.getAttribute('data-mode') || 'guided';
        const stepAttr = openTopicLabBtn.getAttribute('data-step-index');
        const stepIndex = stepAttr !== null ? parseInt(stepAttr, 10) : undefined;
        openTopicCodeLab(slug, mode, stepIndex);
        return;
      }

      const toggleLabStepsBtn = target.closest('[data-action="toggle-lab-steps"]');
      if (toggleLabStepsBtn) {
        e.preventDefault();
        const hero = toggleLabStepsBtn.closest('.topic-codelab-hero');
        if (hero) {
          const isCollapsed = hero.classList.toggle('steps-collapsed');
          const labelEl = toggleLabStepsBtn.querySelector('.build-lab-card__collapse-label');
          const chevronEl = toggleLabStepsBtn.querySelector('.build-lab-card__collapse-chevron');
          if (labelEl) labelEl.textContent = isCollapsed ? 'Expand Steps' : 'Collapse Steps';
          if (chevronEl) chevronEl.textContent = isCollapsed ? '▼' : '▲';
          toggleLabStepsBtn.setAttribute('aria-expanded', String(!isCollapsed));
        }
        return;
      }

      const toggleQuickJumpBtn = target.closest('[data-action="toggle-quick-jump"]');
      if (toggleQuickJumpBtn) {
        e.preventDefault();
        const nav = toggleQuickJumpBtn.closest('.topic-quick-jump');
        if (nav) {
          const isCollapsed = nav.classList.toggle('is-collapsed');
          const chevronEl = toggleQuickJumpBtn.querySelector('.topic-quick-jump__chevron');
          if (chevronEl) chevronEl.textContent = isCollapsed ? '▲' : '▼';
          toggleQuickJumpBtn.setAttribute('aria-expanded', String(!isCollapsed));
        }
        return;
      }

      const quickJumpBtn = target.closest('[data-action="quick-jump"]');
      if (quickJumpBtn) {
        e.preventDefault();
        const targetId = quickJumpBtn.getAttribute('data-target');
        const dest = targetId ? document.getElementById(targetId) : null;
        if (dest) {
          dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }

      const openRepoBtn = target.closest('[data-action="open-repo-codelab"]');
      if (openRepoBtn) {
        e.preventDefault();
        const repo = openRepoBtn.getAttribute('data-repo');
        const title = openRepoBtn.getAttribute('data-title') || repo;
        if (repo) openRepoInCodeLab(repo, title);
        return;
      }

      const openChallengeLabBtn = target.closest('[data-action="open-challenge-codelab"]');
      if (openChallengeLabBtn) {
        e.preventDefault();
        const chId = openChallengeLabBtn.getAttribute('data-challenge-id') || currentSlug;
        if (chId) {
          openChallengeCodeLab(chId, () => {
            if (window.ChallengesController && typeof window.ChallengesController.markCodeHotfixPassed === 'function') {
              window.ChallengesController.markCodeHotfixPassed(chId);
            }
          });
        }
        return;
      }

      // 6. Video player & embed
      const ytBtn = target.closest('[data-action="load-youtube"]');
      if (ytBtn) {
        const videoId = ytBtn.getAttribute('data-video-id');
        if (videoId && typeof window.loadYouTubeVideo === 'function') {
          e.preventDefault();
          window.loadYouTubeVideo(videoId, ytBtn.parentElement);
        }
        return;
      }

      const videoCard = target.closest('[data-action="play-in-main-video"]');
      if (videoCard) {
        if (typeof window.playInMainVideo === 'function') {
          window.playInMainVideo(e, videoCard);
        }
        return;
      }

      // 7. Lesson feedback vote
      const fbBtn = target.closest('[data-action="feedback-vote"]');
      if (fbBtn) {
        const slug = fbBtn.getAttribute('data-slug');
        const vote = fbBtn.getAttribute('data-vote');
        if (slug && vote && typeof window.handleFeedbackVote === 'function') {
          e.preventDefault();
          window.handleFeedbackVote(fbBtn, slug, vote);
        }
        return;
      }

      // 8. Cheat sheet print & page share
      const shareBtn = target.closest('[data-action="share-page"]');
      if (shareBtn) {
        e.preventDefault();
        sharePageUrl(shareBtn.getAttribute('data-share-url'), shareBtn.getAttribute('data-share-title'), shareBtn);
        return;
      }

      const printBtn = target.closest('[data-action="window-print"]');
      if (printBtn) {
        e.preventDefault();
        window.print();
        return;
      }

      // 9. Intercept internal /build/<slug>/, /topic/<slug>/, /challenges/<id>, /sandbox?blueprint=<id> links for SPA navigation
      const anchor = target.closest('a[href]');
      if (anchor && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || anchor.target === '_blank')) {
        const href = anchor.getAttribute('href') || '';
        const buildMatch = href.match(/^\/build\/([^/#?]+)\/?(\?.*)?$/);
        if (buildMatch) {
          e.preventDefault();
          navigateToBuild(buildMatch[1] + (buildMatch[2] || ''), e);
          return;
        }
        const topicMatch = href.match(/^\/topic\/([^/#?]+)\/?$/);
        if (topicMatch) {
          e.preventDefault();
          navigateTo(topicMatch[1], e);
          return;
        }
        const challengeMatch = href.match(/^\/challenges\/([^/#?]+)\/?$/);
        if (challengeMatch) {
          e.preventDefault();
          navigateToChallenges(challengeMatch[1], e);
          return;
        }
        const sandboxBpMatch = href.match(/^\/sandbox\/?\?blueprint=([^&#]+)/);
        if (sandboxBpMatch) {
          e.preventDefault();
          navigateToSandbox(decodeURIComponent(sandboxBpMatch[1]), e);
          return;
        }
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Left/Right arrow for prev/next (when not in input)
      if (currentView === 'topic' && !isInputFocused()) {
        if (e.key === 'ArrowLeft') { navigatePrev(); e.preventDefault(); }
        if (e.key === 'ArrowRight') { navigateNext(); e.preventDefault(); }
      }
      // Space to mark complete
      if (e.key === ' ' && currentView === 'topic' && !isInputFocused()) {
        e.preventDefault();
        if (currentSlug) toggleComplete(currentSlug);
      }
    });
  }

  function closeGlobalCodeLab() {
    window.LinuxLab?.close?.();
  }

  function openGlobalCodeLab(mountOpts = {}) {
    if (!window.LinuxLab) return Promise.resolve(null);
    return window.LinuxLab.open(mountOpts);
  }

  function openTopicCodeLab(slug, mode = 'guided', stepIndex) {
    if (!window.LinuxLab) return Promise.resolve(null);
    return window.LinuxLab.openTopic(slug, stepIndex);
  }

  function openSnippetInCodeLab(code, lang, title) {
    if (!window.LinuxLab) return Promise.resolve(null);
    return window.LinuxLab.runSnippet(code, title);
  }

  function openRepoInCodeLab(repo, title) {
    const cleanRepo = String(repo || '').replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
    const repoName = cleanRepo.split('/')[1] || 'repo';
    return openGlobalCodeLab({
      labId: 'repo-' + repoName,
      title: `${title || cleanRepo} — Repository Explorer`,
      files: {
        'explore.sh': `#!/bin/bash\necho "https://github.com/${cleanRepo}"\n`
      }
    });
  }

  function openChallengeCodeLab(challengeId, onPassCallback) {
    const raw = window.CHALLENGES_DATA || window.ChallengesData;
    const challenges = Array.isArray(raw) ? raw : (raw?.challenges || []);
    const ch = challenges.find(c => c.id === challengeId);
    if (!ch || !window.LinuxLab) return Promise.resolve(null);
    return window.LinuxLab.open({
      labId: 'challenge-' + ch.id,
      title: ch.title,
      steps: [{
        id: 'fix',
        title: ch.title,
        instructions: ch.task || ch.summary || '',
        hint: (ch.hints && ch.hints[0]) || '',
        setup: ch.setup,
        check: ch.check
      }],
      onLabComplete: () => {
        if (typeof onPassCallback === 'function') onPassCallback(ch.id);
      }
    });
  }

  function isInputFocused() {
    const el = document.activeElement;
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  }

  function navigatePrev() {
    const allUnits = getAllUnitSlugs();
    const idx = allUnits.indexOf(currentSlug);
    if (idx > 0) navigateTo(allUnits[idx - 1]);
  }

  function navigateNext() {
    const allUnits = getAllUnitSlugs();
    const idx = allUnits.indexOf(currentSlug);
    if (idx >= 0 && idx < allUnits.length - 1) navigateTo(allUnits[idx + 1]);
  }

  function getAllUnitSlugs() {
    const data = window.CURRICULUM_DATA;
    if (!data) return [];
    const slugs = [];
    for (const p of data.parts) {
      for (const m of p.modules) {
        for (const u of m.units) {
          slugs.push(u.slug);
        }
      }
    }
    return slugs;
  }

  function showToast(message) {
    let el = document.getElementById('ds-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ds-toast';
      el.className = 'ds-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.hidden = false;
    el.classList.add('is-visible');
    if (_toastTimer) clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => { el.hidden = true; }, 180);
    }, 2400);
  }

  function sharePageUrl(url, title, triggerBtn) {
    const cleanUrl = url || window.location.href;
    const isMobile = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 768px)').matches;
    if (isMobile && navigator.share) {
      navigator.share({ title: title || document.title, url: cleanUrl }).catch(() => {});
      return;
    }
    const copyDone = () => {
      showToast('Link copied to clipboard');
      if (triggerBtn) {
        const labelEl = triggerBtn.querySelector('.ds-share-btn__label');
        if (labelEl) {
          const orig = labelEl.textContent;
          labelEl.textContent = 'Copied!';
          setTimeout(() => { labelEl.textContent = orig; }, 1800);
        }
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cleanUrl).then(copyDone).catch(() => {
        showToast(cleanUrl);
      });
    } else {
      showToast(cleanUrl);
    }
  }

  function setupLessonTocScrollSpy(container) {
    if (_tocScrollCleanup) {
      _tocScrollCleanup();
      _tocScrollCleanup = null;
    }
    if (!container) return;
    const tocLinks = Array.from(container.querySelectorAll('.ds-toc__link[href^="#"]'));
    if (tocLinks.length === 0) return;

    const targets = tocLinks
      .map(link => {
        const id = link.getAttribute('href').slice(1);
        const el = id ? document.getElementById(id) : null;
        return el ? { link, el, id } : null;
      })
      .filter(Boolean);

    if (targets.length === 0) return;

    tocLinks.forEach(link => {
      link.addEventListener('click', (ev) => {
        const id = link.getAttribute('href').slice(1);
        const dest = id ? document.getElementById(id) : null;
        if (dest) {
          ev.preventDefault();
          dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.replaceState(null, '', window.location.pathname + window.location.search + '#' + id);
        }
      });
    });

    let ticking = false;
    const updateActive = () => {
      ticking = false;
      const threshold = 120;
      let activeItem = targets[0];
      for (const item of targets) {
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= threshold) {
          activeItem = item;
        } else {
          break;
        }
      }
      targets.forEach(item => {
        item.link.classList.toggle('is-active', item === activeItem);
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateActive);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateActive();
    _tocScrollCleanup = () => window.removeEventListener('scroll', onScroll);
  }

  const App = {
    navigate,
    navigateTo,
    navigateToBuild,
    navigateToProject,
    navigateToModule,
    navigateToRoadmap,
    navigateToChallenges,
    navigateToDashboard,
    navigateToSandbox,
    navigateToGlossary,
    navigateHome,
    toggleModule,
    toggleComplete,
    toggleTheme,
    renderCurrentView,
    renderSidebar,
    initMermaid,
    openDiagramLightbox,
    closeDiagramLightbox,
    openGlobalCodeLab,
    closeGlobalCodeLab,
    openTopicCodeLab,
    openSnippetInCodeLab,
    openRepoInCodeLab,
    openChallengeCodeLab,
    showToast,
    sharePageUrl,
    getCurrentSlug: () => currentSlug,
    getCurrentView: () => currentView,
    getActiveTab: () => activeTab
  };

  window.App = App;
  window.openDiagramLightbox = openDiagramLightbox;
  window.closeDiagramLightbox = closeDiagramLightbox;

  const boot = () => {
    try {
      init();
    } catch (err) {
      console.error('[App init error]', err);
    }
  };

  // ── Boot ──────────────────────────────────────────────────
  // Scripts are injected after first paint, so DOMContentLoaded may already have fired
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  return App;
})();
