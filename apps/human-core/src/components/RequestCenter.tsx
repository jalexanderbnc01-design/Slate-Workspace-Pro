import React, { useState } from 'react';
import { 
  Inbox, 
  Plus, 
  CheckCircle2, 
  Sparkles,
  X
} from 'lucide-react';
import { RequestTicket, RequestCategory } from '../types';

interface RequestCenterProps {
  tickets: RequestTicket[];
  onApproveTicket: (id: string) => void;
  onRejectTicket: (id: string) => void;
  onSubmitNewTicket: (newTicket: Partial<RequestTicket>) => void;
  onOpenAI: (prompt: string) => void;
}

export const RequestCenter: React.FC<RequestCenterProps> = ({
  tickets,
  onApproveTicket,
  onRejectTicket,
  onSubmitNewTicket,
  onOpenAI,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<RequestCategory>('EQUIPMENT');
  const [newPriority, setNewPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'>('MEDIUM');
  const [newDescription, setNewDescription] = useState('');
  const [newEmployeeName, setNewEmployeeName] = useState('Alex Morgan');

  const categories: ('ALL' | RequestCategory)[] = [
    'ALL',
    'EQUIPMENT',
    'TIME_OFF',
    'EXPENSE',
    'BENEFITS',
    'PROMOTION',
    'ROLE_CHANGE',
  ];

  const filteredTickets = tickets.filter(t => {
    const matchesCat = selectedCategory === 'ALL' || t.category === selectedCategory;
    const matchesStat = selectedStatus === 'ALL' || t.status === selectedStatus;
    return matchesCat && matchesStat;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onSubmitNewTicket({
      ticketNumber: `HC-REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTitle,
      category: newCategory,
      priority: newPriority,
      description: newDescription,
      employeeName: newEmployeeName,
      employeeRole: 'Architectural Designer',
      status: 'NEW',
      submittedAt: 'Just now',
    });

    setNewTitle('');
    setNewDescription('');
    setIsSubmitModalOpen(false);
  };

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Request Center Header */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Inbox className="w-3.5 h-3.5 text-emerald-400" />
            <span>ENTERPRISE SERVICE DESK // APPROVAL QUEUE</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            REQUEST CENTER ({tickets.length} TICKETS)
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            1-click approvals for hardware provisions, PTO, reimbursement vouchers, and equity grants.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenAI("Review pending HR tickets and summarize high-priority items requiring immediate signoff.")}
            className="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Queue Audit</span>
          </button>
          <button
            onClick={() => setIsSubmitModalOpen(true)}
            className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New HR Request</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="p-3 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest mr-1">CATEGORY:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-zinc-800 text-white border border-zinc-700'
                  : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">STATUS:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1 text-zinc-300 focus:outline-none focus:border-zinc-700 text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="REVIEWING">Reviewing</option>
            <option value="APPROVED">Approved</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Tickets Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredTickets.map((ticket) => (
          <div
            key={ticket.id}
            className="p-4 rounded bg-[#0F1115] border border-zinc-800/50 hover:border-zinc-700 transition-all space-y-3 flex flex-col justify-between"
          >
            <div>
              {/* Card Meta Top */}
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-emerald-400 font-bold">{ticket.ticketNumber}</span>
                <div className="flex items-center gap-1.5">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                    ticket.priority === 'URGENT' ? 'bg-zinc-900 text-rose-400 border border-rose-900/50' :
                    ticket.priority === 'HIGH' ? 'bg-zinc-900 text-amber-400 border border-amber-900/50' :
                    'bg-[#0A0B0E] text-zinc-400 border border-zinc-800'
                  }`}>
                    {ticket.priority}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                    ticket.status === 'APPROVED' ? 'bg-zinc-900 text-emerald-400 border border-emerald-900/50' :
                    ticket.status === 'REVIEWING' ? 'bg-zinc-900 text-amber-400 border border-amber-900/50' :
                    ticket.status === 'COMPLETED' ? 'bg-zinc-900 text-blue-400 border border-blue-900/50' :
                    ticket.status === 'REJECTED' ? 'bg-zinc-900 text-rose-400 border border-rose-900/50' :
                    'bg-[#0A0B0E] text-zinc-400 border border-zinc-800'
                  }`}>
                    {ticket.status}
                  </span>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-sm font-bold text-white">{ticket.title}</h3>
              <p className="text-xs text-zinc-400 mt-1 font-sans leading-relaxed">
                {ticket.description}
              </p>

              {/* Requester Profile Strip */}
              <div className="mt-3 p-2.5 rounded bg-[#0A0B0E] border border-zinc-800 flex items-center justify-between text-xs font-mono">
                <div className="text-zinc-300">
                  <span className="text-zinc-500">Requester:</span> <strong>{ticket.employeeName}</strong>
                </div>
                <div className="text-zinc-500 text-[10px]">{ticket.submittedAt}</div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="pt-2.5 border-t border-zinc-800/50 flex items-center justify-between gap-2 font-mono text-xs">
              <button
                onClick={() => onOpenAI(`Draft an HR policy review for request ${ticket.ticketNumber} (${ticket.title}) submitted by ${ticket.employeeName}.`)}
                className="text-zinc-500 hover:text-emerald-400 flex items-center gap-1 text-[11px]"
              >
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>AI Policy Audit</span>
              </button>

              <div className="flex items-center gap-2">
                {ticket.status !== 'APPROVED' && ticket.status !== 'COMPLETED' && (
                  <>
                    <button
                      onClick={() => onRejectTicket(ticket.id)}
                      className="px-2.5 py-1 rounded bg-[#0A0B0E] hover:bg-zinc-900 text-zinc-400 hover:text-rose-300 border border-zinc-800 text-xs"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => onApproveTicket(ticket.id)}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-bold transition-all"
                    >
                      Approve ✓
                    </button>
                  </>
                )}
                {ticket.status === 'APPROVED' && (
                  <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approved</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredTickets.length === 0 && (
          <div className="col-span-2 p-12 text-center text-zinc-600 font-mono text-xs bg-[#0F1115] border border-zinc-800 rounded">
            No service requests found for this filter.
          </div>
        )}
      </div>

      {/* Submit New Request Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-lg bg-[#0F1115] border border-zinc-800 rounded p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-widest">DISPATCH SERVICE TICKET</span>
                <h3 className="text-lg font-light text-white">Submit New HR Request</h3>
              </div>
              <button 
                onClick={() => setIsSubmitModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-zinc-400 block mb-1 text-[10px] uppercase tracking-wider font-bold">REQUEST TITLE</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ergonomic Standing Desk, PTO Request Aug 25-28..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1 text-[10px] uppercase tracking-wider font-bold">CATEGORY</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="EQUIPMENT">Equipment</option>
                    <option value="TIME_OFF">Time Off / PTO</option>
                    <option value="EXPENSE">Expense / Voucher</option>
                    <option value="BENEFITS">Benefits & Health</option>
                    <option value="PROMOTION">Promotion Review</option>
                    <option value="ROLE_CHANGE">Role Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1 text-[10px] uppercase tracking-wider font-bold">PRIORITY</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1 text-[10px] uppercase tracking-wider font-bold">REQUESTER NAME</label>
                <input
                  type="text"
                  value={newEmployeeName}
                  onChange={(e) => setNewEmployeeName(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1 text-[10px] uppercase tracking-wider font-bold">JUSTIFICATION & DETAILS</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide context or budget details for management review..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700 font-sans text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="px-4 py-1.5 bg-[#0A0B0E] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded font-mono text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
