/* Slate Workspace Pro — Business Profile Management (Phase UI-08)
 *
 * Single local profile metadata catalog (`workspace_pro_business_profiles_v1`)
 * paired cleanly with `workspace_pro_target_context_v1` (which continues to own
 * `selectedProfileId`). Preserves Career Engine's original Personal Profile as
 * an accessible "Professional Profile" subview without duplication or overwrite.
 */
(() => {
  const STORAGE_KEY = 'workspace_pro_business_profiles_v1';
  const FALLBACK_PROFILE_ID = 'personal-professional';

  const PROFILE_TYPES = [
    {
      id: 'Individual Professional',
      label: 'Individual Professional',
      specificFields: [
        { id: 'primaryTitle', label: 'Primary Role / Title', type: 'text', placeholder: 'e.g. Senior CAD Designer / Consultant' },
        { id: 'credentials', label: 'Professional Credentials', type: 'text', placeholder: 'e.g. PE, LEED AP, License refs' },
        { id: 'availabilityStatus', label: 'Engagement Availability', type: 'text', placeholder: 'e.g. Part-time advisory / Full-time contract' },
      ],
    },
    {
      id: 'Business',
      label: 'Business',
      specificFields: [
        { id: 'registrationJurisdiction', label: 'Registration Jurisdiction', type: 'text', placeholder: 'e.g. Ohio LLC / Delaware Corp' },
        { id: 'entityIdentifier', label: 'Public Registration / Entity Code', type: 'text', placeholder: 'Non-sensitive public registry ID only' },
        { id: 'operatingModel', label: 'Operating Model', type: 'text', placeholder: 'e.g. B2B Project Services / Retainer' },
      ],
    },
    {
      id: 'Brand',
      label: 'Brand',
      specificFields: [
        { id: 'brandTagline', label: 'Brand Positioning / Tagline', type: 'text', placeholder: 'Short positioning summary' },
        { id: 'brandVoice', label: 'Brand Voice', type: 'text', placeholder: 'e.g. Technical, crisp, pragmatic' },
        { id: 'targetAudience', label: 'Core Audience', type: 'text', placeholder: 'Target customer or subscriber segment' },
      ],
    },
    {
      id: 'Creative Studio',
      label: 'Creative Studio',
      specificFields: [
        { id: 'creativeDisciplines', label: 'Studio Disciplines', type: 'text', placeholder: 'e.g. Architecture, Visualization, Industrial Design' },
        { id: 'studioFacility', label: 'Studio / Production Setup', type: 'text', placeholder: 'Workstation, print, or CAD lab summary' },
        { id: 'productionPipeline', label: 'Delivery Formats & Pipeline', type: 'textarea', placeholder: 'Standard deliverables, BIM/CAD packages, render specs...' },
      ],
    },
    {
      id: 'Software / Technology',
      label: 'Software / Technology',
      specificFields: [
        { id: 'techStack', label: 'Core Technical Stack', type: 'text', placeholder: 'e.g. TypeScript, WebGL, Local-First Systems' },
        { id: 'deploymentModel', label: 'Deployment & Architecture Model', type: 'text', placeholder: 'e.g. Desktop / Local-first SaaS / On-prem' },
        { id: 'repositoryRef', label: 'Repository / Workspace Reference ID', type: 'text', placeholder: 'Reference ID only (no tokens)' },
      ],
    },
    {
      id: 'E-Commerce',
      label: 'E-Commerce',
      specificFields: [
        { id: 'storefrontPlatform', label: 'Storefront Platform', type: 'text', placeholder: 'e.g. Shopify / Direct Web Store' },
        { id: 'salesChannels', label: 'Sales Channels', type: 'text', placeholder: 'e.g. Online Store, B2B Wholesale' },
        { id: 'fulfillmentModel', label: 'Catalog & Fulfillment Model', type: 'textarea', placeholder: 'SKU categories, print-on-demand, or logistics notes...' },
      ],
    },
    {
      id: 'Organization',
      label: 'Organization',
      specificFields: [
        { id: 'organizationType', label: 'Organization Classification', type: 'text', placeholder: 'e.g. Consortium / Guild / Nonprofit' },
        { id: 'governanceModel', label: 'Governance Structure', type: 'text', placeholder: 'Board, advisory council, or charter rules' },
        { id: 'membershipScope', label: 'Charter / Membership Scope', type: 'textarea', placeholder: 'Member eligibility and regional charter scope...' },
      ],
    },
  ];

  const TYPE_BY_ID = new Map(PROFILE_TYPES.map((t) => [t.id, t]));

  const ICON_CHOICES = [
    { id: 'user', label: 'Individual' },
    { id: 'briefcase', label: 'Business' },
    { id: 'building', label: 'Organization' },
    { id: 'spark', label: 'Brand' },
    { id: 'layers', label: 'Studio / System' },
    { id: 'code', label: 'Technology' },
    { id: 'cart', label: 'Commerce' },
    { id: 'compass', label: 'Operations' },
  ];
  const VALID_ICON_IDS = new Set(ICON_CHOICES.map((c) => c.id));

  const SECTIONS = [
    { id: 'identity', label: 'Identity' },
    { id: 'businessInfo', label: 'Business Info' },
    { id: 'servicesCapabilities', label: 'Services & Capabilities' },
    { id: 'objectives', label: 'Objectives' },
    { id: 'teamPersonnel', label: 'Team & Personnel' },
    { id: 'portfolioAssets', label: 'Portfolio & Assets' },
    { id: 'documentsBranding', label: 'Documents & Branding' },
    { id: 'integrations', label: 'Integrations' },
  ];

  const FORBIDDEN_KEY_PATTERN = /(apikey|api_key|token|secret|password|credential|privatekey|private_key)/i;

  const SEED_DEFINITIONS = [
    { id: 'personal-professional', displayName: 'Personal Professional Profile', profileType: 'Individual Professional', localIcon: 'user', primaryColor: '#e58a45', secondaryColor: '#292c30', isProtected: true },
    { id: 'xelime', displayName: 'XELIME', profileType: 'Brand', localIcon: 'spark', primaryColor: '#e58a45', secondaryColor: '#222427', isProtected: false },
    { id: 'ominex', displayName: 'Ominex', profileType: 'Business', localIcon: 'building', primaryColor: '#e58a45', secondaryColor: '#222427', isProtected: false },
    { id: 'slate', displayName: 'Slate', profileType: 'Software / Technology', localIcon: 'layers', primaryColor: '#e58a45', secondaryColor: '#17191c', isProtected: false },
  ];
  const SEED_BY_ID = new Map(SEED_DEFINITIONS.map((s) => [s.id, s]));

  const createEmptySections = (seed) => ({
    identity: {
      displayName: seed ? seed.displayName : '',
      profileType: seed && TYPE_BY_ID.has(seed.profileType) ? seed.profileType : 'Business',
      brandName: '',
      industry: '',
      description: '',
      localIcon: seed && VALID_ICON_IDS.has(seed.localIcon) ? seed.localIcon : 'briefcase',
      primaryColor: seed && /^#[0-9a-fA-F]{6}$/.test(seed.primaryColor) ? seed.primaryColor : '#e58a45',
      secondaryColor: seed && /^#[0-9a-fA-F]{6}$/.test(seed.secondaryColor) ? seed.secondaryColor : '#222427',
    },
    businessInfo: {
      businessStructure: '',
      location: '',
      website: '',
      publicContactDetails: '',
      businessStage: '',
      targetMarkets: '',
    },
    servicesCapabilities: {
      services: '',
      technicalCapabilities: '',
      specializations: '',
      equipmentAndSoftware: '',
      certifications: '',
      supportingEvidenceRefs: '',
    },
    objectives: {
      mission: '',
      vision: '',
      strategicObjectives: '',
      shortTermGoals: '',
      longTermGoals: '',
    },
    teamPersonnel: {
      teamMemberRefs: '',
      roles: '',
      responsibilities: '',
      humanCoreRelationship: '',
    },
    portfolioAssets: {
      portfolioRefs: '',
      projectRefs: '',
      assetRefs: '',
      associatedApplications: '',
    },
    documentsBranding: {
      documentRefs: '',
      brandInformation: '',
      communicationStyle: '',
      proposalPreferences: '',
    },
    integrations: {
      availableProviders: '',
      connectionStatus: '',
      requiredServices: '',
      permissionsReadiness: '',
    },
    typeSpecific: {},
  });

  const sanitizeHex = (val, fallback) => (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback);
  const sanitizeStr = (val) => (typeof val === 'string' ? val : '');

  const normalizeProfileRecord = (raw, seedFallback = null) => {
    const id = raw && typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : (seedFallback ? seedFallback.id : '');
    if (!id) return null;
    const seed = SEED_BY_ID.get(id) || seedFallback;
    const base = createEmptySections(seed);

    const copySection = (secKey) => {
      const src = raw && raw[secKey] && typeof raw[secKey] === 'object' ? raw[secKey] : {};
      Object.keys(base[secKey]).forEach((fieldKey) => {
        if (FORBIDDEN_KEY_PATTERN.test(fieldKey)) return;
        if (typeof src[fieldKey] === 'string') {
          base[secKey][fieldKey] = src[fieldKey];
        }
      });
    };

    ['identity', 'businessInfo', 'servicesCapabilities', 'objectives', 'teamPersonnel', 'portfolioAssets', 'documentsBranding', 'integrations'].forEach(copySection);

    if (!base.identity.displayName.trim()) {
      base.identity.displayName = seed ? seed.displayName : 'Untitled Profile';
    }
    if (!TYPE_BY_ID.has(base.identity.profileType)) {
      base.identity.profileType = seed ? seed.profileType : 'Business';
    }
    if (!VALID_ICON_IDS.has(base.identity.localIcon)) {
      base.identity.localIcon = seed ? seed.localIcon : 'briefcase';
    }
    base.identity.primaryColor = sanitizeHex(base.identity.primaryColor, '#e58a45');
    base.identity.secondaryColor = sanitizeHex(base.identity.secondaryColor, '#222427');

    const typeSpecSrc = raw && raw.typeSpecific && typeof raw.typeSpecific === 'object' ? raw.typeSpecific : {};
    Object.entries(typeSpecSrc).forEach(([k, v]) => {
      if (!FORBIDDEN_KEY_PATTERN.test(k) && typeof v === 'string') {
        base.typeSpecific[k] = v;
      }
    });

    const isSeeded = SEED_BY_ID.has(id) || Boolean(raw && raw.isSeeded);
    const isProtected = id === FALLBACK_PROFILE_ID;
    const status = !isProtected && raw && raw.status === 'archived' ? 'archived' : 'active';

    return {
      id,
      isSeeded,
      protected: isProtected,
      status,
      createdAt: raw && typeof raw.createdAt === 'string' ? raw.createdAt : null,
      updatedAt: raw && typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
      ...base,
    };
  };

  const buildDefaultCatalog = () => ({
    version: 1,
    updatedAt: null,
    profiles: SEED_DEFINITIONS.map((seed) => normalizeProfileRecord({ id: seed.id }, seed)),
  });

  const loadCatalog = () => {
    const fallback = buildDefaultCatalog();
    try {
      const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.profiles)) {
        return fallback;
      }
      const seen = new Set();
      const loaded = [];
      parsed.profiles.forEach((p) => {
        const norm = normalizeProfileRecord(p);
        if (norm && !seen.has(norm.id)) {
          seen.add(norm.id);
          loaded.push(norm);
        }
      });
      // Ensure the 4 stable IDs always remain accessible without overwriting existing edits
      SEED_DEFINITIONS.forEach((seed) => {
        if (!seen.has(seed.id)) {
          seen.add(seed.id);
          loaded.unshift(normalizeProfileRecord({ id: seed.id }, seed));
        }
      });
      return {
        version: 1,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
        profiles: loaded,
      };
    } catch {
      return fallback;
    }
  };

  let catalog = loadCatalog();
  const listeners = new Set();

  const saveCatalog = () => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
    } catch {
      // Ignore storage quota or restricted-mode errors.
    }
  };

  const notifyListeners = (reason, affectedProfileId = null) => {
    const snapshot = getProfiles({ includeArchived: true });
    listeners.forEach((fn) => {
      try {
        fn(snapshot, reason, affectedProfileId);
      } catch {
        // Ignore subscriber errors.
      }
    });
  };

  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

  const generateUniqueId = (baseLabel) => {
    const slug = String(baseLabel || 'profile')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'profile';
    const existingIds = new Set(catalog.profiles.map((p) => p.id));
    if (!existingIds.has(slug)) return slug;
    let idx = 2;
    while (existingIds.has(`${slug}-${idx}`)) idx += 1;
    return `${slug}-${idx}`;
  };

  const countPopulatedSections = (profile) => {
    if (!profile) return 0;
    const sectionKeys = [
      'identity',
      'businessInfo',
      'servicesCapabilities',
      'objectives',
      'teamPersonnel',
      'portfolioAssets',
      'documentsBranding',
      'integrations',
    ];
    let filled = 0;
    sectionKeys.forEach((key) => {
      const sec = profile[key] || {};
      const hasContent = Object.entries(sec).some(([fieldKey, val]) => {
        if (key === 'identity' && ['displayName', 'profileType', 'localIcon', 'primaryColor', 'secondaryColor'].includes(fieldKey)) {
          return false;
        }
        return typeof val === 'string' && val.trim().length > 0;
      });
      const typeHasContent = key === 'identity' && profile.typeSpecific
        ? Object.values(profile.typeSpecific).some((val) => typeof val === 'string' && val.trim().length > 0)
        : false;
      if (hasContent || typeHasContent) filled += 1;
    });
    return filled;
  };

  const getLocalConfigStatus = (profile) => {
    if (!profile) return { key: 'empty', label: 'Not configured', populatedSections: 0 };
    if (profile.status === 'archived') {
      return { key: 'archived', label: 'Archived', populatedSections: countPopulatedSections(profile) };
    }
    const populated = countPopulatedSections(profile);
    if (populated === 0) return { key: 'empty', label: 'Not configured', populatedSections: 0 };
    if (populated < 4) return { key: 'partial', label: `Partial (${populated}/8)`, populatedSections: populated };
    return { key: 'configured', label: `Configured (${populated}/8)`, populatedSections: populated };
  };

  const getPrimaryCapabilitiesPreview = (profile) => {
    if (!profile || !profile.servicesCapabilities) return '';
    const sc = profile.servicesCapabilities;
    const raw = [sc.services, sc.technicalCapabilities, sc.specializations]
      .filter((s) => typeof s === 'string' && s.trim())
      .join(', ');
    if (!raw) return '';
    return raw.length > 68 ? `${raw.slice(0, 65)}...` : raw;
  };

  const getProfiles = (options = {}) => {
    const includeArchived = Boolean(options.includeArchived);
    return catalog.profiles
      .filter((p) => includeArchived || p.status !== 'archived')
      .map((p) => ({
        ...deepClone(p),
        id: p.id,
        label: p.identity.displayName,
        displayName: p.identity.displayName,
        profileType: p.identity.profileType,
      }));
  };

  const getProfileById = (id) => {
    const found = catalog.profiles.find((p) => p.id === id);
    return found ? deepClone(found) : null;
  };

  const createProfile = (payload) => {
    const displayName = sanitizeStr(payload && payload.displayName).trim();
    if (!displayName) return { ok: false, error: 'Display name is required.' };
    const profileType = payload && TYPE_BY_ID.has(payload.profileType) ? payload.profileType : 'Business';
    const now = new Date().toISOString();
    const id = generateUniqueId(payload && payload.id ? payload.id : displayName);
    const created = normalizeProfileRecord({
      id,
      isSeeded: false,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      identity: {
        displayName,
        profileType,
        brandName: sanitizeStr(payload && payload.brandName).trim(),
        industry: sanitizeStr(payload && payload.industry).trim(),
        description: sanitizeStr(payload && payload.description).trim(),
        localIcon: payload && VALID_ICON_IDS.has(payload.localIcon) ? payload.localIcon : 'briefcase',
        primaryColor: sanitizeHex(payload && payload.primaryColor, '#e58a45'),
        secondaryColor: sanitizeHex(payload && payload.secondaryColor, '#222427'),
      },
    });
    catalog.profiles.push(created);
    catalog.updatedAt = now;
    saveCatalog();
    notifyListeners('create', created.id);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('profile', `Created local profile: ${created.identity.displayName}`, 'profile');
    }
    return { ok: true, profile: deepClone(created) };
  };

  const updateProfile = (id, draftData) => {
    const idx = catalog.profiles.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false, error: 'Profile record not found.' };
    const existing = catalog.profiles[idx];
    const displayName = draftData && draftData.identity ? sanitizeStr(draftData.identity.displayName).trim() : existing.identity.displayName;
    if (!displayName) {
      return { ok: false, error: 'Display name cannot be empty.' };
    }
    const now = new Date().toISOString();
    const normalized = normalizeProfileRecord({
      ...deepClone(existing),
      ...deepClone(draftData),
      id: existing.id,
      isSeeded: existing.isSeeded,
      protected: existing.protected,
      createdAt: existing.createdAt || now,
      updatedAt: now,
    });
    normalized.identity.displayName = displayName;
    catalog.profiles[idx] = normalized;
    catalog.updatedAt = now;
    saveCatalog();
    notifyListeners('update', id);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('profile', `Saved profile metadata: ${normalized.identity.displayName}`, 'profile');
    }
    return { ok: true, profile: deepClone(normalized) };
  };

  const duplicateProfile = (id) => {
    const source = catalog.profiles.find((p) => p.id === id);
    if (!source) return { ok: false, error: 'Source profile not found.' };
    const now = new Date().toISOString();
    const copyName = `${source.identity.displayName} (Copy)`;
    const nextId = generateUniqueId(`${source.id}-copy`);
    const cloned = normalizeProfileRecord({
      ...deepClone(source),
      id: nextId,
      isSeeded: false,
      protected: false,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });
    cloned.identity.displayName = copyName;
    catalog.profiles.push(cloned);
    catalog.updatedAt = now;
    saveCatalog();
    notifyListeners('duplicate', cloned.id);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('profile', `Duplicated profile as: ${copyName}`, 'profile');
    }
    return { ok: true, profile: deepClone(cloned) };
  };

  const archiveProfile = (id) => {
    if (id === FALLBACK_PROFILE_ID) {
      return { ok: false, error: 'Personal Professional Profile cannot be archived because it is the workspace fallback profile.' };
    }
    const idx = catalog.profiles.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false, error: 'Profile record not found.' };
    const now = new Date().toISOString();
    catalog.profiles[idx].status = 'archived';
    catalog.profiles[idx].updatedAt = now;
    catalog.updatedAt = now;
    saveCatalog();

    // Confirmed UX Decision 4: if archiving currently selected profile, auto-switch Target Context to personal-professional
    const tc = window.__SWP_TARGET_CONTEXT__;
    if (tc && typeof tc.getSelectedProfileId === 'function' && tc.getSelectedProfileId() === id) {
      tc.setSelectedProfileId(FALLBACK_PROFILE_ID, 'archive-fallback');
    }

    notifyListeners('archive', id);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('profile', `Archived local profile: ${catalog.profiles[idx].identity.displayName}`, 'profile');
    }
    return { ok: true, profile: deepClone(catalog.profiles[idx]) };
  };

  const restoreProfile = (id) => {
    const idx = catalog.profiles.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false, error: 'Profile record not found.' };
    const now = new Date().toISOString();
    catalog.profiles[idx].status = 'active';
    catalog.profiles[idx].updatedAt = now;
    catalog.updatedAt = now;
    saveCatalog();
    notifyListeners('restore', id);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('profile', `Restored local profile: ${catalog.profiles[idx].identity.displayName}`, 'profile');
    }
    return { ok: true, profile: deepClone(catalog.profiles[idx]) };
  };

  const deleteProfileConfirmed = (id) => {
    const idx = catalog.profiles.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false, error: 'Profile record not found.' };
    const target = catalog.profiles[idx];
    if (target.isSeeded || target.protected || SEED_BY_ID.has(id)) {
      return { ok: false, error: 'Initial workspace profiles cannot be permanently deleted. Archive instead.' };
    }
    const removedName = target.identity.displayName;
    catalog.profiles.splice(idx, 1);
    catalog.updatedAt = new Date().toISOString();
    saveCatalog();

    const tc = window.__SWP_TARGET_CONTEXT__;
    if (tc && typeof tc.getSelectedProfileId === 'function' && tc.getSelectedProfileId() === id) {
      tc.setSelectedProfileId(FALLBACK_PROFILE_ID, 'delete-fallback');
    }

    notifyListeners('delete', id);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('profile', `Deleted archived profile: ${removedName}`, 'profile');
    }
    return { ok: true };
  };

  // Sanitization & Portability
  const sanitizeProfileForExport = (profile) => {
    const out = {
      id: profile.id,
      status: profile.status,
      identity: {},
      businessInfo: {},
      servicesCapabilities: {},
      objectives: {},
      teamPersonnel: {},
      portfolioAssets: {},
      documentsBranding: {},
      integrations: {},
      typeSpecific: {},
    };
    const stripNonEmpty = (src, dest) => {
      if (!src || typeof src !== 'object') return;
      Object.entries(src).forEach(([k, v]) => {
        if (FORBIDDEN_KEY_PATTERN.test(k)) return;
        if (typeof v === 'string' && v.trim().length > 0) {
          dest[k] = v.trim();
        }
      });
    };
    ['identity', 'businessInfo', 'servicesCapabilities', 'objectives', 'teamPersonnel', 'portfolioAssets', 'documentsBranding', 'integrations', 'typeSpecific'].forEach((sec) => {
      stripNonEmpty(profile[sec], out[sec]);
    });
    return out;
  };

  const buildExportPayload = (profileId = null) => {
    const selected = profileId
      ? [catalog.profiles.find((p) => p.id === profileId)].filter(Boolean)
      : catalog.profiles;
    return {
      schema: 'slate-workspace-pro.business-profile-export.v1',
      exportedAt: new Date().toISOString(),
      localOnly: true,
      note: 'Sanitized local business profile metadata. API credentials, secrets, and native Career Engine personal data are excluded.',
      profiles: selected.map(sanitizeProfileForExport),
    };
  };

  const validateImportPayload = (rawText) => {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, error: 'Invalid JSON syntax. Please provide valid exported profile JSON.' };
    }
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Import file must contain a JSON object.' };
    }
    let candidates = null;
    if (Array.isArray(parsed.profiles)) {
      candidates = parsed.profiles;
    } else if (parsed.identity && typeof parsed.identity === 'object') {
      candidates = [parsed];
    } else {
      return { ok: false, error: 'Unrecognized profile JSON schema. Expected a profile object or { profiles: [...] }.' };
    }
    if (candidates.length === 0) {
      return { ok: false, error: 'No profiles found inside the imported JSON.' };
    }

    const validated = [];
    for (let i = 0; i < candidates.length; i += 1) {
      const c = candidates[i];
      if (!c || typeof c !== 'object' || !c.identity || typeof c.identity !== 'object') {
        return { ok: false, error: `Entry ${i + 1} is missing an identity section.` };
      }
      const rawName = sanitizeStr(c.identity.displayName).trim();
      if (!rawName) {
        return { ok: false, error: `Entry ${i + 1} is missing identity.displayName.` };
      }
      const rawType = sanitizeStr(c.identity.profileType).trim();
      if (rawType && !TYPE_BY_ID.has(rawType)) {
        return { ok: false, error: `Entry "${rawName}" has unsupported profileType "${rawType}".` };
      }
      // Reject payloads that explicitly inject raw secret fields unless stripped cleanly -> validate safe import
      const proposedId = typeof c.id === 'string' && c.id.trim()
        ? c.id.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-')
        : generateUniqueId(rawName);
      const norm = normalizeProfileRecord({
        ...c,
        id: proposedId,
      });
      validated.push(norm);
    }

    const existingIds = new Set(catalog.profiles.map((p) => p.id));
    const conflicts = validated.filter((v) => existingIds.has(v.id)).map((v) => ({
      id: v.id,
      displayName: v.identity.displayName,
      protected: v.id === FALLBACK_PROFILE_ID,
    }));

    return { ok: true, profiles: validated, conflicts };
  };

  const commitImportedProfiles = (validatedProfiles, conflictResolution = 'copy') => {
    const now = new Date().toISOString();
    const addedOrUpdated = [];
    validatedProfiles.forEach((incoming) => {
      const existingIdx = catalog.profiles.findIndex((p) => p.id === incoming.id);
      if (existingIdx < 0) {
        const record = normalizeProfileRecord({
          ...incoming,
          isSeeded: false,
          protected: false,
          createdAt: now,
          updatedAt: now,
        });
        catalog.profiles.push(record);
        addedOrUpdated.push(record.id);
      } else if (conflictResolution === 'overwrite' && incoming.id !== FALLBACK_PROFILE_ID) {
        const existing = catalog.profiles[existingIdx];
        const merged = normalizeProfileRecord({
          ...incoming,
          id: existing.id,
          isSeeded: existing.isSeeded,
          protected: existing.protected,
          createdAt: existing.createdAt || now,
          updatedAt: now,
        });
        catalog.profiles[existingIdx] = merged;
        addedOrUpdated.push(merged.id);
      } else {
        // 'copy' or protected personal-professional fallback: never silently overwrite
        const nextId = generateUniqueId(`${incoming.id}-imported`);
        const copied = normalizeProfileRecord({
          ...incoming,
          id: nextId,
          isSeeded: false,
          protected: false,
          status: 'active',
          createdAt: now,
          updatedAt: now,
        });
        copied.identity.displayName = `${incoming.identity.displayName} (Imported)`;
        catalog.profiles.push(copied);
        addedOrUpdated.push(copied.id);
      }
    });
    catalog.updatedAt = now;
    saveCatalog();
    notifyListeners('import', addedOrUpdated[0] || null);
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.recordActivity === 'function') {
      shell.recordActivity('import', `Imported ${addedOrUpdated.length} local profile record(s)`, 'profile');
    }
    return addedOrUpdated;
  };

  // Shared SVG Icon Helper (zero emojis)
  const createProfileSvg = (iconId, size = 16, color = null) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', color || 'currentColor');
    svg.setAttribute('stroke-width', '1.4');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const paths = {
      user: [
        ['circle', { cx: '8', cy: '5', r: '2.5' }],
        ['path', { d: 'M3.5 13.5a4.5 4.5 0 0 1 9 0' }],
      ],
      briefcase: [
        ['rect', { x: '2', y: '5', width: '12', height: '8.5', rx: '1.5' }],
        ['path', { d: 'M5.5 5V3.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V5' }],
      ],
      building: [
        ['rect', { x: '3', y: '2', width: '10', height: '12', rx: '1' }],
        ['path', { d: 'M6 5h1M9 5h1M6 8h1M9 8h1M7 14v-3h2v3' }],
      ],
      spark: [
        ['path', { d: 'M8 1.5l1.6 4.4L14 7.5l-4.4 1.6L8 13.5l-1.6-4.4L2 7.5l4.4-1.6L8 1.5z' }],
      ],
      layers: [
        ['path', { d: 'M8 2l5.5 3L8 8 2.5 5 8 2z' }],
        ['path', { d: 'M2.5 8.2L8 11.2l5.5-3' }],
        ['path', { d: 'M2.5 11.2L8 14.2l5.5-3' }],
      ],
      code: [
        ['path', { d: 'M5.5 4.5L2 8l3.5 3.5' }],
        ['path', { d: 'M10.5 4.5L14 8l-3.5 3.5' }],
        ['path', { d: 'M9 3l-2 10' }],
      ],
      cart: [
        ['circle', { cx: '6', cy: '13', r: '1' }],
        ['circle', { cx: '12', cy: '13', r: '1' }],
        ['path', { d: 'M1.8 2.5h2l1.6 7.5h7.4l1.2-5H4.5' }],
      ],
      compass: [
        ['circle', { cx: '8', cy: '8', r: '6' }],
        ['path', { d: 'M10.5 5.5l-1.5 4-4 1.5 1.5-4 4-1.5z' }],
      ],
    };

    const spec = paths[iconId] || paths.briefcase;
    spec.forEach(([tag, attrs]) => {
      const node = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      svg.appendChild(node);
    });
    return svg;
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  // Compact Quick Access Component (rendered inside both Target Context and Business Action Desk)
  const renderQuickAccessCard = (container, options = {}) => {
    if (!container) return;
    const {
      profileId = FALLBACK_PROFILE_ID,
      compactTitle = 'Active Profile Quick Access',
      slotId = 'default',
    } = options;
    const profile = getProfileById(profileId) || getProfileById(FALLBACK_PROFILE_ID);
    if (!profile) return;

    const statusInfo = getLocalConfigStatus(profile);
    const capPreview = getPrimaryCapabilitiesPreview(profile);

    let card = container.querySelector(`.swp-pm-qa-card[data-qa-slot="${slotId}"]`);
    if (!card) {
      card = el('div', 'swp-pm-qa-card');
      card.dataset.qaSlot = slotId;
      container.appendChild(card);
    }
    card.dataset.qaProfileId = profile.id;
    card.innerHTML = '';

    const head = el('div', 'swp-pm-qa-head');
    const ident = el('div', 'swp-pm-qa-ident');
    const badgeIcon = el('span', 'swp-pm-avatar');
    badgeIcon.style.width = '22px';
    badgeIcon.style.height = '22px';
    badgeIcon.style.borderColor = profile.identity.primaryColor;
    badgeIcon.style.color = profile.identity.primaryColor;
    badgeIcon.appendChild(createProfileSvg(profile.identity.localIcon, 12, profile.identity.primaryColor));
    ident.appendChild(badgeIcon);
    ident.appendChild(el('span', 'swp-pm-qa-name', profile.identity.displayName));
    head.appendChild(ident);

    const statusTag = el(
      'span',
      `swp-pm-tag ${statusInfo.key === 'configured' ? 'swp-pm-tag-success' : (statusInfo.key === 'partial' ? 'swp-pm-tag-warn' : '')}`,
      statusInfo.label
    );
    head.appendChild(statusTag);
    card.appendChild(head);

    const rows = el('div', 'swp-pm-qa-rows');
    const rType = el('div', 'swp-pm-qa-row');
    rType.appendChild(el('span', 'swp-pm-qa-key', 'Type'));
    rType.appendChild(el('span', 'swp-pm-qa-val', profile.identity.profileType));
    rows.appendChild(rType);

    const rCap = el('div', 'swp-pm-qa-row');
    rCap.appendChild(el('span', 'swp-pm-qa-key', 'Capabilities'));
    rCap.appendChild(el('span', 'swp-pm-qa-val', capPreview || 'None entered locally'));
    rows.appendChild(rCap);
    card.appendChild(rows);

    const actions = el('div', 'swp-pm-qa-actions');
    actions.appendChild(el('span', 'swp-pm-qa-key', compactTitle === 'Active Profile Quick Access' ? 'Local-only' : compactTitle));

    const openBtn = el('button', 'swp-btn swp-btn-sm', 'Open Profile');
    openBtn.type = 'button';
    openBtn.dataset.swpOpenProfile = profile.id;
    openBtn.title = `Open ${profile.identity.displayName} in Business Profiles`;
    openBtn.addEventListener('click', () => {
      openProfileEditor(profile.id);
    });
    actions.appendChild(openBtn);
    card.appendChild(actions);
  };

  // Workspace UI State
  const uiState = {
    selectedId: FALLBACK_PROFILE_ID,
    activeSectionId: 'identity',
    searchQuery: '',
    typeFilter: 'all',
    statusFilter: 'active',
    draft: null,
    dirty: false,
    feedbackText: '',
    feedbackKind: 'neutral', // neutral | saved | dirty | error
    dialog: null, // null | { kind: 'create' | 'confirm-delete' | 'import' | 'import-conflict', ... }
  };

  const loadDraftFromSelection = () => {
    const prof = getProfileById(uiState.selectedId) || getProfileById(FALLBACK_PROFILE_ID) || catalog.profiles[0];
    if (!prof) {
      uiState.draft = null;
      uiState.dirty = false;
      return;
    }
    uiState.selectedId = prof.id;
    uiState.draft = deepClone(prof);
    uiState.dirty = false;
  };
  loadDraftFromSelection();

  const openProfileEditor = (profileId) => {
    if (profileId && getProfileById(profileId)) {
      const target = getProfileById(profileId);
      if (target.status === 'archived' && uiState.statusFilter === 'active') {
        uiState.statusFilter = 'all';
      }
      uiState.selectedId = profileId;
      loadDraftFromSelection();
      uiState.feedbackText = '';
      uiState.feedbackKind = 'neutral';
    }
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.setProfileSubview === 'function') {
      shell.setProfileSubview('business-profiles', profileId);
    } else if (shell && typeof shell.activateApp === 'function') {
      shell.activateApp('profile', { scrollIntoView: true });
    }
    renderWorkspace();
  };

  const getActiveTargetProfileId = () => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    return tc && typeof tc.getSelectedProfileId === 'function' ? tc.getSelectedProfileId() : FALLBACK_PROFILE_ID;
  };

  const setActiveTargetProfileId = (profileId) => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    if (tc && typeof tc.setSelectedProfileId === 'function') {
      tc.setSelectedProfileId(profileId, 'profile-manager');
    }
  };

  const triggerDownloadJson = (filename, payload) => {
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    } catch {
      return false;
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

  const navigateToApp = (appId, label) => {
    const shell = window.__SWP_SHELL__;
    if (!shell || typeof shell.activateApp !== 'function') return;
    shell.activateApp(appId, { scrollIntoView: true });
    if (typeof shell.recordActivity === 'function') {
      shell.recordActivity('navigate', `Opened ${label} from Business Profiles`, appId);
    }
  };

  // Dialog Modal Renderer
  const closeDialog = () => {
    uiState.dialog = null;
    const existing = document.getElementById('swp-pm-dialog-backdrop');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  };

  const renderDialog = () => {
    closeDialogIfStale();
    if (!uiState.dialog) return;

    const backdrop = el('div', 'swp-dialog-backdrop');
    backdrop.id = 'swp-pm-dialog-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    const dialog = el('div', 'swp-dialog');
    const header = el('div', 'swp-dialog-header');
    const body = el('div', 'swp-dialog-body swp-pm-dialog-stack');
    const footer = el('div', 'swp-dialog-footer');

    const dlg = uiState.dialog;

    if (dlg.kind === 'create') {
      header.appendChild(el('h3', 'swp-card-title', 'Create Business Profile'));
      const closeBtn = el('button', 'swp-btn swp-btn-sm swp-btn-ghost', 'Close');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', closeDialog);
      header.appendChild(closeBtn);

      const errBox = el('p', 'swp-pm-dialog-error');
      errBox.hidden = true;

      const nameField = el('div', 'swp-pm-field');
      const nameLbl = el('label', 'swp-pm-label', 'Display Name');
      nameLbl.setAttribute('for', 'swp-pm-create-name');
      const nameInput = el('input', 'swp-input');
      nameInput.id = 'swp-pm-create-name';
      nameInput.type = 'text';
      nameInput.placeholder = 'e.g. Horizon Drafting Studio';
      nameField.appendChild(nameLbl);
      nameField.appendChild(nameInput);

      const typeField = el('div', 'swp-pm-field');
      const typeLbl = el('label', 'swp-pm-label', 'Profile Type');
      typeLbl.setAttribute('for', 'swp-pm-create-type');
      const typeSel = el('select', 'swp-select');
      typeSel.id = 'swp-pm-create-type';
      PROFILE_TYPES.forEach((t) => {
        const opt = el('option', '', t.label);
        opt.value = t.id;
        typeSel.appendChild(opt);
      });
      typeField.appendChild(typeLbl);
      typeField.appendChild(typeSel);

      const brandField = el('div', 'swp-pm-field');
      const brandLbl = el('label', 'swp-pm-label', 'Brand Name (Optional)');
      brandLbl.setAttribute('for', 'swp-pm-create-brand');
      const brandInput = el('input', 'swp-input');
      brandInput.id = 'swp-pm-create-brand';
      brandInput.type = 'text';
      brandInput.placeholder = 'Optional brand or DBA label';
      brandField.appendChild(brandLbl);
      brandField.appendChild(brandInput);

      body.appendChild(errBox);
      body.appendChild(nameField);
      body.appendChild(typeField);
      body.appendChild(brandField);
      body.appendChild(el('p', 'swp-pm-hint', 'All unknown metadata fields remain blank until entered locally.'));

      const cancelBtn = el('button', 'swp-btn', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', closeDialog);

      const submitBtn = el('button', 'swp-btn swp-btn-primary', 'Create Profile');
      submitBtn.type = 'button';
      submitBtn.id = 'swp-pm-create-submit';
      submitBtn.addEventListener('click', () => {
        const res = createProfile({
          displayName: nameInput.value,
          profileType: typeSel.value,
          brandName: brandInput.value,
        });
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.hidden = false;
          nameInput.focus();
          return;
        }
        uiState.selectedId = res.profile.id;
        uiState.statusFilter = 'active';
        uiState.activeSectionId = 'identity';
        loadDraftFromSelection();
        uiState.feedbackText = `Created "${res.profile.identity.displayName}" locally.`;
        uiState.feedbackKind = 'saved';
        closeDialog();
        renderWorkspace();
      });

      footer.appendChild(cancelBtn);
      footer.appendChild(submitBtn);
      dialog.appendChild(header);
      dialog.appendChild(body);
      dialog.appendChild(footer);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);
      nameInput.focus();
      return;
    }

    if (dlg.kind === 'confirm-delete') {
      const target = getProfileById(dlg.profileId);
      if (!target) {
        uiState.dialog = null;
        return;
      }
      header.appendChild(el('h3', 'swp-card-title', 'Confirm Permanent Deletion'));
      const closeBtn = el('button', 'swp-btn swp-btn-sm swp-btn-ghost', 'Close');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', closeDialog);
      header.appendChild(closeBtn);

      body.appendChild(el('p', 'swp-card-body', `Permanently delete archived profile "${target.identity.displayName}" (${target.id}) from local browser storage? This action cannot be undone.`));
      body.appendChild(el('p', 'swp-pm-hint', 'Note: Original Career Engine personal profile data and linked app records are not touched.'));

      const cancelBtn = el('button', 'swp-btn', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', closeDialog);

      const confirmBtn = el('button', 'swp-btn swp-btn-danger', 'Delete Permanently');
      confirmBtn.type = 'button';
      confirmBtn.id = 'swp-pm-delete-confirm';
      confirmBtn.addEventListener('click', () => {
        const res = deleteProfileConfirmed(dlg.profileId);
        if (res.ok) {
          uiState.selectedId = FALLBACK_PROFILE_ID;
          uiState.statusFilter = 'active';
          loadDraftFromSelection();
          uiState.feedbackText = `Permanently deleted "${target.identity.displayName}".`;
          uiState.feedbackKind = 'neutral';
        }
        closeDialog();
        renderWorkspace();
      });

      footer.appendChild(cancelBtn);
      footer.appendChild(confirmBtn);
      dialog.appendChild(header);
      dialog.appendChild(body);
      dialog.appendChild(footer);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);
      cancelBtn.focus();
      return;
    }

    if (dlg.kind === 'import') {
      header.appendChild(el('h3', 'swp-card-title', 'Import Sanitized Profile JSON'));
      const closeBtn = el('button', 'swp-btn swp-btn-sm swp-btn-ghost', 'Close');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', closeDialog);
      header.appendChild(closeBtn);

      const errBox = el('p', 'swp-pm-dialog-error');
      errBox.id = 'swp-pm-import-error';
      errBox.hidden = true;

      const fileField = el('div', 'swp-pm-field');
      const fileLbl = el('label', 'swp-pm-label', 'Choose Local JSON File');
      fileLbl.setAttribute('for', 'swp-pm-import-file');
      const fileInput = el('input', 'swp-input');
      fileInput.id = 'swp-pm-import-file';
      fileInput.type = 'file';
      fileInput.accept = '.json,application/json';
      fileInput.style.paddingTop = '4px';
      fileField.appendChild(fileLbl);
      fileField.appendChild(fileInput);

      const jsonField = el('div', 'swp-pm-field');
      const jsonLbl = el('label', 'swp-pm-label', 'Or Paste Profile JSON');
      jsonLbl.setAttribute('for', 'swp-pm-import-text');
      const textarea = el('textarea', 'swp-textarea');
      textarea.id = 'swp-pm-import-text';
      textarea.placeholder = '{ "id": "studio-east", "identity": { "displayName": "Studio East", "profileType": "Creative Studio" } }';
      jsonField.appendChild(jsonLbl);
      jsonField.appendChild(textarea);

      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          textarea.value = typeof reader.result === 'string' ? reader.result : '';
          errBox.hidden = true;
        };
        reader.readAsText(f);
      });

      body.appendChild(errBox);
      body.appendChild(fileField);
      body.appendChild(jsonField);
      body.appendChild(el('p', 'swp-pm-hint', 'Validated client-side. Duplicate IDs prompt for resolution instead of silently overwriting existing profiles.'));

      const cancelBtn = el('button', 'swp-btn', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', closeDialog);

      const validateBtn = el('button', 'swp-btn swp-btn-primary', 'Validate & Import');
      validateBtn.type = 'button';
      validateBtn.id = 'swp-pm-import-submit';
      validateBtn.addEventListener('click', () => {
        const check = validateImportPayload(textarea.value);
        if (!check.ok) {
          errBox.textContent = check.error;
          errBox.hidden = false;
          return;
        }
        if (check.conflicts.length > 0) {
          uiState.dialog = {
            kind: 'import-conflict',
            validatedProfiles: check.profiles,
            conflicts: check.conflicts,
          };
          renderDialog();
          return;
        }
        const ids = commitImportedProfiles(check.profiles, 'copy');
        if (ids.length > 0) {
          uiState.selectedId = ids[0];
          loadDraftFromSelection();
          uiState.feedbackText = `Imported ${ids.length} local profile record(s).`;
          uiState.feedbackKind = 'saved';
        }
        closeDialog();
        renderWorkspace();
      });

      footer.appendChild(cancelBtn);
      footer.appendChild(validateBtn);
      dialog.appendChild(header);
      dialog.appendChild(body);
      dialog.appendChild(footer);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);
      textarea.focus();
      return;
    }

    if (dlg.kind === 'import-conflict') {
      header.appendChild(el('h3', 'swp-card-title', 'Resolve Existing Profile Conflict'));
      const closeBtn = el('button', 'swp-btn swp-btn-sm swp-btn-ghost', 'Close');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', closeDialog);
      header.appendChild(closeBtn);

      const conflictNames = dlg.conflicts.map((c) => `${c.displayName} (${c.id})`).join(', ');
      const hasProtected = dlg.conflicts.some((c) => c.protected);
      body.appendChild(el('p', 'swp-card-body', `Imported JSON matches existing local profile ID(s): ${conflictNames}. Choose how to proceed without unintended data loss.`));
      if (hasProtected) {
        body.appendChild(el('p', 'swp-pm-hint', 'Note: Personal Professional Profile is protected and can only be imported as a separate copy.'));
      }

      const cancelBtn = el('button', 'swp-btn', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', closeDialog);

      const copyBtn = el('button', 'swp-btn swp-btn-primary', 'Import as New Copy');
      copyBtn.type = 'button';
      copyBtn.id = 'swp-pm-import-as-copy';
      copyBtn.addEventListener('click', () => {
        const ids = commitImportedProfiles(dlg.validatedProfiles, 'copy');
        if (ids.length > 0) {
          uiState.selectedId = ids[0];
          loadDraftFromSelection();
          uiState.feedbackText = `Imported ${ids.length} profile(s) as new local copies.`;
          uiState.feedbackKind = 'saved';
        }
        closeDialog();
        renderWorkspace();
      });

      footer.appendChild(cancelBtn);
      if (!hasProtected) {
        const overwriteBtn = el('button', 'swp-btn swp-btn-danger', 'Overwrite Existing');
        overwriteBtn.type = 'button';
        overwriteBtn.id = 'swp-pm-import-overwrite';
        overwriteBtn.addEventListener('click', () => {
          const ids = commitImportedProfiles(dlg.validatedProfiles, 'overwrite');
          if (ids.length > 0) {
            uiState.selectedId = ids[0];
            loadDraftFromSelection();
            uiState.feedbackText = `Updated ${ids.length} existing profile(s) from confirmed JSON import.`;
            uiState.feedbackKind = 'saved';
          }
          closeDialog();
          renderWorkspace();
        });
        footer.appendChild(overwriteBtn);
      }
      footer.appendChild(copyBtn);
      dialog.appendChild(header);
      dialog.appendChild(body);
      dialog.appendChild(footer);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);
      copyBtn.focus();
    }
  };

  function closeDialogIfStale() {
    const existing = document.getElementById('swp-pm-dialog-backdrop');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  // Editor Field Builder
  const markDirty = () => {
    uiState.dirty = true;
    uiState.feedbackKind = 'dirty';
    uiState.feedbackText = 'Unsaved local edits in editor.';
    const msgEl = document.getElementById('swp-pm-save-msg');
    if (msgEl) {
      msgEl.dataset.state = 'dirty';
      msgEl.textContent = uiState.feedbackText;
    }
    const saveBtn = document.getElementById('swp-pm-save-btn');
    if (saveBtn) saveBtn.disabled = false;
  };

  const makeEditorField = (labelText, value, onChangeFn, opts = {}) => {
    const {
      id,
      type = 'text',
      placeholder = '',
      fullWidth = false,
      hint = '',
      options = [],
    } = opts;
    const wrap = el('div', `swp-pm-field${fullWidth ? ' swp-pm-field-full' : ''}`);
    const lbl = el('label', 'swp-pm-label', labelText);
    if (id) lbl.setAttribute('for', id);
    wrap.appendChild(lbl);

    let ctrl;
    if (type === 'textarea') {
      ctrl = el('textarea', 'swp-textarea');
      ctrl.placeholder = placeholder;
      ctrl.value = value || '';
      ctrl.addEventListener('input', () => {
        onChangeFn(ctrl.value);
        markDirty();
      });
    } else if (type === 'select') {
      ctrl = el('select', 'swp-select');
      options.forEach((optItem) => {
        const o = el('option', '', optItem.label || optItem);
        o.value = optItem.id || optItem;
        if (o.value === value) o.selected = true;
        ctrl.appendChild(o);
      });
      ctrl.addEventListener('change', () => {
        onChangeFn(ctrl.value);
        markDirty();
      });
    } else {
      ctrl = el('input', 'swp-input');
      ctrl.type = 'text';
      ctrl.placeholder = placeholder;
      ctrl.value = value || '';
      ctrl.addEventListener('input', () => {
        onChangeFn(ctrl.value);
        markDirty();
      });
    }
    if (id) ctrl.id = id;
    wrap.appendChild(ctrl);
    if (hint) wrap.appendChild(el('p', 'swp-pm-hint', hint));
    return wrap;
  };

  const renderSectionEditorBody = (body, draft) => {
    const secId = uiState.activeSectionId;

    if (secId === 'identity') {
      body.appendChild(el('div', 'swp-pm-sec-banner', 'Core profile identity, classification, local icon, and branding colors.'));
      const grid = el('div', 'swp-pm-form-grid');
      grid.appendChild(makeEditorField('Display Name', draft.identity.displayName, (v) => { draft.identity.displayName = v; }, { id: 'swp-pm-f-displayName', placeholder: 'Required profile display name' }));

      const typeField = makeEditorField(
        'Profile Type',
        draft.identity.profileType,
        (v) => {
          draft.identity.profileType = v;
          markDirty();
          renderWorkspace();
        },
        { id: 'swp-pm-f-profileType', type: 'select', options: PROFILE_TYPES }
      );
      grid.appendChild(typeField);

      grid.appendChild(makeEditorField('Brand Name', draft.identity.brandName, (v) => { draft.identity.brandName = v; }, { id: 'swp-pm-f-brandName', placeholder: 'Public brand or studio label' }));
      grid.appendChild(makeEditorField('Industry', draft.identity.industry, (v) => { draft.identity.industry = v; }, { id: 'swp-pm-f-industry', placeholder: 'e.g. Architecture, Software, Retail' }));
      grid.appendChild(makeEditorField('Description', draft.identity.description, (v) => { draft.identity.description = v; }, { id: 'swp-pm-f-description', type: 'textarea', fullWidth: true, placeholder: 'Summary of entity focus and scope...' }));

      // Local Icon picker
      const iconWrap = el('div', 'swp-pm-field');
      iconWrap.appendChild(el('span', 'swp-pm-label', 'Local Profile Icon'));
      const iconGrid = el('div', 'swp-pm-icon-grid');
      ICON_CHOICES.forEach((choice) => {
        const btn = el('button', 'swp-pm-icon-opt');
        btn.type = 'button';
        btn.title = choice.label;
        btn.setAttribute('aria-label', `${choice.label} icon`);
        btn.setAttribute('aria-pressed', String(draft.identity.localIcon === choice.id));
        btn.appendChild(createProfileSvg(choice.id, 15));
        btn.addEventListener('click', () => {
          draft.identity.localIcon = choice.id;
          markDirty();
          renderWorkspace();
        });
        iconGrid.appendChild(btn);
      });
      iconWrap.appendChild(iconGrid);
      grid.appendChild(iconWrap);

      // Branding Colors
      const colorsWrap = el('div', 'swp-pm-field');
      colorsWrap.appendChild(el('span', 'swp-pm-label', 'Branding Colors (Primary / Secondary)'));
      const colorRow = el('div', 'swp-pm-color-row');
      const pPicker = el('input', 'swp-pm-color-picker');
      pPicker.type = 'color';
      pPicker.value = sanitizeHex(draft.identity.primaryColor, '#e58a45');
      pPicker.setAttribute('aria-label', 'Primary branding color');
      const pHex = el('input', 'swp-input');
      pHex.type = 'text';
      pHex.value = draft.identity.primaryColor;
      pHex.setAttribute('aria-label', 'Primary branding color hex');
      pPicker.addEventListener('input', () => {
        draft.identity.primaryColor = pPicker.value;
        pHex.value = pPicker.value;
        markDirty();
      });
      pHex.addEventListener('input', () => {
        if (/^#[0-9a-fA-F]{6}$/.test(pHex.value.trim())) {
          draft.identity.primaryColor = pHex.value.trim();
          pPicker.value = pHex.value.trim();
        }
        markDirty();
      });

      const sPicker = el('input', 'swp-pm-color-picker');
      sPicker.type = 'color';
      sPicker.value = sanitizeHex(draft.identity.secondaryColor, '#222427');
      sPicker.setAttribute('aria-label', 'Secondary branding color');
      sPicker.addEventListener('input', () => {
        draft.identity.secondaryColor = sPicker.value;
        markDirty();
      });

      colorRow.appendChild(pPicker);
      colorRow.appendChild(pHex);
      colorRow.appendChild(sPicker);
      colorsWrap.appendChild(colorRow);
      grid.appendChild(colorsWrap);
      body.appendChild(grid);

      // Type-specific fields subsection
      const typeDef = TYPE_BY_ID.get(draft.identity.profileType);
      if (typeDef && Array.isArray(typeDef.specificFields) && typeDef.specificFields.length > 0) {
        const sub = el('div', 'swp-pm-type-subsection');
        sub.appendChild(el('h4', 'swp-pm-subsection-title', `${typeDef.label} Attributes`));
        const tGrid = el('div', 'swp-pm-form-grid');
        typeDef.specificFields.forEach((f) => {
          tGrid.appendChild(makeEditorField(
            f.label,
            draft.typeSpecific[f.id] || '',
            (v) => { draft.typeSpecific[f.id] = v; },
            { id: `swp-pm-ts-${f.id}`, type: f.type, placeholder: f.placeholder || '', fullWidth: f.type === 'textarea' }
          ));
        });
        sub.appendChild(tGrid);
        body.appendChild(sub);
      }
      return;
    }

    if (secId === 'businessInfo') {
      body.appendChild(el('div', 'swp-pm-sec-banner', 'Operating structure, regional presence, public contact channels, and target markets.'));
      const grid = el('div', 'swp-pm-form-grid');
      const bi = draft.businessInfo;
      grid.appendChild(makeEditorField('Business Structure', bi.businessStructure, (v) => { bi.businessStructure = v; }, { id: 'swp-pm-f-businessStructure', placeholder: 'e.g. Sole Proprietorship, LLC, S-Corp' }));
      grid.appendChild(makeEditorField('Location', bi.location, (v) => { bi.location = v; }, { id: 'swp-pm-f-location', placeholder: 'City, State / Service region' }));
      grid.appendChild(makeEditorField('Website', bi.website, (v) => { bi.website = v; }, { id: 'swp-pm-f-website', placeholder: 'https://...' }));
      grid.appendChild(makeEditorField('Public Contact Details', bi.publicContactDetails, (v) => { bi.publicContactDetails = v; }, { id: 'swp-pm-f-publicContactDetails', placeholder: 'Public email or business inquiry desk' }));
      grid.appendChild(makeEditorField('Business Stage', bi.businessStage, (v) => { bi.businessStage = v; }, { id: 'swp-pm-f-businessStage', placeholder: 'e.g. Early Launch, Growth, Established' }));
      grid.appendChild(makeEditorField('Target Markets', bi.targetMarkets, (v) => { bi.targetMarkets = v; }, { id: 'swp-pm-f-targetMarkets', type: 'textarea', fullWidth: true, placeholder: 'Primary customer sectors, geographies, or client verticals...' }));
      body.appendChild(grid);
      return;
    }

    if (secId === 'servicesCapabilities') {
      body.appendChild(el('div', 'swp-pm-sec-banner', 'Services, technical capabilities, specializations, tooling, certifications, and supporting evidence IDs.'));
      const grid = el('div', 'swp-pm-form-grid');
      const sc = draft.servicesCapabilities;
      grid.appendChild(makeEditorField('Services', sc.services, (v) => { sc.services = v; }, { id: 'swp-pm-f-services', type: 'textarea', fullWidth: true, placeholder: 'Primary billable offerings and service lines...' }));
      grid.appendChild(makeEditorField('Technical Capabilities', sc.technicalCapabilities, (v) => { sc.technicalCapabilities = v; }, { id: 'swp-pm-f-technicalCapabilities', type: 'textarea', placeholder: 'Technical skills, engineering disciplines, workflows...' }));
      grid.appendChild(makeEditorField('Specializations', sc.specializations, (v) => { sc.specializations = v; }, { id: 'swp-pm-f-specializations', type: 'textarea', placeholder: 'Niche focus areas and differentiators...' }));
      grid.appendChild(makeEditorField('Equipment and Software', sc.equipmentAndSoftware, (v) => { sc.equipmentAndSoftware = v; }, { id: 'swp-pm-f-equipmentAndSoftware', placeholder: 'CAD/BIM suites, software stack, hardware...' }));
      grid.appendChild(makeEditorField('Certifications', sc.certifications, (v) => { sc.certifications = v; }, { id: 'swp-pm-f-certifications', placeholder: 'Licenses, compliance badges, credentials...' }));
      grid.appendChild(makeEditorField('Supporting Evidence References', sc.supportingEvidenceRefs, (v) => { sc.supportingEvidenceRefs = v; }, { id: 'swp-pm-f-supportingEvidenceRefs', fullWidth: true, placeholder: 'Reference IDs (e.g. file://..., asset-id) without copying raw files' }));
      body.appendChild(grid);
      return;
    }

    if (secId === 'objectives') {
      body.appendChild(el('div', 'swp-pm-sec-banner', 'Mission, vision, and near-to-long-term strategic direction for this identity.'));
      const grid = el('div', 'swp-pm-form-grid');
      const ob = draft.objectives;
      grid.appendChild(makeEditorField('Mission', ob.mission, (v) => { ob.mission = v; }, { id: 'swp-pm-f-mission', type: 'textarea', placeholder: 'Core purpose of this profile or entity...' }));
      grid.appendChild(makeEditorField('Vision', ob.vision, (v) => { ob.vision = v; }, { id: 'swp-pm-f-vision', type: 'textarea', placeholder: 'Long-term direction and target impact...' }));
      grid.appendChild(makeEditorField('Strategic Objectives', ob.strategicObjectives, (v) => { ob.strategicObjectives = v; }, { id: 'swp-pm-f-strategicObjectives', type: 'textarea', fullWidth: true, placeholder: 'Key positioning and operational objectives...' }));
      grid.appendChild(makeEditorField('Short-Term Goals', ob.shortTermGoals, (v) => { ob.shortTermGoals = v; }, { id: 'swp-pm-f-shortTermGoals', type: 'textarea', placeholder: '30–90 day priorities...' }));
      grid.appendChild(makeEditorField('Long-Term Goals', ob.longTermGoals, (v) => { ob.longTermGoals = v; }, { id: 'swp-pm-f-longTermGoals', type: 'textarea', placeholder: 'Annual and multi-year milestones...' }));
      body.appendChild(grid);
      return;
    }

    if (secId === 'teamPersonnel') {
      const banner = el('div', 'swp-pm-sec-banner');
      banner.appendChild(el('span', '', 'Reference-only link to Human Core (personnel records are never duplicated here).'));
      const hcBtn = el('button', 'swp-btn swp-btn-sm', 'Open Human Core');
      hcBtn.type = 'button';
      hcBtn.addEventListener('click', () => navigateToApp('human-core', 'Human Core'));
      banner.appendChild(hcBtn);
      body.appendChild(banner);

      const grid = el('div', 'swp-pm-form-grid');
      const tp = draft.teamPersonnel;
      grid.appendChild(makeEditorField('Team Member References (IDs)', tp.teamMemberRefs, (v) => { tp.teamMemberRefs = v; }, { id: 'swp-pm-f-teamMemberRefs', placeholder: 'Comma-separated Human Core IDs' }));
      grid.appendChild(makeEditorField('Human Core Relationship', tp.humanCoreRelationship, (v) => { tp.humanCoreRelationship = v; }, { id: 'swp-pm-f-humanCoreRelationship', placeholder: 'e.g. Owner / Principal / Linked Roster' }));
      grid.appendChild(makeEditorField('Roles', tp.roles, (v) => { tp.roles = v; }, { id: 'swp-pm-f-roles', type: 'textarea', placeholder: 'Key functional roles associated with this profile...' }));
      grid.appendChild(makeEditorField('Responsibilities', tp.responsibilities, (v) => { tp.responsibilities = v; }, { id: 'swp-pm-f-responsibilities', type: 'textarea', placeholder: 'Delivery, review, and sign-off responsibilities...' }));
      body.appendChild(grid);
      return;
    }

    if (secId === 'portfolioAssets') {
      const banner = el('div', 'swp-pm-sec-banner');
      banner.appendChild(el('span', '', 'Reference-only IDs linking Portfolio Site, Asset & Project Library, and Smart Sheets.'));
      const links = el('div', 'swp-pm-dir-actions');
      const b1 = el('button', 'swp-btn swp-btn-sm', 'Open Portfolio Site');
      b1.type = 'button';
      b1.addEventListener('click', () => navigateToApp('portfolio', 'Portfolio Site'));
      const b2 = el('button', 'swp-btn swp-btn-sm', 'Open Asset & Project Library');
      b2.type = 'button';
      b2.addEventListener('click', () => navigateToApp('slate-asset-project-library', 'Slate Asset & Project Library'));
      links.appendChild(b1);
      links.appendChild(b2);
      banner.appendChild(links);
      body.appendChild(banner);

      const grid = el('div', 'swp-pm-form-grid');
      const pa = draft.portfolioAssets;
      grid.appendChild(makeEditorField('Portfolio References (IDs)', pa.portfolioRefs, (v) => { pa.portfolioRefs = v; }, { id: 'swp-pm-f-portfolioRefs', placeholder: 'Portfolio collection or showcase IDs' }));
      grid.appendChild(makeEditorField('Project References (IDs)', pa.projectRefs, (v) => { pa.projectRefs = v; }, { id: 'swp-pm-f-projectRefs', placeholder: 'Smart Sheets / Project IDs' }));
      grid.appendChild(makeEditorField('Asset References (IDs)', pa.assetRefs, (v) => { pa.assetRefs = v; }, { id: 'swp-pm-f-assetRefs', placeholder: 'Asset & Project Library IDs' }));
      grid.appendChild(makeEditorField('Associated Applications', pa.associatedApplications, (v) => { pa.associatedApplications = v; }, { id: 'swp-pm-f-associatedApplications', placeholder: 'e.g. Slate Notes, Smart Sheets, Strategy Builder' }));
      body.appendChild(grid);
      return;
    }

    if (secId === 'documentsBranding') {
      const banner = el('div', 'swp-pm-sec-banner');
      banner.appendChild(el('span', '', 'Reference-only document IDs alongside brand tone and proposal preferences.'));
      const links = el('div', 'swp-pm-dir-actions');
      const b1 = el('button', 'swp-btn swp-btn-sm', 'Open Slate Notes');
      b1.type = 'button';
      b1.addEventListener('click', () => navigateToApp('slate-notes', 'Slate Notes'));
      const b2 = el('button', 'swp-btn swp-btn-sm', 'Open File Browser');
      b2.type = 'button';
      b2.addEventListener('click', () => navigateToApp('fileBrowser', 'File Browser'));
      links.appendChild(b1);
      links.appendChild(b2);
      banner.appendChild(links);
      body.appendChild(banner);

      const grid = el('div', 'swp-pm-form-grid');
      const db = draft.documentsBranding;
      grid.appendChild(makeEditorField('Document References (IDs)', db.documentRefs, (v) => { db.documentRefs = v; }, { id: 'swp-pm-f-documentRefs', fullWidth: true, placeholder: 'Slate Notes / File Browser document IDs (never copied)' }));
      grid.appendChild(makeEditorField('Brand Information', db.brandInformation, (v) => { db.brandInformation = v; }, { id: 'swp-pm-f-brandInformation', type: 'textarea', placeholder: 'Typography notes, visual guidelines, letterhead specs...' }));
      grid.appendChild(makeEditorField('Communication Style', db.communicationStyle, (v) => { db.communicationStyle = v; }, { id: 'swp-pm-f-communicationStyle', type: 'textarea', placeholder: 'Executive, concise technical, consultative...' }));
      grid.appendChild(makeEditorField('Proposal Preferences', db.proposalPreferences, (v) => { db.proposalPreferences = v; }, { id: 'swp-pm-f-proposalPreferences', type: 'textarea', fullWidth: true, placeholder: 'Default SOW structure, payment milestones, submittal format...' }));
      body.appendChild(grid);
      return;
    }

    if (secId === 'integrations') {
      const banner = el('div', 'swp-pm-sec-banner');
      banner.appendChild(el('span', '', 'Local integration readiness metadata only. API keys, tokens, and secrets are never stored in profile records.'));
      const secBtn = el('button', 'swp-btn swp-btn-sm', 'Settings → APIs');
      secBtn.type = 'button';
      secBtn.addEventListener('click', () => navigateToApp('settingsApis', 'Settings → APIs'));
      banner.appendChild(secBtn);
      body.appendChild(banner);

      const grid = el('div', 'swp-pm-form-grid');
      const ig = draft.integrations;
      grid.appendChild(makeEditorField('Available Providers', ig.availableProviders, (v) => { ig.availableProviders = v; }, { id: 'swp-pm-f-availableProviders', placeholder: 'e.g. Local API, Google Drive, Shopify' }));
      grid.appendChild(makeEditorField('Connection Status', ig.connectionStatus, (v) => { ig.connectionStatus = v; }, { id: 'swp-pm-f-connectionStatus', placeholder: 'Not configured (Local-only)' }));
      grid.appendChild(makeEditorField('Required Services', ig.requiredServices, (v) => { ig.requiredServices = v; }, { id: 'swp-pm-f-requiredServices', type: 'textarea', placeholder: 'Services required by this profile when online...' }));
      grid.appendChild(makeEditorField('Permissions and Readiness', ig.permissionsReadiness, (v) => { ig.permissionsReadiness = v; }, { id: 'swp-pm-f-permissionsReadiness', type: 'textarea', placeholder: 'Approval gates, read-only scopes, Data Steward policies...' }));
      body.appendChild(grid);
    }
  };

  // Main Workspace Renderer inside #workspace-pro-profiles-host
  const renderWorkspace = () => {
    const host = document.getElementById('workspace-pro-profiles-host');
    if (!host || host.hidden) return;

    const allProfiles = getProfiles({ includeArchived: true });
    const activeTargetId = getActiveTargetProfileId();

    const filtered = allProfiles.filter((p) => {
      if (uiState.statusFilter === 'active' && p.status === 'archived') return false;
      if (uiState.statusFilter === 'archived' && p.status !== 'archived') return false;
      if (uiState.typeFilter !== 'all' && p.identity.profileType !== uiState.typeFilter) return false;
      const q = uiState.searchQuery.trim().toLowerCase();
      if (q) {
        const hay = [
          p.id,
          p.identity.displayName,
          p.identity.brandName,
          p.identity.industry,
          p.identity.profileType,
          p.servicesCapabilities.services,
          p.servicesCapabilities.technicalCapabilities,
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const activeElementId = document.activeElement && host.contains(document.activeElement) ? document.activeElement.id : null;

    host.innerHTML = '';
    const layout = el('div', 'swp-pm-layout');

    // LEFT COLUMN: Profile Directory & Controls
    const dir = el('section', 'swp-pm-directory');
    dir.setAttribute('aria-label', 'Business profile directory');

    const dirHead = el('div', 'swp-pm-dir-head');
    const dirTop = el('div', 'swp-pm-dir-top');
    dirTop.appendChild(el('h2', 'swp-pm-dir-title', `Profiles (${filtered.length}/${allProfiles.length})`));

    const dirActions = el('div', 'swp-pm-dir-actions');
    const newBtn = el('button', 'swp-btn swp-btn-sm swp-btn-primary', '+ New');
    newBtn.type = 'button';
    newBtn.id = 'swp-pm-new-btn';
    newBtn.addEventListener('click', () => {
      uiState.dialog = { kind: 'create' };
      renderDialog();
    });

    const importBtn = el('button', 'swp-btn swp-btn-sm', 'Import');
    importBtn.type = 'button';
    importBtn.id = 'swp-pm-import-btn';
    importBtn.addEventListener('click', () => {
      uiState.dialog = { kind: 'import' };
      renderDialog();
    });

    const exportAllBtn = el('button', 'swp-btn swp-btn-sm', 'Export All');
    exportAllBtn.type = 'button';
    exportAllBtn.id = 'swp-pm-export-all-btn';
    exportAllBtn.addEventListener('click', () => {
      const ok = triggerDownloadJson('slate-business-profiles-local.json', buildExportPayload(null));
      uiState.feedbackText = ok ? 'Exported sanitized local profile catalog JSON.' : 'Export unavailable in this browser.';
      uiState.feedbackKind = ok ? 'saved' : 'error';
      renderWorkspace();
    });

    dirActions.appendChild(newBtn);
    dirActions.appendChild(importBtn);
    dirActions.appendChild(exportAllBtn);
    dirTop.appendChild(dirActions);
    dirHead.appendChild(dirTop);

    // Search input
    const searchWrap = el('div', 'swp-search');
    const searchIcon = createProfileSvg('compass', 14);
    searchIcon.setAttribute('class', 'swp-search-icon');
    const searchInput = el('input', 'swp-input');
    searchInput.id = 'swp-pm-search';
    searchInput.type = 'search';
    searchInput.placeholder = 'Search profiles, brand, capability...';
    searchInput.value = uiState.searchQuery;
    searchInput.addEventListener('input', () => {
      uiState.searchQuery = searchInput.value;
      renderWorkspace();
    });
    searchWrap.appendChild(searchIcon);
    searchWrap.appendChild(searchInput);
    dirHead.appendChild(searchWrap);

    // Type + Status Filters
    const filterRow = el('div', 'swp-pm-filter-row');
    const typeSel = el('select', 'swp-select');
    typeSel.id = 'swp-pm-type-filter';
    typeSel.setAttribute('aria-label', 'Filter profiles by type');
    const allTypeOpt = el('option', '', 'All Profile Types');
    allTypeOpt.value = 'all';
    typeSel.appendChild(allTypeOpt);
    PROFILE_TYPES.forEach((t) => {
      const o = el('option', '', t.label);
      o.value = t.id;
      if (uiState.typeFilter === t.id) o.selected = true;
      typeSel.appendChild(o);
    });
    typeSel.addEventListener('change', () => {
      uiState.typeFilter = typeSel.value;
      renderWorkspace();
    });
    filterRow.appendChild(typeSel);

    const statusTabs = el('div', 'swp-pm-status-tabs');
    statusTabs.setAttribute('role', 'group');
    statusTabs.setAttribute('aria-label', 'Filter profiles by status');
    [
      { id: 'active', label: 'Active' },
      { id: 'archived', label: 'Archived' },
      { id: 'all', label: 'All' },
    ].forEach((st) => {
      const sBtn = el('button', 'swp-pm-status-tab', st.label);
      sBtn.type = 'button';
      sBtn.dataset.statusFilter = st.id;
      sBtn.setAttribute('aria-pressed', String(uiState.statusFilter === st.id));
      sBtn.addEventListener('click', () => {
        uiState.statusFilter = st.id;
        renderWorkspace();
      });
      statusTabs.appendChild(sBtn);
    });
    filterRow.appendChild(statusTabs);
    dirHead.appendChild(filterRow);
    dir.appendChild(dirHead);

    // Directory List
    const list = el('div', 'swp-pm-list');
    if (filtered.length === 0) {
      const empty = el('div', 'swp-pm-list-empty');
      empty.appendChild(el('strong', '', 'No matching profiles'));
      empty.appendChild(el('span', '', 'Adjust search or filters to view profiles.'));
      const resetFilters = el('button', 'swp-btn swp-btn-sm', 'Reset Filters');
      resetFilters.type = 'button';
      resetFilters.addEventListener('click', () => {
        uiState.searchQuery = '';
        uiState.typeFilter = 'all';
        uiState.statusFilter = 'active';
        renderWorkspace();
      });
      empty.appendChild(resetFilters);
      list.appendChild(empty);
    } else {
      filtered.forEach((p) => {
        const isSelectedInEditor = p.id === uiState.selectedId;
        const isActiveTarget = p.id === activeTargetId;
        const statusInfo = getLocalConfigStatus(p);

        const item = el('div', 'swp-pm-item');
        item.dataset.profileItem = p.id;
        item.dataset.selected = String(isSelectedInEditor);
        item.tabIndex = 0;

        const selectThis = () => {
          if (uiState.selectedId !== p.id) {
            uiState.selectedId = p.id;
            loadDraftFromSelection();
            uiState.feedbackText = '';
            uiState.feedbackKind = 'neutral';
            renderWorkspace();
          }
        };
        item.addEventListener('click', (e) => {
          if (e.target && e.target.closest('button')) return;
          selectThis();
        });
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectThis();
          }
        });

        const top = el('div', 'swp-pm-item-top');
        const avatar = el('span', 'swp-pm-avatar');
        avatar.style.borderColor = p.identity.primaryColor;
        avatar.style.color = p.identity.primaryColor;
        avatar.appendChild(createProfileSvg(p.identity.localIcon, 15, p.identity.primaryColor));
        top.appendChild(avatar);

        const main = el('div', 'swp-pm-item-main');
        main.appendChild(el('div', 'swp-pm-item-name', p.identity.displayName));
        main.appendChild(el('div', 'swp-pm-item-type', p.identity.profileType));
        top.appendChild(main);
        item.appendChild(top);

        const foot = el('div', 'swp-pm-item-foot');
        const badges = el('div', 'swp-pm-item-badges');
        if (isActiveTarget) {
          badges.appendChild(el('span', 'swp-pm-tag swp-pm-tag-active', 'Active Context'));
        }
        if (p.status === 'archived') {
          badges.appendChild(el('span', 'swp-pm-tag swp-pm-tag-warn', 'Archived'));
        } else {
          badges.appendChild(el('span', 'swp-pm-tag', statusInfo.label));
        }
        foot.appendChild(badges);

        if (p.status !== 'archived' && !isActiveTarget) {
          const useBtn = el('button', 'swp-btn swp-btn-sm', 'Set Active');
          useBtn.type = 'button';
          useBtn.dataset.swpSetActive = p.id;
          useBtn.addEventListener('click', () => {
            setActiveTargetProfileId(p.id);
            uiState.feedbackText = `Selected "${p.identity.displayName}" as active workspace profile.`;
            uiState.feedbackKind = 'saved';
            renderWorkspace();
          });
          foot.appendChild(useBtn);
        }
        item.appendChild(foot);
        list.appendChild(item);
      });
    }
    dir.appendChild(list);
    layout.appendChild(dir);

    // RIGHT COLUMN: Profile Inspector & 8-Section Editor
    const insp = el('section', 'swp-pm-inspector');
    insp.setAttribute('aria-label', 'Business profile editor');

    if (!uiState.draft) {
      loadDraftFromSelection();
    }
    const draft = uiState.draft;
    if (draft) {
      const storedRecord = getProfileById(draft.id) || draft;
      const isTargetActive = draft.id === activeTargetId;
      const statusInfo = getLocalConfigStatus(storedRecord);

      const inspHead = el('div', 'swp-pm-insp-head');
      const ident = el('div', 'swp-pm-insp-ident');
      const lgAvatar = el('span', 'swp-pm-avatar swp-pm-avatar-lg');
      lgAvatar.style.borderColor = draft.identity.primaryColor;
      lgAvatar.style.color = draft.identity.primaryColor;
      lgAvatar.appendChild(createProfileSvg(draft.identity.localIcon, 20, draft.identity.primaryColor));
      ident.appendChild(lgAvatar);

      const titleWrap = el('div', 'swp-pm-insp-title-wrap');
      titleWrap.appendChild(el('h2', 'swp-pm-insp-title', draft.identity.displayName || 'Untitled Profile'));
      const meta = el('div', 'swp-pm-insp-meta');
      meta.appendChild(el('span', 'swp-pm-tag', draft.id));
      meta.appendChild(el('span', '', draft.identity.profileType));
      meta.appendChild(el(
        'span',
        `swp-pm-tag ${statusInfo.key === 'configured' ? 'swp-pm-tag-success' : (statusInfo.key === 'partial' || statusInfo.key === 'archived' ? 'swp-pm-tag-warn' : '')}`,
        statusInfo.label
      ));
      if (storedRecord.id === FALLBACK_PROFILE_ID) {
        meta.appendChild(el('span', 'swp-pm-tag', 'Career Engine Personal Profile Preserved'));
      }
      titleWrap.appendChild(meta);
      ident.appendChild(titleWrap);
      inspHead.appendChild(ident);

      const actions = el('div', 'swp-pm-insp-actions');
      if (storedRecord.status !== 'archived') {
        const activeBtn = el('button', `swp-btn swp-btn-sm${isTargetActive ? '' : ' swp-btn-primary'}`, isTargetActive ? 'Active in Context' : 'Set Active Profile');
        activeBtn.type = 'button';
        activeBtn.id = 'swp-pm-set-active-btn';
        activeBtn.disabled = isTargetActive;
        activeBtn.addEventListener('click', () => {
          setActiveTargetProfileId(storedRecord.id);
          uiState.feedbackText = `Selected "${storedRecord.identity.displayName}" as active Target Context profile.`;
          uiState.feedbackKind = 'saved';
          renderWorkspace();
        });
        actions.appendChild(activeBtn);
      }

      const dupBtn = el('button', 'swp-btn swp-btn-sm', 'Duplicate');
      dupBtn.type = 'button';
      dupBtn.id = 'swp-pm-duplicate-btn';
      dupBtn.addEventListener('click', () => {
        const res = duplicateProfile(storedRecord.id);
        if (res.ok) {
          uiState.selectedId = res.profile.id;
          uiState.statusFilter = 'active';
          loadDraftFromSelection();
          uiState.feedbackText = `Duplicated profile as "${res.profile.identity.displayName}".`;
          uiState.feedbackKind = 'saved';
          renderWorkspace();
        }
      });
      actions.appendChild(dupBtn);

      const exportBtn = el('button', 'swp-btn swp-btn-sm', 'Export JSON');
      exportBtn.type = 'button';
      exportBtn.id = 'swp-pm-export-one-btn';
      exportBtn.addEventListener('click', () => {
        const ok = triggerDownloadJson(`slate-profile-${storedRecord.id}.json`, buildExportPayload(storedRecord.id));
        uiState.feedbackText = ok ? `Exported ${storedRecord.id} JSON (sanitized).` : 'Export unavailable.';
        uiState.feedbackKind = ok ? 'saved' : 'error';
        renderWorkspace();
      });
      actions.appendChild(exportBtn);

      if (storedRecord.status === 'archived') {
        const restoreBtn = el('button', 'swp-btn swp-btn-sm swp-btn-primary', 'Restore');
        restoreBtn.type = 'button';
        restoreBtn.id = 'swp-pm-restore-btn';
        restoreBtn.addEventListener('click', () => {
          const res = restoreProfile(storedRecord.id);
          if (res.ok) {
            uiState.statusFilter = 'active';
            loadDraftFromSelection();
            uiState.feedbackText = `Restored "${storedRecord.identity.displayName}" to Active profiles.`;
            uiState.feedbackKind = 'saved';
            renderWorkspace();
          }
        });
        actions.appendChild(restoreBtn);

        if (!storedRecord.isSeeded && storedRecord.id !== FALLBACK_PROFILE_ID) {
          const delBtn = el('button', 'swp-btn swp-btn-sm swp-btn-danger', 'Delete Permanently');
          delBtn.type = 'button';
          delBtn.id = 'swp-pm-delete-btn';
          delBtn.addEventListener('click', () => {
            uiState.dialog = { kind: 'confirm-delete', profileId: storedRecord.id };
            renderDialog();
          });
          actions.appendChild(delBtn);
        }
      } else if (storedRecord.id !== FALLBACK_PROFILE_ID) {
        const archBtn = el('button', 'swp-btn swp-btn-sm', 'Archive');
        archBtn.type = 'button';
        archBtn.id = 'swp-pm-archive-btn';
        archBtn.addEventListener('click', () => {
          const res = archiveProfile(storedRecord.id);
          if (res.ok) {
            loadDraftFromSelection();
            uiState.feedbackText = `Archived "${storedRecord.identity.displayName}".`;
            uiState.feedbackKind = 'neutral';
            renderWorkspace();
          }
        });
        actions.appendChild(archBtn);
      }

      inspHead.appendChild(actions);
      insp.appendChild(inspHead);

      // 8-Section Tab Bar
      const tabsWrap = el('div', 'swp-pm-tabs-wrap');
      const tabsBar = el('div', 'swp-tabs');
      tabsBar.setAttribute('role', 'tablist');
      tabsBar.setAttribute('aria-label', 'Profile information sections');
      SECTIONS.forEach((sec) => {
        const tBtn = el('button', 'swp-tab', sec.label);
        tBtn.type = 'button';
        tBtn.role = 'tab';
        tBtn.dataset.swpProfileSection = sec.id;
        tBtn.setAttribute('aria-selected', String(uiState.activeSectionId === sec.id));
        tBtn.addEventListener('click', () => {
          uiState.activeSectionId = sec.id;
          renderWorkspace();
        });
        tabsBar.appendChild(tBtn);
      });
      tabsWrap.appendChild(tabsBar);
      insp.appendChild(tabsWrap);

      // Active Section Body
      const editorBody = el('div', 'swp-pm-editor-body');
      renderSectionEditorBody(editorBody, draft);
      insp.appendChild(editorBody);

      // Save Footer
      const foot = el('div', 'swp-pm-editor-foot');
      const saveMsg = el('p', 'swp-pm-save-msg');
      saveMsg.id = 'swp-pm-save-msg';
      saveMsg.setAttribute('role', 'status');
      if (uiState.feedbackText) {
        saveMsg.dataset.state = uiState.feedbackKind;
        saveMsg.textContent = uiState.feedbackText;
      } else if (storedRecord.updatedAt) {
        saveMsg.dataset.state = 'neutral';
        saveMsg.textContent = `Saved locally at ${formatTimestamp(storedRecord.updatedAt)}`;
      } else {
        saveMsg.dataset.state = 'neutral';
        saveMsg.textContent = 'Local metadata only · Unknown fields remain blank until edited.';
      }
      foot.appendChild(saveMsg);

      const footBtns = el('div', 'swp-pm-foot-btns');
      const discardBtn = el('button', 'swp-btn swp-btn-sm', 'Discard');
      discardBtn.type = 'button';
      discardBtn.id = 'swp-pm-discard-btn';
      discardBtn.disabled = !uiState.dirty;
      discardBtn.addEventListener('click', () => {
        loadDraftFromSelection();
        uiState.feedbackText = 'Reverted unsaved changes.';
        uiState.feedbackKind = 'neutral';
        renderWorkspace();
      });

      const saveBtn = el('button', 'swp-btn swp-btn-sm swp-btn-primary', 'Save Profile');
      saveBtn.type = 'button';
      saveBtn.id = 'swp-pm-save-btn';
      saveBtn.addEventListener('click', () => {
        const res = updateProfile(draft.id, draft);
        if (!res.ok) {
          uiState.feedbackText = res.error;
          uiState.feedbackKind = 'error';
          renderWorkspace();
          return;
        }
        loadDraftFromSelection();
        uiState.feedbackText = `Saved locally at ${formatTimestamp(res.profile.updatedAt)}`;
        uiState.feedbackKind = 'saved';
        renderWorkspace();
      });

      footBtns.appendChild(discardBtn);
      footBtns.appendChild(saveBtn);
      foot.appendChild(footBtns);
      insp.appendChild(foot);
    }

    layout.appendChild(insp);
    host.appendChild(layout);

    if (activeElementId) {
      const nextFocus = document.getElementById(activeElementId);
      if (nextFocus && typeof nextFocus.focus === 'function') {
        nextFocus.focus({ preventScroll: true });
      }
    }
  };

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && uiState.dialog) {
      closeDialog();
    }
  });

  window.__SWP_PROFILES__ = {
    getStorageKey: () => STORAGE_KEY,
    getProfileTypes: () => PROFILE_TYPES.map((t) => ({ ...t })),
    getSections: () => SECTIONS.map((s) => ({ ...s })),
    getProfiles,
    getProfileById,
    createProfile,
    updateProfile,
    duplicateProfile,
    archiveProfile,
    restoreProfile,
    deleteProfileConfirmed,
    getLocalConfigStatus,
    getPrimaryCapabilitiesPreview,
    validateImportPayload,
    commitImportedProfiles,
    buildExportPayload,
    renderWorkspace,
    renderQuickAccessCard,
    openProfileEditor,
    onChange: (fn) => {
      if (typeof fn === 'function') listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
})();
