import React, { useState, useEffect } from 'react';
import { 
  User, School, BookOpen, Award, AlertTriangle, FileText, CheckCircle, 
  TrendingUp, Plus, Search, Send, Upload, Camera, Check, RotateCcw, 
  ZoomIn, ZoomOut, Lock, Unlock, Sliders, Eye, EyeOff, Activity, 
  FileCheck, AlertCircle, Calendar, MessageSquare, Info, ShieldCheck, 
  ArrowRight, ShieldAlert, CheckSquare, Sparkles, RefreshCw, ChevronLeft, ChevronRight,
  ClipboardCheck, Smartphone, Check as CheckIcon
} from 'lucide-react';

interface TeacherPortalProps {
  currentUserUid: string;
  activeAssignment: any;
  showFeedback: (msg: string, type: 'success' | 'error') => void;
}

export function TeacherPortal({
  currentUserUid,
  activeAssignment,
  showFeedback
}: TeacherPortalProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'classes' | 'lesson-planning' | 'assessment-setup' | 'script-management' | 'review-workspace' | 'marks-register' | 'submission' | 'interventions' | 'profile' | 'marks-attendance'>('dashboard');

  // --- MARKS & ATTENDANCE WORKSPACE STATES ---
  const [mnaSelectedModule, setMnaSelectedModule] = useState<'none' | 'historical-marks' | 'daily-register' | 'review-work' | 'performance-tracking'>('none');
  const [mnaCardStatuses, setMnaCardStatuses] = useState({
    historicalMarks: 'Not started',
    dailyRegister: 'Not started',
    reviewSaved: 'Saved offline',
    performanceTracking: 'Submitted'
  });

  // Guided Help state
  const [mnaShowAssistant, setMnaShowAssistant] = useState(true);

  // Module 1: Historical Marks Capture States
  const [histSubject, setHistSubject] = useState('Mathematics');
  const [histYear, setHistYear] = useState('2026');
  const [histTerm, setHistTerm] = useState('Term 1');
  const [histAsmName, setHistAsmName] = useState('Term 1 Geometry Test');
  const [histAsmType, setHistAsmType] = useState('Test');
  const [histTotalMarks, setHistTotalMarks] = useState<number>(50);
  const [histWeighting, setHistWeighting] = useState<number>(10);
  const [histMarksDraft, setHistMarksDraft] = useState<{ [learnerId: string]: { mark: string; isAbsent: boolean } }>({});
  const [histLastAutosaved, setHistLastAutosaved] = useState<string | null>(null);
  const [histSavedAssessments, setHistSavedAssessments] = useState<any[]>([]);

  // Module 2: Take Daily Register States
  const [regDate, setRegDate] = useState(new Date().toISOString().split('T')[0]);
  const [regSession, setRegSession] = useState('Daily Morning');
  const [regAttendance, setRegAttendance] = useState<{ [learnerId: string]: { status: 'Present' | 'Absent' | 'Late'; reason?: string; notes?: string } }>({});
  const [regLastAutosaved, setRegLastAutosaved] = useState<string | null>(null);

  // Module 3: Review Work States
  const [reviewSyncQueue, setReviewSyncQueue] = useState<any[]>([
    {
      id: 'q_hist_1',
      type: 'Historical Marks',
      title: 'Grade 12A - Mathematics Term 1 Geometry Test',
      details: '3 student marks captured',
      status: 'Saved offline',
      payload: {
        assessmentName: 'Term 1 Geometry Test',
        academicYear: '2026',
        term: 'Term 1',
        subjectId: 'Mathematics',
        classId: '12A',
        totalMarks: 50,
        weighting: 10,
        marks: [
          { learnerId: 'lrn_thandeka', markObtained: 38, isAbsent: false },
          { learnerId: 'lrn_lungelo', markObtained: 22, isAbsent: false },
          { learnerId: 'lrn_sanele', markObtained: null, isAbsent: true }
        ]
      }
    }
  ]);
  const [syncLogs, setSyncLogs] = useState<any[]>([
    { id: 'log_1', type: 'Daily Register', title: 'Grade 12A Attendance 2026-07-02', time: '2026-07-02 08:30', status: 'Synced' }
  ]);
  const [conflictItem, setConflictItem] = useState<any>({
    learnerId: 'lrn_lungelo',
    learnerName: 'Lungelo Dlamini',
    assessmentName: 'Term 1 Geometry Test',
    serverMark: 45,
    localMark: 22,
    serverDate: '2026-03-15T12:00:00Z',
    localDate: '2026-03-15T15:30:00Z'
  });
  const [conflictResolved, setConflictResolved] = useState(false);
  const [conflictJustification, setConflictJustification] = useState('');

  // Module 4: Performance Tracking States
  const [mnaPilotMetrics, setMnaPilotMetrics] = useState<any[]>([]);
  const [mnaSelectedLearnerForMetric, setMnaSelectedLearnerForMetric] = useState<any>(null);

  // Unified Loading and Error States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(!navigator.onLine);

  // Profile data state
  const [profile, setProfile] = useState({
    employeeNumber: 'EMP-2026-9938',
    schoolName: 'Phakamani Secondary School',
    subjects: ['Mathematics', 'Physical Sciences'],
    grades: ['Grade 11', 'Grade 12'],
    classes: ['Grade 12A', 'Grade 11B'],
    hod: 'Mrs. Lindiwe Cele',
    qualifications: 'B.Ed in Senior Phase Mathematics & Science (Wits), Postgraduate Diploma in Digital Education (UJ)',
    teachingResponsibilities: 'Subject lead for Grade 12 Advanced Calculus; SBA test development coordinator; afternoon remedial tutoring mentor.',
    moderationAssignments: 'Internal CAPS moderator for Grade 10 Physical Sciences exam scripts; District peer moderator for Gauteng South Mathematics SBA.',
    notificationPreferences: 'SMS, Email, and In-app push alerts enabled',
    mfaStatus: 'Active (Secured via EMIS Google Authenticator Token)'
  });

  // Local lists synced from backend
  const [classes, setClasses] = useState<any[]>([
    { id: '12A', name: 'Grade 12A', subject: 'Mathematics', learnerCount: 3, gradeLevel: 12 },
    { id: '11B', name: 'Grade 11B', subject: 'Physical Sciences', learnerCount: 2, gradeLevel: 11 }
  ]);
  const [selectedClassId, setSelectedClassId] = useState<string>('12A');
  const [learners, setLearners] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<{ [key: string]: boolean }>({});
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Curriculum Coverage State
  const [coverageTopics, setCoverageTopics] = useState<any[]>([
    { id: 'cov_1', grade: 12, subject: 'Mathematics', topic: 'Calculus: First Principles', isCompleted: true, dateCompleted: '2026-06-10' },
    { id: 'cov_2', grade: 12, subject: 'Mathematics', topic: 'Calculus: Power Rule & Derivatives', isCompleted: true, dateCompleted: '2026-06-18' },
    { id: 'cov_3', grade: 12, subject: 'Mathematics', topic: 'Calculus: Optimization Problems', isCompleted: false },
    { id: 'cov_4', grade: 12, subject: 'Mathematics', topic: 'Probability: Venn Diagrams', isCompleted: false },
    { id: 'cov_5', grade: 11, subject: 'Physical Sciences', topic: 'Chemical Bonding: Lewis Structures', isCompleted: true, dateCompleted: '2026-06-12' },
    { id: 'cov_6', grade: 11, subject: 'Physical Sciences', topic: 'Chemical Bonding: Molecular Shape', isCompleted: false }
  ]);
  const [newCoverageTopic, setNewCoverageTopic] = useState('');

  // Lesson Tasks State
  const [lessonTasks, setLessonTasks] = useState<any[]>([
    { id: 'tsk_1', classId: '12A', subject: 'Mathematics', title: 'Calculus Limits Homework Sheets', deadline: '2026-07-01', description: 'Complete Exercise 4 on limit evaluation from Spongein Math Series v1.', assignedResources: ['v1'] },
    { id: 'tsk_2', classId: '12A', subject: 'Mathematics', title: 'Calculus Optimization Assignment', deadline: '2026-07-05', description: 'Complete practical optimization assignment. Rubrics attached.', assignedResources: ['v2'] }
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [selectedLessonResource, setSelectedLessonResource] = useState<string>('v1');

  // Assessments Setup State
  const [assessments, setAssessments] = useState<any[]>([
    { id: 'asm_1', title: 'Term 2 Standardized Calculus Test', subject: 'Mathematics', grade: 12, weight: 25, totalMarks: 50, date: '2026-07-02', status: 'Pending Approval', version: '1.0', questions: [
      { id: 'q1', aspect: 'Q1.1 First Principles', maxMark: 10, description: 'Evaluate limit from first principles' },
      { id: 'q2', aspect: 'Q1.2 Derivatives', maxMark: 15, description: 'Power rule and chain rule derivatives' },
      { id: 'q3', aspect: 'Q2 Calculus Applications', maxMark: 25, description: 'Real-world optimization problem analysis' }
    ], paperUploaded: true, memoUploaded: true }
  ]);
  const [newAsmTitle, setNewAsmTitle] = useState('');
  const [newAsmWeight, setNewAsmWeight] = useState(25);
  const [newAsmTotalMarks, setNewAsmTotalMarks] = useState(50);
  const [newAsmDate, setNewAsmDate] = useState('2026-07-02');
  const [newAsmQuestions, setNewAsmQuestions] = useState<any[]>([
    { aspect: 'Question 1', maxMark: 20, description: 'Basic theory calculation' }
  ]);

  // Script Management State
  const [scripts, setScripts] = useState<any[]>([
    { id: 'scr_3', learnerId: 'lrn_thandeka', learnerName: 'Thandeka Ndlovu', candidateNum: 'Cand. 1042B', subject: 'Mathematics', grade: 12, assessmentName: 'Term 2 Standardized Calculus Test', teacherVerifiedMark: null, aiProposedMark: 38, aiConfidence: 45, originalTeacherMark: null, moderatorMark: null, status: 'Pending Review', teacherUid: 'usr_teacher_cele', teacherName: 'Mrs. L. Cele', isFlagged: true, flagReason: 'AI low-confidence question trigger (Q2)', overrideReason: '', feedback: '', missingPageDetected: true, pageCount: 2, expectedPageCount: 3, rescanRequested: false },
    { id: 'scr_new_1', learnerId: 'lrn_lungelo', learnerName: 'Lungelo Mtshali', candidateNum: 'Cand. 3948A', subject: 'Mathematics', grade: 12, assessmentName: 'Term 2 Standardized Calculus Test', teacherVerifiedMark: 45, aiProposedMark: 42, aiConfidence: 88, originalTeacherMark: 45, moderatorMark: null, status: 'Completed', teacherUid: 'usr_teacher_cele', teacherName: 'Mrs. L. Cele', isFlagged: false, flagReason: '', overrideReason: 'Correction of Q1.2 calculation error representation.', feedback: 'Great limit evaluation logic.', pageCount: 3, expectedPageCount: 3, rescanRequested: false },
    { id: 'scr_new_2', learnerId: 'lrn_sanele', learnerName: 'Sanele Khumalo', candidateNum: 'Cand. 8841Z', subject: 'Mathematics', grade: 12, assessmentName: 'Term 2 Standardized Calculus Test', teacherVerifiedMark: null, aiProposedMark: 48, aiConfidence: 94, originalTeacherMark: null, moderatorMark: null, status: 'Pending Review', teacherUid: 'usr_teacher_cele', teacherName: 'Mrs. L. Cele', isFlagged: false, flagReason: '', overrideReason: '', feedback: '', pageCount: 3, expectedPageCount: 3, rescanRequested: false }
  ]);
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [scanSimulating, setScanSimulating] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);

  // Review Workspace Active State
  const [selectedScriptId, setSelectedScriptId] = useState<string>('scr_3');
  const [currentReviewPage, setCurrentReviewPage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  
  // Grading Overrides Form
  const [teacherGradedMark, setTeacherGradedMark] = useState<string>('');
  const [teacherGradedFeedback, setTeacherGradedFeedback] = useState<string>('');
  const [teacherOverrideReason, setTeacherOverrideReason] = useState<string>('');

  // Submission Process State
  const [teacherDeclarationChecked, setTeacherDeclarationChecked] = useState(false);
  const [authPin, setAuthPin] = useState('');
  const [isMarksLocked, setIsMarksLocked] = useState(false);

  // Learner Interventions State
  const [interventions, setInterventions] = useState<any[]>([
    { id: 'intv_t1', learnerName: 'Thandeka Ndlovu', basis: 'Assessment performance & Attendance', observation: 'Scored low in calculus optimization. Absent 2 critical Fridays in a row.', recommendation: 'Assign Spongein Calculus rate-of-change modules and schedule a peer tutoring pair session.', dateCreated: '2026-06-25T14:00:00Z', createdBy: 'Mrs. Lindiwe Cele' }
  ]);
  const [newIntvLearnerId, setNewIntvLearnerId] = useState('');
  const [newIntvBasis, setNewIntvBasis] = useState('Assessment performance');
  const [newIntvObservation, setNewIntvObservation] = useState('');
  const [aiRecommendationText, setAiRecommendationText] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Approved communication state
  const [commDialogOpen, setCommDialogOpen] = useState(false);
  const [commTargetLearner, setCommTargetLearner] = useState<any>(null);
  const [selectedCommTemplate, setSelectedCommTemplate] = useState('remedial_support');
  const [commTemplates] = useState({
    remedial_support: {
      subject: 'CAPS Remedial Topic Support Notice',
      body: 'Dear Parent, your child has been flagged for customized CAPS remedial topic support in Mathematics. We have assigned Spongein Lesson Video tutorials to help boost performance. Please monitor their progress.'
    },
    outstanding_sba: {
      subject: 'Outstanding SBA Test Assignment Warning',
      body: 'Dear Parent, this is an official warning that your child has outstanding School-Based Assessment (SBA) marks. Please ensure they complete remedial submissions by Friday.'
    },
    homework_alert: {
      subject: 'Daily Homework Completion Alert',
      body: 'Dear Parent, homework task sequences have been posted to your child\'s Spongein account. Please verify they complete limits derivation exercises tonight.'
    }
  });

  // Offline listener
  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch classes and learners on mount
  useEffect(() => {
    fetchClassData();
  }, [selectedClassId]);

  const fetchClassData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch learners for assigned classes
      const response = await fetch(`/api/school/learners?schoolId=sch_phakamani`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to retrieve assigned class registers.');
      }
      
      // Filter learners by grade of selectedClass
      const targetClass = classes.find(c => c.id === selectedClassId);
      const filtered = data.filter((l: any) => l.grade === (targetClass?.gradeLevel || 12));
      setLearners(filtered);

      // Initialize attendance
      const initialAttendance: { [key: string]: boolean } = {};
      filtered.forEach((l: any) => {
        initialAttendance[l.id] = true; // Default present
      });
      setAttendance(initialAttendance);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- MARKS & ATTENDANCE HOOKS AND HANDLERS ---
  const fetchMnaData = async () => {
    try {
      const resMetrics = await fetch(`/api/teacher/pilot-performance-metrics?classId=${selectedClassId}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        }
      });
      if (resMetrics.ok) {
        const data = await resMetrics.json();
        setMnaPilotMetrics(data.metrics || []);
      }

      const resHist = await fetch(`/api/teacher/historical-marks?classId=${selectedClassId}`, {
        headers: {
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        }
      });
      if (resHist.ok) {
        const data = await resHist.json();
        setHistSavedAssessments(data.assessments || []);
      }
    } catch (err) {
      console.error("Failed to load Marks & Attendance data", err);
    }
  };

  useEffect(() => {
    if (activeTab === 'marks-attendance') {
      fetchMnaData();
    }
  }, [activeTab, selectedClassId]);

  useEffect(() => {
    const initialHist: typeof histMarksDraft = {};
    const initialReg: typeof regAttendance = {};
    learners.forEach(l => {
      initialHist[l.id] = { mark: '', isAbsent: false };
      initialReg[l.id] = { status: 'Present', reason: 'Illness / Medical', notes: '' };
    });
    setHistMarksDraft(initialHist);
    setRegAttendance(initialReg);
  }, [learners]);

  const handleHistMarkChange = (learnerId: string, value: string) => {
    setHistMarksDraft(prev => {
      const updated = {
        ...prev,
        [learnerId]: {
          mark: value,
          isAbsent: !!prev[learnerId]?.isAbsent
        }
      };
      setHistLastAutosaved(new Date().toLocaleTimeString());
      setMnaCardStatuses(statuses => ({ ...statuses, historicalMarks: 'In progress' }));
      return updated;
    });
  };

  const handleHistAbsentChange = (learnerId: string, checked: boolean) => {
    setHistMarksDraft(prev => {
      const updated = {
        ...prev,
        [learnerId]: {
          mark: checked ? '' : prev[learnerId]?.mark || '',
          isAbsent: checked
        }
      };
      setHistLastAutosaved(new Date().toLocaleTimeString());
      setMnaCardStatuses(statuses => ({ ...statuses, historicalMarks: 'In progress' }));
      return updated;
    });
  };

  const getHistDraftErrors = () => {
    const errors: string[] = [];
    Object.keys(histMarksDraft).forEach(learnerId => {
      const draft = histMarksDraft[learnerId];
      const learner = learners.find(l => l.id === learnerId);
      const name = learner ? `${learner.name} ${learner.surname}` : learnerId;
      if (draft) {
        const markNum = Number(draft.mark);
        if (!draft.isAbsent && draft.mark !== '' && (markNum < 0 || markNum > histTotalMarks)) {
          errors.push(`${name}: Mark (${draft.mark}) exceeds the total assessment mark of ${histTotalMarks}.`);
        }
        if (draft.isAbsent && draft.mark !== '' && draft.mark !== null && draft.mark !== undefined) {
          errors.push(`${name}: Learner is marked absent but still has a mark entered (${draft.mark}).`);
        }
      }
    });
    return errors;
  };

  const handleRegStatusChange = (learnerId: string, status: 'Present' | 'Absent' | 'Late') => {
    setRegAttendance(prev => {
      const updated = {
        ...prev,
        [learnerId]: {
          ...prev[learnerId],
          status
        }
      };
      setRegLastAutosaved(new Date().toLocaleTimeString());
      setMnaCardStatuses(statuses => ({ ...statuses, dailyRegister: 'In progress' }));
      return updated;
    });
  };

  const handleRegReasonChange = (learnerId: string, reason: string) => {
    setRegAttendance(prev => {
      const updated = {
        ...prev,
        [learnerId]: {
          ...prev[learnerId],
          reason
        }
      };
      setRegLastAutosaved(new Date().toLocaleTimeString());
      return updated;
    });
  };

  const handleRegNotesChange = (learnerId: string, notes: string) => {
    setRegAttendance(prev => {
      const updated = {
        ...prev,
        [learnerId]: {
          ...prev[learnerId],
          notes
        }
      };
      setRegLastAutosaved(new Date().toLocaleTimeString());
      return updated;
    });
  };

  const handleSaveHistMarksOffline = () => {
    const errors = getHistDraftErrors();
    if (errors.length > 0) {
      showFeedback("Please resolve validation errors before saving offline.", "error");
      return;
    }

    const payloadMarks = Object.keys(histMarksDraft).map(learnerId => ({
      learnerId,
      markObtained: histMarksDraft[learnerId].isAbsent ? null : Number(histMarksDraft[learnerId].mark),
      isAbsent: histMarksDraft[learnerId].isAbsent
    }));

    const queueItem = {
      id: `q_hist_${Date.now()}`,
      type: 'Historical Marks',
      title: `Grade 12A - Mathematics ${histAsmName}`,
      details: `${payloadMarks.length} student marks captured`,
      status: 'Saved offline',
      payload: {
        assessmentName: histAsmName,
        academicYear: histYear,
        term: histTerm,
        subjectId: histSubject,
        classId: selectedClassId,
        totalMarks: histTotalMarks,
        weighting: histWeighting,
        marks: payloadMarks
      }
    };

    setReviewSyncQueue(prev => [queueItem, ...prev]);
    setMnaCardStatuses(statuses => ({ ...statuses, historicalMarks: 'Saved offline' }));
    showFeedback("Historical marks saved locally as offline draft. You can synchronize once online.", "success");
    setMnaSelectedModule('none');
  };

  const handleSubmitHistMarks = async () => {
    const errors = getHistDraftErrors();
    if (errors.length > 0) {
      showFeedback("Please resolve validation errors before submitting.", "error");
      return;
    }

    const payloadMarks = Object.keys(histMarksDraft).map(learnerId => ({
      learnerId,
      markObtained: histMarksDraft[learnerId].isAbsent ? null : Number(histMarksDraft[learnerId].mark),
      isAbsent: histMarksDraft[learnerId].isAbsent
    }));

    setLoading(true);
    try {
      const response = await fetch('/api/teacher/historical-marks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        },
        body: JSON.stringify({
          assessmentName: histAsmName,
          academicYear: histYear,
          term: histTerm,
          subjectId: histSubject,
          classId: selectedClassId,
          totalMarks: histTotalMarks,
          weighting: histWeighting,
          marks: payloadMarks
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to upload marks.");

      setMnaCardStatuses(statuses => ({ ...statuses, historicalMarks: 'Uploaded' }));
      showFeedback(`Historical marks for "${histAsmName}" successfully uploaded & synced to National Database. Audit logs registered.`, "success");
      
      fetchMnaData();
      setMnaSelectedModule('none');
    } catch (err: any) {
      showFeedback(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRegisterOffline = () => {
    const recordsPayload: { [key: string]: boolean } = {};
    Object.keys(regAttendance).forEach(learnerId => {
      recordsPayload[learnerId] = regAttendance[learnerId].status === 'Present';
    });

    const queueItem = {
      id: `q_reg_${Date.now()}`,
      type: 'Daily Register',
      title: `Attendance Register for ${regDate} (${regSession})`,
      details: `${Object.values(regAttendance).filter((v: any) => v.status === 'Present').length}/${learners.length} Present`,
      status: 'Saved offline',
      payload: {
        classId: selectedClassId,
        date: regDate,
        records: recordsPayload
      }
    };

    setReviewSyncQueue(prev => [queueItem, ...prev]);
    setMnaCardStatuses(statuses => ({ ...statuses, dailyRegister: 'Saved offline' }));
    showFeedback("Daily attendance register saved locally as offline draft.", "success");
    setMnaSelectedModule('none');
  };

  const handleSubmitRegister = async () => {
    const recordsPayload: { [key: string]: boolean } = {};
    Object.keys(regAttendance).forEach(learnerId => {
      recordsPayload[learnerId] = regAttendance[learnerId].status === 'Present';
    });

    setLoading(true);
    try {
      const response = await fetch('/api/teacher/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        },
        body: JSON.stringify({
          classId: selectedClassId,
          date: regDate,
          records: recordsPayload
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to sync attendance.");

      setMnaCardStatuses(statuses => ({ ...statuses, dailyRegister: 'Uploaded' }));
      showFeedback(`Successfully committed attendance register for ${selectedClassId} (${Object.values(recordsPayload).filter(v => v).length}/${learners.length} Present) to National EMIS.`, "success");
      setMnaSelectedModule('none');
    } catch (err: any) {
      showFeedback(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResolveConflict = async (useServer: boolean) => {
    if (!useServer && !conflictJustification.trim()) {
      showFeedback("Please provide a justification to override the server mark.", "error");
      return;
    }
    
    setConflictResolved(true);
    const resolvedMark = useServer ? conflictItem.serverMark : conflictItem.localMark;
    
    showFeedback(`Sync Conflict Resolved. Retained ${useServer ? 'Server' : 'Offline'} mark (${resolvedMark}%) for ${conflictItem.learnerName}. Audit decision logged.`, "success");
    setReviewSyncQueue(prev => prev.filter(item => item.id !== 'q_hist_1'));
    setMnaCardStatuses(statuses => ({ ...statuses, reviewSaved: 'Uploaded' }));
  };

  // Record Attendance
  const handleCommitAttendance = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/teacher/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        },
        body: JSON.stringify({
          classId: selectedClassId,
          date: attendanceDate,
          records: attendance
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to commit attendance registers.');
      }
      showFeedback(`Successfully committed attendance register for ${selectedClassId} (${Object.values(attendance).filter(v => v).length}/${learners.length} Present) to National EMIS.`, 'success');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Add Curriculum topic
  const handleAddCoverageTopic = () => {
    if (!newCoverageTopic.trim()) return;
    const targetClass = classes.find(c => c.id === selectedClassId);
    const newTopic = {
      id: `cov_${Date.now()}`,
      grade: targetClass?.gradeLevel || 12,
      subject: targetClass?.subject || 'Mathematics',
      topic: newCoverageTopic,
      isCompleted: false
    };
    setCoverageTopics([...coverageTopics, newTopic]);
    setNewCoverageTopic('');
    showFeedback(`Added lesson topic outline: "${newTopic.topic}"`, 'success');
  };

  const handleToggleCoverage = (id: string) => {
    setCoverageTopics(prev => prev.map(t => {
      if (t.id === id) {
        const nextState = !t.isCompleted;
        return {
          ...t,
          isCompleted: nextState,
          dateCompleted: nextState ? new Date().toISOString().split('T')[0] : undefined
        };
      }
      return t;
    }));
    showFeedback('Curriculum coverage outline checklist updated successfully.', 'success');
  };

  // Add lesson task
  const handleCreateLessonTask = () => {
    if (!newTaskTitle.trim() || !newTaskDeadline) return;
    const targetClass = classes.find(c => c.id === selectedClassId);
    const newTask = {
      id: `tsk_${Date.now()}`,
      classId: selectedClassId,
      subject: targetClass?.subject || 'Mathematics',
      title: newTaskTitle,
      deadline: newTaskDeadline,
      description: newTaskDesc,
      assignedResources: [selectedLessonResource]
    };
    setLessonTasks([...lessonTasks, newTask]);
    setNewTaskTitle('');
    setNewTaskDesc('');
    showFeedback(`Successfully distributed task "${newTask.title}" with learning sequences to ${targetClass?.name}.`, 'success');
  };

  // Create Custom Assessment
  const handleCreateAssessment = () => {
    if (!newAsmTitle.trim()) return;
    const targetClass = classes.find(c => c.id === selectedClassId);
    const newAsm = {
      id: `asm_${Date.now()}`,
      title: newAsmTitle,
      subject: targetClass?.subject || 'Mathematics',
      grade: targetClass?.gradeLevel || 12,
      weight: newAsmWeight,
      totalMarks: newAsmTotalMarks,
      date: newAsmDate,
      status: 'Pending Approval',
      version: '1.0',
      questions: newAsmQuestions.map((q, idx) => ({
        id: `q${idx + 1}`,
        aspect: q.aspect,
        maxMark: q.maxMark,
        description: q.description
      })),
      paperUploaded: true,
      memoUploaded: true
    };
    setAssessments([...assessments, newAsm]);
    setNewAsmTitle('');
    showFeedback(`Assessment outline and CAPS alignment metrics for "${newAsm.title}" saved as Draft.`, 'success');
  };

  // Send Rubric for Approval
  const handleSendRubricForApproval = (asmId: string) => {
    setAssessments(prev => prev.map(a => {
      if (a.id === asmId) {
        return { ...a, status: 'Sent for HOD Approval' };
      }
      return a;
    }));
    showFeedback('Assessment rubrics and weighting metrics successfully dispatched for Head of Department approval.', 'success');
  };

  // Simulate Camera Scan & OCR Capture
  const handleCameraCapture = () => {
    setScanSimulating(true);
    setScanResult(null);
    setTimeout(() => {
      setScanSimulating(false);
      setScanResult({
        candidateNum: 'Cand. 1042B',
        matchedLearnerName: 'Thandeka Ndlovu',
        matchedLearnerId: 'lrn_thandeka',
        transcribedText: 'Q1.1: Let f(x) = 2x^2. f(x+h) = 2(x+h)^2 = 2x^2+4xh+2h^2. lim(h->0) (2x^2+4xh+2h^2-2x^2)/h = lim (4xh+2h^2)/h = 4x. [Score Proposed: 9/10]',
        pageCount: 3,
        contrastGrade: 'Acceptable (84% Luminance contrast)',
        ocrConfidence: '91% OCR Neural confidence matching signature.'
      });
      showFeedback('Mock script paper capture read successful. Auto-matched candidate and extracted transcription matrices.', 'success');
    }, 2000);
  };

  const handleApplyScanMatch = () => {
    if (!scanResult) return;
    const newScr = {
      id: `scr_${Date.now()}`,
      learnerId: scanResult.matchedLearnerId,
      learnerName: scanResult.matchedLearnerName,
      candidateNum: scanResult.candidateNum,
      subject: 'Mathematics',
      grade: 12,
      assessmentName: 'Term 2 Standardized Calculus Test',
      teacherVerifiedMark: null,
      aiProposedMark: 38,
      aiConfidence: 91,
      originalTeacherMark: null,
      moderatorMark: null,
      status: 'Pending Review',
      teacherUid: 'usr_teacher_cele',
      teacherName: 'Mrs. L. Cele',
      isFlagged: false,
      flagReason: '',
      overrideReason: '',
      feedback: '',
      missingPageDetected: false,
      pageCount: scanResult.pageCount,
      expectedPageCount: 3,
      rescanRequested: false
    };
    setScripts([newScr, ...scripts]);
    setSelectedScriptId(newScr.id);
    setActiveTab('review-workspace');
    setScanResult(null);
    showFeedback(`Successfully injected matched script of ${newScr.learnerName} into active Teacher Review queue.`, 'success');
  };

  // Teacher Review Logic
  const activeScript = scripts.find(s => s.id === selectedScriptId) || scripts[0];
  const activeAsm = assessments[0]; // Primary assessment
  const activeQuestion = activeAsm.questions[activeQuestionIndex] || activeAsm.questions[0];

  // Pre-populate review form when active question or script shifts
  useEffect(() => {
    if (activeScript) {
      setTeacherGradedMark(activeScript.teacherVerifiedMark !== null ? String(activeScript.teacherVerifiedMark) : '');
      setTeacherGradedFeedback(activeScript.feedback || '');
      setTeacherOverrideReason(activeScript.overrideReason || '');
    }
  }, [selectedScriptId, activeQuestionIndex]);

  const handleSaveReviewDraft = () => {
    const markNum = parseInt(teacherGradedMark);
    if (isNaN(markNum) || markNum < 0 || markNum > activeQuestion.maxMark) {
      showFeedback(`Grade mark must be a valid integer between 0 and ${activeQuestion.maxMark}.`, 'error');
      return;
    }

    setScripts(prev => prev.map(s => {
      if (s.id === selectedScriptId) {
        return {
          ...s,
          teacherVerifiedMark: markNum,
          feedback: teacherGradedFeedback,
          overrideReason: teacherOverrideReason
        };
      }
      return s;
    }));
    showFeedback('Saved draft review status for active question block.', 'success');
  };

  const handleCompleteReview = () => {
    const markNum = parseInt(teacherGradedMark);
    if (isNaN(markNum) || markNum < 0 || markNum > activeQuestion.maxMark) {
      showFeedback(`Grade mark must be a valid integer between 0 and ${activeQuestion.maxMark}.`, 'error');
      return;
    }

    // MANDATORY override reason check
    if (markNum !== activeScript.aiProposedMark && !teacherOverrideReason.trim()) {
      showFeedback('Mandatory Override Reason required when the verified teacher mark differs from the AI proposal.', 'error');
      return;
    }

    setScripts(prev => prev.map(s => {
      if (s.id === selectedScriptId) {
        return {
          ...s,
          status: 'Completed',
          teacherVerifiedMark: markNum,
          feedback: teacherGradedFeedback,
          overrideReason: teacherOverrideReason,
          originalTeacherMark: markNum
        };
      }
      return s;
    }));
    showFeedback(`Review complete for ${activeScript.learnerName}. Script verified score is locked at ${markNum} / ${activeAsm.totalMarks}.`, 'success');
  };

  const handleFlagForModeration = () => {
    setScripts(prev => prev.map(s => {
      if (s.id === selectedScriptId) {
        return {
          ...s,
          status: 'Pending Moderation',
          isFlagged: true,
          flagReason: 'Flagged manually by Teacher for HOD/Subject Head panel moderation.'
        };
      }
      return s;
    }));
    showFeedback('Script flagged for secondary CAPS moderation and dispatched to HOD queue.', 'success');
  };

  const handleRequestRescan = () => {
    setScripts(prev => prev.map(s => {
      if (s.id === selectedScriptId) {
        return {
          ...s,
          rescanRequested: true,
          status: 'Pending Review'
        };
      }
      return s;
    }));
    showFeedback('Dispatched high-priority rescan order to school administrator depot.', 'success');
  };

  // Submit Official Ledger Sign-off
  const handleSubmitMarksRegister = async () => {
    if (!teacherDeclarationChecked) {
      showFeedback('You must read and check the Teacher Accountability Declaration first.', 'error');
      return;
    }
    if (authPin !== '1234') {
      showFeedback('Invalid security authorization PIN. Please check your credentials.', 'error');
      return;
    }

    // Check outstanding reviews
    const pendingReviews = scripts.filter(s => s.status === 'Pending Review');
    if (pendingReviews.length > 0) {
      showFeedback(`Submission blocked: You have ${pendingReviews.length} scripts awaiting manual teacher review.`, 'error');
      return;
    }

    // Check outstanding moderations
    const pendingModerations = scripts.filter(s => s.status === 'Pending Moderation');
    if (pendingModerations.length > 0) {
      showFeedback(`Submission blocked: ${pendingModerations.length} scripts require outstanding HOD/Subject Head moderation.`, 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/school/academic/approve-assessment-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserUid,
          'x-role-assignment-id': 'asg_teacher_cele'
        },
        body: JSON.stringify({
          planId: 'aplan_self_hod',
          approve: true,
          comments: `Official teacher sign-off of CAPS assessment complete. Authentication verified with EMIS token.`
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit marks ledger.');
      }
      setIsMarksLocked(true);
      showFeedback('CAPS Marks Ledger successfully locked, hashed, and synchronized to national database. Permanent audit logs recorded.', 'success');
    } catch (err: any) {
      showFeedback(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Generate AI Intervention Recommendation
  const handleGenerateAiIntervention = () => {
    setAiGenerating(true);
    setAiRecommendationText('');
    setTimeout(() => {
      setAiGenerating(false);
      setAiRecommendationText(
        `[Spongein AI Co-Pilot Suggestion]\n` +
        `Syllabus Topic Gap identified: Coordinate Calculus representation & Limits Expansion.\n\n` +
        `RECOMMENDED INTERVENTIONS:\n` +
        `1. Assign Spongein Video Homework sequence "Grade 12 Calculus: Rate of Change" (ID: v1).\n` +
        `2. Arrange 2 remedial limit-expansion workshops using the CAPS mathematics guide sheet.\n` +
        `3. Follow up with a 5-question limit calculation quiz on Spongein.`
      );
    }, 1500);
  };

  const handleSaveIntervention = () => {
    if (!newIntvLearnerId) return;
    const lrn = learners.find(l => l.id === newIntvLearnerId);
    const newInt = {
      id: `intv_${Date.now()}`,
      learnerName: lrn ? `${lrn.name} ${lrn.surname}` : 'Thandeka Ndlovu',
      basis: newIntvBasis,
      observation: newIntvObservation,
      recommendation: aiRecommendationText || 'Weekly calculus tutoring and remedial workbook review.',
      dateCreated: new Date().toISOString(),
      createdBy: 'Mrs. Lindiwe Cele'
    };
    setInterventions([newInt, ...interventions]);
    setNewIntvLearnerId('');
    setNewIntvObservation('');
    setAiRecommendationText('');
    showFeedback(`Intervention record successfully compiled and stored in learner file. Notification forwarded to Subject HOD.`, 'success');
  };

  // Send Approved Communication
  const handleSendCommunication = () => {
    showFeedback(`Communication message ("${commTemplates[selectedCommTemplate as keyof typeof commTemplates].subject}") dispatched to parent of ${commTargetLearner?.name} ${commTargetLearner?.surname}.`, 'success');
    setCommDialogOpen(false);
  };

  return (
    <div className="space-y-6" id="teacher-portal-root">
      
      {/* Tab Switcher & Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-[#1A1818] p-5 rounded-3xl border border-[#2A2727]">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#E92B2A]/10 rounded-2xl border border-[#E92B2A]/20">
            <BookOpen className="h-6 w-6 text-[#E92B2A]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-white">Spongein Educator Terminal</h1>
              {offline && (
                <span className="px-2 py-0.5 bg-amber-950 text-amber-500 border border-amber-500/20 text-[9px] font-bold rounded uppercase">
                  Offline Mode
                </span>
              )}
            </div>
            <p className="text-xs text-[#AAA6A6]">Academic accountability and SBA administration toolkit.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 w-full xl:w-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Activity },
            { id: 'classes', label: 'My Classes', icon: User },
            { id: 'lesson-planning', label: 'Lesson Planning', icon: Sliders },
            { id: 'marks-attendance', label: 'Marks & Attendance', icon: ClipboardCheck },
            { id: 'assessment-setup', label: 'Assessments', icon: Plus },
            { id: 'script-management', label: 'Scripts', icon: Upload },
            { id: 'review-workspace', label: 'Review Workspace', icon: CheckSquare },
            { id: 'marks-register', label: 'Marks Register', icon: Award },
            { id: 'submission', label: 'Submission', icon: Lock },
            { id: 'interventions', label: 'Interventions', icon: AlertTriangle },
            { id: 'profile', label: 'My Profile', icon: School }
          ].map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#E92B2A] text-white shadow-lg shadow-[#E92B2A]/10'
                    : 'bg-[#201E1E] text-[#AAA6A6] border border-[#2A2727] hover:bg-[#2A2727] hover:text-white'
                }`}
                id={`tab-btn-${tab.id}`}
              >
                <IconComp className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}
      <div className="min-h-[400px]">

        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in" id="tab-dashboard">
            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-2">
                <span className="text-[10px] text-[#706C6C] font-bold uppercase tracking-wider block">Today's Attendance</span>
                <div className="flex justify-between items-baseline">
                  <h4 className="text-xl font-black text-white">1 / 4 Complete</h4>
                  <span className="text-xs text-amber-500 font-bold">3 Registers Overdue</span>
                </div>
                <div className="w-full bg-[#201E1E] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full w-1/4"></div>
                </div>
              </div>

              <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-2">
                <span className="text-[10px] text-[#706C6C] font-bold uppercase tracking-wider block">Assessments requiring setup</span>
                <div className="flex justify-between items-baseline">
                  <h4 className="text-xl font-black text-white">1 Pending Outline</h4>
                  <span className="text-xs text-[#E92B2A] font-bold">Grade 12 Calculus</span>
                </div>
                <div className="w-full bg-[#201E1E] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#E92B2A] h-full w-1/2"></div>
                </div>
              </div>

              <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-2">
                <span className="text-[10px] text-[#706C6C] font-bold uppercase tracking-wider block">Script reviews awaiting manual review</span>
                <div className="flex justify-between items-baseline">
                  <h4 className="text-xl font-black text-white">2 Scripts Pending</h4>
                  <span className="text-xs text-[#E92B2A] font-bold">38% AI confidence flag</span>
                </div>
                <div className="w-full bg-[#201E1E] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#E92B2A] h-full w-2/3"></div>
                </div>
              </div>

              <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-2">
                <span className="text-[10px] text-[#706C6C] font-bold uppercase tracking-wider block">Low-Confidence AI questions</span>
                <div className="flex justify-between items-baseline">
                  <h4 className="text-xl font-black text-white">Q2.1 Calculus</h4>
                  <span className="text-xs text-red-500 font-bold">Requires audit</span>
                </div>
                <div className="w-full bg-[#201E1E] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-full w-4/5"></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Teaching Schedule */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Today's Teaching Schedule</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] space-y-1">
                      <div className="flex justify-between text-[#706C6C] text-[10px]">
                        <span>08:00 - 08:45</span>
                        <span className="font-bold">Period 1</span>
                      </div>
                      <h4 className="font-bold text-white text-xs">Grade 12A • Mathematics</h4>
                      <p className="text-[10px] text-[#AAA6A6]">Topic: Calculus: First Principles</p>
                      <span className="inline-block mt-2 px-1.5 py-0.5 bg-emerald-950 text-emerald-400 text-[9px] font-bold rounded">Attendance register captured</span>
                    </div>
                    <div className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727] space-y-1">
                      <div className="flex justify-between text-[#706C6C] text-[10px]">
                        <span>08:45 - 09:30</span>
                        <span className="font-bold">Period 2</span>
                      </div>
                      <h4 className="font-bold text-white text-xs">Grade 11B • Physical Sciences</h4>
                      <p className="text-[10px] text-[#AAA6A6]">Topic: Chemical Bonding</p>
                      <span className="inline-block mt-2 px-1.5 py-0.5 bg-amber-950 text-amber-500 text-[9px] font-bold rounded">Register pending</span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Action Tasks */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Active Curriculum Deadlines</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-[#201E1E] rounded-xl border-l-4 border-amber-500">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-amber-500 font-extrabold uppercase">Urgent Deadline</span>
                        <h4 className="text-xs font-bold text-white">Submit Grade 12 Calculus Marksheets to HOD</h4>
                        <p className="text-[10px] text-[#AAA6A6]">Required for CAPS compliance reporting. Out of 45 scripts, 2 remain to review.</p>
                      </div>
                      <button onClick={() => setActiveTab('submission')} className="px-3 py-1.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-[11px] font-bold rounded-xl transition-all">
                        Resolve
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-[#201E1E] rounded-xl border-l-4 border-[#2A2727]">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-[#AAA6A6] font-extrabold uppercase">Setup Needed</span>
                        <h4 className="text-xs font-bold text-white">Create Grade 11 Practical Exam Rubric</h4>
                        <p className="text-[10px] text-[#AAA6A6]">Setup partial credit scoring parameters and assign weight.</p>
                      </div>
                      <button onClick={() => setActiveTab('assessment-setup')} className="px-3 py-1.5 bg-[#201E1E] border border-[#2A2727] hover:bg-[#2A2727] text-white text-[11px] font-bold rounded-xl transition-all">
                        Setup
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column */}
              <div className="space-y-6">
                
                {/* Curriculum Pacing Progress */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">CAPS Syllabus Pacing</h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-white">
                        <span>Grade 12 Mathematics</span>
                        <span>74% Pacing</span>
                      </div>
                      <div className="w-full bg-[#201E1E] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#E92B2A] h-full w-[74%]"></div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-white">
                        <span>Grade 11 Physical Sciences</span>
                        <span>58% Pacing</span>
                      </div>
                      <div className="w-full bg-[#201E1E] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#2196F3] h-full w-[58%]"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Parent Message Center */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Recent Parent Inquiries</h3>
                    <span className="px-2 py-0.5 bg-[#E92B2A]/20 text-[#E92B2A] text-[9px] font-bold rounded uppercase">2 Unread</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-3 bg-[#201E1E] rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between text-[#AAA6A6] text-[10px]">
                        <span className="font-bold text-white">Ms. N. Ndlovu (Mother)</span>
                        <span>10:30 AM</span>
                      </div>
                      <p className="text-[#AAA6A6] text-[11px]">"Is Thandeka qualified for the upcoming calculus remedial classes? I saw her performance dropped slightly."</p>
                      <button onClick={() => { setActiveTab('interventions'); setNewIntvLearnerId('lrn_thandeka'); }} className="text-[#E92B2A] text-[10px] font-bold hover:underline block mt-1">
                        Reply & Create Intervention
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* 2. MY CLASSES */}
        {activeTab === 'classes' && (
          <div className="space-y-6 animate-fade-in" id="tab-classes">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left sidebar: Class list */}
              <div className="space-y-4">
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Your Assigned Classes</h3>
                  <div className="space-y-2">
                    {classes.map((cls) => (
                      <button
                        key={cls.id}
                        onClick={() => setSelectedClassId(cls.id)}
                        className={`w-full p-4 rounded-xl text-left border transition-all flex justify-between items-center ${
                          selectedClassId === cls.id
                            ? 'bg-[#E92B2A]/10 border-[#E92B2A] text-white'
                            : 'bg-[#201E1E] border-[#2A2727] hover:bg-[#2A2727] text-[#AAA6A6]'
                        }`}
                      >
                        <div>
                          <h4 className="font-bold text-sm text-white">{cls.name}</h4>
                          <p className="text-xs text-[#AAA6A6]">{cls.subject}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-[#201E1E] text-white text-[10px] font-bold rounded-lg">
                          {cls.learnerCount} Learners
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Approved Communications Template Selection */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Approved Parent Comms</h3>
                  <p className="text-[11px] text-[#AAA6A6]">Send pre-verified DBE templates to parents to boost accountability.</p>
                  <div className="space-y-2">
                    <button 
                      onClick={() => { setCommDialogOpen(true); setSelectedCommTemplate('remedial_support'); }}
                      className="w-full text-left p-3 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white text-xs font-bold rounded-xl flex items-center gap-2"
                    >
                      <MessageSquare className="h-4 w-4 text-[#E92B2A]" />
                      <span>Syllabus Remedial Support</span>
                    </button>
                    <button 
                      onClick={() => { setCommDialogOpen(true); setSelectedCommTemplate('outstanding_sba'); }}
                      className="w-full text-left p-3 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white text-xs font-bold rounded-xl flex items-center gap-2"
                    >
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      <span>Outstanding SBA Warning</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right panel: Learners List & Attendance capture */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Active Register */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#2A2727] pb-4">
                    <div>
                      <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Attendance Register & Support Profiles</h3>
                      <p className="text-xs text-[#AAA6A6]">Commit presence metrics directly to National EMIS server.</p>
                    </div>
                    <input 
                      type="date" 
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      className="bg-[#201E1E] border border-[#2A2727] text-white text-xs font-bold rounded-xl px-3 py-1.5 focus:outline-none"
                    />
                  </div>

                  {loading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-6 w-6 text-[#E92B2A] animate-spin mx-auto" />
                      <p className="text-xs text-[#AAA6A6] mt-2 font-mono">Querying learner enrollment details...</p>
                    </div>
                  ) : learners.length === 0 ? (
                    <div className="text-center py-8">
                      <User className="h-8 w-8 text-[#AAA6A6] mx-auto opacity-40" />
                      <p className="text-xs text-[#AAA6A6] mt-2">No active learners allocated to this class in database.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {learners.map((lrn) => (
                        <div key={lrn.id} className="p-4 bg-[#201E1E] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#2A2727]/40">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-white text-sm">{lrn.name} {lrn.surname}</span>
                              <span className="px-1.5 py-0.5 bg-[#2A2727] text-[10px] text-[#AAA6A6] font-bold rounded">
                                Att Rate: {lrn.attendanceRate}%
                              </span>
                            </div>
                            
                            {/* Learner Support Indicators */}
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              <span className="px-2 py-0.5 bg-[#E92B2A]/10 border border-[#E92B2A]/10 text-[#E92B2A] text-[9px] font-bold rounded-full uppercase">
                                Language Support
                              </span>
                              <span className="px-2 py-0.5 bg-blue-950/40 border border-blue-500/10 text-blue-400 text-[9px] font-bold rounded-full uppercase">
                                Extended Time SBA
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setCommTargetLearner(lrn);
                                setCommDialogOpen(true);
                              }}
                              className="px-3 py-1.5 bg-[#151414] hover:bg-[#2A2727] text-white border border-[#2A2727] text-xs font-bold rounded-xl transition-all"
                            >
                              Message Parent
                            </button>
                            <button
                              onClick={() => {
                                setAttendance(prev => ({ ...prev, [lrn.id]: !prev[lrn.id] }));
                              }}
                              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
                                attendance[lrn.id] 
                                  ? 'bg-emerald-950/60 border-emerald-500/20 text-emerald-400' 
                                  : 'bg-red-950/60 border-red-500/20 text-red-400'
                              }`}
                            >
                              {attendance[lrn.id] ? 'Present' : 'Absent'}
                            </button>
                          </div>
                        </div>
                      ))}

                      <button
                        onClick={handleCommitAttendance}
                        className="w-full mt-4 py-3 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-[#E92B2A]/10 flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Commit Attendance Register to EMIS</span>
                      </button>
                    </div>
                  )}

                </div>

              </div>
            </div>
          </div>
        )}

        {/* 3. LESSON PLANNING */}
        {activeTab === 'lesson-planning' && (
          <div className="space-y-6 animate-fade-in" id="tab-lesson-planning">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Syllabus Topic completion Outline */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">CAPS Syllabus Topic Checklist</h3>
                <p className="text-[11px] text-[#AAA6A6]">Keep tracking your topic coverage level. This updates school dashboard analytics in real-time.</p>
                
                <div className="space-y-2">
                  {coverageTopics
                    .filter(t => t.grade === (classes.find(c => c.id === selectedClassId)?.gradeLevel || 12))
                    .map((t) => (
                      <div key={t.id} className="p-3 bg-[#201E1E] rounded-xl flex items-center justify-between gap-3 text-xs border border-[#2A2727]/60">
                        <span className={`font-bold ${t.isCompleted ? 'text-[#AAA6A6] line-through' : 'text-white'}`}>
                          {t.topic}
                        </span>
                        <button
                          onClick={() => handleToggleCoverage(t.id)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                            t.isCompleted 
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-[#151414] text-[#AAA6A6] border border-[#2A2727]'
                          }`}
                        >
                          {t.isCompleted ? 'Completed' : 'Complete'}
                        </button>
                      </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#2A2727] space-y-2">
                  <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider">Add Custom Topic Item:</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCoverageTopic}
                      onChange={(e) => setNewCoverageTopic(e.target.value)}
                      placeholder="e.g. Calculus: Limits expansion"
                      className="flex-1 bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white focus:outline-none"
                    />
                    <button onClick={handleAddCoverageTopic} className="p-2 bg-[#E92B2A] text-white rounded-xl hover:bg-[#FF3B3A]">
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Distribution of Lesson tasks */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Distribute Lesson Tasks</h3>
                <p className="text-[11px] text-[#AAA6A6]">Assign customized study material and track student homework submission schedules.</p>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Task Title</label>
                    <input
                      type="text"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Calculus Optimization Limits..."
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Due Date</label>
                    <input
                      type="date"
                      value={newTaskDeadline}
                      onChange={(e) => setNewTaskDeadline(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Task Description</label>
                    <textarea
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      placeholder="Solve theoretical limits equations in exercise booklet."
                      rows={2}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs p-3 rounded-xl text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Link Spongein Learning Resource</label>
                    <select
                      value={selectedLessonResource}
                      onChange={(e) => setSelectedLessonResource(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    >
                      <option value="v1">Grade 12 Calculus: Rate of Change (Video)</option>
                      <option value="v2">Standardized Term 2 Math Practice Quiz (Quiz)</option>
                      <option value="v3">Newton's Second Law Live Experiment (Simulation)</option>
                    </select>
                  </div>

                  <button
                    onClick={handleCreateLessonTask}
                    className="w-full py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl text-xs transition-all"
                  >
                    Deploy Lesson Task Sequence
                  </button>
                </div>
              </div>

              {/* Engagement Monitor */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Spongein Digital Engagement</h3>
                <p className="text-[11px] text-[#AAA6A6]">Real-time audit of video views and homework completions.</p>
                
                <div className="space-y-4">
                  <div className="p-3 bg-[#201E1E] rounded-xl space-y-2 border border-[#2A2727]/60">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">Calculus: Limits video (v1)</span>
                      <span className="text-emerald-400 font-bold">100% completed</span>
                    </div>
                    <div className="w-full bg-[#151414] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full w-full"></div>
                    </div>
                  </div>

                  <div className="p-3 bg-[#201E1E] rounded-xl space-y-2 border border-[#2A2727]/60">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">Interactive Limits Practice Quiz</span>
                      <span className="text-amber-500 font-bold">66% completed</span>
                    </div>
                    <div className="w-full bg-[#151414] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full w-2/3"></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 4. ASSESSMENT SETUP */}
        {activeTab === 'assessment-setup' && (
          <div className="space-y-6 animate-fade-in" id="tab-assessment-setup">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form panel */}
              <div className="lg:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Configure SBA Assessment Rubrics</h3>
                <p className="text-xs text-[#AAA6A6]">Complete structural configurations to enable offline AI grading algorithms and peer moderation rules.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Assessment Task Name</label>
                    <input
                      type="text"
                      value={newAsmTitle}
                      onChange={(e) => setNewAsmTitle(e.target.value)}
                      placeholder="e.g. Calculus Mid-Term SBA"
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Assessment Date</label>
                    <input
                      type="date"
                      value={newAsmDate}
                      onChange={(e) => setNewAsmDate(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">SBA Weight (%)</label>
                    <input
                      type="number"
                      value={newAsmWeight}
                      onChange={(e) => setNewAsmWeight(Number(e.target.value))}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Total Maximum Marks</label>
                    <input
                      type="number"
                      value={newAsmTotalMarks}
                      onChange={(e) => setNewAsmTotalMarks(Number(e.target.value))}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-xs px-3 py-2 rounded-xl text-white"
                    />
                  </div>
                </div>

                {/* Rubric Creator / Question criteria */}
                <div className="space-y-2 border-t border-[#2A2727] pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-white uppercase">SBA Questions / Rubrics Breakdown</span>
                    <button
                      onClick={() => setNewAsmQuestions([...newAsmQuestions, { aspect: `Question ${newAsmQuestions.length + 1}`, maxMark: 10, description: '' }])}
                      className="text-xs text-[#E92B2A] font-extrabold hover:underline flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" /> Add Question Block
                    </button>
                  </div>

                  {newAsmQuestions.map((q, idx) => (
                    <div key={idx} className="p-3 bg-[#201E1E] rounded-xl flex gap-3 items-end border border-[#2A2727]/60">
                      <div className="flex-1 space-y-1">
                        <label className="text-[9px] text-[#AAA6A6] font-bold uppercase">Question ID / Aspect</label>
                        <input
                          type="text"
                          value={q.aspect}
                          onChange={(e) => {
                            const updated = [...newAsmQuestions];
                            updated[idx].aspect = e.target.value;
                            setNewAsmQuestions(updated);
                          }}
                          className="w-full bg-[#151414] border border-[#2A2727] text-xs px-2 py-1 rounded text-white"
                        />
                      </div>

                      <div className="w-20 space-y-1">
                        <label className="text-[9px] text-[#AAA6A6] font-bold uppercase">Max Marks</label>
                        <input
                          type="number"
                          value={q.maxMark}
                          onChange={(e) => {
                            const updated = [...newAsmQuestions];
                            updated[idx].maxMark = Number(e.target.value);
                            setNewAsmQuestions(updated);
                          }}
                          className="w-full bg-[#151414] border border-[#2A2727] text-xs px-2 py-1 rounded text-white font-mono text-center"
                        />
                      </div>

                      <div className="flex-[2] space-y-1">
                        <label className="text-[9px] text-[#AAA6A6] font-bold uppercase">Partial Credit Rubrics / Description</label>
                        <input
                          type="text"
                          value={q.description}
                          onChange={(e) => {
                            const updated = [...newAsmQuestions];
                            updated[idx].description = e.target.value;
                            setNewAsmQuestions(updated);
                          }}
                          placeholder="e.g. 2 marks for formula, 3 for limit derivation"
                          className="w-full bg-[#151414] border border-[#2A2727] text-xs px-2 py-1 rounded text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#2A2727] flex gap-2">
                  <button
                    onClick={handleCreateAssessment}
                    className="flex-1 py-2.5 bg-[#201E1E] text-[#AAA6A6] border border-[#2A2727] hover:bg-[#2A2727] hover:text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Save Outline Draft
                  </button>
                  <button
                    onClick={() => {
                      handleCreateAssessment();
                      handleSendRubricForApproval('asm_1');
                    }}
                    className="flex-1 py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-extrabold rounded-xl transition-all"
                  >
                    Submit for CAPS HOD Sign-off
                  </button>
                </div>
              </div>

              {/* Upload Paper & Memorandum */}
              <div className="space-y-4">
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Question Paper / Memo Depositories</h3>
                  
                  <div className="p-4 border border-dashed border-[#2A2727] rounded-xl text-center space-y-2">
                    <Upload className="h-6 w-6 text-[#AAA6A6] mx-auto opacity-60 animate-pulse" />
                    <span className="text-xs text-white font-bold block">Upload Exam Question Paper</span>
                    <span className="text-[10px] text-[#706C6C] block">Supports PDF, DOCX (Max 20MB)</span>
                    <button className="px-3 py-1 bg-[#201E1E] border border-[#2A2727] text-[10px] text-white font-bold rounded-lg mt-2">
                      Select File
                    </button>
                  </div>

                  <div className="p-4 border border-dashed border-[#2A2727] rounded-xl text-center space-y-2">
                    <FileCheck className="h-6 w-6 text-[#AAA6A6] mx-auto opacity-60" />
                    <span className="text-xs text-white font-bold block">Upload Memorandums / Rubric PDFs</span>
                    <span className="text-[10px] text-[#706C6C] block">Required for AI-Marking matching rules</span>
                    <button className="px-3 py-1 bg-[#201E1E] border border-[#2A2727] text-[10px] text-white font-bold rounded-lg mt-2">
                      Select File
                    </button>
                  </div>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-2">
                  <span className="text-[9px] text-emerald-400 font-bold uppercase bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-500/10">Active Version Control</span>
                  <h4 className="text-xs font-extrabold text-white">SBA Scheme Version: 1.0</h4>
                  <p className="text-[11px] text-[#AAA6A6]">Latest modification timestamp: June 25, 2026. Any changes made to rubric criteria will bump to version 1.1 automatically to prevent grading integrity degradation.</p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 5. SCRIPT MANAGEMENT */}
        {activeTab === 'script-management' && (
          <div className="space-y-6 animate-fade-in" id="tab-script-management">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Uploader / Scanners */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Exam Script Intake Panel</h3>
                <p className="text-[11px] text-[#AAA6A6]">Upload scanned learner answer sheets or trigger live tablet camera scan loops.</p>
                
                {/* Drag and Drop */}
                <div className="p-6 border border-dashed border-[#2A2727] hover:border-red-500/30 transition-all rounded-2xl text-center space-y-2 cursor-pointer">
                  <Upload className="h-8 w-8 text-[#E92B2A] mx-auto" />
                  <span className="text-xs font-extrabold text-white block">Batch Script Scan / Drag & Drop</span>
                  <span className="text-[10px] text-[#AAA6A6] block">Supports zipped high-res JPEG scans of candidate booklet files.</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-[1px] bg-[#2A2727] flex-1"></div>
                  <span className="text-[10px] text-[#706C6C] font-bold uppercase tracking-wider">Or Scan via Camera</span>
                  <div className="h-[1px] bg-[#2A2727] flex-1"></div>
                </div>

                {/* Camera Scan Simulation Frame */}
                <div className="bg-[#201E1E] p-4 rounded-xl border border-[#2A2727] text-center space-y-3 relative overflow-hidden">
                  <div className="w-full h-32 bg-black rounded-lg border border-[#2A2727] flex flex-col items-center justify-center relative">
                    <Camera className="h-8 w-8 text-[#AAA6A6] opacity-35" />
                    <span className="text-[10px] text-[#AAA6A6] mt-2 font-mono">Camera Lens Feed: READY</span>
                    {scanSimulating && (
                      <div className="absolute inset-0 bg-red-600/10 flex items-center justify-center flex-col gap-2">
                        <RefreshCw className="h-6 w-6 text-white animate-spin" />
                        <span className="text-xs text-white font-bold font-mono">Extracting OCR Matrices...</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleCameraCapture}
                    disabled={scanSimulating}
                    className="w-full py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-extrabold rounded-xl transition-all"
                  >
                    Simulate Camera Capture (Snap)
                  </button>
                </div>

                {/* Scan Result matched mapping */}
                {scanResult && (
                  <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl space-y-2 animate-fade-in">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">OCR Match Result:</span>
                      <span className="text-emerald-400 font-bold">{scanResult.ocrConfidence}</span>
                    </div>
                    <div className="space-y-0.5 text-[11px]">
                      <p className="text-white">Candidate Code: <span className="font-bold text-[#E92B2A]">{scanResult.candidateNum}</span></p>
                      <p className="text-white">Database Name: <span className="font-bold text-[#E92B2A]">{scanResult.matchedLearnerName}</span></p>
                      <p className="text-[#AAA6A6] line-clamp-2">Extracted: "{scanResult.transcribedText}"</p>
                    </div>
                    <button
                      onClick={handleApplyScanMatch}
                      className="w-full py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold rounded-lg transition-all"
                    >
                      Accept Match & Queue for Grading
                    </button>
                  </div>
                )}
              </div>

              {/* Active Grading & AI Queue Monitor */}
              <div className="lg:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
                  <div>
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Active Scripts Matching queue</h3>
                    <p className="text-xs text-[#AAA6A6]">Monitor real-time AI-Marking workloads, exception reviews, and scanning issues.</p>
                  </div>
                  <button
                    onClick={() => setAnonymousMode(!anonymousMode)}
                    className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] border border-[#2A2727] text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5"
                  >
                    {anonymousMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{anonymousMode ? 'Anonymous Active' : 'Show Candidate Names'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {scripts.map((scr) => (
                    <div key={scr.id} className="p-3 bg-[#201E1E] rounded-xl border border-[#2A2727]/60 flex items-center justify-between text-xs gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-white">
                            {anonymousMode ? scr.candidateNum : scr.learnerName}
                          </span>
                          <span className="text-[10px] text-[#706C6C]">Pages: {scr.pageCount}/{scr.expectedPageCount}</span>
                          
                          {scr.missingPageDetected && (
                            <span className="px-1.5 py-0.5 bg-red-950 text-red-400 border border-red-500/10 text-[9px] font-bold rounded uppercase flex items-center gap-1">
                              <AlertTriangle className="h-2.5 w-2.5" /> Page 3 Missing
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#AAA6A6]">{scr.assessmentName}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {scr.isFlagged && (
                          <span className="px-1.5 py-0.5 bg-amber-950 text-amber-500 border border-amber-500/10 text-[9px] font-semibold rounded uppercase">
                            Flagged Review
                          </span>
                        )}

                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                          scr.status === 'Completed' 
                            ? 'bg-emerald-950 text-emerald-400' 
                            : scr.status === 'Pending Moderation'
                            ? 'bg-purple-950 text-purple-400'
                            : 'bg-amber-950 text-amber-500'
                        }`}>
                          {scr.status}
                        </span>

                        <button
                          onClick={() => {
                            setSelectedScriptId(scr.id);
                            setActiveTab('review-workspace');
                          }}
                          className="px-3 py-1 bg-[#151414] hover:bg-[#2A2727] text-white border border-[#2A2727] text-[10px] font-extrabold rounded-lg transition-all"
                        >
                          Open Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 6. REVIEW WORKSPACE (SPLIT SCREEN) */}
        {activeTab === 'review-workspace' && (
          <div className="space-y-6 animate-fade-in" id="tab-review-workspace">
            
            {/* Split Screen Container */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
              
              {/* Left pane: Script image viewer */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
                  <div>
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Exam Script Viewer</h3>
                    <p className="text-[11px] text-[#AAA6A6]">
                      Candidate: <span className="font-bold text-white">{anonymousMode ? activeScript?.candidateNum : activeScript?.learnerName}</span>
                    </p>
                  </div>
                  
                  {/* Tool controls */}
                  <div className="flex gap-1">
                    <button onClick={() => setZoomLevel(prev => Math.max(50, prev - 25))} className="p-1 bg-[#201E1E] text-white rounded hover:bg-[#2A2727]" title="Zoom Out">
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <span className="text-[10px] text-[#AAA6A6] font-mono px-2 self-center">{zoomLevel}%</span>
                    <button onClick={() => setZoomLevel(prev => Math.min(200, prev + 25))} className="p-1 bg-[#201E1E] text-white rounded hover:bg-[#2A2727]" title="Zoom In">
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button onClick={() => setRotation(prev => (prev + 90) % 360)} className="p-1 bg-[#201E1E] text-white rounded hover:bg-[#2A2727]" title="Rotate Script">
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Simulated Script document */}
                <div className="bg-[#100F0F] rounded-xl flex-1 min-h-[300px] border border-[#2A2727] p-6 flex flex-col justify-between relative overflow-hidden">
                  
                  {/* Quality Warning banner if contrast is faded or low */}
                  {activeScript?.missingPageDetected && (
                    <div className="absolute top-2 left-2 right-2 p-2 bg-red-950/80 border border-red-500/20 text-red-400 text-[10px] font-bold rounded flex items-center gap-1.5 z-10">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Low Contrast Warning: Script has fading ink. Recommend high-resolution rescan if AI results are poor.</span>
                    </div>
                  )}

                  <div 
                    className="flex-1 flex flex-col justify-center items-center text-center space-y-4 transition-all"
                    style={{ transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)` }}
                  >
                    {/* Simulated handdrawn calculation box */}
                    <div className="p-4 bg-amber-50/5 text-amber-100 rounded-lg border border-amber-500/20 font-mono text-xs w-full max-w-sm text-left shadow-lg">
                      <p className="text-amber-500/50 text-[9px] uppercase font-bold border-b border-[#2A2727] pb-1 mb-2">PAGE {currentReviewPage} CANDIDATE DERIVATION SHEET</p>
                      
                      {currentReviewPage === 1 ? (
                        <>
                          <p className="text-white">Q1.1 First Principles:</p>
                          <p className="text-[#E92B2A] font-bold mt-1">f(x) = 2x^2</p>
                          <p className="mt-1">f(x+h) = 2(x+h)^2 = 2(x^2 + 2xh + h^2) = 2x^2 + 4xh + 2h^2</p>
                          <p className="mt-2">f'(x) = lim(h-&gt;0) [ (2x^2+4xh+2h^2) - 2x^2 ] / h</p>
                          <p className="text-emerald-400 font-extrabold mt-1">= lim(h-&gt;0) (4xh + 2h^2) / h = 4x</p>
                        </>
                      ) : (
                        <>
                          <p className="text-white">Q1.2 Derivatives (Calculus):</p>
                          <p className="text-[#E92B2A] font-bold mt-1">y = (x^3 - 2)/x = x^2 - 2x^(-1)</p>
                          <p className="mt-1">dy/dx = 2x - 2(-1)x^(-2)</p>
                          <p className="text-red-400 font-extrabold mt-1">= 2x - 2/x^2   (Note: Student expansion sign error!)</p>
                        </>
                      )}

                      {/* Visual coordinates matching highlight outline */}
                      <div className="border border-dashed border-red-500 bg-red-500/5 p-1 text-[8px] text-red-400 mt-4 rounded">
                        COORD MATCH: [BOX: 45, 120, 240, 80] matching criteria Q1.1
                      </div>
                    </div>
                  </div>

                  {/* Page Navigation */}
                  <div className="flex justify-between items-center pt-4 border-t border-[#2A2727] z-10 bg-[#100F0F]">
                    <span className="text-[10px] text-[#AAA6A6] font-mono">Page {currentReviewPage} of {activeScript?.pageCount || 3}</span>
                    <div className="flex gap-1">
                      <button 
                        disabled={currentReviewPage === 1}
                        onClick={() => setCurrentReviewPage(p => Math.max(1, p - 1))}
                        className="px-2 py-1 bg-[#201E1E] text-white border border-[#2A2727] text-[10px] font-bold rounded-lg disabled:opacity-40"
                      >
                        Prev Page
                      </button>
                      <button 
                        disabled={currentReviewPage === activeScript?.pageCount}
                        onClick={() => setCurrentReviewPage(p => Math.min(activeScript?.pageCount || 3, p + 1))}
                        className="px-2 py-1 bg-[#201E1E] text-white border border-[#2A2727] text-[10px] font-bold rounded-lg disabled:opacity-40"
                      >
                        Next Page
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right pane: Marking criteria and AI Co-pilot */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl flex flex-col justify-between space-y-4">
                
                {/* Active Question selector */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-[#E92B2A] font-bold uppercase tracking-wider">Active Criteria aspect</span>
                    <span className="text-xs text-white font-mono">Max Mark: <span className="font-bold text-[#E92B2A]">{activeQuestion.maxMark}</span></span>
                  </div>

                  <select
                    value={activeQuestionIndex}
                    onChange={(e) => setActiveQuestionIndex(Number(e.target.value))}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                  >
                    {activeAsm.questions.map((q: any, idx: number) => (
                      <option key={q.id} value={idx}>{q.aspect} (Max {q.maxMark})</option>
                    ))}
                  </select>

                  {/* Memorandum and Rubric rules details */}
                  <div className="p-3 bg-[#201E1E] rounded-xl text-xs space-y-1.5 border border-[#2A2727]/60">
                    <span className="text-[10px] text-[#AAA6A6] font-bold uppercase block">Expected Memorandum & Rubrics</span>
                    <p className="text-white font-semibold">{activeQuestion.description || 'Full limit derivation expansion showing each step.'}</p>
                    <p className="text-[10px] text-[#AAA6A6]">Partial credit scoring: 3 marks for expansion, 3 for limit subtraction alignment, 4 for final derivative.</p>
                  </div>

                  {/* AI grading co-pilot insights */}
                  <div className="p-4 bg-[#E92B2A]/5 border border-[#E92B2A]/20 rounded-xl space-y-3 relative overflow-hidden">
                    <div className="absolute top-2 right-2 p-1 bg-[#E92B2A]/10 border border-[#E92B2A]/10 rounded-lg text-[#E92B2A] text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="h-3 w-3" /> AI Co-Pilot Recommendation
                    </div>
                    
                    <div className="space-y-1 text-xs">
                      <span className="text-[10px] text-[#AAA6A6] font-bold uppercase block">Proposed Mark</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-white">{activeScript?.aiProposedMark} Marks</span>
                        <span className="text-[11px] text-emerald-400 font-bold">({activeScript?.aiConfidence}% Confidence Rating)</span>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs border-t border-[#2A2727] pt-2">
                      <span className="text-[10px] text-[#AAA6A6] font-bold uppercase block">Evidence & Transcription</span>
                      <p className="text-white italic">"lim(h-&gt;0) (4xh + 2h^2) / h = 4x"</p>
                    </div>

                    <div className="space-y-1 text-xs">
                      <span className="text-[10px] text-[#AAA6A6] font-bold uppercase block">AI Proposed Rationale</span>
                      <p className="text-[#AAA6A6] text-[11px]">The candidate followed the first-principles formula sequence properly. Full expansion is verified. Slight handwriting variance on h character but math derivation is complete.</p>
                    </div>
                  </div>

                  {/* Teacher entry fields */}
                  <div className="pt-4 border-t border-[#2A2727] space-y-3">
                    <div className="flex gap-4">
                      <div className="w-32 space-y-1">
                        <label className="text-[10px] text-[#AAA6A6] font-extrabold uppercase">Teacher Mark</label>
                        <input
                          type="number"
                          value={teacherGradedMark}
                          onChange={(e) => setTeacherGradedMark(e.target.value)}
                          placeholder="e.g. 8"
                          className="w-full bg-[#201E1E] border border-[#2A2727] font-mono text-center text-white text-sm px-3 py-2 rounded-xl focus:outline-none"
                        />
                      </div>
                      
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] text-[#AAA6A6] font-extrabold uppercase">Feedback Comments</label>
                        <input
                          type="text"
                          value={teacherGradedFeedback}
                          onChange={(e) => setTeacherGradedFeedback(e.target.value)}
                          placeholder="Excellent derivation work."
                          className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs px-3 py-2 rounded-xl focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* MANDATORY Override reason field */}
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-[10px] text-[#AAA6A6] font-extrabold uppercase flex items-center gap-1 text-amber-500">
                          <span>Override Reason</span>
                          <span className="text-[8px] bg-amber-950 px-1 py-0.2 rounded border border-amber-500/10">Required if mark differs from AI proposal</span>
                        </label>
                      </div>
                      <textarea
                        value={teacherOverrideReason}
                        onChange={(e) => setTeacherOverrideReason(e.target.value)}
                        placeholder="Detail why the marks differ from AI score matching matrices. Essential for audit trial tracking."
                        rows={2}
                        className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs p-3 rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Footer review buttons */}
                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-[#2A2727]">
                  <button 
                    onClick={() => {
                      setTeacherGradedMark(String(activeScript?.aiProposedMark));
                      setTeacherOverrideReason('');
                    }}
                    className="py-2.5 bg-[#201E1E] border border-[#2A2727] hover:bg-[#2A2727] text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Accept AI Proposal
                  </button>
                  <button onClick={handleSaveReviewDraft} className="py-2.5 bg-[#201E1E] border border-[#2A2727] hover:bg-[#2A2727] text-white text-xs font-bold rounded-xl transition-all">
                    Save Draft
                  </button>
                  <button onClick={handleFlagForModeration} className="py-2.5 bg-purple-950/40 hover:bg-purple-900 border border-purple-500/10 text-purple-400 text-xs font-bold rounded-xl transition-all">
                    Flag for Moderation
                  </button>
                  <button onClick={handleRequestRescan} className="py-2.5 bg-red-950/40 hover:bg-red-900 border border-red-500/10 text-red-400 text-xs font-bold rounded-xl transition-all">
                    Request Rescan
                  </button>
                  <button onClick={handleCompleteReview} className="col-span-2 py-3 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-2">
                    <Check className="h-4 w-4" />
                    <span>Complete Manual Review & Lock Score</span>
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 7. MARKS REGISTER */}
        {activeTab === 'marks-register' && (
          <div className="space-y-6 animate-fade-in" id="tab-marks-register">
            <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#2A2727] pb-4">
                <div>
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">CAPS Marks Register Ledger</h3>
                  <p className="text-xs text-[#AAA6A6]">Official audited record breakdown for Term 2 Standardized Test.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-950/30 border border-amber-500/10 rounded-xl">
                  <Info className="h-4 w-4 text-amber-500" />
                  <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">
                    Parents & Learners only see official verified final mark.
                  </span>
                </div>
              </div>

              {/* Ledger Matrix Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#2A2727] text-[#706C6C] font-bold">
                      <th className="py-3 px-4">Learner Name</th>
                      <th className="py-3 px-4">Candidate Code</th>
                      <th className="py-3 px-4 text-center">AI Proposed Mark</th>
                      <th className="py-3 px-4 text-center">Teacher Verified Mark</th>
                      <th className="py-3 px-4 text-center">Moderated Mark</th>
                      <th className="py-3 px-4 text-center">Official Final Mark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scripts.map((scr) => (
                      <tr key={scr.id} className="border-b border-[#2A2727]/40 hover:bg-[#201E1E]/40 text-white">
                        <td className="py-4 px-4 font-bold">
                          {anonymousMode ? scr.candidateNum : scr.learnerName}
                        </td>
                        <td className="py-4 px-4 font-mono text-[#AAA6A6]">{scr.candidateNum}</td>
                        <td className="py-4 px-4 text-center font-mono text-[#AAA6A6]">{scr.aiProposedMark}</td>
                        <td className="py-4 px-4 text-center font-mono font-bold text-emerald-400">
                          {scr.teacherVerifiedMark !== null ? scr.teacherVerifiedMark : 'Pending'}
                        </td>
                        <td className="py-4 px-4 text-center font-mono text-purple-400">
                          {scr.moderatorMark !== null ? scr.moderatorMark : 'None'}
                        </td>
                        <td className="py-4 px-4 text-center font-mono font-black text-white bg-[#201E1E]/20">
                          {scr.status === 'Completed' || scr.status === 'Moderated' 
                            ? (scr.moderatorMark !== null ? scr.moderatorMark : scr.teacherVerifiedMark)
                            : 'Awaiting Sign-off'
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 8. SUBMISSION PROCESS */}
        {activeTab === 'submission' && (
          <div className="space-y-6 animate-fade-in" id="tab-submission">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Analytics & Metrics audit */}
              <div className="lg:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Pre-Submission Marks Analysis</h3>
                <p className="text-xs text-[#AAA6A6]">Required SBA compliance check of class scores distribution and anomaly triggers before permanent ledger hashing.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-3 bg-[#201E1E] rounded-xl text-center space-y-1">
                    <span className="text-[9px] text-[#AAA6A6] font-bold uppercase block">Total Learners</span>
                    <span className="text-xl font-black text-white">{learners.length}</span>
                  </div>
                  <div className="p-3 bg-[#201E1E] rounded-xl text-center space-y-1">
                    <span className="text-[9px] text-[#AAA6A6] font-bold uppercase block">Scripts Received</span>
                    <span className="text-xl font-black text-white">{scripts.length}</span>
                  </div>
                  <div className="p-3 bg-[#201E1E] rounded-xl text-center space-y-1">
                    <span className="text-[9px] text-[#AAA6A6] font-bold uppercase block">Awaiting Manual Review</span>
                    <span className="text-xl font-black text-white text-amber-500">
                      {scripts.filter(s => s.status === 'Pending Review').length}
                    </span>
                  </div>
                </div>

                {/* Anomaly warning indicators */}
                <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-xl space-y-3">
                  <h4 className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" /> Anomaly Alert: Mark-Distribution Variance
                  </h4>
                  <p className="text-[11px] text-[#AAA6A6]">
                    Calculated standard deviation shows an unusual peak in 30%-35% brackets. High clustering of borderline marks detected in Question 1.2 calculus derivations. Suggest checking for rubric calibration variance.
                  </p>
                </div>

                {/* Visual Bell curve indicator */}
                <div className="bg-[#201E1E] p-4 rounded-xl border border-[#2A2727] space-y-3">
                  <span className="text-[10px] text-[#AAA6A6] font-bold uppercase block">Class Marks Bracket Distribution (Bell Curve)</span>
                  <div className="flex items-end justify-between gap-2 h-20 pt-4 px-6">
                    <div className="w-10 bg-red-950/50 border border-red-500/10 h-[10%] rounded-t text-[8px] text-[#AAA6A6] text-center pt-1" title="0-29%">0-29%</div>
                    <div className="w-10 bg-amber-500/20 border border-amber-500/20 h-[60%] rounded-t text-[8px] text-amber-500 text-center pt-1" title="30-39%">30-39%</div>
                    <div className="w-10 bg-emerald-500/20 border border-emerald-500/20 h-[80%] rounded-t text-[8px] text-emerald-400 text-center pt-1" title="40-49%">40-49%</div>
                    <div className="w-10 bg-emerald-500/30 border border-emerald-500/30 h-[95%] rounded-t text-[8px] text-emerald-300 text-center pt-1" title="50-59%">50-59%</div>
                    <div className="w-10 bg-[#2196F3]/20 border border-[#2196F3]/20 h-[40%] rounded-t text-[8px] text-[#2196F3] text-center pt-1" title="60-79%">60-79%</div>
                    <div className="w-10 bg-purple-950/40 border border-purple-500/10 h-[15%] rounded-t text-[8px] text-purple-400 text-center pt-1" title="80-100%">80%</div>
                  </div>
                </div>
              </div>

              {/* Sign-off panel */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Secure Marks Sign-off</h3>
                <p className="text-[11px] text-[#AAA6A6]">Commit marks register. This action requires entering your 4-digit security token PIN and signing the professional declaration.</p>
                
                <div className="space-y-4 pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={teacherDeclarationChecked}
                      onChange={(e) => setTeacherDeclarationChecked(e.target.checked)}
                      className="mt-1 rounded bg-[#201E1E] border-[#2A2727] text-[#E92B2A] focus:ring-[#E92B2A]"
                    />
                    <span className="text-[11px] text-[#AAA6A6] font-medium leading-relaxed">
                      I declare that all marks entered here represent authentic School-Based Assessment calculations conducted under standard CAPS regulations. All manually adjusted grading exceptions are backed by auditable evidence.
                    </span>
                  </label>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Enter Security PIN Token</label>
                    <input 
                      type="password"
                      value={authPin}
                      onChange={(e) => setAuthPin(e.target.value)}
                      placeholder="Enter 4-digit PIN (default: 1234)"
                      maxLength={4}
                      className="w-full bg-[#201E1E] border border-[#2A2727] font-mono text-center tracking-widest text-lg py-2.5 rounded-xl text-white focus:outline-none"
                    />
                  </div>

                  {isMarksLocked ? (
                    <div className="p-3 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center gap-2">
                      <ShieldCheck className="h-5 w-5" />
                      <span className="text-xs font-black uppercase">Marks Hashed & Locked on EMIS Ledger</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleSubmitMarksRegister}
                      className="w-full py-3 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-[#E92B2A]/10 flex items-center justify-center gap-2"
                    >
                      <Lock className="h-4 w-4" />
                      <span>Approve & Finalize Marks Ledger</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 9. INTERVENTIONS */}
        {activeTab === 'interventions' && (
          <div className="space-y-6 animate-fade-in" id="tab-interventions">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Form panel */}
              <div className="lg:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Log Structured Learner Intervention</h3>
                <p className="text-xs text-[#AAA6A6]">Establish a secure tracking profile for struggling learners, matching them with customized study routes.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Select Learner</label>
                    <select
                      value={newIntvLearnerId}
                      onChange={(e) => setNewIntvLearnerId(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    >
                      <option value="">-- Choose Learner --</option>
                      {learners.map((l: any) => (
                        <option key={l.id} value={l.id}>{l.name} {l.surname}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Intervention Basis</label>
                    <select
                      value={newIntvBasis}
                      onChange={(e) => setNewIntvBasis(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs px-3 py-2.5 rounded-xl focus:outline-none"
                    >
                      <option value="Attendance">Repeated missing attendance</option>
                      <option value="Assessment performance">Assessment performance drop</option>
                      <option value="Curriculum gaps">Syllabus pacing gap</option>
                      <option value="Repeated missing work">Repeated missing homework</option>
                      <option value="Teacher observation">Teacher clinical observation</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Clinical Teacher Observation Notes</label>
                  <textarea
                    value={newIntvObservation}
                    onChange={(e) => setNewIntvObservation(e.target.value)}
                    placeholder="Describe specific behavioral or structural issues observed."
                    rows={3}
                    className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs p-3 rounded-xl focus:outline-none"
                  />
                </div>

                {/* AI Co-Pilot Recommendation Engine */}
                <div className="p-4 bg-[#E92B2A]/5 border border-[#E92B2A]/20 rounded-xl space-y-3 relative overflow-hidden">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-[#E92B2A] font-extrabold uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="h-4 w-4" /> AI Intervention Co-Pilot Suggestion
                    </span>
                    <button
                      onClick={handleGenerateAiIntervention}
                      disabled={aiGenerating || !newIntvLearnerId}
                      className="px-3 py-1 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-[10px] font-bold rounded-lg disabled:opacity-40"
                    >
                      {aiGenerating ? 'Generating...' : 'Suggest Action Plan'}
                    </button>
                  </div>

                  {aiRecommendationText && (
                    <div className="space-y-2 animate-fade-in">
                      <pre className="text-[11px] text-[#AAA6A6] font-mono whitespace-pre-wrap leading-relaxed">
                        {aiRecommendationText}
                      </pre>
                      <div className="flex gap-2 p-2 bg-amber-950/20 border border-amber-500/20 rounded-lg text-[9px] text-amber-500">
                        <Info className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>AI recommendations are presented purely as supportive CAPS pedagogical guidelines, not formal diagnoses or final decisions.</span>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleSaveIntervention}
                  disabled={!newIntvLearnerId}
                  className="w-full py-3 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-extrabold rounded-xl transition-all disabled:opacity-40"
                >
                  Confirm & Save Structured Intervention Note
                </button>
              </div>

              {/* History panel */}
              <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Logged Interventions History</h3>
                
                <div className="space-y-3">
                  {interventions.map((int) => (
                    <div key={int.id} className="p-3 bg-[#201E1E] rounded-xl text-xs space-y-1.5 border border-[#2A2727]/60">
                      <div className="flex justify-between text-[#AAA6A6] text-[10px]">
                        <span className="font-bold text-white">{int.learnerName}</span>
                        <span>{new Date(int.dateCreated).toLocaleDateString()}</span>
                      </div>
                      <span className="px-1.5 py-0.2 bg-[#E92B2A]/10 border border-[#E92B2A]/10 text-[#E92B2A] text-[9px] font-bold rounded uppercase">
                        {int.basis}
                      </span>
                      <p className="text-white font-medium">{int.observation}</p>
                      <p className="text-[#AAA6A6] text-[10px] italic border-t border-[#2A2727] pt-1.5">Rec: {int.recommendation}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 10. PROFILE */}
        {activeTab === 'profile' && (
          <div className="space-y-6 animate-fade-in" id="tab-profile">
            <div className="max-w-3xl mx-auto bg-[#151414] border border-[#2A2727] p-6 rounded-2xl space-y-6">
              
              <div className="flex items-center gap-4 border-b border-[#2A2727] pb-6">
                <div className="p-4 bg-[#E92B2A]/10 rounded-full border border-[#E92B2A]/20">
                  <User className="h-8 w-8 text-[#E92B2A]" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white">{profile.hod}</h2>
                  <p className="text-xs text-[#AAA6A6]">Professional Educator Record • {profile.schoolName}</p>
                  <p className="text-[11px] font-mono text-[#E92B2A] mt-1">EMIS Employee Num: {profile.employeeNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-white">
                <div className="space-y-1 bg-[#201E1E] p-3 rounded-xl">
                  <span className="text-[10px] text-[#AAA6A6] uppercase font-bold tracking-wider block">Qualifications Summary</span>
                  <p className="font-semibold leading-relaxed">{profile.qualifications}</p>
                </div>

                <div className="space-y-1 bg-[#201E1E] p-3 rounded-xl">
                  <span className="text-[10px] text-[#AAA6A6] uppercase font-bold tracking-wider block">Teaching Responsibilities</span>
                  <p className="font-semibold leading-relaxed">{profile.teachingResponsibilities}</p>
                </div>

                <div className="space-y-1 bg-[#201E1E] p-3 rounded-xl">
                  <span className="text-[10px] text-[#AAA6A6] uppercase font-bold tracking-wider block">Assigned Moderation Duties</span>
                  <p className="font-semibold leading-relaxed">{profile.moderationAssignments}</p>
                </div>

                <div className="space-y-1 bg-[#201E1E] p-3 rounded-xl">
                  <span className="text-[10px] text-[#AAA6A6] uppercase font-bold tracking-wider block">Notification Preferences</span>
                  <p className="font-semibold leading-relaxed">{profile.notificationPreferences}</p>
                </div>

                <div className="space-y-1 bg-[#201E1E] p-3 rounded-xl">
                  <span className="text-[10px] text-[#AAA6A6] uppercase font-bold tracking-wider block">Multi-Factor Authentication (MFA)</span>
                  <p className="font-semibold text-emerald-400 leading-relaxed">{profile.mfaStatus}</p>
                </div>

                <div className="space-y-1 bg-[#201E1E] p-3 rounded-xl">
                  <span className="text-[10px] text-[#AAA6A6] uppercase font-bold tracking-wider block">Assigned Classes & Subjects</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {profile.classes.map((c, i) => (
                      <span key={i} className="px-2 py-0.5 bg-[#E92B2A]/10 border border-[#E92B2A]/10 text-[#E92B2A] text-[10px] font-bold rounded">
                        {c} - {profile.subjects[i]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Private HR Disclaimer */}
              <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-[11px] text-[#AAA6A6] flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-red-500 flex-shrink-0" />
                <span>
                  <strong>Private HR Record Isolation</strong>: This educator profile is strictly isolated. Private human resources parameters and qualification indicators are strictly shielded from student or parent-level portal views.
                </span>
              </div>

            </div>
          </div>
        )}

        {/* 11. MARKS & ATTENDANCE WORKSPACE */}
        {activeTab === 'marks-attendance' && (
          <div className="space-y-6 animate-fade-in" id="tab-marks-attendance">
            
            {/* Context Workspace Header */}
            <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <ClipboardCheck className="h-6 w-6 text-[#E92B2A]" />
                  Marks & Attendance Workspace
                </h2>
                <p className="text-xs text-[#AAA6A6]">
                  Offline-first SBA mark capture, student attendance records, and Spongein Pilot performance trackers.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
                <div className="flex items-center gap-1.5 bg-[#201E1E] px-3 py-1.5 rounded-xl border border-[#2A2727]">
                  <span className="text-[10px] text-[#AAA6A6] font-bold uppercase">Class:</span>
                  <select 
                    value={selectedClassId} 
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="text-xs bg-transparent border-none text-white focus:outline-none font-bold"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id} className="bg-[#151414]">{c.name} ({c.subject})</option>
                    ))}
                  </select>
                </div>

                <button 
                  onClick={() => setMnaShowAssistant(!mnaShowAssistant)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    mnaShowAssistant 
                      ? 'bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/20' 
                      : 'bg-[#201E1E] text-[#AAA6A6] border-[#2A2727] hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Guided Guide: {mnaShowAssistant ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            {/* Simple Guided Assistant Block */}
            {mnaShowAssistant && (
              <div className="p-4 bg-gradient-to-r from-blue-950/20 via-[#151414] to-[#151414] border border-blue-500/20 rounded-2xl flex items-start gap-4 animate-fade-in">
                <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400 flex-shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Spongein Pilot Assistant</h4>
                  <p className="text-[11px] text-[#AAA6A6] leading-relaxed">
                    {mnaSelectedModule === 'none' && "Welcome, educator! Use this tab to capture historical marks or take the daily register. If your connection drops, all inputs are saved locally on your device automatically. Once your connection returns, use 'Review Saved Work' to sync safely."}
                    {mnaSelectedModule === 'historical-marks' && "Capture historical learner marks. Step 1: Set the total mark and term weighting. Step 2: Enter grades for each candidate. Checking 'Absent' voids their mark and triggers CAPS auditing. Your data is autosaved as you type."}
                    {mnaSelectedModule === 'daily-register' && "Taking the daily morning register. Select Present, Absent, or Late. For absent students, you must provide a CAPS-approved reason for absence, establishing a secure audit trail."}
                    {mnaSelectedModule === 'review-work' && "Offline Sync Controller. Here you can inspect your offline draft cache, sync records manually, or resolve security conflict overrides if another mark is verified on the national server."}
                    {mnaSelectedModule === 'performance-tracking' && "Pilot performance analysis. Click on any student record to view their individualized Spongein usage profile compared with their current academic marks."}
                  </p>
                </div>
              </div>
            )}

            {/* RENDER MODULE SELECTOR CARDS (DASHBOARD) */}
            {mnaSelectedModule === 'none' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* CARD 1: CAPTURE HISTORICAL MARKS */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-4 hover:border-red-500/10 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-[#E92B2A]/10 rounded-2xl border border-[#E92B2A]/20">
                        <Award className="h-6 w-6 text-[#E92B2A]" />
                      </div>
                      <span className={`px-2.5 py-0.5 text-[9px] font-extrabold rounded uppercase tracking-wider border ${
                        mnaCardStatuses.historicalMarks === 'Uploaded' 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' 
                          : mnaCardStatuses.historicalMarks === 'In progress' 
                          ? 'bg-amber-950/40 text-amber-500 border-amber-500/30' 
                          : 'bg-[#201E1E] text-[#AAA6A6] border-[#2A2727]'
                      }`}>
                        {mnaCardStatuses.historicalMarks}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Capture Historical Marks</h3>
                      <p className="text-[11px] text-[#AAA6A6] mt-1 leading-relaxed">
                        Input previous term or pilot assessment marks. Includes automatic error bounds validation and offline cache sync.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setMnaSelectedModule('historical-marks')}
                    className="w-full py-2 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Open Mark Capture Workspace
                  </button>
                </div>

                {/* CARD 2: TAKE DAILY REGISTER */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-4 hover:border-emerald-500/10 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                        <CheckSquare className="h-6 w-6 text-emerald-400" />
                      </div>
                      <span className={`px-2.5 py-0.5 text-[9px] font-extrabold rounded uppercase tracking-wider border ${
                        mnaCardStatuses.dailyRegister === 'Uploaded' 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' 
                          : mnaCardStatuses.dailyRegister === 'Saved offline' 
                          ? 'bg-blue-950/40 text-blue-400 border-blue-500/30' 
                          : 'bg-[#201E1E] text-[#AAA6A6] border-[#2A2727]'
                      }`}>
                        {mnaCardStatuses.dailyRegister}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Take Daily Register</h3>
                      <p className="text-[11px] text-[#AAA6A6] mt-1 leading-relaxed">
                        Capture daily class attendance with standardized CAPS reasons for student absences and secure offline drafting.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setMnaSelectedModule('daily-register')}
                    className="w-full py-2 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Open Attendance Workspace
                  </button>
                </div>

                {/* CARD 3: REVIEW SAVED WORK */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-4 hover:border-blue-500/10 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                        <RefreshCw className="h-6 w-6 text-blue-400" />
                      </div>
                      <span className="px-2.5 py-0.5 text-[9px] font-extrabold rounded uppercase tracking-wider border bg-amber-950/40 text-amber-500 border-amber-500/30">
                        {reviewSyncQueue.length > 0 ? `${reviewSyncQueue.length} Pending` : 'Synced'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Review Saved Work & Sync</h3>
                      <p className="text-[11px] text-[#AAA6A6] mt-1 leading-relaxed">
                        Review offline cache lists, synchronize queues, and resolve data conflicts with fully audited override options.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setMnaSelectedModule('review-work')}
                    className="w-full py-2 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Open Sync & Review Controller
                  </button>
                </div>

                {/* CARD 4: PERFORMANCE TRACKING */}
                <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-4 hover:border-purple-500/10 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
                        <TrendingUp className="h-6 w-6 text-purple-400" />
                      </div>
                      <span className="px-2.5 py-0.5 text-[9px] font-extrabold rounded uppercase tracking-wider border bg-emerald-950/40 text-emerald-400 border-emerald-500/30 border-dashed">
                        {mnaCardStatuses.performanceTracking}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Spongein Pilot Performance</h3>
                      <p className="text-[11px] text-[#AAA6A6] mt-1 leading-relaxed">
                        Link learner test averages with Spongein digital platform usage (streak rates, lessons watched, study hours).
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setMnaSelectedModule('performance-tracking')}
                    className="w-full py-2 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-white text-xs font-bold rounded-xl transition-all"
                  >
                    Open Pilot Metrics Workspace
                  </button>
                </div>

              </div>
            )}

            {/* SUB-MODULE 1: HISTORICAL MARKS CAPTURE */}
            {mnaSelectedModule === 'historical-marks' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Back Button and autosave bar */}
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <button 
                    onClick={() => setMnaSelectedModule('none')}
                    className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] text-xs font-bold rounded-xl flex items-center gap-1.5 border border-[#2A2727]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back to Workspace
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] font-mono text-[#AAA6A6]">
                      {histLastAutosaved ? `Autosaved: ${histLastAutosaved}` : 'Offline-cache ready'}
                    </span>
                  </div>
                </div>

                {/* Metadata setup card */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Assessment Metadata Configuration</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Academic Year</label>
                      <select 
                        value={histYear} 
                        onChange={(e) => setHistYear(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="2026">2026 Academic Year</option>
                        <option value="2025">2025 Academic Year</option>
                        <option value="2024">2024 Academic Year</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Term Session</label>
                      <select 
                        value={histTerm} 
                        onChange={(e) => setHistTerm(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="Term 1">Gauteng DBE - Term 1</option>
                        <option value="Term 2">Gauteng DBE - Term 2</option>
                        <option value="Term 3">Gauteng DBE - Term 3</option>
                        <option value="Term 4">Gauteng DBE - Term 4</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Assessment Type</label>
                      <select 
                        value={histAsmType} 
                        onChange={(e) => setHistAsmType(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="Test">SBA Test Series</option>
                        <option value="Exam">End of Term Examination</option>
                        <option value="Assignment">Task-Based Assignment</option>
                        <option value="Project">CAPS Guided Project</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Assessment Label</label>
                      <input 
                        type="text" 
                        value={histAsmName} 
                        onChange={(e) => setHistAsmName(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                        placeholder="e.g. Term 1 Algebra Test"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Total Marks Out of</label>
                      <input 
                        type="number" 
                        value={histTotalMarks} 
                        onChange={(e) => setHistTotalMarks(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">CAPS Term Weighting (%)</label>
                      <input 
                        type="number" 
                        value={histWeighting} 
                        onChange={(e) => setHistWeighting(Math.min(100, Math.max(0, Number(e.target.value))))}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                      />
                    </div>

                  </div>
                </div>

                {/* Validation Warnings pane */}
                {getHistDraftErrors().length > 0 && (
                  <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl space-y-2 animate-pulse">
                    <div className="flex items-center gap-2 text-red-500 font-extrabold text-xs">
                      <AlertCircle className="h-4 w-4" />
                      <span>Ledger Validation Warnings Caught:</span>
                    </div>
                    <ul className="list-disc pl-5 text-[11px] text-[#AAA6A6] space-y-1">
                      {getHistDraftErrors().map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Interactive capturing register */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-3xl overflow-hidden shadow-xl">
                  <div className="p-4 border-b border-[#2A2727] bg-[#201E1E]/40 flex justify-between items-center">
                    <span className="text-[11px] font-mono text-[#AAA6A6]">Standardized Historical Marks Register</span>
                    <span className="text-[11px] font-mono text-emerald-400">Class Size: {learners.length} Active Records</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-white">
                      <thead className="bg-[#0B0A0A] text-[#AAA6A6] uppercase text-[10px] tracking-wider font-bold border-b border-[#2A2727]">
                        <tr>
                          <th className="p-4">Candidate Information</th>
                          <th className="p-4 text-center">Is Absent?</th>
                          <th className="p-4 text-center">Score Captured</th>
                          <th className="p-4 text-right">Raw Percentage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2A2727]">
                        {learners.map((l) => {
                          const draft = histMarksDraft[l.id] || { mark: '', isAbsent: false };
                          const markVal = Number(draft.mark);
                          const percentage = draft.isAbsent ? 0 : draft.mark !== '' ? ((markVal / histTotalMarks) * 100).toFixed(1) : '0.0';
                          const hasError = !draft.isAbsent && draft.mark !== '' && (markVal < 0 || markVal > histTotalMarks);

                          return (
                            <tr key={l.id} className="hover:bg-[#201E1E]/20 transition-all">
                              <td className="p-4 flex items-center gap-3">
                                <div className="h-8 w-8 bg-[#E92B2A]/10 text-[#E92B2A] rounded-lg flex items-center justify-center font-bold font-mono">
                                  {l.name[0]}{l.surname[0]}
                                </div>
                                <div>
                                  <span className="font-extrabold block text-white">{l.name} {l.surname}</span>
                                  <span className="text-[10px] font-mono text-[#706C6C]">ID: {l.idNumber} • Grade: {l.grade}{l.classSection}</span>
                                </div>
                              </td>
                              <td className="p-4 text-center">
                                <input 
                                  type="checkbox" 
                                  checked={draft.isAbsent}
                                  onChange={(e) => handleHistAbsentChange(l.id, e.target.checked)}
                                  className="h-4 w-4 rounded bg-[#201E1E] border-[#2A2727] text-red-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                                />
                              </td>
                              <td className="p-4 text-center">
                                <div className="inline-flex items-center gap-2">
                                  <input 
                                    type="number" 
                                    value={draft.mark}
                                    disabled={draft.isAbsent}
                                    onChange={(e) => handleHistMarkChange(l.id, e.target.value)}
                                    className={`w-20 text-center bg-[#201E1E] border rounded-xl py-1.5 font-bold focus:outline-none focus:ring-1 focus:ring-red-500/50 ${
                                      draft.isAbsent 
                                        ? 'border-[#2A2727] text-[#706C6C] bg-zinc-950 cursor-not-allowed' 
                                        : hasError 
                                        ? 'border-red-500 text-red-500 bg-red-950/20' 
                                        : 'border-[#2A2727] text-white focus:border-red-500'
                                    }`}
                                    placeholder={draft.isAbsent ? "ABS" : "0"}
                                  />
                                  <span className="text-[#AAA6A6]">/ {histTotalMarks}</span>
                                </div>
                              </td>
                              <td className="p-4 text-right font-mono font-extrabold text-white text-sm">
                                {draft.isAbsent ? (
                                  <span className="text-red-500 text-xs uppercase bg-red-950/20 px-2.5 py-0.5 rounded border border-red-500/20">Absent</span>
                                ) : (
                                  `${percentage}%`
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Submission action footer */}
                <div className="flex flex-col sm:flex-row justify-end items-center gap-3">
                  <button 
                    onClick={handleSaveHistMarksOffline}
                    disabled={loading}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-[#AAA6A6] font-extrabold rounded-xl transition-all text-xs"
                  >
                    Save Offline Draft
                  </button>

                  <button 
                    onClick={handleSubmitHistMarks}
                    disabled={loading || getHistDraftErrors().length > 0}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-extrabold rounded-xl transition-all text-xs shadow-lg shadow-[#E92B2A]/10 flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Synchronizing Secure Feed...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4" />
                        <span>Sync & Submit Marks</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}

            {/* SUB-MODULE 2: TAKE DAILY REGISTER */}
            {mnaSelectedModule === 'daily-register' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Back Button and autosave bar */}
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <button 
                    onClick={() => setMnaSelectedModule('none')}
                    className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] text-xs font-bold rounded-xl flex items-center gap-1.5 border border-[#2A2727]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back to Workspace
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] font-mono text-[#AAA6A6]">
                      {regLastAutosaved ? `Draft Saved: ${regLastAutosaved}` : 'Register ready'}
                    </span>
                  </div>
                </div>

                {/* Metadata setup card */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Register Session Settings</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Date of Attendance</label>
                      <input 
                        type="date" 
                        value={regDate} 
                        onChange={(e) => setRegDate(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Register Session Period</label>
                      <select 
                        value={regSession} 
                        onChange={(e) => setRegSession(e.target.value)}
                        className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="Daily Morning">Daily Morning Assembly Register</option>
                        <option value="Period 1">Period 1 Subject Register</option>
                        <option value="Period 4">Period 4 Subject Register</option>
                      </select>
                    </div>

                  </div>
                </div>

                {/* Daily Register List */}
                <div className="bg-[#151414] border border-[#2A2727] rounded-3xl overflow-hidden shadow-xl">
                  <div className="p-4 border-b border-[#2A2727] bg-[#201E1E]/40 flex justify-between items-center">
                    <span className="text-[11px] font-mono text-[#AAA6A6]">Register Checklist • Class {selectedClassId}</span>
                    <span className="text-[11px] font-mono text-emerald-400">
                      Stats: Present: {Object.values(regAttendance).filter((v: any) => v.status === 'Present').length} | Absent: {Object.values(regAttendance).filter((v: any) => v.status === 'Absent').length} | Late: {Object.values(regAttendance).filter((v: any) => v.status === 'Late').length}
                    </span>
                  </div>
                  <div className="divide-y divide-[#2A2727]">
                    {learners.map((l) => {
                      const att = regAttendance[l.id] || { status: 'Present', reason: 'Illness / Medical', notes: '' };

                      return (
                        <div key={l.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-[#201E1E]/20 transition-all">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-emerald-500/10 text-emerald-400 rounded-lg flex items-center justify-center font-bold font-mono">
                              {l.name[0]}{l.surname[0]}
                            </div>
                            <div>
                              <span className="font-extrabold block text-white">{l.name} {l.surname}</span>
                              <span className="text-[10px] font-mono text-[#706C6C]">ID: {l.idNumber}</span>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
                            
                            {/* 3-State selection buttons */}
                            <div className="inline-flex p-1 bg-[#201E1E] rounded-xl border border-[#2A2727]">
                              <button 
                                type="button"
                                onClick={() => handleRegStatusChange(l.id, 'Present')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                  att.status === 'Present' 
                                    ? 'bg-emerald-600 text-white shadow-md' 
                                    : 'text-[#AAA6A6] hover:text-white'
                                }`}
                              >
                                Present
                              </button>
                              <button 
                                type="button"
                                onClick={() => handleRegStatusChange(l.id, 'Late')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                  att.status === 'Late' 
                                    ? 'bg-amber-600 text-white shadow-md' 
                                    : 'text-[#AAA6A6] hover:text-white'
                                }`}
                              >
                                Late
                              </button>
                              <button 
                                type="button"
                                onClick={() => handleRegStatusChange(l.id, 'Absent')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                  att.status === 'Absent' 
                                    ? 'bg-rose-600 text-white shadow-md' 
                                    : 'text-[#AAA6A6] hover:text-white'
                                }`}
                              >
                                Absent
                              </button>
                            </div>

                            {/* Additional Reason dropdown if marked absent */}
                            {att.status === 'Absent' && (
                              <div className="flex gap-2 w-full sm:w-auto animate-fade-in">
                                <select 
                                  value={att.reason || 'Illness / Medical'}
                                  onChange={(e) => handleRegReasonChange(l.id, e.target.value)}
                                  className="bg-[#201E1E] border border-[#2A2727] text-white text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-red-500"
                                >
                                  <option value="Illness / Medical">Illness / Medical</option>
                                  <option value="Family bereavement">Family bereavement</option>
                                  <option value="Lack of transport">Lack of transport</option>
                                  <option value="Bad weather">Severe weather</option>
                                  <option value="Unknown / Unexcused">Unknown / Unexcused</option>
                                </select>
                                <input 
                                  type="text" 
                                  placeholder="Notes"
                                  value={att.notes || ''}
                                  onChange={(e) => handleRegNotesChange(l.id, e.target.value)}
                                  className="bg-[#201E1E] border border-[#2A2727] text-white text-xs rounded-xl px-2 py-1.5 max-w-[120px] focus:outline-none"
                                />
                              </div>
                            )}

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Submission footer buttons */}
                <div className="flex flex-col sm:flex-row justify-end items-center gap-3">
                  <button 
                    onClick={handleSaveRegisterOffline}
                    disabled={loading}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#201E1E] hover:bg-[#2A2727] border border-[#2A2727] text-[#AAA6A6] font-extrabold rounded-xl transition-all text-xs"
                  >
                    Save Offline Draft
                  </button>

                  <button 
                    onClick={handleSubmitRegister}
                    disabled={loading}
                    className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl transition-all text-xs shadow-lg shadow-emerald-600/10 flex items-center justify-center gap-1.5"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Synchronizing Secure Feed...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4" />
                        <span>Sync Register with National EMIS</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}

            {/* SUB-MODULE 3: REVIEW SAVED WORK */}
            {mnaSelectedModule === 'review-work' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Back Button */}
                <div>
                  <button 
                    onClick={() => setMnaSelectedModule('none')}
                    className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] text-xs font-bold rounded-xl flex items-center gap-1.5 border border-[#2A2727]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back to Workspace
                  </button>
                </div>

                {/* Dynamic Conflict Resolver alert box */}
                {!conflictResolved && (
                  <div className="p-6 bg-red-950/20 border border-red-500/20 rounded-3xl space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500">
                        <AlertTriangle className="h-5 w-5 animate-bounce" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                          Critical Synchronization Conflict Detected!
                          <span className="px-2 py-0.5 bg-red-500/10 text-red-500 text-[9px] font-black rounded border border-red-500/20 uppercase animate-pulse">Audit Action Required</span>
                        </h3>
                        <p className="text-xs text-[#AAA6A6] mt-1">
                          The server reports an existing mark ledger entry for learner <span className="text-white font-bold">{conflictItem.learnerName}</span> on assessment <span className="text-white font-bold">"{conflictItem.assessmentName}"</span> which differs from your locally captured offline draft mark.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#100F0F] p-4 rounded-2xl border border-[#2A2727]">
                      
                      <div className="space-y-1">
                        <span className="text-[10px] text-emerald-400 font-bold block">SERVER PERSISTED RECORD</span>
                        <div className="flex justify-between items-baseline bg-[#151414] p-3 rounded-xl border border-emerald-500/10">
                          <div>
                            <span className="text-2xl font-black text-white">{conflictItem.serverMark}%</span>
                            <span className="text-xs text-[#AAA6A6] ml-1">Score captured</span>
                          </div>
                          <span className="text-[10px] text-[#706C6C] font-mono">Date: {new Date(conflictItem.serverDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] text-amber-500 font-bold block">YOUR LOCAL OFFLINE DRAFT</span>
                        <div className="flex justify-between items-baseline bg-[#151414] p-3 rounded-xl border border-amber-500/10">
                          <div>
                            <span className="text-2xl font-black text-white">{conflictItem.localMark}%</span>
                            <span className="text-xs text-[#AAA6A6] ml-1">Score captured</span>
                          </div>
                          <span className="text-[10px] text-[#706C6C] font-mono">Date: {new Date(conflictItem.localDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-[#AAA6A6] font-bold uppercase block">Teacher Override Auditable Justification (Required if choosing offline mark):</label>
                        <input 
                          type="text" 
                          value={conflictJustification}
                          onChange={(e) => setConflictJustification(e.target.value)}
                          placeholder="e.g. Corrected Q1.2 computation mistake identified during review."
                          className="w-full bg-[#100F0F] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                        />
                      </div>

                      <div className="flex justify-end gap-3 flex-wrap">
                        <button 
                          onClick={() => handleResolveConflict(true)}
                          className="px-4 py-2 bg-[#201E1E] hover:bg-[#2A2727] text-white text-xs font-bold rounded-xl border border-[#2A2727] transition-all"
                        >
                          Use Server Persisted Mark ({conflictItem.serverMark}%)
                        </button>
                        <button 
                          onClick={() => handleResolveConflict(false)}
                          className="px-4 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-[#E92B2A]/10"
                        >
                          Override with My Offline Mark ({conflictItem.localMark}%)
                        </button>
                      </div>
                    </div>

                  </div>
                )}

                {/* Queue list */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Local Synced Queues */}
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Unsynchronized Queue Items ({reviewSyncQueue.length})</h3>
                    
                    {reviewSyncQueue.length === 0 ? (
                      <div className="p-8 text-center bg-[#151414] border border-[#2A2727] border-dashed rounded-3xl space-y-3">
                        <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
                        <div>
                          <h4 className="text-sm font-extrabold text-white">Your Device is Fully Synced!</h4>
                          <p className="text-[11px] text-[#AAA6A6] mt-1">
                            No unsynchronized local files or registers are awaiting connection. Outstanding logs compiled perfectly.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {reviewSyncQueue.map((item) => (
                          <div key={item.id} className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl flex justify-between items-center gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                                <h4 className="text-xs font-extrabold text-white">{item.title}</h4>
                              </div>
                              <p className="text-[11px] text-[#AAA6A6]">{item.details} • Mode: {item.type}</p>
                            </div>
                            <button 
                              onClick={async () => {
                                if (offline) {
                                  showFeedback("You are currently running in offline mode. Sync is unavailable.", "error");
                                  return;
                                }
                                setLoading(true);
                                setTimeout(() => {
                                  setLoading(false);
                                  setReviewSyncQueue(prev => prev.filter(p => p.id !== item.id));
                                  setSyncLogs(logs => [
                                    { id: `log_${Date.now()}`, type: item.type, title: item.title, time: 'Just now', status: 'Synced' },
                                    ...logs
                                  ]);
                                  showFeedback(`Successfully forced synchronization for: ${item.title}. Server acknowledged.`, "success");
                                }, 1000);
                              }}
                              className="px-3 py-1.5 bg-[#E92B2A]/10 border border-[#E92B2A]/20 hover:bg-[#E92B2A] hover:text-white hover:border-[#E92B2A] text-[#E92B2A] text-xs font-extrabold rounded-xl transition-all"
                            >
                              Sync Now
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Historical Sync Log */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Historical Sync Logs</h3>
                    <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl divide-y divide-[#2A2727] space-y-3">
                      {syncLogs.map((log) => (
                        <div key={log.id} className="pt-3 first:pt-0 flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[10px] text-[#706C6C] font-mono block uppercase">{log.type}</span>
                            <span className="text-xs text-white font-bold block truncate max-w-[180px]">{log.title}</span>
                            <span className="text-[9px] text-[#AAA6A6] font-mono">{log.time}</span>
                          </div>
                          <span className="px-2 py-0.5 bg-emerald-950/20 text-emerald-400 border border-emerald-500/20 rounded text-[9px] font-bold uppercase">
                            {log.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* SUB-MODULE 4: PERFORMANCE TRACKING */}
            {mnaSelectedModule === 'performance-tracking' && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Back Button */}
                <div>
                  <button 
                    onClick={() => {
                      setMnaSelectedModule('none');
                      setMnaSelectedLearnerForMetric(null);
                    }}
                    className="px-3 py-1.5 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] text-xs font-bold rounded-xl flex items-center gap-1.5 border border-[#2A2727]"
                  >
                    <ChevronLeft className="h-4 w-4" /> Back to Workspace
                  </button>
                </div>

                {/* Overall pilot stats grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider block">Spongein Study Time</span>
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-xl font-black text-white">14.8 Hours</h4>
                      <span className="text-xs text-emerald-500 font-bold">+3.2 hrs avg</span>
                    </div>
                    <span className="text-[9px] text-[#AAA6A6] block">Average total study time per active learner.</span>
                  </div>

                  <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider block">Class Academic average</span>
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-xl font-black text-white">58.5%</h4>
                      <span className="text-xs text-emerald-500 font-bold">+8.5% change</span>
                    </div>
                    <span className="text-[9px] text-[#AAA6A6] block">Compared with the initial pilot baseline metrics.</span>
                  </div>

                  <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider block">Average Attendance Rate</span>
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-xl font-black text-white">86.4%</h4>
                      <span className="text-xs text-amber-500 font-bold">12.0% Gap</span>
                    </div>
                    <span className="text-[9px] text-[#AAA6A6] block">Attendance directly impacts academic baseline indexes.</span>
                  </div>

                  <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-wider block">Data Audit Completeness</span>
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-xl font-black text-white">90.0%</h4>
                      <span className="text-xs text-emerald-500 font-bold">Excellent</span>
                    </div>
                    <span className="text-[9px] text-[#AAA6A6] block">Percentage of successfully audited metrics.</span>
                  </div>

                </div>

                {/* Main comparative table split */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Side: comparative list of student records */}
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Comparative Student Pilot Performance Records</h3>
                    <div className="bg-[#151414] border border-[#2A2727] rounded-3xl overflow-hidden">
                      <table className="w-full text-left text-xs text-white">
                        <thead className="bg-[#0B0A0A] text-[#AAA6A6] uppercase text-[10px] font-bold tracking-wider border-b border-[#2A2727]">
                          <tr>
                            <th className="p-4">Student</th>
                            <th className="p-4 text-center">Baseline</th>
                            <th className="p-4 text-center">Current</th>
                            <th className="p-4 text-center">Change</th>
                            <th className="p-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2A2727]">
                          {mnaPilotMetrics.map((item) => {
                            const learner = learners.find(l => l.id === item.learnerId);
                            const name = learner ? `${learner.name} ${learner.surname}` : item.learnerId;

                            return (
                              <tr key={item.metricId} className="hover:bg-[#201E1E]/20 transition-all">
                                <td className="p-4 flex items-center gap-3">
                                  <div className="h-8 w-8 bg-purple-500/10 text-purple-400 rounded-lg flex items-center justify-center font-bold font-mono">
                                    {learner?.name[0] || 'L'}
                                  </div>
                                  <div>
                                    <span className="font-extrabold block text-white">{name}</span>
                                    <span className="text-[10px] font-mono text-[#706C6C]">Engagement: {item.topicEngagement} • Quizzes: {item.spongeinQuizzesCompleted}</span>
                                  </div>
                                </td>
                                <td className="p-4 text-center font-mono font-bold text-[#AAA6A6]">{item.baselineAverage}%</td>
                                <td className="p-4 text-center font-mono font-bold text-white text-sm">{item.currentAverage}%</td>
                                <td className="p-4 text-center font-mono font-extrabold text-emerald-400 text-xs">
                                  +{item.percentagePointChange}% pts
                                </td>
                                <td className="p-4 text-right">
                                  <button 
                                    onClick={() => setMnaSelectedLearnerForMetric(item)}
                                    className="px-2.5 py-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 font-extrabold rounded-lg text-[11px] hover:bg-purple-500 hover:text-white transition-all"
                                  >
                                    View Profile
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Right Side: Active student profile card */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Detailed Pilot Metrics Profile</h3>
                    {mnaSelectedLearnerForMetric ? (
                      <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-6">
                        
                        <div className="flex items-center gap-3 border-b border-[#2A2727] pb-4">
                          <div className="h-10 w-10 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center font-black">
                            {(() => {
                              const lrn = learners.find(l => l.id === mnaSelectedLearnerForMetric.learnerId);
                              return lrn ? lrn.name[0] : 'S';
                            })()}
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
                              {(() => {
                                const lrn = learners.find(l => l.id === mnaSelectedLearnerForMetric.learnerId);
                                return lrn ? `${lrn.name} ${lrn.surname}` : 'Select Learner';
                              })()}
                            </h4>
                            <span className="text-[10px] text-purple-400 font-mono font-bold">{mnaSelectedLearnerForMetric.metricPeriod}</span>
                          </div>
                        </div>

                        <div className="space-y-4 text-xs">
                          
                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Baseline Grade Average:</span>
                            <span className="font-mono font-bold text-white">{mnaSelectedLearnerForMetric.baselineAverage}%</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Current Term Average:</span>
                            <span className="font-mono font-bold text-white text-sm">{mnaSelectedLearnerForMetric.currentAverage}%</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Spongein study hours logged:</span>
                            <span className="font-mono font-extrabold text-purple-400 text-sm">{mnaSelectedLearnerForMetric.spongeinStudyTime} hours</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Lessons Watched:</span>
                            <span className="font-mono font-bold text-white">{mnaSelectedLearnerForMetric.spongeinLessonsWatched} video sequences</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Quizzes Successfully Completed:</span>
                            <span className="font-mono font-bold text-white">{mnaSelectedLearnerForMetric.spongeinQuizzesCompleted} units</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Daily Streak Consistency:</span>
                            <span className="font-mono font-bold text-emerald-400">{mnaSelectedLearnerForMetric.spongeinStreak} days active</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Topic Engagement Quotient:</span>
                            <span className={`font-extrabold ${
                              mnaSelectedLearnerForMetric.topicEngagement === 'High' ? 'text-emerald-400' : 'text-amber-500'
                            }`}>{mnaSelectedLearnerForMetric.topicEngagement}</span>
                          </div>

                          <div className="flex justify-between items-center bg-[#201E1E] p-2.5 rounded-xl border border-[#2A2727]">
                            <span className="text-[#AAA6A6]">Data Audit Completeness:</span>
                            <span className="font-mono font-bold text-emerald-400">{mnaSelectedLearnerForMetric.dataCompletenessScore}%</span>
                          </div>

                        </div>

                        <div className="p-3 bg-purple-950/20 border border-purple-500/20 rounded-xl text-[10px] text-[#AAA6A6] flex items-center gap-2">
                          <Info className="h-4 w-4 text-purple-400 flex-shrink-0" />
                          <span>This profile correlates digital homework lessons with CAPS-aligned School-Based Assessment metrics to monitor pilot outcomes.</span>
                        </div>

                      </div>
                    ) : (
                      <div className="p-8 text-center bg-[#151414] border border-[#2A2727] border-dashed rounded-3xl space-y-2 text-[#AAA6A6]">
                        <User className="h-10 w-10 text-purple-400/40 mx-auto" />
                        <h4 className="text-xs font-bold text-white">No Profile Selected</h4>
                        <p className="text-[10px] leading-relaxed">Select a candidate on the left list to see their detailed Spongein Pilot analytics profile.</p>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </div>

      {/* 10. PRE-APPROVED COMMUNICATION DIALOG MODAL */}
      {commDialogOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="comms-modal">
          <div className="bg-[#151414] border border-[#2A2727] p-6 rounded-3xl max-w-md w-full space-y-4">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Send Approved Parents Notice</h3>
            <p className="text-xs text-[#AAA6A6]">Dispatching template notice to parent of <span className="text-white font-bold">{commTargetLearner?.name} {commTargetLearner?.surname}</span>.</p>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] text-[#AAA6A6] font-bold uppercase">Select Communication Template</label>
                <select
                  value={selectedCommTemplate}
                  onChange={(e) => setSelectedCommTemplate(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] text-white text-xs px-3 py-2 rounded-xl focus:outline-none"
                >
                  <option value="remedial_support">CAPS Remedial Topic Support Notice</option>
                  <option value="outstanding_sba">Outstanding SBA Marks Warning</option>
                  <option value="homework_alert">Daily Homework Completion Alert</option>
                </select>
              </div>

              <div className="p-3 bg-[#201E1E] rounded-xl text-xs space-y-1 text-[#AAA6A6] border border-[#2A2727]/60">
                <span className="text-[10px] text-white font-bold block uppercase">Preview Message:</span>
                <p className="font-medium text-white">{commTemplates[selectedCommTemplate as keyof typeof commTemplates].subject}</p>
                <p className="italic leading-relaxed mt-1 text-[11px]">"{commTemplates[selectedCommTemplate as keyof typeof commTemplates].body}"</p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => setCommDialogOpen(false)} 
                className="flex-1 py-2 bg-[#201E1E] hover:bg-[#2A2727] text-[#AAA6A6] border border-[#2A2727] text-xs font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSendCommunication}
                className="flex-1 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-bold rounded-xl transition-all"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
