import React, { useState, useEffect } from 'react';
import { 
  Shield, Server, Activity, Users, Database, FileSpreadsheet, Sparkles, 
  BookOpen, Award, TrendingUp, AlertTriangle, Eye, Lock, RefreshCw, 
  Search, CheckCircle, HelpCircle, FileText, Download, Play, ToggleLeft, 
  ToggleRight, UserCheck, Trash2, Check, Clock, Globe, Settings, MapPin, 
  Smartphone, Plus, Filter, ArrowRight, ShieldAlert, ListFilter, HelpCircle as HelpIcon
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { GranularRole, Permission, ROLE_PERMISSION_MATRIX } from '../types';

interface NationalPortalsProps {
  activeGranularRole: GranularRole;
  onSwitchGranularRole: (role: GranularRole) => void;
  currentUserUid: string;
}

// Custom types for local state in national portals
interface ProvinceSubmission {
  id: string;
  name: string;
  code: string;
  status: 'Complete' | 'Pending' | 'Overdue';
  completedDate?: string;
  recordCount: number;
  qualityScore: number;
}

interface ValidationRule {
  id: string;
  field: string;
  ruleName: string;
  severity: 'Critical' | 'Warning' | 'Info';
  status: 'Active' | 'Inactive';
  description: string;
}

export default function NationalPortals({ 
  activeGranularRole, 
  onSwitchGranularRole,
  currentUserUid 
}: NationalPortalsProps) {
  
  // ----------------------------------------------------
  // GLOBAL & INTERACTIVE STATES (STAGE 2)
  // ----------------------------------------------------
  const [logs, setLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [systemConfig, setSystemConfig] = useState({
    academicYear: '2026',
    mfaEnforcedGlobal: true,
    dataRetentionYears: 10,
    emergencyNotice: 'System Maintenance scheduled for June 28th at 23:00 SAST.',
    maintenanceActive: false,
    activeRegistrationOpen: true,
    encryptionLevel: 'AES-256-GCM',
    idpProvider: 'Spongein-IAM Engine v2'
  });
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('15:30:00');
  
  // Province registration list
  const [provinces, setProvinces] = useState<any[]>([
    { code: 'GP', name: 'Gauteng', regNumber: 'DBE-PROV-01', schoolsCount: 2980, status: 'Active' },
    { code: 'WC', name: 'Western Cape', regNumber: 'DBE-PROV-02', schoolsCount: 1540, status: 'Active' },
    { code: 'KZN', name: 'KwaZulu-Natal', regNumber: 'DBE-PROV-03', schoolsCount: 5920, status: 'Active' },
    { code: 'EC', name: 'Eastern Cape', regNumber: 'DBE-PROV-04', schoolsCount: 5120, status: 'Active' },
    { code: 'LP', name: 'Limpopo', regNumber: 'DBE-PROV-05', schoolsCount: 3820, status: 'Active' },
    { code: 'FS', name: 'Free State', regNumber: 'DBE-PROV-06', schoolsCount: 1100, status: 'Active' },
  ]);
  const [newProvCode, setNewProvCode] = useState('');
  const [newProvName, setNewProvName] = useState('');
  const [provMessage, setProvMessage] = useState<string | null>(null);

  // EMIS submissions and validation rules
  const [submissions, setSubmissions] = useState<ProvinceSubmission[]>([
    { id: 'sub_gp', name: 'Gauteng', code: 'GP', status: 'Complete', completedDate: '2026-06-20', recordCount: 2450300, qualityScore: 98.4 },
    { id: 'sub_wc', name: 'Western Cape', code: 'WC', status: 'Complete', completedDate: '2026-06-22', recordCount: 1120400, qualityScore: 99.1 },
    { id: 'sub_fs', name: 'Free State', code: 'FS', status: 'Complete', completedDate: '2026-06-24', recordCount: 680300, qualityScore: 97.8 },
    { id: 'sub_kzn', name: 'KwaZulu-Natal', code: 'KZN', status: 'Pending', recordCount: 2890500, qualityScore: 94.2 },
    { id: 'sub_mp', name: 'Mpumalanga', code: 'MP', status: 'Pending', recordCount: 1040500, qualityScore: 93.6 },
    { id: 'sub_ec', name: 'Eastern Cape', code: 'EC', status: 'Overdue', recordCount: 1980200, qualityScore: 89.5 },
    { id: 'sub_lp', name: 'Limpopo', code: 'LP', status: 'Overdue', recordCount: 1640100, qualityScore: 88.2 },
  ]);

  const [validationRules, setValidationRules] = useState<ValidationRule[]>([
    { id: 'vr_1', field: 'ID Number', ruleName: 'RSA_ID_VALIDATE', severity: 'Critical', status: 'Active', description: 'Checks that the ID number conforms to the South African 13-digit standard and Luhn algorithm.' },
    { id: 'vr_2', field: 'Learner LURITS ID', ruleName: 'LURITS_UNIQUENESS', severity: 'Critical', status: 'Active', description: 'Prevents duplicate enrollments across provincial databases.' },
    { id: 'vr_3', field: 'Parent Contact', ruleName: 'REQUIRED_CONTACT_INFO', severity: 'Warning', status: 'Active', description: 'Validates that parent or legal guardian has at least one valid mobile number or email.' },
    { id: 'vr_4', field: 'SACE Registration', ruleName: 'EDUCATOR_SACE_VERIFY', severity: 'Critical', status: 'Active', description: 'Cross-checks SACE educator numbers with national central registry.' },
    { id: 'vr_5', field: 'Physical Address', ruleName: 'POSTAL_CODE_MATCH', severity: 'Info', status: 'Inactive', description: 'Validates suburb matches postal code parameters.' }
  ]);

  const [newRuleField, setNewRuleField] = useState('');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleDesc, setNewRuleDesc] = useState('');
  const [newRuleSeverity, setNewRuleSeverity] = useState<'Critical' | 'Warning' | 'Info'>('Critical');

  // EMIS Data Quality Cases
  const [emisCases, setEmisCases] = useState<any[]>([
    { id: 'case_01', title: 'Duplicate LURITS IDs GP-KZN', assignee: 'Sifiso Nhleko', status: 'Open', priority: 'High', source: 'LURITS Synclink' },
    { id: 'case_02', title: 'EC Outstanding Term 2 Submissions', assignee: 'E. Cape Support Office', status: 'Open', priority: 'Critical', source: 'Deadline Monitor' },
    { id: 'case_03', title: 'Limpopo High Absenteeism Report Audit', assignee: 'L. Mopani Special Inv', status: 'Investigating', priority: 'Medium', source: 'Anomaly Detection' }
  ]);
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCasePriority, setNewCasePriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');

  // Curriculum configuration
  const [curriculumTaxonomy, setCurriculumTaxonomy] = useState<any[]>([
    { id: 'tax_1', subject: 'Mathematics', grade: 12, topic: 'Calculus', hoursAllocated: 12, code: 'MATH-12-04' },
    { id: 'tax_2', subject: 'Mathematics', grade: 12, topic: 'Analytical Geometry', hoursAllocated: 8, code: 'MATH-12-02' },
    { id: 'tax_3', subject: 'Physical Sciences', grade: 12, topic: 'Organic Chemistry', hoursAllocated: 10, code: 'PHYS-12-05' },
    { id: 'tax_4', subject: 'Life Sciences', grade: 12, topic: 'DNA & Genetics', hoursAllocated: 14, code: 'LIFS-12-03' },
  ]);
  const [newTopic, setNewTopic] = useState('');
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newTopicGrade, setNewTopicGrade] = useState(12);

  const [curriculumNotices, setCurriculumNotices] = useState<any[]>([
    { id: 'cn_1', date: '2026-06-15', title: 'Mathematics Grade 12 Paper 1 Exam Scope Adjustment', author: 'Mrs. A. Tambo' },
    { id: 'cn_2', date: '2026-06-22', title: 'Physical Sciences Practical Assessment Rubrics Publishing', author: 'Mrs. A. Tambo' }
  ]);
  const [newNoticeTitle, setNewNoticeTitle] = useState('');

  // ----------------------------------------------------
  // RESTRICTIONS & "BREAK-GLASS" EMERGENCIES (SYSTEM ADMINISTRATOR)
  // ----------------------------------------------------
  const [breakGlassActive, setBreakGlassActive] = useState(false);
  const [breakGlassTimeLeft, setBreakGlassTimeLeft] = useState(0); // seconds
  const [breakGlassReason, setBreakGlassReason] = useState('');
  const [breakGlassPIN, setBreakGlassPIN] = useState('');
  const [breakGlassLoading, setBreakGlassLoading] = useState(false);
  const [breakGlassError, setBreakGlassError] = useState<string | null>(null);
  const [breakGlassModalOpen, setBreakGlassModalOpen] = useState(false);
  const [breakGlassAuditedRecords, setBreakGlassAuditedRecords] = useState<any[]>([
    { timestamp: '2026-06-24 09:12:05', admin: 'usr_nat_admin', reason: 'Official Forensic DBE Audit of Grade 12 Math Leak (Phakamani)', timeDuration: '15 mins', status: 'Expired' }
  ]);
  const [breakGlassTargetRecord, setBreakGlassTargetRecord] = useState<any | null>(null);

  // Controlled verification PIN: '1234' for demo
  const handleActivateBreakGlass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!breakGlassReason.trim()) {
      setBreakGlassError('You must state an official, detailed reason for emergency access.');
      return;
    }
    if (breakGlassPIN !== '1234') {
      setBreakGlassError('Invalid Administrator MFA PIN. Access Denied.');
      // Log failed break-glass attempt immediately!
      try {
        await fetch('/api/audit-logs/log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUserUid,
            action: 'BREAK_GLASS_FAILED',
            details: `FAILED emergency break-glass activation. Reason given: "${breakGlassReason}". Invalid PIN tried.`,
            ip: '105.4.22.110',
            severity: 'Critical'
          })
        });
        loadAuditLogs();
      } catch (err) {
        console.error(err);
      }
      return;
    }

    setBreakGlassLoading(true);
    setBreakGlassError(null);

    // Simulate backend authorization & log audit ledger
    try {
      const response = await fetch('/api/audit-logs/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserUid,
          action: 'BREAK_GLASS_ACTIVATED',
          details: `EMERGENCY BREAK-GLASS PRIVILEGE GRANTED. Reason: "${breakGlassReason}". Time-limited scope: 180 seconds.`,
          ip: '105.4.22.110',
          severity: 'Critical'
        })
      });

      if (response.ok) {
        setBreakGlassActive(true);
        setBreakGlassTimeLeft(180); // 3 minutes
        setBreakGlassAuditedRecords(prev => [
          {
            timestamp: new Date().toLocaleString(),
            admin: currentUserUid,
            reason: breakGlassReason,
            timeDuration: '3 minutes',
            status: 'Active'
          },
          ...prev
        ]);
        setBreakGlassModalOpen(false);
        // Load logs
        loadAuditLogs();
      }
    } catch (err) {
      setBreakGlassError('Failed to communicate with authorization server.');
    } finally {
      setBreakGlassLoading(false);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (breakGlassActive && breakGlassTimeLeft > 0) {
      timer = setInterval(() => {
        setBreakGlassTimeLeft(prev => {
          if (prev <= 1) {
            setBreakGlassActive(false);
            // Log automatic revocation
            fetch('/api/audit-logs/log', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: currentUserUid,
                action: 'BREAK_GLASS_REVOKED',
                details: 'Emergency break-glass access session expired and was automatically revoked.',
                ip: '105.4.22.110',
                severity: 'Info'
              })
            }).then(() => loadAuditLogs());
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [breakGlassActive, breakGlassTimeLeft]);

  // Auditor tools
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [auditFilterSeverity, setAuditFilterSeverity] = useState<string>('All');
  const [generatingEvidence, setGeneratingEvidence] = useState(false);
  const [evidenceMessage, setEvidenceMessage] = useState<string | null>(null);

  // Load audit logs from server
  const loadAuditLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await fetch('/api/audit-logs');
      const data = await res.json();
      if (res.ok) {
        setLogs(data.logs || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSyncTime(new Date().toLocaleTimeString());
    }, 1200);
  };

  // Province Registration submission handler
  const handleRegisterProvince = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProvCode.trim() || !newProvName.trim()) {
      setProvMessage('Please enter both code and official name.');
      return;
    }
    const codeUpper = newProvCode.toUpperCase().trim();
    if (provinces.some(p => p.code === codeUpper)) {
      setProvMessage(`Province with code ${codeUpper} already registered.`);
      return;
    }

    const newProv = {
      code: codeUpper,
      name: newProvName.trim(),
      regNumber: `DBE-PROV-0${provinces.length + 1}`,
      schoolsCount: 0,
      status: 'Active'
    };

    setProvinces(prev => [...prev, newProv]);
    setProvMessage(`Successfully registered ${newProvName.trim()} with DBE database.`);
    setNewProvCode('');
    setNewProvName('');

    // Audit log
    await fetch('/api/audit-logs/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserUid,
        action: 'PROVINCE_REGISTERED',
        details: `Registered new province: ${newProv.name} (${newProv.code})`,
        ip: '105.4.22.110',
        severity: 'Info'
      })
    });
    loadAuditLogs();
  };

  // EMIS Validation rule adder
  const handleAddValidationRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleField.trim() || !newRuleName.trim() || !newRuleDesc.trim()) {
      return;
    }

    const newRule: ValidationRule = {
      id: `vr_${Date.now()}`,
      field: newRuleField.trim(),
      ruleName: newRuleName.toUpperCase().trim().replace(/\s+/g, '_'),
      severity: newRuleSeverity,
      status: 'Active',
      description: newRuleDesc.trim()
    };

    setValidationRules(prev => [...prev, newRule]);
    setNewRuleField('');
    setNewRuleName('');
    setNewRuleDesc('');

    // Audit log
    await fetch('/api/audit-logs/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserUid,
        action: 'EMIS_RULE_CREATED',
        details: `Configured new national validation rule: ${newRule.ruleName} on field ${newRule.field}`,
        ip: '105.4.22.110',
        severity: 'Info'
      })
    });
    loadAuditLogs();
  };

  // EMIS Query Case creation
  const handleAddEmisCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;

    const newCase = {
      id: `case_${Date.now().toString().slice(-2)}`,
      title: newCaseTitle.trim(),
      assignee: 'Unassigned (DBE Queue)',
      status: 'Open',
      priority: newCasePriority,
      source: 'Manual Case'
    };

    setEmisCases(prev => [newCase, ...prev]);
    setNewCaseTitle('');

    // Audit log
    await fetch('/api/audit-logs/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserUid,
        action: 'EMIS_CASE_CREATED',
        details: `Created data quality query case: "${newCase.title}" with priority ${newCase.priority}`,
        ip: '105.4.22.110',
        severity: 'Info'
      })
    });
    loadAuditLogs();
  };

  // Curriculum Taxonomy topic publisher
  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    const newTax = {
      id: `tax_${Date.now()}`,
      subject: newSubject,
      grade: Number(newTopicGrade),
      topic: newTopic.trim(),
      hoursAllocated: 10,
      code: `${newSubject.substring(0,4).toUpperCase()}-${newTopicGrade}-${Date.now().toString().slice(-2)}`
    };

    setCurriculumTaxonomy(prev => [...prev, newTax]);
    setNewTopic('');

    // Audit log
    await fetch('/api/audit-logs/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserUid,
        action: 'CURRICULUM_TAXONOMY_UPDATED',
        details: `Added new topic: ${newTax.topic} for Grade ${newTax.grade} ${newTax.subject}`,
        ip: '105.4.22.110',
        severity: 'Info'
      })
    });
    loadAuditLogs();
  };

  // Publish notice
  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeTitle.trim()) return;

    const newNotice = {
      id: `cn_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      title: newNoticeTitle.trim(),
      author: 'Mrs. Angie Tambo'
    };

    setCurriculumNotices(prev => [newNotice, ...prev]);
    setNewNoticeTitle('');

    // Audit log
    await fetch('/api/audit-logs/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserUid,
        action: 'CURRICULUM_NOTICE_PUBLISHED',
        details: `Published national curriculum directive: "${newNotice.title}"`,
        ip: '105.4.22.110',
        severity: 'Info'
      })
    });
    loadAuditLogs();
  };

  // Evidence Pack Generator for Auditor
  const handleGenerateEvidencePack = () => {
    setGeneratingEvidence(true);
    setEvidenceMessage(null);
    setTimeout(() => {
      setGeneratingEvidence(false);
      setEvidenceMessage('EVIDENCE PACK COMPILED: Encrypted SHA-256 evidence package created. DBE-AUDIT-PFMA-2026.zip. Integrity Check Passed.');
      
      fetch('/api/audit-logs/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserUid,
          action: 'AUDIT_EVIDENCE_PACK_EXPORT',
          details: 'Generated official encrypted PFMA / POPIA audit evidence pack with system verification keys.',
          ip: '105.4.22.110',
          severity: 'Critical'
        })
      }).then(() => loadAuditLogs());
    }, 1800);
  };

  // Inspect Restricted Learner Record Action (audited and restricted)
  const handleInspectRestrictedRecord = async (learnerName: string, idNum: string) => {
    if (!breakGlassActive) {
      alert(`ACCESS DENIED: Learner ${learnerName}'s raw folder and counseling notes are restricted under DBE policy and POPIA Section 23.\n\nTo access this record, you must activate the EMERGENCY "BREAK-GLASS" access procedure in the Administration panel.`);
      
      // Log unauthorized inspection attempt!
      await fetch('/api/audit-logs/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserUid,
          action: 'RESTRICTED_ACCESS_DENIED',
          details: `DENIED unauthorized inspection of protected learner records for "${learnerName}" (ID: ${idNum}) without active break-glass session.`,
          ip: '105.4.22.110',
          severity: 'Warning'
        })
      });
      loadAuditLogs();
      return;
    }

    setBreakGlassTargetRecord({
      name: learnerName,
      id: idNum,
      school: 'Phakamani Secondary School',
      district: 'Ekurhuleni South',
      grade: 'Grade 12A',
      counselingNotes: 'STUDENT RECORD: Subject exhibits severe performance anxiety during standardized mathematics trials. Guidance counsellor recommends 15 minutes of quiet decompression time before testing periods. Strictly confidential.',
      rawMarks: [
        { term: 'Term 1 Test', mark: 45, educator: 'Mrs. L. Cele', approvedBy: 'Mrs. Z. Khumalo (Principal)' },
        { term: 'Term 1 Exam', mark: 52, educator: 'Mrs. L. Cele', approvedBy: 'Mrs. Z. Khumalo (Principal)' },
        { term: 'Term 2 Test', mark: 41, educator: 'Mrs. L. Cele', approvedBy: 'Pending HOD Sign-off' },
      ]
    });

    // Log successful audited inspection!
    await fetch('/api/audit-logs/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserUid,
        action: 'RESTRICTED_RECORD_VIEWED',
        details: `Inspected protected learner record for "${learnerName}" (ID: ${idNum}) under emergency break-glass permission.`,
        ip: '105.4.22.110',
        severity: 'Critical'
      })
    });
    loadAuditLogs();
  };


  // ----------------------------------------------------
  // DATA REPRESENTATION FOR DASHBOARD VISUALIZATIONS
  // ----------------------------------------------------
  // Subject performance data
  const subjectPerformanceData = [
    { subject: 'Mathematics', GP: 74, WC: 76, KZN: 68, EC: 61, LP: 59, FS: 78 },
    { subject: 'Physical Science', GP: 71, WC: 73, KZN: 65, EC: 58, LP: 56, FS: 75 },
    { subject: 'Life Sciences', GP: 82, WC: 84, KZN: 76, EC: 70, LP: 69, FS: 83 },
    { subject: 'English FAL', GP: 85, WC: 88, KZN: 79, EC: 74, LP: 72, FS: 86 },
    { subject: 'Accounting', GP: 68, WC: 70, KZN: 62, EC: 55, LP: 52, FS: 71 },
  ];

  // System telemetry charts
  const telemetryData = [
    { name: '10:00', CPU: 24, Memory: 62, ResponseTime: 85, SynclinkLoad: 12 },
    { name: '11:00', CPU: 38, Memory: 65, ResponseTime: 92, SynclinkLoad: 18 },
    { name: '12:00', CPU: 42, Memory: 66, ResponseTime: 105, SynclinkLoad: 25 },
    { name: '13:00', CPU: 58, Memory: 71, ResponseTime: 142, SynclinkLoad: 41 },
    { name: '14:00', CPU: 31, Memory: 68, ResponseTime: 96, SynclinkLoad: 20 },
    { name: '15:00', CPU: 28, Memory: 67, ResponseTime: 89, SynclinkLoad: 15 },
  ];

  const enrollmentTrend = [
    { year: '2022', Learners: 11.9, Educators: 410 },
    { year: '2023', Learners: 12.1, Educators: 415 },
    { year: '2024', Learners: 12.3, Educators: 420 },
    { year: '2025', Learners: 12.4, Educators: 425 },
  ];

  const passRatePie = [
    { name: 'Bachelor Pass', value: 38.2, color: '#4CAF50' },
    { name: 'Diploma Pass', value: 32.5, color: '#2196F3' },
    { name: 'Higher Cert Pass', value: 12.2, color: '#FF9800' },
    { name: 'NSC Fail / Pending', value: 17.1, color: '#F44336' },
  ];

  return (
    <div className="space-y-6">
      
      {/* ----------------------------------------------------
          PORTALS SWITCHER RAIL (FOR TESTING/EVALUATION)
          ---------------------------------------------------- */}
      <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-xs font-bold text-[#706C6C] uppercase tracking-wider">PREVIEW NATIONAL CONTEXT</span>
          </div>
          <h1 className="text-sm font-extrabold text-white">EMIS+ National Department of Basic Education Portals</h1>
        </div>
        
        {/* Five pills */}
        <div className="flex flex-wrap gap-2">
          {([
            'National System Administrator',
            'National EMIS Official',
            'National Curriculum Official',
            'National Auditor',
            'National Read-Only Executive'
          ] as GranularRole[]).map((role) => {
            const isActive = activeGranularRole === role;
            return (
              <button
                key={role}
                id={`btn-nav-role-${role.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => onSwitchGranularRole(role)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border ${
                  isActive 
                    ? 'bg-red-600 border-transparent text-white shadow-lg shadow-red-950/40' 
                    : 'bg-[#201E1E] border-[#2A2727] text-[#AAA6A6] hover:text-white hover:bg-[#2A2727]'
                }`}
              >
                {role.replace('National ', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* ----------------------------------------------------
          EMERGENCY SYSTEM BROADCASTS & BREAK-GLASS HEADING
          ---------------------------------------------------- */}
      {breakGlassActive && (
        <div className="p-4 bg-red-950/40 border border-red-500/30 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-red-500" />
            <div>
              <p className="text-xs font-black text-red-500 tracking-wider uppercase">EMERGENCY SYSTEM-WIDE BREAK-GLASS SESSION ACTIVE</p>
              <p className="text-xs text-white">Authorized to audit raw scripts, counselling logs, and restricted learner data.</p>
              <p className="text-[10px] text-red-300 font-mono mt-0.5">Session Reason: "{breakGlassReason}"</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-red-900/60 border border-red-500/30 px-3 py-1.5 rounded-xl font-mono text-sm text-white font-extrabold">
            <Clock className="h-4 w-4" />
            <span>{Math.floor(breakGlassTimeLeft / 60)}:{(breakGlassTimeLeft % 60).toString().padStart(2, '0')}</span>
          </div>
        </div>
      )}


      {/* ===================================================================
          A. NATIONAL SYSTEM ADMINISTRATOR PORTAL
          =================================================================== */}
      {activeGranularRole === 'National System Administrator' && (
        <div className="space-y-6">
          
          {/* Section Heading & Profile Attributes */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 h-24 w-24 bg-red-600/5 blur-2xl rounded-full"></div>
            
            <div className="md:col-span-1 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-red-600/10 border border-red-500/20 flex items-center justify-center text-red-500">
                <Shield className="h-8 w-8" />
              </div>
              <div>
                <span className="text-[10px] bg-red-600/20 text-red-400 font-bold px-2 py-0.5 rounded-full border border-red-500/10">NATIONAL CORE ROOT</span>
                <h2 className="text-lg font-black text-white mt-1">National System Administrator</h2>
                <p className="text-xs text-[#AAA6A6] mt-0.5">Privileged Administration Suite</p>
              </div>
            </div>

            {/* Profile Fields Column */}
            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Official Designation</p>
                <p className="font-bold text-white">Chief Security Architect</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Directorate</p>
                <p className="font-bold text-white">Information Systems & IAM</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Employee Number</p>
                <p className="font-bold text-white font-mono">DBE-SYS-001</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">National Office</p>
                <p className="font-bold text-white">Pretoria DBE HQ</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Administrative Scope</p>
                <p className="font-bold text-white">All 9 Provinces (Full Core)</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">MFA Status</p>
                <p className="font-bold text-emerald-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Secure Enrolled
                </p>
              </div>
            </div>
          </div>

          {/* TELEMETRY & SYSTEM HEALTH METRICS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <div className="flex items-center justify-between text-xs text-[#AAA6A6]">
                <span className="font-semibold uppercase tracking-wider">DB Core Cluster Health</span>
                <Server className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-white mt-2">99.98%</p>
              <p className="text-[10px] text-emerald-400 font-mono mt-1">● Cluster online (4 nodes)</p>
            </div>
            
            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <div className="flex items-center justify-between text-xs text-[#AAA6A6]">
                <span className="font-semibold uppercase tracking-wider">Active Registrations</span>
                <Users className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-white mt-2">24,782</p>
              <p className="text-[10px] text-[#AAA6A6] mt-1">Total schools connected</p>
            </div>

            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <div className="flex items-center justify-between text-xs text-[#AAA6A6]">
                <span className="font-semibold uppercase tracking-wider">Sync Integrity</span>
                <Database className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-white mt-2">99.8%</p>
              <p className="text-[10px] text-amber-500 font-mono mt-1">▲ 412 sync queue backlogs</p>
            </div>

            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <div className="flex items-center justify-between text-xs text-[#AAA6A6]">
                <span className="font-semibold uppercase tracking-wider">MFA Adoption Rate</span>
                <Lock className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-white mt-2">94.3%</p>
              <p className="text-[10px] text-emerald-400 mt-1">Target 95% nearly reached</p>
            </div>
          </div>

          {/* TELEMETRY AREA CHART */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">National DBE Portal - Real-Time Server Telemetry</h3>
              <button 
                onClick={handleManualSync}
                className="flex items-center gap-1 px-3 py-1 bg-[#201E1E] border border-[#2A2727] text-[11px] font-bold text-white rounded-lg hover:bg-[#2A2727]"
              >
                <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} /> Refresh Telemetry
              </button>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={telemetryData}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E92B2A" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#E92B2A" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorMemory" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2196F3" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2196F3" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                  <XAxis dataKey="name" stroke="#AAA6A6" fontSize={10} />
                  <YAxis stroke="#AAA6A6" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                  <Area type="monotone" dataKey="CPU" stroke="#E92B2A" fillOpacity={1} fill="url(#colorCpu)" name="CPU Load %" />
                  <Area type="monotone" dataKey="Memory" stroke="#2196F3" fillOpacity={1} fill="url(#colorMemory)" name="RAM Load %" />
                  <Area type="monotone" dataKey="ResponseTime" stroke="#4CAF50" fillOpacity={0} name="Response Time (ms)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* PRIVILEGED CONTROL FORMS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* National Province Registration & Features */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-6">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-white tracking-wider uppercase">DBE Provincial Node Registry</h3>
                <p className="text-xs text-[#AAA6A6]">Authorize and register official provincial education councils.</p>
              </div>

              <form onSubmit={handleRegisterProvince} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input 
                  type="text" 
                  placeholder="Code (e.g. MP, NW)"
                  value={newProvCode}
                  onChange={e => setNewProvCode(e.target.value)}
                  maxLength={2}
                  className="px-3 py-2 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white placeholder-[#706C6C] uppercase focus:outline-none focus:border-red-500"
                />
                <input 
                  type="text" 
                  placeholder="Official Province Name"
                  value={newProvName}
                  onChange={e => setNewProvName(e.target.value)}
                  className="px-3 py-2 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-red-500"
                />
                <button 
                  type="submit"
                  className="px-3 py-2 bg-red-600 hover:bg-red-700 text-xs font-bold text-white rounded-xl flex items-center justify-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Register Node
                </button>
              </form>
              {provMessage && <p className="text-xs text-amber-500 font-semibold">{provMessage}</p>}

              <div className="space-y-2 max-h-48 overflow-y-auto">
                <p className="text-[11px] font-black text-[#706C6C] uppercase tracking-wider">Currently Registered Provincial Nodes</p>
                {provinces.map((p, i) => (
                  <div key={i} className="flex justify-between items-center p-2.5 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-neutral-800 text-white rounded font-mono font-black">{p.code}</span>
                      <span className="font-bold text-white">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-[#AAA6A6]">
                      <span>{p.schoolsCount} Schools</span>
                      <span className="text-emerald-400 font-bold font-mono">● {p.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* BREAK-GLASS CONTROL PANEL */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <ShieldAlert className="h-24 w-24 text-red-500" />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-black text-white tracking-wider uppercase text-red-500">Break-Glass Protocol Administration</h3>
                <p className="text-xs text-[#AAA6A6]">
                  A mandatory, controlled protocol granting short-term emergency privileges to inspect sensitive/restricted student records.
                </p>
              </div>

              {!breakGlassActive ? (
                <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl space-y-4">
                  <p className="text-xs text-red-400 font-bold flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4" /> System Administrator Status: Emergency Locked
                  </p>
                  <p className="text-[11px] text-[#AAA6A6]">
                    Raw learner counselling folders, secure exam answer scripts, and psychological profiles are locked. Accessing them requires completing the audit trigger.
                  </p>
                  <button
                    onClick={() => {
                      setBreakGlassPIN('');
                      setBreakGlassReason('');
                      setBreakGlassError(null);
                      setBreakGlassModalOpen(true);
                    }}
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-xs font-extrabold text-white rounded-xl uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <Lock className="h-4 w-4" /> Trigger Emergency Access
                  </button>
                </div>
              ) : (
                <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl space-y-4">
                  <p className="text-xs text-emerald-400 font-bold flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" /> System Administrator Status: Break-Glass Active
                  </p>
                  <p className="text-[11px] text-[#AAA6A6]">
                    You hold emergency bypass keys for student records. All inspect activities are recorded directly in the Auditor Security Ledger.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setBreakGlassActive(false);
                        fetch('/api/audit-logs/log', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            userId: currentUserUid,
                            action: 'BREAK_GLASS_REVOKED',
                            details: 'Emergency break-glass access terminated voluntarily by system administrator.',
                            ip: '105.4.22.110',
                            severity: 'Info'
                          })
                        }).then(() => loadAuditLogs());
                      }}
                      className="w-full py-2 bg-[#201E1E] border border-red-500/30 text-xs font-bold text-red-500 rounded-xl"
                    >
                      Lock Privileges Immediately
                    </button>
                  </div>
                </div>
              )}

              {/* History list */}
              <div className="space-y-2">
                <p className="text-[11px] font-black text-[#706C6C] uppercase tracking-wider">Break-Glass Audit Logs</p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {breakGlassAuditedRecords.map((r, i) => (
                    <div key={i} className="p-2 bg-[#201E1E] border border-[#2A2727] rounded-xl text-[11px] space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white font-mono">{r.timestamp}</span>
                        <span className={`px-1.5 py-0.5 rounded font-black text-[9px] uppercase ${
                          r.status === 'Active' ? 'bg-red-600 text-white' : 'bg-neutral-800 text-[#AAA6A6]'
                        }`}>{r.status}</span>
                      </div>
                      <p className="text-white italic">Reason: "{r.reason}"</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* National configuration settings */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-6">
            <h3 className="text-sm font-black text-white tracking-wider uppercase">Spongein EMIS+ National Core Configurations</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                <p className="text-xs font-bold text-white">Academic Calendar Year</p>
                <select 
                  value={systemConfig.academicYear} 
                  onChange={e => setSystemConfig(prev => ({...prev, academicYear: e.target.value}))}
                  className="w-full px-2 py-1.5 bg-[#151414] border border-[#2A2727] text-xs text-white rounded focus:outline-none"
                >
                  <option value="2026">2026 Academic Year</option>
                  <option value="2027">2027 Academic Year</option>
                </select>
              </div>

              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                <p className="text-xs font-bold text-white">Global MFA Mandate</p>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setSystemConfig(prev => ({...prev, mfaEnrolledGlobal: !prev.mfaEnrolledGlobal}))}
                    className="p-1 focus:outline-none text-red-500 hover:opacity-80"
                  >
                    {systemConfig.mfaEnrolledGlobal ? <ToggleRight className="h-8 w-8 text-red-500" /> : <ToggleLeft className="h-8 w-8 text-[#706C6C]" />}
                  </button>
                  <span className="text-[11px] text-[#AAA6A6]">{systemConfig.mfaEnrolledGlobal ? 'Enforced for all staff' : 'Optional'}</span>
                </div>
              </div>

              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                <p className="text-xs font-bold text-white">Audit Retention Policy</p>
                <select 
                  value={systemConfig.dataRetentionYears} 
                  onChange={e => setSystemConfig(prev => ({...prev, dataRetentionYears: Number(e.target.value)}))}
                  className="w-full px-2 py-1.5 bg-[#151414] border border-[#2A2727] text-xs text-white rounded focus:outline-none"
                >
                  <option value="5">5 Years (Min PFMA)</option>
                  <option value="10">10 Years (Default DBE)</option>
                  <option value="15">15 Years (Extended)</option>
                </select>
              </div>

              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                <p className="text-xs font-bold text-white">System Notices</p>
                <input 
                  type="text" 
                  value={systemConfig.emergencyNotice}
                  onChange={e => setSystemConfig(prev => ({...prev, emergencyNotice: e.target.value}))}
                  className="w-full px-2 py-1.5 bg-[#151414] border border-[#2A2727] text-xs text-white rounded focus:outline-none focus:border-red-500"
                />
              </div>
            </div>
          </div>

        </div>
      )}


      {/* ===================================================================
          B. NATIONAL EMIS OFFICIAL PORTAL
          ================================================================== */}
      {activeGranularRole === 'National EMIS Official' && (
        <div className="space-y-6">
          
          {/* Header & Profiles */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 h-24 w-24 bg-red-600/5 blur-2xl rounded-full"></div>
            
            <div className="md:col-span-1 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                <Database className="h-8 w-8" />
              </div>
              <div>
                <span className="text-[10px] bg-indigo-600/20 text-indigo-400 font-bold px-2 py-0.5 rounded-full border border-indigo-500/10">EMIS DIVISION</span>
                <h2 className="text-lg font-black text-white mt-1">National EMIS Official</h2>
                <p className="text-xs text-[#AAA6A6] mt-0.5">Education Management Information Systems Portal</p>
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Official Designation</p>
                <p className="font-bold text-white">National LURITS Data Custodian</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Department</p>
                <p className="font-bold text-white">DBE Data Architecture & Stats</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Active Protocols</p>
                <p className="font-bold text-white font-mono">Spongein-LURITS Direct-Link</p>
              </div>
            </div>
          </div>

          {/* KEY PERFORMANCE INDICATORS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">National Record Completeness</span>
              <p className="text-3xl font-extrabold text-white mt-2">97.6%</p>
              <div className="w-full bg-neutral-800 h-2 rounded-full mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-full" style={{ width: '97.6%' }}></div>
              </div>
              <p className="text-[10px] text-emerald-400 mt-1 font-semibold">✔ Exceeds DBE 95% target baseline</p>
            </div>

            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">Duplicate Records Triggered</span>
              <p className="text-3xl font-extrabold text-[#E92B2A] mt-2">82</p>
              <p className="text-[10px] text-[#AAA6A6] mt-2">Inter-provincial dual-enrollment warnings</p>
            </div>

            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">National Data Extraction (POPIA)</span>
              <p className="text-3xl font-extrabold text-white mt-2">Approved</p>
              <p className="text-[10px] text-[#AAA6A6] mt-2">Secure aggregate files generated</p>
            </div>
          </div>

          {/* SUBMISSION STATUS BY PROVINCE */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Provincial submissions table */}
            <div className="lg:col-span-2 p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">Provincial EMIS Submission Tracker (Term 2)</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#2A2727] text-[#706C6C]">
                      <th className="py-2.5 font-bold uppercase">Province</th>
                      <th className="py-2.5 font-bold uppercase">LURITS Records</th>
                      <th className="py-2.5 font-bold uppercase">Quality Score</th>
                      <th className="py-2.5 font-bold uppercase">Submission Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((sub, i) => (
                      <tr key={i} className="border-b border-[#2A2727]/40 hover:bg-[#201E1E]/50 transition-colors">
                        <td className="py-3 font-bold text-white">{sub.name} ({sub.code})</td>
                        <td className="py-3 font-mono text-white">{sub.recordCount.toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`font-mono font-bold ${sub.qualityScore >= 95 ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {sub.qualityScore}%
                          </span>
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            sub.status === 'Complete' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' :
                            sub.status === 'Pending' ? 'bg-amber-950 text-amber-400 border border-amber-500/20' :
                            'bg-red-950 text-red-400 border border-red-500/20'
                          }`}>
                            {sub.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Validation rules config */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">National Validation Rules</h3>
              <p className="text-xs text-[#AAA6A6]">Ensure incoming school telemetry satisfies validation schemas.</p>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {validationRules.map((rule, idx) => (
                  <div key={idx} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-white">{rule.ruleName}</span>
                      <span className={`px-1 rounded text-[9px] font-black uppercase ${
                        rule.severity === 'Critical' ? 'bg-red-950 text-red-400' :
                        rule.severity === 'Warning' ? 'bg-amber-950 text-amber-400' :
                        'bg-blue-950 text-blue-400'
                      }`}>{rule.severity}</span>
                    </div>
                    <p className="text-[10px] text-[#AAA6A6]">{rule.description}</p>
                    <div className="flex justify-between items-center text-[9px] pt-1 text-[#706C6C]">
                      <span>Field: <span className="text-white font-semibold">{rule.field}</span></span>
                      <span className={rule.status === 'Active' ? 'text-emerald-500' : 'text-neutral-500'}>● {rule.status}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add validation form */}
              <form onSubmit={handleAddValidationRule} className="space-y-2 pt-2 border-t border-[#2A2727]">
                <p className="text-[11px] font-extrabold text-[#706C6C] uppercase">Add Validation Rule Schema</p>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text" 
                    placeholder="Field Name" 
                    value={newRuleField}
                    onChange={e => setNewRuleField(e.target.value)}
                    className="px-2 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded text-xs text-white focus:outline-none"
                  />
                  <input 
                    type="text" 
                    placeholder="Rule Code" 
                    value={newRuleName}
                    onChange={e => setNewRuleName(e.target.value)}
                    className="px-2 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded text-xs text-white focus:outline-none"
                  />
                </div>
                <textarea 
                  placeholder="Detailed rule validation criteria..."
                  value={newRuleDesc}
                  onChange={e => setNewRuleDesc(e.target.value)}
                  className="w-full px-2 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded text-xs text-white focus:outline-none h-12"
                />
                <div className="flex justify-between items-center">
                  <select 
                    value={newRuleSeverity} 
                    onChange={e => setNewRuleSeverity(e.target.value as any)}
                    className="bg-[#201E1E] border border-[#2A2727] text-xs text-white rounded p-1"
                  >
                    <option value="Critical">Critical</option>
                    <option value="Warning">Warning</option>
                    <option value="Info">Info</option>
                  </select>
                  <button 
                    type="submit"
                    className="px-3 py-1 bg-[#E92B2A] hover:bg-red-700 text-xs font-bold text-white rounded"
                  >
                    Publish Rule
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* QUERY CASE MANAGEMENT & DATA DICTIONARY */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Query Case list */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">EMIS Inter-Provincial Queries & Anomalies</h3>
              <p className="text-xs text-[#AAA6A6]">Establish operational queries to investigate data outliers and dual-enrollments.</p>

              <form onSubmit={handleAddEmisCase} className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="New Case: e.g. Anomaly in Free State quintile allocations"
                  value={newCaseTitle}
                  onChange={e => setNewCaseTitle(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button 
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white rounded-lg"
                >
                  Create Case
                </button>
              </form>

              <div className="space-y-2">
                {emisCases.map((c, i) => (
                  <div key={i} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl flex justify-between items-start text-xs">
                    <div className="space-y-1">
                      <p className="font-extrabold text-white">{c.title}</p>
                      <div className="flex gap-2 text-[10px] text-[#AAA6A6]">
                        <span>Assignee: <span className="text-white font-semibold">{c.assignee}</span></span>
                        <span>•</span>
                        <span>Source: {c.source}</span>
                      </div>
                    </div>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                      c.priority === 'Critical' ? 'bg-red-950 text-red-400' :
                      c.priority === 'High' ? 'bg-amber-950 text-amber-400' :
                      'bg-neutral-800 text-white'
                    }`}>{c.priority} Priority</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Protected Learner Record Access Restriction Warning */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4 relative overflow-hidden">
              <div className="absolute right-0 top-0 p-4 opacity-5 text-indigo-500">
                <ShieldAlert className="h-24 w-24" />
              </div>
              <h3 className="text-sm font-black text-white tracking-wider uppercase text-indigo-400">Restricted Individual Record Access</h3>
              <p className="text-xs text-[#AAA6A6]">
                National EMIS officials are forbidden from inspecting un-anonymized learner records and personal counselling notes without explicit break-glass authorization.
              </p>

              <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-2xl space-y-3">
                <p className="text-xs font-black text-white">Demonstrate Restricted Access Audit Trail:</p>
                <div className="flex items-center justify-between p-2.5 bg-[#201E1E] rounded-xl text-xs border border-[#2A2727]">
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">Sipho Dlamini</p>
                    <p className="text-[10px] text-[#706C6C] font-mono">ID: 0812045091083</p>
                  </div>
                  <button
                    onClick={() => handleInspectRestrictedRecord('Sipho Dlamini', '0812045091083')}
                    className="px-3 py-1 bg-neutral-900 hover:bg-[#201E1E] text-[11px] font-extrabold text-white rounded border border-[#2A2727]"
                  >
                    View Folder (Audited)
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-[#201E1E] rounded-xl text-xs border border-[#2A2727]">
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">Thandeka Cele</p>
                    <p className="text-[10px] text-[#706C6C] font-mono">ID: 0905140920188</p>
                  </div>
                  <button
                    onClick={() => handleInspectRestrictedRecord('Thandeka Cele', '0905140920188')}
                    className="px-3 py-1 bg-neutral-900 hover:bg-[#201E1E] text-[11px] font-extrabold text-white rounded border border-[#2A2727]"
                  >
                    View Folder (Audited)
                  </button>
                </div>
              </div>

              {breakGlassTargetRecord && (
                <div className="p-4 bg-[#201E1E] border border-red-500/20 rounded-2xl space-y-2 text-xs">
                  <p className="font-bold text-red-500">Emergency Access Active: {breakGlassTargetRecord.name}</p>
                  <p className="text-white font-mono text-[11px]">National Security Clearance Active</p>
                  <p className="text-white italic">{breakGlassTargetRecord.counselingNotes}</p>
                  <div className="pt-2">
                    <p className="font-semibold text-white">Raw Term Grades:</p>
                    <div className="space-y-1 mt-1 font-mono text-[10px]">
                      {breakGlassTargetRecord.rawMarks.map((m: any, idx: number) => (
                        <div key={idx} className="flex justify-between p-1 bg-[#151414] rounded">
                          <span>{m.term}: <span className="text-emerald-400 font-bold">{m.mark}%</span></span>
                          <span className="text-[#AAA6A6]">{m.educator}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}


      {/* ===================================================================
          C. NATIONAL CURRICULUM OFFICIAL PORTAL
          ================================================================== */}
      {activeGranularRole === 'National Curriculum Official' && (
        <div className="space-y-6">
          
          {/* Header */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 h-24 w-24 bg-red-600/5 blur-2xl rounded-full"></div>
            
            <div className="md:col-span-1 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-amber-600/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                <BookOpen className="h-8 w-8" />
              </div>
              <div>
                <span className="text-[10px] bg-amber-600/20 text-amber-400 font-bold px-2 py-0.5 rounded-full border border-amber-500/10">CURRICULUM ARCHITECTURE</span>
                <h2 className="text-lg font-black text-white mt-1">National Curriculum Official</h2>
                <p className="text-xs text-[#AAA6A6] mt-0.5">CAPS Curriculum Standards & Assessment Portal</p>
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Official Designation</p>
                <p className="font-bold text-white">CAPS Taxonomy Coordinator</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Directorate</p>
                <p className="font-bold text-white">National CAPS Standards & Policy</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Mark Modifying Access</p>
                <p className="font-bold text-red-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> Read-Only (Forbidden to alter marks)
                </p>
              </div>
            </div>
          </div>

          {/* CURRICULUM INSIGHTS & STATS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">Curriculum Coverage Target</span>
              <p className="text-3xl font-extrabold text-white mt-2">88.4%</p>
              <div className="w-full bg-neutral-800 h-2 rounded-full mt-2 overflow-hidden">
                <div className="bg-amber-500 h-full" style={{ width: '88.4%' }}></div>
              </div>
              <p className="text-[10px] text-[#AAA6A6] mt-1">Term 2 national expectation was 85%</p>
            </div>

            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">National Assessment Participation</span>
              <p className="text-3xl font-extrabold text-white mt-2">99.1%</p>
              <p className="text-[10px] text-emerald-400 mt-2 font-semibold">✔ Grade 12 trial registration finalized</p>
            </div>

            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">AI Marking Approved Subjects</span>
              <p className="text-3xl font-extrabold text-white mt-2">4 Subjects</p>
              <p className="text-[10px] text-emerald-400 mt-2 font-semibold">✔ Mathematics, Physical Science approved</p>
            </div>
          </div>

          {/* CAPS BAR CHART */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
            <h3 className="text-sm font-black text-white tracking-wider uppercase">Provincial Subject Performance Evaluation (CAPS Avg %)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                  <XAxis dataKey="subject" stroke="#AAA6A6" fontSize={10} />
                  <YAxis stroke="#AAA6A6" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                  <Bar dataKey="GP" fill="#E92B2A" name="Gauteng (GP)" />
                  <Bar dataKey="WC" fill="#2196F3" name="Western Cape (WC)" />
                  <Bar dataKey="FS" fill="#4CAF50" name="Free State (FS)" />
                  <Bar dataKey="KZN" fill="#FF9800" name="KwaZulu-Natal (KZN)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* CURRICULUM TAXONOMY EDITOR & NATIONAL DIRECTIVES */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Taxonomy */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">CAPS Curriculum Taxonomy Configurations</h3>
              
              <form onSubmit={handleAddTopic} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input 
                  type="text" 
                  placeholder="Topic Topic" 
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  className="px-2 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded text-xs text-white focus:outline-none col-span-2"
                />
                <select 
                  value={newSubject} 
                  onChange={e => setNewSubject(e.target.value)}
                  className="bg-[#201E1E] border border-[#2A2727] text-xs text-white rounded p-1"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="Life Sciences">Life Sciences</option>
                </select>
                <button 
                  type="submit"
                  className="px-3 py-1.5 bg-[#E92B2A] hover:bg-red-700 text-xs font-bold text-white rounded"
                >
                  Publish Topic
                </button>
              </form>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {curriculumTaxonomy.map((item, idx) => (
                  <div key={idx} className="p-2.5 bg-[#201E1E] border border-[#2A2727] rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-white">{item.topic}</p>
                      <p className="text-[10px] text-[#AAA6A6]">{item.subject} • Grade {item.grade}</p>
                    </div>
                    <span className="font-mono text-[10px] bg-neutral-900 border border-[#2A2727] text-amber-500 font-bold px-2 py-0.5 rounded">
                      {item.hoursAllocated} hrs • {item.code}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Curriculum Notices */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">National Curriculum Directives & Notices</h3>
              <p className="text-xs text-[#AAA6A6]">Publish binding curriculum adjustment bulletins directly to school work portals.</p>

              <form onSubmit={handlePublishNotice} className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="E.g. Grade 12 Trigonometry Term 2 Focus Adjustment Notice" 
                  value={newNoticeTitle}
                  onChange={e => setNewNoticeTitle(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded-lg text-xs text-white focus:outline-none"
                />
                <button 
                  type="submit"
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-xs font-bold text-white rounded-lg"
                >
                  Publish Notice
                </button>
              </form>

              <div className="space-y-2">
                {curriculumNotices.map((n, idx) => (
                  <div key={idx} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs space-y-1">
                    <div className="flex justify-between text-[10px] text-[#AAA6A6]">
                      <span className="font-mono">{n.date}</span>
                      <span>Author: {n.author}</span>
                    </div>
                    <p className="font-bold text-white">{n.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}


      {/* ===================================================================
          D. NATIONAL AUDITOR PORTAL
          ================================================================== */}
      {activeGranularRole === 'National Auditor' && (
        <div className="space-y-6">
          
          {/* Header */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 h-24 w-24 bg-red-600/5 blur-2xl rounded-full"></div>
            
            <div className="md:col-span-1 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-teal-600/10 border border-teal-500/20 flex items-center justify-center text-teal-500">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <div>
                <span className="text-[10px] bg-teal-600/20 text-teal-400 font-bold px-2 py-0.5 rounded-full border border-teal-500/10">SECURITY AUDIT & POLICIES</span>
                <h2 className="text-lg font-black text-white mt-1">National Auditor</h2>
                <p className="text-xs text-[#AAA6A6] mt-0.5">DBE Systems Integrity & Access Log Portal</p>
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Official Designation</p>
                <p className="font-bold text-white">Chief Systems Integrity Auditor</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Authority</p>
                <p className="font-bold text-white">PFMA National Audit Act Section 4</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Restricted Operational Powers</p>
                <p className="font-bold text-red-500">Read-Only Logs (No Record Modifying)</p>
              </div>
            </div>
          </div>

          {/* SECURITY KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">High-Risk Audited Events</span>
              <p className="text-3xl font-extrabold text-amber-500 mt-2">14</p>
              <p className="text-[10px] text-[#AAA6A6] mt-2">Subject to PFMA validation checks</p>
            </div>

            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">Emergency Break-Glass Activations</span>
              <p className="text-3xl font-extrabold text-red-500 mt-2">2 Active/Recent</p>
              <p className="text-[10px] text-[#AAA6A6] mt-2">Both sessions fully logged and validated</p>
            </div>

            <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl">
              <span className="text-xs text-[#AAA6A6] uppercase tracking-wider font-semibold">Failed Credentials Attempts</span>
              <p className="text-3xl font-extrabold text-[#E92B2A] mt-2">3</p>
              <p className="text-[10px] text-red-400 mt-2 font-mono">⚠️ Blocked automatic IP locks triggered</p>
            </div>
          </div>

          {/* AUDIT SECURITY LOGS STREAM & SEARCH */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-white tracking-wider uppercase">Spongein Security Audit Log Ledger</h3>
                <p className="text-xs text-[#AAA6A6]">Real-time immutable audit trail generated by server endpoints.</p>
              </div>
              
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Filter logs..."
                  value={auditSearchQuery}
                  onChange={e => setAuditSearchQuery(e.target.value)}
                  className="px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] rounded-lg text-xs text-white placeholder-[#706C6C] focus:outline-none"
                />
                <select 
                  value={auditFilterSeverity}
                  onChange={e => setAuditFilterSeverity(e.target.value)}
                  className="bg-[#201E1E] border border-[#2A2727] text-xs text-white rounded p-1.5 focus:outline-none"
                >
                  <option value="All">All Severity</option>
                  <option value="Info">Info</option>
                  <option value="Warning">Warning</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {logsLoading ? (
                <div className="p-8 text-center text-xs text-[#AAA6A6] font-mono">Loading Security Ledger from DBE Server...</div>
              ) : (
                logs
                  .filter(log => {
                    if (auditFilterSeverity !== 'All' && log.severity !== auditFilterSeverity) return false;
                    if (auditSearchQuery) {
                      const q = auditSearchQuery.toLowerCase();
                      return (
                        log.action.toLowerCase().includes(q) || 
                        log.details.toLowerCase().includes(q) ||
                        log.userId.toLowerCase().includes(q)
                      );
                    }
                    return true;
                  })
                  .map((log) => (
                    <div key={log.id} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl flex justify-between items-start text-xs font-mono">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                            log.severity === 'Critical' ? 'bg-red-950 text-red-400 border border-red-500/20' :
                            log.severity === 'Warning' ? 'bg-amber-950 text-amber-400 border border-amber-500/20' :
                            'bg-neutral-800 text-[#AAA6A6]'
                          }`}>{log.severity}</span>
                          <span className="font-extrabold text-white text-[11px]">{log.action}</span>
                          <span className="text-[#706C6C] text-[10px]">{log.timestamp}</span>
                        </div>
                        <p className="text-white text-[11px] font-sans">{log.details}</p>
                        <div className="text-[10px] text-[#706C6C]">
                          Triggered By: <span className="text-white font-semibold">{log.userId}</span> • IP Origin: {log.ip}
                        </div>
                      </div>
                      <span className="text-[10px] text-[#706C6C] font-semibold bg-neutral-900 px-1.5 py-0.5 rounded border border-[#2A2727]">
                        {log.id.substring(0, 10)}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* EVIDENCE EXPORTS & POLICY CONTROL */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* PFMA Evidence Pack Generator */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">PFMA Compliance Evidence Dispatch</h3>
              <p className="text-xs text-[#AAA6A6]">Compile and sign encrypted log bundles for National Treasury audits.</p>
              
              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-4">
                <p className="text-xs text-[#AAA6A6]">
                  The package will include: Secure User Assignments, Role Switching History, Core Mark Amendment Logs, and MFA verification logs with digital signatures.
                </p>
                <button
                  onClick={handleGenerateEvidencePack}
                  disabled={generatingEvidence}
                  className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-xs font-bold text-white rounded-xl uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <Download className={`h-4 w-4 ${generatingEvidence ? 'animate-bounce' : ''}`} />
                  {generatingEvidence ? 'Signing Audit Logs...' : 'Generate Encrypted Evidence Pack'}
                </button>
                {evidenceMessage && (
                  <p className="text-xs p-2.5 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 font-mono rounded">
                    {evidenceMessage}
                  </p>
                )}
              </div>
            </div>

            {/* Audit Isolation Rules Verification */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">National Auditor Operational Boundaries</h3>
              <div className="space-y-3 text-xs text-[#AAA6A6]">
                <p>
                  Pursuant to national EMIS tenant isolation guidelines, auditors operate under a strictly restricted read-only perimeter:
                </p>
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center gap-2 p-2.5 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    <span>Operation: Modify/Delete Audit logs is **Hard-Coded Denied**</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    <span>Operation: Alter academic marks is **Hard-Coded Denied**</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    <span>Operation: Update system/MFA configurations is **Hard-Coded Denied**</span>
                  </div>
                </div>
                <p className="text-[10px] text-[#706C6C]">Any attempts to trigger these operations bypass system controls and are recorded automatically as CRITICAL security events.</p>
              </div>
            </div>
          </div>

        </div>
      )}


      {/* ===================================================================
          E. NATIONAL READ-ONLY EXECUTIVE PORTAL
          ================================================================== */}
      {activeGranularRole === 'National Read-Only Executive' && (
        <div className="space-y-6">
          
          {/* Header */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 h-24 w-24 bg-red-600/5 blur-2xl rounded-full"></div>
            
            <div className="md:col-span-1 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-sky-600/10 border border-sky-500/20 flex items-center justify-center text-sky-500">
                <TrendingUp className="h-8 w-8" />
              </div>
              <div>
                <span className="text-[10px] bg-sky-600/20 text-sky-400 font-bold px-2 py-0.5 rounded-full border border-sky-500/10">EXECUTIVE CABINET</span>
                <h2 className="text-lg font-black text-white mt-1">National Read-Only Executive</h2>
                <p className="text-xs text-[#AAA6A6] mt-0.5">DBE Executive Briefing & Stats Portal</p>
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Official Designation</p>
                <p className="font-bold text-white">Director-General of Basic Education</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">National Office</p>
                <p className="font-bold text-white">Pretoria DBE Cabinet Chambers</p>
              </div>
              <div className="space-y-0.5 p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                <p className="text-[#706C6C] font-semibold">Privileged Modifications</p>
                <p className="font-bold text-amber-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span> Restricted Read-Only Access
                </p>
              </div>
            </div>
          </div>

          {/* STATS TILES */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-xl">
              <p className="text-xs text-[#AAA6A6]">Total Learners Enrolled</p>
              <p className="text-xl font-extrabold text-white mt-1">12.4M</p>
            </div>
            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-xl">
              <p className="text-xs text-[#AAA6A6]">National Attendance Avg</p>
              <p className="text-xl font-extrabold text-white mt-1">94.1%</p>
            </div>
            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-xl">
              <p className="text-xs text-[#AAA6A6]">Term 2 EMIS Progress</p>
              <p className="text-xl font-extrabold text-white mt-1">97.6% Completed</p>
            </div>
            <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-xl">
              <p className="text-xs text-[#AAA6A6]">National System Availability</p>
              <p className="text-xl font-extrabold text-emerald-400 mt-1">99.98% SLA</p>
            </div>
          </div>

          {/* VISUALIZATIONS FOR EXECUTIVE CABINET */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Enrollment trend */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">Learners Enrollment Trend (Millions)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={enrollmentTrend}>
                    <defs>
                      <linearGradient id="colorLearners" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2196F3" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#2196F3" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                    <XAxis dataKey="year" stroke="#AAA6A6" fontSize={10} />
                    <YAxis stroke="#AAA6A6" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                    <Area type="monotone" dataKey="Learners" stroke="#2196F3" fillOpacity={1} fill="url(#colorLearners)" name="Learners (Millions)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Matric pass rate breakdown */}
            <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
              <h3 className="text-sm font-black text-white tracking-wider uppercase">Matric Projected Quality Breakdown (%)</h3>
              <div className="h-56 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={passRatePie}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {passRatePie.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 text-xs">
                  {passRatePie.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <span className="text-[#AAA6A6]">{item.name}: <span className="text-white font-bold">{item.value}%</span></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* OFFICIAL BRIEFING PAPERS */}
          <div className="p-6 bg-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
            <h3 className="text-sm font-black text-white tracking-wider uppercase">DBE Executive Briefing Dossiers</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                <span className="text-[9px] bg-sky-950 text-sky-400 font-bold px-2 py-0.5 rounded-full">JUNE CABINET REPORT</span>
                <p className="font-bold text-white text-sm">Winter Term Assessment & Attendance Outlier Analysis</p>
                <p className="text-xs text-[#AAA6A6]">
                  A comprehensive overview highlighting Eastern Cape quintile performance adjustments and weather-related attendance dips.
                </p>
                <div className="pt-2 flex justify-between items-center text-xs">
                  <span className="text-[#706C6C] font-mono">Size: 4.2 MB • PDF</span>
                  <button className="flex items-center gap-1 text-sky-400 font-bold hover:underline">
                    <Download className="h-3.5 w-3.5" /> Download Report
                  </button>
                </div>
              </div>

              <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                <span className="text-[9px] bg-emerald-950 text-emerald-400 font-bold px-2 py-0.5 rounded-full">SLA CORE BRIEF</span>
                <p className="font-bold text-white text-sm">EMIS Interoperability & LURITS Sync Operations briefing</p>
                <p className="text-xs text-[#AAA6A6]">
                  State of systems integration with SACE and provincial cloud clusters. Validation health exceeds baseline targets.
                </p>
                <div className="pt-2 flex justify-between items-center text-xs">
                  <span className="text-[#706C6C] font-mono">Size: 1.8 MB • PDF</span>
                  <button className="flex items-center gap-1 text-sky-400 font-bold hover:underline">
                    <Download className="h-3.5 w-3.5" /> Download Report
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}


      {/* ----------------------------------------------------
          MODALS & CHALLENGES (BREAK GLASS TRIGGER)
          ---------------------------------------------------- */}
      {breakGlassModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#151414] border border-red-500/30 p-6 rounded-3xl max-w-md w-full space-y-4">
            
            <div className="flex items-center gap-2.5 text-red-500">
              <ShieldAlert className="h-6 w-6" />
              <h3 className="text-base font-black uppercase tracking-wider">Trigger Emergency Break-Glass</h3>
            </div>
            
            <p className="text-xs text-[#AAA6A6]">
              Warning: Entering the emergency bypass protocol logs your action directly to the Auditor-General ledger. Stating false reasons is a punishable offense under the PFMA.
            </p>

            <form onSubmit={handleActivateBreakGlass} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#706C6C] uppercase">Reason for Emergency Access</label>
                <textarea 
                  placeholder="Provide precise details: e.g. Investigating Grade 12 trial paper integrity breach..."
                  value={breakGlassReason}
                  onChange={e => setBreakGlassReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-red-500 h-20"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#706C6C] uppercase">Enter Administrator MFA PIN (PIN is 1234)</label>
                <input 
                  type="password" 
                  placeholder="••••"
                  value={breakGlassPIN}
                  onChange={e => setBreakGlassPIN(e.target.value)}
                  maxLength={4}
                  className="w-full px-3 py-2 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs text-white text-center font-mono placeholder-[#706C6C] focus:outline-none focus:border-red-500 tracking-widest"
                  required
                />
              </div>

              {breakGlassError && <p className="text-xs text-red-500 font-semibold">{breakGlassError}</p>}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setBreakGlassModalOpen(false)}
                  className="flex-1 py-2 bg-[#201E1E] border border-[#2A2727] text-xs font-bold text-[#AAA6A6] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={breakGlassLoading}
                  className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-xs font-bold text-white rounded-xl"
                >
                  {breakGlassLoading ? 'Verifying PIN...' : 'Authorize Bypass'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
