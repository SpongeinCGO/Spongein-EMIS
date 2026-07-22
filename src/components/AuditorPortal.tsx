import React, { useState } from 'react';
import { 
  ShieldAlert, Fingerprint, Lock, FileSpreadsheet, Eye, ListFilter,
  CheckCircle, Loader2, Sparkles, Key, AlertTriangle, Plus, FileText, Download
} from 'lucide-react';

interface AuditorPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const AuditorPortal: React.FC<AuditorPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);

  // States
  const [audFindingSchool, setAudFindingSchool] = useState('Katlehong Secondary School');
  const [audFindingCategory, setAudFindingCategory] = useState('SBA Mark Verification');
  const [audFindingDescription, setAudFindingDescription] = useState('');
  const [audFindingSeverity, setAudFindingSeverity] = useState('Medium');

  const [audSampleSchool, setAudSampleSchool] = useState('Katlehong Secondary School');
  const [audSampleType, setAudSampleType] = useState('Grade 12 Mathematics');
  const [audSampleSize, setAudSampleSize] = useState('20');

  const [audEvidencePack, setAudEvidencePack] = useState<any>(null);

  const handleCreateFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audFindingDescription) return;

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/auditor/finding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          schoolName: audFindingSchool,
          category: audFindingCategory,
          description: audFindingDescription,
          severity: audFindingSeverity
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to log finding');

      showFeedback(`Audit non-compliance finding logged successfully for ${audFindingSchool}!`, 'success');
      setAudFindingDescription('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSelectSample = async (e: React.FormEvent) => {
    e.preventDefault();

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/auditor/sample-select', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          sampleType: audSampleType,
          schoolName: audSampleSchool,
          sampleSize: audSampleSize
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to lock candidate sample');

      showFeedback(`Selected sample logged and locked for forensic mark moderation.`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateEvidencePack = async () => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/district/auditor/evidence-pack', {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Evidence compilation failed');

      setAudEvidencePack(resData);
      showFeedback('Cryptographically locked PDF compilation evidence pack generated!', 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const auditorData = data.auditorData || {
    totalAuditEvents: 24,
    markAmendmentOverrides: 4,
    unresolvedFindings: 3,
    monitoredSchoolsCount: 2,
    amendmentsList: [],
    findingsList: [],
    monitoredSchools: [],
    auditedSamples: []
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-teal-500/10">
            <Fingerprint className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Audited Events Total</span>
          <div className="text-2xl font-black font-mono text-teal-400 mt-1">{auditorData.totalAuditEvents} Events</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Cryptographic trace log register</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-teal-500/10">
            <ShieldAlert className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Mark Overrides Found</span>
          <div className="text-2xl font-black font-mono text-red-400 mt-1">{auditorData.markAmendmentOverrides} Overrides</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Manual amendments flagged</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-teal-500/10">
            <AlertTriangle className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Unresolved Findings</span>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">{auditorData.unresolvedFindings} Findings</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Requiring administrative response</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-teal-500/10">
            <Lock className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Audited Cohorts locked</span>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{auditorData.auditedSamples?.length || 0} locked</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Selected forensic samples</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Trace logs of mark amendments & overrides (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Mark Amendments Trace logs */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-extrabold text-white">SBA Mark Overrides & Amendments Trace</h3>
                <p className="text-xs text-[#AAA6A6]">Forensic audit record of modified learner marks. Read-only logs.</p>
              </div>
              <span className="text-[10px] text-red-400 bg-red-950/20 border border-red-500/10 px-2.5 py-0.5 rounded-full font-bold">Trace Log</span>
            </div>

            <div className="space-y-3">
              {auditorData.amendmentsList?.map((item: any, idx: number) => (
                <div key={idx} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-white font-bold block">{item.schoolName}</span>
                      <span className="text-[10px] text-[#AAA6A6]">Subject: {item.subject} • Grade: {item.grade}</span>
                    </div>
                    <span className="text-xs font-mono font-bold bg-[#151414] px-2 py-0.5 rounded border border-[#2A2727] text-amber-500">
                      Modified: {item.originalMark}% → {item.newMark}%
                    </span>
                  </div>

                  <p className="p-2 bg-[#0F0E0E] rounded border border-[#2A2727]/40 text-[#AAA6A6] text-[11px] leading-relaxed">
                    <strong>Reason for correction:</strong> {item.reason}
                  </p>

                  <div className="flex justify-between text-[10px] text-[#706C6C] font-mono pt-1">
                    <span>Authorized By: {item.authorizedBy}</span>
                    <span>Timestamp: {new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* School audit monitoring list */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider text-teal-400">Schools Under Investigation / Monitoring</h3>
            
            <div className="space-y-3">
              {auditorData.monitoredSchools?.map((sch: any) => (
                <div key={sch.id} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <span className="text-white font-bold block">{sch.name}</span>
                    <span className="text-[10px] text-[#AAA6A6]">Audit Scope: {sch.auditScope} • Status: {sch.monitoringLevel}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/20 text-amber-400 border border-amber-500/10">
                    Flagged for Moderation
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Interaction Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-5">
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider text-teal-400">Auditor Control Panel</h3>
              <p className="text-[10px] text-[#AAA6A6] mt-0.5">District auditors may raise non-compliance warnings and lock sample cohorts. Altering live marks is strictly forbidden.</p>
            </div>

            {/* Cryptographic Evidence Generation */}
            <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-3">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">1. Generate Cryptographic Evidence Pack</span>
              <p className="text-[9px] text-[#AAA6A6]">Compile and download a cryptographically signed audit dossier containing all LURITS and mark corrections, sealed with a SHA256 checksum.</p>

              <button 
                onClick={handleGenerateEvidencePack}
                className="w-full py-2 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <FileText className="h-3.5 w-3.5" /> Compile Sealed Evidence Pack
              </button>

              {audEvidencePack && (
                <div className="p-3.5 bg-[#0B0A0A] rounded-xl border border-[#2A2727] text-left space-y-2 text-xs">
                  <div className="flex justify-between items-center text-[10px] text-teal-400 font-mono">
                    <span>Audit Seal: Verified</span>
                    <span>Size: {audEvidencePack.recordsSealed} entries</span>
                  </div>
                  <div className="font-mono text-[9px] text-[#AAA6A6] space-y-1">
                    <div className="text-white font-bold">Hash:</div>
                    <div className="bg-[#151414] p-1.5 rounded text-[8px] select-all border border-[#2A2727] text-teal-400 font-mono break-all leading-tight">
                      {audEvidencePack.sha256Hash}
                    </div>
                    <div className="text-[9px] text-gray-500 pt-1">
                      Dossier compiled by District Auditor at {new Date(audEvidencePack.compiledAt).toLocaleString()}. Logged on central blockchain ledger.
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Log Finding */}
            <form onSubmit={handleCreateFinding} className="space-y-3 pt-3 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">2. Raise Compliance Finding / Incident</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">School</label>
                  <select 
                    value={audFindingSchool}
                    onChange={(e) => setAudFindingSchool(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Katlehong Secondary School">Katlehong Secondary School</option>
                    <option value="Sijabulile Secondary School">Sijabulile Secondary School</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Severity</label>
                  <select 
                    value={audFindingSeverity}
                    onChange={(e) => setAudFindingSeverity(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Finding Description & Evidence</label>
                <textarea 
                  value={audFindingDescription}
                  onChange={(e) => setAudFindingDescription(e.target.value)}
                  placeholder="e.g., Unsigned SBA portfolios found in Grade 11 Physical Sciences moderation sample. Teacher records do not match database uploads."
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2.5 text-xs text-white h-16 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Log Compliance Finding
              </button>
            </form>

            {/* Select & Lock Moderation Sample */}
            <form onSubmit={handleSelectSample} className="space-y-3 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">3. Lock Sample for SBA Moderation</span>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Cohort Type</label>
                  <select 
                    value={audSampleType}
                    onChange={(e) => setAudSampleType(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  >
                    <option value="Grade 12 Mathematics">Grade 12 Mathematics</option>
                    <option value="Grade 11 Physical Sciences">Grade 11 Phys Sci</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Sample Size</label>
                  <input 
                    type="number"
                    value={audSampleSize}
                    onChange={(e) => setAudSampleSize(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
                Lock Random Sample Cohort
              </button>
            </form>

          </div>

        </div>

      </div>

      {/* Lists section: Findings and selected samples */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Compliance findings */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Unresolved Compliance Findings</h3>
          <div className="space-y-2">
            {auditorData.findingsList?.map((find: any) => (
              <div key={find.id} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-start">
                <div>
                  <strong className="text-white block">{find.schoolName}</strong>
                  <span className="text-[#AAA6A6] text-[11px] block">{find.description}</span>
                  <span className="text-[10px] text-[#706C6C]">Category: {find.category} • Severity: <strong className="text-red-400">{find.severity}</strong></span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#151414] border border-[#2A2727] text-[#CF8316]">
                  {find.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Audited Samples */}
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Locked Forensic Moderation Samples</h3>
          <div className="space-y-2">
            {auditorData.auditedSamples?.map((samp: any) => (
              <div key={samp.id} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs flex justify-between items-center">
                <div>
                  <strong className="text-white block">{samp.schoolName}</strong>
                  <span className="text-[#AAA6A6] text-[11px]">Type: {samp.sampleType} • Sample Size: {samp.sampleSize}</span>
                </div>
                <span className="text-[10px] text-teal-400 font-mono font-bold flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Locked Candidate
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
