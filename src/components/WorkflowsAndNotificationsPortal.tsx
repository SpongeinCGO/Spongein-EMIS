import React, { useState, useEffect } from "react";
import { 
  Sparkles, BarChart2, Shield, Users, BookOpen, Clock, AlertTriangle, FileText, 
  Settings, Plus, CheckCircle, Search, HelpCircle, Bell, User, MapPin, 
  ArrowRight, ChevronRight, Eye, Layers, Filter, Trash, Calendar, 
  Phone, Mail, Award, Check, RefreshCw, Smartphone, Monitor, Info, ListTodo,
  TrendingUp, CheckSquare, XCircle, FileSpreadsheet, Lock, ShieldAlert, Zap, Send, ClipboardList
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface WorkflowsAndNotificationsPortalProps {
  currentUserUid: string;
  currentRole: string;
}

// Actor simulation for Stage 14 testing
const SIMULATED_ACTORS = [
  {
    uid: "usr_teacher_cele",
    name: "Mrs. L. Cele",
    role: "Teacher / HOD",
    assignmentId: "asg_teacher_cele",
    description: "CAPS educator at Phakamani Secondary. Also Head of Mathematics."
  },
  {
    uid: "usr_school_principal",
    name: "Mrs. Z. Khumalo",
    role: "Principal",
    assignmentId: "asg_principal_phakamani",
    description: "Executive leader of Phakamani Secondary. Approver of local delegations."
  },
  {
    uid: "usr_school_admin",
    name: "Mrs. T. Maponya",
    role: "School Administrator",
    assignmentId: "asg_admin_phakamani",
    description: "Handles school-level EMIS data and LURITS database synchronization."
  },
  {
    uid: "usr_teacher_sithole",
    name: "Mr. J. Sithole",
    role: "Teacher (Applicant)",
    assignmentId: "asg_sithole_math",
    description: "Mathematics educator requesting Head of Department extension."
  },
  {
    uid: "usr_dist_emis",
    name: "Dr. A. Dlamini",
    role: "District EMIS Official",
    assignmentId: "asg_district_emis_gps",
    description: "Oversees school data validation and candidate counts."
  },
  {
    uid: "usr_prov_sec",
    name: "Colonel S. Naidoo",
    role: "Provincial Security Officer",
    assignmentId: "asg_province_sec_gp",
    description: "Monitors central cyber security and incident reports."
  }
];

export default function WorkflowsAndNotificationsPortal({
  currentUserUid: initialUserUid,
  currentRole: initialRole
}: WorkflowsAndNotificationsPortalProps) {
  // Current simulated actor state (allows switching in UI)
  const [activeActor, setActiveActor] = useState(SIMULATED_ACTORS[0]);
  const [activeTab, setActiveTab] = useState<"tasks" | "notifications" | "delegation" | "quality" | "curriculum" | "tech" | "interventions">("tasks");

  // Portal lists from DB
  const [tasks, setTasks] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [roleRequests, setRoleRequests] = useState<any[]>([]);
  const [dataQueries, setDataQueries] = useState<any[]>([]);
  const [curriculumRequests, setCurriculumRequests] = useState<any[]>([]);
  const [techTickets, setTechTickets] = useState<any[]>([]);
  const [interventions, setInterventions] = useState<any[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");
  const [offlineMode, setOfflineMode] = useState(false);

  // Form states
  const [mfaTokens, setMfaTokens] = useState<{ [key: string]: string }>({});
  const [mfaErrors, setMfaErrors] = useState<{ [key: string]: string }>({});

  // Workflow Create States
  const [roleForm, setRoleForm] = useState({
    targetRole: "Head of Department",
    scope: "School" as "School" | "District" | "Provincial",
    scopeId: "sch_phakamani",
    justification: "",
    approverUid: "usr_school_principal",
    approverName: "Mrs. Z. Khumalo"
  });

  const [dqForm, setDqForm] = useState({
    id: "",
    response: "",
    correctionProposal: "",
    evidenceUrl: "https://db-emis-portal.gov.za/evidence/ref_9422.pdf"
  });

  const [curriculumForm, setCurriculumForm] = useState({
    subject: "Mathematics",
    grade: "Grade 12",
    priority: "High" as "Low" | "Medium" | "High",
    details: "",
    evidenceUrl: ""
  });

  const [techForm, setTechForm] = useState({
    category: "Connectivity" as "Connectivity" | "Hardware" | "Database Sync" | "Security Incident",
    severity: "High" as "Low" | "Medium" | "High" | "Critical",
    details: ""
  });

  const [interventionForm, setInterventionForm] = useState({
    learnerId: "lrn_lungelo",
    learnerName: "Lungelo Mtshali",
    concern: "",
    evidence: "June Algebra Practice Paper & Class Attendance log",
    interventionPlan: "",
    assignedActions: "Attend Monday math clinic; complete calculus worksheets weekly.",
    reviewDate: "2026-07-25"
  });

  const [triggerEventName, setTriggerEventName] = useState("AI marking complete");

  // Load dashboard data based on active actor
  const fetchDashboard = async () => {
    if (offlineMode) return;
    try {
      setIsLoading(true);
      setErrorText("");
      const res = await fetch("/api/workflows/dashboard", {
        headers: {
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        }
      });
      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}`);
      }
      const data = await res.json();
      setTasks(data.tasks || []);
      setNotifications(data.notifications || []);
      setRoleRequests(data.roleRequests || []);
      setDataQueries(data.dataQueries || []);
      setCurriculumRequests(data.curriculumRequests || []);
      setTechTickets(data.techTickets || []);
      setInterventions(data.interventions || []);
    } catch (err: any) {
      console.error(err);
      setErrorText("Failed to retrieve dashboard workflows from full-stack server. Operating in offline demonstration mode.");
      setOfflineMode(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [activeActor, offlineMode]);

  // Handle Toast/Notification Feedback
  const triggerToast = (msg: string, type: "success" | "error" = "success") => {
    if (type === "success") {
      setSuccessText(msg);
      setTimeout(() => setSuccessText(""), 4000);
    } else {
      setErrorText(msg);
      setTimeout(() => setErrorText(""), 4000);
    }
  };

  // 1. Mark Notification as Read
  const handleReadNotification = async (id: string) => {
    try {
      const res = await fetch(`/api/workflows/notifications/${id}/read`, {
        method: "POST",
        headers: {
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        triggerToast("Notification marked as read");
      }
    } catch (err) {
      triggerToast("Error updating notification status", "error");
    }
  };

  // 2. Retry Notification Dispatch
  const handleRetryNotification = async (id: string) => {
    try {
      const res = await fetch(`/api/workflows/notifications/${id}/retry`, {
        method: "POST",
        headers: {
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(prev => prev.map(n => n.id === id ? data.notification : n));
        triggerToast("Notification dispatch retried successfully");
      }
    } catch (err) {
      triggerToast("Failed to retry notification dispatch", "error");
    }
  };

  // 3. Trigger Event-Driven Notification for Test
  const handleTriggerTestNotification = async () => {
    try {
      const res = await fetch("/api/workflows/notifications/trigger-event", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify({ eventType: triggerEventName })
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(prev => [data.notification, ...prev]);
        triggerToast(`Notification fired for event: "${triggerEventName}"`);
      }
    } catch (err) {
      triggerToast("Failed to trigger event-driven notification", "error");
    }
  };

  // 4. Submit Role Request
  const handleRoleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleForm.justification.trim()) {
      triggerToast("justification cannot be empty", "error");
      return;
    }
    try {
      const res = await fetch("/api/workflows/roles/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify(roleForm)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Role submission failed");
      }
      const data = await res.json();
      setRoleRequests(prev => [...prev, data.request]);
      setRoleForm(prev => ({ ...prev, justification: "" }));
      triggerToast("Role extension request submitted successfully!");
      fetchDashboard();
    } catch (err: any) {
      triggerToast(err.message, "error");
    }
  };

  // 5. Approve Role Assignment with MFA
  const handleApproveRoleRequest = async (id: string) => {
    const token = mfaTokens[id] || "";
    if (token !== "123456") {
      setMfaErrors(prev => ({ ...prev, [id]: "Invalid MFA token. Enter 123456 for testing." }));
      return;
    }
    setMfaErrors(prev => ({ ...prev, [id]: "" }));
    try {
      const res = await fetch(`/api/workflows/roles/${id}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify({ mfaToken: token })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Approval failed");
      }
      triggerToast("Delegation approved & activated. Role active on system!");
      fetchDashboard();
    } catch (err: any) {
      triggerToast(err.message, "error");
    }
  };

  // 6. Submit Data Quality Query Response
  const handleDQResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dqForm.id || !dqForm.response.trim()) {
      triggerToast("Query Selection and response are required", "error");
      return;
    }
    try {
      const res = await fetch(`/api/workflows/data-quality/${dqForm.id}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify({
          response: dqForm.response,
          correctionProposal: dqForm.correctionProposal,
          evidenceUrl: dqForm.evidenceUrl
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Response failed");
      }
      triggerToast("Data Quality query correction submitted!");
      setDqForm({ id: "", response: "", correctionProposal: "", evidenceUrl: "" });
      fetchDashboard();
    } catch (err: any) {
      triggerToast(err.message, "error");
    }
  };

  // 7. Resolve Data Quality Query
  const handleDQResolve = async (id: string) => {
    try {
      const res = await fetch(`/api/workflows/data-quality/${id}/resolve`, {
        method: "POST",
        headers: {
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        }
      });
      if (res.ok) {
        triggerToast("Discrepancy resolved. Case closed.");
        fetchDashboard();
      }
    } catch (err) {
      triggerToast("Failed to close EMIS query", "error");
    }
  };

  // 8. Submit Curriculum Support Case
  const handleCurriculumRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!curriculumForm.details.trim()) {
      triggerToast("Please provide details of curriculum concern", "error");
      return;
    }
    try {
      const res = await fetch("/api/workflows/curriculum/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify(curriculumForm)
      });
      if (!res.ok) throw new Error("Curriculum ticket failed");
      triggerToast("CAPS Curriculum support requested successfully!");
      setCurriculumForm(prev => ({ ...prev, details: "" }));
      fetchDashboard();
    } catch (err) {
      triggerToast("Failed to file curriculum support request", "error");
    }
  };

  // 9. Submit Tech Support Ticket
  const handleTechRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!techForm.details.trim()) {
      triggerToast("Please input tech symptoms", "error");
      return;
    }
    try {
      const res = await fetch("/api/workflows/tech/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify(techForm)
      });
      if (!res.ok) throw new Error("Tech ticket failed");
      triggerToast("Technical support ticket created!");
      setTechForm(prev => ({ ...prev, details: "" }));
      fetchDashboard();
    } catch (err) {
      triggerToast("Failed to create support ticket", "error");
    }
  };

  // 10. Convert Support Ticket to Security Incident
  const handleTechSecurityConversion = async (id: string) => {
    try {
      const res = await fetch(`/api/workflows/tech/${id}/security-conversion`, {
        method: "POST",
        headers: {
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        }
      });
      if (res.ok) {
        triggerToast("CRITICAL: Converted to security incident. Provincial Security alerted.");
        fetchDashboard();
      }
    } catch (err) {
      triggerToast("Failed conversion", "error");
    }
  };

  // 11. Submit Learner Intervention Record with Diagnosis Prevention (POPIA)
  const handleInterventionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interventionForm.concern.trim() || !interventionForm.interventionPlan.trim()) {
      triggerToast("Concern and Intervention Plan details are required", "error");
      return;
    }

    // Client-side clinical safety guard (barring medical diagnostics)
    const lowerText = (interventionForm.concern + " " + interventionForm.interventionPlan).toLowerCase();
    const forbiddenLabels = ["adhd", "dyslexia", "autism", "add", "bipolar", "depression", "anxiety", "clinical", "handicap", "disorder", "diagnosed"];
    const matchedLabel = forbiddenLabels.find(label => lowerText.includes(label));
    if (matchedLabel) {
      setErrorText(`Intervention Blocked: Found forbidden clinical/psychological label "${matchedLabel}". Educational support cards must focus purely on CAPS academic symptoms to prevent medical-labeling (POPIA & Health Act isolation).`);
      return;
    }

    try {
      setErrorText("");
      const res = await fetch("/api/workflows/interventions/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeActor.uid,
          "x-role-assignment-id": activeActor.assignmentId
        },
        body: JSON.stringify(interventionForm)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error);
      }
      triggerToast("Intervention Plan successfully logged without clinical tags!");
      setInterventionForm(prev => ({ ...prev, concern: "", interventionPlan: "" }));
      fetchDashboard();
    } catch (err: any) {
      setErrorText(err.message);
    }
  };

  return (
    <div id="workflows_notifs_portal" className="flex-1 bg-[#0A0909] text-[#FAFAFA] min-h-screen p-6 font-sans">
      
      {/* Top Section - Brand and Simulator Control */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-[#2A2727] gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 rounded bg-orange-600/10 text-orange-500 text-xs font-bold uppercase tracking-widest border border-orange-500/20">
              Stage 14 Release
            </span>
            <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            Cross-Portal Workflows & Notification Engine
          </h1>
          <p className="text-[#AAA6A6] text-xs">
            Dynamic system integrating Role-Assignments, Data-Quality queries, CAPS Curriculum tickets, and POPIA-compliant Interventions.
          </p>
        </div>

        {/* Actor Switching Sandbox */}
        <div className="bg-[#151414] border border-[#2A2727] p-3.5 rounded-2xl max-w-md w-full">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#E6E6E6]">
              <Users className="h-3.5 w-3.5 text-orange-400" />
              <span>Simulate Workspace User:</span>
            </div>
            <span className="text-[10px] font-mono bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded border border-orange-500/20">
              Role Boundary Sandbox
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1 mb-2">
            {SIMULATED_ACTORS.map((actor) => (
              <button
                key={actor.uid}
                onClick={() => {
                  setActiveActor(actor);
                  triggerToast(`Switched workspace to ${actor.name} (${actor.role})`);
                }}
                className={`text-left text-[11px] p-2 rounded-xl transition-all ${
                  activeActor.uid === actor.uid 
                    ? "bg-[#2196F3]/15 border border-[#2196F3] text-white font-bold" 
                    : "bg-[#201E1E]/40 hover:bg-[#201E1E] text-[#AAA6A6] border border-transparent"
                }`}
              >
                <div className="truncate font-semibold">{actor.name}</div>
                <div className="text-[9px] text-[#706C6C] truncate">{actor.role}</div>
              </button>
            ))}
          </div>
          <p className="text-[10px] text-orange-400 font-mono italic text-center">
            Selected active actor profile provides target scope authorization.
          </p>
        </div>
      </div>

      {/* Errors / Success Banners */}
      {errorText && (
        <div className="mb-6 p-4 bg-red-950/20 border-l-4 border-red-500 text-red-200 text-xs rounded-r-xl flex items-start gap-2 animate-fadeIn">
          <ShieldAlert className="h-4 w-4 text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-bold">Execution Safety Guard Triggered</p>
            <p>{errorText}</p>
          </div>
        </div>
      )}

      {successText && (
        <div className="mb-6 p-4 bg-emerald-950/20 border-l-4 border-emerald-500 text-emerald-200 text-xs rounded-r-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="h-4 w-4 text-emerald-400" />
          <p className="font-medium">{successText}</p>
        </div>
      )}

      {/* Main Grid: Left Tabs Nav, Right Active Window */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Navigation Tabs */}
        <div className="lg:col-span-3 space-y-2">
          <div className="text-[10px] uppercase font-bold text-[#706C6C] tracking-widest pl-3 mb-2">
            Workflows Core
          </div>
          
          <button
            onClick={() => setActiveTab("tasks")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "tasks"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#2196F3]" />
              <span>Unified Task Centre</span>
            </div>
            {tasks.length > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {tasks.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("notifications")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "notifications"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#2196F3]" />
              <span>Notification Log</span>
            </div>
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="bg-[#CF8316] text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>

          <div className="text-[10px] uppercase font-bold text-[#706C6C] tracking-widest pl-3 mt-6 mb-2">
            Cross-Portal Case Pipelines
          </div>

          <button
            onClick={() => setActiveTab("delegation")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "delegation"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-orange-500" />
              <span>Role-Delegation Requests</span>
            </div>
            <span className="text-[10px] font-mono text-[#706C6C]">Active</span>
          </button>

          <button
            onClick={() => setActiveTab("quality")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "quality"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-teal-400" />
              <span>EMIS Data-Quality Hub</span>
            </div>
            <span className="text-[10px] font-mono text-[#706C6C]">Active</span>
          </button>

          <button
            onClick={() => setActiveTab("curriculum")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "curriculum"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-400" />
              <span>Curriculum Support (CAPS)</span>
            </div>
            <span className="text-[10px] font-mono text-[#706C6C]">Active</span>
          </button>

          <button
            onClick={() => setActiveTab("tech")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "tech"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-yellow-500" />
              <span>Technical Tickets & Security</span>
            </div>
            <span className="text-[10px] font-mono text-[#706C6C]">Active</span>
          </button>

          <button
            onClick={() => setActiveTab("interventions")}
            className={`w-full text-left p-3.5 rounded-2xl flex items-center justify-between text-xs transition-all ${
              activeTab === "interventions"
                ? "bg-[#2196F3]/10 text-white font-bold border-l-4 border-[#2196F3]"
                : "bg-[#151414] text-[#AAA6A6] hover:bg-[#201E1E]"
            }`}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <span>POPIA Intervention Register</span>
            </div>
            <span className="text-[10px] font-mono text-[#706C6C]">Protected</span>
          </button>

        </div>

        {/* Content Panel */}
        <div className="lg:col-span-9 bg-[#111010] border border-[#2A2727] rounded-3xl p-6">
          
          {/* ========================================================= */}
          {/* TAB 1: UNIFIED TASK CENTRE ("My Tasks") */}
          {/* ========================================================= */}
          {activeTab === "tasks" && (
            <div className="space-y-6">
              <div className="border-b border-[#2A2727] pb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ClipboardList className="h-5 w-5 text-[#2196F3]" />
                    <span>My Action Tasks</span>
                  </h2>
                  <p className="text-xs text-[#AAA6A6]">
                    Administrative cases escalated to your active role assignment: <strong className="text-white font-mono">{activeActor.role}</strong>.
                  </p>
                </div>
                <button
                  onClick={fetchDashboard}
                  className="p-1.5 hover:bg-[#2A2727] rounded-lg text-[#AAA6A6] hover:text-white"
                  title="Refresh Tasks"
                >
                  <RefreshCw className="h-4 w-4 animate-spin-hover" />
                </button>
              </div>

              {tasks.length === 0 ? (
                <div className="p-12 text-center bg-[#151414]/30 rounded-2xl border border-dashed border-[#2A2727]">
                  <CheckSquare className="h-8 w-8 text-[#706C6C] mx-auto mb-3" />
                  <p className="text-white font-semibold text-sm">All Tasks Cleared</p>
                  <p className="text-[#AAA6A6] text-xs">There are no outstanding workflow actions for your active profile.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div 
                      key={task.id}
                      className="p-4 rounded-2xl bg-[#151414] border border-[#2A2727] hover:border-[#3A3737] transition-all space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[9px] font-mono font-bold tracking-widest uppercase bg-[#2196F3]/10 text-[#2196F3] px-2 py-0.5 rounded">
                              {task.sourceWorkflow}
                            </span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                              task.priority === "High" || task.priority === "Critical"
                                ? "bg-red-500/10 text-red-500"
                                : "bg-[#AAA6A6]/10 text-[#AAA6A6]"
                            }`}>
                              {task.priority} Priority
                            </span>
                          </div>
                          <h3 className="text-sm font-extrabold text-white">{task.taskTitle}</h3>
                          <p className="text-xs text-[#AAA6A6] mt-1">
                            <span className="font-semibold text-white">Action Required:</span> {task.actionRequired}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-orange-400 font-mono">Due: {task.dueDate}</div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-2 ${
                            task.status === "Completed" 
                              ? "bg-emerald-500/10 text-emerald-400" 
                              : "bg-amber-500/10 text-amber-500"
                          }`}>
                            {task.status}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Task Workspace Actions */}
                      {task.status === "Pending" && (
                        <div className="p-3 bg-[#1B1A1A] rounded-xl border border-[#2A2727] space-y-3">
                          <p className="text-[11px] font-semibold text-[#E6E6E6]">Execute Task Resolution:</p>
                          
                          {/* Case A: Approve Role Delegation Request */}
                          {task.sourceWorkflow === "Role Assignment" && (
                            <div className="space-y-2">
                              <div className="flex flex-col md:flex-row gap-3 items-end">
                                <div className="flex-1">
                                  <label className="block text-[10px] text-[#AAA6A6] font-mono mb-1">
                                    MFA Token Code (Required):
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="Enter 123456"
                                    value={mfaTokens[task.workflowId] || ""}
                                    onChange={(e) => setMfaTokens({ ...mfaTokens, [task.workflowId]: e.target.value })}
                                    className="w-full bg-[#0A0909] text-white border border-[#3A3737] rounded-xl p-2 text-xs font-mono"
                                  />
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleApproveRoleRequest(task.workflowId)}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Approve & Delegate Role</span>
                                  </button>
                                </div>
                              </div>
                              {mfaErrors[task.workflowId] && (
                                <p className="text-xs text-red-400 font-mono italic">{mfaErrors[task.workflowId]}</p>
                              )}
                              <p className="text-[9px] text-[#706C6C] italic font-mono">
                                Security Check: approving role extension triggers Multi-Factor handshake (Demo code: 123456).
                              </p>
                            </div>
                          )}

                          {/* Case B: Resolve Data Quality Discrepancies */}
                          {task.sourceWorkflow === "Data Quality" && (
                            <form onSubmit={handleDQResponse} className="space-y-3">
                              <input type="hidden" value={task.workflowId} />
                              <div>
                                <label className="block text-[10px] text-[#AAA6A6] mb-1">
                                  Explain Discrepancy response & Corrective Action:
                                </label>
                                <textarea
                                  required
                                  rows={2}
                                  placeholder="Provide school candidate reconciliation..."
                                  value={dqForm.response}
                                  onChange={(e) => setDqForm({ ...dqForm, id: task.workflowId, response: e.target.value })}
                                  className="w-full bg-[#0A0909] text-white border border-[#3A3737] rounded-xl p-2 text-xs"
                                />
                              </div>
                              <div className="flex flex-col md:flex-row gap-3">
                                <div className="flex-1">
                                  <label className="block text-[10px] text-[#AAA6A6] mb-1">
                                    Proposed DB Count correction:
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Set candidate count to 112"
                                    value={dqForm.correctionProposal}
                                    onChange={(e) => setDqForm({ ...dqForm, id: task.workflowId, correctionProposal: e.target.value })}
                                    className="w-full bg-[#0A0909] text-white border border-[#3A3737] rounded-xl p-2 text-xs"
                                  />
                                </div>
                                <div className="flex-1">
                                  <label className="block text-[10px] text-[#AAA6A6] mb-1">
                                    Uploaded Verification PDF Reference:
                                  </label>
                                  <input
                                    type="text"
                                    readOnly
                                    value={dqForm.evidenceUrl}
                                    className="w-full bg-[#0A0909] text-[#706C6C] border border-[#3A3737] rounded-xl p-2 text-xs font-mono"
                                  />
                                </div>
                              </div>
                              <button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all"
                              >
                                Submit Quality Correction Response
                              </button>
                            </form>
                          )}

                          {/* Case C: Monitor academic interventions */}
                          {task.sourceWorkflow === "Learner Intervention" && (
                            <div className="flex gap-2">
                              <button
                                onClick={async () => {
                                  triggerToast("Marked Academic Intervention as Reviewed and Active");
                                  fetchDashboard();
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                              >
                                Log Review Compliant
                              </button>
                              <button
                                onClick={async () => {
                                  triggerToast("Escalated academic study failure to District Curriculum specialist");
                                  fetchDashboard();
                                }}
                                className="bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-500/20 text-xs font-bold px-4 py-2 rounded-xl transition-all"
                              >
                                Escalate to District HOD
                              </button>
                            </div>
                          )}

                          {/* Case D: IT support ticket */}
                          {task.sourceWorkflow === "Technical Support" && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleTechSecurityConversion(task.workflowId)}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 transition-all"
                              >
                                <ShieldAlert className="h-3.5 w-3.5" />
                                <span>Convert to Security Incident</span>
                              </button>
                              <button
                                onClick={async () => {
                                  triggerToast("Support ticket closed successfully.");
                                  fetchDashboard();
                                }}
                                className="bg-[#2A2727] hover:bg-[#3A3737] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                              >
                                Close Ticket
                              </button>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: NOTIFICATION INBOX LOG */}
          {/* ========================================================= */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              
              <div className="border-b border-[#2A2727] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Bell className="h-5 w-5 text-[#CF8316]" />
                    <span>Real-Time Notifications</span>
                  </h2>
                  <p className="text-xs text-[#AAA6A6]">
                    Security monitoring alerts and event-driven dispatches for {activeActor.name}.
                  </p>
                </div>
                
                {/* Sandbox Dispatch Trigger */}
                <div className="bg-[#1C1A1A] p-3 rounded-2xl border border-[#2A2727] flex items-center gap-2">
                  <div className="text-[10px] text-[#AAA6A6] font-mono">Test Trigger Event:</div>
                  <select
                    value={triggerEventName}
                    onChange={(e) => setTriggerEventName(e.target.value)}
                    className="bg-[#0A0909] text-white text-xs rounded-lg p-1.5 border border-[#3A3737]"
                  >
                    <option value="New role assignment">New role assignment</option>
                    <option value="Assignment expiry">Assignment expiry</option>
                    <option value="Failed login">Failed login (MFA Warn)</option>
                    <option value="Suspicious session">Suspicious session</option>
                    <option value="AI marking complete">AI marking complete</option>
                    <option value="Security incident">Security incident (Incident conversion)</option>
                  </select>
                  <button
                    onClick={handleTriggerTestNotification}
                    className="p-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-all"
                    title="Fire Event Now"
                  >
                    <Zap className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {notifications.length === 0 ? (
                <div className="p-12 text-center bg-[#151414]/30 rounded-2xl border border-dashed border-[#2A2727]">
                  <Bell className="h-8 w-8 text-[#706C6C] mx-auto mb-3" />
                  <p className="text-white font-semibold text-sm font-sans">Inbox Empty</p>
                  <p className="text-[#AAA6A6] text-xs">No active notification traces recorded for this user profile.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notif) => {
                    const isSecurityAlert = ["Failed login", "Suspicious session", "Security incident"].includes(notif.eventType);
                    return (
                      <div 
                        key={notif.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isSecurityAlert 
                            ? "bg-red-950/10 border-red-500/30 hover:border-red-500/50" 
                            : notif.read 
                              ? "bg-[#151414]/50 border-[#2A2727] opacity-60" 
                              : "bg-[#151414] border-[#2A2727] hover:border-[#3A3737]"
                        } flex flex-col md:flex-row md:items-center justify-between gap-4`}
                      >
                        <div className="flex items-start gap-3">
                          {isSecurityAlert ? (
                            <ShieldAlert className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0 animate-bounce" />
                          ) : (
                            <Bell className="h-5 w-5 text-[#2196F3] mt-0.5 flex-shrink-0" />
                          )}
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                                isSecurityAlert ? "bg-red-500/20 text-red-400" : "bg-orange-500/10 text-orange-400"
                              }`}>
                                {notif.eventType}
                              </span>
                              <span className="text-[9px] font-mono text-[#706C6C]">{new Date(notif.dateCreated).toLocaleTimeString()}</span>
                              <span className="text-[9px] font-mono text-white/40 bg-white/5 px-1.5 py-0.5 rounded uppercase">
                                Channel: {notif.channel}
                              </span>
                            </div>
                            <p className="text-xs text-white font-medium">{notif.message}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-center">
                          {notif.deliveryStatus === "Failed" && (
                            <button
                              onClick={() => handleRetryNotification(notif.id)}
                              className="text-[10px] font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2 py-1 rounded-xl transition-all border border-red-500/20"
                            >
                              Retry Dispatch
                            </button>
                          )}
                          {!notif.read && (
                            <button
                              onClick={() => handleReadNotification(notif.id)}
                              className="p-1.5 bg-[#201E1E] hover:bg-[#2A2727] rounded-lg text-[#AAA6A6] hover:text-white"
                              title="Dismiss Alert"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: ROLE-DELEGATION REQUESTS */}
          {/* ========================================================= */}
          {activeTab === "delegation" && (
            <div className="space-y-6">
              <div className="border-b border-[#2A2727] pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Shield className="h-5 w-5 text-orange-500" />
                  <span>Delegation & Extended Access requests</span>
                </h2>
                <p className="text-xs text-[#AAA6A6]">
                  File role promotion and organizational access extension requests with secure digital certification.
                </p>
              </div>

              {/* Create Request Form */}
              <form onSubmit={handleRoleRequest} className="bg-[#151414] p-4 rounded-2xl border border-[#2A2727] space-y-4">
                <h3 className="text-sm font-extrabold text-white">Create Extended Scope Request</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Target Role Promotion:</label>
                    <select
                      value={roleForm.targetRole}
                      onChange={(e) => setRoleForm({ ...roleForm, targetRole: e.target.value })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    >
                      <option value="Head of Department">Head of Department (HOD)</option>
                      <option value="Subject Head">Subject Head</option>
                      <option value="School Administrator">School Administrator</option>
                      <option value="School IT Support">School IT Support</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Delegation Scope:</label>
                    <select
                      value={roleForm.scope}
                      onChange={(e) => setRoleForm({ ...roleForm, scope: e.target.value as any })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    >
                      <option value="School">School Level Scope</option>
                      <option value="District">District Hub Scope</option>
                      <option value="Provincial">Provincial Hub Scope</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Target School/Org Identifier:</label>
                    <input
                      type="text"
                      value={roleForm.scopeId}
                      onChange={(e) => setRoleForm({ ...roleForm, scopeId: e.target.value })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Select Certifying Approver:</label>
                    <select
                      value={roleForm.approverUid}
                      onChange={(e) => {
                        const actor = SIMULATED_ACTORS.find(a => a.uid === e.target.value);
                        setRoleForm({ 
                          ...roleForm, 
                          approverUid: e.target.value,
                          approverName: actor ? actor.name : "Approver" 
                        });
                      }}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    >
                      <option value="usr_school_principal">Mrs. Z. Khumalo (School Principal)</option>
                      <option value="usr_dist_emis">Dr. A. Dlamini (District EMIS Official)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Justification / Reason:</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Assigned as acting math department lead CAPS calculus."
                      value={roleForm.justification}
                      onChange={(e) => setRoleForm({ ...roleForm, justification: e.target.value })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all"
                >
                  Submit Delegation Request
                </button>
              </form>

              {/* History / list */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">Delegation History & Active Logs</h3>
                {roleRequests.map((req) => (
                  <div key={req.id} className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[9px] font-mono bg-white/10 px-2 py-0.5 rounded">{req.id}</span>
                        <span className={`text-[10px] font-bold ${
                          req.status === "Approved" ? "text-emerald-400" : req.status === "Pending" ? "text-amber-500" : "text-red-400"
                        }`}>{req.status}</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-white">{req.userName} requested {req.targetRole}</h4>
                      <p className="text-[11px] text-[#AAA6A6]">{req.justification}</p>
                    </div>
                    <div className="text-right text-[11px] text-[#706C6C]">
                      <div>Approver: {req.approverName}</div>
                      <div>MFA Checked: {req.mfaChecked ? "Yes" : "No"}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: EMIS DATA QUALITY HUB */}
          {/* ========================================================= */}
          {activeTab === "quality" && (
            <div className="space-y-6">
              <div className="border-b border-[#2A2727] pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Layers className="h-5 w-5 text-teal-400" />
                  <span>District EMIS Data Quality Audits</span>
                </h2>
                <p className="text-xs text-[#AAA6A6]">
                  Cross-portal data discrepancy queries generated between District hubs and local school candidate registers.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl text-center">
                  <div className="text-xs text-[#706C6C] uppercase font-bold">Total Discrepancies Flagged</div>
                  <div className="text-3xl font-black text-teal-400 mt-2">{dataQueries.length}</div>
                </div>
                <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl text-center">
                  <div className="text-xs text-[#706C6C] uppercase font-bold">Pending school replies</div>
                  <div className="text-3xl font-black text-amber-500 mt-2">
                    {dataQueries.filter(q => q.status === "Query Created").length}
                  </div>
                </div>
                <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl text-center">
                  <div className="text-xs text-[#706C6C] uppercase font-bold">Resolved cases</div>
                  <div className="text-3xl font-black text-emerald-400 mt-2">
                    {dataQueries.filter(q => q.status === "Approved").length}
                  </div>
                </div>
              </div>

              {/* Data Quality list */}
              <div className="space-y-4">
                {dataQueries.map((query) => (
                  <div key={query.id} className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono bg-teal-500/10 text-teal-400 px-2.5 py-0.5 rounded">
                          {query.status}
                        </span>
                        <h3 className="text-sm font-extrabold text-white mt-1.5">{query.title}</h3>
                        <p className="text-xs text-[#AAA6A6] mt-1">{query.details}</p>
                      </div>
                      <span className="text-[10px] text-[#706C6C] font-mono">{query.id}</span>
                    </div>

                    {query.schoolResponse && (
                      <div className="p-3 bg-[#0A0909] rounded-xl border border-[#2A2727] space-y-2">
                        <p className="text-[11px] font-bold text-white">School Response & Evidence Reference:</p>
                        <p className="text-xs text-[#AAA6A6]">{query.schoolResponse}</p>
                        {query.correctionProposal && (
                          <div className="text-xs text-teal-400 font-mono">Proposed correction: {query.correctionProposal}</div>
                        )}
                        <a 
                          href="#" 
                          onClick={(e) => { e.preventDefault(); triggerToast("Loaded verification register PDF reference securely"); }}
                          className="text-[10px] text-blue-400 underline font-mono block"
                        >
                          View Uploaded Register Reference ({query.evidenceUrl})
                        </a>
                      </div>
                    )}

                    {/* Step History */}
                    <div className="border-t border-[#2A2727] pt-3">
                      <p className="text-[10px] font-mono text-[#706C6C] uppercase tracking-wider mb-2">Audit History Traces</p>
                      <div className="space-y-1.5 pl-2 border-l border-[#2A2727]">
                        {query.history.map((step: any, idx: number) => (
                          <div key={idx} className="text-[11px] text-[#AAA6A6]">
                            <span className="font-semibold text-white">[{step.step}]</span> {step.comment} —{" "}
                            <span className="text-[9px] text-[#706C6C]">{step.actor} @ {new Date(step.timestamp).toLocaleTimeString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Admin Actions */}
                    {query.status === "School Responded" && activeActor.role === "District EMIS Official" && (
                      <button
                        onClick={() => handleDQResolve(query.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all"
                      >
                        Approve correction & Close Discrepancy Query
                      </button>
                    )}

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 5: CURRICULUM SUPPORT (CAPS) */}
          {/* ========================================================= */}
          {activeTab === "curriculum" && (
            <div className="space-y-6">
              <div className="border-b border-[#2A2727] pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-400" />
                  <span>CAPS Curriculum Support Cases</span>
                </h2>
                <p className="text-xs text-[#AAA6A6]">
                  File lesson plan assistance tickets, track Specialist assignments and log curriculum support intervention recommendations.
                </p>
              </div>

              {/* Create curriculum support ticket */}
              {activeActor.role === "Teacher / HOD" && (
                <form onSubmit={handleCurriculumRequest} className="bg-[#151414] p-4 border border-[#2A2727] rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">Request Curriculum Assistance</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-[#AAA6A6] mb-1">CAPS Subject:</label>
                      <input
                        type="text"
                        value={curriculumForm.subject}
                        onChange={(e) => setCurriculumForm({ ...curriculumForm, subject: e.target.value })}
                        className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#AAA6A6] mb-1">Target Grade:</label>
                      <input
                        type="text"
                        value={curriculumForm.grade}
                        onChange={(e) => setCurriculumForm({ ...curriculumForm, grade: e.target.value })}
                        className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#AAA6A6] mb-1">Priority Level:</label>
                      <select
                        value={curriculumForm.priority}
                        onChange={(e) => setCurriculumForm({ ...curriculumForm, priority: e.target.value as any })}
                        className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Detail Curriculum Concern (e.g., lesson plan bottlenecks):</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="e.g., Educator requires calculus planning assistance for standard optimizations..."
                      value={curriculumForm.details}
                      onChange={(e) => setCurriculumForm({ ...curriculumForm, details: e.target.value })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all"
                  >
                    File Support Case
                  </button>
                </form>
              )}

              {/* Active Curriculum Support Tickets */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white">Active Curriculum Cases</h3>
                {curriculumRequests.map((req) => (
                  <div key={req.id} className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                            {req.status}
                          </span>
                          <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded">
                            {req.priority} Priority
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-white">{req.subject} ({req.grade}) Requested by {req.teacherName}</h4>
                        <p className="text-xs text-[#AAA6A6] mt-1">{req.details}</p>
                      </div>
                      <span className="text-[10px] font-mono text-[#706C6C]">{req.id}</span>
                    </div>

                    <div className="text-[11px] text-[#706C6C] italic font-mono">
                      Created: {new Date(req.dateCreated).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 6: TECHNICAL SUPPORT & SECURITY ESCALATIONS */}
          {/* ========================================================= */}
          {activeTab === "tech" && (
            <div className="space-y-6">
              <div className="border-b border-[#2A2727] pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Settings className="h-5 w-5 text-yellow-500" />
                  <span>Technical Support & Security conversion</span>
                </h2>
                <p className="text-xs text-[#AAA6A6]">
                  Troubleshoot synchronizations, connectivity, or immediately escalate anomalies to Provincial security incidents.
                </p>
              </div>

              {/* Tech Form */}
              <form onSubmit={handleTechRequest} className="bg-[#151414] p-4 border border-[#2A2727] rounded-2xl space-y-4">
                <h3 className="text-xs font-bold uppercase text-white">Create Technical Support Case</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Issue Category:</label>
                    <select
                      value={techForm.category}
                      onChange={(e) => setTechForm({ ...techForm, category: e.target.value as any })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    >
                      <option value="Connectivity">Connectivity failure</option>
                      <option value="Database Sync">LURITS database sync delay</option>
                      <option value="Hardware">Hardware asset defect</option>
                      <option value="Security Incident">Suspicious login / access anomaly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">Severity / Impact:</label>
                    <select
                      value={techForm.severity}
                      onChange={(e) => setTechForm({ ...techForm, severity: e.target.value as any })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#AAA6A6] mb-1">Details of technical issue:</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Describe symptoms, sync heartbeat timeouts, or diagnostic anomalies..."
                    value={techForm.details}
                    onChange={(e) => setTechForm({ ...techForm, details: e.target.value })}
                    className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                  />
                </div>

                <div className="p-3 bg-[#0A0909] rounded-xl border border-[#2A2727]">
                  <div className="text-[10px] text-yellow-500 font-mono flex items-center gap-1">
                    <Monitor className="h-3.5 w-3.5" />
                    <span>Auto-captured Client Diagnostics:</span>
                  </div>
                  <p className="text-[9px] text-[#706C6C] font-mono mt-1">
                    Platform: Iframe Linux Container; Engine: React 18 / Vite Client; LURITS sync: Heartbeat active.
                  </p>
                </div>

                <button
                  type="submit"
                  className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all"
                >
                  File Tech Case
                </button>
              </form>

              {/* Tickets list */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white font-sans">Active Tech Tickets</h3>
                {techTickets.map((t) => (
                  <div key={t.id} className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[9px] font-mono bg-white/10 px-2 py-0.5 rounded">{t.id}</span>
                        <span className={`text-[10px] font-bold ${
                          t.isSecurityIncident ? "text-red-500 animate-pulse" : "text-yellow-500"
                        }`}>
                          {t.isSecurityIncident ? "Converted Security Incident" : t.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-extrabold text-white">{t.category} ticket ({t.severity})</h4>
                      <p className="text-xs text-[#AAA6A6]">{t.details}</p>
                    </div>

                    {activeActor.role === "Principal" && !t.isSecurityIncident && (
                      <button
                        onClick={() => handleTechSecurityConversion(t.id)}
                        className="bg-red-900 hover:bg-red-950 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg border border-red-500/30 transition-all flex items-center gap-1"
                      >
                        <ShieldAlert className="h-3 w-3" />
                        <span>Escalate to Security</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 7: POPIA-COMPLIANT INTERVENTION REGISTER */}
          {/* ========================================================= */}
          {activeTab === "interventions" && (
            <div className="space-y-6">
              <div className="border-b border-[#2A2727] pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-emerald-600/15 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold tracking-widest px-2 py-0.5 rounded">
                    POPIA Clinical Safety Checked
                  </span>
                  <span className="bg-[#2196F3]/10 text-[#2196F3] text-[9px] font-bold px-2 py-0.5 rounded">
                    South African Schools Act Isolated
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-400" />
                  <span>Academic Remedial & Intervention Register</span>
                </h2>
                <p className="text-xs text-[#AAA6A6]">
                  Strict Privacy Rule: Educational planners must only track academic benchmarks (e.g. math tests, reading counts). <strong>DO NOT label, diagnose or record medical, behavioral or mental health conditions</strong> to retain clinical integrity.
                </p>
              </div>

              {/* Form to log concern */}
              {activeActor.role === "Teacher / HOD" && (
                <form onSubmit={handleInterventionRequest} className="bg-[#151414] p-4 border border-[#2A2727] rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold uppercase text-white">Log Academic Performance Concern</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-[#AAA6A6] mb-1">Select Learner Reference:</label>
                      <select
                        value={interventionForm.learnerId}
                        onChange={(e) => {
                          const name = e.target.value === "lrn_lungelo" ? "Lungelo Mtshali" : "Sanele Sithole";
                          setInterventionForm({ ...interventionForm, learnerId: e.target.value, learnerName: name });
                        }}
                        className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5 font-mono"
                      >
                        <option value="lrn_lungelo">lrn_lungelo (Lungelo Mtshali)</option>
                        <option value="lrn_sanele">lrn_sanele (Sanele Sithole)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#AAA6A6] mb-1">Reconciliation Evidence:</label>
                      <input
                        type="text"
                        value={interventionForm.evidence}
                        onChange={(e) => setInterventionForm({ ...interventionForm, evidence: e.target.value })}
                        className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#AAA6A6] mb-1">Review Date:</label>
                      <input
                        type="date"
                        value={interventionForm.reviewDate}
                        onChange={(e) => setInterventionForm({ ...interventionForm, reviewDate: e.target.value })}
                        className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">
                      Academic Concern Description (No Clinical Diagnoses Labels):
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Focus strictly on performance: e.g. Learner fails to compute second order limits, downward performance trend from 65% to 42%..."
                      value={interventionForm.concern}
                      onChange={(e) => setInterventionForm({ ...interventionForm, concern: e.target.value })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    />
                    <p className="text-[10px] text-yellow-500 font-mono mt-1">
                      ⚠️ Writing terms like "ADHD", "Autism", "Dyslexia" or "clinical" will trigger compile isolation block.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs text-[#AAA6A6] mb-1">
                      Corrective Action / Academic Study Plan:
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="e.g. Afternoon study hall 2x weekly focusing on limit definition; home practice workbook modules 3 and 4..."
                      value={interventionForm.interventionPlan}
                      onChange={(e) => setInterventionForm({ ...interventionForm, interventionPlan: e.target.value })}
                      className="w-full bg-[#0A0909] text-white text-xs border border-[#2A2727] rounded-xl p-2.5"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all"
                  >
                    Register Clean Educational Intervention Card
                  </button>
                </form>
              )}

              {/* Interventions log */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white">School Intervention Tracking Register</h3>
                {interventions.map((item) => (
                  <div key={item.id} className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                          {item.status}
                        </span>
                        <h4 className="text-sm font-extrabold text-white mt-1.5">{item.learnerName} ({item.learnerId})</h4>
                        <p className="text-xs text-[#AAA6A6] mt-1">
                          <span className="font-bold text-white">academic Concern:</span> {item.concern}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-[#706C6C]">{item.id}</span>
                    </div>

                    <div className="p-3 bg-[#0A0909] rounded-xl border border-[#2A2727]">
                      <div className="text-[11px] font-bold text-white">Structured Study Plan:</div>
                      <p className="text-xs text-[#AAA6A6] mt-1">{item.interventionPlan}</p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#706C6C] font-mono">
                      <div>Logged by: {item.teacherName}</div>
                      <div>Next review: {item.reviewDate}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
