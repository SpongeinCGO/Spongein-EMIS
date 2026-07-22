import React, { useState } from 'react';
import { 
  Users, UserCheck, Calendar, ClipboardCheck, Link, ShieldCheck, 
  FileSpreadsheet, FilePlus, UserX, UserCheck2, RefreshCw, 
  Key, LogOut, ArrowRightLeft, FileUp, AlertTriangle, Send, 
  CheckCircle, Plus, Edit, Trash2, X, Download, ShieldAlert, BadgeInfo
} from 'lucide-react';

interface SchoolAdminPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => Promise<void>;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

type TabType = 'profile' | 'learners' | 'attendance' | 'assessments' | 'guardians' | 'staff' | 'export';

export function SchoolAdminPortal({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}: SchoolAdminPortalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [submitting, setSubmitting] = useState(false);

  // Modal / Form States
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [reauthPin, setReauthPin] = useState('');

  // 1. Learner form state
  const [learnerForm, setLearnerForm] = useState({
    id: '', name: '', surname: '', idNumber: '', grade: 12, classSection: '12A', guardianName: '', guardianPhone: ''
  });

  // 2. Learner movement state
  const [movementForm, setMovementForm] = useState({
    learnerId: '', type: 'Admitted', fromSchool: 'N/A', toSchool: 'Phakamani Secondary School'
  });

  // 3. Attendance correction state
  const [attendanceForm, setAttendanceForm] = useState({
    learnerId: '', date: new Date().toISOString().split('T')[0], originalStatus: 'Absent', correctedStatus: 'Present (Authorized)', reason: ''
  });

  // 4. Assessment schedule state
  const [assessmentForm, setAssessmentForm] = useState({
    subject: 'Mathematics', grade: 12, taskName: '', date: new Date().toISOString().split('T')[0], scriptsExpected: 45
  });

  // 5. Guardian state
  const [guardianForm, setGuardianForm] = useState({
    guardianEmail: '', guardianName: '', learnerId: '', relationship: 'Mother'
  });

  // 6. Staff state
  const [staffForm, setStaffForm] = useState({
    staffUid: '', staffName: '', email: '', mobileNumber: '', initialRole: 'Teacher' as any, requestedRole: 'Subject Head' as any, movementType: 'Maternity Leave', reason: ''
  });

  // 7. POPIA Export Form State
  const [exportForm, setExportForm] = useState({
    recipient: '', purpose: ''
  });

  const profile = data?.profileDetails || {};
  const metrics = data?.metrics || {};
  const learnersList = data?.learners || [];
  const movements = data?.learnerMovements || [];
  const corrections = data?.attendanceCorrections || [];
  const assessments = data?.assessmentSchedules || [];
  const guardianLinks = data?.guardianLinks || [];
  const staffRequests = data?.staffRoleRequests || [];
  const supportTickets = data?.supportTickets || [];

  const executePostAction = async (endpoint: string, bodyPayload: any, successMessage: string) => {
    setSubmitting(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify(bodyPayload)
      });
      const res = await response.json();
      if (!response.ok) {
        throw new Error(res.error || 'Server error during transaction processing.');
      }
      showFeedback(successMessage, 'success');
      setActiveModal(null);
      setReauthPin('');
      await loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateLearner = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/learner/create',
      learnerForm,
      `Provisional record created for ${learnerForm.name} ${learnerForm.surname}.`
    );
  };

  const handleUpdateLearner = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/learner/update',
      { id: learnerForm.id, idNumber: learnerForm.idNumber, guardianName: learnerForm.guardianName, guardianPhone: learnerForm.guardianPhone },
      'Learner contact parameters updated.'
    );
  };

  const handleRecordMovement = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/learner/movement',
      movementForm,
      'Learner movement tracked successfully.'
    );
  };

  const handleCaptureCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reauthPin) {
      showFeedback('MFA Secure PIN challenge is required.', 'error');
      return;
    }
    executePostAction(
      '/api/school/admin/attendance/correction',
      { ...attendanceForm, reauthPin },
      'Authorized attendance correction accepted and saved to history.'
    );
  };

  const handleCreateAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/assessment/schedule',
      assessmentForm,
      `Scheduled Term Assessment Task: ${assessmentForm.taskName}`
    );
  };

  const handleVerifyMarks = (isOfficialSubmission: boolean) => {
    executePostAction(
      '/api/school/admin/assessment/verify-marks',
      { isOfficialMarksSubmission: isOfficialSubmission },
      'Marks processing verified successfully.'
    );
  };

  const handleInviteGuardian = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/guardian/invite',
      guardianForm,
      `Guardian link request initialized for ${guardianForm.guardianName}.`
    );
  };

  const handleApproveGuardian = (linkId: string) => {
    executePostAction(
      '/api/school/admin/guardian/approve-link',
      { linkId },
      'Guardian link authorized and verified.'
    );
  };

  const handleRevokeGuardian = (linkId: string) => {
    executePostAction(
      '/api/school/admin/guardian/revoke-link',
      { linkId },
      'Guardian link relationship revoked.'
    );
  };

  const handleOnboardStaff = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/staff/onboard-request',
      staffForm,
      `Staff onboarding profile generated for ${staffForm.staffName}.`
    );
  };

  const handleRequestRole = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/staff/request-role',
      { targetStaffUid: staffForm.staffUid, staffName: staffForm.staffName, requestedRole: staffForm.requestedRole },
      `Requested role mapping '${staffForm.requestedRole}' for review.`
    );
  };

  const handleRecordStaffMovement = (e: React.FormEvent) => {
    e.preventDefault();
    executePostAction(
      '/api/school/admin/staff/movement',
      { staffUid: staffForm.staffUid, staffName: staffForm.staffName, movementType: staffForm.movementType, date: new Date().toISOString().split('T')[0], reason: staffForm.reason },
      `Staff movement tracked.`
    );
  };

  const handleDisableStaff = (staffUid: string) => {
    executePostAction(
      '/api/school/admin/staff/disable-access',
      { staffUid, reason: 'Staff member departed' },
      'Staff login credentials and LURITS access requests immediately disabled.'
    );
  };

  const handlePOPIAExport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exportForm.recipient.trim() || !exportForm.purpose.trim()) {
      showFeedback('Please fill out both recipient and processing purpose.', 'error');
      return;
    }
    // Direct browser redirect download link to leverage server headers
    window.open(`/api/school/admin/export?schoolId=${data?.schoolId}&recipient=${encodeURIComponent(exportForm.recipient)}&purpose=${encodeURIComponent(exportForm.purpose)}&userId=${currentUserUid}&activeRoleAssignmentId=${getHeaderAssignmentId()}`, '_blank');
    showFeedback('POPIA compliant download initiated. Logged in audit logs.', 'success');
    setActiveModal(null);
  };

  return (
    <div className="bg-[#100F0F] rounded-3xl border border-[#201E1E] p-6 space-y-6" id="school-admin-portal-root">
      
      {/* 1. BRANDING & HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#201E1E] pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-950/40 border border-[#E92B2A]/30 rounded-2xl text-[#E92B2A]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-white tracking-tight">School Administrator Deck</h1>
              <span className="px-2 py-0.5 bg-red-950 text-[#E92B2A] text-[9px] font-bold rounded uppercase tracking-wider border border-[#E92B2A]/20">
                ACTIVE DECK
              </span>
            </div>
            <p className="text-xs text-[#AAA6A6] font-mono">Phakamani Secondary School • EMIS 1029481</p>
          </div>
        </div>

        {/* Sync Indicator */}
        <div className="flex items-center gap-2 bg-[#151414] border border-[#201E1E] px-4 py-2 rounded-2xl text-xs font-bold text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>LURITS Synchronisation Sync: Operational</span>
        </div>
      </div>

      {/* 2. PORTAL TABS */}
      <div className="flex flex-wrap gap-2 border-b border-[#201E1E] pb-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'profile' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <BadgeInfo className="h-4 w-4" /> Admin Profile
        </button>
        <button
          onClick={() => setActiveTab('learners')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'learners' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" /> Learners Admin
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'attendance' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" /> Attendance Corrections
        </button>
        <button
          onClick={() => setActiveTab('assessments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'assessments' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <Calendar className="h-4 w-4" /> Script Logistics
        </button>
        <button
          onClick={() => setActiveTab('guardians')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'guardians' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <Link className="h-4 w-4" /> Guardian Links
        </button>
        <button
          onClick={() => setActiveTab('staff')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'staff' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <UserCheck className="h-4 w-4" /> Staff Admin
        </button>
        <button
          onClick={() => setActiveTab('export')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'export' ? 'bg-[#201E1E] text-[#E92B2A] border border-[#E92B2A]/30' : 'text-[#AAA6A6] hover:bg-[#151414] hover:text-white'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" /> POPIA Export
        </button>
      </div>

      {/* 3. CORE VIEWS */}
      
      {/* PROFILE & SUMMARY SUMMARY DASHBOARD */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Admin Profile Card */}
            <div className="lg:col-span-1 bg-[#151414] border border-[#201E1E] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Commission Profile</h3>
              
              <div className="flex items-center gap-3">
                <img 
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200" 
                  alt="David Maponya" 
                  className="h-14 w-14 rounded-2xl object-cover border border-[#201E1E]"
                />
                <div>
                  <h4 className="text-white text-sm font-bold">Mr. David M. Maponya</h4>
                  <p className="text-[11px] text-[#E92B2A] font-mono">Senior Administrator (Level 3)</p>
                </div>
              </div>

              <div className="space-y-2 text-xs border-t border-[#201E1E] pt-4 font-mono">
                <div className="flex justify-between"><span className="text-[#AAA6A6]">Persal Number:</span> <span className="text-white font-bold">{profile.employeeNumber}</span></div>
                <div className="flex justify-between"><span className="text-[#AAA6A6]">Status:</span> <span className="text-emerald-400 font-bold">{profile.appointmentStatus}</span></div>
                <div className="flex justify-between"><span className="text-[#AAA6A6]">Placement Start:</span> <span className="text-white">{new Date(profile.appointmentStartDate).toLocaleDateString()}</span></div>
                <div className="flex justify-between"><span className="text-[#AAA6A6]">Placement End:</span> <span className="text-white">{new Date(profile.appointmentEndDate).toLocaleDateString()}</span></div>
                <div className="flex justify-between"><span className="text-[#AAA6A6]">MFA Lock Status:</span> <span className="text-emerald-400 font-bold">{profile.mfaStatus}</span></div>
              </div>

              <div className="bg-[#201E1E] p-3 rounded-xl border border-red-950 space-y-1.5">
                <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Assigned Administrative Scopes</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className={`p-1.5 rounded border text-center ${profile.permissions?.enrolment ? 'bg-emerald-950/30 text-emerald-400 border-emerald-500/20' : 'bg-red-950/30 text-red-400 border-red-500/20'}`}>Enrolment: Allowed</div>
                  <div className={`p-1.5 rounded border text-center ${profile.permissions?.attendance ? 'bg-emerald-950/30 text-emerald-400 border-emerald-500/20' : 'bg-red-950/30 text-red-400 border-red-500/20'}`}>Attendance: Allowed</div>
                  <div className={`p-1.5 rounded border text-center ${profile.permissions?.assessment ? 'bg-emerald-950/30 text-emerald-400 border-emerald-500/20' : 'bg-red-950/30 text-red-400 border-red-500/20'}`}>Assessments: Allowed</div>
                  <div className={`p-1.5 rounded border text-center ${profile.permissions?.export ? 'bg-emerald-950/30 text-emerald-400 border-emerald-500/20' : 'bg-red-950/30 text-red-400 border-red-500/20'}`}>POPIA Export: Allowed</div>
                </div>
              </div>
            </div>

            {/* Right Column: Summarized Metrics */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Departmental Handover Summary</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-[#AAA6A6] font-mono uppercase font-semibold">Provisional Enrolments</span>
                  <div className="text-2xl font-black text-white">{metrics.newPendingAdmissionsCount}</div>
                  <p className="text-[10px] text-[#E92B2A] font-mono">LURITS Sync Pending</p>
                </div>
                <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-[#AAA6A6] font-mono uppercase font-semibold">Parent Linking Rate</span>
                  <div className="text-2xl font-black text-white">{metrics.parentLinkingRate}</div>
                  <p className="text-[10px] text-[#AAA6A6] font-mono">{guardianLinks.filter((g: any) => g.status === 'Approved').length} relationships mapped</p>
                </div>
                <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-[#AAA6A6] font-mono uppercase font-semibold">Class Assignments</span>
                  <div className="text-2xl font-black text-white">{metrics.classAssignmentsRate}</div>
                  <p className="text-[10px] text-emerald-400 font-mono">100% Placed</p>
                </div>
                <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-[#AAA6A6] font-mono uppercase font-semibold">Daily Registers Captured</span>
                  <div className="text-2xl font-black text-white">{metrics.attendanceCaptureStatus}</div>
                  <p className="text-[10px] text-emerald-400 font-mono">100% complete today</p>
                </div>
                <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-[#AAA6A6] font-mono uppercase font-semibold">Tracked Missing Papers</span>
                  <div className="text-2xl font-black text-red-500">{metrics.missingScriptsCount}</div>
                  <p className="text-[10px] text-red-400 font-mono">Requires investigation</p>
                </div>
                <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl space-y-2">
                  <span className="text-[10px] text-[#AAA6A6] font-mono uppercase font-semibold">Open IT Support Queries</span>
                  <div className="text-2xl font-black text-white">{metrics.openSupportTicketsCount}</div>
                  <p className="text-[10px] text-[#AAA6A6] font-mono">LURITS schema mismatches</p>
                </div>
              </div>

              {/* LURITS sync alert */}
              <div className="p-4 bg-[#201E1E] border border-red-950 rounded-2xl flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-[#E92B2A] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide">National LURITS Real-time Sync Hub</h4>
                  <p className="text-xs text-[#AAA6A6]">
                    Your administrative commissions authorize direct real-time sync with provincial LURITS databases. Any record updates, transfers, or duplicate ID resolutions are synchronized on standard daily batch loops.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODULE 1: LEARNERS ADMINISTRATION */}
      {activeTab === 'learners' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Learner Administration Module</h3>
            <button
              onClick={() => {
                setLearnerForm({ id: '', name: '', surname: '', idNumber: '', grade: 12, classSection: '12A', guardianName: '', guardianPhone: '' });
                setActiveModal('createLearner');
              }}
              className="px-4 py-2 bg-[#E92B2A] text-white text-xs font-bold rounded-xl hover:bg-[#c12221] transition-all flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Add Provisional Learner
            </button>
          </div>

          {/* Table */}
          <div className="bg-[#151414] border border-[#201E1E] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#201E1E] text-slate-400 font-mono text-[10px] uppercase">
                  <th className="p-4">Learner Profile</th>
                  <th className="p-4">Identity Number</th>
                  <th className="p-4">Grade & Section</th>
                  <th className="p-4">Attendance Rate</th>
                  <th className="p-4">Primary Contact</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#201E1E] text-xs">
                {learnersList.map((l: any) => (
                  <tr key={l.id} className="hover:bg-[#1C1A1A]/50 transition-all">
                    <td className="p-4 font-bold text-white">
                      <div>{l.name} {l.surname}</div>
                      <div className="text-[10px] text-[#706C6C] font-mono font-normal">UID: {l.id}</div>
                    </td>
                    <td className="p-4 font-mono text-slate-300">{l.idNumber}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-[#201E1E] border border-[#2A2727] text-white rounded-lg text-[11px] font-bold">
                        Grade {l.grade}{l.classSection}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold">
                      <span className={l.attendanceRate < 80 ? 'text-red-400' : 'text-emerald-400'}>
                        {l.attendanceRate}%
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">
                      <div>{l.guardianName || "Unlinked"}</div>
                      <div className="text-[10px] text-[#AAA6A6]">{l.guardianPhone}</div>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setLearnerForm({ ...l });
                          setActiveModal('updateLearner');
                        }}
                        className="px-2 py-1 bg-[#201E1E] hover:bg-[#2A2727] text-slate-300 rounded border border-[#2A2727] text-[10px]"
                      >
                        Edit Fields
                      </button>
                      <button
                        onClick={() => {
                          setMovementForm({ learnerId: l.id, type: 'Transferred Out', fromSchool: 'Phakamani Secondary School', toSchool: '' });
                          setActiveModal('recordMovement');
                        }}
                        className="px-2 py-1 bg-[#201E1E] hover:bg-amber-950/30 hover:text-amber-400 text-slate-300 rounded border border-[#2A2727] text-[10px]"
                      >
                        Track Transfer
                      </button>
                      <button
                        onClick={() => {
                          setLearnerForm({ ...l });
                          setActiveModal('flagDuplicate');
                        }}
                        className="px-2 py-1 bg-[#201E1E] hover:bg-red-950/30 hover:text-red-400 text-slate-300 rounded border border-[#2A2727] text-[10px]"
                      >
                        Flag ID Duplicate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Movements History preservation list */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider font-mono">Preserved Learner Movement Log</h4>
            <div className="bg-[#151414] border border-[#201E1E] rounded-2xl p-4 divide-y divide-[#201E1E]">
              {movements.map((m: any) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="font-bold text-white">{m.learnerName}</span>
                    <span className="text-[10px] text-[#AAA6A6] block">{m.type} • From {m.fromSchool} to {m.toSchool}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 text-[10px]">{new Date(m.date).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: ATTENDANCE CORRECTIONS */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Attendance Corrections Audit Deck</h3>
              <p className="text-xs text-[#AAA6A6]">Submit authorized administrative corrections with secure PIN re-authentication.</p>
            </div>
            <button
              onClick={() => setActiveModal('attendanceCorrection')}
              className="px-4 py-2 bg-[#E92B2A] text-white text-xs font-bold rounded-xl hover:bg-[#c12221] transition-all flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Capture Approved Correction
            </button>
          </div>

          <div className="bg-[#151414] border border-[#201E1E] rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wide">Register Incomplete Gaps (Escalation Queue)</h4>
            <div className="p-4 bg-yellow-950/20 border border-yellow-500/20 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                <div className="space-y-0.5 text-xs">
                  <p className="text-slate-100 font-bold">Grade 11B Register Gaps Detected</p>
                  <p className="text-[#AAA6A6]">No register submitted by educator on Wednesday, 24th June.</p>
                </div>
              </div>
              <button
                onClick={() => executePostAction('/api/school/admin/attendance/escalate', { grade: 11, classSection: 'B', notes: 'Repeated failing to submit registers.' }, 'Grade 11B gap successfully escalated to District EMIS.')}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-lg transition-all"
              >
                Escalate Gap to District
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider font-mono">Attendance Modification Audit Log</h4>
            <div className="bg-[#151414] border border-[#201E1E] rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#201E1E] text-slate-400 font-mono text-[10px] uppercase">
                    <th className="p-4">Date Adjusted</th>
                    <th className="p-4">Learner</th>
                    <th className="p-4">Correction Mapping</th>
                    <th className="p-4">Formal Justification Reason</th>
                    <th className="p-4">Captured By UID</th>
                    <th className="p-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#201E1E] text-xs font-mono">
                  {corrections.map((c: any) => (
                    <tr key={c.id} className="hover:bg-[#1C1A1A]/30 transition-all">
                      <td className="p-4 text-slate-300 font-bold">{c.date}</td>
                      <td className="p-4 text-white">{c.learnerName}</td>
                      <td className="p-4">
                        <span className="text-red-400 font-bold">{c.originalStatus}</span>
                        <span className="text-slate-400 mx-1.5">→</span>
                        <span className="text-emerald-400 font-bold">{c.correctedStatus}</span>
                      </td>
                      <td className="p-4 text-slate-300 italic">"{c.reason}"</td>
                      <td className="p-4 text-[#AAA6A6]">{c.capturedBy}</td>
                      <td className="p-4 text-right text-[#AAA6A6] text-[10px]">{new Date(c.dateCaptured).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: ASSESSMENT SCRIPT LOGISTICS */}
      {activeTab === 'assessments' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Assessment Script Logistics Module</h3>
              <p className="text-xs text-[#AAA6A6]">Schedule tests, track script intake counts, mark absents, and perform batch imports.</p>
            </div>
            <button
              onClick={() => setActiveModal('createAssessment')}
              className="px-4 py-2 bg-[#E92B2A] text-white text-xs font-bold rounded-xl hover:bg-[#c12221] transition-all flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Create Assessment Schedule
            </button>
          </div>

          {/* Quick Mock Actions */}
          <div className="bg-[#151414] border border-[#201E1E] p-4 rounded-2xl flex flex-wrap gap-3 items-center justify-between">
            <span className="text-xs font-mono text-[#AAA6A6]">Rapid Workflow Sync:</span>
            <div className="flex gap-2">
              <button
                onClick={() => executePostAction('/api/school/admin/assessment/batch-upload', { manifestName: 'CAPS-TERM2-MATHS-G12.xml', expectedCount: 45 }, 'Maths G12 Manifest verified and synced.')}
                className="px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] text-white rounded-xl text-xs hover:border-[#E92B2A] transition-all flex items-center gap-1.5"
              >
                <FileUp className="h-3.5 w-3.5 text-blue-400" /> Batch Upload Manifest
              </button>
              
              {/* RESTRICTED MARK VERIFICATION - DEMONSTRATE SECURITY */}
              <button
                onClick={() => handleVerifyMarks(false)}
                className="px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] text-white rounded-xl text-xs hover:border-[#E92B2A] transition-all flex items-center gap-1.5"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Verify Academic Marks (Requires Teacher Role)
              </button>
            </div>
          </div>

          {/* Assessment List */}
          <div className="bg-[#151414] border border-[#201E1E] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#201E1E] text-slate-400 font-mono text-[10px] uppercase">
                  <th className="p-4">Assessment Details</th>
                  <th className="p-4">Scheduled Date</th>
                  <th className="p-4">Expected Papers</th>
                  <th className="p-4">Scripts Received</th>
                  <th className="p-4">Missing Scripts</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#201E1E] text-xs font-mono">
                {assessments.map((a: any) => (
                  <tr key={a.id} className="hover:bg-[#1C1A1A]/30 transition-all">
                    <td className="p-4">
                      <div className="font-bold text-white">{a.taskName}</div>
                      <div className="text-[10px] text-[#AAA6A6]">{a.subject} • Grade {a.grade}</div>
                    </td>
                    <td className="p-4 text-slate-300">{a.date}</td>
                    <td className="p-4 font-bold text-slate-100">{a.scriptsExpected}</td>
                    <td className="p-4 text-emerald-400 font-bold">{a.scriptsReceived}</td>
                    <td className="p-4 text-red-400 font-bold">{a.missingScripts}</td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => executePostAction('/api/school/admin/assessment/track-scripts', { scheduleId: a.id, scriptsReceived: a.scriptsExpected - 1, missingScripts: 1, status: 'Completed' }, 'Script intake counts tracked successfully.')}
                        className="px-2 py-1 bg-[#201E1E] hover:bg-[#2A2727] text-slate-300 rounded border border-[#2A2727] text-[10px]"
                      >
                        Track Script Intake
                      </button>
                      <button
                        onClick={() => executePostAction('/api/school/admin/assessment/record-absent', { scheduleId: a.id, learnerId: 'lrn_lungelo' }, 'Recorded absent learner.')}
                        className="px-2 py-1 bg-[#201E1E] hover:bg-amber-950/30 hover:text-amber-400 text-slate-300 rounded border border-[#2A2727] text-[10px]"
                      >
                        Log Absent Learner
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODULE 4: GUARDIAN RELATIONSHIPS */}
      {activeTab === 'guardians' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Guardian Link Registry</h3>
              <p className="text-xs text-[#AAA6A6]">Maintain verified linkages between authorized family guardians and learners.</p>
            </div>
            <button
              onClick={() => setActiveModal('inviteGuardian')}
              className="px-4 py-2 bg-[#E92B2A] text-white text-xs font-bold rounded-xl hover:bg-[#c12221] transition-all flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Request Parent/Guardian Link
            </button>
          </div>

          <div className="bg-[#151414] border border-[#201E1E] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#201E1E] text-slate-400 font-mono text-[10px] uppercase">
                  <th className="p-4">Guardian Contact</th>
                  <th className="p-4">Learner Mapping</th>
                  <th className="p-4">Relationship declared</th>
                  <th className="p-4">ID Verification</th>
                  <th className="p-4">Approval Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#201E1E] text-xs">
                {guardianLinks.map((g: any) => (
                  <tr key={g.id} className="hover:bg-[#1C1A1A]/30 transition-all font-mono">
                    <td className="p-4">
                      <div className="font-bold text-white">{g.guardianName}</div>
                      <div className="text-[10px] text-[#AAA6A6]">{g.guardianEmail}</div>
                    </td>
                    <td className="p-4 text-slate-200">{g.learnerName}</td>
                    <td className="p-4 text-slate-400">{g.relationship}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${g.verifiedIdStatus === 'Verified' ? 'bg-emerald-950/40 border border-emerald-500/20 text-emerald-400' : 'bg-amber-950/40 border border-amber-500/20 text-amber-400'}`}>
                        {g.verifiedIdStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${g.status === 'Approved' ? 'bg-emerald-950 text-emerald-400' : g.status === 'Revoked' ? 'bg-red-950 text-red-400' : 'bg-slate-850 text-slate-300'}`}>
                        {g.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {g.status === 'Pending Approval' && (
                        <button
                          onClick={() => handleApproveGuardian(g.id)}
                          className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[10px]"
                        >
                          Approve Link
                        </button>
                      )}
                      {g.status !== 'Revoked' && (
                        <button
                          onClick={() => handleRevokeGuardian(g.id)}
                          className="px-2 py-1 bg-[#201E1E] hover:bg-red-950 hover:text-red-400 text-slate-300 rounded border border-[#2A2727] text-[10px]"
                        >
                          Revoke Link
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODULE 5: STAFF DIRECTORY & ROLES */}
      {activeTab === 'staff' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">School Staff Directory</h3>
              <p className="text-xs text-[#AAA6A6]">Onboard educators, update contact listings, request granular role promotions, and track movements.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveModal('onboardStaff')}
                className="px-3 py-1.5 bg-[#E92B2A] text-white text-xs font-bold rounded-xl hover:bg-[#c12221] transition-all flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Onboard Staff
              </button>
              <button
                onClick={() => setActiveModal('requestRole')}
                className="px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] text-white text-xs font-bold rounded-xl hover:border-[#E92B2A] transition-all flex items-center gap-1.5"
              >
                <UserCheck className="h-3.5 w-3.5 text-[#E92B2A]" /> Request Role Promotion
              </button>
            </div>
          </div>

          {/* Quick Switcher / Self-Assignment Check warning */}
          <div className="p-4 bg-[#151414] border border-[#201E1E] rounded-2xl text-xs space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-white">
              <ShieldAlert className="h-4 w-4 text-[#E92B2A]" />
              <span>Strict Rule Isolation Boundary Checklist</span>
            </div>
            <p className="text-[#AAA6A6] leading-relaxed">
              School Administrators are barred from directly granting privileged roles (such as Head of Department or Principal). They submit requests which must be authorized server-side by the substantive Principal or District structures. Direct role self-assignment results in immediate access denial.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Staff list */}
            <div className="bg-[#151414] border border-[#201E1E] rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider font-mono border-b border-[#201E1E] pb-2">Active Educators Directory</h4>
              
              <div className="divide-y divide-[#201E1E]">
                <div className="py-3 flex items-center justify-between text-xs font-mono">
                  <div>
                    <div className="font-bold text-white">Mrs. L. Cele</div>
                    <p className="text-[10px] text-[#AAA6A6]">Teacher & HOD • PERSAL 1029481</p>
                  </div>
                  <div className="space-x-2">
                    <button 
                      onClick={() => {
                        setStaffForm(prev => ({ ...prev, staffUid: 'usr_teacher_cele', staffName: 'Mrs. L Cele' }));
                        setActiveModal('recordStaffMovement');
                      }}
                      className="px-2 py-1 bg-[#201E1E] border border-[#2A2727] text-slate-300 text-[10px] rounded hover:border-[#E92B2A]"
                    >
                      Movement Log
                    </button>
                    <button 
                      onClick={() => handleDisableStaff('usr_teacher_cele')}
                      className="px-2 py-1 bg-red-950/20 text-red-400 border border-red-900/50 text-[10px] rounded hover:bg-red-950"
                    >
                      Disable Access
                    </button>
                  </div>
                </div>
                <div className="py-3 flex items-center justify-between text-xs font-mono">
                  <div>
                    <div className="font-bold text-white">Mr. J. Sithole</div>
                    <p className="text-[10px] text-[#AAA6A6]">Educator • PERSAL 9031248</p>
                  </div>
                  <div className="space-x-2">
                    <button 
                      onClick={() => {
                        setStaffForm(prev => ({ ...prev, staffUid: 'usr_teacher_temp', staffName: 'Mr. J. Sithole' }));
                        setActiveModal('recordStaffMovement');
                      }}
                      className="px-2 py-1 bg-[#201E1E] border border-[#2A2727] text-slate-300 text-[10px] rounded hover:border-[#E92B2A]"
                    >
                      Movement Log
                    </button>
                    <button 
                      onClick={() => handleDisableStaff('usr_teacher_temp')}
                      className="px-2 py-1 bg-red-950/20 text-red-400 border border-red-900/50 text-[10px] rounded hover:bg-red-950"
                    >
                      Disable Access
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Requested Role Assignments Table */}
            <div className="bg-[#151414] border border-[#201E1E] rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider font-mono border-b border-[#201E1E] pb-2">Pending Staff Role Request Queue</h4>
              
              <div className="divide-y divide-[#201E1E]">
                {staffRequests.map((r: any) => (
                  <div key={r.id} className="py-3 flex items-center justify-between text-xs font-mono">
                    <div>
                      <div className="font-bold text-white">{r.staffName}</div>
                      <p className="text-[10px] text-[#AAA6A6]">Requested: <span className="text-[#E92B2A]">{r.requestedRole}</span></p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${r.status === 'Approved' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'}`}>
                        {r.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* POPIA EXPORT MODULE */}
      {activeTab === 'export' && (
        <div className="space-y-6 max-w-2xl mx-auto text-center">
          <div className="p-6 bg-[#151414] border border-[#201E1E] rounded-3xl space-y-4">
            <FileSpreadsheet className="h-14 w-14 text-[#E92B2A] mx-auto" />
            
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">Audit Logged Bulk Demographic Export</h3>
              <p className="text-xs text-[#AAA6A6]">
                This action is regulated by the Protection of Personal Information Act (POPIA). All bulk exports of learner demographics are locked with server-side scopes. The recipient entity and formal purpose of processing must be logged.
              </p>
            </div>

            <form onSubmit={handlePOPIAExport} className="space-y-4 text-left">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Recipient Organisation / Entity</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gauteng Department of Education, Western Cape Exam Board"
                  value={exportForm.recipient}
                  onChange={(e) => setExportForm(prev => ({ ...prev, recipient: e.target.value }))}
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#E92B2A]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Formal Purpose of Data Processing</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grade 12 examination registration validation, NSC metrics audit"
                  value={exportForm.purpose}
                  onChange={(e) => setExportForm(prev => ({ ...prev, purpose: e.target.value }))}
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#E92B2A]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-3 bg-[#E92B2A] text-white text-xs font-bold rounded-xl hover:bg-[#c12221] transition-all flex items-center justify-center gap-1.5"
              >
                <Download className="h-4 w-4" /> Download Compliant Learner Demographics (.CSV)
              </button>
            </form>
          </div>
        </div>
      )}


      {/* =========================================================================
          MODALS / DIALOGS WITH STRICT ALIGNMENT
          ========================================================================= */}
      
      {/* 1. ADD PROVISIONAL LEARNER */}
      {activeModal === 'createLearner' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Add Provisional Learner</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleCreateLearner} className="space-y-3 text-xs text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">First Name</label>
                  <input
                    type="text" required
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white placeholder-slate-600 focus:outline-none"
                    value={learnerForm.name}
                    onChange={(e) => setLearnerForm(p => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Surname</label>
                  <input
                    type="text" required
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white placeholder-slate-600 focus:outline-none"
                    value={learnerForm.surname}
                    onChange={(e) => setLearnerForm(p => ({ ...p, surname: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">South African National ID / Passport Number</label>
                <input
                  type="text" required
                  maxLength={13}
                  placeholder="e.g. 1006250987084"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white placeholder-slate-600 font-mono focus:outline-none"
                  value={learnerForm.idNumber}
                  onChange={(e) => setLearnerForm(p => ({ ...p, idNumber: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Grade Placement</label>
                  <select
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                    value={learnerForm.grade}
                    onChange={(e) => setLearnerForm(p => ({ ...p, grade: Number(e.target.value) }))}
                  >
                    <option value={10}>Grade 10</option>
                    <option value={11}>Grade 11</option>
                    <option value={12}>Grade 12</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Class Section</label>
                  <input
                    type="text" required
                    placeholder="e.g. 12A"
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white placeholder-slate-600 focus:outline-none"
                    value={learnerForm.classSection}
                    onChange={(e) => setLearnerForm(p => ({ ...p, classSection: e.target.value }))}
                  />
                </div>
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                {submitting ? 'Synchronising...' : 'Create Provisional Record'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT FIELDS */}
      {activeModal === 'updateLearner' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Edit Administrative Fields</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleUpdateLearner} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">SA National ID Number</label>
                <input
                  type="text" required
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white font-mono"
                  value={learnerForm.idNumber}
                  onChange={(e) => setLearnerForm(p => ({ ...p, idNumber: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Guardian Name</label>
                <input
                  type="text" required
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={learnerForm.guardianName}
                  onChange={(e) => setLearnerForm(p => ({ ...p, guardianName: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Guardian Phone</label>
                <input
                  type="text" required
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white font-mono"
                  value={learnerForm.guardianPhone}
                  onChange={(e) => setLearnerForm(p => ({ ...p, guardianPhone: e.target.value }))}
                />
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Save Contact Updates
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. TRACK TRANSFER */}
      {activeModal === 'recordMovement' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Record Learner Transfer Out</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleRecordMovement} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Transfer Type</label>
                <select
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                  value={movementForm.type}
                  onChange={(e) => setMovementForm(p => ({ ...p, type: e.target.value }))}
                >
                  <option value="Transferred Out">Transferred Out</option>
                  <option value="Admitted">Admitted</option>
                  <option value="Retired / Graduated">Retired / Graduated</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Originating School</label>
                <input
                  type="text" required
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={movementForm.fromSchool}
                  onChange={(e) => setMovementForm(p => ({ ...p, fromSchool: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Destination School</label>
                <input
                  type="text" required
                  placeholder="e.g. Kwandengezi High School"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={movementForm.toSchool}
                  onChange={(e) => setMovementForm(p => ({ ...p, toSchool: e.target.value }))}
                />
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Log Movement History
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. FLAGGING DUPLICATE ID */}
      {activeModal === 'flagDuplicate' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Flag Duplicate Registration</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <div className="p-3 bg-red-950/20 border border-red-950 rounded-xl text-xs text-red-400 leading-relaxed font-mono">
              Warning: Flagging duplicate registrations initiates query validation inside the LURITS provincial database hub.
            </div>

            <button
              onClick={() => executePostAction('/api/school/admin/learner/flag-duplicate', { learnerId: learnerForm.id, duplicateOfLearnerId: 'lrn_duplicate_test' }, 'Duplicate registration warning logged in risk profile.')}
              className="w-full py-2.5 bg-red-700 text-white text-xs font-bold rounded-xl hover:bg-red-800 transition-all"
            >
              Flag Duplicate in LURITS System
            </button>
          </div>
        </div>
      )}

      {/* 5. ATTENDANCE CORRECTION FORM */}
      {activeModal === 'attendanceCorrection' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Capture Authorized Attendance Correction</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleCaptureCorrection} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Select Learner</label>
                <select
                  required
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={attendanceForm.learnerId}
                  onChange={(e) => setAttendanceForm(p => ({ ...p, learnerId: e.target.value }))}
                >
                  <option value="">-- Choose Learner --</option>
                  {learnersList.map((l: any) => (
                    <option key={l.id} value={l.id}>{l.name} {l.surname} ({l.classSection})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Original Status</label>
                  <select
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                    value={attendanceForm.originalStatus}
                    onChange={(e) => setAttendanceForm(p => ({ ...p, originalStatus: e.target.value }))}
                  >
                    <option value="Absent">Absent</option>
                    <option value="Unregistered">Unregistered</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Corrected Status</label>
                  <select
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                    value={attendanceForm.correctedStatus}
                    onChange={(e) => setAttendanceForm(p => ({ ...p, correctedStatus: e.target.value }))}
                  >
                    <option value="Present (Authorized)">Present (Authorized)</option>
                    <option value="Present (Late Arrival)">Present (Late Arrival)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Formal Justification / Correction Reason</label>
                <input
                  type="text" required
                  placeholder="e.g. Learner was attending district math olympiad"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white placeholder-slate-600"
                  value={attendanceForm.reason}
                  onChange={(e) => setAttendanceForm(p => ({ ...p, reason: e.target.value }))}
                />
              </div>

              {/* High-Risk: require PIN re-authentication */}
              <div className="space-y-1 border-t border-[#201E1E] pt-3">
                <label className="text-[9px] uppercase font-bold text-red-400 tracking-wide block">Re-Authenticate: Secure PIN Required</label>
                <p className="text-[10px] text-[#AAA6A6] mb-1">To execute this adjustment, re-authenticate with your administrator PIN (1234).</p>
                <input
                  type="password" required
                  maxLength={4}
                  placeholder="• • • •"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-center text-white tracking-widest font-bold focus:outline-none focus:border-red-500"
                  value={reauthPin}
                  onChange={(e) => setReauthPin(e.target.value)}
                />
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Submit Adjustment to Audit Trail
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. CREATE ASSESSMENT SCHEDULE */}
      {activeModal === 'createAssessment' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Create Assessment Schedule</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleCreateAssessment} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Subject Name</label>
                <select
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                  value={assessmentForm.subject}
                  onChange={(e) => setAssessmentForm(p => ({ ...p, subject: e.target.value }))}
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="English First Additional Language (EFAL)">English First Additional Language (EFAL)</option>
                  <option value="isiZulu">isiZulu</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Grade Placement</label>
                  <select
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                    value={assessmentForm.grade}
                    onChange={(e) => setAssessmentForm(p => ({ ...p, grade: Number(e.target.value) }))}
                  >
                    <option value={10}>Grade 10</option>
                    <option value={11}>Grade 11</option>
                    <option value={12}>Grade 12</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Expected Paper Count</label>
                  <input
                    type="number" required
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                    value={assessmentForm.scriptsExpected}
                    onChange={(e) => setAssessmentForm(p => ({ ...p, scriptsExpected: Number(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Task Title / Task Name</label>
                <input
                  type="text" required
                  placeholder="e.g. Term 2 Control Test"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={assessmentForm.taskName}
                  onChange={(e) => setAssessmentForm(p => ({ ...p, taskName: e.target.value }))}
                />
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Schedule Task
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 7. GUARDIAN INVITATION LINK */}
      {activeModal === 'inviteGuardian' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Request Parent/Guardian Link</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleInviteGuardian} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Guardian Full Name</label>
                <input
                  type="text" required
                  placeholder="e.g. Ms. N. Dlamini"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={guardianForm.guardianName}
                  onChange={(e) => setGuardianForm(p => ({ ...p, guardianName: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Guardian Email Address</label>
                <input
                  type="email" required
                  placeholder="e.g. parent_dlamini@gmail.com"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white font-mono"
                  value={guardianForm.guardianEmail}
                  onChange={(e) => setGuardianForm(p => ({ ...p, guardianEmail: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Relationship declared</label>
                  <select
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                    value={guardianForm.relationship}
                    onChange={(e) => setGuardianForm(p => ({ ...p, relationship: e.target.value }))}
                  >
                    <option value="Mother">Mother</option>
                    <option value="Father">Father</option>
                    <option value="Grandmother">Grandmother</option>
                    <option value="Uncle">Uncle</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Map to Learner</label>
                  <select
                    required
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                    value={guardianForm.learnerId}
                    onChange={(e) => setGuardianForm(p => ({ ...p, learnerId: e.target.value }))}
                  >
                    <option value="">-- Choose Learner --</option>
                    {learnersList.map((l: any) => (
                      <option key={l.id} value={l.id}>{l.name} {l.surname}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Send Invite (Saves as Pending)
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 8. ONBOARD STAFF */}
      {activeModal === 'onboardStaff' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Onboard Staff</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleOnboardStaff} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Staff Full Name</label>
                <input
                  type="text" required
                  placeholder="e.g. Mrs. L. Cele"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={staffForm.staffName}
                  onChange={(e) => setStaffForm(p => ({ ...p, staffName: e.target.value }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Email Address</label>
                <input
                  type="email" required
                  placeholder="e.g. cele@phakamani.edu.za"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white font-mono"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Mobile Number</label>
                  <input
                    type="text" required
                    placeholder="+27 84 555 2049"
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white font-mono"
                    value={staffForm.mobileNumber}
                    onChange={(e) => setStaffForm(p => ({ ...p, mobileNumber: e.target.value }))}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Initial Role Assigned</label>
                  <select
                    className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                    value={staffForm.initialRole}
                    onChange={(e) => setStaffForm(p => ({ ...p, initialRole: e.target.value as any }))}
                  >
                    <option value="Teacher">Teacher</option>
                    <option value="Head of Department">Head of Department</option>
                    <option value="Subject Head">Subject Head</option>
                  </select>
                </div>
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Onboard Staff Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 9. REQUEST ROLE PROMOTION (NO SELF ASSIGNMENT) */}
      {activeModal === 'requestRole' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Request Role Promotion</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleRequestRole} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Select Staff Member</label>
                <select
                  required
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={staffForm.staffUid}
                  onChange={(e) => {
                    const mappedNames: Record<string, string> = {
                      'usr_teacher_cele': 'Mrs. L. Cele',
                      'usr_teacher_temp': 'Mr. J. Sithole',
                      'usr_school_admin': 'Mr. D. Maponya (Self)'
                    };
                    setStaffForm(p => ({ ...p, staffUid: e.target.value, staffName: mappedNames[e.target.value] || '' }));
                  }}
                >
                  <option value="">-- Choose Staff --</option>
                  <option value="usr_teacher_cele">Mrs. L. Cele</option>
                  <option value="usr_teacher_temp">Mr. J. Sithole</option>
                  <option value="usr_school_admin">Mr. D. Maponya (Self-Assignment Violation Test)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Requested Granular Role</label>
                <select
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                  value={staffForm.requestedRole}
                  onChange={(e) => setStaffForm(p => ({ ...p, requestedRole: e.target.value as any }))}
                >
                  <option value="Subject Head">Subject Head</option>
                  <option value="Head of Department">Head of Department</option>
                  <option value="Deputy Principal">Deputy Principal</option>
                </select>
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Submit Promotion Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 10. RECORD STAFF MOVEMENT */}
      {activeModal === 'recordStaffMovement' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#151414] border border-[#201E1E] rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#201E1E] pb-3">
              <h4 className="text-white font-extrabold text-sm uppercase font-mono tracking-wide">Record Staff Movement</h4>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleRecordStaffMovement} className="space-y-3 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Staff Full Name</label>
                <input
                  type="text" disabled
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-[#AAA6A6]"
                  value={staffForm.staffName}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Movement Category</label>
                <select
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white focus:outline-none"
                  value={staffForm.movementType}
                  onChange={(e) => setStaffForm(p => ({ ...p, movementType: e.target.value as any }))}
                >
                  <option value="Maternity Leave">Maternity Leave</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Transferred Out">Transferred Out</option>
                  <option value="Retired">Retired</option>
                  <option value="Sabbatical">Sabbatical</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-400">Reason / Notes</label>
                <input
                  type="text" required
                  placeholder="e.g. Approved maternity commission leave starting next term"
                  className="w-full bg-[#100F0F] border border-[#201E1E] rounded-lg p-2 text-white"
                  value={staffForm.reason}
                  onChange={(e) => setStaffForm(p => ({ ...p, reason: e.target.value }))}
                />
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 bg-[#E92B2A] text-white font-extrabold rounded-xl hover:bg-[#c12221] transition-all"
              >
                Log Staff Movement Log
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
