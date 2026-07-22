import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, MapPin, Users, BookOpen, AlertTriangle, Check, RefreshCw, 
  Search, ArrowRight, Download, FileText, Plus, Filter, Info, 
  CheckCircle, XCircle, Clock, Send, Wifi, WifiOff, FileSpreadsheet, Lock, AlertCircle
} from 'lucide-react';
import { GranularRole, RoleAssignment } from '../types';
import { CurriculumSpecialistPortal } from './CurriculumSpecialistPortal';
import { CircuitManagerPortal } from './CircuitManagerPortal';
import { ITSupportPortal } from './ITSupportPortal';
import { AuditorPortal } from './AuditorPortal';

interface DistrictPortalsProps {
  activeGranularRole: GranularRole;
  currentUserUid: string;
  activeAssignment: RoleAssignment;
  onSwitchGranularRole: (role: GranularRole) => void;
}

export default function DistrictPortals({
  activeGranularRole,
  currentUserUid,
  activeAssignment,
  onSwitchGranularRole
}: DistrictPortalsProps) {
  const [districtId, setDistrictId] = useState<string>(activeAssignment.districtId || 'ek_south');
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // Forms state
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // 1. Director Forms
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('Standard');

  const [supportSchoolId, setSupportSchoolId] = useState('sch_siyabonga');
  const [supportSchoolName, setSupportSchoolName] = useState('Siyabonga High School');
  const [supportSubject, setSupportSubject] = useState('Mathematics');
  const [supportGrade, setSupportGrade] = useState('11');
  const [supportTask, setSupportTask] = useState('');

  const [escalateSchoolId, setEscalateSchoolId] = useState('sch_siyabonga');
  const [escalateSchoolName, setEscalateSchoolName] = useState('Siyabonga High School');
  const [escalateIssue, setEscalateIssue] = useState('');
  const [escalatePriority, setEscalatePriority] = useState('High');

  // 2. EMIS Forms
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [emisResolutionComment, setEmisResolutionComment] = useState('');
  
  const [exportRecipient, setExportRecipient] = useState('');
  const [exportPurpose, setExportPurpose] = useState('');
  const [exportResult, setExportResult] = useState<any>(null);

  // 3. Curriculum Specialist Forms State
  const [csCaseSubject, setCsCaseSubject] = useState('Mathematics');
  const [csCaseGrade, setCsCaseGrade] = useState('11');
  const [csCaseSchoolId, setCsCaseSchoolId] = useState('sch_siyabonga');
  const [csCaseSchoolName, setCsCaseSchoolName] = useState('Siyabonga High School');
  const [csCaseDescription, setCsCaseDescription] = useState('');
  const [csCasePriority, setCsCasePriority] = useState('Medium');

  const [csMaterialTitle, setCsMaterialTitle] = useState('');
  const [csMaterialSubject, setCsMaterialSubject] = useState('Mathematics');
  const [csMaterialGrade, setCsMaterialGrade] = useState('11');

  const [csVisitSchoolName, setCsVisitSchoolName] = useState('Siyabonga High School');
  const [csVisitVisitor, setCsVisitVisitor] = useState('Mr. J. Sithole (Math Specialist)');
  const [csVisitDate, setCsVisitDate] = useState('');
  const [csVisitPurpose, setCsVisitPurpose] = useState('');

  const [csRecSchoolName, setCsRecSchoolName] = useState('Siyabonga High School');
  const [csRecSubject, setCsRecSubject] = useState('Mathematics');
  const [csRecRecommendation, setCsRecRecommendation] = useState('');

  const [csEscSubject, setCsEscSubject] = useState('Mathematics');
  const [csEscIssue, setCsEscIssue] = useState('');
  const [csEscSeverity, setCsEscSeverity] = useState('High');

  // 4. Circuit Manager Forms State
  const [cmVisitSchoolId, setCmVisitSchoolId] = useState('sch_siyabonga');
  const [cmVisitSchoolName, setCmVisitSchoolName] = useState('Siyabonga High School');
  const [cmVisitFocus, setCmVisitFocus] = useState('');
  const [cmVisitNotes, setCmVisitNotes] = useState('');
  const [cmVisitStatus, setCmVisitStatus] = useState('Completed');

  const [cmActionSchoolId, setCmActionSchoolId] = useState('sch_siyabonga');
  const [cmActionSchoolName, setCmActionSchoolName] = useState('Siyabonga High School');
  const [cmActionTask, setCmActionTask] = useState('');
  const [cmActionDeadline, setCmActionDeadline] = useState('');

  const [cmNoticeTitle, setCmNoticeTitle] = useState('');
  const [cmNoticeContent, setCmNoticeContent] = useState('');

  // 5. District IT Support State
  const [itDiagnostics, setItDiagnostics] = useState<any[]>([]);
  const [itShowDiagnostics, setItShowDiagnostics] = useState(false);
  const [itDeviceRevokeId, setItDeviceRevokeId] = useState('');
  const [itDeviceRevokeToken, setItDeviceRevokeToken] = useState('');

  // 6. District Auditor State
  const [audFindingSchool, setAudFindingSchool] = useState('Siyabonga High School');
  const [audFindingCategory, setAudFindingCategory] = useState('Internal Marks Discrepancies');
  const [audFindingDescription, setAudFindingDescription] = useState('');
  const [audFindingSeverity, setAudFindingSeverity] = useState('Major');

  const [audSampleType, setAudSampleType] = useState('Grade 12 Math Exams');
  const [audSampleSchool, setAudSampleSchool] = useState('Phakamani Secondary');
  const [audSampleSize, setAudSampleSize] = useState('12 Candidates');

  const [audEvidencePack, setAudEvidencePack] = useState<any>(null);

  // Offline handler
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getHeaderAssignmentId = () => {
    const roleAssignmentIdMap: Record<string, string> = {
      'District Director': 'asg_dist_dir',
      'District EMIS Official': 'asg_dist_emis',
      'District Curriculum Specialist': 'asg_dist_curr',
      'Circuit Manager': 'asg_circuit_mgr',
      'District IT Support Technician': 'asg_dist_it',
      'District Auditor': 'asg_dist_auditor'
    };
    return roleAssignmentIdMap[activeGranularRole] || 'asg_dist_dir';
  };

  // Sync / Load Dashboard data from server
  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    setActionMessage(null);
    try {
      // Map current granular role to assignment ID for verification header
      const headerAssignmentId = getHeaderAssignmentId();
      
      const response = await fetch(`/api/district/dashboard?districtId=${districtId}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        }
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Failed to load district data');
      }
      setDashboardData(resData.data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred while fetching district data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [districtId, activeGranularRole, currentUserUid, activeAssignment]);

  const showFeedback = (text: string, type: 'success' | 'error') => {
    setActionMessage({ text, type });
    setTimeout(() => {
      setActionMessage(null);
    }, 5000);
  };

  // Director Notice Submission
  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;
    
    setActionLoading(true);
    setActionMessage(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch('/api/district/director/notice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        },
        body: JSON.stringify({
          title: noticeTitle,
          content: noticeContent,
          category: noticeCategory,
          districtId
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to publish notice');

      showFeedback('Notice published and broadcasted successfully!', 'success');
      setNoticeTitle('');
      setNoticeContent('');
      setNoticeCategory('Standard');
      
      // Reload dashboard data to show new list
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Director Support Plan Submission
  const handleCreateSupport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportTask) return;

    setActionLoading(true);
    setActionMessage(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch('/api/district/director/support-action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        },
        body: JSON.stringify({
          schoolId: supportSchoolId,
          schoolName: supportSchoolName,
          subject: supportSubject,
          grade: supportGrade,
          task: supportTask,
          districtId
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to assign support');

      showFeedback(`Support plan assigned to ${supportSchoolName}!`, 'success');
      setSupportTask('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Director Escalation Submission
  const handleCreateEscalation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateIssue) return;

    setActionLoading(true);
    setActionMessage(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch('/api/district/director/escalate-province', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        },
        body: JSON.stringify({
          schoolId: escalateSchoolId,
          schoolName: escalateSchoolName,
          issue: escalateIssue,
          priority: escalatePriority,
          districtId
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to escalate issue');

      showFeedback('School infrastructure issue escalated to Provincial Office!', 'success');
      setEscalateIssue('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Director Approve/Reject budget workflow
  const handleApproveWorkflow = async (approvalId: string, action: 'Approved' | 'Rejected') => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch('/api/district/director/approve-workflow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        },
        body: JSON.stringify({ approvalId, action })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to update workflow');

      showFeedback(`School workflow request has been ${action.toLowerCase()}!`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // EMIS Trigger Validation Check
  const handleTriggerValidation = async () => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch('/api/district/emis/validation-run', {
        method: 'POST',
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        }
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Validation trigger failed');

      showFeedback('Validation engine run completed! Compliance checked.', 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // EMIS Resolve demographic case (accept or reject)
  const handleResolveCase = async (action: 'Resolve & Apply' | 'Reject & Resubmit') => {
    if (!selectedCaseId) return;

    setActionLoading(true);
    setActionMessage(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch('/api/district/emis/resolve-case', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        },
        body: JSON.stringify({
          caseId: selectedCaseId,
          action,
          comment: emisResolutionComment
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to resolve case');

      showFeedback(`Case ${selectedCaseId} updated: ${action}`, 'success');
      setSelectedCaseId(null);
      setEmisResolutionComment('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // EMIS Secure export data POPIA compliance system
  const handleExportData = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exportRecipient || !exportPurpose) {
      showFeedback('Recipient and purpose are legally required fields.', 'error');
      return;
    }

    setActionLoading(true);
    setActionMessage(null);
    setExportResult(null);
    try {
      const headerAssignmentId = getHeaderAssignmentId();
      const response = await fetch(`/api/district/emis/export?purpose=${encodeURIComponent(exportPurpose)}&recipient=${encodeURIComponent(exportRecipient)}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': headerAssignmentId
        }
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to extract demographics data');

      setExportResult(resData);
      showFeedback('POPIA Audit Export completed and registered to national system logs.', 'success');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Note: Specialized role handlers (Curriculum, Circuit, IT, Auditor) 
  // are modularized and self-contained inside their respective files.

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <RefreshCw className="h-10 w-10 text-[#E92B2A] animate-spin" />
        <p className="text-sm font-bold text-[#AAA6A6]">Loading database records for Ekurhuleni South...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-red-950/20 border border-red-500/20 rounded-3xl space-y-4 max-w-2xl mx-auto text-center">
        <AlertTriangle className="h-12 w-12 text-[#E92B2A] mx-auto" />
        <h3 className="text-lg font-black text-white">Database Synchronization Error</h3>
        <p className="text-xs text-[#AAA6A6]">{error}</p>
        <button 
          onClick={loadDashboardData}
          className="px-4 py-2 bg-[#E92B2A] text-white rounded-xl text-xs font-bold hover:bg-[#FF3B3A] transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { data } = dashboardData;
  const isDirector = activeGranularRole === 'District Director';
  const isEmis = activeGranularRole === 'District EMIS Official';
  const isCurriculum = activeGranularRole === 'District Curriculum Specialist';
  const isCircuit = activeGranularRole === 'Circuit Manager';
  const isItSupport = activeGranularRole === 'District IT Support Technician';
  const isAuditor = activeGranularRole === 'District Auditor';

  const roleProfiles: Record<string, { initials: string; name: string; tagColor: string }> = {
    'District Director': { initials: 'DD', name: 'Mr. S. Nkosi (District Director)', tagColor: 'text-[#CF8316] border-[#CF8316]/20 bg-[#CF8316]/5' },
    'District EMIS Official': { initials: 'EM', name: 'Mr. M. Khosa (District EMIS Official)', tagColor: 'text-[#E92B2A] border-[#E92B2A]/20 bg-[#E92B2A]/5' },
    'District Curriculum Specialist': { initials: 'CS', name: 'Mrs. P. Govender (Curriculum Specialist)', tagColor: 'text-sky-400 border-sky-500/20 bg-sky-950/20' },
    'Circuit Manager': { initials: 'CM', name: 'Mr. T. Mashaba (Circuit Manager)', tagColor: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/20' },
    'District IT Support Technician': { initials: 'IT', name: 'Ms. K. Moene (IT Support Specialist)', tagColor: 'text-purple-400 border-purple-500/20 bg-purple-950/20' },
    'District Auditor': { initials: 'AU', name: 'Mr. F. Steyn (District Auditor)', tagColor: 'text-teal-400 border-teal-500/20 bg-teal-950/20' }
  };
  const activeProfile = roleProfiles[activeGranularRole] || { initials: 'DD', name: 'Mr. S. Nkosi (District Director)', tagColor: 'text-[#CF8316] border-[#CF8316]/20 bg-[#CF8316]/5' };

  return (
    <div className="space-y-6">
      
      {/* Offline Alert */}
      {isOffline && (
        <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-xl flex items-center justify-between text-xs text-amber-500">
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4" />
            <span>Workspace offline. Using local browser caching. Sync will resume once connection is established.</span>
          </div>
          <button onClick={loadDashboardData} className="underline hover:text-white">Refresh</button>
        </div>
      )}

      {/* Role Assignment Profile Bar */}
      <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 bg-[#E92B2A]/5 rounded-full blur-2xl"></div>
        
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-[#E92B2A] flex items-center justify-center font-black text-white text-lg shadow-lg shadow-red-900/20">
            {activeProfile.initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs border px-2.5 py-0.5 rounded-full font-bold ${activeProfile.tagColor}`}>
                {activeGranularRole}
              </span>
              <span className="text-xs text-[#706C6C] font-mono">ID: {currentUserUid}</span>
            </div>
            <h2 className="text-lg font-extrabold text-white mt-1">
              {activeProfile.name}
            </h2>
            <p className="text-xs text-[#AAA6A6]">
              Organisational Scope: <strong className="text-white">{isCircuit ? 'Circuit 1 (Ekurhuleni South)' : 'Ekurhuleni South (EK)'}</strong> • Gauteng Province
            </p>
          </div>
        </div>

        {/* Granular Switcher supporting 6 roles */}
        <div className="flex flex-col gap-2 bg-[#201E1E] p-3 rounded-2xl border border-[#2A2727] w-full xl:w-auto">
          <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider mb-1">Select Specialized District / Circuit Portal View:</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:flex xl:flex-wrap gap-1.5">
            {Object.keys(roleProfiles).map((role) => {
              const isSelected = activeGranularRole === role;
              return (
                <button
                  key={role}
                  onClick={() => onSwitchGranularRole(role as any)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold transition-all text-center ${
                    isSelected 
                      ? 'bg-[#E92B2A] text-white shadow-md shadow-red-950/20' 
                      : 'text-[#AAA6A6] bg-[#151414] border border-[#2A2727]/60 hover:bg-[#2A2727] hover:text-white'
                  }`}
                >
                  {role.replace('District ', '')}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Messages */}
      <AnimatePresence>
        {actionMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 border ${
              actionMessage.type === 'success' 
                ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-950/20 border-red-500/20 text-red-400'
            }`}
          >
            {actionMessage.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <span>{actionMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======================================================================
          DISTRICT DIRECTOR PORTAL
          ====================================================================== */}
      {isDirector && (
        <div className="space-y-6">
          
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Schools Monitored</span>
              <div className="text-2xl font-black font-mono text-white mt-1">{data.summaryMetrics.totalSchools}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">CAPS Active Register</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Learner Headcount</span>
              <div className="text-2xl font-black font-mono text-white mt-1">{(data.summaryMetrics.totalLearners).toLocaleString()}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">LURITS Synchronized</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Curriculum Pacing</span>
              <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{data.summaryMetrics.curriculumCoverage}%</div>
              <p className="text-[10px] text-[#706C6C] mt-1">Syllabus compliance target met</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Underperforming Schools</span>
              <div className="text-2xl font-black font-mono text-[#E92B2A] mt-1">{data.summaryMetrics.underperformingSchools}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">Required subject specialist plans</p>
            </div>
          </div>

          {/* Directory & Actions Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left/Middle Column: Directory & Plans */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* School Directory Registry */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">District School Directory</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Select any school to assign remedial actions or escalate infrastructure concerns</p>
                </div>

                <div className="space-y-2">
                  {data.schoolsList.map((sch: any) => (
                    <div 
                      key={sch.id}
                      className="p-3.5 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] rounded-xl flex flex-wrap items-center justify-between gap-4 transition-all"
                    >
                      <div>
                        <h4 className="text-xs font-extrabold text-white">{sch.name}</h4>
                        <span className="text-[10px] text-[#706C6C]">Quintile {sch.quintile} • Pass Rate: {sch.passRate}% • Attendance: {sch.attendanceRate}%</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          sch.status === 'Optimal' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                        }`}>
                          {sch.status}
                        </span>

                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setSupportSchoolId(sch.id);
                              setSupportSchoolName(sch.name);
                            }}
                            className="px-2 py-1 bg-blue-950/40 hover:bg-blue-600 hover:text-white text-blue-400 text-[10px] font-bold rounded transition-all border border-blue-500/20"
                          >
                            Support
                          </button>
                          <button
                            onClick={() => {
                              setEscalateSchoolId(sch.id);
                              setEscalateSchoolName(sch.name);
                            }}
                            className="px-2 py-1 bg-red-950/40 hover:bg-[#E92B2A] hover:text-white text-red-400 text-[10px] font-bold rounded transition-all border border-red-500/20"
                          >
                            Escalate
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Support Plans Tracker */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Active Specialist Assignments</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Remedial plans overseen by the Director</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.supportPlans.map((plan: any) => (
                    <div key={plan.id} className="p-3.5 bg-[#201E1E] rounded-xl border border-[#2A2727] space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-white block truncate w-32">{plan.schoolName}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                          plan.status === 'Completed' ? 'bg-emerald-950 text-emerald-400' : 'bg-blue-950 text-[#2196F3]'
                        }`}>
                          {plan.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#AAA6A6] italic">"{plan.task}"</p>
                      <div className="text-[9px] text-[#706C6C] flex justify-between border-t border-[#151414] pt-2 mt-1">
                        <span>Subject: {plan.subject} (G{plan.grade})</span>
                        <span>{new Date(plan.assignedDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Interaction Workflows */}
            <div className="space-y-6">
              
              {/* Interactive Notice Board Publisher */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Pacing Notice Board</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Publish mid-term pacing deadlines directly to school portals</p>
                </div>

                <form onSubmit={handleCreateNotice} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Notice Title</label>
                    <input 
                      type="text"
                      value={noticeTitle}
                      onChange={(e) => setNoticeTitle(e.target.value)}
                      placeholder="e.g. End-Of-Term Marks Submission"
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Broadcast Urgency</label>
                    <select
                      value={noticeCategory}
                      onChange={(e) => setNoticeCategory(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none"
                    >
                      <option value="Standard">Standard Notice</option>
                      <option value="Urgent">Urgent Priority</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Notice Content</label>
                    <textarea
                      value={noticeContent}
                      onChange={(e) => setNoticeContent(e.target.value)}
                      placeholder="Details, expectations and dates..."
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none h-16 resize-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-2 bg-[#E92B2A] text-white rounded-xl text-xs font-bold hover:bg-[#FF3B3A] transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" /> Publish Pacing Notice
                  </button>
                </form>
              </div>

              {/* Specialist Support Form */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Deploy Subject Specialist</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Assign curriculum specialists to address syllabus lags at <strong className="text-white">{supportSchoolName}</strong></p>
                </div>

                <form onSubmit={handleCreateSupport} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Subject Area</label>
                    <select
                      value={supportSubject}
                      onChange={(e) => setSupportSubject(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Physical Sciences">Physical Sciences</option>
                      <option value="English Home Language">English Home Language</option>
                      <option value="Life Sciences">Life Sciences</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Grade Scope</label>
                    <select
                      value={supportGrade}
                      onChange={(e) => setSupportGrade(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none"
                    >
                      <option value="10">Grade 10</option>
                      <option value="11">Grade 11</option>
                      <option value="12">Grade 12</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Remedial Strategy Action</label>
                    <input 
                      type="text"
                      value={supportTask}
                      onChange={(e) => setSupportTask(e.target.value)}
                      placeholder="e.g. Conduct daily math functions workshops"
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-500 transition-all"
                  >
                    Deploy Specialist Plan
                  </button>
                </form>
              </div>

              {/* Infrastructure Escalation Form */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Escalate Critical Matter</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Escalate infrastructure or safety issues at <strong className="text-white">{escalateSchoolName}</strong> to Province</p>
                </div>

                <form onSubmit={handleCreateEscalation} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Priority Severity</label>
                    <select
                      value={escalatePriority}
                      onChange={(e) => setEscalatePriority(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none"
                    >
                      <option value="Medium">Medium Severity</option>
                      <option value="High">High Severity</option>
                      <option value="Critical">Critical Emergency</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Issue Description</label>
                    <textarea
                      value={escalateIssue}
                      onChange={(e) => setEscalateIssue(e.target.value)}
                      placeholder="e.g. Sanitation failure in main school block due to pipe leakage..."
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none h-16 resize-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-500 transition-all"
                  >
                    Submit Provincial Escalation
                  </button>
                </form>
              </div>

              {/* School Budget / CAPEX Approvals */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">CAPEX & Budget Workflow</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Executive authorizations required for school budget adjustments</p>
                </div>

                <div className="space-y-2.5">
                  {data.approvals.filter((appr: any) => appr.status === 'Pending Review').length === 0 ? (
                    <div className="p-4 text-center bg-[#201E1E]/50 border border-[#2A2727] rounded-xl text-[#706C6C] text-[11px]">
                      No pending school financial authorizations.
                    </div>
                  ) : (
                    data.approvals.filter((appr: any) => appr.status === 'Pending Review').map((appr: any) => (
                      <div key={appr.id} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] space-y-2 text-xs">
                        <div>
                          <strong className="text-white block">{appr.schoolName}</strong>
                          <span className="text-[10px] text-[#AAA6A6]">{appr.type}</span>
                        </div>
                        <div className="flex items-center justify-between font-mono bg-[#151414] px-2.5 py-1 rounded border border-[#2A2727] text-amber-500 font-bold">
                          <span>Requested CAPEX:</span>
                          <span>{appr.amount}</span>
                        </div>
                        
                        <div className="flex gap-1.5 pt-1">
                          <button
                            onClick={() => handleApproveWorkflow(appr.id, 'Approved')}
                            className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] transition-all"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleApproveWorkflow(appr.id, 'Rejected')}
                            className="flex-1 py-1 bg-red-950/40 hover:bg-[#E92B2A] hover:text-white text-[#E92B2A] font-bold rounded-lg text-[10px] transition-all border border-red-500/20"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>

          {/* District Notices Board View */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Broadcasting Notice Feed</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.notices.map((n: any) => (
                <div key={n.id} className="p-4 bg-[#201E1E] rounded-xl border border-[#2A2727] relative space-y-2">
                  <span className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[8px] font-bold ${
                    n.category === 'Urgent' ? 'bg-red-950 text-red-400' : 'bg-gray-800 text-gray-300'
                  }`}>
                    {n.category}
                  </span>
                  <h4 className="text-xs font-extrabold text-white pr-12">{n.title}</h4>
                  <p className="text-[11px] text-[#AAA6A6] leading-relaxed">{n.content}</p>
                  <span className="text-[9px] text-[#706C6C] block border-t border-[#151414] pt-2 mt-2">
                    Published: {new Date(n.date).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================================
          DISTRICT EMIS OFFICIAL PORTAL
          ====================================================================== */}
      {isEmis && (
        <div className="space-y-6">
          
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl col-span-2 lg:col-span-1">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Completeness Rate</span>
              <div className="text-2xl font-black font-mono text-[#2196F3] mt-1">{data.summaryMetrics.completenessRate}%</div>
              <p className="text-[10px] text-[#706C6C] mt-1">LURITS Compliance</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Pending Review Cases</span>
              <div className="text-2xl font-black font-mono text-[#E92B2A] mt-1">{data.summaryMetrics.pendingReviewCases}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">Requiring verification</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Duplicate Records</span>
              <div className="text-2xl font-black font-mono text-[#CF8316] mt-1">{data.summaryMetrics.duplicateRecordsCount}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">Multi-enrolment warnings</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">ID Format Failures</span>
              <div className="text-2xl font-black font-mono text-amber-500 mt-1">{data.summaryMetrics.invalidIdChecksums}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">Checksum format alerts</p>
            </div>
            <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
              <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Incomplete Data</span>
              <div className="text-2xl font-black font-mono text-[#CF8316] mt-1">{data.summaryMetrics.incompleteDemographics}</div>
              <p className="text-[10px] text-[#706C6C] mt-1">Missing guardian fields</p>
            </div>
          </div>

          {/* Validation Runs & Trigger Bar */}
          <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Automated EMIS Database Compliance Script</h3>
              <p className="text-[11px] text-[#AAA6A6]">Scan all 14,820 student records for duplicates, checksum errors, or missing parent demographics</p>
            </div>
            <button
              onClick={handleTriggerValidation}
              disabled={actionLoading}
              className="px-4 py-2 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-blue-900/10"
            >
              <RefreshCw className={`h-4 w-4 ${actionLoading ? 'animate-spin' : ''}`} /> Trigger validation Checks
            </button>
          </div>

          {/* Case Board & Data Lineage Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Case List (Left column) */}
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <div>
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Validation Cases Board</h3>
                <p className="text-[11px] text-[#AAA6A6]">Step-by-step resolve demographics correction requests submitted by school clerks</p>
              </div>

              <div className="space-y-2">
                {data.cases.map((c: any) => (
                  <div
                    key={c.caseId}
                    onClick={() => setSelectedCaseId(c.caseId)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-2 ${
                      selectedCaseId === c.caseId 
                        ? 'bg-[#E92B2A]/5 border-[#E92B2A]' 
                        : c.status === 'Resolved' 
                          ? 'bg-emerald-950/10 border-emerald-500/10 opacity-70' 
                          : 'bg-[#201E1E] border-[#2A2727] hover:bg-[#2A2727]'
                    }`}
                  >
                    <div className="flex justify-between items-start text-xs">
                      <strong className="text-white block font-mono">{c.caseId}</strong>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                        c.status === 'Resolved' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                      }`}>
                        {c.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-[#FAFAFA]">{c.learnerName}</h4>
                      <span className="text-[10px] text-[#AAA6A6]">{c.schoolName} • {c.issueType}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Demographics Comparison Panel & Workflow (Middle column) */}
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <div>
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Verification comparison panel</h3>
                <p className="text-[11px] text-[#AAA6A6]">Examine historical vs. updated demographic corrections side-by-side</p>
              </div>

              {selectedCaseId ? (() => {
                const c = data.cases.find((x: any) => x.caseId === selectedCaseId);
                if (!c) return null;
                return (
                  <div className="space-y-4">
                    <div className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] space-y-1.5">
                      <span className="text-[9px] uppercase tracking-wider text-[#CF8316] font-bold">Case Context</span>
                      <h4 className="text-xs font-extrabold text-white">{c.learnerName}</h4>
                      <div className="text-[10px] text-[#AAA6A6]">
                        Field being corrected: <strong className="text-white">{c.fieldName}</strong>
                      </div>
                    </div>

                    {/* Side-by-Side Comparison */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-red-950/20 border border-red-500/10 rounded-xl space-y-1">
                        <span className="text-[8px] uppercase tracking-wider text-red-400 font-bold">Original Value (Archive)</span>
                        <div className="text-xs font-bold font-mono text-white select-all break-all">{c.originalValue}</div>
                      </div>
                      <div className="p-3 bg-emerald-950/20 border border-emerald-500/10 rounded-xl space-y-1">
                        <span className="text-[8px] uppercase tracking-wider text-emerald-400 font-bold">Proposed Correction</span>
                        <div className="text-xs font-bold font-mono text-white select-all break-all">{c.proposedValue}</div>
                      </div>
                    </div>

                    {/* Case History Timeline */}
                    <div className="space-y-2">
                      <span className="text-[9px] uppercase tracking-wider text-[#AAA6A6] font-bold">Case History Timeline</span>
                      <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                        {c.history.map((h: any, idx: number) => (
                          <div key={idx} className="p-2 bg-[#201E1E] rounded-lg border border-[#2A2727] text-[10px] space-y-1">
                            <div className="flex justify-between items-center text-white font-bold">
                              <span>{h.step}</span>
                              <span className="text-[#706C6C] font-mono">{new Date(h.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-[#AAA6A6]">by {h.actor}</p>
                            <p className="text-[#706C6C] italic">"{h.comment}"</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Workflow Resolution Controls */}
                    {c.status === 'Pending Review' ? (
                      <div className="space-y-2 pt-2 border-t border-[#201E1E]">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Auditor Statement / Notes</label>
                          <input
                            type="text"
                            value={emisResolutionComment}
                            onChange={(e) => setEmisResolutionComment(e.target.value)}
                            placeholder="Provide reason for approval or rejection..."
                            className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#E92B2A]"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleResolveCase('Resolve & Apply')}
                            disabled={actionLoading}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all"
                          >
                            Accept & Apply Update
                          </button>
                          <button
                            onClick={() => handleResolveCase('Reject & Resubmit')}
                            disabled={actionLoading}
                            className="flex-1 py-2 bg-red-950/40 hover:bg-[#E92B2A] hover:text-white text-[#E92B2A] text-xs font-bold rounded-xl transition-all border border-red-500/20"
                          >
                            Reject & Resubmit
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] flex items-center gap-2 text-xs text-emerald-400 font-bold">
                        <Check className="h-4 w-4" /> This data discrepancy has been officially resolved.
                      </div>
                    )}

                  </div>
                );
              })() : (
                <div className="p-10 border border-[#2A2727] border-dashed rounded-2xl text-center text-[#706C6C] text-xs">
                  <FileText className="h-8 w-8 mx-auto mb-2 text-[#706C6C]" />
                  <span>Select any demographic discrepancy case on the left to review corrections and apply the update.</span>
                </div>
              )}
            </div>

            {/* Compliance POPIA Data Export & Lineage (Right column) */}
            <div className="space-y-6">
              
              {/* POPIA Compliant Export Tool */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Compliance Demographics Extractor</h3>
                    <p className="text-[11px] text-[#AAA6A6]">Under POPIA restrictions, all exports require designated recipient and justification logging</p>
                  </div>
                  <Lock className="h-4 w-4 text-red-500" />
                </div>

                <form onSubmit={handleExportData} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Designated Recipient / Agency</label>
                    <input 
                      type="text"
                      value={exportRecipient}
                      onChange={(e) => setExportRecipient(e.target.value)}
                      placeholder="e.g. Western Cape Examination Board"
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Declared Justification Purpose</label>
                    <input 
                      type="text"
                      value={exportPurpose}
                      onChange={(e) => setExportPurpose(e.target.value)}
                      placeholder="e.g. Auditing Grade 12 matric entry checksum compliance"
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/10"
                  >
                    <Download className="h-3.5 w-3.5" /> Execute POPIA Audited Export
                  </button>
                </form>

                {/* Export Result Display */}
                {exportResult && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3.5 bg-[#0B0A0A] rounded-xl border border-[#2A2727] space-y-3 text-xs"
                  >
                    <div className="flex justify-between items-center text-[10px] text-emerald-400 font-mono">
                      <span>Audit: {exportResult.auditCode}</span>
                      <span>Records: {exportResult.exportedCount}</span>
                    </div>

                    <div className="overflow-x-auto max-h-32 divide-y divide-[#201E1E]">
                      {exportResult.data.map((row: any, i: number) => (
                        <div key={i} className="py-1.5 flex justify-between text-[10px]">
                          <span className="text-[#AAA6A6]">{row.Name} ({row.LURITS_ID})</span>
                          <span className="text-white font-bold font-mono">{row.MathsPacingCoverage} Pacing</span>
                        </div>
                      ))}
                    </div>

                    <div className="p-2 bg-red-950/20 border border-red-500/10 rounded text-[9px] text-red-400 leading-relaxed">
                      <strong>POPIA WARNING:</strong> {exportResult.legalWarning}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Data Lineage Visualization */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Sync Lineage & SASAMS Proxy Status</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Real-time synchronization tunnels directly linked to school registers</p>
                </div>

                <div className="space-y-3">
                  {data.dataLineage.map((lin: any, idx: number) => (
                    <div key={idx} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs space-y-1">
                      <div className="flex justify-between items-center">
                        <strong className="text-white">{lin.school}</strong>
                        <span className={`h-2 w-2 rounded-full ${
                          lin.syncStatus === 'Success' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
                        }`} />
                      </div>
                      <div className="flex justify-between text-[10px] text-[#AAA6A6]">
                        <span>Engine: {lin.sourceEngine}</span>
                        <span className="text-white font-mono">{lin.syncStatus}</span>
                      </div>
                      <div className="text-[9px] text-[#706C6C] pt-1">
                        Last Handshake: {new Date(lin.lastSync).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* Validation Runs Log Feed */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-3">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Demographic Compliance Script Runs Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#2A2727] text-[#AAA6A6]">
                    <th className="py-2.5">Run Sequence ID</th>
                    <th className="py-2.5">Execution Timestamp</th>
                    <th className="py-2.5">Scanned Records</th>
                    <th className="py-2.5">Anomalies Caught</th>
                    <th className="py-2.5">Resolved</th>
                    <th className="py-2.5">Audit Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#201E1E]">
                  {data.validationRuns.map((run: any) => (
                    <tr key={run.runId} className="text-[#AAA6A6]">
                      <td className="py-2.5 text-white font-mono">{run.runId}</td>
                      <td className="py-2.5">{new Date(run.timestamp).toLocaleString()}</td>
                      <td className="py-2.5 font-mono">{run.scannedRecords.toLocaleString()}</td>
                      <td className="py-2.5 font-mono text-red-400 font-bold">{run.anomaliesDetected}</td>
                      <td className="py-2.5 font-mono text-emerald-400 font-bold">{run.resolvedCount}</td>
                      <td className="py-2.5 text-emerald-400 font-extrabold">{run.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ======================================================================
          DISTRICT CURRICULUM SPECIALIST PORTAL
          ====================================================================== */}
      {isCurriculum && (
        <CurriculumSpecialistPortal
          data={data}
          currentUserUid={currentUserUid}
          getHeaderAssignmentId={getHeaderAssignmentId}
          loadDashboardData={loadDashboardData}
          showFeedback={showFeedback}
        />
      )}

      {/* ======================================================================
          CIRCUIT MANAGER PORTAL
          ====================================================================== */}
      {isCircuit && (
        <CircuitManagerPortal
          data={data}
          currentUserUid={currentUserUid}
          getHeaderAssignmentId={getHeaderAssignmentId}
          loadDashboardData={loadDashboardData}
          showFeedback={showFeedback}
        />
      )}

      {/* ======================================================================
          DISTRICT IT SUPPORT SPECIALIST PORTAL
          ====================================================================== */}
      {isItSupport && (
        <ITSupportPortal
          data={data}
          currentUserUid={currentUserUid}
          getHeaderAssignmentId={getHeaderAssignmentId}
          loadDashboardData={loadDashboardData}
          showFeedback={showFeedback}
        />
      )}

      {/* ======================================================================
          DISTRICT AUDITOR PORTAL
          ====================================================================== */}
      {isAuditor && (
        <AuditorPortal
          data={data}
          currentUserUid={currentUserUid}
          getHeaderAssignmentId={getHeaderAssignmentId}
          loadDashboardData={loadDashboardData}
          showFeedback={showFeedback}
        />
      )}

    </div>
  );
}
