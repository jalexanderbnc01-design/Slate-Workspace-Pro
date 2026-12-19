import React, { useState, useEffect } from 'react';
import { 
  INITIAL_EMPLOYEES, 
  INITIAL_TICKETS, 
  INITIAL_CANDIDATES, 
  INITIAL_COMPANY_HEALTH, 
  INITIAL_CALENDAR_EVENTS 
} from './data/mockData';
import { INITIAL_NOTIFICATIONS } from './data/initialNotifications';
import { 
  Employee, 
  RequestTicket, 
  JobCandidate, 
  CalendarEvent, 
  CandidateStage, 
  NotificationItem, 
  NotificationType 
} from './types';
import { Navbar } from './components/Navbar';
import { CommandDashboard } from './components/CommandDashboard';
import { PeopleDirectory } from './components/PeopleDirectory';
import { EmployeeProfileModal } from './components/EmployeeProfileModal';
import { TalentIntelligence } from './components/TalentIntelligence';
import { OrgMap } from './components/OrgMap';
import { HiringPipeline } from './components/HiringPipeline';
import { RequestCenter } from './components/RequestCenter';
import { CompanyHealth } from './components/CompanyHealth';
import { CompanyCalendar } from './components/CompanyCalendar';
import { NewEmployeeModal } from './components/NewEmployeeModal';
import { AiAssistantModal } from './components/AiAssistantModal';
import { NotificationPanel } from './components/NotificationPanel';
import { ToastNotification } from './components/ToastNotification';
import { playNotificationSound } from './utils/sound';

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [tickets, setTickets] = useState<RequestTicket[]>(INITIAL_TICKETS);
  const [candidates, setCandidates] = useState<JobCandidate[]>(INITIAL_CANDIDATES);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS);
  const [healthData, setHealthData] = useState(INITIAL_COMPANY_HEALTH);

  // Real-Time Notification System State
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [toastQueue, setToastQueue] = useState<NotificationItem[]>([]);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | undefined>(undefined);
  const [isNewEmployeeModalOpen, setIsNewEmployeeModalOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  useEffect(() => {
    const onPersonSync = (event: MessageEvent) => {
      const person = event.data?.person;
      if (!person || person.personId !== 'alex_0xf4') return;
      setEmployees(prev => prev.map(employee => employee.id === 'emp-001'
        ? {
            ...employee,
            fullName: person.displayName || employee.fullName,
            role: person.occupation || employee.role,
            location: person.location || employee.location,
            avatarUrl: person.avatar || employee.avatarUrl,
            status: person.archived ? 'offline' : employee.status,
          }
        : employee));
    };
    window.addEventListener('message', onPersonSync);
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'SLATE_PERSON_REQUEST', sourceAppId: 'humanCore' }, '*');
    }
    return () => window.removeEventListener('message', onPersonSync);
  }, []);

  // Unread notification count
  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  // Helper to push a new real-time notification with sound and toast
  const pushNotification = (notif: NotificationItem) => {
    setNotifications(prev => [notif, ...prev]);
    setToastQueue(prev => [notif, ...prev.slice(0, 2)]);
    if (soundEnabled) {
      playNotificationSound(notif.priority === 'URGENT' ? 'urgent' : 'standard');
    }
  };

  // Dismiss toast
  const handleDismissToast = (id: string) => {
    setToastQueue(prev => prev.filter(t => t.id !== id));
  };

  // Open AI Assistant with a specific prompt
  const handleOpenAi = (prompt?: string) => {
    setAiInitialPrompt(prompt);
    setIsAiModalOpen(true);
  };

  // Ticket status workflows
  const handleApproveTicket = (id: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'APPROVED' } : t));
    // Also mark associated notification read if any
    setNotifications(prev => prev.map(n => 
      n.entityData?.ticketId === id ? { ...n, read: true } : n
    ));
  };

  const handleRejectTicket = (id: string) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'REJECTED' } : t));
  };

  const handleSubmitNewTicket = (newTicket: Partial<RequestTicket>) => {
    const ticketNum = newTicket.ticketNumber || `HC-REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const created: RequestTicket = {
      id: `req-${Date.now()}`,
      ticketNumber: ticketNum,
      title: newTicket.title || 'New Service Request',
      category: newTicket.category || 'EQUIPMENT',
      priority: newTicket.priority || 'MEDIUM',
      description: newTicket.description || '',
      employeeName: newTicket.employeeName || 'Alex Morgan',
      employeeRole: newTicket.employeeRole || 'Architectural Designer',
      status: 'NEW',
      submittedAt: 'Just now',
    };
    setTickets(prev => [created, ...prev]);

    // Push real-time HR request notification
    const alertNotif: NotificationItem = {
      id: `notif-live-${Date.now()}`,
      type: 'HR_REQUEST',
      title: `New Ticket Submitted: ${ticketNum}`,
      message: `${created.employeeName} logged a ${created.category} request: "${created.title}". Action required.`,
      timestamp: 'Just now',
      rawTime: Date.now(),
      priority: created.priority === 'URGENT' ? 'URGENT' : created.priority === 'HIGH' ? 'HIGH' : 'MEDIUM',
      read: false,
      actionLabel: 'View Ticket',
      targetTab: 'requests',
      entityId: created.id,
      entityData: {
        employeeName: created.employeeName,
        ticketNumber: ticketNum,
        ticketId: created.id,
        requestCategory: created.category as string,
      },
    };
    pushNotification(alertNotif);
  };

  // Candidate progression
  const handleAdvanceCandidate = (id: string, newStage: CandidateStage) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, stage: newStage } : c));
    const cand = candidates.find(c => c.id === id);
    if (cand) {
      const alertNotif: NotificationItem = {
        id: `notif-cand-${Date.now()}`,
        type: 'INTERVIEW_CHANGE',
        title: `Hiring Stage Updated: ${cand.fullName}`,
        message: `Candidate ${cand.fullName} has been transitioned to the ${newStage} stage in the pipeline.`,
        timestamp: 'Just now',
        rawTime: Date.now(),
        priority: newStage === 'OFFER' || newStage === 'HIRED' ? 'HIGH' : 'MEDIUM',
        read: false,
        actionLabel: 'Open Pipeline',
        targetTab: 'hiring',
        entityId: cand.id,
        entityData: {
          candidateName: cand.fullName,
          candidateId: cand.id,
        },
      };
      pushNotification(alertNotif);
    }
  };

  // Add new candidate
  const handleAddNewCandidate = () => {
    const newCand: JobCandidate = {
      id: `cand-${Date.now()}`,
      fullName: 'Devon Lee',
      position: 'Lead Architectural Designer',
      stage: 'APPLIED',
      matchScore: 91,
      skills: ['Revit Architecture', 'BIM Coordination', 'Healthcare Code'],
      appliedDate: 'Today',
      experienceYears: 6,
      currentCompany: 'Studio Morphosis',
      salaryExpectation: 135000,
      notes: 'Strong portfolio in healthcare spatial designs and Revit workflow efficiency.',
    };
    setCandidates(prev => [newCand, ...prev]);
  };

  // Add new employee
  const handleAddEmployee = (newEmp: Partial<Employee>) => {
    const created: Employee = {
      id: `emp-${Date.now()}`,
      fullName: newEmp.fullName || 'New Employee',
      role: newEmp.role || 'Specialist',
      department: newEmp.department || 'Design',
      characterClass: newEmp.characterClass || 'Systems Specialist',
      level: newEmp.level || 1,
      location: newEmp.location || 'Columbus / Remote',
      email: newEmp.email || 'employee@humancore.org',
      phone: newEmp.phone || '+1 (555) 000-0000',
      status: newEmp.status || 'working',
      isRemote: newEmp.isRemote ?? true,
      startDate: newEmp.startDate || '2026-08-20',
      tenureYears: newEmp.tenureYears || 0.1,
      attendanceScore: 100,
      performanceRating: 4.9,
      dailyHoursLogged: 0,
      avatarUrl: newEmp.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=face',
      manager: newEmp.manager || 'Sarah Miles',
      managerId: newEmp.managerId || 'emp-002',
      subTeam: newEmp.subTeam || 'Architecture Pod',
      bio: newEmp.bio || 'New personnel inducted into HUMAN//CORE.',
      skills: newEmp.skills || [{ name: 'Core Specialty', proficiency: 85, category: 'General' }],
      certifications: newEmp.certifications || [],
      currentProjects: newEmp.currentProjects || [],
      goals: newEmp.goals || [],
      equipment: newEmp.equipment || [],
      salary: newEmp.salary || { base: 110000, currency: 'USD', band: 'L3', bonusTier: '10%', equity: '1,500 units', reviewCycle: 'Q4 2026' },
      pto: newEmp.pto || { total: 20, used: 0, remaining: 20, upcomingDays: 0 },
      documents: newEmp.documents || [],
      timeline: newEmp.timeline || [{ id: 't-1', date: 'Aug 2026', title: 'COMMISSIONED', description: 'Joined organization.' }],
      emergencyContact: newEmp.emergencyContact || { name: 'Emergency Contact', relationship: 'Family', phone: '+1 555-0000' },
    };
    setEmployees(prev => [created, ...prev]);

    // Push new employee onboarding document deadline notification
    const docNotif: NotificationItem = {
      id: `notif-doc-${Date.now()}`,
      type: 'DOCUMENT_DEADLINE',
      title: `Onboarding Packet Deadline: ${created.fullName}`,
      message: `Direct deposit setup and I-9 verification must be finalized within 72h for new hire ${created.fullName}.`,
      timestamp: 'Just now',
      rawTime: Date.now(),
      priority: 'HIGH',
      read: false,
      actionLabel: 'View Employee Dossier',
      targetTab: 'directory',
      entityId: created.id,
      entityData: {
        employeeName: created.fullName,
        employeeId: created.id,
        documentTitle: 'I-9 & Tax Withholding Packet',
        daysRemaining: 3,
      },
    };
    pushNotification(docNotif);
  };

  // Update Employee
  const handleUpdateEmployee = (updatedEmp: Employee) => {
    setEmployees(prev => prev.map(emp => emp.id === updatedEmp.id ? updatedEmp : emp));
    setSelectedEmployee(updatedEmp);
  };

  // Add Calendar Event
  const handleAddNewEvent = (event: Partial<CalendarEvent>) => {
    const created: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: event.title || 'New Event',
      date: event.date || '2026-08-25',
      type: event.type || 'COMPANY_WIDE',
      time: event.time || '10:00 AM',
      description: event.description || '',
    };
    setCalendarEvents(prev => [...prev, created]);
  };

  // Notification action handlers
  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearReadNotifications = () => {
    setNotifications(prev => prev.filter(n => !n.read));
  };

  const handleTogglePinNotification = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n));
  };

  // Simulate real-time alerts on demand
  const handleSimulateAlert = (type: NotificationType) => {
    const now = Date.now();
    let newAlert: NotificationItem;

    if (type === 'DOCUMENT_DEADLINE') {
      const docs = [
        {
          title: 'Upcoming Document Deadline: HIPAA / OSHA Compliance',
          message: 'Healthcare Design Studio OSHA & HIPAA privacy compliance certificate renewal is due in 3 days.',
          emp: 'Sarah Miles',
          doc: 'OSHA & HIPAA Healthcare Privacy Attestation',
          days: 3,
        },
        {
          title: 'Document Deadline: Autodesk Revit Master License',
          message: 'Enterprise seat licensing audit verification documentation is due in 24 hours.',
          emp: 'David Chen',
          doc: 'Autodesk Enterprise Compliance Verification',
          days: 1,
        },
        {
          title: 'Certification Expiration Alert: AIA State Registration',
          message: 'AIA Registered Architect credentials for Elena Rostova require biennial continuing education logs.',
          emp: 'Elena Rostova',
          doc: 'AIA License & CEU Transcript',
          days: 7,
        },
      ];
      const pick = docs[Math.floor(Math.random() * docs.length)];
      newAlert = {
        id: `sim-doc-${now}`,
        type: 'DOCUMENT_DEADLINE',
        title: pick.title,
        message: pick.message,
        timestamp: 'Just now',
        rawTime: now,
        priority: pick.days <= 1 ? 'URGENT' : 'HIGH',
        read: false,
        actionLabel: 'Inspect Document',
        targetTab: 'directory',
        entityData: {
          employeeName: pick.emp,
          documentTitle: pick.doc,
          daysRemaining: pick.days,
        },
      };
    } else if (type === 'INTERVIEW_CHANGE') {
      const interviews = [
        {
          title: 'Interview Rescheduled: Maya Lin (BIM Architect)',
          message: 'Final System Design Interview moved from 11:00 UTC to 15:00 UTC due to technical lead on-call shift.',
          cand: 'Maya Lin',
          oldT: '11:00 UTC',
          newT: '15:00 UTC',
        },
        {
          title: 'Interview Room Update: Devon Lee',
          message: 'Live Coding & Modeling Session moved to Video Collaboration Pod #4 with dual screen share setup.',
          cand: 'Devon Lee',
          oldT: 'Meeting Room A',
          newT: 'Virtual Pod #4',
        },
        {
          title: 'New Candidate Interview Confirmed: Lucas Vance',
          message: 'Portfolio Review & Technical Architecture round scheduled for tomorrow at 10:00 UTC.',
          cand: 'Lucas Vance',
          oldT: 'Unscheduled',
          newT: 'Tomorrow 10:00 UTC',
        },
      ];
      const pick = interviews[Math.floor(Math.random() * interviews.length)];
      newAlert = {
        id: `sim-int-${now}`,
        type: 'INTERVIEW_CHANGE',
        title: pick.title,
        message: pick.message,
        timestamp: 'Just now',
        rawTime: now,
        priority: 'URGENT',
        read: false,
        actionLabel: 'View Schedule',
        targetTab: 'hiring',
        entityData: {
          candidateName: pick.cand,
          oldTime: pick.oldT,
          newTime: pick.newT,
        },
      };
    } else {
      // HR Request
      const requests = [
        {
          title: 'New HR Request: Ultra-Wide BIM Workstation (HC-REQ-5510)',
          message: 'Elena Rostova requested 38" Curved 5K Ultrawide monitor and 64GB RAM upgrade for complex spatial rendering.',
          emp: 'Elena Rostova',
          num: 'HC-REQ-5510',
          cat: 'EQUIPMENT',
          amt: '$2,150',
        },
        {
          title: 'Time-Off Request: 4-Day Remote Work Travel (HC-REQ-9012)',
          message: 'David Chen submitted a 4-day working from satellite office in Seattle (Sept 1-4).',
          emp: 'David Chen',
          num: 'HC-REQ-9012',
          cat: 'Remote Work',
          amt: undefined,
        },
        {
          title: 'Expense Voucher: Onsite Client Travel (HC-REQ-6631)',
          message: 'Carlos Mendez submitted reimbursement for emergency datacenter maintenance transport ($184.20).',
          emp: 'Carlos Mendez',
          num: 'HC-REQ-6631',
          cat: 'EXPENSE',
          amt: '$184.20',
        },
      ];
      const pick = requests[Math.floor(Math.random() * requests.length)];
      newAlert = {
        id: `sim-req-${now}`,
        type: 'HR_REQUEST',
        title: pick.title,
        message: pick.message,
        timestamp: 'Just now',
        rawTime: now,
        priority: 'HIGH',
        read: false,
        actionLabel: 'Review & Approve',
        targetTab: 'requests',
        entityData: {
          employeeName: pick.emp,
          ticketNumber: pick.num,
          requestCategory: pick.cat,
          amount: pick.amt,
        },
      };
    }

    pushNotification(newAlert);
  };

  // When clicking an action inside a notification
  const handleNotificationActionClick = (notification: NotificationItem) => {
    if (notification.targetTab) {
      setActiveTab(notification.targetTab);
    }

    // If notification targets a specific employee
    if (notification.entityData?.employeeId || notification.entityData?.employeeName) {
      const match = employees.find(e => 
        (notification.entityData?.employeeId && e.id === notification.entityData.employeeId) ||
        (notification.entityData?.employeeName && e.fullName.toLowerCase().includes(notification.entityData.employeeName.toLowerCase()))
      );
      if (match && notification.targetTab === 'directory') {
        setSelectedEmployee(match);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-zinc-300 flex flex-col selection:bg-zinc-800 selection:text-white">
      
      {/* Top Main Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingTicketsCount={tickets.filter(t => t.status === 'NEW').length}
        unreadNotificationsCount={unreadNotificationsCount}
        onOpenNotifications={() => setIsNotificationPanelOpen(true)}
        onOpenAi={() => handleOpenAi()}
        searchQuery={globalSearchQuery}
        onSearchChange={(q) => {
          setGlobalSearchQuery(q);
          if (q.trim().length > 0 && activeTab !== 'directory') {
            setActiveTab('directory');
          }
        }}
      />

      {/* Main View Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-6">
        
        {activeTab === 'dashboard' && (
          <CommandDashboard
            employees={employees}
            tickets={tickets}
            candidates={candidates}
            healthData={healthData}
            calendarEvents={calendarEvents}
            onSelectEmployee={(emp) => setSelectedEmployee(emp)}
            onNavigateTab={setActiveTab}
            onOpenAI={handleOpenAi}
            onApproveTicket={handleApproveTicket}
          />
        )}

        {activeTab === 'directory' && (
          <PeopleDirectory
            employees={employees}
            onSelectEmployee={(emp) => setSelectedEmployee(emp)}
            onOpenNewEmployeeModal={() => setIsNewEmployeeModalOpen(true)}
            onOpenAI={handleOpenAi}
          />
        )}

        {activeTab === 'talent' && (
          <TalentIntelligence
            employees={employees}
            onSelectEmployee={(emp) => setSelectedEmployee(emp)}
            onOpenAI={handleOpenAi}
          />
        )}

        {activeTab === 'orgmap' && (
          <OrgMap
            employees={employees}
            onSelectEmployee={(emp) => setSelectedEmployee(emp)}
            onOpenAI={handleOpenAi}
          />
        )}

        {activeTab === 'hiring' && (
          <HiringPipeline
            candidates={candidates}
            onAdvanceCandidate={handleAdvanceCandidate}
            onOpenAI={handleOpenAi}
            onAddNewCandidate={handleAddNewCandidate}
          />
        )}

        {activeTab === 'requests' && (
          <RequestCenter
            tickets={tickets}
            onApproveTicket={handleApproveTicket}
            onRejectTicket={handleRejectTicket}
            onSubmitNewTicket={handleSubmitNewTicket}
            onOpenAI={handleOpenAi}
          />
        )}

        {activeTab === 'health' && (
          <CompanyHealth
            healthData={healthData}
            onOpenAI={handleOpenAi}
          />
        )}

        {activeTab === 'calendar' && (
          <CompanyCalendar
            events={calendarEvents}
            onAddNewEvent={handleAddNewEvent}
            onOpenAI={handleOpenAi}
          />
        )}

      </main>

      {/* Footer Status Bar */}
      <footer className="border-t border-zinc-800/80 bg-[#0A0B0E] py-3 px-4 sm:px-6 text-[11px] font-mono text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>HUMAN//CORE v2.6.4</span>
          </span>
          <span className="text-zinc-700">|</span>
          <span>ENTERPRISE COMMAND OS</span>
          <span className="text-zinc-700">|</span>
          <span className="text-zinc-500">HOST: LOCAL CLOUD CONTAINER</span>
        </div>

        <div className="flex items-center gap-4 text-zinc-400">
          <button 
            onClick={() => setIsNotificationPanelOpen(true)}
            className="text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>ALERTS: {unreadNotificationsCount} UNREAD</span>
          </button>
          <span className="text-zinc-700">|</span>
          <span>LATENCY: <strong className="text-emerald-400">12ms</strong></span>
          <button 
            onClick={() => handleOpenAi("Run an operational audit on system workload.")}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            Terminal Copilot
          </button>
        </div>
      </footer>

      {/* Real-Time Notification Radar Panel */}
      <NotificationPanel
        isOpen={isNotificationPanelOpen}
        onClose={() => setIsNotificationPanelOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationAsRead}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        onDeleteNotification={handleDeleteNotification}
        onClearReadNotifications={handleClearReadNotifications}
        onTogglePin={handleTogglePinNotification}
        onSimulateAlert={handleSimulateAlert}
        onActionClick={handleNotificationActionClick}
        onOpenAI={handleOpenAi}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />

      {/* Floating Real-Time Toast Notifications */}
      <ToastNotification
        toasts={toastQueue}
        onDismiss={handleDismissToast}
        onActionClick={handleNotificationActionClick}
        onOpenPanel={() => setIsNotificationPanelOpen(true)}
      />

      {/* Employee Character Card Profile Modal */}
      <EmployeeProfileModal
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onOpenAI={(prompt) => handleOpenAi(prompt)}
        onUpdateEmployee={handleUpdateEmployee}
      />

      {/* New Employee Modal */}
      <NewEmployeeModal
        isOpen={isNewEmployeeModalOpen}
        onClose={() => setIsNewEmployeeModalOpen(false)}
        onAddEmployee={handleAddEmployee}
      />

      {/* AI Assistant "CORE" Dialog */}
      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => {
          setIsAiModalOpen(false);
          setAiInitialPrompt(undefined);
        }}
        initialPrompt={aiInitialPrompt}
        employees={employees}
        tickets={tickets}
      />

    </div>
  );
}
