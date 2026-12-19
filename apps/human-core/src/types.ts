export type EmployeeStatus = 'working' | 'remote' | 'on_leave' | 'focus' | 'break' | 'offline';

export type Department = 'Design' | 'Engineering' | 'Product' | 'Operations' | 'Finance' | 'People & Culture' | 'Executive';

export interface SkillProficiency {
  name: string;
  category: string;
  proficiency: number; // 0 - 100
  endorsedBy?: number;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  status: 'valid' | 'expiring_soon' | 'expired';
  credentialUrl?: string;
}

export interface ProjectAssignment {
  id: string;
  name: string;
  role: string;
  status: string;
  progress: number; // 0 - 100
  startDate: string;
  deadline: string;
}

export interface EmployeeGoal {
  id: string;
  quarter: string;
  title: string;
  category: string;
  progress: number; // 0 - 100
  targetDate: string;
  status: string;
}

export interface EquipmentAssigned {
  id: string;
  item: string;
  serialNumber: string;
  assignedDate: string;
  status: string;
}

export type MilestoneType = 
  | 'join_date' 
  | 'role_change' 
  | 'training_completion' 
  | 'certification' 
  | 'project_milestone' 
  | 'award_review' 
  | 'future_goal';

export interface CareerMilestone {
  id: string;
  year?: string;
  date: string;
  title: string;
  description: string;
  type?: MilestoneType | string;
  category?: 'JOIN' | 'ROLE_CHANGE' | 'TRAINING' | 'PROJECT' | 'REVIEW' | 'FUTURE';
  levelChange?: {
    from: string;
    to: string;
  };
  salaryBandChange?: string;
  trainingDetails?: {
    courseName?: string;
    issuer?: string;
    score?: string;
    credentialId?: string;
    validUntil?: string;
  };
  skillsAcquired?: string[];
  impactMetric?: string;
  managerNotes?: string;
  verifiedBy?: string;
  status?: 'completed' | 'in_progress' | 'projected';
}

export interface DocumentRecord {
  id: string;
  title: string;
  category?: string;
  signedDate: string;
  fileSize: string;
  status?: string;
}

export interface Employee {
  id: string;
  fullName: string;
  role: string;
  department: Department | string;
  subTeam: string;
  manager: string;
  managerId: string;
  location: string;
  isRemote: boolean;
  startDate: string;
  tenureYears: number;
  avatarUrl: string;
  status: EmployeeStatus;
  clockedInAt?: string;
  dailyHoursLogged?: number;
  email: string;
  phone: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  salary: {
    base: number;
    currency: string;
    band: string;
    reviewCycle: string;
    bonusTier: string;
    equity: string;
  };
  pto: {
    total: number;
    used: number;
    remaining: number;
    upcomingDays: number;
  };
  attendanceScore: number; // e.g. 98%
  performanceRating: number; // 1.0 to 5.0
  characterClass: string; // e.g., "Spatial Systems Vanguard"
  level: number; // e.g., L5 Senior
  skills: SkillProficiency[];
  certifications: Certification[];
  currentProjects: ProjectAssignment[];
  goals: EmployeeGoal[];
  equipment: EquipmentAssigned[];
  documents: DocumentRecord[];
  timeline: CareerMilestone[];
  bio: string;
}

export type RequestCategory = 
  | 'EQUIPMENT' 
  | 'TIME_OFF' 
  | 'EXPENSE' 
  | 'BENEFITS' 
  | 'PROMOTION' 
  | 'ROLE_CHANGE' 
  | 'PTO' 
  | 'Sick Leave' 
  | 'Equipment' 
  | 'Payroll Issue' 
  | 'HR Document' 
  | 'Remote Work' 
  | 'Training' 
  | 'Workplace Issue';

export type TicketStatus = 'NEW' | 'REVIEWING' | 'APPROVED' | 'COMPLETED' | 'REJECTED';

export interface RequestTicket {
  id: string;
  ticketNumber: string;
  employeeId?: string;
  employeeName: string;
  employeeAvatar?: string;
  employeeRole?: string;
  department?: Department | string;
  category: RequestCategory | string;
  title: string;
  description: string;
  submittedAt: string;
  status: TicketStatus;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | string;
  urgency?: 'low' | 'medium' | 'high' | 'urgent' | string;
  assignedTo?: string;
  notes?: string;
  details?: Record<string, any>;
}

export type CandidateStage = 'APPLIED' | 'SCREEN' | 'SCREENING' | 'INTERVIEW' | 'FINAL' | 'OFFER' | 'HIRED' | 'REJECTED';

export interface JobCandidate {
  id: string;
  fullName: string;
  position?: string;
  targetRole?: string;
  department?: Department | string;
  stage: CandidateStage;
  matchScore?: number;
  candidateScore?: number;
  appliedDate: string;
  email?: string;
  phone?: string;
  location?: string;
  experienceYears: number;
  salaryExpectation: number | string;
  availability?: string;
  currentCompany?: string;
  notes?: string;
  aiSummary?: string;
  skills: string[];
  portfolioUrl?: string;
  nextInterview?: string;
  interviewNotes?: any[];
  status?: string;
}

export interface CompanyHealthData {
  overallScore: number; // e.g. 82
  employeeMorale?: number;
  workloadBalance?: number;
  attritionRisk?: number;
  burnoutIndicators?: {
    factor: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedDepartment: string;
    metric: string;
  }[];
  metrics?: {
    retention: number;
    satisfaction: number;
    attendance: number;
    workload: number;
    hiring: number;
    training: number;
  };
  departmentStress?: {
    department: Department | string;
    loadPercentage: number;
    headcount: number;
    status: 'optimal' | 'moderate' | 'overloaded';
  }[];
  warnings?: {
    id: string;
    severity: 'warning' | 'critical' | 'info';
    message: string;
    department?: Department | string;
    actionLabel: string;
    resolved: boolean;
  }[];
}

export interface TalentMatchResult {
  employee: Employee;
  matchScore: number; // 0 - 100
  matchReasons: string[];
  skillsCoverage: { skill: string; proficiency: number }[];
  availability: 'Immediate' | 'Partial (50%)' | 'Booked until Q4';
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: 'interview' | 'pto' | 'sync' | 'birthday' | 'anniversary' | 'holiday' | 'payroll' | 'BIRTHDAY' | 'ANNIVERSARY' | 'PAYROLL' | 'DEADLINE' | 'COMPANY_WIDE' | 'INTERVIEW' | string;
  description?: string;
  employeeName?: string;
  participants?: string[];
  department?: Department | string;
}

export type NotificationType = 
  | 'DOCUMENT_DEADLINE' 
  | 'INTERVIEW_CHANGE' 
  | 'HR_REQUEST' 
  | 'SYSTEM_ALERT';

export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string; // e.g. "2m ago", "10:42 AM"
  rawTime?: number; // epoch ms for sorting
  priority: NotificationPriority;
  read: boolean;
  pinned?: boolean;
  actionLabel?: string;
  targetTab?: string; // 'requests' | 'hiring' | 'directory' | 'calendar' | 'dashboard'
  entityId?: string; // ticket id, candidate id, employee id
  entityData?: {
    employeeName?: string;
    employeeId?: string;
    documentTitle?: string;
    dueDate?: string;
    daysRemaining?: number;
    candidateName?: string;
    candidateId?: string;
    oldTime?: string;
    newTime?: string;
    ticketNumber?: string;
    ticketId?: string;
    requestCategory?: string;
    amount?: string;
  };
}

