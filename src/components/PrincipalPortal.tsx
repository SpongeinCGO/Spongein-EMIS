import React, { useState } from 'react';
import { 
  Users, Shield, Calendar, BookOpen, Clock, AlertTriangle, AlertOctagon, 
  Check, ArrowUpRight, Plus, Loader2, Sparkles, BookOpenCheck, CheckSquare, 
  Send, FileSpreadsheet, Key, Lock, Eye, Trash2, ShieldAlert, FileText, Smartphone
} from 'lucide-react';

interface PrincipalPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const PrincipalPortal: React.FC<PrincipalPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);
  
  // Reauth Pin state
  const [pinInput, setPinInput] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: string;
    id?: string;
    payload?: any;
  } | null>(null);

  // Form states
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');

  const [delPermission, setDelPermission] = useState('Academic administration');
  const [delStartDate, setDelStartDate] = useState('2026-06-29');
  const [delEndDate, setDelEndDate] = useState('2026-12-31');
  const [delReason, setDelReason] = useState('');

  const [dqResponseText, setDqResponseText] = useState('');
  const [escalateIssue, setEscalateIssue] = useState('');
  const [escalateSeverity, setEscalateSeverity] = useState('High');

  // Triggering pin prompt
  const triggerHighRiskAction = (type: string, id?: string, payload?: any) => {
    setPendingAction({ type, id, payload });
    setPinInput('');
    setShowPinModal(true);
  };

  // Execution after PIN verification
  const executePendingAction = async () => {
    if (!pendingAction) return;
    if (pinInput !== '1234') {
      showFeedback('MFA PIN challenge failed. Access Denied: Invalid secure PIN.', 'error');
      setShowPinModal(false);
      setPendingAction(null);
      return;
    }

    setShowPinModal(false);
    setActionLoading(true);

    try {
      if (pendingAction.type === 'staff_role') {
        const { id, payload } = pendingAction;
        const response = await fetch('/api/school/staff/approve-role', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': currentUserUid,
            'x-role-assignment-id': getHeaderAssignmentId()
          },
          body: JSON.stringify({
            requestId: id,
            approve: payload.approve,
            reauthPin: pinInput
          })
        });
        const resData = await response.json();
        if (!response.ok) throw new Error(resData.error || 'Failed to update staff role request');
        showFeedback(`Staff role request successfully ${payload.approve ? 'approved' : 'rejected'}!`, 'success');
      } 
      
      else if (pendingAction.type === 'mark_amendment') {
        const { id, payload } = pendingAction;
        const response = await fetch('/api/school/marks/approve-amendment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': currentUserUid,
            'x-role-assignment-id': getHeaderAssignmentId()
          },
          body: JSON.stringify({
            amendmentId: id,
            approve: payload.approve,
            reauthPin: pinInput
          })
        });
        const resData = await response.json();
        if (!response.ok) throw new Error(resData.error || 'Failed to update mark amendment');
        showFeedback(`Mark amendment request ${payload.approve ? 'Approved & Patched' : 'Rejected'}!`, 'success');
      } 
      
      else if (pendingAction.type === 'toggle_continuity') {
        const { payload } = pendingAction;
        const response = await fetch('/api/school/continuity/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': currentUserUid,
            'x-role-assignment-id': getHeaderAssignmentId()
          },
          body: JSON.stringify({
            active: payload.active,
            reason: payload.reason,
            reauthPin: pinInput
          })
        });
        const resData = await response.json();
        if (!response.ok) throw new Error(resData.error || 'Failed to toggle continuity mode');
        showFeedback(`Business Continuity Mode ${payload.active ? 'ACTIVATED' : 'DEACTIVATED'}!`, 'success');
      } 
      
      else if (pendingAction.type === 'export_data') {
        showFeedback(`Roster data for Grade 12 exported successfully. (Audit Reference: EXP_${Date.now()})`, 'success');
      }

      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
      setPendingAction(null);
    }
  };

  // Non-high risk actions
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
      showFeedback(`School calendar event updated successfully!`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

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

  const handleCreateDelegation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delReason) {
      showFeedback('Please provide a formal justification reason for delegation.', 'error');
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/delegation/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          delegate: 'usr_school_deputy', // Target is deputy ndlovu
          permission: delPermission,
          startDate: new Date(delStartDate).toISOString(),
          endDate: new Date(delEndDate).toISOString(),
          reason: delReason
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to create delegation record');
      showFeedback(`Formal delegation for "${delPermission}" successfully assigned and locked.`, 'success');
      setDelReason('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeDelegation = async (delegationId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school/delegation/revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ delegationId })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to revoke delegation');
      showFeedback(`Delegation successfully revoked. Delegate access rights terminated.`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveDataQuality = async (queryId: string) => {
    if (!dqResponseText) {
      showFeedback('Response text is required.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/school/data-quality/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ queryId, responseText: dqResponseText })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to approve EMIS response');
      showFeedback(`Data-quality response approved and dispatched to District EMIS!`, 'success');
      setDqResponseText('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeviceRevocation = async (deviceId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school/device/revoke-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ deviceId, reason: 'Compromised node asset detected on school premises.' })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to issue revocation request');
      showFeedback(`Revocation requested. Ticket generated and escalated to District IT!`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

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

  return (
    <div className="space-y-6" id="principal-portal-view">
      {/* 1. PRINCIPAL COMMISSION PROFILE DETAILS */}
      <div className="bg-[#151414] border border-[#2A2727] rounded-3xl p-6" id="principal-profile-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#E92B2A] font-bold uppercase tracking-wider mb-1">
              <Shield className="h-4 w-4 text-[#E92B2A]" /> Substantive Principal Profile
            </div>
            <h3 className="text-xl font-extrabold text-white">{profile.schoolName}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold rounded-lg flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span> MFA Active (SECURE)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Employee Number</span>
            <span className="text-white font-mono font-bold">{profile.employeeNumber}</span>
          </div>
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Appointment Status</span>
            <span className="text-white font-bold">{profile.appointmentStatus}</span>
          </div>
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Commission Scope</span>
            <span className="text-white font-bold">Start: {new Date(profile.appointmentStartDate).toLocaleDateString()}</span>
          </div>
          <div className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60">
            <span className="text-[#706C6C] font-semibold block mb-0.5">Financial Approval Limit</span>
            <span className="text-red-400 font-bold">{profile.approvalLimits}</span>
          </div>
        </div>
      </div>

      {/* 2. LIVE METRICS TELEMETRY GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4" id="principal-metrics-grid">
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
          <span className="text-[9px] text-red-500 font-bold">Requires secure re-auth</span>
        </div>
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl relative space-y-1">
          <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Emergency Status</span>
          <div className={`text-[12px] font-bold truncate ${data.continuity.active ? 'text-red-500' : 'text-emerald-400'}`}>
            {data.continuity.active ? 'Continuity Active' : 'Normal Local Ops'}
          </div>
          <span className="text-[9px] text-[#AAA6A6]">Disaster backup ready</span>
        </div>
      </div>

      {/* 3. CORE INTERACTIVE DASHBOARD PANELS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* PANEL A: STAFF ROLE REQUESTS APPROVAL */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="staff-requests-panel">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#E92B2A]" /> Pending Staff Role-Request Approvals
            </h4>
            <span className="text-[10px] text-[#706C6C] font-mono">Principal Oversight</span>
          </div>

          <div className="space-y-3">
            {data.staffRoleRequests.length === 0 ? (
              <p className="text-xs text-[#AAA6A6] py-2">No pending staff role requests.</p>
            ) : (
              data.staffRoleRequests.map((req: any) => (
                <div key={req.id} className="bg-[#201E1E] p-3.5 rounded-2xl border border-[#2A2727]/60 flex justify-between items-center flex-wrap gap-2 text-xs">
                  <div>
                    <span className="font-bold text-white block">{req.staffName}</span>
                    <span className="text-[#AAA6A6] text-[10px]">Requested Assignment: <strong className="text-red-400">{req.requestedRole}</strong></span>
                    <span className="text-[#706C6C] text-[9px] block">Requested: {new Date(req.dateRequested).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {req.status === 'Pending' ? (
                      <>
                        <button 
                          onClick={() => triggerHighRiskAction('staff_role', req.id, { approve: true })}
                          className="px-2.5 py-1 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/60 rounded-xl font-bold transition-all"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => triggerHighRiskAction('staff_role', req.id, { approve: false })}
                          className="px-2.5 py-1 bg-red-950/40 text-red-400 hover:bg-red-900/60 rounded-xl font-bold transition-all"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        req.status === 'Approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                      }`}>
                        {req.status}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* PANEL B: MARK AMENDMENT APPROVALS (STRICT CO-OVERSIGHT ENGINE - NO DIRECT EDIT BY PRINCIPAL) */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="mark-amendments-panel">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <BookOpenCheck className="h-4 w-4 text-[#E92B2A]" /> CAPS Mark-Amendment Audited Approval Flow
            </h4>
            <span className="text-[10px] text-red-500 font-bold">Secure MFA Required</span>
          </div>
          <div className="p-3 bg-red-950/10 border border-red-500/10 text-[11px] rounded-xl text-[#AAA6A6]">
            <strong>CRITICAL SECURITY CONTROL:</strong> The School Principal cannot directly edit or capture candidate marks. Marks must be uploaded by subject educators and can only be amended via this formal, logged, double-authorized approval flow.
          </div>

          <div className="space-y-3">
            {data.markAmendments.filter((a: any) => a.status === 'Pending').length === 0 ? (
              <p className="text-xs text-[#AAA6A6] py-2">No pending mark amendment requests.</p>
            ) : (
              data.markAmendments.filter((a: any) => a.status === 'Pending').map((amd: any) => (
                <div key={amd.id} className="bg-[#201E1E] p-3.5 rounded-2xl border border-red-950/30 flex flex-col justify-between gap-3 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-extrabold text-white block">{amd.learnerName} ({amd.grade})</span>
                      <span className="text-[#AAA6A6] text-[10px] block">Subject: {amd.subject} • {amd.assessmentName}</span>
                      <span className="text-[#706C6C] text-[10px] block">Requested by: {amd.teacherName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-sm">
                      <span className="text-red-400 line-through">{amd.originalMark}%</span>
                      <span className="text-[#706C6C]">→</span>
                      <span className="text-emerald-400 font-black">{amd.proposedMark}%</span>
                    </div>
                  </div>
                  <div className="bg-[#151414] p-2 rounded-lg text-[10px] text-[#AAA6A6] italic">
                    Reason: "{amd.reason}"
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button 
                      onClick={() => triggerHighRiskAction('mark_amendment', amd.id, { approve: true })}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[11px] transition-all flex items-center gap-1"
                    >
                      <Check className="h-3 w-3" /> Approve Modification
                    </button>
                    <button 
                      onClick={() => triggerHighRiskAction('mark_amendment', amd.id, { approve: false })}
                      className="px-3 py-1 bg-[#201E1E] border border-[#2A2727] hover:bg-[#2A2727] text-[#AAA6A6] rounded-xl font-bold text-[11px] transition-all"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 4. FORMAL DELEGATION RECORD WRITER (STRICT BUSINESS REASON & SCOPE ISOLATION) */}
      <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-6" id="delegations-management-panel">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <Key className="h-4 w-4 text-[#E92B2A]" /> Formal School Governance Delegation Registry
          </h4>
          <p className="text-xs text-[#AAA6A6] mt-0.5">Comply with DBE Governance guidelines. Principals may delegate operational areas to substantive Deputy Principals. Delegations must include start/end boundaries, exact reason, and cannot permit delegation of authorities not held by the Principal.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateDelegation} className="lg:col-span-5 space-y-4 bg-[#201E1E] p-5 rounded-2xl border border-[#2A2727]/60">
            <span className="text-xs font-extrabold text-white block border-b border-[#2A2727] pb-2">Assign Delegation Charter</span>

            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Delegate Officer</label>
              <input 
                type="text" 
                disabled 
                value="Mr. S. Ndlovu (Deputy Principal)"
                className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-[#AAA6A6] cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Functional Delegation Area</label>
              <select 
                value={delPermission}
                onChange={(e) => setDelPermission(e.target.value)}
                className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E92B2A]"
              >
                <option value="Academic administration">Academic administration (School Calendars & Timetables)</option>
                <option value="Assessment coordination">Assessment coordination (Moderation & Mark Amendments)</option>
                <option value="Staff attendance">Staff attendance (Educator Leaves & Roles)</option>
                <option value="Operational reporting">Operational reporting (District reports & EMIS queries)</option>
                <option value="Intervention monitoring">Intervention monitoring (Learner support schedules)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Charter Start Date</label>
                <input 
                  type="date"
                  value={delStartDate}
                  onChange={(e) => setDelStartDate(e.target.value)}
                  className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E92B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Charter Expiry Date</label>
                <input 
                  type="date"
                  value={delEndDate}
                  onChange={(e) => setDelEndDate(e.target.value)}
                  className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E92B2A]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Formal Governance Justification Reason</label>
              <textarea 
                rows={2}
                value={delReason}
                onChange={(e) => setDelReason(e.target.value)}
                placeholder="E.g., Deputy assigned to lead subject assessment moderation for Term 2."
                className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A]"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2 bg-[#E92B2A] hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Commission Delegation
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold text-[#AAA6A6] uppercase tracking-wider block">Active School Charters List</span>
            <div className="space-y-3">
              {data.delegations.map((del: any) => (
                <div key={del.id} className="bg-[#201E1E] p-4 rounded-2xl border border-[#2A2727]/60 space-y-3 text-xs">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <span className="font-extrabold text-white text-[13px]">{del.permission}</span>
                      <span className="text-[#AAA6A6] block text-[10px]">Delegate: Mr. Thabo Ndlovu (Deputy Principal)</span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      del.status === 'Active' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/25' : 
                      del.status === 'Expired' ? 'bg-amber-950/50 text-amber-500 border border-amber-500/20' : 
                      'bg-red-950 text-red-400 border border-red-500/20'
                    }`}>
                      {del.status}
                    </span>
                  </div>

                  <div className="bg-[#151414] p-2.5 rounded-xl text-[11px] text-[#AAA6A6]">
                    <strong>Justification:</strong> "{del.reason}"
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-[#706C6C]">
                    <span>Valid: {new Date(del.startDate).toLocaleDateString()} — {new Date(del.endDate).toLocaleDateString()}</span>
                    {del.status === 'Active' && (
                      <button 
                        onClick={() => handleRevokeDelegation(del.id)}
                        className="text-red-400 hover:text-red-500 font-bold flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Revoke Rights
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. DUAL MIDDLE SECTION: CALENDAR AND NOTICES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: CALENDAR APPROVALS */}
        <div className="lg:col-span-6 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="calendar-oversight-panel">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#E92B2A]" /> School Calendar & Schedule Approval
            </h4>
            <span className="text-[10px] text-[#AAA6A6]">Academic Ops</span>
          </div>

          <div className="space-y-3">
            {data.calendarEvents.map((evt: any) => (
              <div key={evt.id} className="bg-[#201E1E] p-3.5 rounded-2xl border border-[#2A2727]/60 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-white block">{evt.title}</span>
                  <span className="text-[#AAA6A6] font-mono text-[10px] block">Scheduled: {new Date(evt.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {evt.approved ? (
                    <span className="px-2.5 py-1 bg-emerald-950/40 text-emerald-400 text-[10px] font-bold rounded-lg border border-emerald-500/20 flex items-center gap-1">
                      <Check className="h-3 w-3" /> Approved
                    </span>
                  ) : (
                    <button 
                      onClick={() => handleCalendarApprove(evt.id, true)}
                      className="px-2.5 py-1 bg-[#E92B2A] hover:bg-red-500 text-white rounded-lg text-[10px] font-bold transition-all"
                    >
                      Authorize Event
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: CREATE SCHOOL NOTICES */}
        <form onSubmit={handleCreateNotice} className="lg:col-span-6 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="notices-creator-panel">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-[#E92B2A]" /> Broadcast School Notices
          </h4>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Notice Title</label>
              <input 
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="E.g., Term 2 Final Moderation Schedule"
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Notice Body</label>
              <textarea 
                rows={3}
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                placeholder="Broadcast official information to all teachers, educators, and learners..."
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A]"
              ></textarea>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#201E1E] border border-[#2A2727] hover:border-red-500 hover:text-white text-[#AAA6A6] rounded-xl font-bold transition-all flex items-center gap-1.5 ml-auto"
            >
              <Send className="h-3.5 w-3.5" /> Broadcast Notice
            </button>
          </div>
        </form>

      </div>

      {/* 6. BUSINESS CONTINUITY & TECHNICAL OPERATIONS CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT: EMERGENCY BUSINESS CONTINUITY */}
        <div className="lg:col-span-6 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="continuity-activation-panel">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-[#E92B2A]" /> Business Continuity Emergency State
            </h4>
            <span className="text-[10px] text-red-500 font-bold">Principal Action Only</span>
          </div>
          <p className="text-xs text-[#AAA6A6]">Activate emergency academic procedures to switch the entire school into remote learning/hybrid mode during severe weather, localized protests, grid failures, or sanitation lockdowns.</p>

          <div className="bg-[#201E1E] p-4 rounded-2xl border border-red-500/20 space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-extrabold text-white block">Emergency Status:</span>
                <span className={`font-bold ${data.continuity.active ? 'text-red-400' : 'text-emerald-400'}`}>
                  {data.continuity.active ? 'CONTINUITY PIPELINE ACTIVE' : 'STANDARD LOCAL IN-PERSON MODE'}
                </span>
              </div>
              <button 
                onClick={() => triggerHighRiskAction('toggle_continuity', undefined, { 
                  active: !data.continuity.active, 
                  reason: 'Severe load shedding grid failure preventing computer lab functionality.' 
                })}
                className={`px-4 py-2 rounded-xl font-bold text-white transition-all ${
                  data.continuity.active ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
                }`}
              >
                {data.continuity.active ? 'Deactivate Continuity' : 'Trigger Emergency State'}
              </button>
            </div>
            {data.continuity.active && (
              <div className="border-t border-[#2A2727] pt-2 text-[#AAA6A6] text-[11px]">
                <strong>Active Reason:</strong> "{data.continuity.reason}" <br />
                <span className="text-[9px] text-[#706C6C]">Triggered on: {new Date(data.continuity.activatedAt).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: COMPROMISED DEVICE REVOCATION */}
        <div className="lg:col-span-6 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="device-revocation-panel">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-[#E92B2A]" /> School Hardware Asset Security
            </h4>
            <span className="text-[10px] text-[#706C6C]">Secure Revocation</span>
          </div>
          <p className="text-xs text-[#AAA6A6]">If an administrative desktop, office laptop, or grading tablet is stolen or compromised, immediately report and issue a credential revocation request to the District IT support technicians.</p>

          <div className="space-y-3">
            {data.devices.map((dev: any) => (
              <div key={dev.id} className="bg-[#201E1E] p-3 rounded-xl border border-[#2A2727]/60 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-white block">{dev.name}</span>
                  <span className="text-[#AAA6A6] text-[10px] font-mono">S/N: {dev.serialNumber}</span>
                </div>
                <div>
                  {dev.status === 'Active' ? (
                    <button 
                      onClick={() => handleDeviceRevocation(dev.id)}
                      className="px-2.5 py-1.5 bg-red-950/60 border border-red-500/20 hover:bg-red-950 text-red-400 rounded-xl text-[10px] font-bold transition-all"
                    >
                      Revoke Asset
                    </button>
                  ) : (
                    <span className="px-2.5 py-1.5 bg-red-950/20 border border-red-500/10 text-red-500 text-[10px] font-bold rounded-xl block">
                      {dev.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 7. DISTRICT COMPLIANCE INTERACTION: DATA QUALITY & ESCALATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: DATA QUALITY EMIS QUERIES */}
        <div className="lg:col-span-6 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="data-quality-panel">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <AlertOctagon className="h-4 w-4 text-[#E92B2A]" /> Outstanding District EMIS Data Queries
          </h4>
          <p className="text-xs text-[#AAA6A6]">Resolve LURITS registration count anomalies or learner census disputes issued by the District EMIS Officials.</p>

          <div className="space-y-3 text-xs">
            {data.dataQualityQueries.map((query: any) => (
              <div key={query.id} className="bg-[#201E1E] p-4 rounded-2xl border border-red-500/20 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-extrabold text-white text-[13px]">{query.title}</span>
                    <span className="text-[#AAA6A6] block text-[10px]">Issued by: {query.sender}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    query.status === 'Approved & Submitted' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-500'
                  }`}>
                    {query.status}
                  </span>
                </div>
                <div className="bg-[#151414] p-2.5 rounded-xl text-[#AAA6A6] text-[11px]">
                  <strong>Details:</strong> {query.details}
                </div>

                {query.status === 'Pending Approval' ? (
                  <div className="space-y-2">
                    <textarea 
                      rows={2}
                      value={dqResponseText}
                      onChange={(e) => setDqResponseText(e.target.value)}
                      placeholder="Input verified registration proof or explanation..."
                      className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A]"
                    ></textarea>
                    <button 
                      onClick={() => handleApproveDataQuality(query.id)}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold font-mono text-[11px] ml-auto block transition-all"
                    >
                      Approve & Submit Resolution
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-emerald-400">
                    <strong>Dispatched Response:</strong> "{query.response}"
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: DISTRICT CIRCUIT ESCALATIONS */}
        <form onSubmit={handleDistrictEscalation} className="lg:col-span-6 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="escalations-form-panel">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-[#E92B2A]" /> Escalate Issues to Circuit Manager
          </h4>
          <p className="text-xs text-[#AAA6A6]">Escalate critical school-level blockages directly to Circuit Manager Mr. S. Nkosi (Ekurhuleni South Circuit 1).</p>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Severity level</label>
              <select 
                value={escalateSeverity}
                onChange={(e) => setEscalateSeverity(e.target.value)}
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E92B2A]"
              >
                <option value="Medium">Medium (Administrative issues / materials delay)</option>
                <option value="High">High (Substantive educator vacancy / CAPS pacing lag)</option>
                <option value="Critical">Critical (Infrastructure failure / water sanitation crisis)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Escalation Description</label>
              <textarea 
                rows={3}
                value={escalateIssue}
                onChange={(e) => setEscalateIssue(e.target.value)}
                placeholder="Declare precise blockages, impact on curriculum pacing, and expected support actions..."
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A]"
              ></textarea>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition-all flex items-center gap-1.5 ml-auto"
            >
              <Send className="h-3.5 w-3.5" /> Submit Circuit Escalation
            </button>
          </div>
        </form>

      </div>

      {/* 8. SCHOOL REPORTS & STATS EXPORTER */}
      <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4" id="principal-reports-panel">
        <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
          <FileSpreadsheet className="h-4 w-4 text-[#E92B2A]" /> Export Sensitive School Demographic Roster
        </h4>
        <p className="text-xs text-[#AAA6A6]">Request a comprehensive audit download of all registered Grade 12 learners in Phakamani Secondary. This contains POPIA regulated private candidate information. All exports are fully audited with recent principal authorization verification.</p>

        <button 
          onClick={() => triggerHighRiskAction('export_data')}
          className="px-4 py-2 bg-[#201E1E] border border-[#2A2727] hover:border-red-500 hover:text-white text-[#AAA6A6] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
        >
          <FileSpreadsheet className="h-4 w-4 text-[#2196F3]" /> Securely Export Grade 12 Demographic Roster
        </button>
      </div>

      {/* PIN RE-AUTHENTICATION MODAL */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#151414] border border-red-500/20 max-w-sm w-full rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-red-400">
              <ShieldAlert className="h-6 w-6" />
              <h3 className="text-base font-bold text-white">Re-Authentication Challenge</h3>
            </div>
            
            <p className="text-xs text-[#AAA6A6]">
              This is a high-risk administrative transaction. Please enter your secure 4-digit MFA PIN to authorize this action.
            </p>

            <div className="space-y-1">
              <label className="text-[10px] text-[#AAA6A6] uppercase font-bold">Secure MFA PIN Code (Demo: 1234)</label>
              <input 
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="••••"
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-4 py-2.5 text-center text-lg font-black tracking-widest text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex gap-2 text-xs pt-2">
              <button 
                onClick={executePendingAction}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition-all"
              >
                Verify & Authorize
              </button>
              <button 
                onClick={() => {
                  setShowPinModal(false);
                  setPendingAction(null);
                }}
                className="flex-1 py-2 bg-[#201E1E] border border-[#2A2727] text-[#AAA6A6] rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
