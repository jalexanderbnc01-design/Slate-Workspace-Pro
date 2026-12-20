/* Slate Workspace Pro — Dynamic Business Target Context (Phase UI-06)
 *
 * Expands the left sidebar from career-only "Target Settings" into a unified
 * "Target Context" supporting 8 opportunity modes and 4 synced local business
 * profiles, while preserving Career Engine's native Employment mode intact.
 */
(() => {
  const STORAGE_KEY = 'workspace_pro_target_context_v1';
  const CONTROLS_ID = 'workspace-pro-target-context-controls';
  const FORM_ID = 'workspace-pro-target-context-form';

  const FALLBACK_PROFILES = [
    { id: 'personal-professional', label: 'Personal Professional Profile' },
    { id: 'xelime', label: 'XELIME' },
    { id: 'ominex', label: 'Ominex' },
    { id: 'slate', label: 'Slate' },
  ];

  const getActiveProfilesList = () => {
    if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.getProfiles === 'function') {
      const list = window.__SWP_PROFILES__.getProfiles({ includeArchived: false });
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return FALLBACK_PROFILES.slice();
  };

  const findProfileById = (profileId) => getActiveProfilesList().find((p) => p.id === profileId) || null;

  const OPPORTUNITY_MODES = [
    { id: 'employment', label: 'Employment' },
    {
      id: 'business-contract',
      label: 'Business Contract',
      fields: [
        { id: 'customerOrOrganization', label: 'Customer or Organization', type: 'text', placeholder: 'e.g. Horizon Logistics Corp' },
        { id: 'contractTitle', label: 'Contract Title', type: 'text', placeholder: 'e.g. Facility Network Audit & CAD As-Built' },
        { id: 'serviceCategory', label: 'Service Category', type: 'text', placeholder: 'e.g. Engineering / CAD Documentation' },
        { id: 'projectLocation', label: 'Project Location', type: 'text', placeholder: 'e.g. Columbus, OH / Hybrid' },
        { id: 'estimatedValue', label: 'Estimated Contract Value', type: 'text', placeholder: 'e.g. $45,000' },
        { id: 'deadline', label: 'Deadline', type: 'date' },
        { id: 'scopeOfWork', label: 'Scope of Work', type: 'textarea', placeholder: 'Summary of contracted scope and boundaries...' },
        { id: 'deliverables', label: 'Deliverables', type: 'textarea', placeholder: 'Drawings, permits, reports, digital handoff...' },
        { id: 'contractRequirements', label: 'Contract Requirements', type: 'textarea', placeholder: 'Insurance, SLAs, formatting standards, review cycles...' },
      ],
    },
    {
      id: 'freelance',
      label: 'Freelance',
      fields: [
        { id: 'client', label: 'Client', type: 'text', placeholder: 'e.g. Northgate Studio' },
        { id: 'projectTitle', label: 'Project Title', type: 'text', placeholder: 'e.g. Modular Component Pack' },
        { id: 'service', label: 'Service', type: 'text', placeholder: 'e.g. 3D CAD Drafting & Modeling' },
        { id: 'estimatedBudget', label: 'Estimated Budget', type: 'text', placeholder: 'e.g. $6,500' },
        { id: 'deadline', label: 'Deadline', type: 'date' },
        { id: 'deliverables', label: 'Deliverables', type: 'textarea', placeholder: 'Source files, rendered proofs, documentation...' },
        { id: 'projectRequirements', label: 'Project Requirements', type: 'textarea', placeholder: 'Revision rounds, file formats, communication cadence...' },
      ],
    },
    {
      id: 'architecture-design',
      label: 'Architecture & Design',
      fields: [
        { id: 'clientOrOwner', label: 'Client / Project Owner', type: 'text', placeholder: 'e.g. Civic Works Partners' },
        { id: 'projectName', label: 'Project Name', type: 'text', placeholder: 'e.g. Westside Mixed-Use Renovation' },
        { id: 'projectType', label: 'Project Type', type: 'text', placeholder: 'e.g. Commercial Interior / Tenant Improvement' },
        { id: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Austin, TX' },
        { id: 'designDiscipline', label: 'Design Discipline', type: 'text', placeholder: 'e.g. Architectural Drafting & BIM Coordination' },
        { id: 'projectPhase', label: 'Project Phase', type: 'text', placeholder: 'e.g. Design Development (DD) / Permit Set' },
        { id: 'requiredSoftware', label: 'Required Software or Capabilities', type: 'textarea', placeholder: 'e.g. AutoCAD, Revit, Bluebeam, code review...' },
        { id: 'deliverables', label: 'Deliverables', type: 'textarea', placeholder: 'Permit drawings, schedules, BIM model package...' },
        { id: 'projectRequirements', label: 'Project Requirements', type: 'textarea', placeholder: 'Local code constraints, stamp requirements, standards...' },
      ],
    },
    {
      id: 'business-development',
      label: 'Business Development',
      fields: [
        { id: 'businessOrBrand', label: 'Business or Brand', type: 'text', placeholder: 'e.g. Slate / XELIME Services' },
        { id: 'opportunityName', label: 'Opportunity Name', type: 'text', placeholder: 'e.g. Regional Telecom Drafting Retainer' },
        { id: 'industry', label: 'Industry', type: 'text', placeholder: 'e.g. Utilities & Infrastructure' },
        { id: 'targetMarket', label: 'Target Market', type: 'text', placeholder: 'e.g. Midwest Municipal & Fiber Contractors' },
        { id: 'objective', label: 'Objective', type: 'textarea', placeholder: 'Strategic outcome, positioning, qualification goal...' },
        { id: 'estimatedBudget', label: 'Estimated Budget', type: 'text', placeholder: 'e.g. $120,000 ARR' },
        { id: 'targetMilestone', label: 'Target Milestone', type: 'text', placeholder: 'e.g. Q1 Proposal Submission' },
        { id: 'requirementsAndConstraints', label: 'Requirements and Constraints', type: 'textarea', placeholder: 'Compliance, capacity, geographic coverage limits...' },
      ],
    },
    {
      id: 'partnership',
      label: 'Partnership',
      conciseExpandable: true,
      fields: [
        { id: 'partnerOrganization', label: 'Partner Organization', type: 'text', placeholder: 'e.g. Apex Structural Group' },
        { id: 'partnershipTitle', label: 'Partnership Title', type: 'text', placeholder: 'e.g. Joint MEP & Architectural Delivery' },
        { id: 'collaborationScope', label: 'Collaboration Scope', type: 'textarea', placeholder: 'Shared responsibilities and division of work...' },
        { id: 'targetLaunchDate', label: 'Target Launch Date', type: 'date' },
        { id: 'commercialTerms', label: 'Commercial & Governance Notes', type: 'textarea', placeholder: 'Revenue split, NDA status, IP ownership...', expandable: true },
        { id: 'requirements', label: 'Partner Requirements', type: 'textarea', placeholder: 'Licensing, tooling alignment, escalation contacts...', expandable: true },
      ],
    },
    {
      id: 'government-contract',
      label: 'Government Contract',
      conciseExpandable: true,
      fields: [
        { id: 'agencyName', label: 'Agency / Issuing Entity', type: 'text', placeholder: 'e.g. State Department of Transportation' },
        { id: 'solicitationTitle', label: 'Solicitation or Contract Title', type: 'text', placeholder: 'e.g. RFP-2026-041 CAD Permit Support' },
        { id: 'naicsCode', label: 'Service / NAICS Code', type: 'text', placeholder: 'e.g. 541340 · Drafting Services' },
        { id: 'bidDeadline', label: 'Bid Deadline', type: 'date' },
        { id: 'estimatedAwardValue', label: 'Estimated Award Value', type: 'text', placeholder: 'e.g. $250,000 IDIQ', expandable: true },
        { id: 'complianceRequirements', label: 'Compliance & Clearance Notes', type: 'textarea', placeholder: 'SAM registration, bonding, prevailing wage, DBE...', expandable: true },
      ],
    },
    {
      id: 'internal-project',
      label: 'Internal Project',
      conciseExpandable: true,
      fields: [
        { id: 'initiativeName', label: 'Initiative Name', type: 'text', placeholder: 'e.g. Standard CAD Detail Library v2' },
        { id: 'owningDepartment', label: 'Owning Department', type: 'text', placeholder: 'e.g. Project Management / Operations' },
        { id: 'objective', label: 'Objective', type: 'textarea', placeholder: 'Operational improvement and target benefit...' },
        { id: 'targetMilestone', label: 'Target Milestone', type: 'text', placeholder: 'e.g. End of Month Release' },
        { id: 'priority', label: 'Priority', type: 'select', options: ['High', 'Medium', 'Low'], expandable: true },
        { id: 'dependenciesAndNotes', label: 'Dependencies & Resource Notes', type: 'textarea', placeholder: 'Internal owners, blocked tasks, asset dependencies...', expandable: true },
      ],
    },
  ];

  const MODE_BY_ID = new Map(OPPORTUNITY_MODES.map((m) => [m.id, m]));

  const createEmptyModesStore = () => {
    const modes = {};
    OPPORTUNITY_MODES.forEach((m) => {
      if (m.id === 'employment') return;
      modes[m.id] = {};
      (m.fields || []).forEach((f) => {
        modes[m.id][f.id] = f.type === 'select' && Array.isArray(f.options) ? f.options[0] : '';
      });
    });
    return modes;
  };

  const createDefaultState = () => ({
    version: 1,
    activeMode: 'employment',
    selectedProfileId: 'personal-professional',
    updatedAt: null,
    savedAtByMode: {},
    modes: createEmptyModesStore(),
  });

  const loadState = () => {
    const fallback = createDefaultState();
    try {
      const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      const activeMode = MODE_BY_ID.has(parsed.activeMode) ? parsed.activeMode : 'employment';
      const selectedProfileId = findProfileById(parsed.selectedProfileId) ? parsed.selectedProfileId : 'personal-professional';
      const modes = createEmptyModesStore();
      if (parsed.modes && typeof parsed.modes === 'object') {
        Object.keys(modes).forEach((modeId) => {
          const savedMode = parsed.modes[modeId];
          if (savedMode && typeof savedMode === 'object') {
            Object.keys(modes[modeId]).forEach((fieldId) => {
              if (typeof savedMode[fieldId] === 'string') {
                modes[modeId][fieldId] = savedMode[fieldId];
              }
            });
          }
        });
      }
      const savedAtByMode = {};
      if (parsed.savedAtByMode && typeof parsed.savedAtByMode === 'object') {
        Object.entries(parsed.savedAtByMode).forEach(([k, v]) => {
          if (MODE_BY_ID.has(k) && typeof v === 'string') savedAtByMode[k] = v;
        });
      }
      return {
        version: 1,
        activeMode,
        selectedProfileId,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
        savedAtByMode,
        modes,
      };
    } catch {
      return fallback;
    }
  };

  let state = loadState();
  const profileListeners = new Set();
  const contextListeners = new Set();

  const notifyContextChange = (reason = 'update') => {
    const snapshot = JSON.parse(JSON.stringify(state));
    contextListeners.forEach((fn) => {
      try {
        fn(snapshot, reason);
      } catch {
        // Ignore listener errors.
      }
    });
  };

  const saveState = () => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or security restrictions.
    }
  };

  const formatTimestamp = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return iso;
    }
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  const populateProfileSelectOptions = (profSel) => {
    if (!profSel) return;
    const profiles = getActiveProfilesList();
    if (!profiles.some((p) => p.id === state.selectedProfileId)) {
      state.selectedProfileId = profiles[0] ? profiles[0].id : 'personal-professional';
      saveState();
    }
    profSel.innerHTML = '';
    profiles.forEach((p) => {
      const opt = el('option', '', p.label);
      opt.value = p.id;
      if (state.selectedProfileId === p.id) opt.selected = true;
      profSel.appendChild(opt);
    });
  };

  const renderProfileQuickAccess = (controls) => {
    if (!controls) return;
    if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.renderQuickAccessCard === 'function') {
      let qaWrap = controls.querySelector('[data-tc-profile-qa="true"]');
      if (!qaWrap) {
        qaWrap = el('div');
        qaWrap.dataset.tcProfileQa = 'true';
        const modeField = controls.querySelector('#swp-tc-opportunity-mode');
        const targetNode = modeField && modeField.parentNode ? modeField.parentNode : null;
        if (targetNode) {
          targetNode.insertAdjacentElement('beforebegin', qaWrap);
        } else {
          controls.appendChild(qaWrap);
        }
      }
      window.__SWP_PROFILES__.renderQuickAccessCard(qaWrap, {
        profileId: state.selectedProfileId,
        compactTitle: 'Local-only',
        slotId: 'target-context',
      });
    }
  };

  const setSelectedProfileId = (profileId, source = 'unknown') => {
    const prof = findProfileById(profileId);
    if (!prof) return;
    if (state.selectedProfileId === profileId) {
      const controls = document.getElementById(CONTROLS_ID);
      if (controls) renderProfileQuickAccess(controls);
      return;
    }
    state.selectedProfileId = profileId;
    state.updatedAt = new Date().toISOString();
    saveState();

    const controls = document.getElementById(CONTROLS_ID);
    const profSel = controls ? controls.querySelector('#swp-tc-profile') : null;
    if (profSel) {
      populateProfileSelectOptions(profSel);
      profSel.value = profileId;
    }
    renderProfileQuickAccess(controls);

    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function' && prof) {
      shell.recordActivity('profile', `Selected profile: ${prof.label} (local)`, null);
    }

    profileListeners.forEach((fn) => {
      try {
        fn(profileId, source);
      } catch {
        // Ignore listener errors.
      }
    });
    notifyContextChange('profile');
  };

  const updateEmploymentVisibility = (aside) => {
    if (!aside) return;
    const isEmployment = state.activeMode === 'employment';

    const header = aside.querySelector('.ce-panel-header');
    if (header) {
      const heading = header.querySelector('h3');
      if (heading && heading.textContent.trim() !== 'Target Context') {
        heading.textContent = 'Target Context';
      }
      const loadSampleBtn = header.querySelector('button[title*="sample" i], button');
      header.querySelectorAll('button').forEach((btn) => {
        if ((btn.textContent || '').trim() === 'Load Sample') {
          btn.classList.toggle('wp-tc-load-sample-hidden', !isEmployment);
        }
      });
      void loadSampleBtn;
    }

    Array.from(aside.children).forEach((child) => {
      if (
        child.classList.contains('ce-panel-header') ||
        child.id === CONTROLS_ID ||
        child.id === FORM_ID ||
        child.id === 'wp-left-context-panel'
      ) {
        return;
      }
      // Keep native collapsed rail untouched if native side panel is ever in collapsed class
      if (aside.classList.contains('collapsed')) return;
      child.classList.toggle('wp-tc-employment-hidden', !isEmployment);
    });
  };

  const renderField = (modeId, fieldDef) => {
    const wrap = el('div', 'swp-tc-field');
    const fieldDomId = `swp-tc-field-${modeId}-${fieldDef.id}`;
    const label = el('label', 'swp-tc-label', fieldDef.label);
    label.setAttribute('for', fieldDomId);
    wrap.appendChild(label);

    const currentValue = (state.modes[modeId] && typeof state.modes[modeId][fieldDef.id] === 'string')
      ? state.modes[modeId][fieldDef.id]
      : '';

    let control;
    if (fieldDef.type === 'textarea') {
      control = el('textarea', 'swp-tc-textarea');
      control.placeholder = fieldDef.placeholder || '';
      control.value = currentValue;
    } else if (fieldDef.type === 'select') {
      control = el('select', 'swp-tc-select');
      (fieldDef.options || []).forEach((opt) => {
        const o = el('option', '', opt);
        o.value = opt;
        if (currentValue === opt) o.selected = true;
        control.appendChild(o);
      });
    } else {
      control = el('input', 'swp-tc-input');
      control.type = fieldDef.type === 'date' ? 'date' : 'text';
      if (fieldDef.placeholder) control.placeholder = fieldDef.placeholder;
      control.value = currentValue;
    }

    control.id = fieldDomId;
    control.dataset.tcMode = modeId;
    control.dataset.tcField = fieldDef.id;

    const handleChange = () => {
      if (!state.modes[modeId]) state.modes[modeId] = {};
      state.modes[modeId][fieldDef.id] = control.value;
      state.updatedAt = new Date().toISOString();
      saveState();
      notifyContextChange('field');
    };

    control.addEventListener('input', handleChange);
    control.addEventListener('change', handleChange);
    wrap.appendChild(control);
    return wrap;
  };

  const renderForm = (aside) => {
    const form = aside.querySelector(`#${FORM_ID}`);
    if (!form) return;
    const modeId = state.activeMode;

    if (modeId === 'employment') {
      form.hidden = true;
      form.dataset.tcMode = 'employment';
      updateEmploymentVisibility(aside);
      return;
    }

    form.hidden = false;
    updateEmploymentVisibility(aside);

    const modeDef = MODE_BY_ID.get(modeId);
    if (!modeDef) return;

    const renderKey = `${modeId}`;
    if (form.dataset.tcRenderedMode === renderKey && form.children.length > 0) {
      return;
    }
    form.dataset.tcRenderedMode = renderKey;
    form.dataset.tcMode = modeId;
    form.innerHTML = '';

    const standardFields = (modeDef.fields || []).filter((f) => !f.expandable);
    const expandableFields = (modeDef.fields || []).filter((f) => f.expandable);

    standardFields.forEach((f) => {
      form.appendChild(renderField(modeId, f));
    });

    if (expandableFields.length > 0) {
      const details = el('details', 'swp-tc-details');
      details.dataset.tcExpandable = modeId;
      const summary = el('summary', 'swp-tc-details-summary');
      summary.appendChild(el('span', '', 'Additional Details & Constraints'));
      summary.appendChild(el('span', 'swp-tc-tag', `${expandableFields.length} fields`));
      details.appendChild(summary);

      const detailsBody = el('div', 'swp-tc-details-body');
      expandableFields.forEach((f) => {
        detailsBody.appendChild(renderField(modeId, f));
      });
      details.appendChild(detailsBody);
      form.appendChild(details);
    }

    const actions = el('div', 'swp-tc-actions-section');

    const saveStatus = el('p', 'swp-tc-save-status');
    saveStatus.setAttribute('role', 'status');
    const existingSaved = state.savedAtByMode[modeId];
    if (existingSaved) {
      saveStatus.dataset.state = 'saved';
      saveStatus.textContent = `Saved locally at ${formatTimestamp(existingSaved)}`;
    } else {
      saveStatus.dataset.state = 'neutral';
      saveStatus.textContent = 'Changes persist locally in browser storage.';
    }

    const primaryRow = el('div', 'swp-tc-action-row');
    const saveBtn = el('button', 'swp-tc-btn swp-tc-btn-primary', 'Save Context');
    saveBtn.type = 'button';
    saveBtn.id = 'swp-tc-save-btn';
    saveBtn.addEventListener('click', () => {
      saveActiveMode();
    });

    const resetBtn = el('button', 'swp-tc-btn', 'Reset');
    resetBtn.type = 'button';
    resetBtn.id = 'swp-tc-reset-btn';
    resetBtn.title = `Clear entered fields for ${modeDef.label} only (preserves Employment and other modes)`;
    resetBtn.addEventListener('click', () => {
      const blank = {};
      (modeDef.fields || []).forEach((f) => {
        blank[f.id] = f.type === 'select' && Array.isArray(f.options) ? f.options[0] : '';
      });
      state.modes[modeId] = blank;
      delete state.savedAtByMode[modeId];
      state.updatedAt = new Date().toISOString();
      saveState();
      form.dataset.tcRenderedMode = '';
      renderForm(aside);
      const nextStatus = form.querySelector('.swp-tc-save-status');
      if (nextStatus) {
        nextStatus.dataset.state = 'neutral';
        nextStatus.textContent = `Cleared ${modeDef.label} fields locally.`;
      }
      notifyContextChange('reset');
    });

    primaryRow.appendChild(saveBtn);
    primaryRow.appendChild(resetBtn);
    actions.appendChild(primaryRow);
    actions.appendChild(saveStatus);

    // Future business actions — packet creation opens the local manual builder;
    // AI analysis/strategy remain disabled until services are configured.
    const disabledGroup = el('div', 'swp-tc-disabled-group');
    [
      { id: 'analyze-opportunity', label: 'Analyze Opportunity', enabled: false },
      { id: 'prepare-strategy', label: 'Prepare Strategy', enabled: false },
      { id: 'create-opportunity-packet', label: 'Create Opportunity Packet', enabled: true },
    ].forEach((act) => {
      const row = el('div', 'swp-tc-disabled-item');
      const btn = el('button', 'swp-tc-btn', act.label);
      btn.type = 'button';
      btn.dataset.tcFutureAction = act.id;
      if (act.enabled) {
        btn.title = `${act.label} — opens the local Opportunity Packet Builder (Document Studio)`;
        btn.addEventListener('click', () => {
          if (window.__SWP_PACKET_BUILDER__ && typeof window.__SWP_PACKET_BUILDER__.requestCreateFromContext === 'function') {
            window.__SWP_PACKET_BUILDER__.requestCreateFromContext();
          } else {
            const shell = window.__SWP_SHELL__;
            if (shell && typeof shell.setDocumentStudioSubview === 'function') shell.setDocumentStudioSubview('document-studio');
            else if (shell && typeof shell.activateApp === 'function') shell.activateApp('resume', { scrollIntoView: true });
          }
        });
      } else {
        btn.disabled = true;
        btn.title = `${act.label} is not configured in local-only mode.`;
      }
      row.appendChild(btn);
      if (!act.enabled) row.appendChild(el('span', 'swp-tc-not-configured', 'Not configured'));
      disabledGroup.appendChild(row);
    });
    actions.appendChild(disabledGroup);

    form.appendChild(actions);
  };

  const ensureStructure = (aside) => {
    if (!aside) return;
    if (aside.classList.contains('collapsed')) return;

    const header = aside.querySelector('.ce-panel-header');
    if (!header) return;

    let controls = aside.querySelector(`#${CONTROLS_ID}`);
    if (!controls) {
      controls = el('div');
      controls.id = CONTROLS_ID;

      // Business Profile selector (synced with Overview header)
      const profField = el('div', 'swp-tc-field');
      const profLblRow = el('div', 'swp-tc-label-row');
      const profLbl = el('label', 'swp-tc-label', 'Business Profile');
      profLbl.setAttribute('for', 'swp-tc-profile');
      profLblRow.appendChild(profLbl);
      profLblRow.appendChild(el('span', 'swp-tc-tag', 'Local only'));
      profField.appendChild(profLblRow);

      const profSel = el('select', 'swp-tc-select');
      profSel.id = 'swp-tc-profile';
      profSel.title = 'Local workspace profile selector (cloud profile sync not connected)';
      populateProfileSelectOptions(profSel);
      profSel.addEventListener('change', () => {
        setSelectedProfileId(profSel.value, 'target-context');
      });
      profField.appendChild(profSel);
      controls.appendChild(profField);
      renderProfileQuickAccess(controls);

      // Opportunity Type selector (8 modes)
      const modeField = el('div', 'swp-tc-field');
      const modeLblRow = el('div', 'swp-tc-label-row');
      const modeLbl = el('label', 'swp-tc-label', 'Opportunity Type');
      modeLbl.setAttribute('for', 'swp-tc-opportunity-mode');
      modeLblRow.appendChild(modeLbl);
      modeLblRow.appendChild(el('span', 'swp-tc-tag', '8 modes'));
      modeField.appendChild(modeLblRow);

      const modeSel = el('select', 'swp-tc-select');
      modeSel.id = 'swp-tc-opportunity-mode';
      OPPORTUNITY_MODES.forEach((m) => {
        const opt = el('option', '', m.label);
        opt.value = m.id;
        if (state.activeMode === m.id) opt.selected = true;
        modeSel.appendChild(opt);
      });
      modeSel.addEventListener('change', () => {
        state.activeMode = modeSel.value;
        state.updatedAt = new Date().toISOString();
        saveState();
        renderForm(aside);
        notifyContextChange('mode');
      });
      modeField.appendChild(modeSel);
      controls.appendChild(modeField);

      const contextMeta = el('div', 'swp-tc-mode-note');
      contextMeta.appendChild(el('span', '', 'Active View'));
      contextMeta.appendChild(el('span', '', 'Workspace'));
      contextMeta.dataset.tcAppMeta = 'true';
      controls.appendChild(contextMeta);

      header.insertAdjacentElement('afterend', controls);
    } else {
      const profSel = controls.querySelector('#swp-tc-profile');
      populateProfileSelectOptions(profSel);
      if (profSel && profSel.value !== state.selectedProfileId) profSel.value = state.selectedProfileId;
      renderProfileQuickAccess(controls);
      const modeSel = controls.querySelector('#swp-tc-opportunity-mode');
      if (modeSel && modeSel.value !== state.activeMode) modeSel.value = state.activeMode;
    }

    let form = aside.querySelector(`#${FORM_ID}`);
    if (!form) {
      form = el('div');
      form.id = FORM_ID;
      controls.insertAdjacentElement('afterend', form);
    }
  };

  const sync = (aside, activeApp) => {
    if (!aside) return;
    ensureStructure(aside);
    const metaEl = aside.querySelector('[data-tc-app-meta="true"] span:last-child');
    if (metaEl && activeApp && metaEl.textContent !== activeApp.label) {
      metaEl.textContent = activeApp.label;
    }
    renderForm(aside);
  };

  const saveActiveMode = () => {
    const modeId = state.activeMode;
    if (modeId === 'employment') return null;
    const modeDef = MODE_BY_ID.get(modeId);
    const now = new Date().toISOString();
    state.updatedAt = now;
    state.savedAtByMode[modeId] = now;
    saveState();

    const form = document.getElementById(FORM_ID);
    const saveStatus = form ? form.querySelector('.swp-tc-save-status') : null;
    if (saveStatus) {
      saveStatus.dataset.state = 'saved';
      saveStatus.textContent = `Saved locally at ${formatTimestamp(now)}`;
    }
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function' && modeDef) {
      shell.recordActivity('context', `Saved ${modeDef.label} Target Context`, null);
    }
    notifyContextChange('save');
    return now;
  };

  const setActiveMode = (modeId) => {
    if (!MODE_BY_ID.has(modeId)) return;
    if (state.activeMode === modeId) return;
    state.activeMode = modeId;
    state.updatedAt = new Date().toISOString();
    saveState();
    const aside = document.querySelector('aside.ce-panel-left');
    if (aside) sync(aside);
    notifyContextChange('mode');
  };

  // Phase UI-11: write a partial set of field values into a mode's store.
  // Only field ids defined for that mode are accepted; callers are responsible
  // for user confirmation before replacing existing context fields.
  const setModeFieldValues = (modeId, values) => {
    if (!MODE_BY_ID.has(modeId) || modeId === 'employment') return 0;
    if (!values || typeof values !== 'object') return 0;
    const modeDef = MODE_BY_ID.get(modeId);
    const known = new Set((modeDef.fields || []).map((f) => f.id));
    if (!state.modes[modeId]) state.modes[modeId] = {};
    let written = 0;
    Object.keys(values).forEach((k) => {
      if (known.has(k) && typeof values[k] === 'string') {
        state.modes[modeId][k] = values[k];
        written++;
      }
    });
    state.activeMode = modeId;
    state.updatedAt = new Date().toISOString();
    saveState();
    const aside = document.querySelector('aside.ce-panel-left');
    if (aside) sync(aside);
    notifyContextChange('mode-values');
    return written;
  };

  if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.onChange === 'function') {
    window.__SWP_PROFILES__.onChange(() => {
      const controls = document.getElementById(CONTROLS_ID);
      if (controls) {
        const profSel = controls.querySelector('#swp-tc-profile');
        populateProfileSelectOptions(profSel);
        renderProfileQuickAccess(controls);
      }
      notifyContextChange('profiles-catalog');
    });
  }

  window.__SWP_TARGET_CONTEXT__ = {
    sync,
    getProfiles: () => getActiveProfilesList().map((p) => ({ ...p })),
    getOpportunityModes: () => OPPORTUNITY_MODES.map((m) => ({ id: m.id, label: m.label, fields: m.fields || [] })),
    getSelectedProfileId: () => state.selectedProfileId,
    setSelectedProfileId,
    onProfileChange: (fn) => {
      if (typeof fn === 'function') profileListeners.add(fn);
      return () => profileListeners.delete(fn);
    },
    onChange: (fn) => {
      if (typeof fn === 'function') contextListeners.add(fn);
      return () => contextListeners.delete(fn);
    },
    getActiveMode: () => state.activeMode,
    setActiveMode,
    setModeFieldValues,
    saveActiveMode,
    getStateSnapshot: () => JSON.parse(JSON.stringify(state)),
    getStorageKey: () => STORAGE_KEY,
  };
})();
