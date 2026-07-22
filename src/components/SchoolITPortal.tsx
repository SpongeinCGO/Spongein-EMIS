import React, { useState, useEffect } from 'react';
import { 
  Cpu, Wifi, RefreshCw, Trash2, Key, Terminal, ShieldCheck, 
  Loader2, AlertTriangle, Play, HelpCircle, Activity, 
  CheckCircle, PlusCircle, Server, MessageSquare, ArrowUpRight
} from 'lucide-react';

interface SchoolITPortalProps {
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const SchoolITPortal: React.FC<SchoolITPortalProps> = ({
  currentUserUid,
  getHeaderAssignmentId,
  showFeedback
}) => {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [dashboard, setDashboard] = useState<any>({
    devices: [],
    tickets: [],
    syncJobs: [],
    logs: [],
    profile: null
  });

  // Interactive states
  const [showLogs, setShowLogs] = useState(false);
  const [diagnostics, setDiagnostics] = useState<any[]>([]);
  const [speedTestResults, setSpeedTestResults] = useState<any>(null);

  // Forms
  const [newHostname, setNewHostname] = useState('');
  const [newType, setNewType] = useState('SASAMS Terminal');
  const [newMac, setNewMac] = useState('');
  const [newIp, setNewIp] = useState('');

  const [revokeId, setRevokeId] = useState('');
  const [revokeToken, setRevokeToken] = useState('');

  const loadDashboardData = async () => {
    try {
      const response = await fetch('/api/school-it/dashboard', {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to pull IT dashboard');
      
      setDashboard(data);
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUserUid, getHeaderAssignmentId]);

  const handleUpdateTicket = async (ticketId: string, status: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/ticket/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ ticketId, status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update ticket');
      
      showFeedback(`Ticket updated to ${status}.`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEscalateTicket = async (ticketId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/ticket/escalate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ ticketId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to escalate ticket');
      
      showFeedback('Ticket escalated to District IT technicians successfully.', 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHostname || !newMac || !newIp) {
      showFeedback('All registration fields are required.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/device/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          hostname: newHostname,
          type: newType,
          macAddress: newMac,
          ipAddress: newIp
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Device registration request rejected');
      
      showFeedback(`Registration request submitted for ${newHostname}. Pending Principal approval.`, 'success');
      setNewHostname('');
      setNewMac('');
      setNewIp('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokeId || !revokeToken) {
      showFeedback('Device ID and authorization credentials token are required.', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/device/revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          deviceId: revokeId,
          token: revokeToken
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'De-registration token invalid');
      
      showFeedback(`WORKSTATION REVOKED: Host deactivated, cryptographic keyring purged.`, 'success');
      setRevokeId('');
      setRevokeToken('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSyncRetry = async (jobId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/sync-retry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ jobId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sync retry failed');
      
      showFeedback('SASAMS schema synchronizer cache aligned and completed.', 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePingTest = async () => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/connectivity-test', {
        method: 'POST',
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error('Connectivity pipeline failure');
      
      setSpeedTestResults(data);
      showFeedback('Edge ping test completed successfully.', 'success');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFetchDiagnosticsLogs = async () => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/school-it/diagnostics', {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to pull diagnostics stream');
      
      setDiagnostics(data.logs);
      setShowLogs(true);
      showFeedback('Secured syslog pulled and POPIA filter layers executed.', 'success');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
        <span className="text-xs text-[#AAA6A6] font-mono">Verifying technical assignment credentials and polling server status...</span>
      </div>
    );
  }

  const { devices, tickets, syncJobs, logs, profile } = dashboard;

  return (
    <div className="space-y-6">
      
      {/* ⚠️ STRICT RESTRICTIONS WARNING BOX */}
      <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <span className="font-extrabold text-white uppercase block tracking-wider text-[10px]">Strict School IT Support Security Restrictions</span>
          <p className="text-[#AAA6A6] leading-relaxed">
            School IT Support personnel are strictly prohibited from viewing learner question sheets, answers, or official marks. You are forbidden from modifying assessment grades or resetting secure learner/educator credentials without principal approval. All de-registrations, escalations, and log decrypt actions are securely audited.
          </p>
        </div>
      </div>

      {/* KPI STATS BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-blue-500/10">
            <Activity className="h-10 w-10 animate-pulse" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Terminal Devices</span>
          <div className="text-2xl font-black font-mono text-blue-400 mt-1">{devices.length} Assigned</div>
          <p className="text-[10px] text-[#706C6C] mt-1">
            {devices.filter((d: any) => d.status === 'Online').length} Online • {devices.filter((d: any) => d.status === 'Offline').length} Offline
          </p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-red-500/10">
            <MessageSquare className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Open Tickets Queue</span>
          <div className="text-2xl font-black font-mono text-red-400 mt-1">{tickets.filter((t: any) => t.status === 'Open').length} Active</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Pending tech troubleshooting</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-amber-500/10">
            <RefreshCw className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Synchronization Queue</span>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">
            {syncJobs.filter((s: any) => s.status === 'Failed').length} Blocked
          </div>
          <p className="text-[10px] text-[#706C6C] mt-1">Requires secure retry handshake</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-red-500/10">
            <Server className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Storage warnings</span>
          <div className="text-2xl font-black font-mono text-red-400 mt-1">Disk: 82%</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Cache: 4.2GB / 5.0GB</p>
        </div>
      </div>

      {/* TWO COLUMN INTERACTIVE INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Devices & Tickets (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Profile Card */}
          {profile && (
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#2A2727]">
                <Cpu className="h-4 w-4 text-blue-400" />
                <h3 className="text-xs font-black text-white uppercase tracking-wider">IT Agent Assignment Profile</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <span className="text-[#AAA6A6] block text-[10px]">School Affiliation:</span>
                  <span className="text-white font-bold">{profile.schoolName}</span>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[#AAA6A6] block text-[10px]">Technical Responsibilities:</span>
                  <span className="text-white font-sans">{profile.technicalResponsibilities}</span>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[#AAA6A6] block text-[10px]">Approved Privileges:</span>
                  <span className="text-white font-sans">{profile.supportPrivileges}</span>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[#AAA6A6] block text-[10px]">Assignment Security Clearance:</span>
                  <span className="text-amber-500 font-mono">Training Date: {profile.securityTrainingDate}</span>
                </div>
              </div>
            </div>
          )}

          {/* Registered Devices List */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Registered Workstation Terminals</h3>
              <p className="text-[11px] text-[#AAA6A6]">Authenticated administrative terminals configured with sync proxy nodes.</p>
            </div>

            <div className="space-y-2.5">
              {devices.map((d: any) => (
                <div key={d.id} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <span className="font-bold text-white block">{d.hostname}</span>
                    <span className="text-[10px] text-[#AAA6A6] block font-mono">MAC: {d.macAddress} • IP: {d.ipAddress} • {d.type}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 border text-[9px] rounded font-bold uppercase font-mono ${
                      d.status === 'Online' 
                        ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20' 
                        : d.status === 'Offline' 
                        ? 'bg-red-950/20 text-red-400 border-red-500/20' 
                        : d.status === 'Revoked'
                        ? 'bg-red-950/40 text-red-500 border-red-500/30'
                        : 'bg-amber-950/20 text-amber-400 border-amber-500/20'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Tickets queue */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Technical Tickets Queue</h3>
            
            <div className="space-y-3">
              {tickets.map((t: any) => (
                <div key={t.id} className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-[#AAA6A6]">{t.id} • Priority: <strong className="text-white">{t.priority}</strong></span>
                      <h4 className="text-xs font-extrabold text-white mt-1">{t.title}</h4>
                      <p className="text-xs text-[#AAA6A6] mt-0.5">{t.description}</p>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${
                      t.status === 'Resolved' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/20' : 'bg-red-950/20 text-red-400 border-red-500/20'
                    }`}>{t.status}</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#2A2727]/30 text-xs">
                    <span className="text-[10px] text-[#706C6C]">Reported: {new Date(t.createdAt).toLocaleDateString()}</span>
                    
                    <div className="flex items-center gap-1.5">
                      {t.status !== 'Resolved' && (
                        <>
                          <button
                            onClick={() => handleUpdateTicket(t.id, 'Resolved')}
                            disabled={actionLoading}
                            className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-bold"
                          >
                            Resolve Ticket
                          </button>
                          
                          {!t.escalatedToDistrict && (
                            <button
                              onClick={() => handleEscalateTicket(t.id)}
                              disabled={actionLoading}
                              className="px-2.5 py-1 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white rounded-lg text-[10px] font-bold flex items-center gap-1"
                            >
                              Escalate <ArrowUpRight className="h-3 w-3" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {tickets.length === 0 && (
                <div className="text-center p-6 text-xs text-[#AAA6A6]">No active tickets logged.</div>
              )}
            </div>
          </div>

          {/* Sync Queue Table */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">SASAMS DB Sync Handshake Queue</h3>
            
            <div className="space-y-3">
              {syncJobs.map((job: any) => (
                <div key={job.jobId} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl flex flex-col sm:flex-row justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#AAA6A6] block font-mono">Job ID: {job.jobId} • Records: {job.recordsCount}</span>
                    <strong className="text-white block">{job.syncType}</strong>
                    {job.errorLog && (
                      <span className="text-red-400 text-[10px] font-mono block max-w-md">{job.errorLog}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${
                      job.status === 'Completed' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/20' : 'bg-red-950/20 text-red-400 border-red-500/20'
                    }`}>{job.status}</span>

                    {job.status === 'Failed' && (
                      <button
                        onClick={() => handleSyncRetry(job.jobId)}
                        disabled={actionLoading}
                        className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-500 rounded-lg transition-all"
                        title="Retry Synchronisation Handshake"
                      >
                        <RefreshCw className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Interaction Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Security Console actions */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider text-blue-400">Connectivity & Diagnostics</h3>
              <p className="text-[11px] text-[#AAA6A6] mt-0.5">Test proxy latency, fetch syslog data, and manage device registration certificates.</p>
            </div>

            {/* Diagnostics syslog pull */}
            <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-3">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">1. Decrypt Syslog diagnostics</span>
              <p className="text-[10px] text-[#AAA6A6]">Pull masked application diagnostics. Sensitive learner ID numbers, names, and credentials are replaced automatically to comply with POPIA.</p>
              
              <button 
                onClick={handleFetchDiagnosticsLogs}
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Terminal className="h-3.5 w-3.5" /> Pull Decrypted syslog diagnostics
              </button>

              {showLogs && (
                <div className="mt-3 p-3 bg-[#0B0A0A] border border-[#2A2727] rounded-xl space-y-2">
                  <span className="text-[9px] text-blue-400 uppercase font-mono tracking-widest block border-b border-[#2A2727] pb-1 flex justify-between">
                    <span>Decrypted Syslog Stream</span>
                    <span className="text-emerald-400 font-bold">POPIA Filter Active</span>
                  </span>
                  <div className="font-mono text-[9px] text-[#AAA6A6] space-y-1 overflow-y-auto max-h-48 leading-relaxed">
                    {diagnostics.map((l, idx) => (
                      <div key={idx} className="border-b border-[#201E1E] py-1">
                        <span className="text-[#706C6C] block">{new Date(l.timestamp).toLocaleTimeString()} [{l.level}]</span>
                        <span>{l.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Connectivity Test */}
            <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-3">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">2. Run Gateway Connectivity Diagnostics</span>
              <p className="text-[10px] text-[#AAA6A6]">Ping the DBE central synchronization tunnels to verify latency threshold limits.</p>
              
              <button 
                onClick={handlePingTest}
                disabled={actionLoading}
                className="w-full py-2 bg-[#2A2727] hover:bg-[#322F2F] text-white border border-[#2A2727] rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Activity className="h-3.5 w-3.5" /> Run Connectivity test
              </button>

              {speedTestResults && (
                <div className="p-3 bg-[#0B0A0A] border border-[#2A2727] rounded-xl text-[10px] font-mono space-y-1">
                  <div className="flex justify-between"><span>Ping Latency:</span><span className="text-emerald-400">{speedTestResults.pingMs} ms</span></div>
                  <div className="flex justify-between"><span>Packet Loss:</span><span className={speedTestResults.packetLoss > 0 ? 'text-red-400' : 'text-emerald-400'}>{speedTestResults.packetLoss}%</span></div>
                  <div className="flex justify-between"><span>Central Proxy Gateway:</span><span className="text-white">{speedTestResults.gatewayIp}</span></div>
                  <div className="flex justify-between"><span>Bandwidth Download:</span><span className="text-white">{speedTestResults.bandwidthMbps.download} Mbps</span></div>
                  <div className="flex justify-between"><span>Bandwidth Upload:</span><span className="text-white">{speedTestResults.bandwidthMbps.upload} Mbps</span></div>
                </div>
              )}
            </div>

            {/* Request Device Registration Form */}
            <form onSubmit={handleRegisterDevice} className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-3">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">3. Request Workstation Authorization</span>
              <p className="text-[10px] text-[#AAA6A6]">Register a new client terminal. Requires approval by school principal before certificates are minted.</p>

              <div>
                <label className="text-[9px] text-[#AAA6A6] font-bold block mb-1">Hostname</label>
                <input
                  type="text"
                  value={newHostname}
                  onChange={(e) => setNewHostname(e.target.value)}
                  placeholder="e.g., Workstation Adm-03"
                  className="w-full bg-[#151414] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] text-[#AAA6A6] font-bold block mb-1">MAC Address</label>
                  <input
                    type="text"
                    value={newMac}
                    onChange={(e) => setNewMac(e.target.value)}
                    placeholder="e.g., 00:1A:2B:3C:4D:61"
                    className="w-full bg-[#151414] border border-[#2A2727] rounded-xl p-2 text-[10px] font-mono text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[9px] text-[#AAA6A6] font-bold block mb-1">IP Address</label>
                  <input
                    type="text"
                    value={newIp}
                    onChange={(e) => setNewIp(e.target.value)}
                    placeholder="e.g., 192.168.1.12"
                    className="w-full bg-[#151414] border border-[#2A2727] rounded-xl p-2 text-[10px] font-mono text-white"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Submit Workstation Request
              </button>
            </form>

            {/* Audited device revocation tool */}
            <form onSubmit={handleRevokeDevice} className="p-4 bg-red-950/10 border border-red-500/10 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-red-400 block border-b border-red-500/20 pb-1">4. Secure Device Revocation</span>
              <p className="text-[10px] text-[#AAA6A6]">Revoke trusted status for compromised or decommissioned workstations immediately. Cryptographic keys purged instantly and audited.</p>

              <div>
                <label className="text-[9px] text-[#AAA6A6] font-bold block mb-1">De-registration Device ID</label>
                <input
                  type="text"
                  value={revokeId}
                  onChange={(e) => setRevokeId(e.target.value)}
                  placeholder="e.g., dev_phak_02"
                  className="w-full bg-[#151414] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="text-[9px] text-[#AAA6A6] font-bold block mb-1">De-registration Token</label>
                <input
                  type="password"
                  value={revokeToken}
                  onChange={(e) => setRevokeToken(e.target.value)}
                  placeholder="e.g., AUTH_REVOKE_990"
                  className="w-full bg-[#151414] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" /> De-register Workstation
              </button>
            </form>

          </div>

        </div>

      </div>

    </div>
  );
};
