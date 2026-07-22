import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileSpreadsheet, FileText, Download, Calendar, ShieldCheck, ShieldAlert, 
  AlertTriangle, CheckCircle2, XCircle, Info, RefreshCw, Filter, Users, 
  HelpCircle, ChevronRight, Check, Send, Sparkles, Database, Lock, Eye, EyeOff
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, BarChart, Bar, Legend, LineChart, Line 
} from 'recharts';

interface ReportBuilderProps {
  currentUserId: string;
  activeRoleAssignmentId: string;
}

export default function ReportBuilder({ currentUserId, activeRoleAssignmentId }: ReportBuilderProps) {
  const [activeTab, setActiveTab] = useState<'catalogue' | 'ewi'>('catalogue');
  
  // Catalogue & Generator State
  const [catalogue, setCatalogue] = useState<any[]>([]);
  const [reportingPeriod, setReportingPeriod] = useState<string>('2026 Academic Year - Term 2');
  const [completenessScore, setCompletenessScore] = useState<number>(97.6);
  const [exportPermission, setExportPermission] = useState<string>('Restricted');
  const [loadingCatalogue, setLoadingCatalogue] = useState<boolean>(true);
  const [catalogueError, setCatalogueError] = useState<string>('');
  
  const [selectedReportId, setSelectedReportId] = useState<string>('');
  const [pseudonymise, setPseudonymise] = useState<boolean>(true);
  const [filterContext, setFilterContext] = useState({
    schoolId: 'sch_phakamani',
    districtId: 'gp_gde_es',
    provinceId: 'gp'
  });
  
  const [generatedReport, setGeneratedReport] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string>('');
  
  // Early Warning Indicators State
  const [ewiIndicators, setEwiIndicators] = useState<any[]>([]);
  const [loadingEWIs, setLoadingEWIs] = useState<boolean>(true);
  const [ewiError, setEwiError] = useState<string>('');
  const [selectedEWIId, setSelectedEWIId] = useState<string>('');
  const [humanAction, setHumanAction] = useState<string>('');
  const [outcome, setOutcome] = useState<string>('');
  const [isSubmittingEWI, setIsSubmittingEWI] = useState<boolean>(false);
  const [ewiSuccessMsg, setEwiSuccessMsg] = useState<string>('');

  // Export Controls State
  const [exportPurpose, setExportPurpose] = useState<string>('Academic Review');
  const [bulkExport, setBulkExport] = useState<boolean>(false);
  const [supervisorApprovalCode, setSupervisorApprovalCode] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string>('');
  const [downloadToken, setDownloadToken] = useState<string>('');
  const [watermarkApplied, setWatermarkApplied] = useState<string>('');
  const [exportMessage, setExportMessage] = useState<string>('');
  const [showSupervisorInput, setShowSupervisorInput] = useState<boolean>(false);

  // Initial load
  useEffect(() => {
    fetchCatalogue();
    fetchEWIs();
  }, [currentUserId, activeRoleAssignmentId]);

  const fetchCatalogue = async () => {
    setLoadingCatalogue(true);
    setCatalogueError('');
    try {
      const res = await fetch(`/api/reports/catalogue?userId=${currentUserId}&activeRoleAssignmentId=${activeRoleAssignmentId}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to load report catalog.');
      }
      const json = await res.json();
      setCatalogue(json.catalogue);
      setReportingPeriod(json.reportingPeriod);
      setCompletenessScore(json.dataCompletenessScore);
      setExportPermission(json.exportPermissionStatus);
      if (json.catalogue && json.catalogue.length > 0) {
        setSelectedReportId(json.catalogue[0].id);
        // Autogenerate first report
        generateReport(json.catalogue[0].id);
      }
    } catch (err: any) {
      setCatalogueError(err.message || 'Connection failed.');
    } finally {
      setLoadingCatalogue(false);
    }
  };

  const fetchEWIs = async () => {
    setLoadingEWIs(true);
    setEwiError('');
    try {
      const res = await fetch(`/api/reports/early-warning-indicators?userId=${currentUserId}&activeRoleAssignmentId=${activeRoleAssignmentId}`);
      if (!res.ok) {
        throw new Error('Failed to load Early Warning indicators.');
      }
      const json = await res.json();
      setEwiIndicators(json.indicators);
    } catch (err: any) {
      setEwiError(err.message || 'EWI retrieval failed.');
    } finally {
      setLoadingEWIs(false);
    }
  };

  const generateReport = async (reportId = selectedReportId) => {
    if (!reportId) return;
    setIsGenerating(true);
    setGenerationError('');
    // Clear old download tokens on new generate
    setDownloadToken('');
    setWatermarkApplied('');
    setExportError('');
    setExportMessage('');
    setShowSupervisorInput(false);

    try {
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-role-assignment-id': activeRoleAssignmentId
        },
        body: JSON.stringify({
          reportId,
          pseudonymise,
          filterContext,
          purpose: exportPurpose
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to generate report.');
      }
      const json = await res.json();
      setGeneratedReport(json);
    } catch (err: any) {
      setGenerationError(err.message || 'Report generation failed.');
      setGeneratedReport(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const submitEWIAction = async (id: string) => {
    if (!humanAction || humanAction.trim().length < 5) {
      alert('Please fill out a descriptive human action (min 5 characters).');
      return;
    }
    setIsSubmittingEWI(true);
    setEwiSuccessMsg('');
    try {
      const res = await fetch(`/api/reports/early-warning-indicators/${id}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-role-assignment-id': activeRoleAssignmentId
        },
        body: JSON.stringify({ humanAction, outcome })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save EWI intervention.');
      }
      setEwiSuccessMsg('Human action and outcome successfully logged in the immutable audit trail.');
      setHumanAction('');
      setOutcome('');
      setSelectedEWIId('');
      fetchEWIs();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmittingEWI(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportError('');
    setDownloadToken('');
    setWatermarkApplied('');
    setExportMessage('');

    try {
      const payload: any = {
        reportId: selectedReportId,
        format: 'csv',
        exportPurpose,
        bulkExport
      };

      if (bulkExport) {
        payload.supervisorApprovalCode = supervisorApprovalCode;
      }

      // Collect current data rows
      if (generatedReport && generatedReport.data) {
        if (generatedReport.data.learners) {
          payload.dataToExport = generatedReport.data.learners;
        } else if (generatedReport.data.quintileAggregates) {
          payload.dataToExport = generatedReport.data.quintileAggregates;
        } else if (generatedReport.data.districts) {
          payload.dataToExport = generatedReport.data.districts;
        } else if (generatedReport.data.subjectDistributions) {
          payload.dataToExport = generatedReport.data.subjectDistributions;
        }
      }

      const res = await fetch('/api/reports/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-role-assignment-id': activeRoleAssignmentId
        },
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to trigger export.');
      }

      if (json.status === 'PENDING_SUPERVISOR_APPROVAL') {
        setShowSupervisorInput(true);
        setExportMessage(json.message);
      } else if (json.success) {
        setDownloadToken(json.downloadToken);
        setWatermarkApplied(json.watermarkApplied);
        setExportMessage('Secure temporary download link created successfully.');
      }
    } catch (err: any) {
      setExportError(err.message || 'Export error.');
    } finally {
      setIsExporting(false);
    }
  };

  const getReportMeta = () => {
    return catalogue.find(r => r.id === selectedReportId) || {};
  };

  return (
    <div id="stage17_reporting_container" className="space-y-6 text-xs text-[#AAA6A6]">
      
      {/* Upper metrics ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-950/40 border border-red-800/30 rounded-xl">
            <Calendar className="h-5 w-5 text-[#E92B2A]" />
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] block uppercase font-bold">Reporting Period</span>
            <span className="font-bold text-white text-xs">{reportingPeriod}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-950/40 border border-blue-800/30 rounded-xl">
            <Database className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] block uppercase font-bold">Data Completeness</span>
            <span className="font-bold text-white text-xs flex items-center gap-1.5">
              {completenessScore}% Sync Status
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-950/40 border border-orange-800/30 rounded-xl">
            <Lock className="h-5 w-5 text-orange-400" />
          </div>
          <div>
            <span className="text-[10px] text-[#706C6C] block uppercase font-bold">Export Controls</span>
            <span className={`font-bold text-xs ${exportPermission === 'Granted' ? 'text-emerald-400' : 'text-orange-400'}`}>
              {exportPermission === 'Granted' ? 'Watermark-Ready Export Authorized' : 'Read-Only Permission'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-[#2A2727] gap-4">
        <button
          onClick={() => setActiveTab('catalogue')}
          className={`pb-3 px-1 font-bold text-xs transition-all flex items-center gap-2 ${activeTab === 'catalogue' ? 'border-b-2 border-[#E92B2A] text-white' : 'text-[#706C6C] hover:text-white'}`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Report Catalog & Dynamic Querying
        </button>
        <button
          onClick={() => setActiveTab('ewi')}
          className={`pb-3 px-1 font-bold text-xs transition-all flex items-center gap-2 ${activeTab === 'ewi' ? 'border-b-2 border-[#E92B2A] text-white' : 'text-[#706C6C] hover:text-white'}`}
        >
          <ShieldAlert className="h-4 w-4" />
          Early Warning Intelligence (EWI)
          <span className="px-1.5 py-0.5 bg-red-600/20 border border-red-500/40 text-red-400 rounded-full text-[9px]">
            {ewiIndicators.filter(i => i.status === 'Open').length} Active
          </span>
        </button>
      </div>

      {/* Main Panel Content */}
      {activeTab === 'catalogue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT: Selection & Configuration (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <h3 className="font-extrabold text-white text-xs uppercase tracking-wider">Configure Query Focus</h3>
              
              {/* Report selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#706C6C] uppercase">Select Report Class</label>
                {loadingCatalogue ? (
                  <div className="flex items-center gap-2 text-white py-2">
                    <RefreshCw className="h-3 w-3 animate-spin text-[#E92B2A]" />
                    <span>Loading permitted catalogs...</span>
                  </div>
                ) : catalogueError ? (
                  <p className="text-red-500">{catalogueError}</p>
                ) : (
                  <select
                    value={selectedReportId}
                    onChange={(e) => {
                      setSelectedReportId(e.target.value);
                      generateReport(e.target.value);
                    }}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs rounded-xl px-3 py-2.5 outline-none font-bold"
                  >
                    {catalogue.map(rep => (
                      <option key={rep.id} value={rep.id}>
                        {rep.title} ({rep.level})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Scope selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#706C6C] uppercase">District Focus</label>
                  <select
                    value={filterContext.districtId}
                    onChange={(e) => setFilterContext({ ...filterContext, districtId: e.target.value })}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-[11px] rounded-xl px-3 py-2 outline-none"
                  >
                    <option value="gp_gde_es">Ekurhuleni South (GP)</option>
                    <option value="wc_met_n">Metropole North (WC)</option>
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#706C6C] uppercase">School Node Focus</label>
                  <select
                    value={filterContext.schoolId}
                    onChange={(e) => setFilterContext({ ...filterContext, schoolId: e.target.value })}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-[11px] rounded-xl px-3 py-2 outline-none"
                  >
                    <option value="sch_phakamani">Phakamani Secondary</option>
                    <option value="sch_glen_vista">Glenvista High</option>
                  </select>
                </div>
              </div>

              {/* Privacy protection toggle */}
              <div className="pt-2 border-t border-[#2A2727] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-white">Pseudonymisation Engine</span>
                    <span className="text-[10px] text-[#706C6C]">Mask names in exports/views</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={pseudonymise} 
                      onChange={(e) => setPseudonymise(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-[#201E1E] border border-[#2A2727] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#E92B2A]"></div>
                  </label>
                </div>

                {pseudonymise && (
                  <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl flex items-start gap-2 text-[10px]">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-red-400">
                      <strong>PSEUDONYMISED DATA ACTIVE</strong>: Recipient emails/names are masked and UUID keys used to satisfy POPIA compliance rules.
                    </p>
                  </div>
                )}
              </div>

              {/* Run Query Button */}
              <button
                onClick={() => generateReport()}
                disabled={isGenerating}
                className="w-full py-2.5 bg-[#E92B2A] hover:bg-red-500 disabled:opacity-50 text-white font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 text-xs"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Compiling Metrics & Aggregates...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Query Aggregated Engine
                  </>
                )}
              </button>

            </div>

            {/* EXPORT CONTROLS */}
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <h3 className="font-extrabold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                <Download className="h-4 w-4 text-[#E92B2A]" />
                Export Control Center
              </h3>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#706C6C] uppercase">Declare Export Purpose</label>
                <select
                  value={exportPurpose}
                  onChange={(e) => setExportPurpose(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs rounded-xl px-3 py-2 outline-none font-bold"
                >
                  <option value="Academic Review">Academic Review & Intervention Design</option>
                  <option value="Legal Compliance">Legal Compliance & DBE Audit</option>
                  <option value="Departmental Submission">Departmental Quarterly Submission</option>
                  <option value="Research/Planning">Strategic Research & Planning</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-b border-[#2A2727]">
                <div className="flex flex-col">
                  <span className="font-bold text-white text-[11px]">Require Bulk Record Export</span>
                  <span className="text-[10px] text-[#706C6C]">Download larger PII lists (&gt;50)</span>
                </div>
                <input 
                  type="checkbox"
                  checked={bulkExport}
                  onChange={(e) => {
                    setBulkExport(e.target.checked);
                    if (!e.target.checked) setShowSupervisorInput(false);
                  }}
                  className="rounded border-[#2A2727] bg-[#201E1E] text-[#E92B2A] focus:ring-0"
                />
              </div>

              {showSupervisorInput && (
                <div className="p-3 bg-[#201E1E] border border-orange-800/40 rounded-xl space-y-2">
                  <span className="text-[10px] text-orange-400 font-bold block uppercase">Supervisor Access Code Required</span>
                  <p className="text-[10px] text-[#706C6C]">Bulk dataset downloads containing sensitive PII fields are strictly sandboxed. Input approval code to bypass:</p>
                  <input
                    type="password"
                    placeholder="Enter Supervisor passcode..."
                    value={supervisorApprovalCode}
                    onChange={(e) => setSupervisorApprovalCode(e.target.value)}
                    className="w-full bg-[#151414] border border-[#2A2727] text-white text-xs rounded-lg px-2.5 py-1.5 outline-none font-mono"
                  />
                  <span className="text-[9px] text-[#706C6C]">Hint for demonstration: <code className="text-white">SUP_APP_918</code></span>
                </div>
              )}

              <button
                onClick={handleExport}
                disabled={isExporting || exportPermission !== 'Granted'}
                className="w-full py-2 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] disabled:opacity-40 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isExporting ? 'Preparing Token...' : 'Initiate Secure CSV Export'}
              </button>

              {/* Feedback */}
              {exportError && (
                <div className="p-2.5 bg-red-950/20 border border-red-900/40 rounded-xl text-red-400 text-[10px]">
                  {exportError}
                </div>
              )}

              {exportMessage && (
                <div className="p-2.5 bg-[#201E1E] border border-[#2A2727] rounded-xl text-white text-[10px] space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <Check className="h-3.5 w-3.5" />
                    <span>{exportMessage}</span>
                  </div>
                  {downloadToken && (
                    <div className="space-y-2 pt-1.5 border-t border-[#2A2727]">
                      <div className="p-2 bg-[#151414] rounded font-mono text-[9px] break-all select-all text-[#AAA6A6]">
                        {watermarkApplied}
                      </div>
                      <a
                        href={`/api/reports/download/${downloadToken}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-1.5 bg-[#E92B2A] hover:bg-red-500 text-white font-bold rounded-lg block text-center text-xs"
                      >
                        Secure single-use download now (5m limit)
                      </a>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

          {/* RIGHT: Display & Visualization (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-5 min-h-[550px] flex flex-col justify-between">
              
              <div>
                {/* Dashboard definition, Context metadata */}
                <div className="flex justify-between items-start flex-wrap gap-4 border-b border-[#2A2727] pb-4">
                  <div>
                    <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Dynamic View</span>
                    <h4 className="text-base font-extrabold text-white">{getReportMeta().title || 'Loading Report...'}</h4>
                    <p className="text-[11px] text-[#706C6C] mt-0.5">{getReportMeta().description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Last Updated</span>
                    <span className="font-bold text-white font-mono text-[11px]">
                      {generatedReport ? new Date(generatedReport.dataLastUpdated).toLocaleTimeString() : 'N/A'}
                    </span>
                  </div>
                </div>

                {generationError ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                    <AlertTriangle className="h-10 w-10 text-red-500" />
                    <h5 className="font-bold text-white text-sm">Query Boundary Violation</h5>
                    <p className="max-w-md text-[#706C6C] text-xs">
                      {generationError}
                    </p>
                  </div>
                ) : !generatedReport ? (
                  <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
                    <RefreshCw className="h-8 w-8 text-[#706C6C] animate-spin" />
                    <p className="text-[#706C6C]">Awaiting educational databases response...</p>
                  </div>
                ) : (
                  <div className="pt-4 space-y-6">
                    
                    {/* Small-group suppression warning banner */}
                    {generatedReport.data.suppressedCohort && (
                      <div className="p-3 bg-amber-950/20 border border-amber-900/40 rounded-xl flex items-start gap-2.5">
                        <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-amber-400 block text-[11px]">Small-Group Suppression Triggered</span>
                          <p className="text-[10px] text-amber-500 mt-0.5">
                            {generatedReport.data.suppressionWarning}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* VIZ MODULES BASED ON SELECTED DATA */}
                    
                    {/* A. National Enrolment Visual block */}
                    {selectedReportId === 'nat_enrolment' && generatedReport.data.quintileAggregates && (
                      <div className="space-y-4">
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={generatedReport.data.quintileAggregates}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                              <XAxis dataKey="quintile" stroke="#706C6C" name="Quintile" />
                              <YAxis stroke="#706C6C" />
                              <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                              <Bar dataKey="count" fill="#E92B2A" name="Learner Count" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Aggregates table */}
                        <div className="overflow-x-auto border border-[#2A2727] rounded-xl">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#201E1E] text-[#706C6C] border-b border-[#2A2727]">
                                <th className="p-3 font-bold uppercase text-[9px]">Quintile Class</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Aggregated Count</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Avg Attendance</th>
                              </tr>
                            </thead>
                            <tbody>
                              {generatedReport.data.quintileAggregates.map((row: any, i: number) => (
                                <tr key={i} className="border-b border-[#2A2727] hover:bg-[#201E1E]">
                                  <td className="p-3 text-white font-bold">Quintile {row.quintile}</td>
                                  <td className="p-3 text-right font-mono text-white">{row.count.toLocaleString()}</td>
                                  <td className="p-3 text-right font-mono text-emerald-400">{row.averageAttendance}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* B. Attendance Report Card block */}
                    {selectedReportId === 'nat_attendance' && generatedReport.data.provincialAverages && (
                      <div className="space-y-4">
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={generatedReport.data.provincialAverages}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                              <XAxis dataKey="province" stroke="#706C6C" />
                              <YAxis domain={[85, 100]} stroke="#706C6C" />
                              <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                              <Area type="monotone" dataKey="attendance" stroke="#2196F3" fill="#2196F3" fillOpacity={0.1} name="Attendance Rate (%)" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          {generatedReport.data.provincialAverages.map((row: any, i: number) => (
                            <div key={i} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl flex justify-between items-center">
                              <span className="font-bold text-white">{row.province}</span>
                              <span className="font-mono text-blue-400 font-bold">{row.attendance}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* C. Regional and District Comparison block */}
                    {selectedReportId === 'prov_dist_comparison' && generatedReport.data.districts && (
                      <div className="space-y-4">
                        <div className="overflow-x-auto border border-[#2A2727] rounded-xl">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#201E1E] text-[#706C6C] border-b border-[#2A2727]">
                                <th className="p-3 font-bold uppercase text-[9px]">District Name</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Schools</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Attendance</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Syllabus Progress</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Pass Projection</th>
                              </tr>
                            </thead>
                            <tbody>
                              {generatedReport.data.districts.map((row: any, i: number) => (
                                <tr key={i} className="border-b border-[#2A2727] hover:bg-[#201E1E]">
                                  <td className="p-3 text-white font-bold">{row.name}</td>
                                  <td className="p-3 text-right font-mono">{row.schoolsCount}</td>
                                  <td className="p-3 text-right font-mono text-emerald-400">{row.attendanceRate}%</td>
                                  <td className="p-3 text-right font-mono text-orange-400">{row.curriculumCoverage}%</td>
                                  <td className="p-3 text-right font-mono text-blue-400 font-bold">{row.passRate}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* D. School Mark Distribution block */}
                    {selectedReportId === 'sch_mark_distribution' && generatedReport.data.subjectDistributions && (
                      <div className="space-y-4">
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={generatedReport.data.subjectDistributions}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                              <XAxis dataKey="subject" stroke="#706C6C" />
                              <YAxis stroke="#706C6C" />
                              <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                              <Legend />
                              <Bar dataKey="passCount" stackId="a" fill="#4CAF50" name="Passed" />
                              <Bar dataKey="failCount" stackId="a" fill="#F44336" name="Failed" />
                              <Bar dataKey="distinctionCount" fill="#FFC107" name="Distinctions" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="overflow-x-auto border border-[#2A2727] rounded-xl">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#201E1E] text-[#706C6C] border-b border-[#2A2727]">
                                <th className="p-3 font-bold uppercase text-[9px]">Subject Code</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Average Score</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Total Pass</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Fails</th>
                              </tr>
                            </thead>
                            <tbody>
                              {generatedReport.data.subjectDistributions.map((row: any, i: number) => (
                                <tr key={i} className="border-b border-[#2A2727] hover:bg-[#201E1E]">
                                  <td className="p-3 text-white font-bold">{row.subject}</td>
                                  <td className="p-3 text-right font-mono text-white">{row.averageScore}%</td>
                                  <td className="p-3 text-right font-mono text-emerald-400">{row.passCount}</td>
                                  <td className="p-3 text-right font-mono text-red-400">{row.failCount}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* E. At-Risk Learners Directory (Pseudonymised student list) */}
                    {["sch_at_risk_learners", "tch_learner_progress"].includes(selectedReportId) && generatedReport.data.learners && (
                      <div className="space-y-4">
                        <div className="overflow-x-auto border border-[#2A2727] rounded-xl">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#201E1E] text-[#706C6C] border-b border-[#2A2727]">
                                <th className="p-3 font-bold uppercase text-[9px]">Student Name</th>
                                <th className="p-3 font-bold uppercase text-[9px]">Grade/Section</th>
                                <th className="p-3 font-bold uppercase text-[9px]">ID Card (Masked)</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Attendance</th>
                                <th className="p-3 font-bold uppercase text-[9px] text-right">Average Marks</th>
                                <th className="p-3 font-bold uppercase text-[9px]">Risk Factors</th>
                              </tr>
                            </thead>
                            <tbody>
                              {generatedReport.data.learners.map((row: any, i: number) => (
                                <tr key={i} className="border-b border-[#2A2727] hover:bg-[#201E1E]">
                                  <td className="p-3">
                                    <span className="font-bold text-white block">{row.name}</span>
                                    <span className="text-[10px] text-[#706C6C] font-mono">{row.pseudonym}</span>
                                  </td>
                                  <td className="p-3 text-white">{row.grade}{row.classSection}</td>
                                  <td className="p-3 font-mono">{row.idNumber}</td>
                                  <td className="p-3 text-right font-mono text-emerald-400">
                                    {row.attendanceRate !== null ? `${row.attendanceRate}%` : 'Suppressed'}
                                  </td>
                                  <td className="p-3 text-right font-mono text-blue-400 font-bold">
                                    {row.recentMarksAverage !== null ? `${row.recentMarksAverage}%` : 'Suppressed'}
                                  </td>
                                  <td className="p-3">
                                    <div className="flex flex-wrap gap-1">
                                      {row.riskFactors.map((f: string, idx: number) => (
                                        <span key={idx} className="px-1.5 py-0.5 bg-red-950/20 border border-red-800/40 text-red-400 rounded text-[9px]">
                                          {f}
                                        </span>
                                      ))}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* F. Fallback general stats visualization */}
                    {selectedReportId !== 'nat_enrolment' && selectedReportId !== 'nat_attendance' && selectedReportId !== 'prov_dist_comparison' && selectedReportId !== 'sch_mark_distribution' && !['sch_at_risk_learners', 'tch_learner_progress'].includes(selectedReportId) && generatedReport.data.systemMetricValues && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {generatedReport.data.systemMetricValues.map((row: any, i: number) => (
                            <div key={i} className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-xl space-y-2">
                              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">{row.name}</span>
                              <div className="flex justify-between items-baseline">
                                <span className="text-xl font-extrabold text-white font-mono">{row.value}%</span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${row.status === 'Normal' ? 'bg-emerald-950/20 border border-emerald-800/40 text-emerald-400' : 'bg-amber-950/20 border border-amber-800/40 text-amber-400'}`}>
                                  {row.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>

              {/* Data disclaimer & context */}
              {generatedReport && !generationError && (
                <div className="pt-4 border-t border-[#2A2727] flex flex-wrap justify-between items-center gap-4 text-[10px]">
                  <span className="text-[#706C6C]">
                    Data Integrity: <strong>{generatedReport.dataCompletenessIndicator || 'High'}</strong>
                  </span>
                  <span className="text-[#706C6C]">
                    Definitions: Aggregated values comply with <strong>POPIA Privacy Policies & suppression boundaries</strong>.
                  </span>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* EARLY WARNING STATE PANEL */}
      {activeTab === 'ewi' && (
        <div className="space-y-6">
          
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl">
            <h3 className="text-white font-extrabold text-xs uppercase tracking-wider mb-2">Configurable Early-Warning Indicators</h3>
            <p className="text-[11px] text-[#AAA6A6] max-w-2xl mb-4">
              Our policy-driven system continuously screens active registers for attendance dropouts, assessment pacing deficits, and curriculum gaps. 
              <strong> Crucial Reminder:</strong> Indicators serve purely as a diagnostic warning mechanism to trigger corrective human assistance. Automated punitive choices are blocked.
            </p>

            {loadingEWIs ? (
              <div className="flex items-center gap-2 text-white py-6 justify-center">
                <RefreshCw className="h-5 w-5 animate-spin text-[#E92B2A]" />
                <span>Loading early warning structures...</span>
              </div>
            ) : ewiError ? (
              <p className="text-red-500 text-center py-6">{ewiError}</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Indicators list */}
                <div className="space-y-3">
                  <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Triggered Active Warning Flags</span>
                  
                  <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                    {ewiIndicators.map(ind => (
                      <div
                        key={ind.id}
                        onClick={() => {
                          setSelectedEWIId(ind.id);
                          setEwiSuccessMsg('');
                        }}
                        className={`p-4 rounded-xl border transition-all cursor-pointer text-left space-y-2.5 ${selectedEWIId === ind.id ? 'bg-[#201E1E] border-[#E92B2A]' : 'bg-[#151414] border-[#2A2727] hover:border-[#706C6C]'}`}
                      >
                        <div className="flex justify-between items-start">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ind.type === 'Absence' ? 'bg-red-950/20 border border-red-800/40 text-red-400' :
                            ind.type === 'Performance' ? 'bg-amber-950/20 border border-amber-800/40 text-amber-400' :
                            ind.type === 'Assessment' ? 'bg-orange-950/20 border border-orange-800/40 text-orange-400' :
                            ind.type === 'Curriculum' ? 'bg-purple-950/20 border border-purple-800/40 text-purple-400' :
                            'bg-blue-950/20 border border-blue-800/40 text-blue-400'
                          }`}>
                            {ind.type} Risk
                          </span>
                          <span className={`text-[10px] font-bold ${ind.status === 'Actioned' ? 'text-emerald-400' : 'text-red-500 animate-pulse'}`}>
                            ● {ind.status}
                          </span>
                        </div>

                        <div>
                          <p className="text-white font-bold text-[11px]">{ind.description}</p>
                          {ind.learnerName && (
                            <span className="text-[10px] text-[#706C6C] mt-0.5 block">
                              Target: <strong>{ind.learnerName}</strong> ({ind.learnerId})
                            </span>
                          )}
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-[#706C6C] pt-2 border-t border-[#2A2727]/50">
                          <span>Created {new Date(ind.dateCreated).toLocaleDateString()}</span>
                          <ChevronRight className="h-4 w-4 text-[#706C6C]" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selected Indicator detail & action logging */}
                <div className="bg-[#201E1E] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  {selectedEWIId ? (
                    (() => {
                      const ind = ewiIndicators.find(i => i.id === selectedEWIId);
                      if (!ind) return null;
                      return (
                        <div className="space-y-4 text-left">
                          <h4 className="text-white font-extrabold text-sm border-b border-[#2A2727] pb-2">
                            Flag Analysis: {ind.id}
                          </h4>

                          <div className="space-y-3">
                            <div>
                              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Why Generated</span>
                              <p className="text-white font-bold">{ind.whyGenerated}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Source Database</span>
                                <p className="text-white text-[11px]">{ind.sourceInfo}</p>
                              </div>
                              <div>
                                <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Data Integrity Warning</span>
                                <p className="text-white text-[11px]">{ind.confidenceWarning}</p>
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Recommended Intervention Review</span>
                              <p className="text-emerald-400 font-bold">{ind.recommendedReview}</p>
                            </div>
                          </div>

                          {/* Historical Logged Action */}
                          {ind.humanAction && (
                            <div className="p-3 bg-[#151414] border border-[#2A2727] rounded-xl space-y-2">
                              <span className="text-[10px] text-emerald-400 font-bold uppercase block">Registered Corrective Actions</span>
                              <div>
                                <span className="text-[10px] text-[#706C6C] block font-bold">Logged Human Action:</span>
                                <p className="text-white">{ind.humanAction}</p>
                              </div>
                              <div>
                                <span className="text-[10px] text-[#706C6C] block font-bold">Intervention Outcome:</span>
                                <p className="text-white">{ind.outcome}</p>
                              </div>
                            </div>
                          )}

                          {/* Form to log new action */}
                          <div className="pt-2 border-t border-[#2A2727] space-y-3">
                            <span className="text-[10px] text-[#706C6C] font-bold uppercase block">Log Human Corrective Action</span>
                            
                            <div className="space-y-1">
                              <label className="text-[10px] text-[#706C6C] uppercase font-bold">Describe Action Taken</label>
                              <textarea
                                value={humanAction}
                                onChange={(e) => setHumanAction(e.target.value)}
                                placeholder="Detail parent counseling, supplementary learning plans, or transport resolution..."
                                className="w-full h-16 bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#E92B2A] resize-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] text-[#706C6C] uppercase font-bold">Intervention Outcome</label>
                              <input
                                type="text"
                                value={outcome}
                                onChange={(e) => setOutcome(e.target.value)}
                                placeholder="e.g. Attendance normalized, medical slip filed..."
                                className="w-full bg-[#151414] border border-[#2A2727] rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-[#E92B2A]"
                              />
                            </div>

                            <button
                              onClick={() => submitEWIAction(ind.id)}
                              disabled={isSubmittingEWI}
                              className="w-full py-2 bg-[#E92B2A] hover:bg-red-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                              <Send className="h-4 w-4" />
                              Commit Intervention to Log
                            </button>

                            {ewiSuccessMsg && (
                              <div className="p-2.5 bg-[#151414] border border-[#2A2727] rounded-xl text-emerald-400 text-[10px] font-bold">
                                {ewiSuccessMsg}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-2">
                      <HelpCircle className="h-10 w-10 text-[#706C6C]" />
                      <h5 className="font-bold text-white">No Flag Selected</h5>
                      <p className="text-xs text-[#706C6C] max-w-xs">
                        Select a triggered active risk flag from the left panel to inspect why it was generated, its database confidence rating, and file human corrective updates.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
