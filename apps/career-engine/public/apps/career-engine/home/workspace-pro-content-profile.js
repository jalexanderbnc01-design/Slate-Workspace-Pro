(function (global) {
  'use strict';

  var PROFILE_STORAGE_KEY = 'workspace_pro_business_profiles_v1';
  var TARGET_CTX_KEY = 'workspace_pro_target_context_v1';
  var SETTINGS_KEY = 'settings-prototype-v1';
  var SETTINGS_APIS_KEY = 'settings-prototype-apis-v1';
  var SESSION_STORAGE_KEY = 'icc-v1';

  var DEPARTMENTS = [
    {
      id: 'command-center',
      label: 'COMMAND CENTER',
      apps: [
        { id: 'mainUi', label: 'Overview', kind: 'native' },
        { id: 'dataSteward', label: 'Data Steward', kind: 'native' },
        { id: 'aichat', label: 'AI Chat', kind: 'native' },
        { id: 'apps', label: 'Apps', kind: 'native' }
      ]
    },
    {
      id: 'productivity-knowledge',
      label: 'PRODUCTIVITY & KNOWLEDGE',
      apps: [
        { id: 'slate-regimen', label: 'Slate Regimen', kind: 'framed', src: '/frames/slate-regimen/index.html' },
        { id: 'slate-calendar', label: 'Slate Calendar', kind: 'framed', src: '/frames/slate-calendar/index.html' },
        { id: 'slate-notes', label: 'Slate Notes', kind: 'framed', src: '/frames/slate-notes/reader.html' },
        { id: 'notes', label: 'Notes', kind: 'native' },
        { id: 'slate-workspace', label: 'Slate Workspace', kind: 'framed', src: '/frames/slate-workspace/index.html' }
      ]
    },
    {
      id: 'business-development',
      label: 'BUSINESS DEVELOPMENT',
      apps: [
        { id: 'careerPlan', label: 'Business Plan', kind: 'native' },
        { id: 'arduplan', label: 'Strategy Builder', kind: 'framed', src: '/frames/arduplan/arduplan.html' },
        { id: 'jobs', label: 'Contracts & Opportunities', kind: 'native' },
        { id: 'clay', label: 'Relationship Management (RM)', kind: 'framed' },
        { id: 'matchScore', label: 'Match Score Matrix', kind: 'native' },
        { id: 'xcms', label: 'XELIME System', kind: 'native' },
        { id: 'accountBrief', label: 'Account Brief', kind: 'framed', src: '/apps/career-engine/account-brief/account-brief.html' }
      ]
    },
    {
      id: 'project-management',
      label: 'PROJECT MANAGEMENT',
      apps: [
        { id: 'smart-sheets', label: 'Smart Sheets', kind: 'framed', src: '/frames/smart-sheets/index.html' },
        { id: 'steps', label: 'Checklist Steps', kind: 'native' },
        { id: 'slate-asset-project-library', label: 'Slate Asset & Project Library', kind: 'framed', src: '/frames/slate-asset-project-library/index.html' }
      ]
    },
    {
      id: 'personnel-development',
      label: 'PERSONNEL & PROFESSIONAL DEVELOPMENT',
      apps: [
        { id: 'human-core', label: 'Human Core', kind: 'framed', src: '/frames/human-core/index.html' },
        { id: 'profile', label: 'Profile', kind: 'native' },
        { id: 'skills', label: 'Skills', kind: 'native' },
        { id: 'interview', label: 'Interview Workspace', kind: 'native' },
        { id: 'resume', label: 'Career Doc', kind: 'native' },
        { id: 'coverLetter', label: 'Cover Letter', kind: 'native' }
      ]
    },
    {
      id: 'commerce-communications',
      label: 'COMMERCE & COMMUNICATIONS',
      apps: [
        { id: 'shopify', label: 'E-Commerce', kind: 'hosted', src: '/frames/shopify-control/index.html' },
        { id: 'persona-messaging', label: 'Persona Messaging', kind: 'framed', src: '/frames/persona-messaging/index.html' },
        { id: 'portfolio', label: 'Portfolio Site', kind: 'native' }
      ]
    },
    {
      id: 'resources-data',
      label: 'RESOURCES & DATA',
      apps: [
        { id: 'fileBrowser', label: 'File Browser', kind: 'native' },
        { id: 'universal-preview', label: 'Slate Universal Preview', kind: 'framed', src: '/frames/universal-preview/index.html' },
        { id: 'dataMatrix', label: 'Data Matrix', kind: 'native' }
      ]
    },
    {
      id: 'legal-governance',
      label: 'LEGAL & GOVERNANCE',
      apps: [
        { id: 'lexstratum', label: 'LEXSTRATUM', kind: 'framed', src: '/frames/lexstratum/index.html' }
      ]
    },
    {
      id: 'systems-security',
      label: 'SYSTEMS & SECURITY',
      apps: [
        { id: 'slate-os', label: 'Slate OS', kind: 'framed', src: '/frames/slate-os/index.html' },
        { id: 'vpn-client-dashboard', label: 'Slate Security', kind: 'framed', src: '/frames/vpn-client-dashboard/index.html' },
        { id: 'settingsApis', label: 'Settings → APIs', kind: 'framed', src: '/apps/career-engine/settings-prototype.html' }
      ]
    }
  ];

  var DEFAULT_BUSINESS_PROFILES = [
    {
      id: 'personal-professional',
      displayName: 'Personal Professional Profile',
      profileType: 'Individual Professional',
      handle: 'workspace-pro · personal-professional',
      shortCode: 'PP'
    },
    {
      id: 'xelime',
      displayName: 'XELIME',
      profileType: 'Brand',
      handle: 'workspace-pro · xelime',
      shortCode: 'XL'
    },
    {
      id: 'ominex',
      displayName: 'Ominex',
      profileType: 'Business',
      handle: 'workspace-pro · ominex',
      shortCode: 'OX'
    },
    {
      id: 'slate',
      displayName: 'Slate',
      profileType: 'Software / Technology',
      handle: 'workspace-pro · slate',
      shortCode: 'SL'
    }
  ];

  function safeParse(raw, fallback) {
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function resolveActiveProfile() {
    var ctx = safeParse(safeGet(TARGET_CTX_KEY), {});
    var selectedId = ctx.selectedProfileId || 'personal-professional';
    var stored = safeParse(safeGet(PROFILE_STORAGE_KEY), null);
    var profiles = Array.isArray(stored && stored.profiles)
      ? stored.profiles
      : Array.isArray(stored)
        ? stored
        : DEFAULT_BUSINESS_PROFILES;

    var match = null;
    for (var i = 0; i < profiles.length; i++) {
      if (profiles[i] && profiles[i].id === selectedId) {
        match = profiles[i];
        break;
      }
    }
    if (!match) match = profiles[0] || DEFAULT_BUSINESS_PROFILES[0];
    var identity = match.identity || match;
    var displayName = identity.displayName || 'Workspace Pro Account';
    var profileType = identity.profileType || 'Workspace Profile';
    var words = displayName.trim().split(/\s+/);
    var initials = words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

    return {
      id: match.id || selectedId,
      displayName: displayName,
      profileType: profileType,
      description: identity.description || '',
      industry: identity.industry || '',
      brandName: identity.brandName || '',
      initials: initials || 'WP',
      handle: '@' + (match.id || 'workspace-pro') + ' · ' + profileType,
      subtitle: 'Workspace Pro · ' + profileType,
      source: stored ? 'localStorage:workspace_pro_business_profiles_v1' : 'contract:business-profiles.json'
    };
  }

  function safeGet(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function getConfiguredApisSummary() {
    var raw = safeParse(safeGet(SETTINGS_APIS_KEY), {});
    var ids = Object.keys(raw || {});
    var configured = ids.filter(function (id) {
      return raw[id] && (raw[id].configured || raw[id].status === 'configured' || raw[id].status === 'online');
    });
    return {
      totalTracked: ids.length,
      configuredCount: configured.length,
      configuredIds: configured,
      dataSourceStatus: configured.length ? 'local-configured-only' : 'not-connected'
    };
  }

  function getActiveProjectsFromWorkspace() {
    var vault = safeParse(safeGet('slate.assetvault.v13'), null);
    var rm = safeParse(safeGet('workspace_pro_relationship_management_v1'), null);
    var projects = [
      {
        code: 'PRJ-CORE',
        title: 'Slate Asset & Project Delivery',
        department: 'PROJECT MANAGEMENT',
        appId: 'slate-asset-project-library',
        ownerLabel: 'Active Workspace Track'
      },
      {
        code: 'PM-SHEETS',
        title: 'Smart Sheets & Execution Tracker',
        department: 'PROJECT MANAGEMENT',
        appId: 'smart-sheets',
        ownerLabel: 'Schedule & Deliverables'
      },
      {
        code: 'BD-OPP',
        title: 'Business Opportunities & RM',
        department: 'BUSINESS DEVELOPMENT',
        appId: 'jobs',
        ownerLabel: 'Contracts & Relationships'
      }
    ];

    if (vault && Array.isArray(vault.projects) && vault.projects.length) {
      projects = vault.projects.slice(0, 4).map(function (p, idx) {
        return {
          code: p.code || ('PRJ-' + String(idx + 1).padStart(2, '0')),
          title: p.name || p.title || ('Workspace Project ' + (idx + 1)),
          department: p.department || 'PROJECT MANAGEMENT',
          appId: 'slate-asset-project-library',
          ownerLabel: p.status || 'Synced from Asset Vault'
        };
      });
    } else if (rm && Array.isArray(rm.accounts) && rm.accounts.length) {
      projects[2].ownerLabel = rm.accounts.length + ' RM account(s) stored locally';
    }
    return projects;
  }

  var CONTENT_PROFILE = {
    schemaVersion: '1.0',
    brandName: 'Workspace Pro',
    departments: DEPARTMENTS,
    defaultBusinessProfiles: DEFAULT_BUSINESS_PROFILES,
    legacyTemplatesManifest: '/apps/career-engine/home/templates-legacy/README.json',
    shell: {
      workspaceName: 'Workspace Pro',
      brandInitial: 'W',
      topTabs: {
        mixed: 'Map / charts / grid',
        market: 'Business Intelligence',
        history: 'Activity History',
        compare: 'Business & Project Comparison'
      },
      favorites: [
        'Key Organizations',
        'Relationship Management',
        'Business Opportunities',
        'Saved CRM Workspaces'
      ],
      records: {
        all: 'Workspace Records',
        company: 'Organizations',
        people: 'Contacts & Personnel'
      },
      footer: {
        subAccounts: 'Organization Accounts',
        billing: 'Billing (Not Active)',
        availability: 'Professional Availability'
      }
    },
    atlas: {
      dashboardSubtitle: 'Workspace Record Registry · relationship intelligence · source quality',
      spatialTabLabel: 'Geographic & Project Intelligence',
      labTabLabel: 'Data Analysis',
      datasetAllLabel: 'Workspace Records',
      regionAllLabel: 'Department / Location Filter',
      sourcesTitle: 'Connected Data Sources',
      demoBadgeLabel: 'OPTIONAL SAMPLE DATA',
      footerNote: 'Optional demonstration dataset · no live external feed connected'
    },
    workHub: {
      title: 'Work Hub',
      assignmentsLabel: 'Work Assignments',
      organizationLabel: 'Organization Overview',
      projectsLabel: 'My Projects',
      archivedLabel: 'Archived Projects',
      accountLabel: 'Professional Account',
      performanceLabel: 'Work Performance',
      reviewSummaryLabel: 'Review Summary',
      progressLabel: 'Professional Progress',
      developmentLabel: 'Professional Development',
      trainingLabel: 'Training & Support',
      teamsLabel: 'Teams & Organizations',
      toolsLabel: 'Work Tools',
      driveLabel: 'Project Drive',
      libraryLabel: 'Knowledge Library',
      plannerLabel: 'Work Planner',
      ecosystemLabel: 'Work Ecosystem',
      shareUpdateLabel: 'Share Work Update',
      sessionsLabel: 'Work Sessions',
      activityFeedLabel: 'Workspace Activity Feed',
      updatesLabel: 'Project & industry updates'
    },
    nestedApps: {
      planner: { title: 'Project Planning Studio', newLabel: 'New Work Plan', builderLabel: 'Work Plan Builder', reviewLabel: 'Plan Review', previewLabel: 'Plan Preview', classificationLabel: 'Project Classification' },
      choice: { title: 'Decision Board', subtitle: 'Requirements & Options Survey' },
      essay: { title: 'Report to Presentation', importLabel: 'Paste report', resetLabel: 'Reset demonstration deck' },
      finals: { title: 'Project Review Guide', topicLabel: 'Training Topic', notesLabel: 'Reference Notes' },
      flash: { title: 'Professional Training Cards', promptLabel: 'Training Topic', answerLabel: 'Reference Notes' }
    },
    knowledgeBase: {
      rootTitle: 'Workspace Knowledge',
      folders: {
        root: 'Workspace Knowledge',
        standards: 'Standards & Playbooks',
        folder1: 'Project Standards',
        folder2: 'CAD & Design Specs',
        integrations: 'Integrations',
        documents: 'Documents',
        designStandards: 'Project & Design Standards',
        meetings: 'Meetings & Interviews'
      },
      module: {
        title: 'Work Assignments',
        resourcesLabel: 'Project resources',
        rubricLabel: 'Review criteria',
        guideLabel: 'Technical reference guides',
        statusLabel: 'Review status'
      },
      gallery: {
        title: 'Visual Asset References',
        favoritesLabel: 'Saved visual references'
      }
    },
    sessionsPanel: {
      defaultTitle: 'Meetings & Work Sessions',
      legacyTitle: 'Interview Command Center (Personnel & Professional Development)',
      newSession: 'New Work Session',
      preparation: 'Meeting Preparation',
      live: 'Live Session',
      technical: 'Technical Review',
      canvas: 'Workspace Canvas',
      response: 'Response',
      dateLabel: 'Session Date',
      summaryLabel: 'Session Summary',
      subjectLabel: 'Role or Subject',
      notebookLabel: 'Session Notebook'
    },
    resolveActiveProfile: resolveActiveProfile,
    getConfiguredApisSummary: getConfiguredApisSummary,
    getActiveProjectsFromWorkspace: getActiveProjectsFromWorkspace
  };

  global.WORKSPACE_PRO_CONTENT_PROFILE = CONTENT_PROFILE;
})(typeof window !== 'undefined' ? window : globalThis);
