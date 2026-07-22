import React, { useState, useEffect } from 'react';
import { 
  Smartphone, User, Users, Heart, ClipboardCheck, Calendar, MessageSquare, 
  CheckCircle, XCircle, AlertCircle, Loader2, Plus, ArrowRight, ShieldCheck, 
  VolumeX, Volume2, Bookmark, BookOpen, Clock, RefreshCw, Send, Check
} from 'lucide-react';

interface ParentPortalProps {
  currentUserUid: string;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const ParentPortal: React.FC<ParentPortalProps> = ({
  currentUserUid,
  showFeedback
}) => {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [linkedLearners, setLinkedLearners] = useState<any[]>([]);
  const [learnersData, setLearnersData] = useState<any[]>([]);
  const [consents, setConsents] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [queries, setQueries] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  
  // Active state tab inside Parent Dashboard
  const [activeTab, setActiveTab] = useState<'dashboard' | 'profile' | 'linking' | 'communication' | 'consent'>('dashboard');
  const [selectedLearnerId, setSelectedLearnerId] = useState<string>('');

  // Online / Offline state simulation
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Form states
  const [linkLearnerId, setLinkLearnerId] = useState('');
  const [linkRelationship, setLinkRelationship] = useState('Mother');
  
  const [queryCategory, setQueryCategory] = useState('Academic Status');
  const [queryText, setQueryText] = useState('');

  const [appointmentTeacher, setAppointmentTeacher] = useState('Mrs. Lindiwe Cele');
  const [appointmentSubject, setAppointmentSubject] = useState('Mathematics');
  const [appointmentDate, setAppointmentDate] = useState('2026-07-03');
  const [appointmentTime, setAppointmentTime] = useState('15:00');
  const [appointmentNotes, setAppointmentNotes] = useState('');

  // Error and Unauthorised States
  const [errorState, setErrorState] = useState<string | null>(null);
  const [unauthorisedState, setUnauthorisedState] = useState<boolean>(false);

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadParentData = async () => {
    if (!currentUserUid) return;
    setLoading(true);
    setErrorState(null);
    setUnauthorisedState(false);

    try {
      // 1. Fetch Profile and Links
      const profileRes = await fetch(`/api/parent/profile`, {
        headers: { 'x-user-id': currentUserUid }
      });
      if (profileRes.status === 403 || profileRes.status === 401) {
        setUnauthorisedState(true);
        setLoading(false);
        return;
      }
      if (!profileRes.ok) {
        const errorData = await profileRes.json();
        throw new Error(errorData.error || 'Failed to load parent profile');
      }
      const profileData = await profileRes.json();
      setProfile(profileData.profile);
      setLinkedLearners(profileData.linkedLearners);

      // 2. Fetch Dashboard data for approved links
      const dashboardRes = await fetch(`/api/parent/dashboard-data`, {
        headers: { 'x-user-id': currentUserUid }
      });
      if (!dashboardRes.ok) {
        const errorData = await dashboardRes.json();
        throw new Error(errorData.error || 'Failed to load parent dashboard data');
      }
      const dashData = await dashboardRes.json();
      setLearnersData(dashData.learners);
      setConsents(dashData.consents);
      setAppointments(dashData.appointments);
      setQueries(dashData.queries);
      setNotices(dashData.notices);

      if (dashData.learners.length > 0) {
        setSelectedLearnerId(dashData.learners[0].learnerId);
      }
    } catch (err: any) {
      setErrorState(err.message);
      showFeedback(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParentData();
  }, [currentUserUid]);

  // Request Learner Link
  const handleRequestLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkLearnerId.trim()) {
      showFeedback('Please enter a valid Learner ID or ID Number.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/parent/request-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid
        },
        body: JSON.stringify({
          learnerId: linkLearnerId,
          relationship: linkRelationship
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit link request');
      
      showFeedback('Learner linking request submitted successfully! Pending school audit verification.', 'success');
      setLinkLearnerId('');
      loadParentData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Respond to Consent Request
  const handleConsentResponse = async (consentId: string, responseStatus: 'Approved' | 'Declined') => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/parent/respond-consent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid
        },
        body: JSON.stringify({
          consentId,
          response: responseStatus
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to register consent response');

      showFeedback(`Consent ${responseStatus.toLowerCase()} successfully and registered on school audit trail!`, 'success');
      loadParentData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Withdraw eligible consent
  const handleWithdrawConsent = async (consentId: string) => {
    handleConsentResponse(consentId, 'Declined');
  };

  // Submit Structured Query (safeguarded/moderated)
  const handleSubmitQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) {
      showFeedback('Please enter query description.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/parent/submit-query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid
        },
        body: JSON.stringify({
          category: queryCategory,
          text: queryText
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit query');

      showFeedback('Query successfully logged. School administration will reply shortly.', 'success');
      setQueryText('');
      loadParentData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Request Teacher Appointment
  const handleRequestAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const response = await fetch('/api/parent/request-appointment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid
        },
        body: JSON.stringify({
          teacherName: appointmentTeacher,
          subject: appointmentSubject,
          date: appointmentDate,
          time: appointmentTime,
          notes: appointmentNotes
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to request appointment');

      showFeedback('Appointment requested with teacher successfully!', 'success');
      setAppointmentNotes('');
      loadParentData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Acknowledge Notice
  const handleAcknowledgeNotice = async (noticeId: string) => {
    try {
      const response = await fetch('/api/parent/acknowledge-notice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid
        },
        body: JSON.stringify({ noticeId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to acknowledge notice');

      showFeedback('Notice acknowledged successfully!', 'success');
      loadParentData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  // Confirm Intervention Action
  const handleConfirmIntervention = async (interventionId: string) => {
    try {
      const response = await fetch('/api/parent/confirm-intervention', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid
        },
        body: JSON.stringify({ interventionId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to confirm intervention support');

      showFeedback('Thank you for confirming support! School academic team notified.', 'success');
      loadParentData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  // Helper: Find current active learner data
  const activeLearner = learnersData.find(l => l.learnerId === selectedLearnerId);

  // --- RENDERING STATES ---

  // Unauthorised state
  if (unauthorisedState) {
    return (
      <div className="p-8 text-center bg-[#151414] border border-red-500/20 rounded-3xl max-w-xl mx-auto my-12 space-y-4 shadow-xl">
        <XCircle className="h-16 w-16 text-red-500 mx-auto" />
        <h2 className="text-xl font-extrabold text-white">Unauthorised Access Denied</h2>
        <p className="text-sm text-[#AAA6A6]">
          This workspace is exclusively restricted to verified Parents or Guardians. Your active credentials or assignment parameters do not permit access to this module.
        </p>
        <div className="pt-4">
          <p className="text-[11px] text-[#706C6C]">
            Required Role: Parent or Guardian • POPIA Data Protection Shield Active
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (errorState) {
    return (
      <div className="p-8 text-center bg-[#151414] border border-[#2A2727] rounded-3xl max-w-xl mx-auto my-12 space-y-4">
        <AlertCircle className="h-16 w-16 text-[#E92B2A] mx-auto" />
        <h2 className="text-xl font-extrabold text-white">Data Fetch Sync Timeout</h2>
        <p className="text-sm text-[#AAA6A6]">{errorState}</p>
        <button 
          onClick={loadParentData}
          className="px-4 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-extrabold rounded-xl transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  // Loading State
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-12 w-12 text-[#E92B2A] animate-spin" />
        <span className="text-sm text-[#AAA6A6] font-mono">Synchronizing Secure Guardian Sync Feed...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Offline Alert Bar */}
      {!isOnline && (
        <div className="bg-amber-950/40 border border-amber-500/30 p-3.5 rounded-xl flex items-center gap-3 text-amber-500">
          <AlertCircle className="h-5 w-5 animate-pulse" />
          <div className="text-xs">
            <strong className="block text-white">Offline Synced Mode</strong>
            Currently running on local cached records. Changes will be queued and transmitted when network restructures.
          </div>
        </div>
      )}

      {/* Header and profile overview card */}
      <div className="p-6 bg-gradient-to-r from-[#E92B2A]/10 via-[#151414] to-[#151414] border border-[#2A2727] rounded-3xl flex flex-wrap justify-between items-center gap-6 shadow-md">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-red-950 text-white border-2 border-red-500/30 rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner">
            {profile?.firstName[0]}{profile?.surname[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">{profile?.firstName} {profile?.surname}</h2>
              <span className="bg-[#E92B2A]/20 text-[#FF3B3A] text-[9px] px-2 py-0.5 rounded-full font-black tracking-widest uppercase">Verified Guardian</span>
            </div>
            <p className="text-xs text-[#AAA6A6] mt-1 font-mono">Reference: {profile?.guardianReference} • Language: {profile?.preferredLanguage}</p>
          </div>
        </div>

        {/* Sync Status Info */}
        <div className="bg-[#151414]/90 border border-[#2A2727] p-3 rounded-2xl flex gap-3 items-center">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <div className="text-right">
            <span className="text-[10px] text-emerald-400 font-bold block">Secure Sandbox Access</span>
            <span className="text-[9px] text-[#706C6C] block">POPIA Compliant Isolation</span>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#201E1E] pb-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'dashboard' 
              ? 'bg-[#E92B2A] text-white' 
              : 'text-[#AAA6A6] hover:text-white hover:bg-[#151414]'
          }`}
        >
          Learner Dashboard
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'profile' 
              ? 'bg-[#E92B2A] text-white' 
              : 'text-[#AAA6A6] hover:text-white hover:bg-[#151414]'
          }`}
        >
          My Guardian Profile
        </button>
        <button
          onClick={() => setActiveTab('linking')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'linking' 
              ? 'bg-[#E92B2A] text-white' 
              : 'text-[#AAA6A6] hover:text-white hover:bg-[#151414]'
          }`}
        >
          Learner Linking & Roster
        </button>
        <button
          onClick={() => setActiveTab('consent')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'consent' 
              ? 'bg-[#E92B2A] text-white' 
              : 'text-[#AAA6A6] hover:text-white hover:bg-[#151414]'
          }`}
        >
          Forms & Consents ({consents.filter(c => c.status === 'Pending').length})
        </button>
        <button
          onClick={() => setActiveTab('communication')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'communication' 
              ? 'bg-[#E92B2A] text-white' 
              : 'text-[#AAA6A6] hover:text-white hover:bg-[#151414]'
          }`}
        >
          Communication & Support
        </button>
      </div>

      {/* ==============================================
          TAB: DASHBOARD
          ============================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Child Switcher banner */}
          <div className="p-3.5 bg-[#151414] border border-[#2A2727] rounded-2xl flex flex-wrap justify-between items-center gap-3">
            <span className="text-xs text-[#AAA6A6] font-bold">Select student record to view:</span>
            <div className="flex gap-2">
              {learnersData.map(l => (
                <button
                  key={l.learnerId}
                  onClick={() => setSelectedLearnerId(l.learnerId)}
                  className={`px-3 py-1.5 text-xs font-extrabold rounded-xl border transition-all ${
                    selectedLearnerId === l.learnerId
                      ? 'bg-red-950 text-red-400 border-red-500/30'
                      : 'bg-[#201E1E] text-[#AAA6A6] border-transparent hover:bg-[#2A2727]'
                  }`}
                >
                  {l.name} ({l.grade})
                </button>
              ))}
            </div>
          </div>

          {learnersData.length === 0 ? (
            <div className="p-12 text-center bg-[#151414] border border-dashed border-[#2A2727] rounded-3xl space-y-4">
              <Users className="h-12 w-12 text-[#706C6C] mx-auto" />
              <h3 className="text-base font-extrabold text-white">No Connected Learner Records</h3>
              <p className="text-xs text-[#AAA6A6] max-w-sm mx-auto">
                You currently do not have any approved learners linked to your profile. Please complete the linking request with the student's registered EMIS ID or ID Number.
              </p>
              <button 
                onClick={() => setActiveTab('linking')}
                className="px-4 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-extrabold text-xs rounded-xl flex items-center gap-2 mx-auto"
              >
                <Plus className="h-4 w-4" /> Go to Learner Linking
              </button>
            </div>
          ) : !activeLearner ? (
            <div className="p-12 text-center bg-[#151414] border border-[#2A2727] rounded-3xl">
              <p className="text-xs text-[#AAA6A6]">No active learner details selected.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Academic Progress & Marks */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Academic Progress Summary */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="flex justify-between items-center border-b border-[#201E1E] pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Verified Academic Record</h3>
                      <p className="text-[10px] text-[#AAA6A6]">Only verified, finalized & published national curriculum results displayed.</p>
                    </div>
                    <span className="text-[10px] bg-emerald-950 text-emerald-400 font-bold px-2 py-0.5 rounded font-mono">Official</span>
                  </div>

                  {/* Published Marks list */}
                  <div className="divide-y divide-[#201E1E]">
                    {activeLearner.publishedResults.map((pr: any, i: number) => (
                      <div key={i} className="py-3 flex justify-between items-center">
                        <div>
                          <span className="text-xs text-[#FAFAFA] font-bold block">{pr.subject}</span>
                          <span className="text-[9px] text-[#706C6C] font-mono">Published {new Date(pr.publishedDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className={`font-black text-sm ${
                            pr.mark >= 50 ? 'text-emerald-400' : 'text-[#E92B2A]'
                          }`}>
                            {pr.mark}%
                          </span>
                          <span className="text-[9px] text-[#706C6C]">({pr.mark >= 50 ? 'Pass' : 'At-Risk'})</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-[11px] text-[#AAA6A6]">
                    <span>Spongein Study Streak Points:</span>
                    <strong className="text-white font-mono">{activeLearner.spongeinPoints} XP 🔥</strong>
                  </div>
                </div>

                {/* Upcoming Assessments Schedule */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-extrabold text-white">Upcoming CAPS Assessment Schedule</h3>
                  
                  {activeLearner.upcomingAssessments.length === 0 ? (
                    <p className="text-xs text-[#706C6C]">No upcoming controlled assessments on the roster.</p>
                  ) : (
                    <div className="space-y-2">
                      {activeLearner.upcomingAssessments.map((ua: any, i: number) => (
                        <div key={i} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl flex justify-between items-center">
                          <div>
                            <span className="font-bold text-[#FAFAFA] block text-xs">{ua.taskName}</span>
                            <span className="text-[10px] text-[#AAA6A6]">{ua.subject}</span>
                          </div>
                          <span className="text-xs text-[#FAFAFA] font-mono font-bold bg-[#151414] px-2.5 py-1 rounded border border-[#2A2727]">
                            {ua.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Teacher Approved Feedback */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-extrabold text-white">Educator Remarks & Feedback</h3>
                    <span className="text-[9px] bg-[#201E1E] px-2 py-0.5 rounded text-[#AAA6A6]">Moderated</span>
                  </div>

                  <div className="space-y-3">
                    {activeLearner.feedback.map((fb: any, i: number) => (
                      <div key={i} className="p-4 bg-red-950/10 border border-red-500/10 rounded-xl space-y-2">
                        <div className="flex justify-between text-[10px] text-[#AAA6A6]">
                          <strong className="text-white">{fb.teacherName}</strong>
                          <span className="font-mono">{fb.date}</span>
                        </div>
                        <p className="text-xs text-[#AAA6A6] italic">"{fb.content}"</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Attendance & Action plans */}
              <div className="space-y-6">
                
                {/* Attendance Summary Panel */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-5 space-y-4 shadow-sm">
                  <h3 className="text-sm font-extrabold text-white">Daily Attendance Monitor</h3>
                  
                  <div className="flex justify-between items-center py-2">
                    <span className="text-xs text-[#AAA6A6]">Current Term Rate:</span>
                    <strong className={`font-mono text-lg ${
                      activeLearner.attendanceSummary.rate >= 90 ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {activeLearner.attendanceSummary.rate}%
                    </strong>
                  </div>

                  {/* Attendance visual bar */}
                  <div className="h-2 w-full bg-[#201E1E] rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${
                        activeLearner.attendanceSummary.rate >= 90 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${activeLearner.attendanceSummary.rate}%` }}
                    ></div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center pt-2">
                    <div className="bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                      <span className="text-[9px] text-[#706C6C] block uppercase font-bold">Present Days</span>
                      <span className="font-mono text-white text-xs font-bold">{activeLearner.attendanceSummary.presentDays}</span>
                    </div>
                    <div className="bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                      <span className="text-[9px] text-[#706C6C] block uppercase font-bold">Absent Days</span>
                      <span className="font-mono text-white text-xs font-bold text-[#E92B2A]">{activeLearner.attendanceSummary.absentDays}</span>
                    </div>
                  </div>

                  {/* Warnings */}
                  {activeLearner.attendanceSummary.alerts.map((al: string, i: number) => (
                    <div key={i} className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl flex items-start gap-2.5">
                      <AlertCircle className="h-4 w-4 text-[#E92B2A] shrink-0 mt-0.5" />
                      <span className="text-[11px] text-[#AAA6A6]">{al}</span>
                    </div>
                  ))}
                </div>

                {/* Remedials & Interventions */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-extrabold text-white">Required Intervention Action Plans</h3>
                  
                  {activeLearner.interventions.length === 0 ? (
                    <div className="text-center py-4 bg-[#201E1E]/50 rounded-xl text-xs text-[#706C6C]">
                      No current urgent intervention requests pending.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeLearner.interventions.map((int: any) => (
                        <div key={int.id} className="p-3 bg-[#201E1E] border border-[#2A2727] rounded-xl space-y-2">
                          <span className="text-[9px] bg-red-950 text-red-500 font-extrabold tracking-wider px-2 py-0.5 rounded uppercase">
                            Action Required
                          </span>
                          <p className="text-xs text-[#FAFAFA] font-bold">{int.action}</p>
                          <div className="flex justify-between items-center text-[10px] text-[#AAA6A6] pt-1">
                            <span>By: {int.assignedBy}</span>
                            <button
                              onClick={() => handleConfirmIntervention(int.id)}
                              className="text-[#2196F3] hover:underline font-bold"
                            >
                              Confirm Support
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assigned Learning Support */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-extrabold text-white">Spongein Digital Learning Support</h3>
                  <div className="space-y-2">
                    {activeLearner.supportModules.map((sm: any, i: number) => (
                      <div key={i} className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between border border-[#2A2727]">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-[#E92B2A]" />
                          <span className="text-xs text-[#FAFAFA]">{sm.title}</span>
                        </div>
                        <span className="text-[10px] bg-red-950 text-[#FF3B3A] font-bold px-1.5 py-0.5 rounded">
                          +{sm.pointsReward} XP
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}
        </div>
      )}

      {/* ==============================================
          TAB: PROFILE
          ============================================== */}
      {activeTab === 'profile' && (
        <div className="bg-[#151414] border border-[#2A2727] rounded-2xl p-6 space-y-6 max-w-2xl mx-auto">
          <h3 className="text-base font-extrabold text-white">POPIA Protected Guardian Profile</h3>
          <p className="text-xs text-[#AAA6A6]">
            Under South African Protection of Personal Information Act (POPIA) directives, your private guardian details are stored in tenant-isolated encrypted states and can never be inspected by other parents, educators or unapproved staff.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">First Name</span>
              <div className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs text-white">
                {profile?.firstName}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Surname</span>
              <div className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs text-white">
                {profile?.surname}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Preferred Name</span>
              <div className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs text-white">
                {profile?.preferredName}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Guardian ID / Reference</span>
              <div className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs text-white font-mono">
                {profile?.guardianReference}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Verified Email Address</span>
              <div className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs text-white flex justify-between items-center">
                <span>{profile?.primaryEmail}</span>
                {profile?.verifiedEmail && <span className="text-emerald-400 font-mono text-[9px] uppercase font-bold bg-emerald-950/50 px-1.5 py-0.5 rounded">Verified</span>}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Verified Mobile Number</span>
              <div className="p-2.5 bg-[#201E1E] rounded-xl border border-[#2A2727] text-xs text-white flex justify-between items-center">
                <span>{profile?.mobileNumber}</span>
                <span className="text-emerald-400 font-mono text-[9px] uppercase font-bold bg-emerald-950/50 px-1.5 py-0.5 rounded">SMS Loop Verified</span>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="border-t border-[#201E1E] pt-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Communication Preferences</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#AAA6A6]">Email notifications:</span>
                <span className="font-bold text-white">{profile?.notificationPreferences?.email ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#AAA6A6]">SMS Attendance Alerts:</span>
                <span className="font-bold text-white">{profile?.notificationPreferences?.sms ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#AAA6A6]">In-App notifications:</span>
                <span className="font-bold text-white">{profile?.notificationPreferences?.inApp ? 'Enabled' : 'Disabled'}</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ==============================================
          TAB: LINKING
          ============================================== */}
      {activeTab === 'linking' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Form: Request Link */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-extrabold text-white">Create Learner Linking Request</h3>
            <p className="text-xs text-[#AAA6A6]">
              To protect student confidentiality, please provide the registered CAPS candidate ID or National Student Number, declare your relationship, and sign.
            </p>

            <form onSubmit={handleRequestLink} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="learnerIdInput">Learner ID or ID Number</label>
                <input
                  id="learnerIdInput"
                  type="text"
                  placeholder="e.g. lrn_lungelo or 1104120934081"
                  value={linkLearnerId}
                  onChange={(e) => setLinkLearnerId(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="relationshipInput">Declared Relationship</label>
                <select
                  id="relationshipInput"
                  value={linkRelationship}
                  onChange={(e) => setLinkRelationship(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                >
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Legal Guardian">Legal Guardian</option>
                  <option value="Sponsor">Sponsor</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full bg-[#E92B2A] hover:bg-[#FF3B3A] text-white py-2 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Submit Request
              </button>
            </form>
          </div>

          {/* Table of requests / current links */}
          <div className="md:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-extrabold text-white">Active and Pending Learner Roster</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#201E1E] text-[10px] text-[#706C6C] font-bold uppercase tracking-wider">
                    <th className="pb-2">Learner</th>
                    <th className="pb-2">Relationship</th>
                    <th className="pb-2">Dates</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#201E1E]">
                  {linkedLearners.map(link => (
                    <tr key={link.id} className="text-xs">
                      <td className="py-3">
                        <span className="font-extrabold text-white block">{link.learnerName}</span>
                        <span className="text-[9px] text-[#AAA6A6] font-mono">{link.learnerId}</span>
                      </td>
                      <td className="py-3 text-[#AAA6A6]">{link.relationship}</td>
                      <td className="py-3 text-[10px] text-[#AAA6A6] font-mono">
                        <div>Start: {new Date(link.startDate).toLocaleDateString()}</div>
                        <div>End: {new Date(link.endDate).toLocaleDateString()}</div>
                      </td>
                      <td className="py-3">
                        <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                          link.status === 'Approved' 
                            ? 'bg-emerald-950 text-emerald-400' 
                            : link.status === 'Revoked'
                            ? 'bg-red-950 text-[#E92B2A]'
                            : 'bg-[#201E1E] text-amber-500'
                        }`}>
                          {link.status}
                        </span>
                        <span className="block text-[8px] text-[#706C6C] mt-1 italic">{link.verifiedIdStatus}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* ==============================================
          TAB: CONSENTS & FORMS
          ============================================== */}
      {activeTab === 'consent' && (
        <div className="space-y-6">
          <div className="p-4 bg-gradient-to-r from-red-950/20 to-[#151414] border border-red-500/10 rounded-2xl">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#E92B2A]" />
              Official Consent Form Submissions
            </h3>
            <p className="text-xs text-[#AAA6A6] mt-1">
              Approve, decline, or withdraw your consent response for school activities and CAPS-aligned remedial bootcamps below. All actions are securely logged in the EMIS Audit trace.
            </p>
          </div>

          <div className="space-y-4">
            {consents.map(cr => (
              <div key={cr.id} className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl flex flex-wrap justify-between items-start gap-4">
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#201E1E] text-[#AAA6A6] text-[9px] font-mono px-2 py-0.5 rounded font-bold">
                      {cr.category}
                    </span>
                    <span className="text-[9px] text-amber-500 font-mono">Deadline: {cr.deadline}</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-white">{cr.title}</h4>
                  <p className="text-xs text-[#AAA6A6]">{cr.description}</p>

                  {cr.dateUpdated && (
                    <span className="text-[9px] text-[#706C6C] block font-mono">Registered Response Timestamp: {new Date(cr.dateUpdated).toLocaleString()}</span>
                  )}
                </div>

                <div className="flex flex-col gap-2 min-w-[150px]">
                  <div className="flex justify-between items-center text-xs pb-1.5 border-b border-[#201E1E]">
                    <span className="text-[#AAA6A6]">Status:</span>
                    <span className={`font-bold uppercase text-[10px] ${
                      cr.status === 'Approved' ? 'text-emerald-400' : cr.status === 'Declined' ? 'text-[#E92B2A]' : 'text-amber-500'
                    }`}>{cr.status}</span>
                  </div>

                  {cr.status === 'Pending' ? (
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handleConsentResponse(cr.id, 'Approved')}
                        className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold text-[10px] py-1.5 rounded-lg transition-all"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleConsentResponse(cr.id, 'Declined')}
                        className="flex-1 bg-red-950 text-[#E92B2A] border border-red-500/20 hover:bg-red-900/40 font-extrabold text-[10px] py-1.5 rounded-lg transition-all"
                      >
                        Decline
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleWithdrawConsent(cr.id)}
                      className="w-full bg-[#201E1E] hover:bg-[#2A2727] text-white border border-[#2A2727] font-extrabold text-[10px] py-1.5 rounded-lg transition-all"
                    >
                      Withdraw Consent
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ==============================================
          TAB: COMMUNICATION & SUPPORT
          ============================================== */}
      {activeTab === 'communication' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* School Notices and Announcements */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[#E92B2A]" />
                School Notices & Announcements
              </h3>

              <div className="space-y-4">
                {notices.map(notice => (
                  <div key={notice.id} className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-[#AAA6A6] font-mono">{new Date(notice.datePublished).toLocaleDateString()}</span>
                      {notice.acknowledged ? (
                        <span className="text-emerald-400 font-bold text-[9px] flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" /> Acknowledged
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAcknowledgeNotice(notice.id)}
                          className="text-[#2196F3] text-[10px] font-extrabold hover:underline"
                        >
                          Mark as Read / Acknowledge
                        </button>
                      )}
                    </div>
                    <h4 className="text-xs font-black text-white">{notice.title}</h4>
                    <p className="text-xs text-[#AAA6A6]">{notice.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Teacher Appointment Request Form */}
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <h3 className="text-sm font-extrabold text-white">Request Teacher Consultation Appointment</h3>
              
              <form onSubmit={handleRequestAppointment} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="appointmentTeacherSelect">Select Teacher</label>
                    <select
                      id="appointmentTeacherSelect"
                      value={appointmentTeacher}
                      onChange={(e) => setAppointmentTeacher(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                    >
                      <option value="Mrs. Lindiwe Cele">Mrs. Lindiwe Cele (Mathematics)</option>
                      <option value="Mr. Sipho Ndlovu">Mr. Sipho Ndlovu (Deputy)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="appointmentSubjectSelect">Subject Area</label>
                    <select
                      id="appointmentSubjectSelect"
                      value={appointmentSubject}
                      onChange={(e) => setAppointmentSubject(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                    >
                      <option value="Mathematics">Mathematics</option>
                      <option value="Physical Sciences">Physical Sciences</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="appointmentDateInput">Date</label>
                    <input
                      id="appointmentDateInput"
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="appointmentTimeInput">Time</label>
                    <input
                      id="appointmentTimeInput"
                      type="time"
                      value={appointmentTime}
                      onChange={(e) => setAppointmentTime(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="appointmentNotesInput">Brief Meeting Agenda (Purpose)</label>
                  <textarea
                    id="appointmentNotesInput"
                    rows={2}
                    placeholder="e.g. Review mid-term study strategy and exam score improvement."
                    value={appointmentNotes}
                    onChange={(e) => setAppointmentNotes(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A] resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#E92B2A] hover:bg-[#FF3B3A] text-white py-2 font-extrabold text-xs rounded-xl transition-all"
                >
                  Send Consultation Request
                </button>
              </form>

              {/* Current Appointment status */}
              {appointments.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#201E1E]">
                  <span className="text-[10px] text-[#706C6C] font-bold uppercase">Requested Consultations</span>
                  {appointments.map(app => (
                    <div key={app.id} className="p-3 bg-[#201E1E]/50 border border-[#2A2727] rounded-xl flex justify-between items-center">
                      <div>
                        <span className="font-bold text-[#FAFAFA] text-xs block">{app.teacherName}</span>
                        <span className="text-[10px] text-[#AAA6A6]">{app.subject} • {app.date} {app.time}</span>
                      </div>
                      <span className={`text-[10px] font-bold ${
                        app.status === 'Confirmed' ? 'text-emerald-400' : 'text-amber-500'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

          {/* Structured moderation queries / support requests */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#E92B2A]" />
              Structured Queries (Support)
            </h3>
            <p className="text-xs text-[#AAA6A6]">
              Submit formal administrative or syllabus queries. direct unrestricted messaging is disabled for safeguarding compliance.
            </p>

            <form onSubmit={handleSubmitQuery} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="queryCategorySelect">Query Category</label>
                <select
                  id="queryCategorySelect"
                  value={queryCategory}
                  onChange={(e) => setQueryCategory(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A]"
                >
                  <option value="Academic Status">Academic Status</option>
                  <option value="Attendance Register">Attendance Register</option>
                  <option value="Consent Form Enquiry">Consent Form Enquiry</option>
                  <option value="Spongein Technical Issue">Spongein Technical Issue</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] font-bold block" htmlFor="queryTextInput">Detailed Inquiry</label>
                <textarea
                  id="queryTextInput"
                  rows={4}
                  placeholder="Explain your query clearly..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white outline-none focus:border-[#E92B2A] resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-red-950 text-red-400 border border-red-500/20 hover:bg-red-900/40 py-2 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Send className="h-3.5 w-3.5" /> Submit Query
              </button>
            </form>

            {/* Queries List */}
            {queries.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#201E1E]">
                <span className="text-[10px] text-[#706C6C] font-bold uppercase">Recent Query History</span>
                {queries.map(q => (
                  <div key={q.id} className="p-3 bg-[#201E1E]/50 border border-[#2A2727] rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-extrabold text-white">{q.category}</span>
                      <span className={`font-bold uppercase ${
                        q.status === 'Resolved' ? 'text-emerald-400' : 'text-amber-500'
                      }`}>{q.status}</span>
                    </div>
                    <p className="text-[11px] text-[#AAA6A6]">Q: {q.text}</p>
                    {q.reply && (
                      <div className="p-2 bg-[#151414] rounded-lg border border-[#2A2727] text-[10px] text-[#AAA6A6]">
                        <strong className="text-white block mb-0.5">Response:</strong>
                        {q.reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
