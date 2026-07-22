import React, { useState, useEffect } from 'react';
import { PrincipalPortal } from './PrincipalPortal';
import { DeputyPrincipalPortal } from './DeputyPrincipalPortal';
import { SchoolAdminPortal } from './SchoolAdminPortal';
import { HeadOfDepartmentPortal } from './HeadOfDepartmentPortal';
import { SubjectHeadPortal } from './SubjectHeadPortal';
import { Loader2, AlertCircle, RefreshCw, Key, ShieldCheck } from 'lucide-react';

interface SchoolPortalsProps {
  activeGranularRole: string;
  currentUserUid: string;
  activeAssignment: any;
  onSwitchGranularRole: (role: string) => void;
}

export default function SchoolPortals({
  activeGranularRole,
  currentUserUid,
  activeAssignment,
  onSwitchGranularRole
}: SchoolPortalsProps) {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const getHeaderAssignmentId = () => {
    // Return appropriate active assignment ID
    if (activeGranularRole === 'Head of Department') {
      return 'asg_hod_cele';
    } else if (activeGranularRole === 'Subject Head') {
      return 'asg_sh_cele';
    } else if (currentUserUid === 'usr_school_deputy' || activeGranularRole === 'Deputy Principal') {
      return 'asg_deputy_ndlovu';
    } else if (currentUserUid === 'usr_school_admin' || activeGranularRole === 'School Administrator') {
      return 'asg_school_admin_maponya';
    }
    return 'asg_principal_khumalo';
  };

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/school/dashboard?schoolId=${activeAssignment?.schoolId || 'sch_phakamani'}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': getHeaderAssignmentId()
        }
      });
      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Failed to retrieve school leadership dashboard dataset.');
      }
      setDashboardData(resData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUserUid, activeGranularRole]);

  const showFeedback = (msg: string, type: 'success' | 'error') => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 6000);
  };

  const handleManualRefresh = () => {
    showFeedback('Refreshed latest school attendance logs and exam moderation queues.', 'success');
    loadDashboardData();
  };

  return (
    <div className="space-y-6" id="school-portals-container">
      
      {/* GLOBAL HEADINGS AND INTERFACE FAST-SWITCHER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-white">School Leadership Portals</h2>
            <span className="px-2 py-0.5 bg-[#E92B2A]/20 text-[#E92B2A] text-[9px] font-bold rounded uppercase tracking-wider border border-[#E92B2A]/20">
              Stage 8
            </span>
          </div>
          <p className="text-xs text-[#AAA6A6]">
            Secure command decks for Phakamani Secondary school leadership and academic management departments.
          </p>
        </div>

        {/* Dynamic Context Switcher for Stage 8 evaluation */}
        <div className="flex flex-col gap-2 bg-[#201E1E] p-3 rounded-2xl border border-[#2A2727] w-full xl:w-auto">
          <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Select Leadership Role context:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onSwitchGranularRole('Principal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeGranularRole === 'Principal'
                  ? 'bg-[#E92B2A] text-white'
                  : 'text-[#AAA6A6] bg-[#151414] border border-[#2A2727]/60 hover:bg-[#2A2727] hover:text-white'
              }`}
            >
              Principal Deck
            </button>
            <button
              onClick={() => onSwitchGranularRole('Deputy Principal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeGranularRole === 'Deputy Principal'
                  ? 'bg-[#E92B2A] text-white'
                  : 'text-[#AAA6A6] bg-[#151414] border border-[#2A2727]/60 hover:bg-[#2A2727] hover:text-white'
              }`}
            >
              Deputy Deck
            </button>
            <button
              onClick={() => onSwitchGranularRole('School Administrator')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeGranularRole === 'School Administrator'
                  ? 'bg-[#E92B2A] text-white'
                  : 'text-[#AAA6A6] bg-[#151414] border border-[#2A2727]/60 hover:bg-[#2A2727] hover:text-white'
              }`}
            >
              Admin Deck
            </button>
            <button
              onClick={() => onSwitchGranularRole('Head of Department')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeGranularRole === 'Head of Department'
                  ? 'bg-[#E92B2A] text-white'
                  : 'text-[#AAA6A6] bg-[#151414] border border-[#2A2727]/60 hover:bg-[#2A2727] hover:text-white'
              }`}
            >
              HOD Deck
            </button>
            <button
              onClick={() => onSwitchGranularRole('Subject Head')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                activeGranularRole === 'Subject Head'
                  ? 'bg-[#E92B2A] text-white'
                  : 'text-[#AAA6A6] bg-[#151414] border border-[#2A2727]/60 hover:bg-[#2A2727] hover:text-white'
              }`}
            >
              Subject Head Deck
            </button>
          </div>
        </div>
      </div>

      {/* COMPLIANT FEEDBACK BAR */}
      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-bold border flex items-center justify-between gap-4 animate-fade-in ${
          feedback.type === 'success' 
            ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
            : 'bg-red-950/40 border-red-500/20 text-red-400'
        }`} id="action-feedback-bar">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span>{feedback.msg}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-[10px] uppercase underline opacity-85">Dismiss</button>
        </div>
      )}

      {/* DASHBOARD CONTENT SWITCHBOARD */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3" id="portal-loader">
          <Loader2 className="h-10 w-10 text-[#E92B2A] animate-spin" />
          <p className="text-xs text-[#AAA6A6] font-mono">Authenticating session credentials & loading CAPS metrics...</p>
        </div>
      ) : error ? (
        <div className="bg-red-950/10 border border-red-500/25 p-6 rounded-3xl space-y-4 max-w-xl mx-auto text-center" id="portal-error">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <div className="space-y-1">
            <h4 className="text-white font-extrabold text-sm">Security Handshake Failure</h4>
            <p className="text-xs text-[#AAA6A6]">{error}</p>
          </div>
          <button 
            onClick={loadDashboardData}
            className="px-4 py-2 bg-[#201E1E] border border-[#2A2727] hover:border-red-500 hover:text-white text-[#AAA6A6] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 mx-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-Authenticate & Retry
          </button>
        </div>
      ) : (
        <>
          {activeGranularRole === 'Principal' ? (
            <PrincipalPortal
              data={dashboardData}
              currentUserUid={currentUserUid}
              getHeaderAssignmentId={getHeaderAssignmentId}
              loadDashboardData={loadDashboardData}
              showFeedback={showFeedback}
            />
          ) : activeGranularRole === 'School Administrator' ? (
            <SchoolAdminPortal
              data={dashboardData}
              currentUserUid={currentUserUid}
              getHeaderAssignmentId={getHeaderAssignmentId}
              loadDashboardData={loadDashboardData}
              showFeedback={showFeedback}
            />
          ) : activeGranularRole === 'Head of Department' ? (
            <HeadOfDepartmentPortal
              data={dashboardData}
              currentUserUid={currentUserUid}
              getHeaderAssignmentId={getHeaderAssignmentId}
              loadDashboardData={loadDashboardData}
              showFeedback={showFeedback}
            />
          ) : activeGranularRole === 'Subject Head' ? (
            <SubjectHeadPortal
              data={dashboardData}
              currentUserUid={currentUserUid}
              getHeaderAssignmentId={getHeaderAssignmentId}
              loadDashboardData={loadDashboardData}
              showFeedback={showFeedback}
            />
          ) : (
            <DeputyPrincipalPortal
              data={dashboardData}
              currentUserUid={currentUserUid}
              getHeaderAssignmentId={getHeaderAssignmentId}
              loadDashboardData={loadDashboardData}
              showFeedback={showFeedback}
            />
          )}
        </>
      )}

    </div>
  );
}
