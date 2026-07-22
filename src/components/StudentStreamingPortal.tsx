import React, { useState, useEffect, useRef } from "react";
import { 
  Flame, Award, Play, Pause, Maximize2, Volume2, Bookmark, Bell, Send, Search, 
  Compass, History, ChevronRight, CheckCircle2, AlertCircle, Sparkles, 
  MessageSquare, HelpCircle, ArrowLeft, RefreshCw, VolumeX, SkipBack, Zap, User, Star,
  ShieldCheck, Building2, X, AlertTriangle, Shield, CreditCard
} from "lucide-react";
import { STUDENT_VIDEO_LESSONS, VideoLesson, STUDENT_NOTIFICATIONS, CONTINUE_LEARNING_LIST, StudentNotification } from "../data/studentCourses";

interface StudentStreamingPortalProps {
  learnerName: string;
  learnerSurname: string;
  grade: number;
  classSection: string;
  schoolName: string;
  streak: number;
  points: number;
  onUpdatePoints: (newPoints: number) => void;
  userId?: string;
}

export const StudentStreamingPortal: React.FC<StudentStreamingPortalProps> = ({
  learnerName,
  learnerSurname,
  grade,
  classSection,
  schoolName,
  streak,
  points,
  onUpdatePoints,
  userId = "usr_learner_dlamini"
}) => {
  // State variables
  const [selectedLesson, setSelectedLesson] = useState<VideoLesson | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(35); // simulated progress percent
  const [videoTime, setVideoTime] = useState("04:22");
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTheaterTab, setActiveTheaterTab] = useState<"details" | "tutor" | "quiz">("details");
  
  // Bookmarks state
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(["less_calc_1"]);
  
  // Notifications state
  const [notifications, setNotifications] = useState<StudentNotification[]>(STUDENT_NOTIFICATIONS);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // AI Tutor state
  const [chatInput, setChatInput] = useState("");
  const [tutorMessages, setTutorMessages] = useState<{ sender: "user" | "ai"; text: string; time: string }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(-1); // -1 means intro screen
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<boolean[]>([]); // track correct/incorrect answers

  // --- SPONGEIN ADVERTISING & SUBSCRIPTION MODULE STATES ---
  const [subscription, setSubscription] = useState<any>(null);
  const [adsEnabled, setAdsEnabled] = useState<boolean>(true);
  const [activePreRollAd, setActivePreRollAd] = useState<any>(null);
  const [preRollTimeLeft, setPreRollTimeLeft] = useState<number>(0);
  const [isShowingPreRoll, setIsShowingPreRoll] = useState<boolean>(false);
  const [preRollTotalDuration, setPreRollTotalDuration] = useState<number>(10);
  
  // Dashboard static banner ad
  const [dashboardBannerAd, setDashboardBannerAd] = useState<any>(null);

  // Complaints and upgrades modal states
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [showComplaintModal, setShowComplaintModal] = useState<boolean>(false);
  const [selectedComplaintAd, setSelectedComplaintAd] = useState<any>(null);
  const [complaintReason, setComplaintReason] = useState<string>("Inappropriate content");
  const [complaintDetails, setComplaintDetails] = useState<string>("");

  // Upgrades list helper
  const SUBSCRIPTION_PLANS = [
    { id: "sub_pass_daily", name: "Daily Unlocked Pass", price: "R 5", duration: "24 Hours", description: "Zero ads, full masterclass downloads, and unlimited CAPS AI Tutor tokens for intense exam study." },
    { id: "sub_pass_weekly", name: "Weekly Focus Pass", price: "R 15", duration: "7 Days", description: "Parents' favourite. Complete ad exemption, parent-verified reports, and expert lecture sheet downloads." },
    { id: "sub_premium_monthly", name: "Monthly Premium Pass", price: "R 49", duration: "30 Days", description: "Complete ad-free study experience, priority AI Tutor access, and CAPS standardized practice exam keys." },
    { id: "sub_premium_annual", name: "Annual Academic Pass", price: "R 399", duration: "1 Year", description: "Full academic year of unlimited premium streaming. Includes sponsorship for one under-resourced student!" }
  ];

  // Reference for simulated video element interval
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [tutorMessages, isTyping]);

  // Handle simulated video time updates
  useEffect(() => {
    if (isPlaying && selectedLesson) {
      const [durMin, durSec] = selectedLesson.duration.split(":").map(Number);
      const totalSeconds = durMin * 60 + durSec;
      let currentSeconds = Math.floor((videoProgress / 100) * totalSeconds);

      timerRef.current = setInterval(() => {
        currentSeconds += 1;
        if (currentSeconds >= totalSeconds) {
          setIsPlaying(false);
          setVideoProgress(100);
          setVideoTime(selectedLesson.duration);
          // Unlock the quiz tab automatically!
          setActiveTheaterTab("quiz");
          if (timerRef.current) clearInterval(timerRef.current);
        } else {
          const progressPercent = Math.round((currentSeconds / totalSeconds) * 100);
          setVideoProgress(progressPercent);
          
          const displayMin = Math.floor(currentSeconds / 60).toString().padStart(2, "0");
          const displaySec = (currentSeconds % 60).toString().padStart(2, "0");
          setVideoTime(`${displayMin}:${displaySec}`);
        }
      }, 1000 / playbackSpeed);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, selectedLesson, playbackSpeed]);

  // --- SPONGEIN MONETISATION MODULE WORKFLOWS ---
  useEffect(() => {
    fetchSubscription();
    fetchDashboardBannerAd();
  }, [learnerName]);

  const fetchSubscription = async () => {
    try {
      const response = await fetch(`/api/subscription/user/${userId}`);
      const data = await response.json();
      if (data.success && data.entitlements) {
        setSubscription(data.entitlements);
        setAdsEnabled(data.entitlements.adsEnabled && !data.entitlements.isSponsored);
      }
    } catch (err) {
      console.error("Failed to load subscription status:", err);
    }
  };

  const fetchDashboardBannerAd = async () => {
    try {
      const response = await fetch("/api/ads/serve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          portalType: "learner",
          placementId: "banner",
          contextGrade: "Grade 12",
          deviceType: "Mobile"
        })
      });
      const data = await response.json();
      if (data.success && !data.exempt && data.ad) {
        setDashboardBannerAd(data.ad);
        logAdEvent("Impression", data.impressionId || `imp_banner_${Date.now()}`, data.ad.campaignId, data.ad.creativeId);
      } else {
        setDashboardBannerAd(null);
      }
    } catch (err) {
      console.error("Failed to load banner ad:", err);
    }
  };

  const handleUpgradeSubscription = async (planId: string) => {
    try {
      const response = await fetch("/api/subscription/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          planId,
          subscriptionContext: "individual",
          paymentReference: `PAY_MOCK_APPROVED_${Math.floor(Math.random() * 89999 + 10000)}`
        })
      });
      const data = await response.json();
      if (data.success) {
        alert(`Academic pass activated! Success Ref: ${data.subscription.subscriptionId}`);
        setShowUpgradeModal(false);
        fetchSubscription(); // reload
        setDashboardBannerAd(null); // remove ad banners
      } else {
        alert(data.error || "Failed to activate pass.");
      }
    } catch (err) {
      console.error("Upgrade error:", err);
      alert("Error processing local Rand gateway simulation.");
    }
  };

  const logAdEvent = async (eventType: string, impressionId: string, campaignId: string, creativeId: string, playbackPercentage = 0) => {
    try {
      await fetch("/api/ads/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventType,
          impressionId,
          campaignId,
          creativeId,
          playbackPercentage
        })
      });
    } catch (err) {
      console.error("Failed to log ad event:", err);
    }
  };

  const handlePlayLessonWithAdCheck = async (lesson: VideoLesson) => {
    setSelectedLesson(lesson);
    setIsPlaying(false);

    if (adsEnabled) {
      try {
        const response = await fetch("/api/ads/serve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: userId,
            portalType: "learner",
            placementId: "pre_roll",
            contextSubject: lesson.subject,
            contextGrade: "Grade 12",
            deviceType: "Mobile"
          })
        });
        const data = await response.json();
        if (data.success && !data.exempt && data.ad) {
          setActivePreRollAd(data.ad);
          const dur = data.ad.durationSeconds || 10;
          setPreRollTimeLeft(dur);
          setPreRollTotalDuration(dur);
          setIsShowingPreRoll(true);

          const mockImpId = data.impressionId || `imp_pre_${Date.now()}`;
          logAdEvent("Impression", mockImpId, data.ad.campaignId, data.ad.creativeId);
          return;
        }
      } catch (err) {
        console.error("Failed to serve pre-roll ad:", err);
      }
    }

    setIsPlaying(true);
  };

  const handleSkipAd = () => {
    setIsShowingPreRoll(false);
    setIsPlaying(true);
    if (activePreRollAd) {
      logAdEvent("Skipped", `imp_pre_${Date.now()}`, activePreRollAd.campaignId, activePreRollAd.creativeId, Math.round((preRollTotalDuration - preRollTimeLeft) / preRollTotalDuration * 100));
    }
  };

  // Pre-roll countdown timer
  useEffect(() => {
    let adInterval: NodeJS.Timeout | null = null;
    if (isShowingPreRoll && preRollTimeLeft > 0) {
      adInterval = setInterval(() => {
        setPreRollTimeLeft(prev => {
          if (prev <= 1) {
            setIsShowingPreRoll(false);
            setIsPlaying(true); // start actual video
            if (adInterval) clearInterval(adInterval);
            if (activePreRollAd) {
              logAdEvent("Completed", `imp_pre_${Date.now()}`, activePreRollAd.campaignId, activePreRollAd.creativeId, 100);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (adInterval) clearInterval(adInterval);
    };
  }, [isShowingPreRoll, preRollTimeLeft, activePreRollAd]);

  // Set up default chat messages when a lesson is opened
  useEffect(() => {
    if (selectedLesson) {
      setTutorMessages([
        {
          sender: "ai",
          text: `Hi ${learnerName}! 👋 I am Spongein AI Tutor, custom-tailored for your Grade 12 CAPS curriculum. I have fully analyzed "${selectedLesson.title}". You can ask me anything about Mrs. Cele's lecture, formulas, or steps. Let's study!`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      // Reset quiz state
      setCurrentQuizIndex(-1);
      setSelectedAnswerIndex(null);
      setIsAnswerSubmitted(false);
      setQuizScore(0);
      setQuizCompleted(false);
      setQuizAnswers([]);
      setVideoProgress(35);
      setVideoTime("04:22");
    }
  }, [selectedLesson]);

  const toggleBookmark = (id: string) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds(bookmarkedIds.filter(bId => bId !== id));
    } else {
      setBookmarkedIds([...bookmarkedIds, id]);
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleSendTutorMessage = async (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim() || !selectedLesson) return;

    // Add user message
    const userMsg = {
      sender: "user" as const,
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setTutorMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/student/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: selectedLesson.id,
          lessonTitle: selectedLesson.title,
          query: query,
          chatHistory: tutorMessages.map(m => ({ role: m.sender === "user" ? "user" : "model", text: m.text }))
        })
      });

      const data = await response.json();
      
      // Delay slightly for natural chat feeling
      setTimeout(() => {
        setTutorMessages(prev => [...prev, {
          sender: "ai",
          text: data.response || "I am processing your query. Please hold on.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setIsTyping(false);
      }, 1000);

    } catch (error) {
      console.error("AI Tutor response error:", error);
      setTimeout(() => {
        // High fidelity fallback message based on our transcript
        let responseText = `I couldn't reach the live AI server, but based on Mrs. Cele's lesson on ${selectedLesson.subject}, here is a comprehensive breakdown:\n\n`;
        if (selectedLesson.id === "less_calc_1") {
          responseText += `To find derivatives from **first principles**, use the limit formula:\n$$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$$\n\n**Steps**:\n1. Find $f(x+h)$ by substituting $(x+h)$ in place of all $x$'s.\n2. Expand the terms fully (e.g., $(x+h)^2 = x^2 + 2xh + h^2$).\n3. Subtract the original $f(x)$ to cancel out independent $x$ terms.\n4. Factor out $h$ to cancel the denominator.\n5. Take the limit as $h \\to 0$.`;
        } else if (selectedLesson.id === "less_phys_1") {
          responseText += `In **IUPAC Organic Chemistry**, naming follows strict priority rules:\n\n1. **Principal Functional Group**: This defines the suffix (e.g., -oic acid for carboxylic acids, -ol for alcohols, -one for ketones, -al for aldehydes).\n2. **Longest Continuous Carbon Chain**: Determines parent root (meth-, eth-, prop-, but-, pent-, hex-).\n3. **Numbering**: Number from the side that gives the principal functional group the lowest location number. Double bonds have precedence over alkyl substituents!`;
        } else {
          responseText += `Mazisi Kunene's poetry in 'First Day After the War' centers around ecstatic relief and unity after South Africa's liberation. Free verse reflects freedom, and the reference to ancestors represents shared cultural victory.`;
        }

        setTutorMessages(prev => [...prev, {
          sender: "ai",
          text: responseText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setIsTyping(false);
      }, 1200);
    }
  };

  const handleSelectQuizAnswer = (index: number) => {
    if (isAnswerSubmitted) return;
    setSelectedAnswerIndex(index);
  };

  const handleSubmitQuizAnswer = () => {
    if (selectedAnswerIndex === null || !selectedLesson) return;
    
    const currentQuiz = selectedLesson.quizzes[currentQuizIndex];
    const isCorrect = selectedAnswerIndex === currentQuiz.correctAnswer;
    
    setIsAnswerSubmitted(true);
    setQuizAnswers(prev => [...prev, isCorrect]);
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (!selectedLesson) return;
    
    setSelectedAnswerIndex(null);
    setIsAnswerSubmitted(false);

    if (currentQuizIndex < selectedLesson.quizzes.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
      // Reward XP!
      const earnedXP = quizScore * 50 + (quizScore === selectedLesson.quizzes.length ? 100 : 0);
      onUpdatePoints(points + earnedXP);
      
      // Add achievement notification
      const newNotif: StudentNotification = {
        id: `not_ach_${Date.now()}`,
        title: "Masterclass Quiz Complete!",
        message: `You scored ${quizScore}/${selectedLesson.quizzes.length} on the "${selectedLesson.title}" quiz and earned +${earnedXP} XP!`,
        time: "Just now",
        read: false,
        type: "achievement"
      };
      setNotifications([newNotif, ...notifications]);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedAnswerIndex(null);
    setIsAnswerSubmitted(false);
    setQuizScore(0);
    setQuizCompleted(false);
    setQuizAnswers([]);
  };

  // Filter lessons based on active filters
  const filteredLessons = STUDENT_VIDEO_LESSONS.filter(lesson => {
    const matchesSubject = selectedSubject === "All" || lesson.subject === selectedSubject;
    const matchesSearch = lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          lesson.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const featuredLesson = STUDENT_VIDEO_LESSONS[0];

  return (
    <div className="space-y-6 text-white pb-12">
      {/* HEADER PORTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 bg-[#E92B2A]/5 rounded-full blur-2xl"></div>
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 bg-[#E92B2A]/10 border border-[#E92B2A]/30 rounded-2xl flex items-center justify-center text-2xl font-black text-[#E92B2A] relative">
            {learnerName[0]}{learnerSurname[0]}
            <span className="absolute bottom-[-2px] right-[-2px] h-3 w-3 bg-emerald-500 rounded-full border-2 border-[#151414]"></span>
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Molo, {learnerName} {learnerSurname}! <span className="text-xl">👋</span>
            </h2>
            <p className="text-xs text-[#AAA6A6]">
              Grade {grade}{classSection} CAPS Student • {schoolName}
            </p>
          </div>
        </div>

        {/* STATS & NOTIFICATIONS COUPLER */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Streak Badge */}
          <div className="flex-1 md:flex-initial bg-[#1F1D1D] border border-[#2A2727] hover:border-orange-500/30 px-4 py-2.5 rounded-2xl flex items-center gap-2.5 transition-all cursor-default">
            <div className="h-8 w-8 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <Flame className="h-5 w-5 text-orange-500 fill-orange-500 animate-pulse" />
            </div>
            <div>
              <div className="text-[9px] text-[#706C6C] uppercase font-bold tracking-wider leading-none">Learning Streak</div>
              <div className="text-sm font-extrabold text-orange-500 leading-tight">{streak} Days 🔥</div>
            </div>
          </div>

          {/* XP Points */}
          <div className="flex-1 md:flex-initial bg-[#1F1D1D] border border-[#2A2727] hover:border-red-500/30 px-4 py-2.5 rounded-2xl flex items-center gap-2.5 transition-all cursor-default">
            <div className="h-8 w-8 rounded-xl bg-[#E92B2A]/10 flex items-center justify-center">
              <Award className="h-5 w-5 text-[#E92B2A]" />
            </div>
            <div>
              <div className="text-[9px] text-[#706C6C] uppercase font-bold tracking-wider leading-none">Spongein XP</div>
              <div className="text-sm font-extrabold text-[#FAFAFA] leading-tight">{points} XP</div>
            </div>
          </div>

          {/* Subscription Pass Badge */}
          <button 
            onClick={() => setShowUpgradeModal(true)}
            className="flex-1 md:flex-initial bg-[#1F1D1D] hover:bg-[#201E1E] border border-[#2A2727] hover:border-[#E92B2A]/40 px-4 py-2.5 rounded-2xl flex items-center gap-2.5 transition-all text-left"
            title="Manage Your Premium Ad-Free Passes"
          >
            <div className="h-8 w-8 rounded-xl bg-red-500/10 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <div className="text-[9px] text-[#706C6C] uppercase font-bold tracking-wider leading-none">Spongein Pass</div>
              <div className="text-xs font-extrabold text-red-500 leading-tight mt-0.5">
                {subscription ? (
                  subscription.isSponsored ? "Sponsored Exempt" : subscription.tierName
                ) : (
                  "Ad-Supported Free"
                )}
              </div>
            </div>
          </button>

          {/* Notifications Bell */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-3 bg-[#1F1D1D] hover:bg-[#2A2727] rounded-2xl border transition-all flex items-center justify-center relative ${
                showNotifications ? "border-[#E92B2A] text-[#E92B2A]" : "border-[#2A2727] text-[#AAA6A6]"
              }`}
            >
              <Bell className="h-5 w-5" />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-[#E92B2A] rounded-full border border-[#151414]"></span>
              )}
            </button>

            {/* NOTIFICATIONS PANEL DROPDOWN */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 bg-[#151414] border border-[#2A2727] shadow-2xl rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                <div className="p-3.5 border-b border-[#2A2727] flex justify-between items-center bg-[#1F1D1D]">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Bell className="h-4 w-4 text-[#E92B2A]" /> Notification Center
                  </span>
                  <button 
                    onClick={markAllNotificationsRead}
                    className="text-[10px] text-[#2196F3] hover:underline font-bold"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#2A2727]">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3.5 space-y-1 text-left transition-all relative ${
                        notif.read ? "bg-transparent opacity-80" : "bg-[#E92B2A]/5"
                      }`}
                    >
                      {!notif.read && (
                        <div className="absolute left-1 top-4 h-6 w-1 bg-[#E92B2A] rounded-full"></div>
                      )}
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                          notif.type === "achievement" ? "bg-amber-950/40 text-amber-500 border border-amber-500/20" :
                          notif.type === "quiz" ? "bg-red-950/40 text-[#E92B2A] border border-[#E92B2A]/20" :
                          "bg-blue-950/40 text-blue-400 border border-blue-400/20"
                        }`}>
                          {notif.type}
                        </span>
                        <span className="text-[9px] text-[#706C6C] font-mono">{notif.time}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white leading-tight">{notif.title}</h4>
                      <p className="text-[11px] text-[#AAA6A6] leading-normal">{notif.message}</p>
                    </div>
                  ))}
                </div>
                <div className="p-2 border-t border-[#2A2727] bg-[#1F1D1D] text-center">
                  <button 
                    onClick={() => setShowNotifications(false)}
                    className="text-[10px] text-[#AAA6A6] hover:text-white font-bold"
                  >
                    Close Panel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================
          IMMERSED VIDEO THEATER / CINEMA MODE OVERLAY
          ========================================================= */}
      {selectedLesson && (
        <div className="bg-[#151414] border border-[#2A2727] rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
          {/* Header Bar */}
          <div className="bg-[#1F1D1D] border-b border-[#2A2727] p-4 flex justify-between items-center">
            <button 
              onClick={() => setSelectedLesson(null)}
              className="flex items-center gap-2 text-xs font-bold text-[#AAA6A6] hover:text-white transition-all"
            >
              <ArrowLeft className="h-4 w-4" /> Exit Theater Mode
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-2.5 py-1 rounded bg-[#E92B2A]/10 text-[#E92B2A] border border-[#E92B2A]/20 font-bold uppercase tracking-wider">
                {selectedLesson.subject}
              </span>
              <span className="text-[10px] text-[#706C6C] font-mono">CAPS Grade 12 Module</span>
            </div>
          </div>

          {/* Core Interactive Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            
            {/* LEFT 7 COLUMNS: PREMIUM MOVIE PLAYER & CONTROLS */}
            <div className="lg:col-span-8 bg-black p-4 lg:p-6 flex flex-col justify-between min-h-[300px] sm:min-h-[420px] relative group/player">
                  {/* Fake Video Screen Backdrop */}
              {isShowingPreRoll && activePreRollAd ? (
                <div className="absolute inset-0 bg-[#0B0A0A] flex flex-col justify-between p-6 z-30 animate-in fade-in duration-200 text-left">
                  {/* Top Sponsor Info */}
                  <div className="flex justify-between items-center border-b border-neutral-800 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-extrabold text-[#E92B2A] bg-red-950/40 px-2 py-0.5 rounded border border-red-500/20 tracking-wider">
                        Sponsor Message
                      </span>
                      <span className="text-[9px] text-zinc-500 font-mono">Education Safe Delivery</span>
                    </div>
                    <button 
                      onClick={() => {
                        setSelectedComplaintAd(activePreRollAd);
                        setShowComplaintModal(true);
                      }}
                      className="text-[10px] text-zinc-400 hover:text-red-500 underline"
                    >
                      Report Ad
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="my-auto space-y-3.5 max-w-lg">
                    <span className="text-[9px] uppercase tracking-widest font-extrabold text-[#706C6C] block">Recommended Program</span>
                    <h2 className="text-xl font-black text-white leading-tight">{activePreRollAd.title}</h2>
                    <p className="text-xs text-[#AAA6A6] leading-relaxed">
                      {activePreRollAd.bodyText}
                    </p>
                    
                    <button 
                      onClick={() => {
                        logAdEvent("Click", `imp_pre_${Date.now()}`, activePreRollAd.campaignId, activePreRollAd.creativeId);
                        window.open(activePreRollAd.destinationUrl, "_blank");
                      }}
                      className="px-4 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-bold rounded-xl transition-all inline-flex items-center gap-1.5 shadow-lg shadow-red-950/40"
                    >
                      {activePreRollAd.callToAction || "Learn More"} <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Bottom Counter and Skip button */}
                  <div className="flex justify-between items-center border-t border-neutral-800 pt-3">
                    <span className="text-xs text-zinc-500">
                      Ad ends in <strong className="text-white font-mono">{preRollTimeLeft}s</strong>
                    </span>

                    {preRollTimeLeft <= preRollTotalDuration - 5 ? (
                      <button 
                        onClick={handleSkipAd}
                        className="px-3.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        Skip Ad
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-500 font-mono">
                        Skip in {preRollTimeLeft - (preRollTotalDuration - 5)}s
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-t from-black via-zinc-950 to-neutral-900 flex items-center justify-center overflow-hidden w-full h-full">
                  {/* Dynamic animated visualizer when playing */}
                  {isPlaying ? (
                    <div className="absolute inset-0 opacity-20 flex items-center justify-around pointer-events-none p-20">
                      {[...Array(20)].map((_, i) => (
                        <div 
                          key={i} 
                          className="w-1.5 bg-[#E92B2A] rounded-full transition-all duration-300 animate-pulse" 
                          style={{ 
                            height: `${Math.random() * 80 + 20}%`,
                            animationDelay: `${i * 100}ms`
                          }}
                        ></div>
                      ))}
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${selectedLesson.thumbnailUrl})` }}></div>
                  )}
                  
                  {/* Big Floating Play Button */}
                  {!isPlaying && (
                    <button 
                      onClick={() => handlePlayLessonWithAdCheck(selectedLesson)}
                      className="h-20 w-20 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all z-10 duration-200"
                    >
                      <Play className="h-9 w-9 fill-white ml-1" />
                    </button>
                  )}
                </div>
              )}

              {/* Top Video Overlay Detail */}
              <div className="z-10 bg-gradient-to-b from-black/80 to-transparent p-4 absolute top-0 left-0 right-0 opacity-0 group-hover/player:opacity-100 transition-all duration-300">
                <h3 className="text-sm font-bold text-white line-clamp-1">{selectedLesson.title}</h3>
                <p className="text-[10px] text-[#AAA6A6]">Curriculum Expert: {selectedLesson.instructor}</p>
              </div>

              {/* Bottom Custom Playback Bar Controls */}
              <div className="z-10 w-full mt-auto bg-gradient-to-t from-black to-transparent/10 p-4 absolute bottom-0 left-0 right-0 space-y-3 pt-12">
                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="w-full bg-neutral-800 h-1.5 rounded-full relative cursor-pointer group/progress">
                    <div 
                      className="bg-[#E92B2A] h-full rounded-full relative transition-all" 
                      style={{ width: `${videoProgress}%` }}
                    >
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-white border border-[#E92B2A] opacity-0 group-hover/progress:opacity-100 transition-opacity"></div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-[#AAA6A6] font-mono">
                    <span>{videoTime}</span>
                    <span>{selectedLesson.duration}</span>
                  </div>
                </div>

                {/* Control elements row */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    {/* Play/Pause state switch */}
                    <button 
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="text-white hover:text-[#E92B2A] transition-colors"
                    >
                      {isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
                    </button>

                    <button className="text-[#AAA6A6] hover:text-white transition-colors" onClick={() => setVideoProgress(0)}>
                      <SkipBack className="h-4 w-4" />
                    </button>

                    {/* Volume Slider */}
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-[#AAA6A6] hover:text-white transition-colors"
                      >
                        {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={isMuted ? 0 : volume}
                        onChange={(e) => {
                          setVolume(Number(e.target.value));
                          setIsMuted(false);
                        }}
                        className="w-16 h-1 bg-neutral-700 accent-[#E92B2A] rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-[10px] font-bold">
                    {/* Speed selection */}
                    <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
                      {[1.0, 1.25, 1.5, 2.0].map((spd) => (
                        <button
                          key={spd}
                          onClick={() => setPlaybackSpeed(spd)}
                          className={`px-1.5 py-0.5 rounded text-[9px] transition-all ${
                            playbackSpeed === spd ? "bg-[#E92B2A] text-white" : "text-[#AAA6A6] hover:text-white"
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>

                    <button className="text-[#AAA6A6] hover:text-white transition-colors">
                      <Maximize2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 4 COLUMNS: THE THEATER WORKSPACE PORTAL */}
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#2A2727] flex flex-col h-[400px] sm:h-[480px] bg-[#1E1C1C]">
              {/* Theater Tabs */}
              <div className="flex border-b border-[#2A2727] bg-[#151414] p-1">
                <button
                  onClick={() => setActiveTheaterTab("details")}
                  className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    activeTheaterTab === "details" ? "bg-[#1E1C1C] text-white" : "text-[#AAA6A6] hover:text-white"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" /> Lecture Notes
                </button>
                <button
                  onClick={() => setActiveTheaterTab("tutor")}
                  className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 relative ${
                    activeTheaterTab === "tutor" ? "bg-[#1E1C1C] text-[#E92B2A]" : "text-[#AAA6A6] hover:text-white"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#E92B2A]" /> CAPS AI Tutor
                  <span className="absolute top-1 right-2 h-1.5 w-1.5 bg-red-500 rounded-full animate-ping"></span>
                </button>
                <button
                  onClick={() => setActiveTheaterTab("quiz")}
                  className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    activeTheaterTab === "quiz" ? "bg-[#1E1C1C] text-amber-500" : "text-[#AAA6A6] hover:text-white"
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5" /> Post-Quiz
                </button>
              </div>

              {/* Theater Content Panel */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                
                {/* TAB 1: DETAILS & TRANSCRIPT */}
                {activeTheaterTab === "details" && (
                  <div className="space-y-4 text-left">
                    <div className="space-y-1">
                      <h4 className="text-sm font-extrabold text-white">{selectedLesson.title}</h4>
                      <p className="text-[11px] text-[#AAA6A6] leading-relaxed">{selectedLesson.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-y border-[#2A2727] py-2 text-[10px] text-[#AAA6A6]">
                      <span>Instructor: <strong>{selectedLesson.instructor}</strong></span>
                      <span>•</span>
                      <span>{selectedLesson.views}</span>
                      <span>•</span>
                      <span>Rating: ★ {selectedLesson.rating}</span>
                    </div>

                    {/* Official Syllabus Transcript block */}
                    <div className="space-y-2">
                      <h5 className="text-[10px] uppercase font-bold text-[#E92B2A] tracking-wider flex items-center gap-1">
                        <History className="h-3 w-3" /> Masterclass Transcript & Key Terms
                      </h5>
                      <div className="p-3 bg-[#151414] rounded-xl border border-[#2A2727] text-[11px] font-serif text-[#AAA6A6] max-h-48 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                        {selectedLesson.transcript}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: CAPS AI TUTOR CHAT */}
                {activeTheaterTab === "tutor" && (
                  <div className="flex flex-col h-full justify-between -m-4">
                    {/* Message Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[290px]">
                      {tutorMessages.map((msg, idx) => (
                        <div 
                          key={idx} 
                          className={`flex flex-col max-w-[85%] ${
                            msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                          }`}
                        >
                          <div className={`p-3 rounded-2xl text-[11px] leading-relaxed ${
                            msg.sender === "user" 
                              ? "bg-[#E92B2A] text-white rounded-tr-none" 
                              : "bg-[#151414] border border-[#2A2727] text-[#FAFAFA] rounded-tl-none font-sans"
                          }`}>
                            <span className="whitespace-pre-line">{msg.text}</span>
                          </div>
                          <span className="text-[8px] text-[#706C6C] mt-0.5 px-1 font-mono">{msg.time}</span>
                        </div>
                      ))}

                      {/* Typing indicator */}
                      {isTyping && (
                        <div className="flex items-center gap-1.5 mr-auto bg-[#151414] border border-[#2A2727] px-3.5 py-2.5 rounded-2xl rounded-tl-none">
                          <div className="h-1.5 w-1.5 bg-[#E92B2A] rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                          <div className="h-1.5 w-1.5 bg-[#E92B2A] rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                          <div className="h-1.5 w-1.5 bg-[#E92B2A] rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                        </div>
                      )}
                      <div ref={chatEndRef}></div>
                    </div>

                    {/* Clicking helper prompts */}
                    <div className="px-4 py-1.5 border-t border-[#2A2727]/50 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none bg-[#1F1D1D]/50">
                      {selectedLesson.id === "less_calc_1" ? (
                        <>
                          <button 
                            onClick={() => handleSendTutorMessage("Explain finding derivatives from first principles step-by-step")}
                            className="px-2 py-1 bg-[#151414] border border-[#2A2727] text-[10px] text-[#AAA6A6] hover:text-white rounded-lg transition-colors font-mono"
                          >
                            Explain First Principles Steps
                          </button>
                          <button 
                            onClick={() => handleSendTutorMessage("Give me a common Matric exam trick for limits")}
                            className="px-2 py-1 bg-[#151414] border border-[#2A2727] text-[10px] text-[#AAA6A6] hover:text-white rounded-lg transition-colors font-mono"
                          >
                            Matric Limit Exam Tricks
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            onClick={() => handleSendTutorMessage("What is the golden rule for IUPAC organic naming?")}
                            className="px-2 py-1 bg-[#151414] border border-[#2A2727] text-[10px] text-[#AAA6A6] hover:text-white rounded-lg transition-colors font-mono"
                          >
                            IUPAC Golden Rule
                          </button>
                          <button 
                            onClick={() => handleSendTutorMessage("Give me a practice compound naming example")}
                            className="px-2 py-1 bg-[#151414] border border-[#2A2727] text-[10px] text-[#AAA6A6] hover:text-white rounded-lg transition-colors font-mono"
                          >
                            Practice Compound
                          </button>
                        </>
                      )}
                    </div>

                    {/* Chat Input Bar */}
                    <div className="p-3 bg-[#151414] border-t border-[#2A2727] flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendTutorMessage()}
                        placeholder="Ask the CAPS AI Tutor..."
                        className="flex-1 bg-[#1E1C1C] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-[#FAFAFA] placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A] transition-colors"
                      />
                      <button
                        onClick={() => handleSendTutorMessage()}
                        disabled={!chatInput.trim()}
                        className="p-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white rounded-xl disabled:opacity-50 disabled:hover:bg-[#E92B2A] transition-colors flex items-center justify-center"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: GAMIFIED INTERACTIVE POST-VIDEO QUIZZES */}
                {activeTheaterTab === "quiz" && (
                  <div className="text-left space-y-4">
                    {/* Scenario 1: Quiz Intro / Start */}
                    {currentQuizIndex === -1 && !quizCompleted && (
                      <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-2xl text-center space-y-4">
                        <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto">
                          <HelpCircle className="h-6 w-6 text-amber-500" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white">Unlock Lecture Achievement</h4>
                          <p className="text-[11px] text-[#AAA6A6]">
                            Ready to test your knowledge on Mrs. Cele's lecture? Complete this 5-question CAPS-aligned quiz to earn up to <strong className="text-amber-500">350 XP Points</strong>!
                          </p>
                        </div>
                        <button
                          onClick={() => setCurrentQuizIndex(0)}
                          className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-950/20"
                        >
                          Start Post-Video Quiz
                        </button>
                      </div>
                    )}

                    {/* Scenario 2: Active Question */}
                    {currentQuizIndex >= 0 && !quizCompleted && (
                      <div className="space-y-4">
                        {/* Quiz Header Progress */}
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-[#AAA6A6]">Question <strong>{currentQuizIndex + 1}</strong> of <strong>{selectedLesson.quizzes.length}</strong></span>
                          <span className="bg-amber-950/40 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20 font-bold font-mono">
                            Score: {quizScore}/{currentQuizIndex}
                          </span>
                        </div>

                        {/* Visual Step Dots */}
                        <div className="flex gap-1">
                          {selectedLesson.quizzes.map((_, i) => (
                            <div 
                              key={i} 
                              className={`flex-1 h-1.5 rounded-full transition-all ${
                                i === currentQuizIndex ? "bg-amber-500" :
                                i < currentQuizIndex ? (quizAnswers[i] ? "bg-emerald-500" : "bg-red-500") :
                                "bg-neutral-800"
                              }`}
                            ></div>
                          ))}
                        </div>

                        {/* Question Text */}
                        <h4 className="text-xs font-bold text-white leading-relaxed">
                          {selectedLesson.quizzes[currentQuizIndex].question}
                        </h4>

                        {/* Options */}
                        <div className="space-y-2">
                          {selectedLesson.quizzes[currentQuizIndex].options.map((option, optIdx) => {
                            const isSelected = selectedAnswerIndex === optIdx;
                            const isCorrectAns = optIdx === selectedLesson.quizzes[currentQuizIndex].correctAnswer;
                            
                            let optionStyle = "bg-[#151414] border-[#2A2727] text-[#AAA6A6] hover:bg-[#1E1C1C] hover:border-neutral-600";
                            
                            if (isSelected) {
                              optionStyle = "bg-amber-500/10 border-amber-500 text-white font-semibold";
                            }
                            if (isAnswerSubmitted) {
                              if (isCorrectAns) {
                                optionStyle = "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold";
                              } else if (isSelected) {
                                optionStyle = "bg-red-500/10 border-red-500 text-red-400";
                              } else {
                                optionStyle = "bg-[#151414] border-[#2A2727] text-[#706C6C] opacity-55";
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectQuizAnswer(optIdx)}
                                disabled={isAnswerSubmitted}
                                className={`w-full p-3 border rounded-xl text-left text-xs transition-all flex items-center justify-between ${optionStyle}`}
                              >
                                <span>{option}</span>
                                {isAnswerSubmitted && isCorrectAns && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 ml-2" />}
                                {isAnswerSubmitted && isSelected && !isCorrectAns && <AlertCircle className="h-4 w-4 text-red-500 shrink-0 ml-2" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Answer Action Button / Explanations */}
                        {isAnswerSubmitted ? (
                          <div className="space-y-3 text-left">
                            <div className="p-3 bg-[#151414] border border-[#2A2727] rounded-xl space-y-1">
                              <span className="text-[9px] uppercase font-bold text-emerald-500 tracking-wider">IUPAC Explanation:</span>
                              <p className="text-[10px] text-[#AAA6A6] leading-relaxed">
                                {selectedLesson.quizzes[currentQuizIndex].explanation}
                              </p>
                            </div>
                            <button
                              onClick={handleNextQuizQuestion}
                              className="w-full py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl text-xs transition-colors"
                            >
                              {currentQuizIndex === selectedLesson.quizzes.length - 1 ? "Finish Quiz & Claim XP" : "Next Question"}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={handleSubmitQuizAnswer}
                            disabled={selectedAnswerIndex === null}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-white font-bold rounded-xl text-xs disabled:opacity-50 transition-colors"
                          >
                            Submit Answer
                          </button>
                        )}
                      </div>
                    )}

                    {/* Scenario 3: Quiz Finished Summary */}
                    {quizCompleted && (
                      <div className="p-5 bg-[#151414] border border-[#2A2727] rounded-2xl text-center space-y-4">
                        <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
                          <Award className="h-8 w-8 text-emerald-500" />
                        </div>
                        
                        <div className="space-y-1.5">
                          <h4 className="text-base font-extrabold text-white">Assessment Mastered! 🎉</h4>
                          <p className="text-xs text-[#AAA6A6]">
                            Excellent effort on the {selectedLesson.subject} module.
                          </p>
                          <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight my-2">
                            {quizScore} / {selectedLesson.quizzes.length} Correct
                          </div>
                          <div className="p-3.5 bg-[#1E1C1C] border border-[#2A2727] rounded-xl flex justify-around items-center text-xs">
                            <div>
                              <span className="text-[9px] text-[#706C6C] uppercase font-bold block">XP Gained</span>
                              <span className="text-sm font-extrabold text-amber-500 font-mono flex items-center justify-center gap-0.5">
                                <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /> +{quizScore * 50 + (quizScore === selectedLesson.quizzes.length ? 100 : 0)} XP
                              </span>
                            </div>
                            <div className="border-l border-[#2A2727] h-8"></div>
                            <div>
                              <span className="text-[9px] text-[#706C6C] uppercase font-bold block">Accuracy</span>
                              <span className="text-sm font-extrabold text-white font-mono">
                                {Math.round((quizScore / selectedLesson.quizzes.length) * 100)}%
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={handleRestartQuiz}
                            className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-xl text-xs transition-colors"
                          >
                            Retake Quiz
                          </button>
                          <button
                            onClick={() => {
                              setSelectedLesson(null);
                            }}
                            className="flex-1 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl text-xs transition-colors"
                          >
                            Close Video
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          CONTINUE LEARNING CAROUSEL
          ========================================================= */}
      <div className="space-y-3 text-left">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-[#E92B2A]" /> Continue Learning
          </h3>
          <span className="text-[10px] text-[#AAA6A6] font-mono">3 modules currently active</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONTINUE_LEARNING_LIST.map((item) => {
            const correspondingLesson = STUDENT_VIDEO_LESSONS.find(l => l.id === item.lessonId) || STUDENT_VIDEO_LESSONS[0];
            return (
              <div 
                key={item.lessonId} 
                className="bg-[#151414] border border-[#2A2727] hover:border-[#E92B2A]/30 rounded-2xl overflow-hidden group hover:scale-[1.01] transition-all duration-200 flex flex-col justify-between"
              >
                <div className="relative h-28 w-full bg-cover bg-center" style={{ backgroundImage: `url(${item.thumbnailUrl})` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                  {/* Subject Badge */}
                  <span className={`absolute top-3 left-3 text-[9px] px-2 py-0.5 rounded font-extrabold uppercase bg-black/70 border border-neutral-700`}>
                    {item.subject}
                  </span>
                  {/* Play circle overlay on hover */}
                  <button 
                    onClick={() => handlePlayLessonWithAdCheck(correspondingLesson)}
                    className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <div className="h-10 w-10 bg-[#E92B2A] rounded-full flex items-center justify-center shadow-lg">
                      <Play className="h-4.5 w-4.5 fill-white ml-0.5" />
                    </div>
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  <h4 className="text-xs font-bold text-white line-clamp-1 group-hover:text-[#E92B2A] transition-colors">
                    {item.title}
                  </h4>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-[#AAA6A6]">
                      <span>Progress</span>
                      <span>{item.progress}% • {item.timeLeft}</span>
                    </div>
                    <div className="w-full bg-[#1F1D1D] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#E92B2A] h-full rounded-full" style={{ width: `${item.progress}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* =========================================================
          DYNAMIC CAPS-COMPLIANT SPONSOR BANNER
          ========================================================= */}
      {adsEnabled && dashboardBannerAd && (
        <div className="bg-[#151414] border border-[#2A2727] hover:border-[#E92B2A]/20 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 transition-all text-left animate-in fade-in duration-200">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-[#E92B2A]/10 border border-[#E92B2A]/20 flex items-center justify-center shrink-0">
              <Building2 className="h-6 w-6 text-[#E92B2A]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] uppercase font-bold text-[#E92B2A] bg-red-950/40 px-2 py-0.5 rounded border border-red-500/20">
                  Sponsor Spotlight
                </span>
                <span className="text-[9px] text-[#706C6C]">Verified Partner Delivery</span>
              </div>
              <h4 className="text-xs font-bold text-white mt-1">{dashboardBannerAd.title}</h4>
              <p className="text-[11px] text-[#AAA6A6] mt-0.5 leading-normal">{dashboardBannerAd.bodyText}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={() => {
                setSelectedComplaintAd(dashboardBannerAd);
                setShowComplaintModal(true);
              }}
              className="text-[10px] text-[#706C6C] hover:text-red-500 underline"
            >
              Report Ad
            </button>
            <button 
              onClick={() => {
                logAdEvent("Click", `imp_banner_${Date.now()}`, dashboardBannerAd.campaignId, dashboardBannerAd.creativeId);
                window.open(dashboardBannerAd.destinationUrl, "_blank");
              }}
              className="px-4 py-2 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
            >
              {dashboardBannerAd.callToAction || "View Programs"} <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          SUBJECT SELECTOR & BROWSE LIBRARY
          ========================================================= */}
      <div className="space-y-4 text-left">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div className="space-y-0.5">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-[#E92B2A]" /> Browse CAPS Video Library
            </h3>
            <p className="text-[11px] text-[#706C6C]">Curated lessons specifically mapped to South African CAPS curriculum rules.</p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#706C6C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lectures, topics..."
              className="w-full bg-[#151414] border border-[#2A2727] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#706C6C] focus:outline-none focus:border-[#E92B2A] transition-all"
            />
          </div>
        </div>

        {/* Subject Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {["All", "Mathematics", "Physical Sciences", "Languages"].map((subj) => (
            <button
              key={subj}
              onClick={() => setSelectedSubject(subj)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border transition-all whitespace-nowrap ${
                selectedSubject === subj 
                  ? "bg-[#E92B2A] border-transparent text-white shadow-md shadow-red-950/40" 
                  : "bg-[#151414] border-[#2A2727] text-[#AAA6A6] hover:bg-[#201E1E]"
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Lessons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLessons.map((less) => (
            <div 
              key={less.id} 
              className="bg-[#151414] border border-[#2A2727] hover:border-[#E92B2A] rounded-2xl overflow-hidden group transition-all duration-200 flex flex-col justify-between"
            >
              {/* Cover */}
              <div className="relative h-32 w-full bg-cover bg-center" style={{ backgroundImage: `url(${less.thumbnailUrl})` }}>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30"></div>
                
                {/* Bookmarking Action */}
                <button 
                  onClick={() => toggleBookmark(less.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-xl bg-black/60 border border-neutral-700 text-white hover:text-[#E92B2A] transition-all"
                >
                  <Bookmark className={`h-4 w-4 ${bookmarkedIds.includes(less.id) ? "fill-[#E92B2A] text-[#E92B2A]" : ""}`} />
                </button>

                {/* Duration Badge */}
                <span className="absolute bottom-3 right-3 text-[9px] px-2 py-0.5 rounded bg-black/75 text-white font-mono font-bold">
                  {less.duration} Mins
                </span>

                {/* Rating Badge */}
                <span className="absolute top-3 left-3 text-[9px] px-2 py-0.5 rounded bg-black/75 text-white font-mono font-bold flex items-center gap-0.5">
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" /> {less.rating}
                </span>
              </div>

              {/* Contents */}
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between text-left">
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold uppercase text-[#E92B2A]">{less.subject}</span>
                    <span className="text-[9px] text-[#706C6C] font-mono">{less.views}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#E92B2A] transition-colors line-clamp-2">
                    {less.title}
                  </h4>
                  <p className="text-[10px] text-[#AAA6A6] line-clamp-2 leading-relaxed">
                    {less.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#2A2727] flex items-center justify-between">
                  <span className="text-[10px] text-[#706C6C]">Instructor: <strong>{less.instructor}</strong></span>
                  
                  <button 
                    onClick={() => handlePlayLessonWithAdCheck(less)}
                    className="px-3.5 py-1.5 bg-[#E92B2A]/10 hover:bg-[#E92B2A] text-[#E92B2A] hover:text-white rounded-xl text-[10px] font-extrabold border border-[#E92B2A]/30 hover:border-transparent transition-all flex items-center gap-1"
                  >
                    <Play className="h-3 w-3 fill-current" /> Play Masterclass
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredLessons.length === 0 && (
            <div className="col-span-full py-12 text-center bg-[#151414] border border-[#2A2727] rounded-3xl space-y-2">
              <Compass className="h-8 w-8 text-[#706C6C] mx-auto animate-bounce" />
              <p className="text-xs text-[#AAA6A6]">No lectures found matching your filter criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================
          SUBSCRIPTION UPGRADE MODAL (4 TIERS)
          ========================================================= */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-[#151414] border border-[#2A2727] w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-[#2A2727] flex justify-between items-start bg-[#1F1D1D]">
              <div>
                <span className="text-[9px] px-2 py-0.5 bg-[#E92B2A]/10 text-[#E92B2A] rounded border border-[#E92B2A]/20 font-bold uppercase tracking-wider block w-fit">
                  Spongein Premium Accents
                </span>
                <h3 className="text-lg font-black text-white mt-1.5">Matric & Learner Subscription Hub</h3>
                <p className="text-xs text-[#AAA6A6] mt-0.5 font-sans">Sponsor ad-free high-fidelity streaming for improved academic focus.</p>
              </div>
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="text-zinc-500 hover:text-white font-extrabold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Main Content */}
            <div className="p-6 space-y-6">
              {subscription && subscription.isSponsored ? (
                <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl text-xs space-y-2 text-left">
                  <span className="font-extrabold text-emerald-400 block">✓ Phakamani Secondary sponsored account active!</span>
                  <p className="text-[#AAA6A6] leading-relaxed">
                    Sponsoring partner <strong className="text-white">"{subscription.sponsorName || "Department of Basic Education"}"</strong> has sponsored your school section with a corporate social initiative. You are exempt from all monetization advertising, and have premium tokens pre-allocated.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-[#1E1C1C] border border-[#2A2727] rounded-2xl text-xs text-[#AAA6A6] leading-relaxed text-left">
                  Your current active tier: <strong className="text-white">{subscription ? subscription.tierName : "Ad-Supported Free Basic"}</strong>. Ad deliveries fund localized edge caching servers in your district.
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isCurrent = subscription && subscription.planId === plan.id;
                  return (
                    <div 
                      key={plan.id}
                      className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between ${
                        isCurrent 
                          ? "bg-[#E92B2A]/5 border-[#E92B2A]" 
                          : "bg-[#1E1C1C] border-[#2A2727] hover:border-neutral-700"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-xs">{plan.name}</span>
                          <span className="text-xs text-[#E92B2A] font-extrabold font-mono">{plan.price}</span>
                        </div>
                        <p className="text-[10px] text-[#AAA6A6] leading-relaxed">{plan.description}</p>
                      </div>
                      <div className="pt-4 flex justify-between items-center border-t border-[#2A2727] mt-3">
                        <span className="text-[9px] font-mono text-[#706C6C] uppercase">Limit: {plan.duration}</span>
                        {isCurrent ? (
                          <span className="text-[10px] font-extrabold text-emerald-500">Active Plan</span>
                        ) : (
                          <button
                            onClick={() => handleUpgradeSubscription(plan.id)}
                            className="px-3 py-1.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white rounded-xl text-[10px] font-extrabold transition-all"
                          >
                            Select Plan
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#1F1D1D] border-t border-[#2A2727] text-center">
              <span className="text-[10px] text-zinc-500">
                Department-verified security. Secure local South African Rand payments processed securely.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          REPORT AD COMPLAINT MODAL (CHILD SAFETY)
          ========================================================= */}
      {showComplaintModal && selectedComplaintAd && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-[#151414] border border-[#2A2727] w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-[#2A2727] flex justify-between items-start bg-[#1F1D1D]">
              <div>
                <span className="text-[9px] px-2 py-0.5 bg-orange-500/10 text-orange-500 rounded border border-orange-500/20 font-bold uppercase tracking-wider block w-fit">
                  Child Safety & Consent
                </span>
                <h3 className="text-base font-extrabold text-white mt-1.5">Report Inappropriate Advertisement</h3>
                <p className="text-xs text-[#AAA6A6] mt-0.5">Protect the basic education ecosystem. This report will be audited manually.</p>
              </div>
              <button 
                onClick={() => setShowComplaintModal(false)}
                className="text-zinc-500 hover:text-white font-extrabold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 text-left text-xs">
              <div className="p-3 bg-[#1E1C1C] rounded-xl border border-[#2A2727] space-y-1">
                <span className="text-[9px] text-[#706C6C] font-mono block">Creative Campaign Target</span>
                <span className="text-white font-bold block">{selectedComplaintAd.title}</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#AAA6A6] font-semibold">Violation Category</label>
                <select
                  value={complaintReason}
                  onChange={(e) => setComplaintReason(e.target.value)}
                  className="w-full bg-[#1E1C1C] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Inappropriate content">Inappropriate Content (Minors)</option>
                  <option value="Non education safe">Not Education Safe / Irrelevant</option>
                  <option value="Offensive category">Offensive Category or Slogans</option>
                  <option value="Spam or fraudulent claims">Spam or Fraudulent Claims</option>
                  <option value="Other security violation">Other Policy Violations</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#AAA6A6] font-semibold">Specific Violation Details (Confidential)</label>
                <textarea
                  value={complaintDetails}
                  onChange={(e) => setComplaintDetails(e.target.value)}
                  rows={4}
                  placeholder="Tell us what makes this ad unsafe or unacceptable for Matric learners..."
                  className="w-full bg-[#1E1C1C] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none resize-none placeholder-[#706C6C]"
                  required
                />
              </div>

              <button
                onClick={async () => {
                  if (!complaintDetails.trim()) {
                    alert("Please fill in violation details first.");
                    return;
                  }
                  try {
                    const response = await fetch("/api/ads/complaint", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        impressionId: `imp_com_${Date.now()}`,
                        campaignId: selectedComplaintAd.campaignId,
                        creativeId: selectedComplaintAd.creativeId,
                        reporterUserId: userId,
                        reporterRole: "learner",
                        complaintReason,
                        details: complaintDetails
                      })
                    });
                    const data = await response.json();
                    if (data.success) {
                      alert("Thank you. This ad creative has been temporarily cached off your session and escalated to National compliance for human auditing.");
                      setShowComplaintModal(false);
                      setComplaintDetails("");
                      setDashboardBannerAd(null); // immediately remove from view
                      setIsShowingPreRoll(false); // skip active pre-roll
                      setIsPlaying(true);
                    } else {
                      alert(data.error || "Submission error.");
                    }
                  } catch (err) {
                    console.error("Complaint report failure:", err);
                    alert("Unable to reach centralized audit system.");
                  }
                }}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition-colors"
              >
                Submit Incident Report to DBE Central
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
