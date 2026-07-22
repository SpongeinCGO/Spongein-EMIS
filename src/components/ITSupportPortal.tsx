import React, { useState } from 'react';
import { 
  Cpu, WifiOff, RefreshCw, Trash2, Key, ListFilter, Clipboard, 
  Terminal, ShieldCheck, Loader2, AlertTriangle, Play, HelpCircle
} from 'lucide-react';

interface ITSupportPortalProps {
  data: any;
  currentUserUid: string;
  getHeaderAssignmentId: () => string;
  loadDashboardData: () => void;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export const ITSupportPortal: React.FC<ITSupportPortalProps> = ({
  data,
  currentUserUid,
  getHeaderAssignmentId,
  loadDashboardData,
  showFeedback
}) => {
  const [actionLoading, setActionLoading] = useState(false);

  // States
  const [itDeviceRevokeId, setItDeviceRevokeId] = useState('');
  const [itDeviceRevokeToken, setItDeviceRevokeToken] = useState('');
  const [itShowDiagnostics, setItShowDiagnostics] = useState(false);
  const [itDiagnostics, setItDiagnostics] = useState<string[]>([]);

  const handleUpdateTicketStatus = async (ticketId: string, status: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/district/it/ticket/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ ticketId, status })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to update ticket status');

      showFeedback(`Ticket ${ticketId} status updated to ${status}!`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTriggerSyncRetry = async (schoolName: string) => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/district/it/sync-retry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({ schoolName })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to trigger sync retry');

      showFeedback(`Command pipeline triggered for ${schoolName}. Connecting and executing schema alignment...`, 'success');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeviceRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itDeviceRevokeId || !itDeviceRevokeToken) {
      showFeedback('Device ID and authorization token are required.', 'error');
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/district/it/device-revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        },
        body: JSON.stringify({
          deviceId: itDeviceRevokeId,
          authorizeToken: itDeviceRevokeToken
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'De-registration authorization failed');

      showFeedback(`Asset de-registration completed successfully. Keyrings deleted.`, 'success');
      setItDeviceRevokeId('');
      setItDeviceRevokeToken('');
      loadDashboardData();
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFetchDiagnostics = async () => {
    setActionLoading(true);
    try {
      const response = await fetch('/api/district/it/diagnostics', {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to pull diagnostics stream');

      setItDiagnostics(resData.diagnostics);
      setItShowDiagnostics(true);
      showFeedback('Encrypted diagnostic syslog pulled and decrypted in-memory.', 'success');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const itData = data.itData || {
    activeTickets: 4,
    offlineSchoolsCount: 1,
    failedSyncCount: 1,
    registeredTerminals: [],
    ticketsList: [],
    offlineAlerts: [],
    versionMatrix: []
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-purple-500/10">
            <Clipboard className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Assigned Tickets</span>
          <div className="text-2xl font-black font-mono text-purple-400 mt-1">{itData.activeTickets} Tickets</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Pending resolution</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-purple-500/10">
            <WifiOff className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Offline Proxy Warning</span>
          <div className="text-2xl font-black font-mono text-red-400 mt-1">{itData.offlineSchoolsCount} Alerts</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Server connection dropped</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-purple-500/10">
            <RefreshCw className="h-10 w-10 animate-pulse" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Failed Data Tunnels</span>
          <div className="text-2xl font-black font-mono text-amber-500 mt-1">{itData.failedSyncCount} School</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Integrity handshake errors</p>
        </div>

        <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-purple-500/10">
            <Cpu className="h-10 w-10" />
          </div>
          <span className="text-[10px] text-[#AAA6A6] font-bold uppercase tracking-wider block">Registered Terminals</span>
          <div className="text-2xl font-black font-mono text-emerald-400 mt-1">{itData.registeredTerminals?.length || 0} Nodes</div>
          <p className="text-[10px] text-[#706C6C] mt-1">Spongein trusted devices</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Registered Devices & Version checks (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Registered Terminal Devices */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-white">Registered Administrative Terminals</h3>
              <p className="text-xs text-[#AAA6A6]">Trusted school client machines running SASAMS synchronizer agent</p>
            </div>

            <div className="space-y-3">
              {itData.registeredTerminals?.map((dev: any) => (
                <div key={dev.id} className="p-3.5 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-white block">{dev.schoolName}</span>
                      <span className="text-[10px] text-[#AAA6A6]">Device ID: {dev.id} • Hostname: {dev.hostname}</span>
                    </div>
                    <span className={`text-[10px] border px-2 py-0.5 rounded-full font-bold uppercase font-mono ${
                      dev.status === 'Active' 
                        ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20' 
                        : 'bg-amber-950/20 text-amber-400 border-amber-500/20'
                    }`}>
                      {dev.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] pt-1.5 border-t border-[#2A2727]/30 text-[#AAA6A6]">
                    <span>Agent Version: <strong className="text-white">{dev.version}</strong></span>
                    <span>IP Range: <strong className="text-white">{dev.ipAddress}</strong></span>
                    <span>Last Heartbeat: <strong className="text-white">{new Date(dev.lastSeen).toLocaleTimeString()}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connection failures & version mismatches */}
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider text-red-400">Connection & Proxy Sync Failures</h3>
            
            <div className="space-y-3">
              {itData.offlineAlerts?.map((alert: any, idx: number) => (
                <div key={idx} className="p-4 bg-[#1A1111] border border-red-500/10 rounded-2xl space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <strong className="text-white">{alert.schoolName}</strong>
                    <span className="text-red-400 font-mono font-bold">Offline proxy</span>
                  </div>
                  <p className="text-[#AAA6A6]">{alert.errorMessage}</p>
                  <div className="pt-2 flex justify-end">
                    <button 
                      onClick={() => handleTriggerSyncRetry(alert.schoolName)}
                      className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white rounded-lg text-[10px] font-bold transition-all flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3 animate-spin" /> Retry Handshake Connection
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Interaction Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-5">
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider text-purple-400">Security & Operational Console</h3>
              <p className="text-[11px] text-[#AAA6A6] mt-0.5">Strictly authorized technicians only. Unauthorized actions are audited.</p>
            </div>

            {/* Diagnostic Syslog Pull */}
            <div className="p-4 bg-[#201E1E] border border-[#2A2727] rounded-2xl space-y-3">
              <span className="text-xs font-bold text-white block border-b border-[#2A2727] pb-1">1. Decrypt In-Memory Diagnostics Stream</span>
              <p className="text-[10px] text-[#AAA6A6]">Pull active network log files. Personal identifiable information (PII) and student marks are automatically masked to comply with POPIA.</p>
              
              <button 
                onClick={handleFetchDiagnostics}
                className="w-full py-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Terminal className="h-3.5 w-3.5" /> Pull Encrypted Diagnostical Stream
              </button>

              {itShowDiagnostics && (
                <div className="mt-3 p-3 bg-[#0B0A0A] border border-[#2A2727] rounded-xl space-y-2 text-left">
                  <span className="text-[9px] text-purple-400 uppercase font-mono tracking-widest block border-b border-[#2A2727] pb-1 flex justify-between">
                    <span>Syslog Stream (Decrypted)</span>
                    <span className="text-emerald-400 font-bold">POPIA Secure</span>
                  </span>
                  <div className="font-mono text-[9px] text-[#AAA6A6] space-y-1 overflow-y-auto max-h-48 leading-relaxed">
                    {itDiagnostics.map((line, idx) => (
                      <div key={idx} className="border-b border-[#201E1E] py-1">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Emergency device revoke */}
            <form onSubmit={handleDeviceRevoke} className="space-y-3.5 pt-4 border-t border-[#2A2727]">
              <span className="text-xs font-bold text-red-400 block border-b border-[#2A2727] pb-1">2. Emergency Device Revocation</span>
              <p className="text-[9px] text-[#AAA6A6]">Revoke trusted status for compromise or decommissioned workstation. Deletes remote credential keyrings instantly.</p>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Target Device ID</label>
                <input 
                  type="text"
                  value={itDeviceRevokeId}
                  onChange={(e) => setItDeviceRevokeId(e.target.value)}
                  placeholder="e.g., dev_katlehong_02"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-[#AAA6A6] font-bold block mb-1">Authorization Token</label>
                <input 
                  type="password"
                  value={itDeviceRevokeToken}
                  onChange={(e) => setItDeviceRevokeToken(e.target.value)}
                  placeholder="e.g., AUTH_DECON_91"
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-2 bg-red-950/40 hover:bg-red-900/40 border border-red-500/20 text-red-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                Revoke Administrative Workstation
              </button>
            </form>

          </div>

        </div>

      </div>

      {/* Lists section: active IT Tickets */}
      <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">IT Support Tickets Queue</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2A2727] text-[#AAA6A6]">
                <th className="py-2.5">Ticket ID</th>
                <th className="py-2.5">School Name</th>
                <th className="py-2.5">Topic / Issue</th>
                <th className="py-2.5">Priority</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#201E1E]">
              {itData.ticketsList?.map((tick: any) => (
                <tr key={tick.id} className="text-[#AAA6A6]">
                  <td className="py-3 text-white font-mono font-bold">{tick.id}</td>
                  <td className="py-3">{tick.schoolName}</td>
                  <td className="py-3">{tick.title}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      tick.priority === 'High' ? 'bg-red-950/40 text-red-400' : 'bg-gray-800 text-gray-300'
                    }`}>
                      {tick.priority}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      tick.status === 'Resolved' ? 'bg-emerald-950/20 text-emerald-400' : 'bg-amber-950/20 text-amber-400'
                    }`}>
                      {tick.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {tick.status !== 'Resolved' && (
                      <button 
                        onClick={() => handleUpdateTicketStatus(tick.id, 'Resolved')}
                        className="px-2.5 py-1 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white rounded-lg text-[10px] font-extrabold transition-all"
                      >
                        Resolve Ticket
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
