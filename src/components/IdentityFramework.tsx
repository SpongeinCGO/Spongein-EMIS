import React, { useState, useEffect } from 'react';
import { 
  User, Shield, Mail, Phone, Globe, Sliders, Lock, History, FileText, 
  HelpCircle, Eye, RefreshCw, Key, AlertTriangle, CheckCircle, Trash2, 
  Sparkles, Check, Info, ArrowRight, LogOut, Server, Terminal, Laptop, 
  MapPin, BookOpen, AlertCircle, Search, Wifi, WifiOff, Settings, Volume2, 
  Accessibility, LayoutList, Fingerprint, Download, UserCheck
} from 'lucide-react';
import { UserProfile, RoleAssignment, GranularRole, Permission, ROLE_PERMISSION_MATRIX } from '../types';

interface IdentityFrameworkProps {
  onRoleChanged?: (newRole: GranularRole, activeAssignment: RoleAssignment) => void;
  currentActiveRole?: GranularRole;
  currentActiveAssignment?: RoleAssignment;
}

export default function IdentityFramework({ onRoleChanged, currentActiveRole, currentActiveAssignment }: IdentityFrameworkProps) {
  // Available mock accounts for demo switcher
  const mockUids = [
    { uid: 'usr_teacher_cele', label: 'Mrs. L. Cele (Teacher & HOD - Phakamani Sec)' },
    { uid: 'usr_nat_admin', label: 'Dr. T. Motshekga (National System Admin - DBE)' },
    { uid: 'usr_nat_emis', label: 'Mr. S. Nhleko (National EMIS Official - DBE)' },
    { uid: 'usr_nat_curr', label: 'Mrs. A. Tambo (National Curriculum Official - DBE)' },
    { uid: 'usr_nat_auditor', label: 'Adv. F. Baloyi (National Auditor - DBE)' },
    { uid: 'usr_nat_exec', label: 'DG H. Mweli (National Read-Only Executive - DBE)' },
    { uid: 'usr_prov_admin', label: 'Mr. K. Khumalo (Provincial Admin - Gauteng)' },
    { uid: 'usr_prov_emis', label: 'Mrs. S. Naidoo (Provincial EMIS - Gauteng)' },
    { uid: 'usr_prov_curr', label: 'Mr. M. Zulu (Provincial Curriculum - Gauteng)' },
    { uid: 'usr_prov_sec', label: 'Capt. T. Mokoena (Provincial Security - Gauteng)' },
    { uid: 'usr_prov_exec', label: 'Dr. H. Mokoena (Provincial Read-Only Exec - Gauteng)' },
    { uid: 'usr_wc_admin', label: 'Mr. A. Smit (Provincial Admin - Western Cape)' },
    { uid: 'usr_dist_dir', label: 'Mr. S. Nkosi (District Director - Ekurhuleni South)' },
    { uid: 'usr_school_principal', label: 'Mrs. Z. Khumalo (School Principal - Phakamani Sec)' },
    { uid: 'usr_school_deputy', label: 'Mr. S. Ndlovu (Deputy Principal - Phakamani Sec)' },
    { uid: 'usr_school_admin', label: 'Mr. D. Maponya (School Administrator - Phakamani Sec)' },
    { uid: 'usr_learner_dlamini', label: 'Sipho Dlamini (Grade 12 Learner - Phakamani Sec)' },
    { uid: 'usr_parent_dlamini', label: 'Ms. N. Dlamini (Parent / Guardian)' }
  ];

  const [selectedUid, setSelectedUid] = useState<string>('usr_teacher_cele');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [assignments, setAssignments] = useState<RoleAssignment[]>([]);
  const [sessionsList, setSessionsList] = useState<any[]>([]);
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  
  // UI Tab State
  const [activeTab, setActiveTab] = useState<string>('My Profile');
  
  // Active selected role for the current user
  const [activeRole, setActiveRole] = useState<GranularRole>('Teacher');
  const [activeAssignment, setActiveAssignment] = useState<RoleAssignment | null>(null);

  // Form states (Editable approved fields)
  const [preferredName, setPreferredName] = useState('');
  const [alternativeEmail, setAlternativeEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [alternativeNumber, setAlternativeNumber] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('');
  const [additionalLanguages, setAdditionalLanguages] = useState<string[]>([]);
  const [newAddLang, setNewAddLang] = useState('');
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [contrast, setContrast] = useState<'normal' | 'high'>('normal');
  const [screenReader, setScreenReader] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  
  // Notification Prefs
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifySms, setNotifySms] = useState(true);
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifyPush, setNotifyPush] = useState(false);

  // Sync / Offline simulations
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncQueueCount, setSyncQueueCount] = useState(0);

  // Loader / Message states
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Simulated verification/MFA UI states
  const [mfaModalOpen, setMfaModalOpen] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [recentReauth, setRecentReauth] = useState(true);
  const [reauthPIN, setReauthPIN] = useState('');
  const [reauthModalOpen, setReauthModalOpen] = useState(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch data on selected UID change
  useEffect(() => {
    fetchProfileData(selectedUid);
  }, [selectedUid]);

  const fetchProfileData = async (uid: string) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/profile/${uid}`);
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile);
        setAssignments(data.assignments);
        setSessionsList(data.sessions);
        setHistoryList(data.loginHistory);
        
        // Initialize form fields with approved editable ones
        const prof = data.profile as UserProfile;
        setPreferredName(prof.preferredName || '');
        setAlternativeEmail(prof.alternativeEmail || '');
        setMobileNumber(prof.mobileNumber || '');
        setAlternativeNumber(prof.alternativeNumber || '');
        setPreferredLanguage(prof.preferredLanguage || 'English');
        setAdditionalLanguages(prof.additionalLanguages || []);
        setFontSize(prof.accessibilityPreferences?.fontSize || 'normal');
        setContrast(prof.accessibilityPreferences?.contrast || 'normal');
        setScreenReader(prof.accessibilityPreferences?.screenReader || false);
        setReduceMotion(prof.accessibilityPreferences?.reduceMotion || false);
        
        setNotifyEmail(prof.notificationPreferences?.email ?? true);
        setNotifySms(prof.notificationPreferences?.sms ?? true);
        setNotifyInApp(prof.notificationPreferences?.inApp ?? true);
        setNotifyPush(prof.notificationPreferences?.push ?? false);

        // Auto-select the first active role assignment
        const activeAsg = data.assignments.find((a: RoleAssignment) => a.status === 'Active');
        if (activeAsg) {
          setActiveRole(activeAsg.roleCode);
          setActiveAssignment(activeAsg);
          if (onRoleChanged) {
            onRoleChanged(activeAsg.roleCode, activeAsg);
          }
        } else {
          // If no assignments (Learner / Parent), fallback to broad defaults
          if (prof.accountType === 'Learner') {
            setActiveRole('Learner');
          } else if (prof.accountType === 'Parent') {
            setActiveRole('Parent or Guardian');
          }
          setActiveAssignment(null);
        }

        // Fetch logs if the active role allows
        fetchLogs(uid, activeAsg?.assignmentId);
      } else {
        setMessage({ text: data.error || 'Failed to fetch user profile data', type: 'error' });
      }
    } catch (e) {
      console.error(e);
      setMessage({ text: 'Connectivity lost. Displaying offline memory state.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async (uid: string, asgId?: string) => {
    try {
      const url = `/api/audit-logs?userId=${uid}${asgId ? `&activeRoleAssignmentId=${asgId}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setAuditLogs(data.logs || []);
      } else {
        setAuditLogs([]); // No permission
      }
    } catch (err) {
      console.warn("Audit logs fetch failed:", err);
    }
  };

  // Perform secure role switch via server
  const handleRoleSwitch = async (asg: RoleAssignment) => {
    if (!profile) return;
    setMessage(null);

    // Guard: Block switches to non-active states (Expired or Disabled)
    if (asg.status !== 'Active') {
      setMessage({ 
        text: `Role switch blocked. Assignment is ${asg.status.toUpperCase()}. Access expired: ${new Date(asg.endDate).toLocaleDateString()}`, 
        type: 'error' 
      });
      return;
    }

    try {
      const res = await fetch('/api/roles/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile.uid,
          targetAssignmentId: asg.assignmentId
        })
      });
      const data = await res.json();
      if (res.ok) {
        setActiveRole(asg.roleCode);
        setActiveAssignment(asg);
        setMessage({ text: `Switched context to active role: ${asg.roleCode}`, type: 'success' });
        
        if (onRoleChanged) {
          onRoleChanged(asg.roleCode, asg);
        }

        // Re-evaluate logs with new assignment context permissions
        fetchLogs(profile.uid, asg.assignmentId);
      } else {
        setMessage({ text: data.error || 'Failed to switch active role.', type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Error executing server-side role switcher verification.', type: 'error' });
    }
  };

  // Handle personal profile update
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaveLoading(true);
    setMessage(null);

    // Prepare payload of ONLY the approved user-editable fields
    const payload = {
      preferredName,
      alternativeEmail,
      mobileNumber,
      alternativeNumber,
      preferredLanguage,
      additionalLanguages,
      accessibilityPreferences: {
        fontSize,
        contrast,
        screenReader,
        reduceMotion
      },
      notificationPreferences: {
        email: notifyEmail,
        sms: notifySms,
        inApp: notifyInApp,
        push: notifyPush
      }
    };

    try {
      const res = await fetch(`/api/profile/${profile.uid}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile);
        setMessage({ text: 'Profile preferences and contact fields updated on secure server ledger.', type: 'success' });
        // Refresh audit logs
        fetchLogs(profile.uid, activeAssignment?.assignmentId || undefined);
      } else {
        setMessage({ text: data.error || 'Update failed', type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Network write error. Saved to local offline sync database queue.', type: 'info' });
      setSyncQueueCount(prev => prev + 1);
    } finally {
      setSaveLoading(false);
    }
  };

  // Handle active session revocation
  const handleRevokeSession = async (sessionId: string) => {
    if (!profile) return;
    try {
      const res = await fetch('/api/sessions/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile.uid,
          sessionId
        })
      });
      if (res.ok) {
        setSessionsList(prev => prev.filter(s => s.sessionId !== sessionId));
        setMessage({ text: 'Session securely terminated on server. Client device was logged out.', type: 'success' });
        fetchLogs(profile.uid, activeAssignment?.assignmentId || undefined);
      }
    } catch (err) {
      setMessage({ text: 'Failed to revoke session. Sync issues.', type: 'error' });
    }
  };

  // Handle Email Verification trigger
  const handleVerifyEmail = async () => {
    if (!profile) return;
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: profile.uid })
      });
      if (res.ok) {
        setProfile(prev => prev ? { ...prev, verifiedEmail: true } : null);
        setMessage({ text: 'Your primary email is now marked as VERIFIED inside the central EMIS index.', type: 'success' });
        fetchLogs(profile.uid, activeAssignment?.assignmentId || undefined);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Password Reset request
  const handlePasswordReset = async () => {
    if (!profile) return;
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: profile.uid })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ text: data.message, type: 'success' });
        fetchLogs(profile.uid, activeAssignment?.assignmentId || undefined);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle MFA trigger
  const handleMfaToggle = async () => {
    if (!profile) return;
    const targetState = !profile.mfaEnrolled;
    try {
      const res = await fetch('/api/auth/mfa/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: profile.uid, enable: targetState })
      });
      if (res.ok) {
        setProfile(prev => prev ? { ...prev, mfaEnrolled: targetState } : null);
        setMessage({ 
          text: targetState ? 'MFA enrollment complete. TOTP seed is verified.' : 'MFA disabled. It is highly recommended to keep MFA active for DBE credentials.', 
          type: targetState ? 'success' : 'info' 
        });
        fetchLogs(profile.uid, activeAssignment?.assignmentId || undefined);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // POPIA Personal Data Extraction
  const handleExportDataRequest = async () => {
    if (!profile) return;
    setMessage({
      text: `POPIA Extraction Triggered: A secure encrypted package containing your entire EMIS portfolio metadata has been generated and dispatched to: ${profile.primaryEmail}`,
      type: 'success'
    });
    try {
      await fetch('/api/audit-logs/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile.uid,
          action: "POPIA_EXPORT",
          details: "Requested complete extraction of personal data records under POPIA Section 23",
          ip: "197.89.24.11",
          severity: "Info"
        })
      });
      fetchLogs(profile.uid, activeAssignment?.assignmentId || undefined);
    } catch (err) {
      console.error(err);
    }
  };

  // Offline simulation toggle
  const toggleOffline = () => {
    if (isOnline) {
      setIsOnline(false);
      setMessage({ text: 'System offline. Switched to offline synchronization cache.', type: 'error' });
    } else {
      setIsOnline(true);
      setMessage({ text: 'Connection restored. Syncing pending mutations with server...', type: 'success' });
      if (syncQueueCount > 0) {
        setIsSyncing(true);
        setTimeout(() => {
          setIsSyncing(false);
          setSyncQueueCount(0);
          setMessage({ text: 'Offline mutations successfully synced with central DBE database.', type: 'success' });
        }, 1500);
      }
    }
  };

  const addLanguage = () => {
    if (newAddLang && !additionalLanguages.includes(newAddLang)) {
      setAdditionalLanguages([...additionalLanguages, newAddLang]);
      setNewAddLang('');
    }
  };

  const removeLanguage = (lang: string) => {
    setAdditionalLanguages(additionalLanguages.filter(l => l !== lang));
  };

  const tabs = [
    { id: 'My Profile', icon: <User className="h-4 w-4" /> },
    { id: 'Contact Information', icon: <Phone className="h-4 w-4" /> },
    { id: 'Academic / Professional Info', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'Role Assignments', icon: <Fingerprint className="h-4 w-4" /> },
    { id: 'Notification Preferences', icon: <Mail className="h-4 w-4" /> },
    { id: 'Accessibility Preferences', icon: <Accessibility className="h-4 w-4" /> },
    { id: 'Language Preferences', icon: <Globe className="h-4 w-4" /> },
    { id: 'Security Settings', icon: <Shield className="h-4 w-4" /> },
    { id: 'Active Sessions', icon: <Laptop className="h-4 w-4" /> },
    { id: 'Login History', icon: <History className="h-4 w-4" /> },
    { id: 'Privacy & Data Requests', icon: <FileText className="h-4 w-4" /> },
    { id: 'Help and Support', icon: <HelpCircle className="h-4 w-4" /> }
  ];

  if (loading || !profile) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[500px]">
        <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin mb-4" />
        <p className="text-gray-400 font-mono text-sm">Authenticating session & loading secure profile data...</p>
      </div>
    );
  }

  // Active role permissions overview for visual check
  const permissions = ROLE_PERMISSION_MATRIX[activeRole] || [];

  return (
    <div className={`p-6 max-w-7xl mx-auto space-y-6 ${fontSize === 'large' ? 'text-lg' : fontSize === 'xlarge' ? 'text-xl' : 'text-sm'}`}>
      
      {/* 1. TOP SECURE BAR & IDENTITY DEMO SWITCHER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-mono text-gray-400">SECURE SHELL CONTEXT: EMIS-PROD-GP</span>
          </div>
          <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Shield className="h-5 w-5 text-indigo-400" />
            Stage 1 identity, Profile & Role Verification
          </h2>
        </div>
        
        {/* Mock Selector */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <label className="text-xs font-mono text-gray-400 flex items-center gap-1">
            <UserCheck className="h-3 w-3" /> Select Identity Context:
          </label>
          <select 
            value={selectedUid} 
            onChange={(e) => setSelectedUid(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full md:w-auto"
          >
            {mockUids.map(u => (
              <option key={u.uid} value={u.uid}>{u.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. OFFLINE / SYNC COMPONENT BAR */}
      <div className="flex flex-wrap items-center justify-between bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleOffline}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium font-mono border transition-all ${
              isOnline 
                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50 hover:bg-emerald-900/30' 
                : 'bg-rose-950/50 text-rose-400 border-rose-900/50 hover:bg-rose-900/40'
            }`}
          >
            {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            {isOnline ? 'Online (Realtime Live)' : 'Offline (Local Sync)'}
          </button>

          {syncQueueCount > 0 && (
            <div className="flex items-center gap-2 text-xs text-amber-400 font-mono">
              <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{syncQueueCount} pending changes queued offline</span>
            </div>
          )}
        </div>

        {/* Current Active Role Highlight */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">Active Scope Role</p>
            <p className="text-xs font-semibold text-indigo-400">{activeRole}</p>
          </div>
          <div className="bg-indigo-950 border border-indigo-900/50 rounded-lg p-1 px-3">
            <span className="text-xs font-mono text-indigo-300">
              {activeAssignment ? activeAssignment.organisationType.toUpperCase() : 'COMMUNITY'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. NOTIFICATION / STATUS POP */}
      {message && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 animate-fade-in ${
          message.type === 'success' 
            ? 'bg-emerald-950/30 border-emerald-900/40 text-emerald-400' 
            : message.type === 'error'
              ? 'bg-rose-950/30 border-rose-900/40 text-rose-400'
              : 'bg-slate-900 border-slate-800 text-slate-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertTriangle className="h-5 w-5 shrink-0" />}
          <div>
            <p className="text-xs font-semibold uppercase font-mono tracking-wider">
              {message.type === 'success' ? 'Transaction Complete' : 'System Notice'}
            </p>
            <p className="text-xs mt-0.5">{message.text}</p>
          </div>
        </div>
      )}

      {/* 4. MAIN TWO-COLUMN SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: NAVIGATION LIST (12 Sub-Tabs) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1 shadow-md">
            <p className="text-[10px] font-mono text-gray-500 uppercase px-3 py-1.5 tracking-wider">Identity Sections</p>
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === t.id 
                    ? 'bg-indigo-600 text-slate-50 shadow-md' 
                    : 'text-gray-400 hover:text-slate-100 hover:bg-slate-950'
                }`}
              >
                {t.icon}
                <span className="truncate">{t.id}</span>
              </button>
            ))}
          </div>

          {/* Role Permissions Box */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-xs font-mono">
            <h3 className="font-semibold text-slate-200 border-b border-slate-800 pb-1.5 flex items-center gap-1">
              <Key className="h-3.5 w-3.5 text-indigo-400" />
              Effective Permissions
            </h3>
            <p className="text-[10px] text-gray-500">
              Only authorized capabilities for <strong className="text-indigo-400">{activeRole}</strong>:
            </p>
            <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
              {permissions.map(p => (
                <div key={p} className="flex items-center gap-1.5 text-emerald-400">
                  <Check className="h-3 w-3" />
                  <span>{p}</span>
                </div>
              ))}
              {permissions.length === 0 && (
                <div className="text-gray-500">No explicit capabilities assigned.</div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: WORKSPACE CONTAINER */}
        <div className="lg:col-span-9 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-md min-h-[500px] flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-800 pb-4 mb-6">
              <h1 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
                {tabs.find(t => t.id === activeTab)?.icon}
                {activeTab}
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                Displaying real-time records matching central ledger parameters.
              </p>
            </div>

            {/* TAB CONTENT: MY PROFILE */}
            {activeTab === 'My Profile' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-950 p-6 rounded-xl border border-slate-800">
                  <img 
                    src={profile.profilePhotoReference || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'} 
                    alt="Profile Photo" 
                    className="h-24 w-24 rounded-full object-cover border-2 border-indigo-500/50 shadow-md"
                  />
                  <div className="text-center sm:text-left space-y-1">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <span className="text-xs bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-900/40 font-mono">
                        {profile.title}
                      </span>
                      <h2 className="text-lg font-bold text-slate-100">
                        {profile.firstName} {profile.middleNames} {profile.surname}
                      </h2>
                    </div>
                    <p className="text-xs text-gray-400">{profile.jobTitle || 'DBE Practitioner'}</p>
                    <p className="text-[10px] font-mono text-gray-500">UID: {profile.uid}</p>
                    
                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        profile.accountStatus === 'Active' 
                          ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/50' 
                          : 'bg-rose-950/50 text-rose-400 border border-rose-900/50'
                      }`}>
                        Account status: {profile.accountStatus}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-800">
                        Class: {profile.accountType}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form Fields: My Profile Details */}
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Preferred Name</label>
                      <input 
                        type="text" 
                        value={preferredName} 
                        onChange={(e) => setPreferredName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="Lindi"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-1">Job Title / Assignment</label>
                      <input 
                        type="text" 
                        value={profile.jobTitle} 
                        disabled
                        className="w-full bg-slate-950/50 border border-slate-800/50 text-gray-500 rounded-lg px-3 py-2 text-xs cursor-not-allowed"
                        title="Administrative field"
                      />
                    </div>
                  </div>

                  {/* Administrative Notice */}
                  <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg flex gap-2.5">
                    <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-gray-400 leading-relaxed">
                      Official administrative fields (Title, Name, Surname, Job Title, EMIS Scope) are locked to protect database integrity. Changes require authorized administrative routing via District EMIS officials.
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saveLoading}
                      className="bg-indigo-600 hover:bg-indigo-500 text-slate-50 text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      {saveLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
                      Update Profile Preferences
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB CONTENT: CONTACT INFORMATION */}
            {activeTab === 'Contact Information' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Primary Email Address (Official)</label>
                    <input 
                      type="email" 
                      value={profile.primaryEmail} 
                      disabled
                      className="w-full bg-slate-950/50 border border-slate-800/50 text-gray-500 rounded-lg px-3 py-2 text-xs cursor-not-allowed"
                      title="Locked field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Alternative Email</label>
                    <input 
                      type="email" 
                      value={alternativeEmail} 
                      onChange={(e) => setAlternativeEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Primary Mobile Number</label>
                    <input 
                      type="text" 
                      value={mobileNumber} 
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Alternative Number</label>
                    <input 
                      type="text" 
                      value={alternativeNumber} 
                      onChange={(e) => setAlternativeNumber(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saveLoading}
                    className="bg-indigo-600 hover:bg-indigo-500 text-slate-50 text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {saveLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
                    Save Contact Details
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: ACADEMIC / PROFESSIONAL INFO */}
            {activeTab === 'Academic / Professional Info' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">National References</p>
                    {profile.employeeNumber && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">PERSAL Number:</span>
                        <span className="text-slate-100 font-bold">{profile.employeeNumber}</span>
                      </div>
                    )}
                    {profile.learnerNumber && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">Learner ID:</span>
                        <span className="text-slate-100 font-bold">{profile.learnerNumber}</span>
                      </div>
                    )}
                    {profile.guardianReference && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">Guardian Reference:</span>
                        <span className="text-slate-100 font-bold">{profile.guardianReference}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-b border-slate-900 pb-1.5">
                      <span className="text-gray-400">Province Scope:</span>
                      <span className="text-slate-100 uppercase">{profile.provinceId || 'all'}</span>
                    </div>
                    {profile.districtId && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">District EMIS Unit:</span>
                        <span className="text-slate-100">{profile.districtId}</span>
                      </div>
                    )}
                    {profile.schoolId && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">School EMIS Number:</span>
                        <span className="text-slate-100 font-bold">{profile.schoolId}</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">Curriculum Allocations</p>
                    {profile.gradeAssignments && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">Assigned Grades:</span>
                        <span className="text-indigo-400">Grade {profile.gradeAssignments.join(', ')}</span>
                      </div>
                    )}
                    {profile.subjectAssignments && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">Syllabus Subjects:</span>
                        <span className="text-indigo-400">{profile.subjectAssignments.join(', ')}</span>
                      </div>
                    )}
                    {profile.classAssignments && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">Assigned Classes:</span>
                        <span className="text-slate-100">{profile.classAssignments.join(', ')}</span>
                      </div>
                    )}
                    {profile.parentToLearnerLinks && (
                      <div className="flex justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-gray-400">Linked Learners:</span>
                        <span className="text-slate-100">{profile.parentToLearnerLinks.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-indigo-950/20 border border-indigo-900/40 rounded-xl flex gap-3">
                  <Sliders className="h-5 w-5 text-indigo-400 shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-indigo-300">Class Allocation System</p>
                    <p className="text-gray-400 mt-1 leading-relaxed">
                      Syllabus curriculum maps and grade schedules are computed from the National Curriculum Assessment Policy Statement (CAPS). Modification of these scopes is handled exclusively at the school level by Principal or School Administrator profiles.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: ROLE ASSIGNMENTS */}
            {activeTab === 'Role Assignments' && (
              <div className="space-y-6">
                <p className="text-xs text-gray-400">
                  You are registered to hold the following organizational assignments. Select any active assignment below to switch context.
                </p>

                <div className="space-y-4">
                  {assignments.map(asg => {
                    const isCurrent = activeRole === asg.roleCode;
                    return (
                      <div 
                        key={asg.assignmentId}
                        className={`p-4 rounded-xl border transition-all ${
                          isCurrent 
                            ? 'bg-slate-950 border-indigo-500 shadow-md' 
                            : 'bg-slate-950/50 border-slate-800'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xs font-bold text-slate-100 font-mono">{asg.roleCode}</h3>
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                                asg.status === 'Active' 
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' 
                                  : asg.status === 'Expired'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-900/40'
                                    : 'bg-rose-950 text-rose-400 border border-rose-900/40'
                              }`}>
                                {asg.status.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1 font-mono">
                              {asg.organisationType} Scope: {asg.organisationId} | Validity: {new Date(asg.startDate).toLocaleDateString()} - {new Date(asg.endDate).toLocaleDateString()}
                            </p>
                            {asg.delegationReason && (
                              <p className="text-[10px] text-gray-500 mt-1 bg-slate-900 p-1.5 rounded border border-slate-800 font-sans">
                                <strong>Delegation Note:</strong> {asg.delegationReason} (By {asg.delegatedBy})
                              </p>
                            )}
                          </div>

                          <div className="shrink-0">
                            {isCurrent ? (
                              <span className="flex items-center gap-1.5 text-xs text-indigo-400 font-mono font-medium px-2 py-1 bg-indigo-950/40 border border-indigo-900/40 rounded-lg">
                                <Check className="h-3.5 w-3.5" />
                                Selected Context
                              </span>
                            ) : (
                              <button
                                onClick={() => handleRoleSwitch(asg)}
                                className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 text-xs font-mono font-medium px-3 py-1.5 rounded-lg transition-all"
                              >
                                Switch Role Context
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {assignments.length === 0 && (
                    <div className="text-center p-8 bg-slate-950 rounded-xl border border-slate-800">
                      <AlertCircle className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">No organizational role assignments registered to profile.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: NOTIFICATION PREFERENCES */}
            {activeTab === 'Notification Preferences' && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 divide-y divide-slate-800">
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Email Dispatch Alerts</p>
                      <p className="text-[10px] text-gray-500">Receive exam paper releases and moderation requests on verified emails.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={notifyEmail} 
                      onChange={(e) => setNotifyEmail(e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-800 bg-slate-900 rounded focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">SMS Verification Tokens</p>
                      <p className="text-[10px] text-gray-500">Receive secure reauthentication OTP dispatches on registered mobiles.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={notifySms} 
                      onChange={(e) => setNotifySms(e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-800 bg-slate-900 rounded focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">System In-App Alerts</p>
                      <p className="text-[10px] text-gray-500">Receive red flagged performance indicators and curriculum coverage updates in the app.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={notifyInApp} 
                      onChange={(e) => setNotifyInApp(e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-800 bg-slate-900 rounded focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Mobile Push Notifications</p>
                      <p className="text-[10px] text-gray-500">Direct notifications about syllabus progress and security warnings.</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={notifyPush} 
                      onChange={(e) => setNotifyPush(e.target.checked)}
                      className="h-4 w-4 text-indigo-600 border-slate-800 bg-slate-900 rounded focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-slate-50 text-xs font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    Save Notifications Configuration
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: ACCESSIBILITY PREFERENCES */}
            {activeTab === 'Accessibility Preferences' && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">Display Font Scaling (Local Workspace)</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['normal', 'large', 'xlarge'] as const).map(size => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setFontSize(size)}
                          className={`px-3 py-2 text-xs font-semibold font-mono rounded-lg border transition-all ${
                            fontSize === size 
                              ? 'bg-indigo-600 text-slate-50 border-indigo-500 shadow-md' 
                              : 'bg-slate-900 text-gray-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {size.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">Visual Contrast presets</label>
                    <div className="grid grid-cols-2 gap-3">
                      {(['normal', 'high'] as const).map(cnt => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setContrast(cnt)}
                          className={`px-3 py-2 text-xs font-semibold font-mono rounded-lg border transition-all ${
                            contrast === cnt 
                              ? 'bg-indigo-600 text-slate-50 border-indigo-500 shadow-md' 
                              : 'bg-slate-900 text-gray-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {cnt.toUpperCase()} CONTRAST
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-800">
                    <div className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-200">Screen Reader Optimization</p>
                        <p className="text-[10px] text-gray-500">Adjust layout landmarks for assistive screen-reading equipment.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={screenReader} 
                        onChange={(e) => setScreenReader(e.target.checked)}
                        className="h-4 w-4 text-indigo-600 border-slate-800 bg-slate-900 rounded focus:ring-indigo-500"
                      />
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-200">Reduce Animation Motion</p>
                        <p className="text-[10px] text-gray-500">Bypass sliding layout transitions to lower processing strain and visual fatigue.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={reduceMotion} 
                        onChange={(e) => setReduceMotion(e.target.checked)}
                        className="h-4 w-4 text-indigo-600 border-slate-800 bg-slate-900 rounded focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-slate-50 text-xs font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    Commit Accessibility Settings
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: LANGUAGE PREFERENCES */}
            {activeTab === 'Language Preferences' && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Preferred Working Language</label>
                    <select
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {['English', 'isiZulu', 'Sesotho', 'Afrikaans', 'Setswana', 'isiXhosa', 'Xitsonga'].map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">Additional Languages (Read/Write)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newAddLang}
                        onChange={(e) => setNewAddLang(e.target.value)}
                        placeholder="e.g. Sepedi"
                        className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 grow"
                      />
                      <button
                        type="button"
                        onClick={addLanguage}
                        className="bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                      {additionalLanguages.map(lang => (
                        <span key={lang} className="flex items-center gap-1 text-[10px] bg-slate-900 text-slate-300 px-2 py-1 rounded border border-slate-800 font-mono">
                          {lang}
                          <button 
                            type="button" 
                            onClick={() => removeLanguage(lang)}
                            className="text-rose-400 hover:text-rose-300 font-bold ml-1"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-slate-50 text-xs font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    Save Language Choices
                  </button>
                </div>
              </form>
            )}

            {/* TAB CONTENT: SECURITY SETTINGS */}
            {activeTab === 'Security Settings' && (
              <div className="space-y-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 font-sans">
                  
                  {/* Email verification block */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Email Address Verification</p>
                      <p className="text-[10px] text-gray-400">
                        {profile.verifiedEmail 
                          ? `Verified: ${profile.primaryEmail}` 
                          : `Verification pending for ${profile.primaryEmail}`}
                      </p>
                    </div>
                    {profile.verifiedEmail ? (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" /> Verified
                      </span>
                    ) : (
                      <button
                        onClick={handleVerifyEmail}
                        className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-900 text-indigo-300 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Verify Now
                      </button>
                    )}
                  </div>

                  {/* MFA Multi-Factor Block */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Multi-Factor Authentication (MFA)</p>
                      <p className="text-[10px] text-gray-400">
                        Protect system updates and score submissions via temporary TOTP mobile codes.
                      </p>
                    </div>
                    <button
                      onClick={handleMfaToggle}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                        profile.mfaEnrolled 
                          ? 'bg-rose-950/40 hover:bg-rose-950 border-rose-900 text-rose-300' 
                          : 'bg-emerald-950/40 hover:bg-emerald-950 border-emerald-900 text-emerald-300'
                      }`}
                    >
                      {profile.mfaEnrolled ? 'Disable MFA' : 'Enable TOTP MFA'}
                    </button>
                  </div>

                  {/* Password Reset */}
                  <div className="flex items-center justify-between pb-1">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Reset System Password</p>
                      <p className="text-[10px] text-gray-400">
                        Receive a cryptographically verified password change token. Last updated: {new Date(profile.lastPasswordChange).toLocaleDateString()}.
                      </p>
                    </div>
                    <button
                      onClick={handlePasswordReset}
                      className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                    >
                      Dispatch Reset
                    </button>
                  </div>
                </div>

                {/* Account status info card */}
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs font-mono">
                  <h4 className="font-semibold text-slate-300 flex items-center gap-1.5 text-xs">
                    <Sliders className="h-3.5 w-3.5 text-indigo-400" />
                    Security Event Summary
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span className="text-gray-500">MFA Status:</span>
                      <span className={profile.mfaEnrolled ? 'text-emerald-400' : 'text-amber-400'}>
                        {profile.mfaEnrolled ? 'Active (TOTP)' : 'Disabled'}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span className="text-gray-500">Active session count:</span>
                      <span className="text-indigo-400">{profile.activeSessionCount} sessions</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span className="text-gray-500">Permissions tier:</span>
                      <span className="text-slate-300 font-bold">EMIS-V{profile.permissionVersion}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span className="text-gray-500">Policy acceptance:</span>
                      <span className="text-slate-300">Terms {profile.termsAcceptanceVersion}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: ACTIVE SESSIONS */}
            {activeTab === 'Active Sessions' && (
              <div className="space-y-6">
                <p className="text-xs text-gray-400">
                  The following devices are currently logged in to your Spongein EMIS+ session credentials. You can revoke any active session to force a remote logout.
                </p>

                <div className="space-y-4">
                  {sessionsList.map(s => (
                    <div key={s.sessionId} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-start gap-3">
                        <Laptop className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-semibold text-slate-100 font-mono">{s.device}</h4>
                            {s.sessionId === 'sess_1' && (
                              <span className="text-[9px] bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.5 rounded uppercase font-mono">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                            IP: {s.ip} • Region: {s.location} • Ingestion: {new Date(s.loginTime).toLocaleDateString()} at {new Date(s.loginTime).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>

                      {s.sessionId !== 'sess_1' && (
                        <button
                          onClick={() => handleRevokeSession(s.sessionId)}
                          className="text-rose-400 hover:text-rose-300 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 hover:border-rose-900 text-[10px] font-mono px-2.5 py-1.5 rounded-lg transition-all"
                        >
                          Revoke Session
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: LOGIN HISTORY */}
            {activeTab === 'Login History' && (
              <div className="space-y-4">
                <p className="text-xs text-gray-400">
                  Audit trail records of recent login attempts to this account index over the last 30 days.
                </p>

                <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-mono">
                      <thead>
                        <tr className="bg-slate-900 text-gray-400 border-b border-slate-800">
                          <th className="p-3">Timestamp</th>
                          <th className="p-3">Outcome</th>
                          <th className="p-3">IP Address</th>
                          <th className="p-3">Device / Client</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 text-slate-300">
                        {historyList.map(h => (
                          <tr key={h.historyId} className="hover:bg-slate-900/30">
                            <td className="p-3">{new Date(h.timestamp).toLocaleString()}</td>
                            <td className="p-3">
                              {h.success ? (
                                <span className="text-emerald-400 flex items-center gap-1">
                                  <Check className="h-3 w-3" /> Success
                                </span>
                              ) : (
                                <span className="text-rose-400 flex flex-col">
                                  <span className="flex items-center gap-1 font-bold">× Blocked</span>
                                  <span className="text-[9px] text-gray-500 font-sans mt-0.5">{h.failureReason}</span>
                                </span>
                              )}
                            </td>
                            <td className="p-3">{h.ip}</td>
                            <td className="p-3 truncate max-w-xs" title={h.device}>{h.device}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: PRIVACY & DATA REQUESTS (POPIA) */}
            {activeTab === 'Privacy & Data Requests' && (
              <div className="space-y-6">
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex gap-3">
                  <FileText className="h-5 w-5 text-indigo-400 shrink-0" />
                  <div className="text-xs space-y-1">
                    <p className="font-semibold text-slate-200">POPIA Compliance Information</p>
                    <p className="text-gray-400 leading-relaxed">
                      Under the South African Protection of Personal Information Act (POPIA), Act No. 4 of 2013, you hold the right to inspect what personal information we collect, request correction, or request erasure.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                      <Download className="h-4 w-4 text-indigo-400" />
                      Section 23: Data Export
                    </h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed">
                      Download a comprehensive, machine-readable JSON archive file containing your entire academic, demographic, and session tracking logs from our servers.
                    </p>
                    <button
                      onClick={handleExportDataRequest}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 text-xs font-mono font-medium py-2 rounded-lg transition-all"
                    >
                      Request Portability Package
                    </button>
                  </div>

                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                      <Trash2 className="h-4 w-4 text-rose-500" />
                      Section 24: Record Erasure
                    </h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed">
                      Request permanent deletion of optional profile records. National curricular student summaries and PERSAL records must persist under statutory educational mandates.
                    </p>
                    <button
                      onClick={() => setMessage({ text: 'Erasure Request Registered: Subject to DBE evaluation within 14 working days.', type: 'info' })}
                      className="w-full bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 border border-rose-900/40 hover:border-rose-900 text-xs font-mono font-medium py-2 rounded-lg transition-all"
                    >
                      Initiate Deletion Inquest
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: HELP AND SUPPORT */}
            {activeTab === 'Help and Support' && (
              <div className="space-y-6">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 font-mono">
                    <HelpCircle className="h-4 w-4 text-indigo-400" />
                    DBE Support Desks & Knowledge Nodes
                  </h3>
                  <div className="divide-y divide-slate-900 text-xs">
                    <div className="py-2 flex justify-between">
                      <span className="text-gray-400">National EMIS Support:</span>
                      <span className="text-indigo-400">emis-support@dbe.gov.za</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-gray-400">District IT Helpdesk:</span>
                      <span className="text-indigo-400">ek-south-it@gauteng.gov.za</span>
                    </div>
                    <div className="py-2 flex justify-between">
                      <span className="text-gray-400">Spongein Corporate:</span>
                      <span className="text-indigo-400">support@spongein.co.za</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2">
                  <p className="font-semibold text-slate-300">Frequently Asked Questions</p>
                  <div className="space-y-1.5 leading-relaxed text-[11px] text-gray-400">
                    <p><strong>Q: Why is my other role marked as Expired?</strong></p>
                    <p className="pl-3 border-l border-slate-800">A: Specific duties (like invigilator appointments) feature strict, automated expiry dates mapped to school calendars.</p>
                    <p className="pt-2"><strong>Q: Why can't I edit my official surname or PERSAL number?</strong></p>
                    <p className="pl-3 border-l border-slate-800">A: To protect national curriculum and exam verification trails, official civil and work identifiers can only be modified through district validation offices.</p>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* FOOTER AUDIT EVENT OVERVIEW */}
          <div className="mt-8 pt-4 border-t border-slate-800 text-[10px] font-mono text-gray-500 flex flex-col sm:flex-row justify-between gap-2">
            <span>Last Successful Sync: 2026-06-25 15:19:36 UTC</span>
            <span className="flex items-center gap-1">
              <Server className="h-3 w-3 text-indigo-400" />
              Central Ledger Connection Stable
            </span>
          </div>

        </div>
      </div>

      {/* 5. IMMUTABLE SECURITY LEDGER VIEW (ONLY VISIBLE IF AUTHORIZED) */}
      {auditLogs.length > 0 && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-900 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-indigo-400 animate-pulse" />
              <div>
                <h3 className="text-sm font-semibold text-slate-100 font-mono">Immutable Security & Audit Ledger</h3>
                <p className="text-[10px] text-gray-500 font-sans">
                  Real-time tamper-proof dispatches recorded server-side for user <strong className="text-indigo-300">{profile.firstName} {profile.surname}</strong>
                </p>
              </div>
            </div>
            <span className="text-[10px] bg-indigo-950/50 text-indigo-300 border border-indigo-900 px-2 py-0.5 rounded font-mono uppercase">
              Class: Auditor View
            </span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-800">
            {auditLogs.map(log => (
              <div key={log.id} className="p-2.5 bg-slate-900/60 border border-slate-850 rounded-lg flex items-start gap-3 text-[10px] font-mono">
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  log.severity === 'Critical' 
                    ? 'bg-rose-950/50 text-rose-400 border border-rose-900/40' 
                    : log.severity === 'Warning'
                      ? 'bg-amber-950/50 text-amber-400 border border-amber-900/40'
                      : 'bg-slate-950 text-gray-400 border border-slate-850'
                }`}>
                  {log.severity.toUpperCase()}
                </span>
                
                <div className="grow space-y-0.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-indigo-300 font-bold">{log.action}</span>
                    <span className="text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-300 font-sans text-xs">{log.details}</p>
                  <p className="text-gray-500 text-[9px]">ID: {log.id} • IP: {log.ip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
