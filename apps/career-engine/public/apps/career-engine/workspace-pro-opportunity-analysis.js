/* Slate Workspace Pro — Business Opportunity Analysis (Phase UI-09)
 *
 * Expands Match Score Matrix into an 8-mode opportunity evaluation workspace
 * connected to workspace_pro_target_context_v1 and workspace_pro_business_profiles_v1,
 * while preserving Career Engine's original Employment Match Matrix intact.
 */
(() => {
  const STORAGE_KEY = 'workspace_pro_opportunity_assessments_v1';

  const DEFAULT_CRITERIA = [
    { id: 'capabilityMatch', label: 'Capability Match', defaultWeight: 20 },
    { id: 'strategicAlignment', label: 'Strategic Alignment', defaultWeight: 15 },
    { id: 'financialPotential', label: 'Financial Potential', defaultWeight: 15 },
    { id: 'resourceReadiness', label: 'Resource Readiness', defaultWeight: 10 },
    { id: 'timelineFit', label: 'Timeline Fit', defaultWeight: 10 },
    { id: 'riskManageability', label: 'Risk Manageability', defaultWeight: 15 },
    { id: 'portfolioValue', label: 'Portfolio Value', defaultWeight: 10 },
    { id: 'marketPotential', label: 'Market Potential', defaultWeight: 5 },
  ];

  const RISK_CATEGORIES = [
    'Financial',
    'Technical',
    'Schedule',
    'Legal',
    'Resource',
    'Operational',
    'Market',
    'Strategic',
  ];

  const DECISION_OPTIONS = ['Pursue', 'Needs Research', 'Defer', 'Declined'];

  const createDefaultAssessment = (mode = 'business-contract', title = 'New Opportunity Assessment', client = '') => {
    const weights = {};
    DEFAULT_CRITERIA.forEach((c) => { weights[c.id] = c.defaultWeight; });
    const ratings = {};
    const notes = {};
    DEFAULT_CRITERIA.forEach((c) => {
      ratings[c.id] = null; // null represents unrated (distinct from 0)
      notes[c.id] = '';
    });
    const now = new Date().toISOString();
    return {
      id: `oa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      opportunityMode: mode,
      opportunityTitle: title || 'Untitled Opportunity',
      clientOrOrganization: client || '',
      profileId: 'personal-professional',
      weights,
      ratings,
      notes,
      risks: [],
      evidence: [],
      decision: 'Needs Research',
      createdAt: now,
      updatedAt: now,
      version: 1,
    };
  };

  const loadAssessmentsStore = () => {
    const fallback = {
      version: 1,
      assessments: [
        createDefaultAssessment('business-contract', 'Facility Network Audit', 'Horizon Logistics Corp'),
      ],
      activeId: null,
    };
    fallback.activeId = fallback.assessments[0].id;
    try {
      const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.assessments) || parsed.assessments.length === 0) {
        return fallback;
      }
      const assessments = parsed.assessments.map((a) => {
        const weights = {};
        DEFAULT_CRITERIA.forEach((c) => {
          weights[c.id] = typeof a.weights?.[c.id] === 'number' ? a.weights[c.id] : c.defaultWeight;
        });
        const ratings = {};
        const notes = {};
        DEFAULT_CRITERIA.forEach((c) => {
          ratings[c.id] = typeof a.ratings?.[c.id] === 'number' ? a.ratings[c.id] : null;
          notes[c.id] = typeof a.notes?.[c.id] === 'string' ? a.notes[c.id] : '';
        });
        return {
          id: typeof a.id === 'string' && a.id.trim() ? a.id.trim() : `oa-${Math.random().toString(36).slice(2, 8)}`,
          opportunityMode: typeof a.opportunityMode === 'string' ? a.opportunityMode : 'business-contract',
          opportunityTitle: typeof a.opportunityTitle === 'string' ? a.opportunityTitle : 'Untitled Opportunity',
          clientOrOrganization: typeof a.clientOrOrganization === 'string' ? a.clientOrOrganization : '',
          profileId: typeof a.profileId === 'string' ? a.profileId : 'personal-professional',
          weights,
          ratings,
          notes,
          risks: Array.isArray(a.risks) ? a.risks : [],
          evidence: Array.isArray(a.evidence) ? a.evidence : [],
          decision: DECISION_OPTIONS.includes(a.decision) ? a.decision : 'Needs Research',
          createdAt: typeof a.createdAt === 'string' ? a.createdAt : new Date().toISOString(),
          updatedAt: typeof a.updatedAt === 'string' ? a.updatedAt : new Date().toISOString(),
          version: 1,
        };
      });
      const activeId = assessments.some((a) => a.id === parsed.activeId) ? parsed.activeId : assessments[0].id;
      return { version: 1, assessments, activeId };
    } catch {
      return fallback;
    }
  };

  let store = loadAssessmentsStore();
  const listeners = new Set();

  const saveStore = () => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota or restricted storage errors.
    }
  };

  const notifyListeners = (reason = 'update') => {
    listeners.forEach((fn) => {
      try { fn(reason); } catch {}
    });
  };

  const getActiveAssessment = () => {
    const found = store.assessments.find((a) => a.id === store.activeId);
    if (found) return found;
    return store.assessments[0] || null;
  };

  // Scoring Calculations
  const calculateAssessmentMetrics = (assessment) => {
    if (!assessment) return { completeness: 0, weightedScore: 0, totalWeight: 0, ratedCount: 0, strongest: [], weakest: [] };
    let totalWeight = 0;
    let weightedSum = 0;
    let ratedCount = 0;
    const scoredCriteria = [];

    DEFAULT_CRITERIA.forEach((c) => {
      const w = Number(assessment.weights[c.id]) || 0;
      totalWeight += w;
      const r = assessment.ratings[c.id];
      if (r !== null && r !== undefined && !isNaN(Number(r))) {
        ratedCount += 1;
        const val = Number(r);
        weightedSum += val * w;
        scoredCriteria.push({ id: c.id, label: c.label, rating: val, weight: w });
      }
    });

    const completeness = Math.round((ratedCount / DEFAULT_CRITERIA.length) * 100);
    const weightedScore = totalWeight > 0 && ratedCount > 0 ? Math.round((weightedSum / totalWeight) * 10) / 10 : 0;

    scoredCriteria.sort((a, b) => b.rating - a.rating);
    const strongest = scoredCriteria.slice(0, 2);
    const weakest = scoredCriteria.slice(-2).reverse();

    return {
      completeness,
      weightedScore,
      totalWeight,
      ratedCount,
      strongest,
      weakest,
      weightsValid: totalWeight === 100,
    };
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  // UI state for Opportunity Analysis workspace tabs
  const uiState = {
    activeTab: 'assessment', // assessment | comparison | risks | evidence | history
    feedbackText: '',
    feedbackKind: 'neutral',
  };

  const navigateToApp = (appId, label) => {
    const shell = window.__SWP_SHELL__;
    if (!shell || typeof shell.activateApp !== 'function') return;
    shell.activateApp(appId, { scrollIntoView: true });
    if (typeof shell.recordActivity === 'function') {
      shell.recordActivity('navigate', `Opened ${label} from Opportunity Analysis`, appId);
    }
  };

  const syncFromTargetContext = () => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    if (!tc || typeof tc.getStateSnapshot !== 'function') return false;
    const snapshot = tc.getStateSnapshot();
    const mode = snapshot.activeMode || 'business-contract';
    const profileId = snapshot.selectedProfileId || 'personal-professional';
    const modeValues = (snapshot.modes && snapshot.modes[mode]) || {};

    let title = '';
    let client = '';
    if (mode === 'business-contract') {
      title = modeValues.contractTitle || '';
      client = modeValues.customerOrOrganization || '';
    } else if (mode === 'freelance') {
      title = modeValues.projectTitle || '';
      client = modeValues.client || '';
    } else if (mode === 'architecture-design') {
      title = modeValues.projectName || '';
      client = modeValues.clientOrOwner || '';
    } else if (mode === 'business-development') {
      title = modeValues.opportunityName || '';
      client = modeValues.businessOrBrand || '';
    } else if (mode === 'partnership') {
      title = modeValues.partnershipTitle || '';
      client = modeValues.partnerOrganization || '';
    } else if (mode === 'government-contract') {
      title = modeValues.solicitationTitle || '';
      client = modeValues.agencyName || '';
    } else if (mode === 'internal-project') {
      title = modeValues.initiativeName || '';
      client = modeValues.owningDepartment || '';
    }

    const current = getActiveAssessment();
    if (current) {
      current.opportunityMode = mode;
      current.profileId = profileId;
      if (title) current.opportunityTitle = title;
      if (client) current.clientOrOrganization = client;
      current.updatedAt = new Date().toISOString();
      saveStore();
      notifyListeners('sync-context');
      return true;
    }
    return false;
  };

  const renderWorkspace = () => {
    const host = document.getElementById('workspace-pro-opportunity-host');
    if (!host || host.hidden) return;

    const assessment = getActiveAssessment();
    if (!assessment) return;
    const metrics = calculateAssessmentMetrics(assessment);
    const tc = window.__SWP_TARGET_CONTEXT__;
    const modes = tc && typeof tc.getOpportunityModes === 'function' ? tc.getOpportunityModes() : [];
    const modeDef = modes.find((m) => m.id === assessment.opportunityMode) || { label: assessment.opportunityMode };
    const profiles = window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.getProfiles === 'function'
      ? window.__SWP_PROFILES__.getProfiles({ includeArchived: true })
      : [{ id: 'personal-professional', label: 'Personal Professional Profile' }];
    const prof = profiles.find((p) => p.id === assessment.profileId) || profiles[0] || { label: 'Personal Professional Profile' };

    const activeElementId = document.activeElement && host.contains(document.activeElement) ? document.activeElement.id : null;

    host.innerHTML = '';
    const layout = el('div', 'swp-oa-layout');

    // Context Summary Banner
    const banner = el('div', 'swp-oa-context-banner');
    const details = el('div', 'swp-oa-context-details');
    const addContextItem = (lbl, val) => {
      const item = el('div', 'swp-oa-context-item');
      item.appendChild(el('span', 'swp-oa-context-label', lbl));
      item.appendChild(el('span', 'swp-oa-context-val', val || 'Not specified'));
      details.appendChild(item);
    };
    addContextItem('Opportunity Mode', modeDef.label);
    addContextItem('Opportunity Title', assessment.opportunityTitle);
    addContextItem('Client / Organization', assessment.clientOrOrganization);
    addContextItem('Business Profile', prof.label);
    banner.appendChild(details);

    const syncBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Sync from Target Context');
    syncBtn.type = 'button';
    syncBtn.id = 'swp-oa-sync-ctx-btn';
    syncBtn.addEventListener('click', () => {
      syncFromTargetContext();
      uiState.feedbackText = 'Synced opportunity context from Target Context.';
      uiState.feedbackKind = 'saved';
      renderWorkspace();
    });
    banner.appendChild(syncBtn);
    layout.appendChild(banner);

    // Internal Tabs Navigation
    const tabsWrap = el('div', 'swp-oa-card');
    const tabsBar = el('div', 'swp-tabs');
    tabsBar.setAttribute('role', 'tablist');
    tabsBar.setAttribute('aria-label', 'Opportunity analysis sections');
    [
      { id: 'assessment', label: 'Assessment' },
      { id: 'comparison', label: 'Comparison' },
      { id: 'risks', label: 'Risk Register' },
      { id: 'evidence', label: 'Evidence & History' },
    ].forEach((tab) => {
      const tBtn = el('button', 'swp-tab', tab.label);
      tBtn.type = 'button';
      tBtn.role = 'tab';
      tBtn.dataset.swpOaTab = tab.id;
      tBtn.setAttribute('aria-selected', String(uiState.activeTab === tab.id));
      tBtn.addEventListener('click', () => {
        uiState.activeTab = tab.id;
        renderWorkspace();
      });
      tabsBar.appendChild(tBtn);
    });
    tabsWrap.appendChild(tabsBar);

    // Tab Body
    const body = el('div', 'swp-oa-card-body');
    const tabId = uiState.activeTab;

    if (tabId === 'assessment') {
      const sumGrid = el('div', 'swp-oa-summary-grid');
      const addStat = (lbl, val, note) => {
        const box = el('div', 'swp-oa-stat-box');
        box.appendChild(el('span', 'swp-oa-stat-label', lbl));
        box.appendChild(el('span', 'swp-oa-stat-val', val));
        if (note) box.appendChild(el('span', 'swp-oa-subbar-meta', note));
        sumGrid.appendChild(box);
      };
      addStat('Weighted Score', metrics.weightsValid ? `${metrics.weightedScore} / 100` : 'Invalid weights', metrics.weightsValid ? 'Deterministic calculation' : 'Must sum to 100%');
      addStat('Assessment Completeness', `${metrics.completeness}%`, `${metrics.ratedCount} of 8 criteria rated`);
      addStat('Total Weight', `${metrics.totalWeight}%`, metrics.weightsValid ? 'Valid (100%)' : 'Required: 100%');

      // Decision selector
      const decBox = el('div', 'swp-oa-stat-box');
      decBox.appendChild(el('span', 'swp-oa-stat-label', 'User Decision'));
      const decSel = el('select', 'swp-oa-text-input');
      decSel.id = 'swp-oa-decision-select';
      DECISION_OPTIONS.forEach((opt) => {
        const o = el('option', '', opt);
        o.value = opt;
        if (assessment.decision === opt) o.selected = true;
        decSel.appendChild(o);
      });
      decSel.addEventListener('change', () => {
        assessment.decision = decSel.value;
        assessment.updatedAt = new Date().toISOString();
        saveStore();
        notifyListeners('decision');
      });
      decBox.appendChild(decSel);
      sumGrid.appendChild(decBox);
      body.appendChild(sumGrid);

      if (!metrics.weightsValid) {
        body.appendChild(el('p', 'swp-oa-weight-warn', `Warning: Criterion weights currently total ${metrics.totalWeight}%. Please adjust weights to sum exactly to 100% to compute reliable scores.`));
      }

      // Criteria Table
      const tableWrap = el('div', 'swp-oa-table-wrap');
      const table = el('table', 'swp-oa-table');
      const thead = el('thead');
      const htr = el('tr');
      ['Criterion', 'Weight (%)', 'Rating (0-100)', 'Weighted Contribution', 'Supporting Notes / Evidence'].forEach((h) => {
        htr.appendChild(el('th', h.includes('Weight') || h.includes('Rating') || h.includes('Contribution') ? 'swp-num' : '', h));
      });
      thead.appendChild(htr);
      table.appendChild(thead);

      const tbody = el('tbody');
      DEFAULT_CRITERIA.forEach((c) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', c.label));

        // Weight Input
        const tdW = el('td', 'swp-num');
        const wInput = el('input', 'swp-oa-input');
        wInput.type = 'number';
        wInput.min = '0';
        wInput.max = '100';
        wInput.value = String(assessment.weights[c.id] ?? c.defaultWeight);
        wInput.id = `swp-oa-w-${c.id}`;
        wInput.addEventListener('input', () => {
          assessment.weights[c.id] = Number(wInput.value) || 0;
          assessment.updatedAt = new Date().toISOString();
          saveStore();
          renderWorkspace();
        });
        tdW.appendChild(wInput);
        tr.appendChild(tdW);

        // Rating Input (0-100 or blank)
        const tdR = el('td', 'swp-num');
        const rInput = el('input', 'swp-oa-input');
        rInput.type = 'number';
        rInput.min = '0';
        rInput.max = '100';
        rInput.placeholder = 'Unrated';
        rInput.value = assessment.ratings[c.id] !== null && assessment.ratings[c.id] !== undefined ? String(assessment.ratings[c.id]) : '';
        rInput.id = `swp-oa-r-${c.id}`;
        rInput.addEventListener('input', () => {
          const v = rInput.value.trim();
          assessment.ratings[c.id] = v === '' ? null : Math.max(0, Math.min(100, Number(v) || 0));
          assessment.updatedAt = new Date().toISOString();
          saveStore();
          renderWorkspace();
        });
        tdR.appendChild(rInput);
        tr.appendChild(tdR);

        // Weighted contribution
        const tdC = el('td', 'swp-num');
        const rVal = assessment.ratings[c.id];
        const wVal = Number(assessment.weights[c.id]) || 0;
        const contrib = rVal !== null && rVal !== undefined ? Math.round(((rVal * wVal) / 100) * 10) / 10 : '-';
        tdC.textContent = contrib !== '-' ? `${contrib} pts` : '-';
        tr.appendChild(tdC);

        // Notes Input
        const tdN = el('td', '');
        const nInput = el('input', 'swp-oa-text-input');
        nInput.type = 'text';
        nInput.placeholder = 'Notes, assumptions, evidence refs...';
        nInput.value = assessment.notes[c.id] || '';
        nInput.id = `swp-oa-n-${c.id}`;
        nInput.addEventListener('input', () => {
          assessment.notes[c.id] = nInput.value;
          assessment.updatedAt = new Date().toISOString();
          saveStore();
        });
        tdN.appendChild(nInput);
        tr.appendChild(tdN);

        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableWrap.appendChild(table);
      body.appendChild(tableWrap);

      const actionRow = el('div', 'swp-oa-subbar-left');
      const saveSnapBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Save Assessment Snapshot');
      saveSnapBtn.type = 'button';
      saveSnapBtn.addEventListener('click', () => {
        const clone = deepClone(assessment);
        clone.id = `oa-${Date.now()}`;
        clone.opportunityTitle = `${assessment.opportunityTitle} (Snapshot)`;
        store.assessments.push(clone);
        store.activeId = clone.id;
        saveStore();
        uiState.feedbackText = 'Saved new assessment snapshot.';
        uiState.feedbackKind = 'saved';
        renderWorkspace();
      });
      actionRow.appendChild(saveSnapBtn);
      body.appendChild(actionRow);

    } else if (tabId === 'comparison') {
      body.appendChild(el('p', 'swp-oa-subbar-meta', 'Comparing all saved local opportunity assessment snapshots. Note: Assessments using different criteria weights are shown side-by-side with explicit weighting model warnings.'));

      const tableWrap = el('div', 'swp-oa-table-wrap');
      const table = el('table', 'swp-oa-table');
      const thead = el('thead');
      const htr = el('tr');
      ['Opportunity Title', 'Mode', 'Decision', 'Completeness', 'Weighted Score', 'Actions'].forEach((h) => {
        htr.appendChild(el('th', h.includes('Completeness') || h.includes('Score') ? 'swp-num' : '', h));
      });
      thead.appendChild(htr);
      table.appendChild(thead);

      const tbody = el('tbody');
      store.assessments.forEach((item) => {
        const m = calculateAssessmentMetrics(item);
        const tr = el('tr');
        tr.appendChild(el('td', '', item.opportunityTitle));
        tr.appendChild(el('td', '', item.opportunityMode));
        tr.appendChild(el('td', '', item.decision));
        tr.appendChild(el('td', 'swp-num', `${m.completeness}%`));
        tr.appendChild(el('td', 'swp-num', m.weightsValid ? `${m.weightedScore} / 100` : 'Invalid weights'));

        const tdA = el('td', '');
        const loadBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Open');
        loadBtn.type = 'button';
        loadBtn.addEventListener('click', () => {
          store.activeId = item.id;
          saveStore();
          uiState.activeTab = 'assessment';
          renderWorkspace();
        });
        tdA.appendChild(loadBtn);
        tr.appendChild(tdA);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableWrap.appendChild(table);
      body.appendChild(tableWrap);

    } else if (tabId === 'risks') {
      const riskHead = el('div', 'swp-oa-subbar-left');
      riskHead.appendChild(el('span', 'swp-oa-subbar-meta', 'Categorized risk register. Review legal terms or flag compliance gates.'));
      const lexBtn = el('button', 'swp-oa-btn', 'Open LEXSTRATUM (Legal Review)');
      lexBtn.type = 'button';
      lexBtn.addEventListener('click', () => navigateToApp('lexstratum', 'LEXSTRATUM'));
      riskHead.appendChild(lexBtn);
      body.appendChild(riskHead);

      // Add risk form
      const addBox = el('div', 'swp-oa-card');
      addBox.style.padding = '12px';
      const rGrid = el('div', 'swp-oa-summary-grid');

      const descInput = el('input', 'swp-oa-text-input');
      descInput.placeholder = 'Risk description...';
      rGrid.appendChild(descInput);

      const catSel = el('select', 'swp-oa-text-input');
      RISK_CATEGORIES.forEach((rc) => {
        const o = el('option', '', rc);
        o.value = rc;
        catSel.appendChild(o);
      });
      rGrid.appendChild(catSel);

      const addRBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Add Risk Record');
      addRBtn.type = 'button';
      addRBtn.addEventListener('click', () => {
        const desc = descInput.value.trim();
        if (!desc) return;
        assessment.risks.push({
          id: `risk-${Date.now()}`,
          description: desc,
          category: catSel.value,
          likelihood: 'Medium',
          impact: 'Medium',
          mitigation: '',
          status: 'Open',
        });
        descInput.value = '';
        assessment.updatedAt = new Date().toISOString();
        saveStore();
        renderWorkspace();
      });
      rGrid.appendChild(addRBtn);
      addBox.appendChild(rGrid);
      body.appendChild(addBox);

      // Risk list table
      if (assessment.risks.length === 0) {
        body.appendChild(el('p', 'swp-oa-subbar-meta', 'No risk records added for this opportunity yet.'));
      } else {
        const rList = el('div', 'swp-oa-table-wrap');
        const rTable = el('table', 'swp-oa-table');
        const rThead = el('thead');
        const rHtr = el('tr');
        ['Description', 'Category', 'Status', 'Mitigation', 'Action'].forEach((h) => {
          rHtr.appendChild(el('th', '', h));
        });
        rThead.appendChild(rHtr);
        rTable.appendChild(rThead);

        const rTbody = el('tbody');
        assessment.risks.forEach((risk, idx) => {
          const rtr = el('tr');
          rtr.appendChild(el('td', '', risk.description));
          rtr.appendChild(el('td', '', risk.category));
          rtr.appendChild(el('td', '', risk.status));
          rtr.appendChild(el('td', '', risk.mitigation || 'None'));

          const rtdA = el('td', '');
          const delBtn = el('button', 'swp-oa-btn swp-oa-btn-danger', 'Remove');
          delBtn.type = 'button';
          delBtn.addEventListener('click', () => {
            assessment.risks.splice(idx, 1);
            assessment.updatedAt = new Date().toISOString();
            saveStore();
            renderWorkspace();
          });
          rtdA.appendChild(delBtn);
          rtr.appendChild(rtdA);
          rTbody.appendChild(rtr);
        });
        rTable.appendChild(rTbody);
        rList.appendChild(rTable);
        body.appendChild(rList);
      }

    } else if (tabId === 'evidence') {
      const evHead = el('div', 'swp-oa-subbar-left');
      evHead.appendChild(el('span', 'swp-oa-subbar-meta', 'Supporting reference IDs, source URLs, and quick navigation shortcuts to owning applications.'));
      body.appendChild(evHead);

      const linksRow = el('div', 'swp-oa-subbar-left');
      [
        { id: 'slate-notes', label: 'Slate Notes' },
        { id: 'slate-asset-project-library', label: 'Asset & Project Library' },
        { id: 'careerPlan', label: 'Business Plan' },
        { id: 'arduplan', label: 'Strategy Builder' },
        { id: 'human-core', label: 'Human Core' },
        { id: 'lexstratum', label: 'LEXSTRATUM' },
      ].forEach((app) => {
        const b = el('button', 'swp-oa-btn', `Open ${app.label}`);
        b.type = 'button';
        b.addEventListener('click', () => navigateToApp(app.id, app.label));
        linksRow.appendChild(b);
      });
      body.appendChild(linksRow);

      const addBox = el('div', 'swp-oa-card');
      addBox.style.padding = '12px';
      const eGrid = el('div', 'swp-oa-summary-grid');
      const refInput = el('input', 'swp-oa-text-input');
      refInput.placeholder = 'Reference ID or citation (e.g. file://...)...';
      eGrid.appendChild(refInput);

      const addEBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Attach Reference ID');
      addEBtn.type = 'button';
      addEBtn.addEventListener('click', () => {
        const val = refInput.value.trim();
        if (!val) return;
        assessment.evidence.push({ id: `ev-${Date.now()}`, reference: val, addedAt: new Date().toISOString() });
        refInput.value = '';
        assessment.updatedAt = new Date().toISOString();
        saveStore();
        renderWorkspace();
      });
      eGrid.appendChild(addEBtn);
      addBox.appendChild(eGrid);
      body.appendChild(addBox);

      if (assessment.evidence.length > 0) {
        const eList = el('ul', 'swp-oa-table-wrap');
        eList.style.padding = '12px';
        assessment.evidence.forEach((ev, idx) => {
          const li = el('li', 'swp-oa-context-item');
          li.style.flexDirection = 'row';
          li.style.justifyContent = 'space-between';
          li.style.alignItems = 'center';
          li.style.padding = '4px 0';
          li.appendChild(el('span', '', ev.reference));
          const rem = el('button', 'swp-oa-btn swp-oa-btn-danger', 'Remove');
          rem.type = 'button';
          rem.addEventListener('click', () => {
            assessment.evidence.splice(idx, 1);
            assessment.updatedAt = new Date().toISOString();
            saveStore();
            renderWorkspace();
          });
          li.appendChild(rem);
          eList.appendChild(li);
        });
        body.appendChild(eList);
      }
    }

    tabsWrap.appendChild(body);
    layout.appendChild(tabsWrap);
    host.appendChild(layout);

    if (activeElementId) {
      const nextFocus = document.getElementById(activeElementId);
      if (nextFocus && typeof nextFocus.focus === 'function') {
        nextFocus.focus({ preventScroll: true });
      }
    }
  };

  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  window.__SWP_OPPORTUNITY_ANALYSIS__ = {
    getStorageKey: () => STORAGE_KEY,
    getAssessments: () => store.assessments.map(deepClone),
    getActiveAssessment,
    calculateAssessmentMetrics,
    renderWorkspace,
    syncFromTargetContext,
  };
})();
