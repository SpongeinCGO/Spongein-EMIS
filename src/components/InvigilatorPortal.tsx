import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Clipboard, UserCheck, Clock, AlertOctagon, ListTodo, 
  PlusCircle, BookOpen, Send, Lock, ChevronRight, CheckCircle, 
  HelpCircle, Wifi, Users, Loader2, AlertTriangle, Key
} from 'lucide-react';

interface InvigilatorPortalProps {
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const InvigilatorPortal: React.FC<InvigilatorPortalProps> = ({
  currentUserUid,
  getHeaderAssignmentId,
  showFeedback
}) => {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [candidates, setCandidates] = useState<any[]>([]);
  
  // Forms
  const [incidentType, setIncidentType] = useState('Cheating');
  const [incidentDesc, setIncidentDesc] = useState('');
  const [scriptCount, setScriptCount] = useState('');
  const [handoverTo, setHandoverTo] = useState('usr_school_principal'); // Default to Principal
  
  // Active custody receipt
  const [custodyEvent, setCustodyEvent] = useState<any>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/invigilator/sessions`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch sessions');
      
      setProfile(data.profile);
      setSessions(data.sessions);
      
      if (data.sessions.length > 0 && !selectedSessionId) {
        setSelectedSessionId(data.sessions[0].id);
      }
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadCandidates = async (sessId: string) => {
    if (!sessId) return;
    try {
      const response = await fetch(`/api/invigilator/candidates?sessionId=${sessId}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch candidates');
      setCandidates(data.candidates);
    } catch (err: any) {
      showFeedback(err.message, 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUserUid, getHeaderAssignmentId]);

  useEffect(() => {
    if (selectedSessionId) {
      loadCandidates(selectedSessionId);
      // Reset receipt on session change
      setCustodyEvent(null);
    }
  }, [selectedSessionId]);

  const handleUpdateAttendance = async (candidateId: string, status: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/invigilator/candidate-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          sessionId: selectedSessionId,
          candidateId,
          status
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update attendance');
      
      showFeedback(`Attendance updated to ${status}.`, 'success');
      loadCandidates(selectedSessionId);
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentDesc.trim()) {
      showFeedback('Incident description cannot be empty.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/invigilator/incident', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          sessionId: selectedSessionId,
          incidentType,
          description: incidentDesc
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to log incident');
      
      showFeedback('Incident report logged and submitted to secure database.', 'success');
      setIncidentDesc('');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    const count = parseInt(scriptCount);
    if (isNaN(count) || count < 0) {
      showFeedback('Please enter a valid non-negative script count.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/invigilator/handover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          sessionId: selectedSessionId,
          scriptCount: count,
          handoverTo
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to commit handover');
      
      showFeedback('Immutable Chain-of-Custody event successfully generated.', 'success');
      setCustodyEvent(data.custodyEvent);
      setScriptCount('');
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVenueCloseOut = async () => {
    if (!window.confirm('Are you sure you want to close out this examination venue? This action is irreversible.')) {
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/invigilator/venue-closeout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          sessionId: selectedSessionId
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to close out venue');
      
      showFeedback('Venue close-out confirmed and logged in compliance audits.', 'success');
      loadData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const activeSession = sessions.find(s => s.id === selectedSessionId);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <span className="text-xs text-[#AAA6A6] font-mono">Verifying authorization and pulling assigned examination rosters...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ⚠️ STRICT RESTRICTIONS WARNING BOX */}
      <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl flex items-start gap-3">
        <AlertOctagon className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <span className="font-extrabold text-white uppercase block tracking-wider text-[10px]">Strict Invigilator Authorization Notice (POPIA / DBE Compliant)</span>
          <p className="text-[#AAA6A6] leading-relaxed">
            As a licensed Exam Invigilator, you have strict limited-purpose access. You are forbidden from viewing learner academic history, official parent credentials, other examination school blocks, or marking memoranda. All operations, handovers, and attendance actions are cryptographically signed and logged for audit verification.
          </p>
        </div>
      </div>

      {/* TWO COLUMN GRID: LEFT Profile & Sessions | RIGHT active controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 4 Cols: Profile & Session Select */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Profile Card */}
          {profile && (
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#2A2727]">
                <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20">
                  <ShieldCheck className="h-4 w-4 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">Invigilator Profile</h3>
                  <span className="text-[10px] text-red-400 font-mono">License Approved</span>
                </div>
              </div>

              <div className="space-y-2.5 text-[11px] font-mono text-[#AAA6A6]">
                <div className="flex justify-between">
                  <span>School:</span>
                  <span className="text-white text-right font-sans font-bold">{profile.schoolName}</span>
                </div>
                <div className="flex justify-between">
                  <span>ID Number:</span>
                  <span className="text-white font-bold">{profile.invigilatorNo}</span>
                </div>
                <div className="flex justify-between">
                  <span>Venue Assignment:</span>
                  <span className="text-white font-bold text-right font-sans">{profile.venueAssignment}</span>
                </div>
                <div className="flex justify-between">
                  <span>Authorizer:</span>
                  <span className="text-white font-sans">{profile.authorisingOfficial}</span>
                </div>
                <div className="pt-2 border-t border-[#201E1E] text-[10px]">
                  <span>Duty Window:</span>
                  <span className="text-amber-500 block font-sans mt-0.5">
                    {new Date(profile.assignmentStart).toLocaleDateString()} - {new Date(profile.assignmentEnd).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Roster of Assigned Sessions */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-3">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Assigned Sessions</h3>
            <p className="text-[10px] text-[#AAA6A6]">Select a session to manage candidates, register logs, and perform secure script handovers.</p>
            
            <div className="space-y-2">
              {sessions.map(s => {
                const isSelected = s.id === selectedSessionId;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all space-y-2 ${
                      isSelected 
                        ? 'bg-[#E92B2A]/10 border-[#E92B2A] text-white font-bold' 
                        : 'bg-[#201E1E] border-[#2A2727] text-[#AAA6A6] hover:bg-[#2A2727]'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold block">{s.subject}</span>
                        <span className="text-[9px] font-mono text-[#AAA6A6]">{s.date} • {s.time}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 opacity-55" />
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-[#2A2727]/30 text-[9px] font-mono">
                      <span>Venue: <strong className="text-white font-sans">{s.venue}</strong></span>
                      <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${
                        s.status === 'Completed' ? 'bg-emerald-950/40 text-emerald-400' : 'bg-red-950/40 text-red-400'
                      }`}>{s.status}</span>
                    </div>
                  </button>
                );
              })}

              {sessions.length === 0 && (
                <div className="text-center p-6 bg-[#201E1E] border border-dashed border-[#2A2727] rounded-2xl text-[11px] text-[#AAA6A6]">
                  No assigned examination sessions found.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right 8 Cols: Interactive Panels for Selected Session */}
        <div className="lg:col-span-8 space-y-6">
          
          {activeSession ? (
            <div className="space-y-6">
              
              {/* Header Box */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-red-500 font-bold block">Active Exam Session</span>
                  <h2 className="text-lg font-extrabold text-white mt-0.5">{activeSession.subject}</h2>
                  <p className="text-xs text-[#AAA6A6]">Venue: {activeSession.venue} • Candidates: {activeSession.candidateCount} Registered</p>
                </div>

                <div className="flex items-center gap-2">
                  {activeSession.venueCloseOutConfirmed ? (
                    <span className="px-3 py-1.5 bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5" /> Venue Closed Out
                    </span>
                  ) : (
                    <button
                      onClick={handleVenueCloseOut}
                      disabled={actionLoading}
                      className="px-3.5 py-1.5 bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <Lock className="h-3.5 w-3.5" /> Close-out Venue
                    </button>
                  )}
                </div>
              </div>

              {/* Attendance Checklist Grid */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
                <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                      <ListTodo className="h-4 w-4 text-red-500" /> Candidate Attendance Verification
                    </h3>
                    <p className="text-[11px] text-[#AAA6A6]">Select candidates to mark attendance. Compliance guidelines require capturing reasons for late arrival or absence.</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-[#201E1E] text-white border border-[#2A2727] rounded-lg">
                    {candidates.filter(c => c.attendanceStatus !== 'Unmarked').length} / {candidates.length} Verified
                  </span>
                </div>

                <div className="divide-y divide-[#201E1E] space-y-3">
                  {candidates.map(cand => (
                    <div key={cand.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
                      <div>
                        <span className="text-xs font-bold text-white block">{cand.surname}, {cand.name}</span>
                        <span className="text-[10px] font-mono text-[#AAA6A6]">National ID: {cand.idNumber}</span>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        {['Present', 'Late Arrival', 'Approved Absence'].map((status) => {
                          const isActive = cand.attendanceStatus === status;
                          let btnStyle = 'bg-[#201E1E] text-[#AAA6A6] border-[#2A2727] hover:bg-[#2A2727]';
                          
                          if (isActive) {
                            if (status === 'Present') btnStyle = 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20 font-bold';
                            if (status === 'Late Arrival') btnStyle = 'bg-amber-950/20 text-amber-400 border-amber-500/20 font-bold';
                            if (status === 'Approved Absence') btnStyle = 'bg-red-950/20 text-red-400 border-red-500/20 font-bold';
                          }

                          return (
                            <button
                              key={status}
                              onClick={() => handleUpdateAttendance(cand.id, status)}
                              className={`px-2.5 py-1.5 border text-[10px] rounded-lg transition-all ${btnStyle}`}
                            >
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {candidates.length === 0 && (
                    <div className="text-center p-6 text-[11px] text-[#AAA6A6]">
                      No candidates loaded for this session.
                    </div>
                  )}
                </div>
              </div>

              {/* Incidents Logger & Handover block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Log Incident Form */}
                <form onSubmit={handleLogIncident} className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
                  <div>
                    <h3 className="text-xs font-black text-white uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-red-400" /> Log Session Incident
                    </h3>
                    <p className="text-[10px] text-[#AAA6A6] mt-0.5">Report irregularities, cheating, electricity blackouts, or emergencies immediately.</p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Irregularity Type</label>
                      <select
                        value={incidentType}
                        onChange={(e) => setIncidentType(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                      >
                        <option value="Cheating">Cheating / Crib notes</option>
                        <option value="Power Outage">Power Outage / Blackout</option>
                        <option value="Medical Emergency">Medical Emergency</option>
                        <option value="Paper Typo">Examination Paper Typo</option>
                        <option value="Other">Other Irregularity</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Details & Description</label>
                      <textarea
                        value={incidentDesc}
                        onChange={(e) => setIncidentDesc(e.target.value)}
                        placeholder="Provide highly precise factual description. Be detailed..."
                        rows={3}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white font-sans"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Send className="h-3 w-3" /> Log Irregularity Event
                    </button>
                  </div>
                </form>

                {/* 2. Chain of Custody Handover */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
                  <div>
                    <h3 className="text-xs font-black text-white uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                      <Key className="h-4 w-4 text-amber-500" /> Script Handover (Custody Chain)
                    </h3>
                    <p className="text-[10px] text-[#AAA6A6] mt-0.5">Commit immutable custody handover of exam booklets. Irreversible event with secure hash signature.</p>
                  </div>

                  {activeSession.handoverStatus === 'Completed' ? (
                    <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl space-y-2 text-[10px]">
                      <span className="font-extrabold text-emerald-400 block uppercase tracking-wider">Handover Confirmed</span>
                      <p className="text-[#AAA6A6]">
                        Handed over <strong>{activeSession.scriptCount}</strong> exam script booklets to <strong className="text-white">Principal Z. Khumalo</strong>.
                      </p>
                      <div className="font-mono text-[9px] text-[#706C6C] pt-2 border-t border-[#2A2727]/30">
                        Timestamp: {new Date(activeSession.handoverTime).toLocaleTimeString()}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleHandover} className="space-y-3">
                      <div>
                        <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Total Scripts Collected</label>
                        <input
                          type="number"
                          value={scriptCount}
                          onChange={(e) => setScriptCount(e.target.value)}
                          placeholder="e.g., 5"
                          className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Receiving Official</label>
                        <select
                          value={handoverTo}
                          onChange={(e) => setHandoverTo(e.target.value)}
                          className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                        >
                          <option value="usr_school_principal">Zanele Khumalo (Principal)</option>
                          <option value="usr_school_deputy">Sizwe Ndlovu (Deputy Principal)</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="w-full py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Lock className="h-3 w-3" /> Commit Handover Handshake
                      </button>
                    </form>
                  )}

                  {custodyEvent && (
                    <div className="p-3 bg-[#0B0A0A] border border-[#2A2727] rounded-2xl text-[9px] font-mono space-y-1.5">
                      <span className="text-amber-500 font-bold block uppercase tracking-widest text-[8px]">Immutable Chain-of-Custody Event Commit</span>
                      <div className="text-white">Event ID: {custodyEvent.id}</div>
                      <div className="text-white">Hash: {custodyEvent.eventHash}</div>
                      <div className="text-emerald-400 font-bold uppercase tracking-wider">Status: Securely Vaulted</div>
                    </div>
                  )}
                </div>

              </div>

              {/* Emergency Instructions Box */}
              <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-2xl space-y-1.5">
                <span className="text-[10px] uppercase font-mono tracking-wider text-amber-500 font-black block">Standard NSC Emergency Instructions</span>
                <p className="text-[11px] text-[#AAA6A6] leading-relaxed">
                  In the event of a power blackout or emergency evacuation: Keep all candidates calm. Stop exam timers immediately and record the outage. Secure all question sheets and scripts. Do not allow candidate communication. Contact Principal Z. Khumalo or Escalate to District Office.
                </p>
              </div>

            </div>
          ) : (
            <div className="text-center p-12 bg-[#151414] border border-dashed border-[#2A2727] rounded-3xl text-xs text-[#AAA6A6]">
              Please select an assigned examination session to open compliance interfaces.
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
