import React, { useState } from 'react';
import { 
  Users, Shield, BookOpen, AlertTriangle, Check, ArrowUpRight, Plus, Loader2, 
  Sparkles, BookOpenCheck, CheckSquare, Send, FileSpreadsheet, Eye, 
  MessageSquare, ChevronRight, ShieldAlert, FileText, BarChart3, HelpCircle,
  FileCode, Download, Share2
} from 'lucide-react';

interface SubjectHeadPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const SubjectHeadPortal: React.FC<SubjectHeadPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'coordination' | 'moderation' | 'resources'>('coordination');

  // Moderation state
  const [selectedScriptId, setSelectedScriptId] = useState<string | null>(null);
  const [moderatorMark, setModeratorMark] = useState<number | ''>('');
  const [moderatorComments, setModeratorComments] = useState('');
  const [overrideReason, setOverrideReason] = useState('');

  // Resource publisher fields
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceGrade, setResourceGrade] = useState('12');
  const [resourceCategory, setResourceCategory] = useState('Study Guide');
  const [resourceContent, setResourceContent] = useState('');

  // Local state for published resources
  const [publishedResources, setPublishedResources] = useState([
    { id: "res_1", title: "CAPS Grade 12 Calculus Cheat Sheet", grade: 12, category: "Study Guide", content: "Comprehensive summary of limit laws, differentiation shortcuts, and first principle proof templates.", publishedBy: "Mrs. L. Cele", date: "2026-06-25" },
    { id: "res_2", title: "Grade 11 Trigonometry Practice Test", grade: 11, category: "Worksheet", content: "15 practice problems covering the sine, cosine, and area rules with detailed step-by-step solutions.", publishedBy: "Mrs. L. Cele", date: "2026-06-20" }
  ]);

  const assessmentPlans = data?.assessmentPlans || [];
  const rubrics = data?.rubrics || [];
  const scripts = data?.scripts || [];

  // Second approver field for self-authored items
  const [secondApproverName, setSecondApproverName] = useState('');

  // 1. Moderate Learner Mark (Script Moderation)
  const handleModerateScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScriptId || moderatorMark === '') return;

    const script = scripts.find((s: any) => s.id === selectedScriptId);
    if (!script) return;

    if (script.teacherVerifiedMark !== Number(moderatorMark) && !overrideReason.trim()) {
      showFeedback("Validation Error: An override reason is required when adjusting teacher marks.", "error");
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
      showFeedback(`Subject-level moderation recorded successfully!`, 'success');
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

  // 2. Publish Resource
  const handlePublishResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceTitle || !resourceContent) return;

    const newResource = {
      id: `res_${Date.now()}`,
      title: resourceTitle,
      grade: Number(resourceGrade),
      category: resourceCategory,
      content: resourceContent,
      publishedBy: "Mrs. L. Cele (Subject Head)",
      date: new Date().toISOString().split('T')[0]
    };

    setPublishedResources([newResource, ...publishedResources]);
    showFeedback(`Subject Resource "${resourceTitle}" published successfully!`, "success");
    setResourceTitle('');
    setResourceContent('');
  };

  const activeScript = scripts.find((s: any) => s.id === selectedScriptId);

  return (
    <div className="space-y-6" id="sh-portal-root">
      
      {/* 1. SUBJECT HEAD PROFILE BANNER */}
      <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl" id="sh-profile-card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-red-950/40 text-[#E92B2A] rounded-2xl border border-red-500/20">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-white">Mrs. Lindiwe Cele</h3>
                <span className="px-2 py-0.5 bg-red-950 text-[#E92B2A] text-[10px] font-extrabold rounded-lg border border-red-500/10">
                  Subject Head (Maths)
                </span>
              </div>
              <p className="text-xs text-[#AAA6A6] font-mono mt-0.5">
                Mathematics • Phakamani Secondary School • Curriculum Coordination
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 text-xs font-mono text-[#AAA6A6]">
            <div className="bg-[#201E1E] px-3 py-1.5 rounded-xl border border-[#2A2727] flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" /> Curriculum Coordinator
            </div>
            <div className="bg-[#201E1E] px-3 py-1.5 rounded-xl border border-[#2A2727] flex items-center gap-1.5">
              <CheckSquare className="h-3.5 w-3.5 text-emerald-400" /> Moderation Scope Active
            </div>
          </div>
        </div>

        {/* Supervision list */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#2A2727]/60">
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Assigned Subject</span>
            <p className="text-xs font-bold text-white mt-0.5">Mathematics</p>
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Grades Coordinated</span>
            <p className="text-xs font-bold text-white mt-0.5">Grade 11 & Grade 12</p>
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Assigned Teachers</span>
            <p className="text-xs font-bold text-white mt-0.5">2 Mathematics Educators</p>
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Curriculum Scope</span>
            <p className="text-xs font-bold text-white mt-0.5">CAPS Algebra, Calculus & Trigonometry</p>
          </div>
        </div>
      </div>

      {/* 2. DASHBOARD METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4" id="sh-bento-metrics">
        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Assigned Teachers</p>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">2</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Mr. Sithole, Mrs. Cele</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Assessment Completion</p>
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">94%</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Tasks Administered</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Curriculum Coverage</p>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">89%</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Syllabus Coverage</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">AI Exceptions</p>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h4 className="text-xl font-black text-white">3</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Flagged Scripts</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Teacher-AI Mismatches</p>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#E92B2A]" />
            <h4 className="text-xl font-black text-white">2</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Overridden Cases</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
          <p className="text-[10px] font-bold text-[#706C6C] uppercase tracking-wider">Resource Usage</p>
          <div className="flex items-center gap-2">
            <FileCode className="h-4 w-4 text-emerald-400" />
            <h4 className="text-xl font-black text-white">100%</h4>
          </div>
          <p className="text-[9px] text-[#AAA6A6]">Textbook & CAPS Cover</p>
        </div>
      </div>

      {/* 3. FUNCTIONAL TABS */}
      <div className="flex border-b border-[#2A2727]">
        <button
          onClick={() => setActiveTab('coordination')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'coordination' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4" /> Subject Curriculum Coordination
        </button>
        <button
          onClick={() => setActiveTab('moderation')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'moderation' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <CheckSquare className="h-4 w-4" /> Subject Moderation & Sampling
        </button>
        <button
          onClick={() => setActiveTab('resources')}
          className={`px-5 py-3 text-xs font-black transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'resources' ? 'border-[#E92B2A] text-white' : 'border-transparent text-[#AAA6A6] hover:text-white'
          }`}
        >
          <Share2 className="h-4 w-4" /> Publish Subject Resources
        </button>
      </div>

      {/* TAB CONTENTS */}
      {activeTab === 'coordination' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="sh-coordination-tab">
          {/* Assessment coordination */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#E92B2A]" /> Coordinating Subject Assessments
            </h4>
            <div className="space-y-4">
              {assessmentPlans.filter((p: any) => p.subject === 'Mathematics').map((plan: any) => (
                <div key={plan.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-xs font-black text-white">{plan.title}</h5>
                      <p className="text-[10px] text-[#AAA6A6] font-mono mt-0.5">
                        Grade {plan.grade} • Term {plan.term} • Created by: {plan.authorName}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      plan.status === 'Approved' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' :
                      'bg-amber-950/40 text-amber-400 border border-amber-500/10'
                    }`}>
                      {plan.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#AAA6A6]">
                    Ensuring all test outlines are aligned with CAPS SBA requirements for mathematical testing.
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rubrics review */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-[#E92B2A]" /> Reviewing Mathematics Rubrics
            </h4>
            <div className="space-y-4">
              {rubrics.filter((r: any) => r.subject === 'Mathematics').map((rubric: any) => (
                <div key={rubric.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="text-xs font-black text-white">{rubric.title}</h5>
                      <p className="text-[10px] text-[#AAA6A6] font-mono">
                        Grade {rubric.grade} • Authored by: {rubric.authorName}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      rubric.status === 'Approved' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' :
                      'bg-amber-950/40 text-amber-400 border border-amber-500/10'
                    }`}>
                      {rubric.status}
                    </span>
                  </div>

                  <div className="bg-[#151414] p-3 rounded-xl space-y-1 text-[10px] font-mono">
                    {rubric.criteria.map((c: any, i: number) => (
                      <div key={i} className="flex justify-between border-b border-[#2A2727]/40 pb-1">
                        <span className="text-[#AAA6A6]">{c.aspect}</span>
                        <span className="text-white font-bold">{c.maxMark} pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="sh-moderation-tab">
          {/* Script sampling list */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-7 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-[#E92B2A]" /> Subject Sampling Queue & AI Exception Reviews
            </h4>
            <p className="text-[11px] text-[#AAA6A6] mt-1">
              Verify marking consistency across the mathematics subject group. Sampling concentrates on high-disagreement flags.
            </p>

            <div className="space-y-3">
              {scripts.filter((s: any) => s.subject === 'Mathematics').map((script: any) => {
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
                              AI Disagreement
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#AAA6A6] font-mono mt-0.5">
                          Grade {script.grade} • Assessment: {script.assessmentName}
                        </p>
                        <p className="text-[10px] text-red-400 mt-1">Educator: {script.teacherName}</p>
                      </div>
                      
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          script.status === 'Moderated' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10' :
                          'bg-amber-950/40 text-amber-400 border border-amber-500/10'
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
                          <span>Subject Moderated Score:</span>
                          <span className="text-emerald-400 font-bold">{script.moderatorMark}%</span>
                        </div>
                        {script.overrideReason && (
                          <div className="text-[9px] italic text-emerald-300">
                            Reason: "{script.overrideReason}"
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Moderation assessment form */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#E92B2A]" /> Subject Moderation Panel
            </h4>
            
            {activeScript ? (
              <form onSubmit={handleModerateScript} className="space-y-4">
                <div className="bg-[#201E1E] p-4 rounded-2xl space-y-2 border border-[#2A2727]">
                  <p className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Active Subject Moderation</p>
                  <h5 className="text-xs font-black text-white">{activeScript.learnerName}</h5>
                  <p className="text-[10px] text-[#AAA6A6]">{activeScript.assessmentName}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-mono">
                    <div className="bg-[#151414] p-2 rounded border border-[#2A2727]">
                      <span className="text-[#AAA6A6]">Teacher Mark</span>
                      <p className="text-xs font-bold text-white mt-0.5">{activeScript.teacherVerifiedMark}%</p>
                    </div>
                    <div className="bg-[#151414] p-2 rounded border border-[#2A2727]">
                      <span className="text-[#AAA6A6]">AI Proposal</span>
                      <p className="text-xs font-bold text-white mt-0.5">{activeScript.aiProposedMark}%</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Final Moderated Mark (%)</label>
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

                {/* Mandate reason when marks differ */}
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
                      placeholder="Input justification for mark adjustment..."
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Question-Level Consistency Feedback</label>
                  <textarea 
                    value={moderatorComments}
                    onChange={(e) => setModeratorComments(e.target.value)}
                    rows={3}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                    placeholder="Review question-level marking consistency and record support recommendations..."
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-[#E92B2A] text-white hover:bg-red-600 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1"
                  >
                    {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Submit Moderated Mark
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-20 text-[#AAA6A6] space-y-2">
                <HelpCircle className="h-8 w-8 mx-auto opacity-40 text-[#AAA6A6]" />
                <p className="text-xs">Select any pending subject script from the left queue to begin formal sampling moderation.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="sh-resources-tab">
          {/* Resource list */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-7 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#E92B2A]" /> Published Approved Subject Resources
            </h4>
            <div className="space-y-4">
              {publishedResources.map((res: any) => (
                <div key={res.id} className="bg-[#201E1E] border border-[#2A2727] p-4 rounded-2xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-400 border border-emerald-500/10 text-[8px] font-bold rounded uppercase tracking-wider">
                        {res.category}
                      </span>
                      <h5 className="text-xs font-black text-white mt-1.5">{res.title}</h5>
                      <p className="text-[10px] text-[#AAA6A6] font-mono">
                        Grade {res.grade} • Published by: {res.publishedBy} • {res.date}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#AAA6A6] bg-[#151414] p-3 rounded-xl border border-[#2A2727] font-mono whitespace-pre-wrap">
                    {res.content}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Publish form */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl lg:col-span-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#E92B2A]" /> Publish Approved Subject Resource
            </h4>
            <form onSubmit={handlePublishResource} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Resource Title</label>
                <input 
                  type="text"
                  required
                  value={resourceTitle}
                  onChange={(e) => setResourceTitle(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  placeholder="e.g. Grade 12 Calculus Differentiation Guide"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Grade Level</label>
                  <select 
                    value={resourceGrade}
                    onChange={(e) => setResourceGrade(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  >
                    <option value="11">Grade 11</option>
                    <option value="12">Grade 12</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Resource Category</label>
                  <select 
                    value={resourceCategory}
                    onChange={(e) => setResourceCategory(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  >
                    <option value="Study Guide">Study Guide</option>
                    <option value="Worksheet">Worksheet</option>
                    <option value="Practice Exam">Practice Exam</option>
                    <option value="Syllabus Memo">Syllabus Memo</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#AAA6A6] uppercase tracking-wider block">Resource Content Summary / Body</label>
                <textarea 
                  required
                  value={resourceContent}
                  onChange={(e) => setResourceContent(e.target.value)}
                  rows={6}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white p-3 rounded-xl text-xs focus:outline-none focus:border-red-500"
                  placeholder="Type in calculus shortcuts, practice formulas, or trigonometry instructions for learners..."
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#E92B2A] text-white hover:bg-red-600 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <Share2 className="h-3.5 w-3.5" /> Publish Subject Resource
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
