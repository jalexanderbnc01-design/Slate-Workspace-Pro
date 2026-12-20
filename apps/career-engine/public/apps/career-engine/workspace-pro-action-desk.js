/* Slate Workspace Pro — Dynamic Business Action Desk (Phase UI-07)
 *
 * Connected live to workspace_pro_target_context_v1 via window.__SWP_TARGET_CONTEXT__.
 * - When Target Context activeMode === "employment", hides cleanly so the original
 *   Career Engine Action Desk runs untouched.
 * - For all 7 non-employment opportunity modes, renders collapsible business operations
 *   sections, truthful readiness statuses, destination links, Opportunity Packet
 *   structure preview, and verified local operations.
 */
(() => {
  const DESK_ID = 'workspace-pro-action-desk';
  const SECTION_STORAGE_KEY = 'workspace_pro_action_desk_sections_v1';

  const SECTIONS = [
    { id: 'active-context', label: 'Active Context', defaultExpanded: true },
    { id: 'opportunity-intelligence', label: 'Opportunity Intelligence', defaultExpanded: true },
    { id: 'strategy-planning', label: 'Strategy & Planning', defaultExpanded: true },
    { id: 'documents-proposals', label: 'Documents & Proposals', defaultExpanded: true },
    { id: 'opportunity-packet-preview', label: 'Opportunity Packet Preview', defaultExpanded: true },
    { id: 'financial-planning', label: 'Financial Planning', defaultExpanded: true },
    { id: 'project-execution', label: 'Project Execution', defaultExpanded: true },
    { id: 'ai-operations', label: 'AI Operations & Approvals', defaultExpanded: true },
    { id: 'storage-exports', label: 'Storage & Exports', defaultExpanded: true },
  ];

  const STATUS_LABELS = {
    'available-local': 'Available locally',
    'missing-context': 'Missing required info',
    'service-not-configured': 'Service not configured',
    'approval-required': 'Approval required',
    'planned-capability': 'Planned capability',
  };

  const MODE_META = {
    'business-contract': {
      titleField: 'contractTitle',
      orgField: 'customerOrOrganization',
      coreFields: ['customerOrOrganization', 'contractTitle', 'scopeOfWork', 'deliverables', 'estimatedValue'],
    },
    freelance: {
      titleField: 'projectTitle',
      orgField: 'client',
      coreFields: ['client', 'projectTitle', 'service', 'estimatedBudget', 'deliverables'],
    },
    'architecture-design': {
      titleField: 'projectName',
      orgField: 'clientOrOwner',
      coreFields: ['clientOrOwner', 'projectName', 'projectType', 'designDiscipline', 'deliverables'],
    },
    'business-development': {
      titleField: 'opportunityName',
      orgField: 'businessOrBrand',
      coreFields: ['businessOrBrand', 'opportunityName', 'targetMarket', 'objective'],
    },
    partnership: {
      titleField: 'partnershipTitle',
      orgField: 'partnerOrganization',
      coreFields: ['partnerOrganization', 'partnershipTitle', 'collaborationScope'],
    },
    'government-contract': {
      titleField: 'solicitationTitle',
      orgField: 'agencyName',
      coreFields: ['agencyName', 'solicitationTitle', 'naicsCode', 'bidDeadline'],
    },
    'internal-project': {
      titleField: 'initiativeName',
      orgField: 'owningDepartment',
      coreFields: ['initiativeName', 'owningDepartment', 'objective', 'targetMilestone'],
    },
  };

  const ACTION_DESCRIPTORS = [
    // BUSINESS CONTRACT (7)
    {
      id: 'bc-analyze-contract',
      label: 'Analyze Contract Opportunity',
      supportedModes: ['business-contract'],
      requiredFields: ['customerOrOrganization', 'contractTitle', 'scopeOfWork'],
      owningAppId: 'matchScore',
      owningAppLabel: 'Opportunity Analysis',
      category: 'opportunity-intelligence',
      requiredCapability: 'ai.contractAnalysis',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Contract fit, risk & capability gap summary',
    },
    {
      id: 'bc-research-client',
      label: 'Research Client',
      supportedModes: ['business-contract'],
      requiredFields: ['customerOrOrganization'],
      owningAppId: 'slate-notes',
      owningAppLabel: 'Slate Notes',
      category: 'opportunity-intelligence',
      requiredCapability: 'research.clientProfile',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Client organization & stakeholder dossier',
    },
    {
      id: 'bc-review-requirements',
      label: 'Review Requirements',
      supportedModes: ['business-contract'],
      requiredFields: ['contractTitle', 'contractRequirements'],
      owningAppId: 'lexstratum',
      owningAppLabel: 'LEXSTRATUM',
      category: 'strategy-planning',
      requiredCapability: 'steward.contractReview',
      baseStatus: 'approval-required',
      approvalRequired: true,
      expectedOutput: 'Reviewed contractual terms & SLA checklist',
    },
    {
      id: 'bc-generate-proposal',
      label: 'Generate Proposal',
      supportedModes: ['business-contract'],
      requiredFields: ['customerOrOrganization', 'contractTitle', 'scopeOfWork', 'deliverables'],
      owningAppId: 'careerPlan',
      owningAppLabel: 'Business Plan',
      category: 'documents-proposals',
      requiredCapability: 'docs.proposalGenerator',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Client-ready contract proposal draft',
    },
    {
      id: 'bc-prepare-sow',
      label: 'Prepare Scope of Work',
      supportedModes: ['business-contract'],
      requiredFields: ['contractTitle', 'scopeOfWork', 'deliverables'],
      owningAppId: 'slate-notes',
      owningAppLabel: 'Slate Notes',
      category: 'documents-proposals',
      requiredCapability: 'docs.sowBuilder',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Structured Scope of Work document',
    },
    {
      id: 'bc-estimate-costs',
      label: 'Estimate Contract Costs',
      supportedModes: ['business-contract'],
      requiredFields: ['contractTitle', 'estimatedValue', 'deliverables'],
      owningAppId: 'smart-sheets',
      owningAppLabel: 'Smart Sheets',
      category: 'financial-planning',
      requiredCapability: 'finance.costEstimator',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Line-item cost & margin worksheet',
    },
    {
      id: 'bc-create-execution-plan',
      label: 'Create Contract Execution Plan',
      supportedModes: ['business-contract'],
      requiredFields: ['contractTitle', 'deadline', 'deliverables'],
      owningAppId: 'slate-regimen',
      owningAppLabel: 'Slate Regimen',
      category: 'project-execution',
      requiredCapability: 'pm.executionPlan',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Phase breakdown & operational schedule',
    },

    // FREELANCE (5)
    {
      id: 'fl-analyze-brief',
      label: 'Analyze Client Brief',
      supportedModes: ['freelance'],
      requiredFields: ['client', 'projectTitle', 'projectRequirements'],
      owningAppId: 'matchScore',
      owningAppLabel: 'Opportunity Analysis',
      category: 'opportunity-intelligence',
      requiredCapability: 'ai.briefAnalysis',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Scope clarity & feasibility breakdown',
    },
    {
      id: 'fl-prepare-quote',
      label: 'Prepare Quote',
      supportedModes: ['freelance'],
      requiredFields: ['client', 'projectTitle', 'estimatedBudget'],
      owningAppId: 'smart-sheets',
      owningAppLabel: 'Smart Sheets',
      category: 'financial-planning',
      requiredCapability: 'finance.quoteBuilder',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Itemized freelance quote & payment schedule',
    },
    {
      id: 'fl-define-deliverables',
      label: 'Define Deliverables',
      supportedModes: ['freelance'],
      requiredFields: ['projectTitle', 'deliverables'],
      owningAppId: 'slate-asset-project-library',
      owningAppLabel: 'Slate Asset & Project Library',
      category: 'project-execution',
      requiredCapability: 'pm.deliverableRegistry',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Acceptance criteria & handoff checklist',
    },
    {
      id: 'fl-plan-schedule',
      label: 'Plan Project Schedule',
      supportedModes: ['freelance'],
      requiredFields: ['projectTitle', 'deadline'],
      owningAppId: 'slate-calendar',
      owningAppLabel: 'Slate Calendar',
      category: 'project-execution',
      requiredCapability: 'calendar.milestoneSync',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Sprint milestones & review dates',
    },
    {
      id: 'fl-draft-client-comm',
      label: 'Draft Client Communication',
      supportedModes: ['freelance'],
      requiredFields: ['client', 'projectTitle', 'service'],
      owningAppId: 'slate-notes',
      owningAppLabel: 'Slate Notes',
      category: 'documents-proposals',
      requiredCapability: 'ai.clientCommsDraft',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Kickoff summary & client response draft',
    },

    // ARCHITECTURE & DESIGN (6)
    {
      id: 'ad-review-requirements',
      label: 'Review Project Requirements',
      supportedModes: ['architecture-design'],
      requiredFields: ['clientOrOwner', 'projectName', 'projectRequirements'],
      owningAppId: 'lexstratum',
      owningAppLabel: 'LEXSTRATUM',
      category: 'strategy-planning',
      requiredCapability: 'steward.codeComplianceReview',
      baseStatus: 'approval-required',
      approvalRequired: true,
      expectedOutput: 'Code, zoning & technical requirement log',
    },
    {
      id: 'ad-create-design-brief',
      label: 'Create Design Brief',
      supportedModes: ['architecture-design'],
      requiredFields: ['projectName', 'projectType', 'designDiscipline'],
      owningAppId: 'slate-notes',
      owningAppLabel: 'Slate Notes',
      category: 'documents-proposals',
      requiredCapability: 'docs.designBriefGenerator',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Architectural & technical design brief',
    },
    {
      id: 'ad-assess-capabilities',
      label: 'Assess Design Capabilities',
      supportedModes: ['architecture-design'],
      requiredFields: ['designDiscipline', 'requiredSoftware'],
      owningAppId: 'slate-asset-project-library',
      owningAppLabel: 'Slate Asset & Project Library',
      category: 'opportunity-intelligence',
      requiredCapability: 'ai.capabilityAudit',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Toolchain & discipline readiness matrix',
    },
    {
      id: 'ad-prepare-design-scope',
      label: 'Prepare Design Scope',
      supportedModes: ['architecture-design'],
      requiredFields: ['projectName', 'projectPhase', 'deliverables'],
      owningAppId: 'careerPlan',
      owningAppLabel: 'Business Plan',
      category: 'documents-proposals',
      requiredCapability: 'docs.designScopeBuilder',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Phase-by-phase design scope matrix',
    },
    {
      id: 'ad-establish-milestones',
      label: 'Establish Project Milestones',
      supportedModes: ['architecture-design'],
      requiredFields: ['projectName', 'projectPhase', 'deliverables'],
      owningAppId: 'slate-calendar',
      owningAppLabel: 'Slate Calendar',
      category: 'project-execution',
      requiredCapability: 'calendar.phaseSchedule',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Submittal & permit review milestone schedule',
    },
    {
      id: 'ad-identify-software-resources',
      label: 'Identify Required Software and Resources',
      supportedModes: ['architecture-design'],
      requiredFields: ['requiredSoftware', 'location'],
      owningAppId: 'smart-sheets',
      owningAppLabel: 'Smart Sheets',
      category: 'financial-planning',
      requiredCapability: 'pm.resourceAllocation',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'CAD/BIM licensing & staffing estimate',
    },

    // BUSINESS DEVELOPMENT (5)
    {
      id: 'bd-analyze-market',
      label: 'Analyze Market Opportunity',
      supportedModes: ['business-development'],
      requiredFields: ['businessOrBrand', 'opportunityName', 'targetMarket'],
      owningAppId: 'matchScore',
      owningAppLabel: 'Opportunity Analysis',
      category: 'opportunity-intelligence',
      requiredCapability: 'ai.marketIntelligence',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Market sizing & positioning brief',
    },
    {
      id: 'bd-prepare-business-model',
      label: 'Prepare Business Model',
      supportedModes: ['business-development'],
      requiredFields: ['businessOrBrand', 'opportunityName', 'objective'],
      owningAppId: 'careerPlan',
      owningAppLabel: 'Business Plan',
      category: 'strategy-planning',
      requiredCapability: 'strategy.businessModelCanvas',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Revenue & delivery model outline',
    },
    {
      id: 'bd-develop-growth-strategy',
      label: 'Develop Growth Strategy',
      supportedModes: ['business-development'],
      requiredFields: ['opportunityName', 'industry', 'targetMarket', 'objective'],
      owningAppId: 'arduplan',
      owningAppLabel: 'Strategy Builder',
      category: 'strategy-planning',
      requiredCapability: 'ai.growthStrategy',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Go-to-market & pipeline expansion plan',
    },
    {
      id: 'bd-estimate-resources',
      label: 'Estimate Resource Requirements',
      supportedModes: ['business-development'],
      requiredFields: ['opportunityName', 'estimatedBudget'],
      owningAppId: 'smart-sheets',
      owningAppLabel: 'Smart Sheets',
      category: 'financial-planning',
      requiredCapability: 'finance.resourceBudget',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Budget & operational capacity forecast',
    },
    {
      id: 'bd-generate-plan',
      label: 'Generate Business Development Plan',
      supportedModes: ['business-development'],
      requiredFields: ['businessOrBrand', 'opportunityName', 'objective', 'targetMilestone'],
      owningAppId: 'careerPlan',
      owningAppLabel: 'Business Plan',
      category: 'documents-proposals',
      requiredCapability: 'docs.bdPlanGenerator',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Executive BD plan & outreach playbook',
    },

    // PARTNERSHIP (4)
    {
      id: 'pt-research-partner',
      label: 'Research Potential Partner',
      supportedModes: ['partnership'],
      requiredFields: ['partnerOrganization'],
      owningAppId: 'slate-notes',
      owningAppLabel: 'Slate Notes',
      category: 'opportunity-intelligence',
      requiredCapability: 'research.partnerProfile',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Partner capability & background profile',
    },
    {
      id: 'pt-assess-compatibility',
      label: 'Assess Strategic Compatibility',
      supportedModes: ['partnership'],
      requiredFields: ['partnerOrganization', 'partnershipTitle', 'collaborationScope'],
      owningAppId: 'arduplan',
      owningAppLabel: 'Strategy Builder',
      category: 'strategy-planning',
      requiredCapability: 'ai.compatibilityAssessment',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Alignment matrix & shared value summary',
    },
    {
      id: 'pt-prepare-proposal',
      label: 'Prepare Collaboration Proposal',
      supportedModes: ['partnership'],
      requiredFields: ['partnerOrganization', 'partnershipTitle', 'collaborationScope'],
      owningAppId: 'careerPlan',
      owningAppLabel: 'Business Plan',
      category: 'documents-proposals',
      requiredCapability: 'docs.collaborationProposal',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Joint collaboration & division-of-work brief',
    },
    {
      id: 'pt-review-governance',
      label: 'Review Governance Requirements',
      supportedModes: ['partnership'],
      requiredFields: ['partnershipTitle', 'commercialTerms'],
      owningAppId: 'lexstratum',
      owningAppLabel: 'LEXSTRATUM',
      category: 'strategy-planning',
      requiredCapability: 'steward.governanceReview',
      baseStatus: 'approval-required',
      approvalRequired: true,
      expectedOutput: 'NDA, IP & revenue governance checklist',
    },

    // GOVERNMENT CONTRACT (5)
    {
      id: 'gc-review-solicitation',
      label: 'Review Solicitation',
      supportedModes: ['government-contract'],
      requiredFields: ['agencyName', 'solicitationTitle'],
      owningAppId: 'jobs',
      owningAppLabel: 'Contracts & Opportunities',
      category: 'opportunity-intelligence',
      requiredCapability: 'ai.solicitationParser',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'RFP/RFQ requirement & evaluation summary',
    },
    {
      id: 'gc-assess-eligibility',
      label: 'Assess Eligibility',
      supportedModes: ['government-contract'],
      requiredFields: ['agencyName', 'naicsCode', 'complianceRequirements'],
      owningAppId: 'lexstratum',
      owningAppLabel: 'LEXSTRATUM',
      category: 'opportunity-intelligence',
      requiredCapability: 'steward.eligibilityCheck',
      baseStatus: 'approval-required',
      approvalRequired: true,
      expectedOutput: 'NAICS, SAM & set-aside qualification status',
    },
    {
      id: 'gc-review-compliance',
      label: 'Review Compliance Requirements',
      supportedModes: ['government-contract'],
      requiredFields: ['solicitationTitle', 'complianceRequirements'],
      owningAppId: 'lexstratum',
      owningAppLabel: 'LEXSTRATUM',
      category: 'strategy-planning',
      requiredCapability: 'steward.farComplianceReview',
      baseStatus: 'approval-required',
      approvalRequired: true,
      expectedOutput: 'Clearance, wage & bonding compliance log',
    },
    {
      id: 'gc-prepare-bid-checklist',
      label: 'Prepare Bid Checklist',
      supportedModes: ['government-contract'],
      requiredFields: ['solicitationTitle', 'bidDeadline'],
      owningAppId: 'slate-regimen',
      owningAppLabel: 'Slate Regimen',
      category: 'project-execution',
      requiredCapability: 'pm.bidChecklist',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Submission forms & deadline tracker',
    },
    {
      id: 'gc-develop-proposal-plan',
      label: 'Develop Proposal Plan',
      supportedModes: ['government-contract'],
      requiredFields: ['agencyName', 'solicitationTitle', 'bidDeadline'],
      owningAppId: 'careerPlan',
      owningAppLabel: 'Business Plan',
      category: 'documents-proposals',
      requiredCapability: 'docs.govProposalPlan',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Volume outline & technical response schedule',
    },

    // INTERNAL PROJECT (5)
    {
      id: 'ip-analyze-objective',
      label: 'Analyze Project Objective',
      supportedModes: ['internal-project'],
      requiredFields: ['initiativeName', 'objective'],
      owningAppId: 'matchScore',
      owningAppLabel: 'Opportunity Analysis',
      category: 'opportunity-intelligence',
      requiredCapability: 'ai.objectiveAnalysis',
      baseStatus: 'service-not-configured',
      approvalRequired: false,
      expectedOutput: 'Operational benefit & scope alignment brief',
    },
    {
      id: 'ip-create-execution-plan',
      label: 'Create Execution Plan',
      supportedModes: ['internal-project'],
      requiredFields: ['initiativeName', 'owningDepartment', 'objective'],
      owningAppId: 'slate-regimen',
      owningAppLabel: 'Slate Regimen',
      category: 'project-execution',
      requiredCapability: 'pm.internalExecutionPlan',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Department task sequence & owners',
    },
    {
      id: 'ip-define-milestones',
      label: 'Define Milestones',
      supportedModes: ['internal-project'],
      requiredFields: ['initiativeName', 'targetMilestone'],
      owningAppId: 'slate-calendar',
      owningAppLabel: 'Slate Calendar',
      category: 'project-execution',
      requiredCapability: 'calendar.internalMilestones',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Target checkpoint dates & review gates',
    },
    {
      id: 'ip-identify-dependencies',
      label: 'Identify Dependencies',
      supportedModes: ['internal-project'],
      requiredFields: ['initiativeName', 'dependenciesAndNotes'],
      owningAppId: 'smart-sheets',
      owningAppLabel: 'Smart Sheets',
      category: 'strategy-planning',
      requiredCapability: 'pm.dependencyMatrix',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Cross-team blocker & asset dependency map',
    },
    {
      id: 'ip-prepare-resource-plan',
      label: 'Prepare Resource Plan',
      supportedModes: ['internal-project'],
      requiredFields: ['owningDepartment', 'priority'],
      owningAppId: 'slate-asset-project-library',
      owningAppLabel: 'Slate Asset & Project Library',
      category: 'financial-planning',
      requiredCapability: 'pm.internalResourcePlan',
      baseStatus: 'planned-capability',
      approvalRequired: false,
      expectedOutput: 'Internal tooling & asset allocation table',
    },
  ];

  const PACKET_TEMPLATES = {
    'business-contract': [
      'Opportunity summary',
      'Client research',
      'Requirements analysis',
      'Capability statement',
      'Proposal',
      'Scope of work',
      'Cost estimate',
      'Schedule',
      'Risk assessment',
    ],
    freelance: [
      'Client brief summary',
      'Quote & rate breakdown',
      'Deliverables schedule',
      'Project timeline',
      'Client kickoff note',
    ],
    'architecture-design': [
      'Design brief',
      'Site & code requirements matrix',
      'Software & CAD/BIM capability plan',
      'Phase scope of services',
      'Submittal & milestone schedule',
    ],
    'business-development': [
      'Market opportunity brief',
      'Business model outline',
      'Growth strategy playbook',
      'Budget & resource forecast',
      'BD execution plan',
    ],
    partnership: [
      'Partner organization dossier',
      'Strategic compatibility assessment',
      'Collaboration proposal',
      'Governance & commercial terms checklist',
    ],
    'government-contract': [
      'Solicitation summary',
      'Eligibility & NAICS verification',
      'Compliance & clearance checklist',
      'Bid submission checklist',
      'Proposal volume plan',
    ],
    'internal-project': [
      'Initiative charter & objective',
      'Department execution plan',
      'Milestone schedule',
      'Dependency matrix',
      'Resource allocation plan',
    ],
  };

  const loadSectionState = () => {
    const defaults = {};
    SECTIONS.forEach((s) => {
      defaults[s.id] = s.defaultExpanded !== false;
    });
    try {
      const raw = window.localStorage ? window.localStorage.getItem(SECTION_STORAGE_KEY) : null;
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        SECTIONS.forEach((s) => {
          if (typeof parsed[s.id] === 'boolean') {
            defaults[s.id] = parsed[s.id];
          }
        });
      }
    } catch {
      // Ignore storage access or parse errors.
    }
    return defaults;
  };

  const saveSectionState = (map) => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(SECTION_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota or security restrictions.
    }
  };

  const uiState = {
    expandedSections: loadSectionState(),
    feedbackMessage: '',
    feedbackMode: '',
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  const createChevronSvg = (expanded) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', '12');
    svg.setAttribute('height', '12');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', expanded ? 'M3.5 6l4.5 4.5L12.5 6' : 'M6 3.5l4.5 4.5L6 12.5');
    svg.appendChild(path);
    return svg;
  };

  const getContextApi = () => window.__SWP_TARGET_CONTEXT__ || null;
  const getShellApi = () => window.__SWP_SHELL__ || null;

  const formatTime = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return iso;
    }
  };

  const buildFieldLabelMap = (modeDef) => {
    const map = new Map();
    if (modeDef && Array.isArray(modeDef.fields)) {
      modeDef.fields.forEach((f) => map.set(f.id, f.label));
    }
    return map;
  };

  const evaluateActionReadiness = (descriptor, modeValues, fieldLabelMap) => {
    const missingIds = (descriptor.requiredFields || []).filter((fid) => {
      const val = modeValues && typeof modeValues[fid] === 'string' ? modeValues[fid].trim() : '';
      return !val;
    });
    const missingLabels = missingIds.map((fid) => fieldLabelMap.get(fid) || fid);
    const effectiveStatus = missingIds.length > 0 ? 'missing-context' : descriptor.baseStatus;
    return {
      ...descriptor,
      missingIds,
      missingLabels,
      effectiveStatus,
      statusLabel: STATUS_LABELS[effectiveStatus] || effectiveStatus,
      executable: effectiveStatus === 'available-local',
    };
  };

  const getEvaluatedActionsForMode = (modeId, snapshot) => {
    const tc = getContextApi();
    const modes = tc ? tc.getOpportunityModes() : [];
    const modeDef = modes.find((m) => m.id === modeId) || { id: modeId, label: modeId, fields: [] };
    const fieldLabelMap = buildFieldLabelMap(modeDef);
    const modeValues = (snapshot && snapshot.modes && snapshot.modes[modeId]) || {};
    return ACTION_DESCRIPTORS
      .filter((a) => a.supportedModes.includes(modeId))
      .map((a) => evaluateActionReadiness(a, modeValues, fieldLabelMap));
  };

  const navigateToApp = (appId, appLabel) => {
    const shell = getShellApi();
    if (!shell || typeof shell.activateApp !== 'function') return;
    shell.activateApp(appId, { scrollIntoView: true });
    if (typeof shell.recordActivity === 'function') {
      shell.recordActivity('navigation', `Navigated to ${appLabel} from Action Desk (view only)`, appId);
    }
  };

  const exportSanitizedContextJson = (snapshot, modeDef, profileObj, evaluatedActions) => {
    const modeValues = (snapshot.modes && snapshot.modes[modeDef.id]) || {};
    const sanitizedFields = {};
    (modeDef.fields || []).forEach((f) => {
      const val = typeof modeValues[f.id] === 'string' ? modeValues[f.id].trim() : '';
      if (val) sanitizedFields[f.id] = val;
    });

    const payload = {
      schema: 'slate-workspace-pro.target-context-export.v1',
      exportedAt: new Date().toISOString(),
      localOnly: true,
      note: 'Sanitized non-sensitive local Target Context snapshot (Employment credentials and API keys excluded).',
      profile: {
        id: profileObj.id,
        label: `${profileObj.label} (Local)`,
        profileType: profileObj.profileType || '',
      },
      opportunityMode: {
        id: modeDef.id,
        label: modeDef.label,
      },
      fields: sanitizedFields,
      actionReadiness: evaluatedActions.map((a) => ({
        id: a.id,
        label: a.label,
        owningApp: a.owningAppLabel,
        status: a.effectiveStatus,
        missingFields: a.missingLabels,
      })),
      expectedPacketDeliverables: PACKET_TEMPLATES[modeDef.id] || [],
    };

    const filename = `slate-context-${profileObj.id}-${modeDef.id}.json`;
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
      uiState.feedbackMessage = `Exported ${filename}`;
      uiState.feedbackMode = modeDef.id;
      const shell = getShellApi();
      if (shell && typeof shell.recordActivity === 'function') {
        shell.recordActivity('export', `Exported local context snapshot (${filename})`, null);
      }
    } catch {
      uiState.feedbackMessage = 'Local JSON download unavailable in this environment.';
      uiState.feedbackMode = modeDef.id;
    }
    const aside = document.querySelector('aside.ce-panel-right');
    if (aside) render(aside);
  };

  const renderSectionWrapper = (sectionDef, countText, buildBodyFn) => {
    const isExpanded = uiState.expandedSections[sectionDef.id] !== false;
    const section = el('section', 'swp-ad-section');
    section.dataset.swpAdSection = sectionDef.id;

    const btn = el('button', 'swp-ad-section-toggle');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', String(isExpanded));
    btn.dataset.swpAdSectionToggle = sectionDef.id;

    const heading = el('span', 'swp-ad-section-heading');
    heading.appendChild(createChevronSvg(isExpanded));
    heading.appendChild(el('span', 'swp-ad-section-title', sectionDef.label));

    btn.appendChild(heading);
    if (countText) {
      btn.appendChild(el('span', 'swp-ad-section-count', countText));
    }

    const body = el('div', 'swp-ad-section-body');
    body.hidden = !isExpanded;
    body.id = `swp-ad-sec-body-${sectionDef.id}`;
    btn.setAttribute('aria-controls', body.id);

    btn.addEventListener('click', () => {
      const next = !(uiState.expandedSections[sectionDef.id] !== false);
      uiState.expandedSections[sectionDef.id] = next;
      saveSectionState(uiState.expandedSections);
      btn.setAttribute('aria-expanded', String(next));
      body.hidden = !next;
      const oldSvg = heading.querySelector('svg');
      if (oldSvg) heading.replaceChild(createChevronSvg(next), oldSvg);
    });

    buildBodyFn(body);
    section.appendChild(btn);
    section.appendChild(body);
    return section;
  };

  const renderActionItem = (action) => {
    const item = el('div', 'swp-ad-action-item');
    item.dataset.swpAdAction = action.id;
    item.dataset.swpAdStatus = action.effectiveStatus;

    const top = el('div', 'swp-ad-action-top');
    top.appendChild(el('h4', 'swp-ad-action-title', action.label));
    const badge = el('span', 'swp-ad-status-tag', action.statusLabel);
    badge.dataset.status = action.effectiveStatus;
    top.appendChild(badge);
    item.appendChild(top);

    const meta = el('p', 'swp-ad-action-meta', `${action.owningAppLabel} · ${action.expectedOutput}`);
    item.appendChild(meta);

    if (action.missingLabels.length > 0) {
      item.appendChild(el('p', 'swp-ad-action-req', `Missing: ${action.missingLabels.join(', ')}`));
    } else if (action.approvalRequired) {
      item.appendChild(el('p', 'swp-ad-note', 'Requires Data Steward approval before execution.'));
    }

    const controls = el('div', 'swp-ad-action-controls');
    const primaryBtn = el('button', 'swp-ad-btn', action.label);
    primaryBtn.type = 'button';
    primaryBtn.disabled = true;
    primaryBtn.setAttribute('aria-disabled', 'true');
    primaryBtn.dataset.swpAdDisabledAction = action.id;
    primaryBtn.title = `${action.statusLabel} (${action.requiredCapability})`;
    controls.appendChild(primaryBtn);

    if (action.owningAppId) {
      const navBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', `Open ${action.owningAppLabel}`);
      navBtn.type = 'button';
      navBtn.dataset.swpAdNavTarget = action.owningAppId;
      navBtn.title = `Open ${action.owningAppLabel} (navigation only; no context transferred)`;
      navBtn.addEventListener('click', () => navigateToApp(action.owningAppId, action.owningAppLabel));
      controls.appendChild(navBtn);
    }

    item.appendChild(controls);
    return item;
  };

  const render = (aside) => {
    if (!aside) return;
    const tc = getContextApi();
    if (!tc) return;

    const snapshot = tc.getStateSnapshot();
    const activeMode = snapshot.activeMode || 'employment';

    let desk = aside.querySelector(`#${DESK_ID}`);
    if (activeMode === 'employment') {
      if (desk) desk.hidden = true;
      return;
    }

    if (!desk) {
      desk = el('div');
      desk.id = DESK_ID;
      desk.setAttribute('role', 'region');
      desk.setAttribute('aria-label', 'Business Operations Action Desk');
      const header = aside.querySelector('.ce-panel-header');
      if (header) {
        header.insertAdjacentElement('afterend', desk);
      } else {
        aside.appendChild(desk);
      }
    }
    desk.hidden = false;

    const modes = tc.getOpportunityModes();
    const profiles = tc.getProfiles();
    const modeDef = modes.find((m) => m.id === activeMode) || { id: activeMode, label: activeMode, fields: [] };
    const profileObj = profiles.find((p) => p.id === snapshot.selectedProfileId) || profiles[0] || { id: 'personal-professional', label: 'Personal Professional Profile' };
    const modeValues = (snapshot.modes && snapshot.modes[activeMode]) || {};
    const modeMeta = MODE_META[activeMode] || { titleField: '', orgField: '', coreFields: [] };
    const fieldLabelMap = buildFieldLabelMap(modeDef);

    const oppTitle = modeMeta.titleField && typeof modeValues[modeMeta.titleField] === 'string'
      ? modeValues[modeMeta.titleField].trim()
      : '';
    const clientOrg = modeMeta.orgField && typeof modeValues[modeMeta.orgField] === 'string'
      ? modeValues[modeMeta.orgField].trim()
      : '';
    const savedAt = snapshot.savedAtByMode && snapshot.savedAtByMode[activeMode] ? snapshot.savedAtByMode[activeMode] : null;
    const enteredCount = (modeDef.fields || []).filter((f) => typeof modeValues[f.id] === 'string' && modeValues[f.id].trim().length > 0).length;
    const totalFields = (modeDef.fields || []).length;
    const missingCoreLabels = (modeMeta.coreFields || [])
      .filter((fid) => !(typeof modeValues[fid] === 'string' && modeValues[fid].trim().length > 0))
      .map((fid) => fieldLabelMap.get(fid) || fid);

    const evaluatedActions = getEvaluatedActionsForMode(activeMode, snapshot);
    const packetDeliverables = PACKET_TEMPLATES[activeMode] || [];

    const activeInDesk = desk.contains(document.activeElement) ? document.activeElement : null;
    const focusSelector = activeInDesk
      ? (activeInDesk.dataset.swpAdLocalAction
          ? `[data-swp-ad-local-action="${activeInDesk.dataset.swpAdLocalAction}"]`
          : activeInDesk.dataset.swpAdToggleAll
            ? '[data-swp-ad-toggle-all="true"]'
            : activeInDesk.dataset.swpAdSectionToggle
              ? `[data-swp-ad-section-toggle="${activeInDesk.dataset.swpAdSectionToggle}"]`
              : null)
      : null;

    desk.dataset.swpAdMode = activeMode;
    desk.dataset.swpAdProfile = profileObj.id;
    desk.innerHTML = '';

    // Compact toolbar with mode identity and expand/collapse-all controls
    const toolbar = el('div', 'swp-ad-toolbar');
    toolbar.appendChild(el('span', 'swp-ad-toolbar-meta', `${modeDef.label} · ${evaluatedActions.length} mode actions`));
    const tbActions = el('div', 'swp-ad-toolbar-actions');
    const allOpen = SECTIONS.every((s) => uiState.expandedSections[s.id] !== false);
    const toggleAllBtn = el('button', 'swp-ad-mini-btn', allOpen ? 'Collapse Groups' : 'Expand Groups');
    toggleAllBtn.type = 'button';
    toggleAllBtn.dataset.swpAdToggleAll = 'true';
    toggleAllBtn.addEventListener('click', () => {
      const next = !allOpen;
      SECTIONS.forEach((s) => {
        uiState.expandedSections[s.id] = next;
      });
      saveSectionState(uiState.expandedSections);
      render(aside);
    });
    tbActions.appendChild(toggleAllBtn);
    toolbar.appendChild(tbActions);
    desk.appendChild(toolbar);

    const sectionsWrap = el('div', 'swp-ad-sections');

    // 1. Active Context
    sectionsWrap.appendChild(renderSectionWrapper(
      SECTIONS[0],
      `${enteredCount}/${totalFields}`,
      (body) => {
        const kv = el('div', 'swp-ad-kv-list');
        const addKv = (label, value, isEmpty = false) => {
          const row = el('div', 'swp-ad-kv-row');
          row.appendChild(el('span', 'swp-ad-kv-label', label));
          const valEl = el('span', 'swp-ad-kv-value', value);
          if (isEmpty) valEl.dataset.empty = 'true';
          row.appendChild(valEl);
          kv.appendChild(row);
        };
        addKv('Mode', modeDef.label, false);
        addKv('Profile', `${profileObj.label} (Local)`, false);
        addKv('Opportunity', oppTitle || 'Not entered', !oppTitle);
        addKv('Client / Org', clientOrg || 'Not entered', !clientOrg);
        addKv(
          'Save Status',
          savedAt
            ? `Saved locally at ${formatTime(savedAt)}`
            : (enteredCount > 0 ? 'Stored locally (unsaved checkpoint)' : 'No context entered'),
          !savedAt
        );
        body.appendChild(kv);

        if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.renderQuickAccessCard === 'function') {
          window.__SWP_PROFILES__.renderQuickAccessCard(body, {
            profileId: profileObj.id,
            compactTitle: 'Active Profile',
            slotId: 'action-desk',
          });
        }

        const missingBox = el('div', 'swp-ad-missing-box');
        const mh = el('div', 'swp-ad-missing-header');
        mh.appendChild(el('span', '', 'Required Context Check'));
        mh.appendChild(el('span', '', `${modeMeta.coreFields.length - missingCoreLabels.length}/${modeMeta.coreFields.length} core fields`));
        missingBox.appendChild(mh);

        const mText = el('p', 'swp-ad-missing-list');
        if (missingCoreLabels.length > 0) {
          mText.textContent = `Missing: ${missingCoreLabels.join(', ')}`;
        } else {
          mText.dataset.complete = 'true';
          mText.textContent = `Core ${modeDef.label} fields populated locally.`;
        }
        missingBox.appendChild(mText);

        const editBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', 'Inspect / Edit Target Context');
        editBtn.type = 'button';
        editBtn.dataset.swpAdInspectContext = 'true';
        editBtn.addEventListener('click', () => {
          const shell = getShellApi();
          if (shell && typeof shell.setPanelOpen === 'function') {
            shell.setPanelOpen('left', true);
          }
          const leftSel = document.getElementById('swp-tc-opportunity-mode');
          if (leftSel && typeof leftSel.focus === 'function') leftSel.focus();
        });
        missingBox.appendChild(editBtn);
        body.appendChild(missingBox);
      }
    ));

    // Action category sections: Opportunity Intelligence, Strategy & Planning, Documents & Proposals
    [SECTIONS[1], SECTIONS[2], SECTIONS[3]].forEach((secDef) => {
      const secActions = evaluatedActions.filter((a) => a.category === secDef.id);
      sectionsWrap.appendChild(renderSectionWrapper(
        secDef,
        `${secActions.length}`,
        (body) => {
          if (secActions.length === 0) {
            body.appendChild(el('p', 'swp-ad-note', `No ${secDef.label.toLowerCase()} actions defined for ${modeDef.label}.`));
            return;
          }
          const list = el('div', 'swp-ad-action-list');
          secActions.forEach((a) => list.appendChild(renderActionItem(a)));
          body.appendChild(list);

          if (secDef.id === 'opportunity-intelligence') {
            const links = el('div', 'swp-ad-manual-links');
            links.appendChild(el('p', 'swp-ad-note', 'Manual analysis workspace & related apps (navigation only):'));
            const linkRow = el('div', 'swp-ad-action-controls');
            const OA_LINKS = [
              ['matchScore', 'Opportunity Analysis'],
              ['careerPlan', 'Business Plan'],
              ['arduplan', 'Strategy Builder'],
              ['jobs', 'Contracts & Opportunities'],
              ['slate-notes', 'Slate Notes'],
              ['lexstratum', 'LEXSTRATUM'],
              ['smart-sheets', 'Smart Sheets'],
            ];
            OA_LINKS.forEach(([appId, label]) => {
              const b = el('button', 'swp-ad-btn swp-ad-btn-nav', `Open ${label}`);
              b.type = 'button';
              b.dataset.swpAdNavTarget = appId;
              b.title = `Open ${label} (navigation only; no context transferred)`;
              b.addEventListener('click', () => navigateToApp(appId, label));
              linkRow.appendChild(b);
            });
            links.appendChild(linkRow);
            body.appendChild(links);
          }
        }
      ));
    });

    // Opportunity Packet Preview
    sectionsWrap.appendChild(renderSectionWrapper(
      SECTIONS[4],
      `${packetDeliverables.length} items`,
      (body) => {
        const list = el('ul', 'swp-ad-packet-list');
        packetDeliverables.forEach((docName) => {
          const li = el('li', 'swp-ad-packet-item');
          li.appendChild(el('span', '', docName));
          li.appendChild(el('span', 'swp-ad-packet-status', 'Not generated'));
          list.appendChild(li);
        });
        body.appendChild(list);
        body.appendChild(el('p', 'swp-ad-note', `Packet blueprint for ${modeDef.label}. AI packet generation is not configured — use the local manual builder.`));

        const pktControls = el('div', 'swp-ad-action-controls');
        const openPktBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', 'Open Packet Builder');
        openPktBtn.type = 'button';
        openPktBtn.dataset.swpAdNavTarget = 'resume';
        openPktBtn.title = 'Open Document Studio → Document Studio (local manual packet builder)';
        openPktBtn.addEventListener('click', () => {
          const shell = getShellApi();
          if (shell && typeof shell.setDocumentStudioSubview === 'function') {
            shell.setDocumentStudioSubview('document-studio');
          } else if (shell && typeof shell.activateApp === 'function') {
            shell.activateApp('resume', { scrollIntoView: true });
          }
        });
        const createPktBtn = el('button', 'swp-ad-btn', 'Create Local Packet Draft');
        createPktBtn.type = 'button';
        createPktBtn.dataset.swpAdLocalAction = 'create-packet-draft';
        createPktBtn.title = 'Create a local packet draft from the active Target Context mode (explicit confirmation in builder)';
        createPktBtn.addEventListener('click', () => {
          if (window.__SWP_PACKET_BUILDER__ && typeof window.__SWP_PACKET_BUILDER__.requestCreateFromContext === 'function') {
            window.__SWP_PACKET_BUILDER__.requestCreateFromContext();
          } else {
            navigateToApp('resume', 'Document Studio');
          }
        });
        pktControls.appendChild(openPktBtn);
        pktControls.appendChild(createPktBtn);
        body.appendChild(pktControls);

        // Opportunity management local actions (Phase UI-11)
        const oppNote = el('p', 'swp-ad-note', 'Opportunity records live in Contracts & Opportunities → Business Opportunities. These are local navigation/creation actions only.');
        body.appendChild(oppNote);
        const oppControls = el('div', 'swp-ad-action-controls');
        const mkOppBtn = (label, fn, title, primary = false) => {
          const b = el('button', `swp-ad-btn${primary ? ' swp-ad-btn-nav' : ''}`, label);
          b.type = 'button';
          b.title = title || label;
          b.addEventListener('click', fn);
          return b;
        };
        const openOpps = () => {
          const shell = getShellApi();
          if (shell && typeof shell.setOpportunitiesSubview === 'function') {
            shell.setOpportunitiesSubview('business-opportunities');
          } else if (shell && typeof shell.activateApp === 'function') {
            shell.activateApp('jobs', { scrollIntoView: true });
          }
        };
        oppControls.appendChild(mkOppBtn('Open Opportunities', openOpps, 'Open Contracts & Opportunities → Business Opportunities', true));
        oppControls.appendChild(mkOppBtn('Create Opportunity', () => {
          const opp = window.__SWP_OPPORTUNITIES__;
          if (opp && typeof opp.createOpportunity === 'function') {
            const o = opp.createOpportunity();
            openOpps();
            if (opp.setSection) opp.setSection('all');
          } else openOpps();
        }, 'Create a local opportunity record and open Business Opportunities'));
        oppControls.appendChild(mkOppBtn('Load into Target Context', openOpps, 'Open Business Opportunities — per-opportunity confirmed Target Context load lives in the details inspector'));
        oppControls.appendChild(mkOppBtn('Open Opportunity Analysis', () => {
          const shell = getShellApi();
          if (shell && typeof shell.activateApp === 'function') shell.activateApp('matchScore', { scrollIntoView: true });
        }, 'Open Opportunity Analysis workspace'));
        oppControls.appendChild(mkOppBtn('Create Assessment', () => {
          const oa = window.__SWP_OPPORTUNITY_ANALYSIS__;
          const shell = getShellApi();
          if (oa && typeof oa.createAssessment === 'function') oa.createAssessment();
          if (shell && typeof shell.activateApp === 'function') shell.activateApp('matchScore', { scrollIntoView: true });
        }, 'Create a manual assessment from current Target Context and open Opportunity Analysis'));
        oppControls.appendChild(mkOppBtn('Open Document Studio', () => {
          const shell = getShellApi();
          if (shell && typeof shell.setDocumentStudioSubview === 'function') shell.setDocumentStudioSubview('document-studio');
          else if (shell && typeof shell.activateApp === 'function') shell.activateApp('resume', { scrollIntoView: true });
        }, 'Open Document Studio packet builder'));
        body.appendChild(oppControls);
      }
    ));

    // Financial Planning & Project Execution
    [SECTIONS[5], SECTIONS[6]].forEach((secDef) => {
      const secActions = evaluatedActions.filter((a) => a.category === secDef.id);
      sectionsWrap.appendChild(renderSectionWrapper(
        secDef,
        `${secActions.length}`,
        (body) => {
          if (secActions.length === 0) {
            const fallbackAppId = secDef.id === 'financial-planning' ? 'smart-sheets' : 'slate-regimen';
            const fallbackAppLabel = secDef.id === 'financial-planning' ? 'Smart Sheets' : 'Slate Regimen';
            body.appendChild(el('p', 'swp-ad-note', `No standalone ${secDef.label.toLowerCase()} actions configured for ${modeDef.label}.`));
            const navBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', `Open ${fallbackAppLabel}`);
            navBtn.type = 'button';
            navBtn.dataset.swpAdNavTarget = fallbackAppId;
            navBtn.addEventListener('click', () => navigateToApp(fallbackAppId, fallbackAppLabel));
            body.appendChild(navBtn);
            return;
          }
          const list = el('div', 'swp-ad-action-list');
          secActions.forEach((a) => list.appendChild(renderActionItem(a)));
          body.appendChild(list);
        }
      ));
    });

    // AI Operations & Approvals
    const approvalActions = evaluatedActions.filter((a) => a.approvalRequired);
    sectionsWrap.appendChild(renderSectionWrapper(
      SECTIONS[7],
      `${approvalActions.length} gated`,
      (body) => {
        const kv = el('div', 'swp-ad-kv-list');
        const r1 = el('div', 'swp-ad-kv-row');
        r1.appendChild(el('span', 'swp-ad-kv-label', 'Data Steward'));
        r1.appendChild(el('span', 'swp-ad-kv-value', 'Local governance · approvals offline'));
        const r2 = el('div', 'swp-ad-kv-row');
        r2.appendChild(el('span', 'swp-ad-kv-label', 'AI Provider'));
        r2.appendChild(el('span', 'swp-ad-kv-value', 'Not configured (local-only)'));
        kv.appendChild(r1);
        kv.appendChild(r2);
        body.appendChild(kv);

        if (approvalActions.length > 0) {
          body.appendChild(el('p', 'swp-ad-note', `Gated for review: ${approvalActions.map((a) => a.label).join(', ')}.`));
        } else {
          body.appendChild(el('p', 'swp-ad-note', 'Autonomous AI operations require Data Steward approval and configured AI service.'));
        }

        const controls = el('div', 'swp-ad-action-controls');
        const dispatchBtn = el('button', 'swp-ad-btn', 'Dispatch AI Operations Run');
        dispatchBtn.type = 'button';
        dispatchBtn.disabled = true;
        dispatchBtn.setAttribute('aria-disabled', 'true');
        dispatchBtn.dataset.swpAdDisabledAction = 'ai-request-steward-dispatch';
        dispatchBtn.title = 'Approval required & AI backend not configured';

        const stewardBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', 'Open Data Steward');
        stewardBtn.type = 'button';
        stewardBtn.dataset.swpAdNavTarget = 'dataSteward';
        stewardBtn.addEventListener('click', () => navigateToApp('dataSteward', 'Data Steward'));

        controls.appendChild(dispatchBtn);
        controls.appendChild(stewardBtn);
        body.appendChild(controls);
      }
    ));

    // Storage & Exports (Verified local actions)
    sectionsWrap.appendChild(renderSectionWrapper(
      SECTIONS[8],
      'Local',
      (body) => {
        const controls = el('div', 'swp-ad-action-controls');
        const saveBtn = el('button', 'swp-ad-btn swp-ad-btn-primary', 'Save Local Context');
        saveBtn.type = 'button';
        saveBtn.dataset.swpAdLocalAction = 'save-context';
        saveBtn.addEventListener('click', () => {
          const ts = tc.saveActiveMode();
          uiState.feedbackMessage = ts ? `Saved ${modeDef.label} locally at ${formatTime(ts)}` : 'Saved locally.';
          uiState.feedbackMode = activeMode;
          render(aside);
        });

        const exportBtn = el('button', 'swp-ad-btn', 'Export Context JSON');
        exportBtn.type = 'button';
        exportBtn.dataset.swpAdLocalAction = 'export-context';
        exportBtn.addEventListener('click', () => {
          exportSanitizedContextJson(snapshot, modeDef, profileObj, evaluatedActions);
        });

        controls.appendChild(saveBtn);
        controls.appendChild(exportBtn);
        body.appendChild(controls);

        const navControls = el('div', 'swp-ad-action-controls');
        const notesBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', 'Open Slate Notes');
        notesBtn.type = 'button';
        notesBtn.dataset.swpAdNavTarget = 'slate-notes';
        notesBtn.addEventListener('click', () => navigateToApp('slate-notes', 'Slate Notes'));

        const libBtn = el('button', 'swp-ad-btn swp-ad-btn-nav', 'Open Asset & Project Library');
        libBtn.type = 'button';
        libBtn.dataset.swpAdNavTarget = 'slate-asset-project-library';
        libBtn.addEventListener('click', () => navigateToApp('slate-asset-project-library', 'Slate Asset & Project Library'));

        navControls.appendChild(notesBtn);
        navControls.appendChild(libBtn);
        body.appendChild(navControls);

        const fb = el('p', 'swp-ad-local-feedback');
        fb.setAttribute('role', 'status');
        if (uiState.feedbackMessage && uiState.feedbackMode === activeMode) {
          fb.textContent = uiState.feedbackMessage;
        } else {
          fb.dataset.state = 'neutral';
          fb.textContent = 'Local-only: exports non-sensitive Target Context JSON.';
        }
        body.appendChild(fb);
      }
    ));

    desk.appendChild(sectionsWrap);
    if (focusSelector) {
      const nextFocusEl = desk.querySelector(focusSelector);
      if (nextFocusEl && typeof nextFocusEl.focus === 'function') {
        nextFocusEl.focus({ preventScroll: true });
      }
    }
  };

  if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.onChange === 'function') {
    window.__SWP_PROFILES__.onChange(() => {
      const aside = document.querySelector('aside.ce-panel-right');
      if (aside) render(aside);
    });
  }

  window.__SWP_ACTION_DESK__ = {
    render,
    getSections: () => SECTIONS.slice(),
    getActionDescriptors: (modeId) => {
      const tc = getContextApi();
      const snapshot = tc ? tc.getStateSnapshot() : null;
      const targetMode = modeId || (snapshot ? snapshot.activeMode : 'employment');
      if (targetMode === 'employment') return [];
      return getEvaluatedActionsForMode(targetMode, snapshot);
    },
    getAllModeActionInventory: () => ACTION_DESCRIPTORS.map((a) => ({ ...a })),
    getPacketTemplate: (modeId) => (PACKET_TEMPLATES[modeId] || []).slice(),
    setSectionExpanded: (sectionId, expanded) => {
      if (!SECTIONS.some((s) => s.id === sectionId)) return;
      uiState.expandedSections[sectionId] = Boolean(expanded);
      saveSectionState(uiState.expandedSections);
      const aside = document.querySelector('aside.ce-panel-right');
      if (aside) render(aside);
    },
    getSectionState: () => ({ ...uiState.expandedSections }),
  };
})();
