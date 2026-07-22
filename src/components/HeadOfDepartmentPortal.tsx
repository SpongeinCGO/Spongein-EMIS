import React, { useState } from 'react';
import { 
  Users, Shield, BookOpen, AlertTriangle, Check, ArrowUpRight, Plus, Loader2, 
  Sparkles, BookOpenCheck, CheckSquare, Send, FileSpreadsheet, Eye, 
  MessageSquare, ChevronRight, ShieldAlert, FileText, BarChart3, HelpCircle
} from 'lucide-react';

interface HeadOfDepartmentPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const HeadOfDepartmentPortal: React.FC<HeadOfDepartmentPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'oversight' | 'moderation' | 'interventions' | 'escalations'>('oversight');

  // HOD State & Form fields
  const [overrideReason, setOverrideReason] = useState('');
  const [moderatorMark, setModeratorMark] = useState<number | ''>('');
  const [moderatorComments, setModeratorComments] = useState('');
  const [selectedScriptId, setSelectedScriptId] = useState<string | null>(null);

  // Intervention Form fields
  const [intvTitle, setIntvTitle] = useState('');
  const [intvSubject, setIntvSubject] = useState('Mathematics');
  const [intvGrade, setIntvGrade] = useState('12');
  const [intvLearners, setIntvLearners] = useState('');
  const [intvStrategy, setIntvStrategy] = useState('');

  // Support Request fields
  const [supportSubject, setSupportSubject] = useState('Mathematics');
  const [supportTeacher, setSupportTeacher] = useState('Mrs. L. Cele');
  const [supportIssue, setSupportIssue] = useState('');

  // Second approver field for self-authored plans
  const [secondApproverName, setSecondApproverName] = useState('');

  const departments = data?.departments || [];
  const assessmentPlans = data?.assessmentPlans || [];
  const rubrics = data?.rubrics || [];
  const scripts = data?.scripts || [];
  const interventions = data?.interventions || [];
  const supportRequests = data?.supportRequests || [];

  // 1. Approve Assessment Plan
  const handleApprovePlan = async (planId: string, authorUid: string, approve: boolean) => {
    const isSelfAuthored = authorUid === currentUserUid;
    if (approve && isSelfAuthored && !secondApproverName) {
      showFeedback("Separation of Duties: You authored this plan, so you must input a second approver name (e.g. Principal) for sign-off.", "error");
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/academic/approve-assessment-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          planId,
          status: approve ? 'Approved' : 'Returned',
          comments: approve ? 'Plan meets CAPS guidelines.' : 'Returned for structural review.',
          secondApprover: isSelfAuthored ? secondApproverName : undefined
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to update plan');
      showFeedback(`Assessment Plan ${approve ? 'Approved' : 'Returned for Correction'} successfully!`, 'success');
      setSecondApproverName('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Approve Rubric
  const handleApproveRubric = async (rubricId: string, authorUid: string, approve: boolean) => {
    const isSelfAuthored = authorUid === currentUserUid;
    if (approve && isSelfAuthored && !secondApproverName) {
      showFeedback("Separation of Duties: You authored this rubric, so you must input a second approver name for sign-off.", "error");
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/academic/approve-rubric', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          rubricId,
          status: approve ? 'Approved' : 'Returned',
          comments: approve ? 'Rubric criteria validated.' : 'Returned for adjustment.',
          secondApprover: isSelfAuthored ? secondApproverName : undefined
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to update rubric');
      showFeedback(`Rubric ${approve ? 'Approved' : 'Returned for revision'} successfully!`, 'success');
      setSecondApproverName('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Moderate Learner Mark
  const handleModerateScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScriptId || moderatorMark === '') return;

    const script = scripts.find((s: any) => s.id === selectedScriptId);
    if (!script) return;

    if (script.teacherVerifiedMark !== Number(moderatorMark) && !overrideReason.trim()) {
      showFeedback("Validation Error: An override reason is strictly required when adjusting original teacher marks.", "error");
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/academic/moderate-script', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          scriptId: selectedScriptId,
          moderatorMark: Number(moderatorMark),
          moderatorComments,
          overrideReason
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to submit moderation');
      showFeedback(`Learner script moderation recorded successfully!`, 'success');
      setModeratorMark('');
      setModeratorComments('');
      setOverrideReason('');
      setSelectedScriptId(null);
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // 4. Return Script to Teacher for Correction
  const handleReturnScript = async (scriptId: string) => {
    if (!moderatorComments.trim()) {
      showFeedback("Validation Error: Please add return instructions in the comment field first.", "error");
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/academic/return-script', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          scriptId,
          comments: moderatorComments
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to return script');
      showFeedback(`Script returned to the teacher for correction.`, 'success');
      setModeratorComments('');
      setSelectedScriptId(null);
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // 5. Create Intervention
  const handleCreateIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intvTitle || !intvLearners || !intvStrategy) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/academic/create-intervention', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          title: intvTitle,
          subject: intvSubject,
          grade: Number(intvGrade),
          targetLearnersCount: Number(intvLearners),
          strategy: intvStrategy
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to create intervention');
      showFeedback(`Academic intervention "${intvTitle}" registered!`, 'success');
      setIntvTitle('');
      setIntvStrategy('');
      setIntvLearners('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // 6. Escalate Support Needs
  const handleEscalateSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportIssue) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/school/academic/escalate-support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          department: "Mathematics & Sciences",
          subject: supportSubject,
          teacherName: supportTeacher,
          issue: supportIssue
        })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to escalate support request');
      showFeedback(`Curriculum support request successfully escalated to District.`, 'success');
      setSupportIssue('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const activeScript = scripts.find((s: any) => s.id === selectedScriptId);

  return (
    <div className="space-y-6" id="hod-portal-root">
      
      {/* 1. HOD PROFILE BANNER */}
      <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl" id="hod-profile-card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-red-950/40 text-[#E92B2A] rounded-2xl border border-red-500/20">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-white">Mrs. Lindiwe Cele</h3>
                <span className="px-2 py-0.5 bg-red-950 text-[#E92B2A] text-[10px] font-extrabold rounded-lg border border-red-500/10">
                  Head of Department (HOD)
                </span>
              </div>
              <p className="text-xs text-[#AAA6A6] font-mono mt-0.5">
                Mathematics & Sciences • Phakamani Secondary • Appointed 2025
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 text-xs font-mono text-[#AAA6A6]">
            <div className="bg-[#201E1E] px-3 py-1.5 rounded-xl border border-[#2A2727] flex items-center gap-1.5">
              <CheckSquare className="h-3.5 w-3.5 text-emerald-400" /> Moderation Authority Active
            </div>
            <div className="bg-[#201E1E] px-3 py-1.5 rounded-xl border border-[#2A2727] flex items-center gap-1.5">
              <BookOpenCheck className="h-3.5 w-3.5 text-emerald-400" /> Assessment Approval Active
            </div>
          </div>
        </div>

        {/* Supervision list */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#2A2727]/60">
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Supervised Department</span>
            <p className="text-xs font-bold text-white mt-0.5">Mathematics & Sciences</p>
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Grades & Subjects</span>
            <p className="text-xs font-bold text-white mt-0.5">Grade 10-12 Mathematics, G11-12 Physics</p>
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Staff Supervised</span>
            <p className="text-xs font-bold text-white mt-0.5">4 Senior Educators</p>
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Moderation Scope</span>
            <p className="text-xs font-bold text-white mt-0.5">CAPS Formal SBA tasks</p>
          </div>
        </div>
      </div>

      {/* 2. DASHBOARD METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4" id="hod-bento-metrics">
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Department Staff</p>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">4</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Active Educators</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Curriculum Progress</p>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">88%</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">CAPS Syllabus Cover</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Plans Awaiting Approval</p>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-amber-500" />
            <h4 className="text-xl font-black text-white">
              {assessmentPlans.filter((p: any) => p.status === 'Pending Approval').length}
            </h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">SBA Outlines</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Pending Moderations</p>
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-amber-500" />
            <h4 className="text-xl font-black text-white">
              {scripts.filter((s: any) => s.status === 'Pending Moderation').length}
            </h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">AI-Marked Scripts</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Override Rate</p>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">12.5%</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">HOD Adjustments</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">At-Risk Learners</p>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <h4 className="text-xl font-black text-white">
              {data?.learners?.filter((l: any) => l.atRisk).length || 0}
            </h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Require Interventions</p>
        </div>
      </div>

      {/* 3. FUNCTIONAL TABS */}
      <div className="flex border-b border-[#2A2727]">
        <button
          onClick={() => setActiveTab('oversight')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'oversight' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4" /> Assessment Plans & Rubrics
        </button>
        <button
          onClick={() => setActiveTab('moderation')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'moderation' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <CheckSquare className="h-4 w-4" /> SBA Mark Moderation
        </button>
        <button
          onClick={() => setActiveTab('interventions')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'interventions' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" /> Academic Interventions
        </button>
        <button
          onClick={() => setActiveTab('escalations')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'escalations' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <Send className="h-4 w-4" /> Departmental Support Escalate
        </button>
      </div>

      {/* TAB CONTENTS */}
      {activeTab === 'oversight' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="hod-oversight-tab">
          {/* Assessment Plans */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#E92B2A]" /> CAPS Assessment Plans Awaiting Approval
            </h4>
            <div className="space-y-4">
              {assessmentPlans.map((plan: any) => {
                const isSelfAuthored = plan.authoredBy === currentUserUid;
                return (
                  <div key={plan.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="text-xs font-black text-white">{plan.title}</h5>
                        <p className="text-[10px] text-[#AAA6A6] font-mono mt-0.5">
                          Subject: {plan.subject} • Grade {plan.grade} • Term {plan.term} • Created: {new Date(plan.dateCreated).toLocaleDateString()}
                        </p>
                        <p className="text-[10px] text-red-400 mt-1">Authored by: {plan.authorName}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        plan.status === 'Approved' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' :
                        plan.status === 'Pending Approval' ? 'bg-amber-950/40 text-amber-400 border border-amber-500/10' :
                        'bg-red-950/40 text-red-400 border border-red-500/10'
                      }`}>
                        {plan.status}
                      </span>
                    </div>

                    {isSelfAuthored && plan.status === 'Pending Approval' && (
                      <div className="bg-red-950/20 border border-red-500/20 p-2.5 rounded-xl text-[10px] text-red-400 space-y-1.5">
                        <p className="font-extrabold flex items-center gap-1">
                          <ShieldAlert className="h-3.5 w-3.5" /> Separation of Duties Violation Warning
                        </p>
                        <p>You authored this assessment. You cannot approve it yourself without entering a second authorized supervisor or Principal as sign-off.</p>
                        <input 
                          type="text"
                          placeholder="Enter Second Approver (e.g. Mrs. Z. Khumalo - Principal)"
                          value={secondApproverName}
                          onChange={(e) => setSecondApproverName(e.target.value)}
                          className="w-full bg-[#151414] border border-[#2A2727] p-1.5 rounded-lg text-[10px] text-white focus:outline-none focus:border-red-500"
                        />
                      </div>
                    )}

                    {plan.status === 'Pending Approval' && (
                      <div className="flex gap-2 justify-end pt-2 border-t border-[#2A2727]/30">
                        <button
                          disabled={actionLoading}
                          onClick={() => handleApprovePlan(plan.id, plan.authoredBy, false)}
                          className="px-2.5 py-1 bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-950/40 text-[10px] font-bold rounded-lg transition-all"
                        >
                          Return for Correction
                        </button>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleApprovePlan(plan.id, plan.authoredBy, true)}
                          className="px-2.5 py-1 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-950/40 text-[10px] font-bold rounded-lg transition-all"
                        >
                          {isSelfAuthored ? 'Request Second Sign-off & Approve' : 'Approve Plan'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rubrics */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-[#E92B2A]" /> Rubrics Awaiting Validation
            </h4>
            <div className="space-y-4">
              {rubrics.map((rubric: any) => {
                const isSelfAuthored = rubric.authoredBy === currentUserUid;
                return (
                  <div key={rubric.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="text-xs font-black text-white">{rubric.title}</h5>
                        <p className="text-[10px] text-[#AAA6A6] font-mono mt-0.5">
                          Subject: {rubric.subject} • Grade {rubric.grade} • Authored by: {rubric.authorName}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        rubric.status === 'Approved' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' :
                        'bg-amber-950/40 text-amber-400 border border-amber-500/10'
                      }`}>
                        {rubric.status}
                      </span>
                    </div>

                    <div className="bg-[#151414] p-3 rounded-xl space-y-1.5 text-[10px]">
                      <p className="font-bold text-[#AAA6A6] uppercase tracking-wider">Rubric Evaluation Criteria:</p>
                      <div className="space-y-1">
                        {rubric.criteria.map((c: any, i: number) => (
                          <div key={i} className="flex justify-between border-b border-[#2A2727]/40 pb-1">
                            <span className="text-[#AAA6A6]">{c.aspect}</span>
                            <span className="text-white font-mono font-bold">Max Points: {c.maxMark}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {isSelfAuthored && rubric.status === 'Pending Approval' && (
                      <div className="bg-red-950/20 border border-red-500/20 p-2.5 rounded-xl text-[10px] text-red-400 space-y-1.5">
                        <p className="font-extrabold flex items-center gap-1">
                          <ShieldAlert className="h-3.5 w-3.5" /> Separation of Duties Violation Warning
                        </p>
                        <p>You authored this rubric. It requires a second approver to be formally signed off.</p>
                        <input 
                          type="text"
                          placeholder="Enter Second Approver (e.g. Deputy Principal)"
                          value={secondApproverName}
                          onChange={(e) => setSecondApproverName(e.target.value)}
                          className="w-full bg-[#151414] border border-[#2A2727] p-1.5 rounded-lg text-[10px] text-white focus:outline-none focus:border-red-500"
                        />
                      </div>
                    )}

                    {rubric.status === 'Pending Approval' && (
                      <div className="flex gap-2 justify-end pt-2 border-t border-[#2A2727]/30">
                        <button
                          disabled={actionLoading}
                          onClick={() => handleApproveRubric(rubric.id, rubric.authoredBy, false)}
                          className="px-2.5 py-1 bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-950/40 text-[10px] font-bold rounded-lg transition-all"
                        >
                          Return
                        </button>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleApproveRubric(rubric.id, rubric.authoredBy, true)}
                          className="px-2.5 py-1 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-950/40 text-[10px] font-bold rounded-lg transition-all"
                        >
                          {isSelfAuthored ? 'Request Second Sign-off & Approve' : 'Approve Rubric'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="hod-moderation-tab">
          {/* List of scripts */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-7 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-[#E92B2A]" /> Learner Marking & AI-Exception Sampling Queue
            </h4>
            <div className="space-y-3">
              {scripts.map((script: any) => {
                const isSelfAuthored = script.teacherUid === currentUserUid;
                return (
                  <div 
                    key={script.id} 
                    onClick={() => {
                      if (!isSelfAuthored) {
                        setSelectedScriptId(script.id);
                      } else {
                        showFeedback("Separation of Duties constraint: You cannot select or moderate your own scripts.", "error");
                      }
                    }}
                    className={`border p-4 rounded-2xl transition-all cursor-pointer ${
                      selectedScriptId === script.id ? 'bg-[#252020] border-[#E92B2A]' : 'bg-[#201E1E] border-[#2A2727] hover:border-[#403C3C]'
                    } ${isSelfAuthored ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white">{script.learnerName}</span>
                          {script.isFlagged && (
                            <span className="px-1.5 py-0.5 bg-amber-950/40 text-amber-500 text-[8px] rounded border border-amber-500/10 font-bold uppercase tracking-wider">
                              AI Disagreement Flagged
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#AAA6A6] font-mono mt-0.5">
                          {script.subject} Grade {script.grade} • Assessment: {script.assessmentName}
                        </p>
                        <p className="text-[10px] text-red-400 mt-1">Class Teacher: {script.teacherName}</p>
                      </div>
                      
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          script.status === 'Moderated' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' :
                          script.status === 'Pending Moderation' ? 'bg-amber-950/40 text-amber-400 border border-amber-500/10' :
                          'bg-red-950/40 text-red-400 border border-red-500/10'
                        }`}>
                          {script.status}
                        </span>
                        <div className="flex gap-2 font-mono text-[10px] mt-2 text-[#AAA6A6]">
                          <span>Teacher Score: <b className="text-white">{script.teacherVerifiedMark}%</b></span>
                          <span>AI: <b className="text-[#AAA6A6]">{script.aiProposedMark}%</b></span>
                        </div>
                      </div>
                    </div>

                    {isSelfAuthored && (
                      <p className="text-[9px] text-red-400 font-extrabold flex items-center gap-1 mt-2 bg-red-950/20 p-1 rounded">
                        <ShieldAlert className="h-3 w-3" /> Separation of Duties: You cannot moderate your own teaching mark.
                      </p>
                    )}

                    {script.status === 'Moderated' && (
                      <div className="bg-emerald-950/10 border border-emerald-500/15 p-2 rounded-xl text-[10px] text-[#AAA6A6] mt-3 space-y-1 font-mono">
                        <div className="flex justify-between">
                          <span>Moderator Adjusted Score:</span>
                          <span className="text-emerald-400 font-bold">{script.moderatorMark}%</span>
                        </div>
                        {script.overrideReason && (
                          <div className="text-[9px] italic text-emerald-300">
                            Reason: "{script.overrideReason}"
                          </div>
                        )}
                        <div className="text-[9px] text-[#706C6C]">
                          Completed by: {script.moderatedBy} • {new Date(script.moderatedAt).toLocaleString()}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Moderation Form */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#E92B2A]" /> Recorded Moderation Assessment Form
            </h4>
            
            {activeScript ? (
              <form onSubmit={handleModerateScript} className="space-y-4">
                <div className="bg-[#201E1E] p-4 rounded-2xl space-y-2 border border-[#2A2727]">
                  <p className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Active Moderation Target</p>
                  <h5 className="text-xs font-black text-white">{activeScript.learnerName}</h5>
                  <p className="text-[10px] text-[#AAA6A6]">{activeScript.assessmentName}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-mono">
                    <div className="bg-[#151414] p-2 rounded border border-[#2A2727]">
                      <span className="text-[#AAA6A6]">Teacher Mark</span>
                      <p className="text-xs font-bold text-white mt-0.5">{activeScript.teacherVerifiedMark}%</p>
                    </div>
                    <div className="bg-[#151414] p-2 rounded border border-[#2A2727]">
                      <span className="text-[#AAA6A6]">AI Proposal</span>
                      <p className="text-xs font-bold text-white mt-0.5">{activeScript.aiProposedMark}% ({activeScript.aiConfidence} confidence)</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Set Final Moderated Mark (%)</label>
                  <input 
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={moderatorMark}
                    onChange={(e) => setModeratorMark(Number(e.target.value))}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-red-500"
                    placeholder="Enter final moderated mark"
                  />
                </div>

                {/* If moderator mark differs from teacher verified mark, show mandatory override reason field */}
                {moderatorMark !== '' && Number(moderatorMark) !== activeScript.teacherVerifiedMark && (
                  <div className="space-y-2 bg-amber-950/20 border border-amber-500/20 p-3 rounded-xl">
                    <label className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> Mandatory Override Reason (Marks Differ)
                    </label>
                    <textarea 
                      required
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      rows={2}
                      className="w-full bg-[#151414] border border-[#2A2727] text-white p-2.5 rounded-lg text-xs focus:outline-none focus:border-amber-500"
                      placeholder="Input statutory or CAPS verification justification for overriding original score..."
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Moderation Comments & Feedback</label>
                  <textarea 
                    value={moderatorComments}
                    onChange={(e) => setModeratorComments(e.target.value)}
                    rows={3}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                    placeholder="Record notes, CAPS compliance checks, and feedback for the class teacher..."
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleReturnScript(activeScript.id)}
                    className="px-4 py-2 bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-950/40 text-xs font-bold rounded-xl transition-all"
                  >
                    Return for Correction
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 bg-[#E92B2A] text-white hover:bg-red-600 text-xs font-bold rounded-xl transition-all flex items-center gap-1"
                  >
                    {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Submit Moderated Mark
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-20 text-[#AAA6A6] space-y-2">
                <HelpCircle className="h-8 w-8 mx-auto opacity-40 text-[#AAA6A6]" />
                <p className="text-xs">Select any pending learner script from the left queue to begin formal moderation assessment.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'interventions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="hod-interventions-tab">
          {/* Active interventions */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-7 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-[#E92B2A]" /> Active Department Academic Interventions
            </h4>
            <div className="space-y-4">
              {interventions.map((intv: any) => (
                <div key={intv.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-xs font-black text-white">{intv.title}</h5>
                      <p className="text-[10px] text-[#AAA6A6] font-mono mt-0.5">
                        Subject: {intv.subject} • Grade {intv.grade} • Registered: {new Date(intv.dateCreated).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      intv.status === 'Completed' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' : 'bg-red-950/40 text-red-400 border border-red-500/10'
                    }`}>
                      {intv.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#AAA6A6]">{intv.strategy}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span>Target Learners: <b className="text-white">{intv.targetLearnersCount} learners</b></span>
                      <span>Progress Coverage: <b className="text-white">{intv.progress}%</b></span>
                    </div>
                    <div className="w-full bg-[#151414] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#E92B2A] h-full" style={{ width: `${intv.progress}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Intervention Creator */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#E92B2A]" /> Launch Departmental Support Intervention
            </h4>
            <form onSubmit={handleCreateIntervention} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Intervention Title</label>
                <input 
                  type="text"
                  required
                  value={intvTitle}
                  onChange={(e) => setIntvTitle(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  placeholder="e.g. Grade 12 Advanced Calculus Remedial Boot Camp"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Subject</label>
                  <select 
                    value={intvSubject}
                    onChange={(e) => setIntvSubject(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physical Sciences">Physical Sciences</option>
                    <option value="Mathematical Literacy">Mathematical Literacy</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Grade</label>
                  <select 
                    value={intvGrade}
                    onChange={(e) => setIntvGrade(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  >
                    <option value="10">Grade 10</option>
                    <option value="11">Grade 11</option>
                    <option value="12">Grade 12</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Number of Target Learners</label>
                <input 
                  type="number"
                  min="1"
                  required
                  value={intvLearners}
                  onChange={(e) => setIntvLearners(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs font-mono focus:outline-none focus:border-red-500"
                  placeholder="e.g. 15"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Remedial Strategy & Plan</label>
                <textarea 
                  required
                  value={intvStrategy}
                  onChange={(e) => setIntvStrategy(e.target.value)}
                  rows={4}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  placeholder="Detail daily support strategies, resource allocations, tutoring schedules and assessment benchmarks..."
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3 bg-[#E92B2A] text-white hover:bg-red-600 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Deploy Academic Intervention
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'escalations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="hod-escalations-tab">
          {/* Support request list */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-7 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Send className="h-4 w-4 text-[#E92B2A]" /> Departmental Curriculum Support Escalations
            </h4>
            <div className="space-y-4">
              {supportRequests.map((req: any) => (
                <div key={req.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2 py-0.5 bg-red-950/40 text-[#E92B2A] text-[8px] rounded border border-red-500/10 font-bold uppercase tracking-wider">
                        District Escalated
                      </span>
                      <h5 className="text-xs font-black text-white mt-1.5">Subject: {req.subject}</h5>
                      <p className="text-[10px] text-[#AAA6A6] font-mono">
                        Teacher: {req.teacherName} • Department: {req.department} • Sent: {new Date(req.dateCreated).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-950/40 text-amber-400 border border-amber-500/10 text-[9px] font-bold rounded">
                      {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#AAA6A6] bg-[#151414] p-3 rounded-xl border border-[#2A2727]">
                    <b>Issue Detail:</b> {req.issue}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Escalation form */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Send className="h-4 w-4 text-[#E92B2A]" /> Escalate Curriculum Support to District
            </h4>
            <form onSubmit={handleEscalateSupport} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Subject Scope</label>
                <select 
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="Life Sciences">Life Sciences</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Requesting Educator</label>
                <select 
                  value={supportTeacher}
                  onChange={(e) => setSupportTeacher(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                >
                  <option value="Mrs. L. Cele">Mrs. L. Cele</option>
                  <option value="Mr. J. Sithole">Mr. J. Sithole</option>
                  <option value="Ms. P. Dube">Ms. P. Dube</option>
                  <option value="Mr. T. Nkosi">Mr. T. Nkosi</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Resource / Support Issue Details</label>
                <textarea 
                  required
                  value={supportIssue}
                  onChange={(e) => setSupportIssue(e.target.value)}
                  rows={5}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  placeholder="Detail the resources, teacher guides, practical equipment, or curricular syllabus guidance needed from District Subject Advisors..."
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3 bg-[#E92B2A] text-white hover:bg-red-600 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Escalate Support to District
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
