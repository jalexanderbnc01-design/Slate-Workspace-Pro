import { NotificationItem } from '../types';

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  // 1. HR Request Alert (Urgent/High)
  {
    id: 'notif-req-1',
    type: 'HR_REQUEST',
    title: 'New Hardware Provision Request',
    message: 'Alex Morgan submitted ticket HC-REQ-4029 for Dual 4K Studio Displays & Ergonomic Arm ($1,480). Requires manager authorization.',
    timestamp: '2m ago',
    rawTime: Date.now() - 2 * 60 * 1000,
    priority: 'HIGH',
    read: false,
    pinned: true,
    actionLabel: 'Review Request',
    targetTab: 'requests',
    entityId: 'req-001',
    entityData: {
      employeeName: 'Alex Morgan',
      employeeId: 'emp-001',
      ticketNumber: 'HC-REQ-4029',
      ticketId: 'req-001',
      requestCategory: 'EQUIPMENT',
      amount: '$1,480',
    },
  },

  // 2. Interview Schedule Change (Urgent)
  {
    id: 'notif-int-1',
    type: 'INTERVIEW_CHANGE',
    title: 'Interview Rescheduled: Devon Lee',
    message: 'Technical Architecture Round with Sarah Miles shifted from 14:00 to 16:30 UTC due to Project Atlas client review.',
    timestamp: '14m ago',
    rawTime: Date.now() - 14 * 60 * 1000,
    priority: 'URGENT',
    read: false,
    pinned: true,
    actionLabel: 'View Schedule',
    targetTab: 'hiring',
    entityId: 'cand-001',
    entityData: {
      candidateName: 'Devon Lee',
      candidateId: 'cand-001',
      oldTime: '14:00 UTC',
      newTime: '16:30 UTC',
    },
  },

  // 3. Document Deadline (Urgent)
  {
    id: 'notif-doc-1',
    type: 'DOCUMENT_DEADLINE',
    title: 'Document Deadline: I-9 & Tax Exemption',
    message: 'Federal I-9 Employment Eligibility Verification for new hire onboarding requires electronic signature within 48 hours.',
    timestamp: '35m ago',
    rawTime: Date.now() - 35 * 60 * 1000,
    priority: 'URGENT',
    read: false,
    actionLabel: 'Open Dossier',
    targetTab: 'directory',
    entityId: 'emp-001',
    entityData: {
      employeeName: 'Devon Lee',
      documentTitle: 'Form I-9 & State Withholding Form',
      dueDate: '2026-08-21',
      daysRemaining: 2,
    },
  },

  // 4. Document Deadline (High)
  {
    id: 'notif-doc-2',
    type: 'DOCUMENT_DEADLINE',
    title: 'Certification Expiration in 20 Days',
    message: 'LEED AP BD+C certification for Alex Morgan expires on 2026-09-08. Renewal credits require employer verification voucher.',
    timestamp: '1h ago',
    rawTime: Date.now() - 60 * 60 * 1000,
    priority: 'HIGH',
    read: false,
    actionLabel: 'Inspect Certificate',
    targetTab: 'directory',
    entityId: 'emp-001',
    entityData: {
      employeeName: 'Alex Morgan',
      employeeId: 'emp-001',
      documentTitle: 'LEED AP BD+C Certification',
      dueDate: '2026-09-08',
      daysRemaining: 20,
    },
  },

  // 5. HR Request (Emergency PTO)
  {
    id: 'notif-req-2',
    type: 'HR_REQUEST',
    title: 'Emergency Time-Off Notice (HC-REQ-8812)',
    message: 'Carlos Mendez logged a 2-day compassionate leave request for Aug 24-25. Primary DevOps on-call coverage assigned to David Chen.',
    timestamp: '2h ago',
    rawTime: Date.now() - 120 * 60 * 1000,
    priority: 'MEDIUM',
    read: true,
    actionLabel: 'View Ticket',
    targetTab: 'requests',
    entityId: 'req-002',
    entityData: {
      employeeName: 'Carlos Mendez',
      employeeId: 'emp-003',
      ticketNumber: 'HC-REQ-8812',
      requestCategory: 'TIME_OFF',
    },
  },

  // 6. Interview Change (Room Reassignment)
  {
    id: 'notif-int-2',
    type: 'INTERVIEW_CHANGE',
    title: 'Interview Venue Reassigned: Marcus Vance',
    message: 'Panel interview moved from Physical Conference Rm 2B to Virtual Collaboration Pod #3 with live BIM test suite integration.',
    timestamp: '3h ago',
    rawTime: Date.now() - 180 * 60 * 1000,
    priority: 'MEDIUM',
    read: true,
    actionLabel: 'Open Pipeline',
    targetTab: 'hiring',
    entityId: 'cand-002',
    entityData: {
      candidateName: 'Marcus Vance',
      candidateId: 'cand-002',
      oldTime: 'Conf Room 2B',
      newTime: 'Video Pod #3',
    },
  },

  // 7. Document Deadline (Compliance Audit)
  {
    id: 'notif-doc-3',
    type: 'DOCUMENT_DEADLINE',
    title: 'Annual SOC-2 Security & NDA Attestation',
    message: 'Quarterly compliance attestation cycle closes Friday at 17:00 UTC. 14 team members in Engineering pod pending signature.',
    timestamp: '5h ago',
    rawTime: Date.now() - 300 * 60 * 1000,
    priority: 'MEDIUM',
    read: true,
    actionLabel: 'Audit Compliance',
    targetTab: 'health',
    entityData: {
      documentTitle: 'SOC-2 & Data Confidentiality Attestation',
      dueDate: '2026-08-22',
      daysRemaining: 3,
    },
  },

  // 8. HR Request (Expense Voucher)
  {
    id: 'notif-req-3',
    type: 'HR_REQUEST',
    title: 'Expense Reimbursement Voucher (HC-REQ-3319)',
    message: 'Sarah Miles submitted receipt for Project Atlas onsite client symposium travel and acoustic testing supplies ($485.50).',
    timestamp: 'Yesterday',
    rawTime: Date.now() - 86400 * 1000,
    priority: 'LOW',
    read: true,
    actionLabel: 'View Expense',
    targetTab: 'requests',
    entityId: 'req-003',
    entityData: {
      employeeName: 'Sarah Miles',
      ticketNumber: 'HC-REQ-3319',
      requestCategory: 'EXPENSE',
      amount: '$485.50',
    },
  },
];
