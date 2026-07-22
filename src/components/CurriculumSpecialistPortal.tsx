import React, { useState } from 'react';
import { 
  BookOpen, Calendar, AlertOctagon, Clipboard, Users, ChevronRight, 
  ArrowUpRight, AlertTriangle, Plus, Check, Loader2, Sparkles, BookOpenCheck
} from 'lucide-react';

interface CurriculumSpecialistPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const CurriculumSpecialistPortal: React.FC<CurriculumSpecialistPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);

  // Form states
  const [csCaseSubject, setCsCaseSubject] = useState('Mathematics');
  const [csCaseGrade, setCsCaseGrade] = useState('10');
  const [csCaseSchoolId, setCsCaseSchoolId] = useState('sch_01');
  const [csCaseSchoolName, setCsCaseSchoolName] = useState('Katlehong Secondary School');
  const [csCaseDescription, setCsCaseDescription] = useState('');
  const [csCasePriority, setCsCasePriority] = useState('Medium');

  const [csMaterialTitle, setCsMaterialTitle] = useState('');
  const [csMaterialSubject, setCsMaterialSubject] = useState('Mathematics');
  const [csMaterialGrade, setCsMaterialGrade] = useState('10');

  const [csVisitSchoolName, setCsVisitSchoolName] = useState('Katlehong Secondary School');
  const [csVisitVisitor, setCsVisitVisitor] = useState('Mrs. P. Govender');
  const [csVisitDate, setCsVisitDate] = useState('');
  const [csVisitPurpose, setCsVisitPurpose] = useState('');

  const [csRecSchoolName, setCsRecSchoolName] = useState('Katlehong Secondary School');
  const [csRecSubject, setCsRecSubject] = useState('Mathematics');
  const [csRecRecommendation, setCsRecRecommendation] = useState('');

  const [csEscSubject, setCsEscSubject] = useState('Mathematics');
  const [csEscIssue, setCsEscIssue] = useState('');
  const [csEscSeverity, setCsEscSeverity] = useState('High');

  // Submit methods
  const handleCreateCurriculumCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csCaseDescription) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/curriculum/case', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          subject: csCaseSubject,
          grade: csCaseGrade,
          schoolId: csCaseSchoolId,
          schoolName: csCaseSchoolName,
          description: csCaseDescription,
          priority: csCasePriority
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to create support case');

      showFeedback(`Curriculum support case logged successfully for ${csCaseSchoolName}!`, 'success');
      setCsCaseDescription('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePublishMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csMaterialTitle) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/curriculum/material', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          title: csMaterialTitle,
          subject: csMaterialSubject,
          grade: csMaterialGrade
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to publish material');

      showFeedback(`Material "${csMaterialTitle}" published and distributed to subject teachers!`, 'success');
      setCsMaterialTitle('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csVisitDate || !csVisitPurpose) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/curriculum/visit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          schoolName: csVisitSchoolName,
          visitor: csVisitVisitor,
          date: csVisitDate,
          purpose: csVisitPurpose
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to schedule visit');

      showFeedback(`School support visit scheduled successfully to ${csVisitSchoolName}!`, 'success');
      setCsVisitDate('');
      setCsVisitPurpose('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csRecRecommendation) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/curriculum/recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          schoolName: csRecSchoolName,
          author: 'District Curriculum Specialist',
          subject: csRecSubject,
          recommendation: csRecRecommendation
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to record recommendation');

      showFeedback(`Assessment improvement plan recommendation recorded!`, 'success');
      setCsRecRecommendation('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEscalateSystemicIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csEscIssue) return;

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
          subject: csEscSubject,
          issue: csEscIssue,
          severity: csEscSeverity
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to escalate systemic issue');

      showFeedback('Systemic curriculum failure escalated directly to provincial superintendent!', 'success');
      setCsEscIssue('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const curriculumData = data.curriculumData || {
    coverageRate: 84.5,
    activeSupportCases: 6,
    publishedMaterials: [],
    upcomingVisits: [],
    recentRecommendations: [],
    systemicEscalations: [],
    assignedSubjects: [],
    schoolComparison: [],
    diagnosticVariance: []
  };

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-sky-500/10">
            <BookOpenCheck className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Avg Curriculum Coverage</span>
          <div className="text-2xl font-black font-mono text-sky-400 mt-1">{curriculumData.coverageRate}%</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Syllabus pacing targets</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-sky-500/10">
            <Clipboard className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Active Support Cases</span>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">{curriculumData.activeSupportCases}</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Assigned schools intervention</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-sky-500/10">
            <Calendar className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Scheduled Visits</span>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{curriculumData.upcomingVisits?.length || 0}</div>
          <p className="text-[10px] text-[#706C6C] mt-1">This academic cycle</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-sky-500/10">
            <Sparkles className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Resource Materials</span>
          <div className="text-2xl font-black font-mono text-purple-400 mt-1">{curriculumData.publishedMaterials?.length || 0}</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Shared learning aids</p>
        </div>
      </div>

      {/* Main Grid: Data Triage on Left, Action Forms on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Assigned Subjects & Diagnostics (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Assigned Subjects & Schools list */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-extrabold text-white">Assigned Subject & School Performance</h3>
                <p className="text-xs text-[#AAA6A6]">Curriculum pacing coverage by school under your scope</p>
              </div>
              <span className="text-[10px] text-sky-400 border border-sky-400/20 px-2 py-0.5 rounded-full font-bold uppercase">CAPS Compliance</span>
            </div>

            <div className="space-y-3">
              {curriculumData.assignedSubjects?.map((sub: any, idx: number) => (
                <div key={idx} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-white block">{sub.subject}</span>
                      <span className="text-[10px] text-[#AAA6A6]">Grades: {sub.grades.join(', ')}</span>
                    </div>
                    <span className="text-xs text-sky-400 font-mono font-bold">{sub.schools.length} Schools</span>
                  </div>

                  <div className="divide-y divide-[#2A2727]/40 pt-1">
                    {sub.schools.map((sch: any, sIdx: number) => (
                      <div key={sIdx} className="py-2 flex justify-between items-center text-xs">
                        <span className="text-[#AAA6A6]">{sch.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-gray-400 text-[11px]">Pacing: <strong className="text-white">{sch.coverage}%</strong></span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            sch.coverage >= 80 ? 'bg-emerald-950/20 text-emerald-400' : 'bg-amber-950/20 text-amber-400'
                          }`}>
                            {sch.coverage >= 80 ? 'On Track' : 'Behind'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* School Comparison Pass Rates & Mark Variances */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-white">Subject-Level diagnostic performance</h3>
              <p className="text-xs text-[#AAA6A6]">Comparing internal marks vs common examination task outputs</p>
            </div>

            <div className="space-y-3">
              {curriculumData.diagnosticVariance?.map((v: any, idx: number) => (
                <div key={idx} className="p-3 bg-[#0D0C0C] border border-[#2A2727] rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="text-white font-bold block">{v.subject}</span>
                    <span className="text-[10px] text-[#AAA6A6]">School: {v.schoolName}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-400 text-[10px] block">Variance</span>
                    <span className={`font-mono font-bold ${Math.abs(v.variance) > 5 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {v.variance > 0 ? `+${v.variance}%` : `${v.variance}%`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Interaction & State Mutation Forms (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Tabs for curriculum control tasks */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider text-[#CF8316]">Curriculum Intervention Tools</h3>
            
            {/* Form 1: Log Curriculum Case */}
            <form onSubmit={handleCreateCurriculumCase} className="space-y-3.5 pt-2">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">1. Log School Intervention Case</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Subject</label>
                  <select 
                    value={csCaseSubject}
                    onChange={(e) => setCsCaseSubject(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physical Sciences">Physical Sciences</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Grade</label>
                  <select 
                    value={csCaseGrade}
                    onChange={(e) => setCsCaseGrade(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="10">Grade 10</option>
                    <option value="11">Grade 11</option>
                    <option value="12">Grade 12</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Target School</label>
                <select 
                  value={csCaseSchoolName}
                  onChange={(e) => {
                    setCsCaseSchoolName(e.target.value);
                    const sId = e.target.value.includes('Katlehong') ? 'sch_01' : 'sch_02';
                    setCsCaseSchoolId(sId);
                  }}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                >
                  <option value="Katlehong Secondary School">Katlehong Secondary School</option>
                  <option value="Sijabulile Secondary School">Sijabulile Secondary School</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Diagnostic Issue / Support Request</label>
                <textarea 
                  value={csCaseDescription}
                  onChange={(e) => setCsCaseDescription(e.target.value)}
                  placeholder="e.g., Mathematics educator reports 4 weeks lag in Algebra pacing module. Needs on-site assistance."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white h-16 outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Log Intervention Case
              </button>
            </form>

            {/* Form 2: Publish CAPS resource */}
            <form onSubmit={handlePublishMaterial} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">2. Distribute Diagnostic Learning Resource</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Subject</label>
                  <select 
                    value={csMaterialSubject}
                    onChange={(e) => setCsMaterialSubject(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physical Sciences">Physical Sciences</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Grade</label>
                  <select 
                    value={csMaterialGrade}
                    onChange={(e) => setCsMaterialGrade(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="10">Grade 10</option>
                    <option value="11">Grade 11</option>
                    <option value="12">Grade 12</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Resource / Material Title</label>
                <input 
                  type="text"
                  value={csMaterialTitle}
                  onChange={(e) => setCsMaterialTitle(e.target.value)}
                  placeholder="e.g., Euclidean Geometry Diagnostic Intervention Workpack"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Publish and Push to Teachers
              </button>
            </form>

            {/* Form 3: Schedule visit & recommendation */}
            <form onSubmit={handleScheduleVisit} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">3. Schedule School Moderation Visit</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Date</label>
                  <input 
                    type="date"
                    value={csVisitDate}
                    onChange={(e) => setCsVisitDate(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Visitor Name</label>
                  <input 
                    type="text"
                    value={csVisitVisitor}
                    onChange={(e) => setCsVisitVisitor(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Target School</label>
                <select 
                  value={csVisitSchoolName}
                  onChange={(e) => setCsVisitSchoolName(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                >
                  <option value="Katlehong Secondary School">Katlehong Secondary School</option>
                  <option value="Sijabulile Secondary School">Sijabulile Secondary School</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Purpose of Visit</label>
                <input 
                  type="text"
                  value={csVisitPurpose}
                  onChange={(e) => setCsVisitPurpose(e.target.value)}
                  placeholder="e.g., Direct SBA Mark Verification & Portfolios Auditing"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Calendar className="h-3.5 w-3.5" />}
                Schedule Visit
              </button>
            </form>

            {/* Form 4: Record Recommendation */}
            <form onSubmit={handleRecordRecommendation} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">4. Log Improvement Plan Recommendation</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">School</label>
                  <select 
                    value={csRecSchoolName}
                    onChange={(e) => setCsRecSchoolName(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Katlehong Secondary School">Katlehong Secondary School</option>
                    <option value="Sijabulile Secondary School">Sijabulile Secondary School</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Subject</label>
                  <select 
                    value={csRecSubject}
                    onChange={(e) => setCsRecSubject(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physical Sciences">Physical Sciences</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Assigned Intervention / Recommendation Details</label>
                <textarea 
                  value={csRecRecommendation}
                  onChange={(e) => setCsRecRecommendation(e.target.value)}
                  placeholder="e.g., Mandatory revision sessions for trigonometry module. Grade 12 educator to submit weekly feedback."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white h-14"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-[#201E1E] border border-[#2A2727] text-white hover:bg-[#2A2727] rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Clipboard className="h-3.5 w-3.5" />}
                Add Recommendation Record
              </button>
            </form>

            {/* Form 5: Escalate Systemic curriculum issue */}
            <form onSubmit={handleEscalateSystemicIssue} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-red-400 block border-b border-[#2A2727] pb-1">5. Escalate Systemic Curriculum Failure</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Subject</label>
                  <select 
                    value={csEscSubject}
                    onChange={(e) => setCsEscSubject(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physical Sciences">Physical Sciences</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Severity</label>
                  <select 
                    value={csEscSeverity}
                    onChange={(e) => setCsEscSeverity(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Detailed Systemic Defect</label>
                <textarea 
                  value={csEscIssue}
                  onChange={(e) => setCsEscIssue(e.target.value)}
                  placeholder="e.g., Consistent lack of CAPS alignment in common assessments distributed at school-level. Grade 11 textbooks missing."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white h-14"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <AlertOctagon className="h-3.5 w-3.5" />}
                Escalate directly to Province
              </button>
            </form>

          </div>

        </div>

      </div>

      {/* Lists Section: Log lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Intervention cases & escalations */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Active Curriculum Interventions</h3>
          <div className="space-y-2">
            {curriculumData.activeInterventions?.map((item: any, idx: number) => (
              <div key={idx} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-start">
                <div className="space-y-1">
                  <strong className="text-white block">{item.schoolName}</strong>
                  <span className="text-[#AAA6A6] text-[11px] block">{item.description}</span>
                  <span className="text-[10px] text-[#706C6C]">Pacing: {item.subject} (Grade {item.grade}) • Created: {new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                  item.priority === 'High' ? 'bg-red-950/40 text-red-400 border border-red-500/10' : 'bg-blue-950/40 text-blue-400'
                }`}>
                  {item.priority}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Distributed Materials & visits */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Distributed Resource Log & Visits</h3>
          <div className="space-y-3">
            <div>
              <span className="text-[10px] text-[#706C6C] font-extrabold uppercase block mb-1">Publications</span>
              <div className="space-y-2">
                {curriculumData.publishedMaterials?.map((item: any, idx: number) => (
                  <div key={idx} className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-center">
                    <span className="text-white font-bold">{item.title}</span>
                    <span className="text-[10px] bg-[#0D0C0C] text-sky-400 px-2 py-0.5 rounded-full border border-[#2A2727]">
                      {item.subject} (Gr.{item.grade})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-[#706C6C] font-extrabold uppercase block mb-1">Support Visits</span>
              <div className="space-y-2">
                {curriculumData.upcomingVisits?.map((item: any, idx: number) => (
                  <div key={idx} className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-center">
                    <div>
                      <span className="text-white block font-bold">{item.schoolName}</span>
                      <span className="text-[10px] text-[#AAA6A6]">{item.purpose}</span>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-mono">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
