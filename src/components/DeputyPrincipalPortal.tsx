import React, { useState } from 'react';
import { 
  Users, Shield, Calendar, BookOpen, Clock, AlertTriangle, AlertOctagon, 
  Check, ArrowUpRight, Plus, Loader2, Sparkles, BookOpenCheck, CheckSquare, 
  Send, FileSpreadsheet, Key, Lock, Eye, Trash2, ShieldAlert, FileText, Smartphone
} from 'lucide-react';

interface DeputyPrincipalPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const DeputyPrincipalPortal: React.FC<DeputyPrincipalPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);

  // Forms in deputy view
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [escalateIssue, setEscalateIssue] = useState('');
  const [escalateSeverity, setEscalateSeverity] = useState('High');

  // Submit Notice (if Academic Administration delegated)
  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/notice/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ title: noticeTitle, content: noticeContent })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to publish notice');
      showFeedback(`School-wide notice published: "${noticeTitle}"`, 'success');
      setNoticeTitle('');
      setNoticeContent('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Calendar (if Academic Administration delegated)
  const handleCalendarApprove = async (eventId: string, approve: boolean) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school/calendar/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ eventId, approve })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to update calendar event');
      showFeedback(`Calendar event approved under delegated authority!`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Escalation (if Operational Reporting delegated)
  const handleDistrictEscalation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateIssue) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/curriculum/escalate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          subject: 'Infrastructure & Safety Escalation',
          issue: escalateIssue,
          severity: escalateSeverity
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to escalate issue');
      showFeedback(`Urgent escalation logged and dispatched to Circuit Manager!`, 'success');
      setEscalateIssue('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const profile = data.profileDetails;
  const metrics = data.metrics;
  const allowed = data.allowedFunctions;

  return (
    <div className="space-y-6" id="deputy-portal-view">
      
      {/* 1. DEPUTY PRINCIPAL PROFILE & DELEGATION SCOPE SUMMARY */}
      <div className="bg-[#151414] border border-[#2A2727] rounded-3xl p-6" id="deputy-profile-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#2196F3] font-bold uppercase tracking-wider mb-1">
              <Shield className="h-4 w-4 text-[#2196F3]" /> Commissioned Deputy Principal Profile
            </div>
            <h3 className="text-xl font-extrabold text-white">{profile.schoolName}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-blue-950/40 border border-blue-500/20 text-blue-400 text-[11px] font-bold rounded-lg flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400"></span> Subordinate Officer (Level 3)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Employee Number</span>
            <span className="text-white font-mono font-bold">{profile.employeeNumber}</span>
          </div>
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Job Title Role</span>
            <span className="text-white font-bold">{profile.jobTitle}</span>
          </div>
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60 text-emerald-400">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Active Delegated Areas</span>
            <span className="font-bold">{profile.delegatedAuthorities.length} Areas Commissioned</span>
          </div>
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60 text-red-400">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Independent Approval Limit</span>
            <span className="font-bold">{profile.approvalLimits}</span>
          </div>
        </div>
      </div>

      {/* 2. LIVE METRICS TELEMETRY GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4" id="deputy-metrics-grid">
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Learner Attendance</span>
          <div className="text-xl font-bold font-mono text-white">{metrics.learnerAttendance}%</div>
          <span className="text-[9px] text-[#AAA6A6]">Today's scanned logs</span>
        </div>
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Educator Attendance</span>
          <div className="text-xl font-bold font-mono text-white">{metrics.educatorAttendance}%</div>
          <span className="text-[9px] text-emerald-400">98% Weekly baseline</span>
        </div>
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Active Enrolment</span>
          <div className="text-xl font-bold font-mono text-[#2196F3]">{metrics.enrolment}</div>
          <span className="text-[9px] text-[#AAA6A6]">LURITS registered</span>
        </div>
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">CAPS Subject Coverage</span>
          <div className="text-xl font-bold font-mono text-white">{metrics.curriculumCoverage}%</div>
          <span className="text-[9px] text-emerald-400">On Target</span>
        </div>
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Amendments Awaiting</span>
          <div className="text-xl font-bold font-mono text-red-400">{metrics.marksAwaitingSubmission}</div>
          <span className="text-[9px] text-[#706C6C]">Pending approvals</span>
        </div>
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">At Risk Learners</span>
          <div className="text-xl font-bold font-mono text-red-500">{metrics.atRiskLearnersCount}</div>
          <span className="text-[9px] text-[#AAA6A6]">Urgent follow-ups</span>
        </div>
      </div>

      {/* 3. DYNAMIC UNLOCKED / LOCKED DELEGATED FUNCTIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="deputy-delegated-panels">

        {/* FUNCTION 1: ACADEMIC ADMINISTRATION (CALENDAR APPROVALS & NOTICES) */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl relative overflow-hidden" id="academic-admin-card">
          {!allowed.calendarApprovals && (
            <div className="absolute inset-0 bg-[#0C0B0B]/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
              <Lock className="h-10 w-10 text-red-500 mb-2" />
              <h5 className="text-sm font-extrabold text-white uppercase">Access Locked</h5>
              <p className="text-xs text-[#AAA6A6] max-w-xs mt-1">
                Formal delegation charter for <strong>Academic administration</strong> is not Active or has Expired. Please request renewal from the School Principal.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#2196F3]" /> Academic Administration (Delegated)
              </h4>
              <span className="text-[10px] text-emerald-400 font-bold uppercase">Charter Unlocked</span>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] text-[#AAA6A6] uppercase font-bold block">Approve School Calendar Events</span>
              {data.calendarEvents.map((evt: any) => (
                <div key={evt.id} className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white block">{evt.title}</span>
                    <span className="text-[#AAA6A6] text-[10px] font-mono">Date: {new Date(evt.date).toLocaleDateString()}</span>
                  </div>
                  <div>
                    {evt.approved ? (
                      <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 text-[10px] font-bold rounded">Approved</span>
                    ) : (
                      <button 
                        onClick={() => handleCalendarApprove(evt.id, true)}
                        className="px-2.5 py-1 bg-[#2196F3] hover:bg-blue-600 text-white rounded text-[10px] font-bold transition-all"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreateNotice} className="border-t border-[#2A2727] pt-4 space-y-3">
              <span className="text-[10px] text-[#AAA6A6] uppercase font-bold block">Broadcast School-wide Notice</span>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <input 
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="Notice Title"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#706C6C]"
                />
                <textarea 
                  rows={2}
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  placeholder="Notice Content..."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#706C6C]"
                ></textarea>
                <button type="submit" className="px-3 py-1 bg-[#2196F3] hover:bg-blue-600 text-white text-[11px] font-bold rounded-lg ml-auto transition-all">
                  Broadcast Notice
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* FUNCTION 2: ASSESSMENT COORDINATION (MODERATION & AMENDMENTS LIST) */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl relative overflow-hidden" id="assessment-coord-card">
          {!allowed.markAmendments && (
            <div className="absolute inset-0 bg-[#0C0B0B]/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
              <Lock className="h-10 w-10 text-red-500 mb-2" />
              <h5 className="text-sm font-extrabold text-white uppercase">Access Locked</h5>
              <p className="text-xs text-[#AAA6A6] max-w-xs mt-1">
                Formal delegation charter for <strong>Assessment coordination</strong> is not Active or has Expired. Please request renewal from the School Principal.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <BookOpenCheck className="h-4 w-4 text-[#2196F3]" /> Assessment Coordination (Delegated)
              </h4>
              <span className="text-[10px] text-emerald-400 font-bold uppercase">Charter Unlocked</span>
            </div>

            <p className="text-xs text-[#AAA6A6]">
              Review mark amendment requests awaiting submission. High-risk approvals are locked, but you have read-only audit transparency.
            </p>

            <div className="space-y-2">
              {data.markAmendments.map((amd: any) => (
                <div key={amd.id} className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60 text-xs flex justify-between items-center">
                  <div>
                    <span className="font-bold text-white block">{amd.learnerName}</span>
                    <span className="text-[#AAA6A6] text-[10px] block">{amd.subject} • {amd.assessmentName}</span>
                    <span className="text-[9px] text-[#706C6C]">Old: {amd.originalMark}% → Proposed: <strong className="text-emerald-400">{amd.proposedMark}%</strong></span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    amd.status === 'Approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                  }`}>
                    {amd.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FUNCTION 3: STAFF ATTENDANCE (STAFF ROLE REQUESTS & ATTENDANCE - EXPIRY BOUNDARY DEMO!) */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl relative overflow-hidden" id="staff-attendance-card">
          {!allowed.staffApprovals && (
            <div className="absolute inset-0 bg-[#0C0B0B]/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
              <Lock className="h-10 w-10 text-red-500 mb-2" />
              <h5 className="text-sm font-extrabold text-white uppercase">Access Denied: Expired Delegation</h5>
              <p className="text-xs text-[#AAA6A6] max-w-xs mt-1">
                The formal delegation charter for <strong>Staff attendance</strong> is marked as <strong className="text-red-400">"Expired"</strong> (End Date: 2025-12-31). In accordance with strict DBE role-isolation policies, access has been terminated automatically.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#2196F3]" /> Staff Attendance & Leave (Delegated)
              </h4>
              <span className="text-[10px] text-emerald-400 font-bold uppercase">Charter Unlocked</span>
            </div>

            <p className="text-xs text-[#AAA6A6]">Approved leave applications and role assignments for administrative/teaching staff.</p>
          </div>
        </div>

        {/* FUNCTION 4: OPERATIONAL REPORTING (DATA-QUALITY REVIEW & CIRCUIT ESCALATIONS) */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl relative overflow-hidden" id="operational-reporting-card">
          {!allowed.reports && (
            <div className="absolute inset-0 bg-[#0C0B0B]/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
              <Lock className="h-10 w-10 text-red-500 mb-2" />
              <h5 className="text-sm font-extrabold text-white uppercase">Access Locked</h5>
              <p className="text-xs text-[#AAA6A6] max-w-xs mt-1">
                Formal delegation charter for <strong>Operational reporting</strong> is not Active or has Expired. Please request renewal from the School Principal.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                <AlertOctagon className="h-4 w-4 text-[#2196F3]" /> Operational Reporting & EMIS (Delegated)
              </h4>
              <span className="text-[10px] text-emerald-400 font-bold uppercase">Charter Unlocked</span>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] text-[#AAA6A6] uppercase font-bold block">Escalate Safety or Infrastructure Issues to District</span>
              <form onSubmit={handleDistrictEscalation} className="space-y-2 text-xs">
                <select 
                  value={escalateSeverity}
                  onChange={(e) => setEscalateSeverity(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                  <option value="Critical">Critical Priority</option>
                </select>
                <textarea 
                  rows={2}
                  value={escalateIssue}
                  onChange={(e) => setEscalateIssue(e.target.value)}
                  placeholder="Describe building safety, localized weather damage, or sanitation failures..."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#706C6C]"
                ></textarea>
                <button type="submit" className="px-3 py-1.5 bg-[#2196F3] hover:bg-blue-600 text-white rounded-xl font-bold font-mono text-[11px] ml-auto block transition-all">
                  Submit Escalation
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>

      {/* 4. READ-ONLY DELEGATION MODEL TRANSPARENCY BLOCK */}
      <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-4" id="deputy-delegations-history">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <Key className="h-4 w-4 text-[#2196F3]" /> Delegated Power Charters Registry (Audit Trace)
          </h4>
          <p className="text-xs text-[#AAA6A6] mt-0.5">
            Historical audit log of governance commissions assigned to you by Mrs. Zanele Khumalo (School Principal). You are strictly forbidden from editing, approving, or managing your own power charters.
          </p>
        </div>

        <div className="space-y-3">
          {data.delegations.map((del: any) => (
            <div key={del.id} className="bg-[#201E1E] p-4 rounded-2xl border border-[#2A2727]/60 space-y-2 text-xs">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div>
                  <span className="font-extrabold text-white text-[13px] block">{del.permission}</span>
                  <span className="text-[10px] text-[#AAA6A6]">Delegated By: {del.delegatingAuthority === 'usr_school_principal' ? 'Mrs. Zanele Khumalo (Principal)' : 'District Director'}</span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  del.status === 'Active' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/25' : 
                  del.status === 'Expired' ? 'bg-amber-950/50 text-amber-500 border border-amber-500/20' : 
                  'bg-red-950 text-red-400 border border-red-500/20'
                }`}>
                  {del.status}
                </span>
              </div>
              <div className="bg-[#151414] p-2 rounded-xl text-[11px] text-[#AAA6A6]">
                <strong>Justification Purpose:</strong> "{del.reason}"
              </div>
              <div className="flex justify-between items-center text-[10px] text-[#706C6C]">
                <span>Validity Window: {new Date(del.startDate).toLocaleDateString()} — {new Date(del.endDate).toLocaleDateString()}</span>
                <span className="italic font-bold text-red-400 flex items-center gap-1">
                  <Lock className="h-3 w-3" /> No Edit Rights
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
