import React, { useState, useEffect } from 'react';
import { 
  Sparkles, BarChart2, Shield, Users, BookOpen, Clock, AlertTriangle, FileText, 
  Settings, LogIn, Plus, CheckCircle, Search, HelpCircle, Bell, User, MapPin, 
  ArrowRight, ChevronRight, Download, Eye, Layers, Filter, Trash, Calendar, 
  Phone, Mail, Award, Check, RefreshCw, Smartphone, Monitor, Info, ListTodo,
  TrendingUp, Home, CheckSquare, XCircle, Menu, X, FileSpreadsheet, Lock,
  Sun, Moon, ShieldCheck, ShieldAlert, Cpu, Wifi, WifiOff, Database, Activity, FileCode
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell 
} from 'recharts';

import { StakeholderRole, GranularRole, RoleAssignment } from './types';
import { 
  provincesData, gpDistricts, schoolsData, learnersData, 
  interventionsData, incidentsData, defaultInsights, teacherSchedule, 
  districtActionQueue, recommendedSpongeinLessons, nationalSummary 
} from './mockData';
import SpongeinIntelligence from './components/SpongeinIntelligence';
import AIMarkingPortal from './components/AIMarkingPortal';
import IdentityFramework from './components/IdentityFramework';
import NationalPortals from './components/NationalPortals';
import ProvincialPortals from './components/ProvincialPortals';
import DistrictPortals from './components/DistrictPortals';
import SchoolPortals from './components/SchoolPortals';
import { TeacherPortal } from './components/TeacherPortal';
import { InvigilatorPortal } from './components/InvigilatorPortal';
import { SchoolITPortal } from './components/SchoolITPortal';
import { ParentPortal } from './components/ParentPortal';
import WorkflowsAndNotificationsPortal from './components/WorkflowsAndNotificationsPortal';
import BusinessContinuityPortal from './components/BusinessContinuityPortal';
import SecurityOperations from './components/SecurityOperations';
import ReportBuilder from './components/ReportBuilder';
import UATSecurityReview from './components/UATSecurityReview';
import { StudentStreamingPortal } from './components/StudentStreamingPortal';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('spongein-theme') as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    localStorage.setItem('spongein-theme', theme);
  }, [theme]);

  // Authentication & Global state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [currentRole, setCurrentRole] = useState<StakeholderRole>('national');
  const [currentGranularRole, setCurrentGranularRole] = useState<GranularRole>('National System Administrator');
  const [currentUserUid, setCurrentUserUid] = useState<string>('usr_nat_admin');
  const [academicYear, setAcademicYear] = useState<string>('2026');
  const [selectedProvince, setSelectedProvince] = useState<string>('GP');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ek_south');
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('sch_phakamani');
  const [selectedLearnerId, setSelectedLearnerId] = useState<string>('lrn_lungelo');
  
  // Custom interactive states
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  
  // Simulated database arrays (allowing interactive additions)
  const [interventions, setInterventions] = useState(interventionsData);
  const [incidents, setIncidents] = useState(incidentsData);
  const [actionQueue, setActionQueue] = useState(districtActionQueue);
  const [activeLearners, setActiveLearners] = useState(learnersData);
  
  // Form submission states
  const [newInterventionTitle, setNewInterventionTitle] = useState('');
  const [newInterventionTarget, setNewInterventionTarget] = useState('');
  const [newInterventionStrategy, setNewInterventionStrategy] = useState('');
  const [newInterventionRisk, setNewInterventionRisk] = useState('');
  const [showAddInterventionModal, setShowAddInterventionModal] = useState(false);

  const [newIncidentTitle, setNewIncidentTitle] = useState('');
  const [newIncidentSchool, setNewIncidentSchool] = useState('Phakamani Secondary School');
  const [newIncidentCategory, setNewIncidentCategory] = useState<'Infrastructure' | 'Discipline' | 'Safety' | 'Staffing'>('Infrastructure');
  const [newIncidentSeverity, setNewIncidentSeverity] = useState<'Low' | 'Medium' | 'Critical'>('Medium');
  const [newIncidentDesc, setNewIncidentDesc] = useState('');
  const [showAddIncidentModal, setShowAddIncidentModal] = useState(false);

  // Attendance taking mockup state
  const [todaysAttendance, setTodaysAttendance] = useState<{ [key: string]: boolean }>({
    'lrn_thandeka': true,
    'lrn_lungelo': false,
    'lrn_sanele': false,
    'lrn_chloe': true,
    'lrn_bandile': true,
  });
  const [attendanceSubmitted, setAttendanceSubmitted] = useState(false);

  // Marks entering mockup state
  const [markFormGrade, setMarkFormGrade] = useState('Grade 12');
  const [markFormSubject, setMarkFormSubject] = useState('Mathematics');
  const [markFormTestName, setMarkFormTestName] = useState('Term 2 CAPS Standardized Test');
  const [tempMarks, setTempMarks] = useState<{ [key: string]: number }>({
    'lrn_thandeka': 76,
    'lrn_lungelo': 41,
    'lrn_sanele': 28,
    'lrn_chloe': 92,
    'lrn_bandile': 54,
  });
  const [marksSubmitted, setMarksSubmitted] = useState(false);

  // Selected sub-tab for granular sections
  const [activeModuleTab, setActiveModuleTab] = useState<string>('Command Centre');

  // Sync timestamp indicator
  const [lastSync, setLastSync] = useState<string>('12:35:14 (Real-time synced)');
  const handleManualSync = () => {
    const time = new Date().toLocaleTimeString();
    setLastSync(`${time} (Forced refresh successful)`);
  };

  // Helper to change roles and automatically align the corresponding sidebar tabs
  const handleRoleChange = (role: StakeholderRole) => {
    setCurrentRole(role);
    if (role === 'national') {
      setActiveModuleTab('Command Centre');
      setCurrentUserUid('usr_nat_admin');
      setCurrentGranularRole('National System Administrator');
    } else if (role === 'provincial') {
      setActiveModuleTab('Provinces');
      setCurrentUserUid('usr_prov_admin');
      setCurrentGranularRole('Provincial System Administrator');
    } else if (role === 'district') {
      setActiveModuleTab('Districts');
      setCurrentUserUid('usr_dist_dir');
      setCurrentGranularRole('District Director');
    } else if (role === 'school') {
      setActiveModuleTab('Schools');
      setCurrentUserUid('usr_school_principal');
      setCurrentGranularRole('Principal');
    } else if (role === 'teacher') {
      setActiveModuleTab('Teacher Workspace');
      setCurrentUserUid('usr_teacher_cele');
      setCurrentGranularRole('Teacher');
    } else if (role === 'parent') {
      setActiveModuleTab('Parent Mobile Portal');
      setCurrentUserUid('usr_parent_dlamini');
      setCurrentGranularRole('Parent or Guardian');
    } else if (role === 'learner') {
      setActiveModuleTab('Learner Operating System');
      setCurrentUserUid('usr_learner_dlamini');
      setCurrentGranularRole('Learner');
    } else if (role === 'invigilator') {
      setActiveModuleTab('Invigilator Portal');
      setCurrentUserUid('usr_teacher_cele');
      setCurrentGranularRole('Invigilator');
    } else if (role === 'itsupport') {
      setActiveModuleTab('School IT Portal');
      setCurrentUserUid('usr_teacher_cele');
      setCurrentGranularRole('School IT Support');
    } else if (role === 'admin') {
      setActiveModuleTab('Spongein Admin');
      setCurrentUserUid('usr_nat_admin');
      setCurrentGranularRole('National System Administrator');
    }
  };

  // Custom AI Intelligence Action Apply Integration
  const handleAIActionApply = (actionText: string) => {
    const newAct = {
      id: `act_${Date.now()}`,
      text: `AI Rec: ${actionText.substring(0, 70)}...`,
      category: "Urgent",
      actionType: "Review"
    };
    setActionQueue(prev => [newAct, ...prev]);
    alert("Spongein Intelligence action dispatched to the District Action Queue successfully!");
  };

  // Province selector drill down callback
  const handleProvinceDrilldown = (provinceCode: string) => {
    setSelectedProvince(provinceCode);
    setActiveModuleTab('Districts');
  };

  // District selector drill down callback
  const handleDistrictDrilldown = (districtId: string) => {
    setSelectedDistrict(districtId);
    setActiveModuleTab('Schools');
  };

  // School selector drill down callback
  const handleSchoolDrilldown = (schoolId: string) => {
    setSelectedSchoolId(schoolId);
    setActiveModuleTab('School Profile');
  };

  // Learner selector drill down callback
  const handleLearnerDrilldown = (learnerId: string) => {
    setSelectedLearnerId(learnerId);
    setActiveModuleTab('Learner Portfolio');
  };

  // Handle addition of standard intervention plans
  const handleCreateIntervention = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInterventionTitle || !newInterventionTarget) return;

    const newPlan = {
      id: `int_${Date.now()}`,
      title: newInterventionTitle,
      targetType: 'School' as const,
      targetName: newInterventionTarget,
      subject: 'Mathematics',
      grade: 12,
      riskFactor: newInterventionRisk || 'General academic underperformance',
      strategy: newInterventionStrategy || 'Spongein-tailored video intervention pathways',
      status: 'Active' as const,
      createdBy: `${currentRole.toUpperCase()} Administrator`,
      dateCreated: '2026-06-25',
      reviewDate: '2026-08-30',
      progressPercentage: 15
    };

    setInterventions(prev => [newPlan, ...prev]);
    setShowAddInterventionModal(false);
    setNewInterventionTitle('');
    setNewInterventionTarget('');
    setNewInterventionStrategy('');
    setNewInterventionRisk('');
  };

  // Handle addition of custom incidents
  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncidentTitle || !newIncidentDesc) return;

    const newInc = {
      id: `inc_${Date.now()}`,
      title: newIncidentTitle,
      schoolName: newIncidentSchool,
      emisNumber: '900543299',
      severity: newIncidentSeverity,
      category: newIncidentCategory,
      status: 'Open' as const,
      reportedDate: '2026-06-25',
      description: newIncidentDesc
    };

    setIncidents(prev => [newInc, ...prev]);
    setShowAddIncidentModal(false);
    setNewIncidentTitle('');
    setNewIncidentDesc('');
  };

  const removeQueueAction = (id: string) => {
    setActionQueue(prev => prev.filter(item => item.id !== id));
  };

  // Filter list of schools based on search
  const filteredSchools = schoolsData.filter(sch => 
    sch.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
    sch.emisNumber.includes(globalSearch)
  );

  // Filter learners based on search
  const filteredLearners = activeLearners.filter(lrn => 
    `${lrn.name} ${lrn.surname}`.toLowerCase().includes(globalSearch.toLowerCase()) ||
    lrn.idNumber.includes(globalSearch)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0A0A] text-[#FAFAFA] font-sans antialiased overflow-x-hidden selection:bg-red-600/30">
      
      {/* ==================================================
          AUTHENTICATION WRAPPER / DEMO LOGIN SCREEN
          ================================================== */}
      {!isLoggedIn ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/20 via-black to-black">
          <div className="w-full max-w-md bg-[#151414] border border-[#2A2727] rounded-3xl p-8 space-y-6 shadow-2xl shadow-black">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 bg-[#201E1E] rounded-full border border-[#2A2727] text-[10px] uppercase tracking-wider text-red-500 font-bold">
                <Sparkles className="h-3 w-3 animate-pulse" /> SPONGE<span className="text-white">IN</span> EMIS+
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans mt-2">
                <span className="text-[#E92B2A]">Sponge</span><span className="text-white">in</span> <span className="text-[#E92B2A] font-light">EMIS+</span>
              </h1>
              <p className="text-xs text-[#AAA6A6] max-w-sm mx-auto">
                The modern operating system of South African Basic Education. Dark-first, data-rich and highly intuitive.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-[#AAA6A6] font-semibold">Authorized Role Switcher</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'national', label: 'National DBE' },
                    { id: 'provincial', label: 'Provincial Dept' },
                    { id: 'district', label: 'District Admin' },
                    { id: 'school', label: 'School Principal' },
                    { id: 'teacher', label: 'Educator' },
                    { id: 'parent', label: 'Parent/Guardian' },
                    { id: 'learner', label: 'Learner' },
                    { id: 'admin', label: 'Spongein SuperAdmin' },
                  ].map((roleOption) => (
                    <button
                      key={roleOption.id}
                      onClick={() => setCurrentRole(roleOption.id as StakeholderRole)}
                      className={`py-2 px-3 text-left rounded-xl border transition-all flex items-center justify-between ${
                        currentRole === roleOption.id 
                          ? 'bg-[#E92B2A]/10 border-[#E92B2A] text-white font-bold' 
                          : 'bg-[#201E1E] border-[#2A2727] text-[#AAA6A6] hover:bg-[#2A2727]'
                      }`}
                    >
                      <span>{roleOption.label}</span>
                      {currentRole === roleOption.id && <Check className="h-3.5 w-3.5 text-[#E92B2A]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="p-3.5 bg-[#0B0A0A] rounded-xl border border-[#2A2727] text-[11px] text-[#AAA6A6] space-y-1">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-[#2196F3]" />
                    Mock Credentials Active
                  </div>
                  <p>Logging into EMIS Database with full administrative CAPS capabilities assigned under current role.</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsLoggedIn(true);
                  handleRoleChange(currentRole);
                }}
                className="w-full py-3 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl shadow-xl shadow-red-900/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 text-sm"
              >
                Enter EMIS+ Workspace <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="text-center pt-2">
              <span className="text-[10px] text-[#706C6C]">Department of Basic Education • Republic of South Africa • National Database</span>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* ===================================================
              TOP NAVIGATION SHELL
              =================================================== */}
          <header className="bg-[#151414] border-b border-[#2A2727] sticky top-0 z-40 px-4 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              
              {/* Left Logo and Branding */}
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="lg:hidden p-2 text-[#AAA6A6] hover:text-white hover:bg-[#201E1E] rounded-lg"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-[#E92B2A] flex items-center justify-center font-black text-white text-lg tracking-wider shadow-md shadow-red-900/30">
                    S
                  </div>
                  <div>
                    <span className="text-base font-extrabold tracking-tight"><span className="text-[#E92B2A]">Sponge</span><span className="text-white">in</span></span>
                    <span className="ml-1 text-xs font-bold px-1.5 py-0.5 bg-[#2196F3]/10 text-[#2196F3] border border-[#2196F3]/20 rounded">EMIS+</span>
                  </div>
                </div>
              </div>

              {/* Middle Navigation Selectors */}
              <div className="hidden md:flex items-center gap-3 text-xs">
                {/* Year Selector */}
                <div className="flex items-center gap-1.5 bg-[#201E1E] border border-[#2A2727] rounded-lg px-2.5 py-1.5">
                  <span className="text-[#706C6C] font-semibold">Academic Year:</span>
                  <select 
                    value={academicYear} 
                    onChange={(e) => setAcademicYear(e.target.value)}
                    className="bg-transparent text-white font-bold outline-none cursor-pointer"
                  >
                    <option value="2026" className="bg-[#201E1E]">2026</option>
                    <option value="2025" className="bg-[#201E1E]">2025</option>
                    <option value="2024" className="bg-[#201E1E]">2024</option>
                  </select>
                </div>

                {/* Scope selector */}
                <div className="flex items-center gap-1.5 bg-[#201E1E] border border-[#2A2727] rounded-lg px-2.5 py-1.5">
                  <span className="text-[#706C6C] font-semibold">Province:</span>
                  <select 
                    value={selectedProvince} 
                    onChange={(e) => setSelectedProvince(e.target.value)}
                    className="bg-transparent text-white font-bold outline-none cursor-pointer"
                  >
                    <option value="GP" className="bg-[#201E1E]">Gauteng (GP)</option>
                    <option value="WC" className="bg-[#201E1E]">Western Cape (WC)</option>
                    <option value="KZN" className="bg-[#201E1E]">KwaZulu-Natal (KZN)</option>
                    <option value="EC" className="bg-[#201E1E]">Eastern Cape (EC)</option>
                    <option value="LP" className="bg-[#201E1E]">Limpopo (LP)</option>
                  </select>
                </div>

                {/* Quick Role Fast-Switcher for prototype demonstration */}
                <div className="flex items-center gap-1 bg-[#201E1E] border border-[#2A2727] rounded-lg p-0.5">
                  <span className="text-[9px] text-[#706C6C] px-2 font-bold uppercase tracking-wider">Stakeholder:</span>
                  <select 
                    value={currentRole} 
                    onChange={(e) => handleRoleChange(e.target.value as StakeholderRole)}
                    className="bg-red-950/20 text-[#E92B2A] text-xs font-extrabold outline-none px-2 py-1 rounded cursor-pointer border border-red-500/20"
                  >
                    <option value="national" className="bg-[#201E1E] text-white">National DBE</option>
                    <option value="provincial" className="bg-[#201E1E] text-white">Provincial Dept</option>
                    <option value="district" className="bg-[#201E1E] text-white">District Admin</option>
                    <option value="school" className="bg-[#201E1E] text-white">School Principal</option>
                    <option value="teacher" className="bg-[#201E1E] text-white">Educator Workspace</option>
                    <option value="parent" className="bg-[#201E1E] text-white">Parent Portal</option>
                    <option value="learner" className="bg-[#201E1E] text-white">Learner OS</option>
                    <option value="invigilator" className="bg-[#201E1E] text-white">Invigilator Portal</option>
                    <option value="itsupport" className="bg-[#201E1E] text-white">School IT Support</option>
                    <option value="admin" className="bg-[#201E1E] text-white">Spongein SuperAdmin</option>
                  </select>
                </div>
              </div>

              {/* Right Global Actions */}
              <div className="flex items-center gap-3">
                {/* Search field */}
                <div className="relative hidden sm:block w-48 lg:w-64">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#706C6C]" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Search schools, learners..."
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl pl-9 pr-3 py-2 text-xs text-[#FAFAFA] placeholder-[#706C6C] focus:outline-none focus:border-[#2196F3] transition-all"
                  />
                </div>

                {/* Dynamic Database Sync Indicator */}
                <button 
                  onClick={handleManualSync}
                  className="p-2 text-[#AAA6A6] hover:text-white hover:bg-[#201E1E] rounded-xl transition-all border border-transparent hover:border-[#2A2727] flex items-center gap-1.5"
                  title="Last Synced with Central DBE servers"
                >
                  <RefreshCw className="h-4 w-4 text-[#2196F3] animate-spin-slow" />
                  <span className="text-[10px] hidden lg:inline font-mono text-[#AAA6A6]">{lastSync.split(' ')[0]}</span>
                </button>

                {/* Notifications Alarm icon */}
                <div className="relative">
                  <button className="p-2 text-[#AAA6A6] hover:text-[#FAFAFA] hover:bg-[#201E1E] rounded-xl border border-transparent hover:border-[#2A2727] transition-all">
                    <Bell className="h-4.5 w-4.5 text-[#E92B2A]" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-orange-500 rounded-full animate-pulse"></span>
                  </button>
                </div>

                {/* Theme Toggle Button */}
                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="p-2 text-[#AAA6A6] hover:text-[#FAFAFA] hover:bg-[#201E1E] rounded-xl border border-transparent hover:border-[#2A2727] transition-all flex items-center justify-center"
                  title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4.5 w-4.5 text-[#CF8316]" />
                  ) : (
                    <Moon className="h-4.5 w-4.5 text-[#2196F3]" />
                  )}
                </button>

                 {/* Profile Display / Log Out Button */}
                 <div className="flex items-center gap-2 pl-2 border-l border-[#2A2727]">
                   <button 
                     onClick={() => setActiveModuleTab('My Identity Profile')}
                     className="flex items-center gap-2 text-left hover:opacity-80 transition-all focus:outline-none"
                     title="View My Identity Profile"
                   >
                     <div className="h-8 w-8 rounded-full bg-[#201E1E] border border-[#2A2727] flex items-center justify-center text-xs font-bold text-white">
                       {currentRole.substring(0, 2).toUpperCase()}
                     </div>
                     <div className="hidden xl:block text-left text-[11px]">
                       <div className="font-bold text-white uppercase tracking-tight">{currentRole} account</div>
                       <div className="text-[#706C6C]">info@btwbtw.com</div>
                     </div>
                   </button>
                   <button 
                     onClick={() => setIsLoggedIn(false)}
                     className="p-1.5 text-[#706C6C] hover:text-[#E92B2A] rounded-lg hover:bg-red-500/10"
                     title="Log Out / Switch Role"
                   >
                     <Lock className="h-4 w-4" />
                   </button>
                 </div>

              </div>
            </div>
          </header>

          {/* ===================================================
              MAIN MULTI-PORTAL INTERACTION GRID
              =================================================== */}
          <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto">
            
            {/* LEFT COLLAPSIBLE SIDEBAR */}
            <aside 
              className={`bg-[#151414] border-r border-[#2A2727] transition-all duration-300 flex flex-col justify-between ${
                isSidebarCollapsed ? 'w-16' : 'w-64'
              } hidden lg:flex`}
            >
              <div className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  {!isSidebarCollapsed && (
                    <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-widest">
                      Modules & Telemetry
                    </span>
                  )}
                  <button 
                    onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                    className="p-1 hover:bg-[#2A2727] rounded text-[#AAA6A6] ml-auto"
                  >
                    {isSidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronRight className="h-4 w-4 transform rotate-180" />}
                  </button>
                </div>

                <nav className="space-y-1">
                  {[
                    { id: 'Command Centre', label: 'Command Centre', role: ['national', 'admin'], icon: <BarChart2 className="h-4 w-4" /> },
                    { id: 'Provinces', label: 'Provinces', role: ['national', 'provincial', 'admin'], icon: <Layers className="h-4 w-4" /> },
                    { id: 'Districts', label: 'District Hub', role: ['national', 'provincial', 'district', 'admin'], icon: <MapPin className="h-4 w-4" /> },
                    { id: 'Schools', label: 'Schools Hub', role: ['national', 'provincial', 'district', 'school', 'admin'], icon: <BookOpen className="h-4 w-4" /> },
                    { id: 'Teacher Workspace', label: 'Teacher Workspace', role: ['teacher', 'admin'], icon: <Clock className="h-4 w-4" /> },
                    { id: 'Parent Mobile Portal', label: 'Parent Portal', role: ['parent', 'admin'], icon: <Smartphone className="h-4 w-4" /> },
                    { id: 'Learner Operating System', label: 'Learner OS', role: ['learner', 'admin'], icon: <Award className="h-4 w-4" /> },
                    { id: 'Interventions', label: 'Interventions', role: ['national', 'provincial', 'district', 'school', 'teacher', 'admin'], icon: <ListTodo className="h-4 w-4" /> },
                    { id: 'Attendance Logs', label: 'Attendance Management', role: ['national', 'provincial', 'district', 'school', 'teacher', 'admin'], icon: <CheckSquare className="h-4 w-4" /> },
                    { id: 'Incidents & Safety', label: 'Safety Incidents', role: ['national', 'provincial', 'district', 'school', 'admin'], icon: <AlertTriangle className="h-4 w-4" /> },
                    { id: 'Academic Performance', label: 'CAPS Performance', role: ['national', 'provincial', 'school', 'teacher', 'admin'], icon: <TrendingUp className="h-4 w-4" /> },
                    { id: 'Reports & Download Centre', label: 'Report Builder', role: ['national', 'provincial', 'district', 'school', 'admin'], icon: <FileSpreadsheet className="h-4 w-4" /> },
                    { id: 'AI Marking Portal', label: 'AI Marking Portal', role: ['national', 'provincial', 'district', 'school', 'teacher', 'admin'], icon: <Sparkles className="h-4 w-4" /> },
                    { id: 'Spongein Admin', label: 'EMIS+ Administration', role: ['admin'], icon: <Settings className="h-4 w-4" /> },
                    { id: 'Invigilator Portal', label: 'Invigilator Portal', role: ['invigilator', 'admin'], icon: <ShieldCheck className="h-4 w-4 text-red-500" /> },
                    { id: 'School IT Portal', label: 'School IT Portal', role: ['itsupport', 'admin'], icon: <Cpu className="h-4 w-4 text-blue-500" /> },
                    { id: 'Workflows & Tasks', label: 'Workflows & Tasks', role: ['national', 'provincial', 'district', 'school', 'teacher', 'parent', 'learner', 'admin'], icon: <ListTodo className="h-4 w-4 text-orange-400" /> },
                    { id: 'Business Continuity', label: 'Business Continuity', role: ['national', 'provincial', 'district', 'school', 'teacher', 'admin'], icon: <WifiOff className="h-4 w-4 text-emerald-400" /> },
                    { id: 'Security Operations', label: 'Security Operations', role: ['national', 'provincial', 'district', 'admin'], icon: <ShieldAlert className="h-4 w-4 text-rose-500" /> },
                    { id: 'UAT & Security Review', label: 'UAT & Security Review', role: ['national', 'provincial', 'district', 'school', 'teacher', 'parent', 'learner', 'admin', 'invigilator', 'itsupport'], icon: <ShieldCheck className="h-4 w-4 text-emerald-500" /> },
                    { id: 'My Identity Profile', label: 'My Identity Profile', role: ['national', 'provincial', 'district', 'school', 'teacher', 'parent', 'learner', 'admin'], icon: <User className="h-4 w-4" /> }
                  ]
                  .filter(tab => tab.role.includes(currentRole))
                  .map((tab) => {
                    const isActive = activeModuleTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveModuleTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all ${
                          isActive 
                            ? 'bg-[#2196F3]/10 text-[#2196F3] border-l-2 border-[#2196F3] font-bold' 
                            : 'text-[#AAA6A6] hover:bg-[#201E1E] hover:text-white'
                        }`}
                      >
                        {tab.icon}
                        {!isSidebarCollapsed && <span className="truncate">{tab.label}</span>}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Sidebar bottom signature */}
              {!isSidebarCollapsed && (
                <div className="p-4 border-t border-[#2A2727] bg-[#0B0A0A]/20">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#CF8316]" />
                    <span className="text-[10px] text-[#706C6C]">Secured by DBE EMIS+</span>
                  </div>
                </div>
              )}
            </aside>

            {/* MOBILE NAVIGATION BAR (Bottom Nav) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#151414] border-t border-[#2A2727] py-2 px-4 z-40 flex justify-around text-[#AAA6A6]">
              {[
                { id: 'Command Centre', label: 'Central', role: ['national', 'admin'], icon: <BarChart2 className="h-5 w-5" /> },
                { id: 'Provinces', label: 'Provinces', role: ['provincial'], icon: <Layers className="h-5 w-5" /> },
                { id: 'Districts', label: 'Districts', role: ['district'], icon: <MapPin className="h-5 w-5" /> },
                { id: 'Schools', label: 'Schools', role: ['school'], icon: <BookOpen className="h-5 w-5" /> },
                { id: 'Teacher Workspace', label: 'Workspace', role: ['teacher'], icon: <Clock className="h-5 w-5" /> },
                { id: 'Parent Mobile Portal', label: 'Parent', role: ['parent'], icon: <Smartphone className="h-5 w-5" /> },
                { id: 'Learner Operating System', label: 'Learner OS', role: ['learner'], icon: <Award className="h-5 w-5" /> },
                { id: 'Interventions', label: 'Remedials', role: ['national', 'provincial', 'district', 'school', 'teacher', 'admin'], icon: <ListTodo className="h-5 w-5" /> },
                { id: 'Invigilator Portal', label: 'Invigilator', role: ['invigilator', 'admin'], icon: <ShieldCheck className="h-5 w-5 text-red-500" /> },
                { id: 'School IT Portal', label: 'School IT', role: ['itsupport', 'admin'], icon: <Cpu className="h-5 w-5 text-blue-500" /> },
                { id: 'Workflows & Tasks', label: 'Workflows & Tasks', role: ['national', 'provincial', 'district', 'school', 'teacher', 'parent', 'learner', 'admin'], icon: <ListTodo className="h-5 w-5 text-orange-400" /> },
                { id: 'Business Continuity', label: 'Business Continuity', role: ['national', 'provincial', 'district', 'school', 'teacher', 'admin'], icon: <WifiOff className="h-5 w-5 text-emerald-400" /> },
                { id: 'My Identity Profile', label: 'Profile', role: ['national', 'provincial', 'district', 'school', 'teacher', 'parent', 'learner', 'admin'], icon: <User className="h-5 w-5" /> }
              ]
              .filter(tab => tab.role.includes(currentRole))
              .slice(0, 6) // maximum 6 on bottom nav
              .map((tab) => {
                const isActive = activeModuleTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveModuleTab(tab.id)}
                    className={`flex flex-col items-center gap-0.5 text-[9px] ${
                      isActive ? 'text-[#2196F3] font-bold' : 'text-[#AAA6A6]'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto pb-24 lg:pb-8">
              
              {/* Context bar / Search filter active badge display */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#151414] border border-[#2A2727] p-3 rounded-2xl">
                <div className="flex items-center gap-2 text-xs text-[#AAA6A6]">
                  <span className="inline-block h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  <span className="font-bold text-white uppercase tracking-wider text-[11px]">{currentRole} portal active</span>
                  <span className="text-[#706C6C]">•</span>
                  <span>Province: <strong className="text-white">{selectedProvince}</strong></span>
                  <span className="text-[#706C6C]">•</span>
                  <span>District Scope: <strong className="text-white">{gpDistricts.find(d => d.id === selectedDistrict)?.name || selectedDistrict}</strong></span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#AAA6A6] hidden sm:inline">Change active role demo simulation:</span>
                  <div className="flex flex-wrap gap-1">
                    {['national', 'provincial', 'district', 'school', 'teacher', 'parent', 'learner'].map(role => (
                      <button
                        key={role}
                        onClick={() => handleRoleChange(role as StakeholderRole)}
                        className={`px-2 py-1 text-[10px] font-extrabold rounded-lg capitalize border transition-all ${
                          currentRole === role 
                            ? 'bg-[#E92B2A] text-white border-transparent' 
                            : 'bg-[#201E1E] text-[#AAA6A6] border-[#2A2727] hover:bg-[#2A2727]'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ===================================================
                  MODULE 1: NATIONAL COMMAND CENTRE (NATIONAL DBE)
                  =================================================== */}
              {activeModuleTab === 'Command Centre' && (
                <NationalPortals
                  activeGranularRole={currentGranularRole}
                  currentUserUid={currentUserUid}
                  onSwitchGranularRole={(role) => {
                    setCurrentGranularRole(role);
                    if (role === 'National System Administrator') {
                      setCurrentUserUid('usr_nat_admin');
                    } else if (role === 'National EMIS Official') {
                      setCurrentUserUid('usr_nat_emis');
                    } else if (role === 'National Curriculum Official') {
                      setCurrentUserUid('usr_nat_curr');
                    } else if (role === 'National Auditor') {
                      setCurrentUserUid('usr_nat_auditor');
                    } else if (role === 'National Read-Only Executive') {
                      setCurrentUserUid('usr_nat_exec');
                    }
                  }}
                />
              )}

              {/* ===================================================
                  MODULE 2: PROVINCIAL PERFORMANCE DASHBOARD (GP DEFAULT)
                  =================================================== */}
              {activeModuleTab === 'Provinces' && (() => {
                const activeAssignment: RoleAssignment = {
                  assignmentId: currentUserUid === 'usr_prov_admin' ? 'asg_prov_admin' :
                                currentUserUid === 'usr_prov_emis' ? 'asg_prov_emis' :
                                currentUserUid === 'usr_prov_curr' ? 'asg_prov_curr' :
                                currentUserUid === 'usr_prov_sec' ? 'asg_prov_sec' :
                                currentUserUid === 'usr_prov_exec' ? 'asg_prov_exec' :
                                currentUserUid === 'usr_wc_admin' ? 'asg_wc_admin' : 'asg_prov_curr',
                  userId: currentUserUid,
                  roleCode: currentGranularRole,
                  organisationType: 'Provincial',
                  organisationId: currentUserUid === 'usr_wc_admin' ? 'prov_wc' : 'prov_gauteng',
                  provinceId: currentUserUid === 'usr_wc_admin' ? 'wc' : 'gp',
                  startDate: '2026-01-01',
                  endDate: '2026-12-31',
                  status: 'Active',
                  createdAt: '2026-01-01'
                };

                return (
                  <ProvincialPortals
                    activeGranularRole={currentGranularRole}
                    currentUserUid={currentUserUid}
                    activeAssignment={activeAssignment}
                    onSwitchGranularRole={(role) => {
                      setCurrentGranularRole(role);
                    }}
                  />
                );
              })()}

              {/* ===================================================
                  MODULE 3: DISTRICT OPERATIONAL DASHBOARD
                  =================================================== */}
              {activeModuleTab === 'Districts' && (() => {
                const roleAssignmentIdMap: Record<string, string> = {
                  'District Director': 'asg_dist_dir',
                  'District EMIS Official': 'asg_dist_emis',
                  'District Curriculum Specialist': 'asg_dist_curr',
                  'Circuit Manager': 'asg_circuit_mgr',
                  'District IT Support Technician': 'asg_dist_it',
                  'District Auditor': 'asg_dist_auditor'
                };

                const isCircuit = currentGranularRole === 'Circuit Manager';

                const activeAssignment: RoleAssignment = {
                  assignmentId: roleAssignmentIdMap[currentGranularRole] || 'asg_dist_dir',
                  userId: currentUserUid,
                  roleCode: currentGranularRole as any,
                  organisationType: isCircuit ? 'Circuit' : 'District',
                  organisationId: isCircuit ? 'cir_ek_south_1' : 'ek_south',
                  provinceId: 'gp',
                  districtId: 'ek_south',
                  circuitId: isCircuit ? 'cir_ek_south_1' : undefined,
                  startDate: '2021-03-01T00:00:00Z',
                  endDate: '2028-03-01T00:00:00Z',
                  status: 'Active',
                  createdAt: '2021-02-18T11:00:00Z'
                };

                return (
                  <DistrictPortals
                    activeGranularRole={currentGranularRole}
                    currentUserUid={currentUserUid}
                    activeAssignment={activeAssignment}
                    onSwitchGranularRole={(role) => {
                      setCurrentGranularRole(role);
                      setCurrentUserUid('usr_dist_dir');
                    }}
                  />
                );
              })()}

              {/* ===================================================
                  MODULE 4: SCHOOLS HUB / DIRECTORY
                  =================================================== */}
              {activeModuleTab === 'Schools' && (() => {
                if (currentRole === 'school') {
                  const activeAsg: RoleAssignment = {
                    assignmentId: 
                      currentUserUid === 'usr_school_deputy' 
                        ? 'asg_deputy_ndlovu' 
                        : currentUserUid === 'usr_school_admin'
                          ? 'asg_school_admin_maponya'
                          : 'asg_principal_khumalo',
                    userId: currentUserUid,
                    roleCode: currentGranularRole as any,
                    organisationType: 'School',
                    organisationId: 'sch_phakamani',
                    provinceId: 'gp',
                    districtId: 'ek_south',
                    circuitId: 'cir_ek_south_1',
                    schoolId: 'sch_phakamani',
                    startDate: currentUserUid === 'usr_school_admin' ? '2024-01-01T00:00:00Z' : '2023-01-01T00:00:00Z',
                    endDate: currentUserUid === 'usr_school_admin' ? '2028-12-31T23:59:59Z' : '2029-01-01T00:00:00Z',
                    status: 'Active',
                    createdAt: '2022-12-05T09:30:00Z'
                  };

                  return (
                    <SchoolPortals
                      activeGranularRole={currentGranularRole}
                      currentUserUid={currentUserUid}
                      activeAssignment={activeAsg}
                      onSwitchGranularRole={(role) => {
                        setCurrentGranularRole(role as any);
                        if (role === 'Principal') {
                          setCurrentUserUid('usr_school_principal');
                        } else if (role === 'Deputy Principal') {
                          setCurrentUserUid('usr_school_deputy');
                        } else if (role === 'School Administrator') {
                          setCurrentUserUid('usr_school_admin');
                        } else if (role === 'Head of Department' || role === 'Subject Head') {
                          setCurrentUserUid('usr_teacher_cele');
                        }
                      }}
                    />
                  );
                }

                return (
                  <div className="space-y-6">
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-extrabold text-white">Schools Central Registry</h2>
                        <p className="text-xs text-[#AAA6A6]">View and search integrated South African public and independent high schools</p>
                      </div>

                      <button 
                        onClick={() => alert("Registration of new schools is reserved for Department of Education Administrators.")}
                        className="px-3 py-2 bg-[#E92B2A] hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <Plus className="h-4 w-4" /> Register New School
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredSchools.map((sch) => (
                        <div 
                          key={sch.id}
                          className="bg-[#151414] border border-[#2A2727] hover:border-[#2196F3] p-5 rounded-2xl relative space-y-4 transition-all"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-xs font-bold text-white uppercase tracking-wider">{sch.name}</h3>
                              <p className="text-[10px] text-[#AAA6A6]">EMIS: {sch.emisNumber} • Quintile {sch.quintile}</p>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              sch.riskLevel === 'High' ? 'bg-red-950 text-red-400' : sch.riskLevel === 'Medium' ? 'bg-amber-950 text-amber-500' : 'bg-emerald-950 text-emerald-400'
                            }`}>
                              {sch.riskLevel} Risk
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-[#201E1E] pt-3">
                            <div className="space-y-0.5">
                              <span className="text-[#706C6C]">Pass Rate</span>
                              <div className="text-white font-bold">{sch.passRate}%</div>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[#706C6C]">Daily Attendance</span>
                              <div className="text-white font-bold">{sch.attendanceRate}%</div>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[#706C6C]">Spongein Tech Usage</span>
                              <div className="text-white font-bold">{sch.spongeinEngagement}%</div>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[#706C6C]">Infrastructure Risk</span>
                              <div className="text-[#CF8316] font-bold">{sch.infrastructureRisk}</div>
                            </div>
                          </div>

                          <button 
                            onClick={() => handleSchoolDrilldown(sch.id)}
                            className="w-full py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-white text-[11px] font-bold rounded-xl transition-all"
                          >
                            View School Profile
                          </button>
                        </div>
                      ))}
                    </div>

                  </div>
                );
              })()}

              {/* ===================================================
                  MODULE: SCHOOL PROFILE (Granular View of a School)
                  =================================================== */}
              {activeModuleTab === 'School Profile' && (
                <div className="space-y-6">
                  {(() => {
                    const sch = schoolsData.find(s => s.id === selectedSchoolId) || schoolsData[1];
                    return (
                      <>
                        <div className="p-6 bg-gradient-to-r from-blue-950/20 via-[#151414] to-[#151414] border border-[#2A2727] rounded-3xl space-y-4">
                          <div className="flex justify-between items-start flex-wrap gap-4">
                            <div>
                              <div className="flex items-center gap-2 text-xs text-[#2196F3] font-bold uppercase tracking-wider mb-1">
                                <BookOpen className="h-4 w-4" /> DBE EMIS Profiler
                              </div>
                              <h2 className="text-2xl font-black text-white">{sch.name}</h2>
                              <p className="text-xs text-[#AAA6A6]">National Quintile {sch.quintile} • GP Province • EMIS Serial {sch.emisNumber}</p>
                            </div>
                            <span className="px-3 py-1 bg-red-950/20 border border-red-500/20 rounded-full text-xs font-bold text-[#E92B2A]">
                              Critical Infrastructure Warning
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                            <div className="bg-[#201E1E] p-3 rounded-xl">
                              <span className="text-[10px] text-[#AAA6A6] uppercase">Total Learners</span>
                              <div className="text-lg font-bold font-mono text-white mt-0.5">{sch.learnersCount}</div>
                            </div>
                            <div className="bg-[#201E1E] p-3 rounded-xl">
                              <span className="text-[10px] text-[#AAA6A6] uppercase">Total Educators</span>
                              <div className="text-lg font-bold font-mono text-white mt-0.5">{sch.educatorsCount}</div>
                            </div>
                            <div className="bg-[#201E1E] p-3 rounded-xl">
                              <span className="text-[10px] text-[#AAA6A6] uppercase">Curriculum CAPS Coverage</span>
                              <div className="text-lg font-bold font-mono text-white mt-0.5">{sch.curriculumCoverage}%</div>
                            </div>
                            <div className="bg-[#201E1E] p-3 rounded-xl">
                              <span className="text-[10px] text-[#AAA6A6] uppercase">Spongein App Engagement</span>
                              <div className="text-lg font-bold font-mono text-[#2196F3] mt-0.5">{sch.spongeinEngagement}%</div>
                            </div>
                          </div>
                        </div>

                        {/* Secondary profile breakdown */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          
                          {/* Left: Active Learners registered under this school */}
                          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Learners Directory (EMIS Registered)</h3>
                            
                            <div className="space-y-2">
                              {activeLearners.filter(l => l.schoolId === sch.id).map(l => (
                                <div 
                                  key={l.id} 
                                  onClick={() => handleLearnerDrilldown(l.id)}
                                  className="p-3 bg-[#201E1E] hover:bg-[#2A2727] rounded-xl border border-[#2A2727] flex items-center justify-between cursor-pointer transition-all"
                                >
                                  <div>
                                    <h4 className="text-xs font-bold text-white">{l.name} {l.surname}</h4>
                                    <span className="text-[10px] text-[#706C6C]">Grade {l.grade}{l.classSection} • Attendance {l.attendanceRate}%</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {l.atRisk && (
                                      <span className="px-2 py-0.5 bg-red-950 text-red-500 rounded text-[9px] font-bold">At Risk</span>
                                    )}
                                    <ChevronRight className="h-4 w-4 text-[#AAA6A6]" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Right: Active interventions targeting this school */}
                          <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Assigned Remedial Interventions</h3>
                            
                            <div className="space-y-3">
                              {interventions.filter(i => i.targetName.includes(sch.name) || i.targetType === 'School').map(i => (
                                <div key={i.id} className="p-3.5 bg-[#201E1E] rounded-xl border border-[#2A2727] space-y-2">
                                  <div className="flex justify-between items-start text-xs">
                                    <h4 className="font-bold text-white">{i.title}</h4>
                                    <span className="px-2 py-0.5 bg-blue-950 text-[#2196F3] rounded text-[9px] font-bold">{i.status}</span>
                                  </div>
                                  <p className="text-[11px] text-[#AAA6A6]">{i.strategy}</p>
                                  <div className="flex items-center justify-between pt-1 text-[10px] text-[#706C6C]">
                                    <span>Created: {i.dateCreated}</span>
                                    <span>Progress: {i.progressPercentage}%</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {/* ===================================================
                  MODULE 5: TEACHER DAILY WORKSPACE (EDUCATOR PORTAL)
                  =================================================== */}
              {activeModuleTab === 'Teacher Workspace' && (
                <TeacherPortal
                  currentUserUid={currentUserUid}
                  activeAssignment={{}}
                  showFeedback={(msg, type) => {
                    alert(`${type === 'success' ? '✅' : '❌'} ${msg}`);
                  }}
                />
              )}

              {/* ===================================================
                  MODULE 6: PARENT MOBILE PORTAL
                  =================================================== */}
              {activeModuleTab === 'Parent Mobile Portal' && (
                <ParentPortal
                  currentUserUid={currentUserUid}
                  showFeedback={(msg, type) => {
                    alert(`${type === 'success' ? '✅' : '❌'} ${msg}`);
                  }}
                />
              )}

              {/* ===================================================
                  MODULE 7: LEARNER PROFILE / PORTFOLIO (GAMIFIED OS)
                  =================================================== */}
              {activeModuleTab === 'Learner Operating System' && (() => {
                const lrn = activeLearners.find(l => l.id === selectedLearnerId) || activeLearners[0];
                return (
                  <StudentStreamingPortal
                    learnerName={lrn.name}
                    learnerSurname={lrn.surname}
                    grade={lrn.grade}
                    classSection={lrn.classSection}
                    schoolName={lrn.schoolName}
                    streak={lrn.learningStreak}
                    points={lrn.spongeinPoints}
                    onUpdatePoints={(newPoints) => {
                      setActiveLearners(prev => prev.map(l => l.id === lrn.id ? { ...l, spongeinPoints: newPoints } : l));
                    }}
                  />
                );
              })()}

              {/* ===================================================
                  MODULE 8: INTERVENTION MANAGEMENT WORKSPACE
                  =================================================== */}
              {activeModuleTab === 'Interventions' && (
                <div className="space-y-6">
                  
                  <div className="flex items-center justify-between flex-wrap gap-4 border-b border-[#2A2727] pb-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-white">Academic Remedial Interventions</h2>
                      <p className="text-xs text-[#AAA6A6]">Assigning targeted Saturday schools and digital resources to sub-grades at risk</p>
                    </div>

                    <button 
                      onClick={() => setShowAddInterventionModal(true)}
                      className="px-3.5 py-2 bg-[#E92B2A] hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Plus className="h-4 w-4" /> Create Intervention Plan
                    </button>
                  </div>

                  {/* Active Interventions Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {interventions.map((plan) => (
                      <div 
                        key={plan.id}
                        className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4 relative overflow-hidden"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] bg-red-950/40 text-[#E92B2A] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                              {plan.targetType} Target
                            </span>
                            <h3 className="text-sm font-extrabold text-white mt-1.5">{plan.title}</h3>
                          </div>
                          <span className="text-xs bg-[#201E1E] px-2 py-1 rounded text-[#AAA6A6] font-mono">
                            {plan.progressPercentage}%
                          </span>
                        </div>

                        <p className="text-xs text-[#AAA6A6] leading-relaxed">
                          <strong className="text-white block mb-0.5">Strategy:</strong>
                          {plan.strategy}
                        </p>

                        <div className="p-3 bg-[#201E1E] rounded-xl text-[11px] space-y-1 text-[#AAA6A6]">
                          <div><strong className="text-white">Target Name:</strong> {plan.targetName}</div>
                          <div><strong className="text-white">Subject context:</strong> {plan.subject} (Grade {plan.grade})</div>
                          <div><strong className="text-white">Risk Factor:</strong> {plan.riskFactor}</div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-[#706C6C] pt-2 border-t border-[#201E1E]">
                          <span>Assigned by: {plan.createdBy}</span>
                          <span>Review: {plan.reviewDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* ===================================================
                  MODULE 9: ATTENDANCE MANAGEMENT HUB
                  =================================================== */}
              {activeModuleTab === 'Attendance Logs' && (
                <div className="space-y-6">
                  
                  <div className="flex justify-between items-center flex-wrap gap-4 border-b border-[#2A2727] pb-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-white">Daily Attendance Management</h2>
                      <p className="text-xs text-[#AAA6A6]">Chronic absenteeism tracking across integrated circuits and provinces</p>
                    </div>

                    <button
                      onClick={() => alert("Broadcasting standard missing-attendance SMS warnings to all district schools...")}
                      className="px-3.5 py-2 bg-[#2196F3] hover:bg-[#42A5F5] text-white rounded-xl text-xs font-bold transition-all"
                    >
                      Broadcast District Reminders
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Left & Center: Absenteeism warnings list */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Learners flag list: Chronic Absenteeism</h3>
                        
                        <div className="space-y-2">
                          {activeLearners.filter(l => l.attendanceRate < 90).map(l => (
                            <div key={l.id} className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                              <div>
                                <span className="font-bold text-white">{l.name} {l.surname}</span>
                                <span className="text-[10px] text-red-400 block">{l.schoolName}</span>
                              </div>
                              <div className="text-right">
                                <span className="text-red-500 font-bold font-mono text-sm block">{l.attendanceRate}%</span>
                                <span className="text-[9px] text-[#706C6C]">Rate</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: National / Regional summary stats */}
                    <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Historical Attendance Trend</h3>
                      
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={[
                            { day: 'Mon', attendance: 95.8 },
                            { day: 'Tue', attendance: 94.2 },
                            { day: 'Wed', attendance: 94.6 },
                            { day: 'Thu', attendance: 93.1 },
                            { day: 'Fri', attendance: 88.4 }, // Weekend dip
                          ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                            <XAxis dataKey="day" stroke="#706C6C" fontSize={11} />
                            <YAxis stroke="#706C6C" fontSize={11} domain={[80, 100]} />
                            <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#FAFAFA' }} />
                            <Area type="monotone" dataKey="attendance" stroke="#E92B2A" fill="rgba(233, 43, 42, 0.1)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <p className="text-[11px] text-[#AAA6A6] text-center">Notable Friday absenteeism occurs in areas affected by Stage 4 load shedding.</p>
                    </div>

                  </div>

                </div>
              )}

              {/* ===================================================
                  MODULE 10: INCIDENTS AND SAFETY LAB
                  =================================================== */}
              {activeModuleTab === 'Incidents & Safety' && (
                <div className="space-y-6">
                  
                  <div className="flex justify-between items-center flex-wrap gap-4 border-b border-[#2A2727] pb-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-white">Central Security & Infrastructure Incidents</h2>
                      <p className="text-xs text-[#AAA6A6]">Monitoring and registering structural damages or safety shortfalls in CAPS schools</p>
                    </div>

                    <button 
                      onClick={() => setShowAddIncidentModal(true)}
                      className="px-3.5 py-2 bg-[#E92B2A] hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <Plus className="h-4 w-4" /> Log Security / Structural Incident
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {incidents.map((inc) => (
                      <div 
                        key={inc.id}
                        className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              inc.severity === 'Critical' ? 'bg-red-950 text-red-400' : 'bg-amber-950 text-amber-500'
                            }`}>
                              {inc.severity} Severity
                            </span>
                            <span className="text-[10px] text-[#706C6C] font-mono">{inc.reportedDate}</span>
                          </div>

                          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">{inc.title}</h3>
                          <p className="text-[10px] text-red-500 font-semibold">{inc.schoolName}</p>
                          <p className="text-xs text-[#AAA6A6] leading-relaxed">{inc.description}</p>
                        </div>

                        <div className="flex justify-between items-center text-[11px] pt-3 border-t border-[#201E1E]">
                          <span className="text-[#AAA6A6]">Status: <strong className="text-white">{inc.status}</strong></span>
                          <button 
                            onClick={() => {
                              alert(`Emergency alert reassigned to the Provincial Director for inspection.`);
                            }}
                            className="text-[#2196F3] font-bold hover:underline"
                          >
                            Escalate Incident
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* ===================================================
                  MODULE 11: ACADEMIC PERFORMANCE ANALYTICS
                  =================================================== */}
              {activeModuleTab === 'Academic Performance' && (
                <div className="space-y-6">
                  
                  <div className="p-6 bg-gradient-to-r from-blue-950/20 via-[#151414] to-[#151414] border border-[#2A2727] rounded-3xl space-y-2">
                    <span className="text-xs text-[#2196F3] font-extrabold uppercase tracking-widest">CAPS Standardized Metrics</span>
                    <h2 className="text-2xl font-black text-white">Academic Performance & Core Learning Analytics</h2>
                    <p className="text-xs text-[#AAA6A6]">Aggregated standardized CAPS term grades and matric projection tracking</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Performance by Subject Area */}
                    <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Subject Grade Performance Distribution (Standardized Tests)</h3>
                      
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[
                            { subject: 'Math', pass: 72, dist: 8 },
                            { subject: 'Science', pass: 68, dist: 12 },
                            { subject: 'English', pass: 85, dist: 4 },
                            { subject: 'isiZulu', pass: 91, dist: 2 },
                            { subject: 'Afrikaans', pass: 78, dist: 6 },
                          ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                            <XAxis dataKey="subject" stroke="#706C6C" fontSize={11} />
                            <YAxis stroke="#706C6C" fontSize={11} />
                            <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#FAFAFA' }} />
                            <Bar dataKey="pass" fill="#2196F3" name="Pass Rate (%)" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Historical Pass Trend */}
                    <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">National Matric Pass-rate Trends (Historic 2021 - 2026 Proj)</h3>
                      
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={[
                            { year: '2021', passRate: 76.4 },
                            { year: '2022', passRate: 80.1 },
                            { year: '2023', passRate: 82.9 },
                            { year: '2024', passRate: 81.3 },
                            { year: '2025', passRate: 82.4 },
                            { year: '2026 (Proj)', passRate: 85.1 },
                          ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                            <XAxis dataKey="year" stroke="#706C6C" fontSize={11} />
                            <YAxis stroke="#706C6C" fontSize={11} domain={[70, 90]} />
                            <Tooltip contentStyle={{ backgroundColor: '#151414', borderColor: '#2A2727', color: '#FAFAFA' }} />
                            <Line type="monotone" dataKey="passRate" stroke="#E92B2A" strokeWidth={3} name="Matric Pass Rate (%)" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ===================================================
                  MODULE 12: REPORTS AND DOWNLOAD CENTRE
                  =================================================== */}
              {activeModuleTab === 'Reports & Download Centre' && (() => {
                const roleAssignmentIdMap: Record<string, string> = {
                  'National System Administrator': 'asg_nat_admin',
                  'National Auditor': 'asg_nat_auditor',
                  'National EMIS Official': 'asg_nat_emis',
                  'National Read-Only Executive': 'asg_nat_exec',
                  'Provincial System Administrator': 'asg_prov_admin',
                  'Provincial EMIS Official': 'asg_prov_emis',
                  'Provincial Curriculum Official': 'asg_prov_curr',
                  'Provincial Security Officer': 'asg_prov_sec',
                  'Provincial Read-Only Executive': 'asg_prov_exec',
                  'District Director': 'asg_dist_dir',
                  'District EMIS Official': 'asg_dist_emis',
                  'District Curriculum Specialist': 'asg_dist_curr',
                  'Circuit Manager': 'asg_circuit_mgr',
                  'District IT Support Technician': 'asg_dist_it',
                  'District Auditor': 'asg_dist_auditor',
                  'Principal': 'asg_principal_khumalo',
                  'Deputy Principal': 'asg_deputy_ndlovu',
                  'School Administrator': 'asg_school_admin_maponya',
                  'Teacher': 'asg_teacher_cele',
                  'Head of Department': 'asg_hod_cele',
                  'Subject Head': 'asg_sh_cele',
                  'School IT Support': 'asg_itsupport_active',
                  'Invigilator': 'asg_invigilator_active'
                };
                const activeAsgId = roleAssignmentIdMap[currentGranularRole] || 'asg_nat_admin';
                return (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center flex-wrap gap-4 border-b border-[#2A2727] pb-4">
                      <div>
                        <h2 className="text-xl font-extrabold text-white">Reports & Education Intelligence</h2>
                        <p className="text-xs text-[#AAA6A6]">Access permission-aware analytics, early-warning indicators, and secure exports</p>
                      </div>
                    </div>
                    <ReportBuilder currentUserId={currentUserUid} activeRoleAssignmentId={activeAsgId} />
                  </div>
                );
              })()}

              {activeModuleTab === 'AI Marking Portal' && (
                <AIMarkingPortal />
              )}

              {/* ===================================================
                  MODULE 13: SPONGEIN ADMIN (SUPERADMIN CONTROLS)
                  =================================================== */}
              {activeModuleTab === 'Spongein Admin' && (
                <div className="space-y-6">
                  
                  <div className="p-6 bg-gradient-to-r from-red-950/20 via-[#151414] to-[#151414] border border-[#2A2727] rounded-3xl space-y-2">
                    <span className="text-xs text-red-500 font-extrabold uppercase tracking-widest">Spongein System Administration</span>
                    <h2 className="text-2xl font-black text-white">System Configuration & Master Integration Keys</h2>
                    <p className="text-xs text-[#AAA6A6]">Control school-based sync keys, active server configurations, API nodes, and global database backups</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Database Health Controls */}
                    <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">National Registry Sync Engines</h3>
                      
                      <div className="space-y-3">
                        <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-white block">National LURITS Integration</span>
                            <span className="text-[10px] text-emerald-400">Online • Live synchronized (2026-06-25)</span>
                          </div>
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        </div>

                        <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-white block">Spongein Central Video Services API</span>
                            <span className="text-[10px] text-emerald-400">Online • 94 ms telemetry latency</span>
                          </div>
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        </div>

                        <div className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-white block">EMIS Automated SMS parents notification loop</span>
                            <span className="text-[10px] text-[#CF8316]">Warning • 14 delayed queues</span>
                          </div>
                          <span className="h-2 w-2 rounded-full bg-[#CF8316]"></span>
                        </div>
                      </div>
                    </div>

                    {/* Security & Access logs */}
                    <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                      <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Access Control Permissions Overrides</h3>
                      
                      <div className="space-y-2 text-xs">
                        <div className="p-2.5 bg-[#201E1E] rounded-lg text-[#AAA6A6]">
                          <strong className="text-white block">National Administrator Access</strong>
                          Allows viewing all 9 provinces, 180 districts, and central budget registers.
                        </div>
                        <div className="p-2.5 bg-[#201E1E] rounded-lg text-[#AAA6A6]">
                          <strong className="text-white block">Circuit Specialist Access</strong>
                          Allows modifying teacher marks registers for verified schools.
                        </div>
                        <div className="p-2.5 bg-[#201E1E] rounded-lg text-[#AAA6A6]">
                          <strong className="text-white block">Parent Signature Permission</strong>
                          Allows signing standard CAPS consent documents securely.
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ===================================================
                  MODULE 14: SPONGEIN IDENTITY & PROFILE FRAMEWORK
                  =================================================== */}
              {activeModuleTab === 'My Identity Profile' && (
                <IdentityFramework 
                  currentActiveRole={currentGranularRole}
                  onRoleChanged={(newRole, activeAsg) => {
                    let mappedRole: StakeholderRole = 'teacher';
                    if (activeAsg) {
                      const rc = activeAsg.roleCode.toLowerCase();
                      if (rc.includes('national')) mappedRole = 'national';
                      else if (rc.includes('provincial')) mappedRole = 'provincial';
                      else if (rc.includes('district')) mappedRole = 'district';
                      else if (rc.includes('principal') || rc.includes('school')) mappedRole = 'school';
                      else if (rc.includes('teacher') || rc.includes('educator') || rc.includes('head of department')) mappedRole = 'teacher';
                      else if (rc.includes('parent') || rc.includes('guardian')) mappedRole = 'parent';
                      else if (rc.includes('learner') || rc.includes('student')) mappedRole = 'learner';
                      else if (rc.includes('invigilator')) mappedRole = 'invigilator';
                      else if (rc.includes('itsupport') || rc.includes('it support') || rc.includes('it-support')) mappedRole = 'itsupport';
                      else if (rc.includes('admin') || rc.includes('superadmin')) mappedRole = 'admin';
                      
                      setCurrentUserUid(activeAsg.userId);
                    }
                    
                    setCurrentRole(mappedRole);
                    setCurrentGranularRole(newRole);
                  }}
                />
              )}

              {/* ===================================================
                  MODULE 15: INVIGILATOR PORTAL
                  =================================================== */}
              {activeModuleTab === 'Invigilator Portal' && (
                <InvigilatorPortal
                  currentUserUid={currentUserUid}
                  getHeaderAssignmentId={() => 'asg_invigilator_active'}
                  showFeedback={(msg, type) => {
                    alert(`${type === 'success' ? '✅' : '❌'} ${msg}`);
                  }}
                />
              )}

              {/* ===================================================
                  MODULE 16: SCHOOL IT PORTAL
                  =================================================== */}
              {activeModuleTab === 'School IT Portal' && (
                <SchoolITPortal
                  currentUserUid={currentUserUid}
                  getHeaderAssignmentId={() => 'asg_itsupport_active'}
                  showFeedback={(msg, type) => {
                    alert(`${type === 'success' ? '✅' : '❌'} ${msg}`);
                  }}
                />
              )}

              {/* ===================================================
                  STAGE 14: WORKFLOWS & TASKS PORTAL
                  =================================================== */}
              {activeModuleTab === 'Workflows & Tasks' && (
                <WorkflowsAndNotificationsPortal
                  currentUserUid={currentUserUid}
                  currentRole={currentRole}
                />
              )}

              {/* ===================================================
                  STAGE 15: BUSINESS CONTINUITY & OFFLINE PORTAL
                  =================================================== */}
              {activeModuleTab === 'Business Continuity' && (
                <BusinessContinuityPortal
                  currentUserUid={currentUserUid}
                  currentRole={currentRole}
                />
              )}

              {/* ===================================================
                  STAGE 16: SECURITY OPERATIONS, AUDITING & INCIDENTS
                  =================================================== */}
              {activeModuleTab === 'Security Operations' && (() => {
                const roleAssignmentIdMap: Record<string, string> = {
                  'National System Administrator': 'asg_nat_admin',
                  'National Auditor': 'asg_nat_auditor',
                  'Provincial System Administrator': 'asg_prov_admin',
                  'Provincial Security Officer': 'asg_prov_sec',
                  'District Director': 'asg_dist_dir',
                  'District EMIS Official': 'asg_dist_emis',
                  'District Curriculum Specialist': 'asg_dist_curr',
                  'Circuit Manager': 'asg_circuit_mgr',
                  'District IT Support Technician': 'asg_dist_it',
                  'District Auditor': 'asg_dist_auditor'
                };
                const activeAsgId = roleAssignmentIdMap[currentGranularRole] || 'asg_nat_admin';
                return (
                  <SecurityOperations
                    currentUserId={currentUserUid}
                    activeRoleAssignmentId={activeAsgId}
                  />
                );
              })()}

              {/* ===================================================
                  STAGE 18: UAT AND SECURITY READINESS REVIEW
                  =================================================== */}
              {activeModuleTab === 'UAT & Security Review' && (() => {
                const roleAssignmentIdMap: Record<string, string> = {
                  'National System Administrator': 'asg_nat_admin',
                  'National Auditor': 'asg_nat_auditor',
                  'Provincial System Administrator': 'asg_prov_admin',
                  'Provincial Security Officer': 'asg_prov_sec',
                  'District Director': 'asg_dist_dir',
                  'District EMIS Official': 'asg_dist_emis',
                  'District Curriculum Specialist': 'asg_dist_curr',
                  'Circuit Manager': 'asg_circuit_mgr',
                  'District IT Support Technician': 'asg_dist_it',
                  'District Auditor': 'asg_dist_auditor'
                };
                const activeAsgId = roleAssignmentIdMap[currentGranularRole] || 'asg_nat_admin';
                return (
                  <UATSecurityReview
                    currentUserId={currentUserUid}
                    activeRoleAssignmentId={activeAsgId}
                  />
                );
              })()}

            </main>
          </div>

          {/* ===================================================
              SPONGEIN INTELLIGENCE FLOATING CHAT ASSISTANT
              =================================================== */}
          <SpongeinIntelligence 
            currentRole={currentRole} 
            currentContext={{
              selectedProvince,
              selectedDistrict,
              selectedSchoolId,
              selectedLearnerId
            }}
            onApplyAction={handleAIActionApply}
          />

          {/* ===================================================
              INTERACTION MODAL: CREATE INTERVENTION PLAN
              =================================================== */}
          {showAddInterventionModal && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Create Remedial Intervention Plan</h3>
                  <button 
                    onClick={() => setShowAddInterventionModal(false)}
                    className="p-1 hover:bg-[#201E1E] text-[#AAA6A6] hover:text-white rounded"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleCreateIntervention} className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Intervention Plan Title</label>
                    <input 
                      type="text" 
                      value={newInterventionTitle} 
                      onChange={(e) => setNewInterventionTitle(e.target.value)}
                      placeholder="e.g. Saturday Algebra Bootcamps" 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Target School or District Name</label>
                    <input 
                      type="text" 
                      value={newInterventionTarget} 
                      onChange={(e) => setNewInterventionTarget(e.target.value)}
                      placeholder="e.g. Siyabonga High School" 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Risk Factors / Reason for Action</label>
                    <input 
                      type="text" 
                      value={newInterventionRisk} 
                      onChange={(e) => setNewInterventionRisk(e.target.value)}
                      placeholder="e.g. Matric pass-rate trend below target" 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Remedial Strategy Detailed Plan</label>
                    <textarea 
                      value={newInterventionStrategy} 
                      onChange={(e) => setNewInterventionStrategy(e.target.value)}
                      placeholder="Detail the weekend schedule, CAPS worksheet alignment, and teacher allocations..." 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A] h-20 resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl transition-all"
                  >
                    Deploy Intervention Plan to DBE Register
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ===================================================
              INTERACTION MODAL: LOG SECURITY / INFRASTRUCTURE INCIDENT
              =================================================== */}
          {showAddIncidentModal && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Log Urgent Safety/Infrastructure Incident</h3>
                  <button 
                    onClick={() => setShowAddIncidentModal(false)}
                    className="p-1 hover:bg-[#201E1E] text-[#AAA6A6] hover:text-white rounded"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleCreateIncident} className="space-y-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Incident Summary Title</label>
                    <input 
                      type="text" 
                      value={newIncidentTitle} 
                      onChange={(e) => setNewIncidentTitle(e.target.value)}
                      placeholder="e.g. Media Center Water Damage" 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[#AAA6A6]">Category</label>
                      <select 
                        value={newIncidentCategory} 
                        onChange={(e) => setNewIncidentCategory(e.target.value as any)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                      >
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Discipline">Discipline</option>
                        <option value="Safety">Safety</option>
                        <option value="Staffing">Staffing</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[#AAA6A6]">Severity Level</label>
                      <select 
                        value={newIncidentSeverity} 
                        onChange={(e) => setNewIncidentSeverity(e.target.value as any)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                      >
                        <option value="Low">Low Severity</option>
                        <option value="Medium">Medium Severity</option>
                        <option value="Critical">Critical Severity</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Affiliated CAPS School</label>
                    <input 
                      type="text" 
                      value={newIncidentSchool} 
                      onChange={(e) => setNewIncidentSchool(e.target.value)}
                      placeholder="e.g. Phakamani Secondary School" 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#AAA6A6]">Detailed Incident Description</label>
                    <textarea 
                      value={newIncidentDesc} 
                      onChange={(e) => setNewIncidentDesc(e.target.value)}
                      placeholder="Detail any damages, immediate physical safety hazards, or teacher requirements..." 
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A] h-20 resize-none"
                      required
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl transition-all"
                  >
                    Commit Incident Report to National Registry
                  </button>
                </form>
              </div>
            </div>
          )}

        </>
      )}

    </div>
  );
}
