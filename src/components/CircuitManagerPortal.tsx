import React, { useState } from 'react';
import { 
  Building, Calendar, AlertTriangle, Send, Loader2, Check, Plus, ShieldCheck, ClipboardList, Info
} from 'lucide-react';

interface CircuitManagerPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const CircuitManagerPortal: React.FC<CircuitManagerPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [cmVisitSchoolId, setCmVisitSchoolId] = useState('sch_01');
  const [cmVisitSchoolName, setCmVisitSchoolName] = useState('Katlehong Secondary School');
  const [cmVisitFocus, setCmVisitFocus] = useState('');
  const [cmVisitNotes, setCmVisitNotes] = useState('');
  const [cmVisitStatus, setCmVisitStatus] = useState('Good');

  const [cmActionSchoolId, setCmActionSchoolId] = useState('sch_01');
  const [cmActionSchoolName, setCmActionSchoolName] = useState('Katlehong Secondary School');
  const [cmActionTask, setCmActionTask] = useState('');
  const [cmActionDeadline, setCmActionDeadline] = useState('');

  const [cmNoticeTitle, setCmNoticeTitle] = useState('');
  const [cmNoticeContent, setCmNoticeContent] = useState('');

  const handleRecordCircuitVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmVisitFocus) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/circuit/visit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          schoolId: cmVisitSchoolId,
          schoolName: cmVisitSchoolName,
          focus: cmVisitFocus,
          notes: cmVisitNotes,
          status: cmVisitStatus
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to record circuit visit');

      showFeedback(`School operational visit report submitted for ${cmVisitSchoolName}!`, 'success');
      setCmVisitFocus('');
      setCmVisitNotes('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignCircuitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmActionTask) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/circuit/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          schoolId: cmActionSchoolId,
          schoolName: cmActionSchoolName,
          task: cmActionTask,
          deadline: cmActionDeadline
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to assign follow-up action');

      showFeedback(`Leadership action allocated for ${cmActionSchoolName}!`, 'success');
      setCmActionTask('');
      setCmActionDeadline('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendCircuitNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmNoticeTitle || !cmNoticeContent) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/circuit/notice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          title: cmNoticeTitle,
          content: cmNoticeContent
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to broadcast circuit notice');

      showFeedback(`Circuit-wide notice published and broadcast to all principals!`, 'success');
      setCmNoticeTitle('');
      setCmNoticeContent('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const circuitData = data.circuitData || {
    circuitName: 'Circuit 1',
    schoolsCount: 6,
    attendanceConcernSchools: 1,
    recentVisits: [],
    allocatedActions: [],
    circuitNotices: [],
    schoolsList: [],
    attendanceAlerts: []
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-emerald-500/10">
            <Building className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Assigned Circuit Schools</span>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{circuitData.schoolsCount} Schools</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Direct oversight scope (Circuit 1)</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-emerald-500/10">
            <AlertTriangle className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Attendance Concerns</span>
          <div className="text-2xl font-black font-mono text-red-400 mt-1">{circuitData.attendanceConcernSchools} Alert</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Average daily attendance &lt; 90%</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-emerald-500/10">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Allocated Follow-up Tasks</span>
          <div className="text-2xl font-black font-mono text-sky-400 mt-1">{circuitData.allocatedActions?.length || 0} Active</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Compliance checklist goals</p>
        </div>
      </div>

      {/* Main Grid: Info displays vs Mutation Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: School Management list & Attendance alert feed (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Circuit Schools Status list */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-white">Circuit School Registers & Principal Assignments</h3>
              <p className="text-xs text-[#AAA6A6]">Operational review of educational institutions in your jurisdiction</p>
            </div>

            <div className="space-y-3">
              {circuitData.schoolsList?.map((sch: any) => (
                <div key={sch.id} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-white block">{sch.name}</span>
                      <span className="text-[10px] text-[#AAA6A6]">Principal: {sch.principal} • EMIS: {sch.emisCode}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-950/20 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded-full font-bold uppercase font-mono">
                      Active
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-[#2A2727]/40">
                    <div>
                      <span className="text-[#706C6C] block uppercase font-bold text-[9px]">LURITS Compliance</span>
                      <span className="text-white font-bold">{sch.complianceRate}%</span>
                    </div>
                    <div>
                      <span className="text-[#706C6C] block uppercase font-bold text-[9px]">Avg Attendance</span>
                      <span className={`font-bold ${sch.avgAttendance < 90 ? 'text-red-400' : 'text-gray-300'}`}>
                        {sch.avgAttendance}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[#706C6C] block uppercase font-bold text-[9px]">Operational State</span>
                      <span className="text-emerald-400 font-bold">Stable</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* School Attendance Alerts */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider text-red-400">Circuit Attendance Warnings</h3>
            
            <div className="space-y-2">
              {circuitData.attendanceAlerts?.map((alert: any, idx: number) => (
                <div key={idx} className="p-3 bg-[#1A1111] border border-red-500/10 rounded-xl flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
                  <div className="text-xs">
                    <span className="text-white font-bold block">{alert.schoolName}</span>
                    <span className="text-[#AAA6A6]">Severe drop detected: <strong className="text-red-400">{alert.attendanceRate}%</strong> daily attendance for Gr.{alert.grade}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Interaction Forms (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider text-emerald-400">Circuit Manager Operational Console</h3>

            {/* Form 1: Log school operational visit */}
            <form onSubmit={handleRecordCircuitVisit} className="space-y-3 pt-2">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">1. Log Operational Visit Report</span>
              
              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Target School</label>
                <select 
                  value={cmVisitSchoolName}
                  onChange={(e) => {
                    setCmVisitSchoolName(e.target.value);
                    const sId = e.target.value.includes('Katlehong') ? 'sch_01' : 'sch_02';
                    setCmVisitSchoolId(sId);
                  }}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                >
                  <option value="Katlehong Secondary School">Katlehong Secondary School</option>
                  <option value="Sijabulile Secondary School">Sijabulile Secondary School</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Visit Focus</label>
                  <input 
                    type="text"
                    value={cmVisitFocus}
                    onChange={(e) => setCmVisitFocus(e.target.value)}
                    placeholder="e.g., Leadership Review"
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Leadership Assessment</label>
                  <select 
                    value={cmVisitStatus}
                    onChange={(e) => setCmVisitStatus(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Good">Exceeds compliance</option>
                    <option value="Adequate">Adequate compliance</option>
                    <option value="Concern">Immediate improvement needed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Operational & Infrastructure Notes</label>
                <textarea 
                  value={cmVisitNotes}
                  onChange={(e) => setCmVisitNotes(e.target.value)}
                  placeholder="e.g., Held operational review with SMT. Clean registers, but high learner absenteeism in Grade 11. Maintenance of classrooms needed."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white h-16 outline-none focus:border-emerald-500"
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Log Operational Visit
              </button>
            </form>

            {/* Form 2: Assign Action Item */}
            <form onSubmit={handleAssignCircuitAction} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">2. Assign Follow-Up Task / Action</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Target School</label>
                  <select 
                    value={cmActionSchoolName}
                    onChange={(e) => {
                      setCmActionSchoolName(e.target.value);
                      const sId = e.target.value.includes('Katlehong') ? 'sch_01' : 'sch_02';
                      setCmActionSchoolId(sId);
                    }}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Katlehong Secondary School">Katlehong Secondary School</option>
                    <option value="Sijabulile Secondary School">Sijabulile Secondary School</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Deadline Date</label>
                  <input 
                    type="date"
                    value={cmActionDeadline}
                    onChange={(e) => setCmActionDeadline(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Assigned Operational Mandate</label>
                <input 
                  type="text"
                  value={cmActionTask}
                  onChange={(e) => setCmActionTask(e.target.value)}
                  placeholder="e.g., Submit demographic alignment logs for duplicate LURITS IDs"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <ClipboardList className="h-3.5 w-3.5" />}
                Delegate Task to Principal
              </button>
            </form>

            {/* Form 3: Send Circuit Notice */}
            <form onSubmit={handleSendCircuitNotice} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">3. Broadcast Circuit Circular Notice</span>
              
              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Circular / Notice Title</label>
                <input 
                  type="text"
                  value={cmNoticeTitle}
                  onChange={(e) => setCmNoticeTitle(e.target.value)}
                  placeholder="e.g., Mandatory Principal Council Meeting - LURITS Cleanup Agenda"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Content / Directive text</label>
                <textarea 
                  value={cmNoticeContent}
                  onChange={(e) => setCmNoticeContent(e.target.value)}
                  placeholder="All principals must align their registers and clear demographic checksum errors prior to next Friday."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white h-16"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Broadcast Directive
              </button>
            </form>

          </div>

        </div>

      </div>

      {/* Lists section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Visits Log */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Operational Visit Report Log</h3>
          <div className="space-y-2">
            {circuitData.recentVisits?.map((visit: any, idx: number) => (
              <div key={idx} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-start">
                <div>
                  <strong className="text-white block">{visit.schoolName}</strong>
                  <span className="text-[#AAA6A6] text-[11px] block">{visit.notes || 'No visit summary recorded.'}</span>
                  <span className="text-[10px] text-[#706C6C]">Focus: {visit.focus} • Visited: {new Date(visit.date).toLocaleDateString()}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                  visit.status === 'Concern' ? 'bg-red-950/40 text-red-400' : 'bg-emerald-950/40 text-emerald-400'
                }`}>
                  {visit.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Items List */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Delegated School Tasks</h3>
          <div className="space-y-2">
            {circuitData.allocatedActions?.map((action: any, idx: number) => (
              <div key={idx} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-start">
                <div>
                  <strong className="text-white block">{action.schoolName}</strong>
                  <span className="text-[#AAA6A6] text-[11px] block">{action.task}</span>
                  <span className="text-[10px] text-[#706C6C]">Deadline: {new Date(action.deadline).toLocaleDateString()}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                  action.status === 'Pending' ? 'bg-amber-950/40 text-amber-400' : 'bg-blue-950/40 text-blue-400'
                }`}>
                  {action.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
