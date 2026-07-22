import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, Server, Activity, Users, Database, FileSpreadsheet, Sparkles, 
  BookOpen, TrendingUp, AlertTriangle, Lock, RefreshCw, Search, CheckCircle, 
  HelpCircle, FileText, Download, UserCheck, Trash2, Check, Clock, Globe, 
  Settings, MapPin, Plus, Filter, ArrowRight, ShieldAlert, Wifi, WifiOff, 
  FileCode, AlertCircle, XCircle, ArrowUpRight, HelpCircle as HelpIcon 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { GranularRole, RoleAssignment } from '../types';

interface ProvincialPortalsProps {
  activeGranularRole: GranularRole;
  currentUserUid: string;
  activeAssignment: RoleAssignment;
  onSwitchGranularRole: (role: GranularRole) => void;
}

export default function ProvincialPortals({
  activeGranularRole,
  currentUserUid,
  activeAssignment,
  onSwitchGranularRole
}: ProvincialPortalsProps) {
  const [provinceCode, setProvinceCode] = useState<string>(activeAssignment.provinceId || 'gp');
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);
  
  // Interactive forms states
  const [districtId, setDistrictId] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [targetDistrictId, setTargetDistrictId] = useState('');
  const [coApproverPin, setCoApproverPin] = useState('');
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // EMIS Correction state
  const [selectedCorrectionId, setSelectedCorrectionId] = useState<string | null>(null);
  const [correctionComment, setCorrectionComment] = useState('');

  // Security Containment state
  const [containUserId, setContainUserId] = useState('');
  const [containJustification, setContainJustification] = useState('');

  // Feature flag local limits state
  const [editingFlags, setEditingFlags] = useState<Record<string, boolean>>({});

  // Listen to offline/online events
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

  // Sync / Load Dashboard data from server
  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    setActionMessage(null);
    try {
      // Pass authentication headers for server-side verification
      const response = await fetch(`/api/provincial/dashboard?provinceCode=${provinceCode}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': activeAssignment.assignmentId
        }
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Failed to load provincial data');
      }
      setDashboardData(resData.data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred while fetching provincial data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [provinceCode, activeGranularRole, currentUserUid, activeAssignment]);

  // Support retry
  const handleRetry = () => {
    loadDashboardData();
  };

  // POST utilities
  const handlePostAction = async (endpoint: string, body: any) => {
    setActionLoading(true);
    setActionMessage(null);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': activeAssignment.assignmentId
        },
        body: JSON.stringify({
          ...body,
          provinceCode
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Request processing failed.');
      }
      setActionMessage({ text: data.message || 'Action executed successfully.', type: 'success' });
      // Reload dashboard telemetry to reflect changes immediately
      await loadDashboardData();
    } catch (err: any) {
      setActionMessage({ text: err.message, type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  // Dual-control approval
  const handleApproveRole = async (requestId: string, approve: boolean, requiresPin: boolean) => {
    if (requiresPin && !coApproverPin) {
      setActionMessage({ text: 'Dual-control verification requires a co-approver PIN to proceed.', type: 'error' });
      return;
    }
    await handlePostAction('/api/provincial/admin/approve-role', {
      requestId,
      approve,
      coApproverPin
    });
    setCoApproverPin('');
  };

  // EMIS Correction resolution
  const handleResolveCorrection = async (correctionId: string, action: 'resolve' | 'query') => {
    if (!correctionComment.trim()) {
      setActionMessage({ text: 'Workflow audit notes are required for this action.', type: 'error' });
      return;
    }
    await handlePostAction('/api/provincial/emis/record-correction', {
      correctionId,
      action,
      comment: correctionComment
    });
    setCorrectionComment('');
    setSelectedCorrectionId(null);
  };

  // Security Account Containment
  const handleContainAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!containUserId || !containJustification) {
      setActionMessage({ text: 'All containment fields are required.', type: 'error' });
      return;
    }
    await handlePostAction('/api/provincial/security/contain', {
      targetUserId: containUserId,
      justification: containJustification
    });
    setContainUserId('');
    setContainJustification('');
  };

  // Mark Change Attempt (DENIED FOR SEC OFFICER)
  const handleSimulateMarkChange = async () => {
    await handlePostAction('/api/provincial/academic/change-mark', {});
  };

  return (
    <div className="space-y-6">
      
      {/* Offline Status Warning Bar */}
      {isOffline && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-950/80 border border-amber-500/30 p-3 rounded-xl flex items-center gap-3 text-amber-200 text-xs font-medium"
        >
          <WifiOff className="h-4 w-4 text-amber-400 animate-pulse" />
          <span>You are operating in offline mode. Standard telemetry updates are suspended; actions will be queued and synced.</span>
        </motion.div>
      )}

      {/* Action and Alert Notifications */}
      {actionMessage && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
            actionMessage.type === 'success' 
              ? 'bg-emerald-950/60 border-emerald-500/20 text-emerald-300' 
              : 'bg-red-950/60 border-red-500/20 text-red-300'
          }`}
        >
          {actionMessage.type === 'success' ? (
            <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 mt-0.5 text-red-400 shrink-0" />
          )}
          <div className="flex-1">
            <h5 className="font-bold uppercase tracking-wider">{actionMessage.type === 'success' ? 'Authorized Action Success' : 'Security Policy Violation'}</h5>
            <p className="mt-1 leading-relaxed">{actionMessage.text}</p>
          </div>
          <button 
            onClick={() => setActionMessage(null)}
            className="text-gray-400 hover:text-white font-bold"
          >
            ×
          </button>
        </motion.div>
      )}

      {/* Profile Header & Boundary Switcher */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#151414] border border-[#2A2727] p-6 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-[#2196F3]/15 text-[#2196F3] border border-[#2196F3]/30 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
              {activeAssignment.provinceId?.toUpperCase()} PED Scope
            </span>
            <span className="text-gray-600">•</span>
            <span className="text-[10px] bg-purple-950/50 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
              {activeGranularRole}
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-white">Provincial Portal: {provinceCode === 'gp' ? 'Gauteng' : 'Western Cape'}</h2>
          <p className="text-xs text-[#AAA6A6]">Logged in as: {activeAssignment.userId} | Role Code: {activeAssignment.roleCode}</p>
        </div>

        {/* PROVINCIAL ISOLATION COMPLIANCE TEST TOGGLER */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#AAA6A6] font-medium mr-1">Select Province Focus:</span>
          {['GP', 'WC', 'KZN'].map((pCode) => (
            <button
              key={pCode}
              onClick={() => setProvinceCode(pCode.toLowerCase())}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl border transition-all ${
                provinceCode === pCode.toLowerCase()
                  ? 'bg-[#2196F3]/10 border-[#2196F3] text-[#2196F3]'
                  : 'bg-[#201E1E] border-[#2A2727] text-[#AAA6A6] hover:bg-[#2A2727]'
              }`}
            >
              {pCode} PED
            </button>
          ))}
          <button 
            onClick={loadDashboardData}
            title="Refresh from secure server"
            className="p-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] border border-[#2A2727] rounded-xl transition"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main State Handler Panels */}
      {loading ? (
        <div className="bg-[#151414] border border-[#2A2727] p-20 rounded-2xl text-center space-y-4">
          <RefreshCw className="h-10 w-10 mx-auto text-[#2196F3] animate-spin" />
          <div>
            <p className="text-sm font-bold text-white">Loading secure provincial telemetry...</p>
            <p className="text-xs text-[#AAA6A6]">Verifying tokens and compiling boundary analytics on host server</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-[#151414] border border-red-500/20 p-12 rounded-2xl text-center space-y-4">
          <XCircle className="h-12 w-12 mx-auto text-red-500" />
          <div className="max-w-md mx-auto">
            <h4 className="text-md font-bold text-white uppercase tracking-wider">Province Isolation Boundary Lock</h4>
            <p className="text-xs text-red-400 mt-2 leading-relaxed bg-red-950/20 border border-red-500/10 p-3 rounded-lg font-mono">
              {error}
            </p>
            <p className="text-[11px] text-[#AAA6A6] mt-3">
              Your active credential assignment ({activeAssignment.assignmentId}) is restricted to {activeAssignment.provinceId?.toUpperCase()}. Cross-province telemetry querying is forbidden by security rules.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-2">
            <button 
              onClick={() => setProvinceCode((activeAssignment.provinceId || 'gp').toLowerCase())}
              className="px-4 py-2 bg-red-950/40 hover:bg-red-900/60 border border-red-500/20 text-red-300 text-xs font-bold rounded-xl transition"
            >
              Reset to Assigned PED ({activeAssignment.provinceId?.toUpperCase()})
            </button>
            <button 
              onClick={handleRetry}
              className="px-4 py-2 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-[#AAA6A6] text-xs font-bold rounded-xl transition"
            >
              Retry
            </button>
          </div>
        </div>
      ) : !dashboardData ? (
        <div className="bg-[#151414] border border-[#2A2727] p-20 rounded-2xl text-center space-y-4">
          <AlertCircle className="h-10 w-10 mx-auto text-amber-500" />
          <div>
            <p className="text-sm font-bold text-white">Empty Dashboard State</p>
            <p className="text-xs text-[#AAA6A6]">No metrics compiled for the active provincial credentials</p>
          </div>
        </div>
      ) : (
        <div>
          {/* ==================================================================
              A. PROVINCIAL SYSTEM ADMINISTRATOR PORTAL VIEW
              ================================================================== */}
          {activeGranularRole === 'Provincial System Administrator' && (
            <div className="space-y-6">
              
              {/* Telemetry metrics top bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Districts Configured</span>
                    <MapPin className="h-4 w-4 text-[#2196F3]" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                    {dashboardData.districtOnboarding?.length || 0}
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Onboarded & active nodes</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Provincial Users</span>
                    <Users className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                    {dashboardData.provincialUsersCount}
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Active departmental personnel</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Disabled & Dormant</span>
                    <ShieldAlert className="h-4 w-4 text-red-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono text-red-400">
                    {dashboardData.disabledAccountsCount}
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Requiring immediate audit review</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">MFA Adoption Rate</span>
                    <Lock className="h-4 w-4 text-purple-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                    {dashboardData.mfaAdoptionRate}%
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Required policy benchmark is 100%</p>
                </div>
              </div>

              {/* District & School Onboarding Management */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Onboard District / School Forms */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Settings className="h-4 w-4 text-[#2196F3]" />
                      District & School Configuration
                    </h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Configure telemetry boundaries within {provinceCode.toUpperCase()} provincial zone</p>
                  </div>

                  {/* District Config Form */}
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!districtId || !districtName) return;
                    handlePostAction('/api/provincial/admin/district-config', { districtId, districtName });
                    setDistrictId('');
                    setDistrictName('');
                  }} className="space-y-3 border-t border-[#2A2727] pt-4">
                    <h4 className="text-xs font-bold text-white uppercase">District Integration</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="text" 
                        placeholder="District Code (e.g., ek_south)" 
                        value={districtId}
                        onChange={(e) => setDistrictId(e.target.value)}
                        className="bg-[#201E1E] text-white border border-[#2A2727] px-3 py-1.5 rounded-lg text-xs outline-none focus:border-[#2196F3]"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="District Name (e.g., Ekurhuleni South)" 
                        value={districtName}
                        onChange={(e) => setDistrictName(e.target.value)}
                        className="bg-[#201E1E] text-white border border-[#2A2727] px-3 py-1.5 rounded-lg text-xs outline-none focus:border-[#2196F3]"
                        required
                      />
                    </div>
                    <button 
                      type="submit" 
                      disabled={actionLoading}
                      className="w-full bg-[#201E1E] hover:bg-[#2196F3]/20 hover:text-white text-[#AAA6A6] border border-[#2A2727] hover:border-[#2196F3]/50 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <Plus className="h-3 w-3" />
                      Configure Provincial District Node
                    </button>
                  </form>

                  {/* School Onboarding Form */}
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!schoolId || !schoolName || !targetDistrictId) return;
                    handlePostAction('/api/provincial/admin/school-onboard', { schoolId, schoolName, districtId: targetDistrictId });
                    setSchoolId('');
                    setSchoolName('');
                    setTargetDistrictId('');
                  }} className="space-y-3 border-t border-[#2A2727] pt-4">
                    <h4 className="text-xs font-bold text-white uppercase">School Telemetry Onboarding</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <input 
                        type="text" 
                        placeholder="EMIS School ID" 
                        value={schoolId}
                        onChange={(e) => setSchoolId(e.target.value)}
                        className="bg-[#201E1E] text-white border border-[#2A2727] px-3 py-1.5 rounded-lg text-xs outline-none focus:border-[#2196F3]"
                        required
                      />
                      <input 
                        type="text" 
                        placeholder="School Name" 
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="bg-[#201E1E] text-white border border-[#2A2727] px-3 py-1.5 rounded-lg text-xs outline-none focus:border-[#2196F3]"
                        required
                      />
                      <select 
                        value={targetDistrictId}
                        onChange={(e) => setTargetDistrictId(e.target.value)}
                        className="bg-[#201E1E] text-white border border-[#2A2727] px-2 py-1.5 rounded-lg text-xs outline-none focus:border-[#2196F3]"
                        required
                      >
                        <option value="">Select Target District</option>
                        {dashboardData.districtOnboarding?.map((d: any) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    <button 
                      type="submit" 
                      disabled={actionLoading}
                      className="w-full bg-[#201E1E] hover:bg-emerald-950/40 hover:text-white text-[#AAA6A6] border border-[#2A2727] hover:border-emerald-500/50 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <Plus className="h-3 w-3" />
                      Provision LURITS Telemetry Node
                    </button>
                  </form>
                </div>

                {/* 2. Interactive Pending Role-Assignment Requests */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-purple-400" />
                      Pending Role-Assignment requests
                    </h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Pending security validations within PED bounds</p>
                  </div>

                  <div className="space-y-3">
                    {dashboardData.roleRequests?.length === 0 ? (
                      <p className="text-xs text-gray-500 italic p-4 text-center">No pending role assignments requests found.</p>
                    ) : (
                      dashboardData.roleRequests?.map((req: any) => {
                        const isHighRisk = ['Provincial System Administrator', 'Provincial Security Officer'].includes(req.targetRole);
                        const isNational = ['National System Administrator', 'National EMIS Official', 'National Curriculum Official', 'National Auditor', 'National Read-Only Executive'].includes(req.targetRole);
                        const isSelf = req.userId === currentUserUid;

                        return (
                          <div key={req.requestId} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl space-y-3 text-xs">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-bold text-white">{req.userName}</p>
                                <p className="text-[10px] text-[#AAA6A6] mt-0.5">UserId: {req.userId} | Requested: {new Date(req.requestedDate).toLocaleDateString()}</p>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                                isNational 
                                  ? 'bg-red-950/60 text-red-400 border border-red-500/30' 
                                  : isHighRisk 
                                    ? 'bg-amber-950/60 text-amber-500 border border-amber-500/30 animate-pulse'
                                    : 'bg-blue-950/60 text-blue-400 border border-blue-500/30'
                              }`}>
                                {req.targetRole}
                              </span>
                            </div>

                            {/* Dual control verification input block */}
                            {isHighRisk && req.status === "Pending" && (
                              <div className="p-2.5 bg-amber-950/10 border border-amber-500/20 rounded-lg space-y-1">
                                <p className="text-[10px] text-amber-300 font-bold flex items-center gap-1">
                                  <Lock className="h-3 w-3 shrink-0" />
                                  DUAL CONTROL AUDIT COMPLIANCE REQUIRED
                                </p>
                                <p className="text-[9px] text-amber-400">High-risk role assignments require the co-approving Superintendent-General PIN.</p>
                                <input 
                                  type="password" 
                                  placeholder="Superintendent PIN (demo: 1234)" 
                                  value={coApproverPin}
                                  onChange={(e) => setCoApproverPin(e.target.value)}
                                  className="w-full bg-[#151414] text-white border border-[#2A2727] px-2 py-1 rounded text-xs outline-none font-mono text-center"
                                />
                              </div>
                            )}

                            {req.status !== "Pending" ? (
                              <div className="flex justify-end pt-1">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                                  req.status === 'Approved' ? 'text-emerald-400' : 'text-red-400'
                                }`}>
                                  Status: {req.status}
                                </span>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-2 pt-1">
                                <button 
                                  onClick={() => handleApproveRole(req.requestId, false, false)}
                                  className="px-2.5 py-1 bg-red-950/30 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 rounded text-[10px] font-bold transition"
                                >
                                  Reject Request
                                </button>
                                <button 
                                  onClick={() => handleApproveRole(req.requestId, true, isHighRisk)}
                                  className="px-2.5 py-1 bg-[#2196F3]/10 hover:bg-[#2196F3] text-[#2196F3] hover:text-white border border-[#2196F3]/30 rounded text-[10px] font-bold transition"
                                >
                                  Approve Role Assignment
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Support channels, incident alerts and exceptions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Integration Status & Synchronization */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                    <Server className="h-4 w-4 text-[#2196F3]" />
                    Central LURITS Synclink
                  </h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between border-b border-[#2A2727] pb-2 text-[#AAA6A6]">
                      <span>LURITS Central DBE</span>
                      <span className="text-emerald-400 font-mono font-bold">{dashboardData.integrationStatus?.luritsSync}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#2A2727] pb-2 text-[#AAA6A6]">
                      <span>Identity Authority</span>
                      <span className="text-[#AAA6A6] font-mono">{dashboardData.integrationStatus?.identityProvider}</span>
                    </div>
                    <div className="flex justify-between border-b border-[#2A2727] pb-2 text-[#AAA6A6]">
                      <span>Sync Success Rate</span>
                      <span className="text-emerald-400 font-mono font-bold">{dashboardData.dataSynchronisationStatus?.successRate}%</span>
                    </div>
                    <div className="flex justify-between text-[#AAA6A6]">
                      <span>Pending Sync Items</span>
                      <span className="text-amber-400 font-mono font-bold">{dashboardData.dataSynchronisationStatus?.pendingSyncItems} files</span>
                    </div>
                  </div>
                </div>

                {/* Configuration exceptions */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-3 col-span-2">
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    Configuration exceptions & service incidents
                  </h4>
                  
                  <div className="space-y-2.5">
                    {dashboardData.configurationExceptions?.map((exc: any) => (
                      <div key={exc.id} className="p-3 bg-[#201E1E] border border-amber-500/10 rounded-xl text-xs">
                        <div className="flex items-center gap-2">
                          <span className="p-1 bg-amber-950 text-amber-500 border border-amber-500/20 rounded font-mono text-[9px] font-bold">{exc.code}</span>
                          <span className="font-bold text-white">{exc.school}</span>
                        </div>
                        <p className="text-[11px] text-[#AAA6A6] mt-1">{exc.details}</p>
                      </div>
                    ))}
                    {dashboardData.serviceIncidents?.map((inc: any) => (
                      <div key={inc.id} className="p-3 bg-red-950/20 border border-red-500/10 rounded-xl text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{inc.title}</span>
                          <span className="px-1.5 py-0.5 bg-red-950 text-red-400 rounded text-[9px] font-mono font-bold uppercase">{inc.severity} Severity</span>
                        </div>
                        <p className="text-[11px] text-red-300/80 mt-1">{inc.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ==================================================================
              B. PROVINCIAL EMIS OFFICIAL PORTAL VIEW
              ================================================================== */}
          {activeGranularRole === 'Provincial EMIS Official' && (
            <div className="space-y-6">
              
              {/* Submission completeness scores */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-3">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">School Submission Completeness</span>
                  <div className="text-3xl font-extrabold text-white font-mono">{dashboardData.schoolSubmissionCompleteness}%</div>
                  <div className="w-full bg-[#201E1E] h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full" style={{ width: `${dashboardData.schoolSubmissionCompleteness}%` }}></div>
                  </div>
                  <p className="text-[10px] text-[#706C6C]">Target minimum compliance rate is 95%</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-3">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Learner Record Completeness</span>
                  <div className="text-3xl font-extrabold text-white font-mono">{dashboardData.learnerRecordCompleteness}%</div>
                  <div className="w-full bg-[#201E1E] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#2196F3] h-full" style={{ width: `${dashboardData.learnerRecordCompleteness}%` }}></div>
                  </div>
                  <p className="text-[10px] text-[#706C6C]">All central demographics, LURITS synced</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-3">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Anomalies & Duplicate Records</span>
                  <div className="text-3xl font-extrabold text-[#E92B2A] font-mono">{dashboardData.duplicateRecordsCount} duplicates</div>
                  <div className="flex gap-2 text-[11px] text-red-400 font-medium">
                    <span>• {dashboardData.invalidDataCount} invalid inputs</span>
                    <span>• {dashboardData.lateSubmissionsCount} overdue submissions</span>
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Requiring district case assignment</p>
                </div>
              </div>

              {/* Table of active districts in province */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* District checklist */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl lg:col-span-2 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">District Submission Checklist</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Check compliance and reporting rates across province</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#2A2727] text-[#AAA6A6]">
                          <th className="pb-2 font-bold uppercase">District Office</th>
                          <th className="pb-2 font-bold uppercase font-mono text-center">Reported Schools</th>
                          <th className="pb-2 font-bold uppercase font-mono text-center">Total Nodes</th>
                          <th className="pb-2 font-bold uppercase text-right">Completeness</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData.districtReportingStatus?.map((dist: any, index: number) => (
                          <tr key={index} className="border-b border-[#2A2727] last:border-0 hover:bg-[#201E1E]/50 transition text-white">
                            <td className="py-3 font-bold">{dist.name}</td>
                            <td className="py-3 font-mono text-center text-emerald-400">{dist.reportedSchools}</td>
                            <td className="py-3 font-mono text-center text-gray-400">{dist.totalSchools}</td>
                            <td className="py-3 text-right font-mono text-[#2196F3] font-bold">{dist.completenessRate}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Continuity Mode & Sync Status Monitor */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Continuity Radar</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Real-time monitoring of decentralized offline school clients</p>
                  </div>

                  <div className="space-y-3">
                    {dashboardData.lastSynchronisationBySchool?.map((sh: any, index: number) => (
                      <div key={index} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-white">{sh.school}</p>
                          <span className="text-[10px] text-[#706C6C]">Last synced: {new Date(sh.lastSync).toLocaleTimeString()}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                          sh.mode.includes('Offline') 
                            ? 'bg-amber-950 text-amber-500 border border-amber-500/20' 
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {sh.mode}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* LURITS Record-Correction Query-and-Resolution Workspace (PROTECTED & AUDITED) */}
              <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-[#2196F3]" />
                    Central LURITS record correction workflow
                  </h3>
                  <p className="text-xs text-[#AAA6A6] mt-1">Do not silently modify school-originated marks or registers. Corrections must preserve complete audit histories.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Active Case Details selection */}
                  <div className="space-y-2">
                    {dashboardData.correctionsLog?.map((corr: any) => (
                      <div 
                        key={corr.correctionId} 
                        onClick={() => setSelectedCorrectionId(corr.correctionId)}
                        className={`p-4 rounded-xl border cursor-pointer transition text-xs space-y-2 ${
                          selectedCorrectionId === corr.correctionId 
                            ? 'bg-[#2196F3]/10 border-[#2196F3]' 
                            : 'bg-[#201E1E] hover:bg-[#2A2727] border-[#2A2727]'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span className="text-white">{corr.learnerName} ({corr.learnerId})</span>
                          <span className={`px-1.5 py-0.5 text-[9px] font-mono rounded font-bold uppercase ${
                            corr.status === 'Resolved' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                          }`}>
                            {corr.status}
                          </span>
                        </div>
                        <p className="text-[#AAA6A6]">Requested Amendment: <strong className="text-white">{corr.fieldName}</strong> from <span className="line-through text-red-400 font-mono">{corr.originalValue}</span> to <span className="text-emerald-400 font-mono">{corr.newValue}</span></p>
                        <p className="text-[10px] text-gray-500">Case ID: {corr.correctionId} | Created: {new Date(corr.requestDate).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>

                  {/* Interactive timeline & action tools */}
                  <div>
                    {selectedCorrectionId ? (() => {
                      const corr = dashboardData.correctionsLog.find((c: any) => c.correctionId === selectedCorrectionId);
                      if (!corr) return null;
                      return (
                        <div className="bg-[#201E1E] border border-[#2A2727] p-5 rounded-xl space-y-4">
                          <h4 className="text-xs font-extrabold text-white uppercase tracking-wider border-b border-[#2A2727] pb-2">
                            Audited Workflow Timeline: Case {corr.correctionId}
                          </h4>

                          {/* Steps timeline */}
                          <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#2A2727]">
                            {corr.history.map((h: any, i: number) => (
                              <div key={i} className="pl-6 relative">
                                <span className="absolute left-1.5 top-1.5 w-1.5 h-1.5 rounded-full bg-[#2196F3] border border-[#151414]"></span>
                                <div className="text-xs">
                                  <div className="flex justify-between font-bold text-white">
                                    <span>{h.step}</span>
                                    <span className="text-[10px] font-mono text-gray-500">{new Date(h.timestamp).toLocaleTimeString()}</span>
                                  </div>
                                  <span className="text-[10px] text-[#AAA6A6]">{h.actor}</span>
                                  <p className="text-[11px] text-[#AAA6A6] italic mt-1 bg-[#151414]/50 p-2 rounded-lg border border-[#2A2727]/30">{h.comment}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Action Form if Pending */}
                          {corr.status !== 'Resolved' && (
                            <div className="space-y-3 pt-4 border-t border-[#2A2727]">
                              <textarea
                                placeholder="State detailed workflow comments or audit findings here..."
                                value={correctionComment}
                                onChange={(e) => setCorrectionComment(e.target.value)}
                                className="w-full bg-[#151414] text-white border border-[#2A2727] p-3 rounded-lg text-xs outline-none focus:border-[#2196F3]"
                                rows={3}
                                required
                              />
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => handleResolveCorrection(corr.correctionId, 'query')}
                                  className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] border border-[#2A2727] rounded-lg text-xs font-bold transition"
                                >
                                  Request Additional Info
                                </button>
                                <button
                                  onClick={() => handleResolveCorrection(corr.correctionId, 'resolve')}
                                  className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/30 text-emerald-300 rounded-lg text-xs font-bold transition"
                                >
                                  Approve & Apply Correction
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })() : (
                      <div className="bg-[#201E1E]/40 border border-dashed border-[#2A2727] p-10 rounded-xl text-center text-[#706C6C] text-xs">
                        Select an active record correction file from the list to inspect and resolve.
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* ==================================================================
              C. PROVINCIAL CURRICULUM OFFICIAL PORTAL VIEW
              ================================================================== */}
          {activeGranularRole === 'Provincial Curriculum Official' && (
            <div className="space-y-6">
              
              {/* Performance & Coverage metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl text-center space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Curriculum Coverage Progress</span>
                  <div className="text-3xl font-extrabold text-white font-mono">{dashboardData.curriculumCoverage}%</div>
                  <p className="text-[10px] text-[#706C6C]">Aligned with CAPS pace setter targets</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl text-center space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Assessment Completion Rate</span>
                  <div className="text-3xl font-extrabold text-[#2196F3] font-mono">{dashboardData.assessmentCompletion}%</div>
                  <p className="text-[10px] text-[#706C6C]">End-of-term moderation indicators optimal</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl text-center space-y-2">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">AI Grading Consistency</span>
                  <div className="text-3xl font-extrabold text-emerald-400 font-mono">{dashboardData.aiMarkingQualityIndicators?.gradingConsistencyScore}%</div>
                  <p className="text-[10px] text-[#706C6C]">Flagged moderation anomalies: {dashboardData.aiMarkingQualityIndicators?.flaggedAnomaliesResolved} resolved</p>
                </div>
              </div>

              {/* District performance chart */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl lg:col-span-2 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">District Academic Performance Index</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Mathematics & Sciences pass rates compared across districts</p>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dashboardData.districtSubjectPerformance}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                        <XAxis dataKey="district" stroke="#AAA6A6" fontSize={11} />
                        <YAxis stroke="#AAA6A6" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727' }} />
                        <Bar dataKey="mathsPass" fill="#2196F3" name="Mathematics" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="sciencePass" fill="#CF8316" name="Physical Science" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Grade Performance trends */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Grade trends</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Year-on-year pass rate changes by Grade</p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-[#201E1E] rounded-xl text-xs">
                      <span className="font-bold text-white">Grade 10 Tracker</span>
                      <span className={`font-mono font-bold ${
                        dashboardData.gradeTrends?.grade10 >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        {dashboardData.gradeTrends?.grade10}% YoY
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-[#201E1E] rounded-xl text-xs">
                      <span className="font-bold text-white">Grade 11 Tracker</span>
                      <span className={`font-mono font-bold ${
                        dashboardData.gradeTrends?.grade11 >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        +{dashboardData.gradeTrends?.grade11}% YoY
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-[#201E1E] rounded-xl text-xs">
                      <span className="font-bold text-white">Grade 12 Tracker (Matric)</span>
                      <span className={`font-mono font-bold ${
                        dashboardData.gradeTrends?.grade12 >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}>
                        +{dashboardData.gradeTrends?.grade12}% YoY
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question level weaknesses and published support plan configuration */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Question-Level weaknesses */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#2196F3]" />
                    Question-level diagnostic weaknesses (CAPS)
                  </h4>
                  <div className="space-y-2.5">
                    {dashboardData.questionLevelWeaknesses?.map((wk: any, i: number) => (
                      <div key={i} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs space-y-2">
                        <div className="flex justify-between text-white font-bold">
                          <span>{wk.subject}</span>
                          <span className="text-[#E92B2A] font-mono">{wk.weaknessScore}% understanding</span>
                        </div>
                        <p className="text-[11px] text-[#AAA6A6]">Diagnosed topic shortfall: <strong className="text-white">{wk.topic}</strong>. Remediations suggested immediately via the Spongein classroom interface.</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Published support plans */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                    <Activity className="h-4 w-4 text-emerald-400" />
                    School Intervention Programmes
                  </h4>

                  <div className="space-y-3">
                    {dashboardData.schoolInterventionProgress?.map((plan: any) => (
                      <div key={plan.id} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs space-y-2">
                        <div className="flex justify-between text-white font-bold">
                          <span>{plan.title}</span>
                          <span className="text-emerald-400 font-mono font-bold">{plan.progress}% complete</span>
                        </div>
                        <div className="flex justify-between text-[10px] text-[#AAA6A6]">
                          <span>Target: {plan.targetDistrict}</span>
                          <span>Scope: Grade {plan.grade} {plan.subject} ({plan.schoolsCount} schools)</span>
                        </div>
                        <div className="w-full bg-[#151414] h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-400 h-full" style={{ width: `${plan.progress}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ==================================================================
              D. PROVINCIAL SECURITY OFFICER PORTAL VIEW
              ================================================================== */}
          {activeGranularRole === 'Provincial Security Officer' && (
            <div className="space-y-6">
              
              {/* Security KPI row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Security Risk Score</span>
                    <Shield className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-mono">
                    {dashboardData.provincialSecurityRiskScore}/100
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Excellent (No active breaches)</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Failed Logins (24h)</span>
                    <ShieldAlert className="h-4 w-4 text-red-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                    {dashboardData.failedLoginsCount}
                  </div>
                  <p className="text-[10px] text-red-400 mt-1">Anomaly threshold is 50</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Privileged Accounts</span>
                    <Users className="h-4 w-4 text-[#2196F3]" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                    {dashboardData.privilegedAccountsCount}
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">MFA mandatory on all</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <div className="flex justify-between items-center text-[#AAA6A6]">
                    <span className="text-[10px] uppercase font-bold tracking-wider">Prompt Injections blocked</span>
                    <Lock className="h-4 w-4 text-purple-400" />
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                    {dashboardData.promptInjectionAttemptsCount}
                  </div>
                  <p className="text-[10px] text-purple-400 mt-1">AI Marking protection enabled</p>
                </div>
              </div>

              {/* Active Incidents Queue & Account Containment Tool */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. Incident queue */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Active Security Incidents Queue</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Investigate and close security events reported within PED bounds</p>
                  </div>

                  <div className="space-y-3">
                    {dashboardData.openIncidents?.map((inc: any) => (
                      <div key={inc.id} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl text-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white">{inc.title}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                            inc.severity === 'Critical' 
                              ? 'bg-red-950 text-red-400 border border-red-500/30' 
                              : 'bg-amber-950 text-amber-500 border border-amber-500/30'
                          }`}>
                            {inc.severity} Priority
                          </span>
                        </div>
                        <p className="text-[#AAA6A6] leading-relaxed">{inc.details}</p>
                        <p className="text-[10px] text-gray-500">Node ID: {inc.id} | Event Time: {new Date(inc.date).toLocaleDateString()} {new Date(inc.date).toLocaleTimeString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Audited Account Containment tool */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Lock className="h-4 w-4 text-red-500" />
                      Audited Account Containment
                    </h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">Suspend accounts immediately during active security incidents. Containment actions require official written justification.</p>
                  </div>

                  <form onSubmit={handleContainAccount} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Target User ID (UID)</label>
                      <input 
                        type="text" 
                        placeholder="e.g., usr_school_admin_temp" 
                        value={containUserId}
                        onChange={(e) => setContainUserId(e.target.value)}
                        className="w-full bg-[#201E1E] text-white border border-[#2A2727] px-3 py-2 rounded-xl text-xs outline-none focus:border-red-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-[#AAA6A6]">Containment Justification (Legally required)</label>
                      <textarea 
                        placeholder="Must state detailed forensic findings (minimum 10 characters)..." 
                        value={containJustification}
                        onChange={(e) => setContainJustification(e.target.value)}
                        className="w-full bg-[#201E1E] text-white border border-[#2A2727] p-3 rounded-xl text-xs outline-none focus:border-red-500 font-serif"
                        rows={3}
                        required
                      />
                    </div>

                    <button 
                      type="submit" 
                      disabled={actionLoading}
                      className="w-full bg-red-950 hover:bg-red-900 text-red-300 border border-red-500/30 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <ShieldAlert className="h-4 w-4" />
                      Enforce Security Isolation Blockade
                    </button>
                  </form>
                </div>
              </div>

              {/* SECURITY RESTRICTIONS TEST EMULATOR PANEL */}
              <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 text-amber-500">
                    <Shield className="h-4 w-4 text-amber-500" />
                    Security Officer Boundary Isolation Verification
                  </h3>
                  <p className="text-xs text-[#AAA6A6] mt-1">Prove compliance: The provincial security officer is strictly forbidden from changing academic marks or altering logs outside of Gauteng.</p>
                </div>

                <div className="bg-[#201E1E] p-4 rounded-xl border border-[#2A2727] space-y-3">
                  <p className="text-xs text-[#AAA6A6]">
                    Click the button below to attempt a mark change as <strong className="text-white">Provincial Security Officer</strong>. The server must block the request immediately, throw a 403 Access Denied error, and register a critical security violation in the audit ledger.
                  </p>
                  
                  <button 
                    onClick={handleSimulateMarkChange}
                    className="px-4 py-2 bg-[#151414] hover:bg-red-950/20 text-[#AAA6A6] hover:text-red-400 border border-[#2A2727] hover:border-red-500/30 text-xs font-bold rounded-xl transition"
                  >
                    Simulate Blocked Mark-Change Attempt
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* ==================================================================
              E. PROVINCIAL READ-ONLY EXECUTIVE PORTAL VIEW
              ================================================================== */}
          {activeGranularRole === 'Provincial Read-Only Executive' && (
            <div className="space-y-6">
              
              {/* Aggregated Overview - STRICT PRIVACY - NO PII EXPOSED */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Province-wide enrolment</span>
                  <div className="text-2xl font-extrabold text-white font-mono mt-1">
                    {dashboardData.provinceWideEnrolment?.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Aggregated learners count</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Average Attendance Rate</span>
                  <div className="text-2xl font-extrabold text-[#2196F3] font-mono mt-1">
                    {dashboardData.attendanceRate}%
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Target benchmark: 94%</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Syllabus Coverage Compliance</span>
                  <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-1">
                    {dashboardData.reportingCompliance}%
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Active CAPS monitoring</p>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[#AAA6A6]">Platform Availability</span>
                  <div className="text-2xl font-extrabold text-purple-400 font-mono mt-1">
                    {dashboardData.platformAvailability}%
                  </div>
                  <p className="text-[10px] text-[#706C6C] mt-1">Service SLA Status: optimal</p>
                </div>
              </div>

              {/* District comparative analysis chart */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl lg:col-span-2 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">District Comparative pass rates</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">High-level comparison index (No PII learner records exposed)</p>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dashboardData.districtComparisons}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                        <XAxis dataKey="district" stroke="#AAA6A6" fontSize={11} />
                        <YAxis stroke="#AAA6A6" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727' }} />
                        <Area type="monotone" dataKey="passRate" stroke="#2196F3" fill="#2196F3" fillOpacity={0.1} name="Performance Index" />
                        <Area type="monotone" dataKey="attendance" stroke="#10B981" fill="#10B981" fillOpacity={0.05} name="Attendance Rate" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Platform availability and business-continuity status */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Executive Status Panel</h3>
                    <p className="text-xs text-[#AAA6A6] mt-1">PED system health and audit readiness</p>
                  </div>

                  <div className="space-y-4">
                    <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                      <span className="text-[#AAA6A6]">Business-continuity</span>
                      <span className="font-bold text-emerald-400 uppercase font-mono">{dashboardData.businessContinuityStatus}</span>
                    </div>

                    <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                      <span className="text-[#AAA6A6]">Security Posture</span>
                      <span className="font-bold text-emerald-400 uppercase font-mono">{dashboardData.securityPosture}</span>
                    </div>

                    <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                      <span className="text-[#AAA6A6]">SLA Target Status</span>
                      <span className="font-bold text-white">99.9% compliant</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
