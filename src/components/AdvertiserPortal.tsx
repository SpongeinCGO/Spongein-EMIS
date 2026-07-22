import React, { useState, useEffect } from "react";
import { 
  Building2, Wallet, PlusCircle, LineChart as LucideLineChart, ShieldAlert, CheckCircle, 
  AlertTriangle, Upload, User, Globe, ChevronRight, Compass, Settings, Sparkles, 
  X, RefreshCw, BarChart3, Clock, DollarSign, Calendar, Eye, MousePointer, PlaySquare, FileText
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, LineChart, Line, Cell
} from "recharts";
import { AdvertiserAccount, AdvertiserWallet, AdCampaign, AdCreative, AdBillingTransaction } from "../types";

interface AdvertiserPortalProps {
  currentUserUid: string;
  showFeedback: (msg: string, type: "success" | "error") => void;
}

export const AdvertiserPortal: React.FC<AdvertiserPortalProps> = ({
  currentUserUid,
  showFeedback
}) => {
  // Navigation / Workspace tab state
  const [activeTab, setActiveTab] = useState<"dashboard" | "campaigns" | "creative" | "billing" | "onboard">("dashboard");

  // Onboarding / Active Account status
  const [advertiserAccount, setAdvertiserAccount] = useState<AdvertiserAccount | null>(null);
  const [advertiserWallet, setAdvertiserWallet] = useState<AdvertiserWallet | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Interactive Lists
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [creatives, setCreatives] = useState<AdCreative[]>([]);
  const [billingTransactions, setBillingTransactions] = useState<AdBillingTransaction[]>([]);

  // New Campaign Wizard States
  const [showCampaignWizard, setShowCampaignWizard] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [campaignObjective, setCampaignObjective] = useState("Higher Education Enrollment & bursary outreach");
  const [startDate, setStartDate] = useState("2026-07-01");
  const [endDate, setEndDate] = useState("2026-12-31");
  const [budgetType, setBudgetType] = useState<"daily" | "lifetime">("daily");
  const [dailyBudget, setDailyBudget] = useState("1500");
  const [lifetimeBudget, setLifetimeBudget] = useState("45000");
  const [pricingModel, setPricingModel] = useState<"CPM" | "CPV" | "CPC">("CPM");
  const [bidAmount, setBidAmount] = useState("45");
  const [targetPortals, setTargetPortals] = useState<string[]>(["learner"]);
  const [targetRoles, setTargetRoles] = useState<string[]>(["Learner"]);
  const [targetGrades, setTargetGrades] = useState<string[]>([]);
  const [targetSubjects, setTargetSubjects] = useState<string[]>([]);
  const [targetProvinces, setTargetProvinces] = useState<string[]>([]);
  const [contextualTargeting, setContextualTargeting] = useState(true);

  // New Creative States
  const [showCreativeModal, setShowCreativeModal] = useState(false);
  const [creativeCampaignId, setCreativeCampaignId] = useState("");
  const [creativeType, setCreativeType] = useState<"Video" | "Banner" | "Sponsored Card">("Video");
  const [creativeTitle, setCreativeTitle] = useState("");
  const [creativeBody, setCreativeBody] = useState("");
  const [creativeCTA, setCreativeCTA] = useState("Apply Online");
  const [creativeMediaUrl, setCreativeMediaUrl] = useState("");
  const [creativeDestUrl, setCreativeDestUrl] = useState("https://");
  const [creativeDuration, setCreativeDuration] = useState("15");
  const [uploading, setUploading] = useState(false);
  const [aiVerdict, setAiVerdict] = useState<{ passed: boolean; reason: string } | null>(null);

  // Wallet Deposit States
  const [depositAmount, setDepositAmount] = useState("");
  const [depositReference, setDepositReference] = useState("");
  const [showDepositModal, setShowDepositModal] = useState(false);

  // Onboarding On-the-fly registration form state
  const [coCompanyName, setCoCompanyName] = useState("");
  const [coRegNumber, setCoRegNumber] = useState("");
  const [coVatNumber, setCoVatNumber] = useState("");
  const [coIndustry, setCoIndustry] = useState("Higher Education & Training");
  const [coContactName, setCoContactName] = useState("");
  const [coContactEmail, setCoContactEmail] = useState("");
  const [coContactPhone, setCoContactPhone] = useState("");
  const [coAddress, setCoAddress] = useState("");
  const [acceptCompliance, setAcceptCompliance] = useState(false);

  // Load Advertiser Account information
  useEffect(() => {
    fetchAdvertiserData();
  }, [currentUserUid]);

  const fetchAdvertiserData = async () => {
    setLoading(true);
    try {
      // First try to load the default Stellenbosch advertiser
      const response = await fetch("/api/advertiser/account/adv_stellenbosch");
      const data = await response.json();
      
      if (data.success) {
        setAdvertiserAccount(data.account);
        setAdvertiserWallet(data.wallet);
        
        // Fetch campaigns & creatives
        const campRes = await fetch("/api/advertiser/adv_stellenbosch/campaigns");
        const campData = await campRes.json();
        if (campData.success) {
          setCampaigns(campData.campaigns);
          setCreatives(campData.creatives);
        }

        // Fetch billing
        const billRes = await fetch("/api/advertiser/adv_stellenbosch/billing");
        const billData = await billRes.json();
        if (billData.success) {
          setBillingTransactions(billData.transactions);
        }
        
        setActiveTab("dashboard");
      } else {
        // Needs onboarding registration
        setActiveTab("onboard");
      }
    } catch (err) {
      console.error("Error loading advertiser details:", err);
      setActiveTab("onboard");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAdvertiser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptCompliance) {
      showFeedback("You must accept the CAPS Child-Safety and Privacy Protection Covenant.", "error");
      return;
    }

    try {
      const response = await fetch("/api/advertiser/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: coCompanyName,
          registrationNumber: coRegNumber,
          vatNumber: coVatNumber,
          industryCategory: coIndustry,
          contactName: coContactName,
          contactEmail: coContactEmail,
          contactPhone: coContactPhone,
          billingAddress: coAddress
        })
      });

      const data = await response.json();
      if (data.success) {
        setAdvertiserAccount(data.account);
        setAdvertiserWallet(data.wallet);
        showFeedback("Onboarding registration submitted! Account is currently in Department review.", "success");
        setActiveTab("dashboard");
      } else {
        showFeedback(data.error || "Onboarding failed.", "error");
      }
    } catch (err) {
      showFeedback("Network error during onboarding registration.", "error");
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advertiserAccount) return;

    if (advertiserAccount.verificationStatus !== "Verified") {
      showFeedback("Your advertiser account is undergoing Department verification. You cannot launch active campaigns yet.", "error");
      return;
    }

    try {
      const response = await fetch(`/api/advertiser/${advertiserAccount.advertiserId}/campaigns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignName,
          objective: campaignObjective,
          startDate,
          endDate,
          budgetType,
          dailyBudget,
          lifetimeBudget,
          pricingModel,
          bidAmount,
          targetPortalTypes: targetPortals,
          targetRoles,
          targetGradeBands: targetGrades,
          targetSubjects,
          targetProvinceIds: targetProvinces,
          contextualTargeting
        })
      });

      const data = await response.json();
      if (data.success) {
        showFeedback(data.message, "success");
        setCampaigns([data.campaign, ...campaigns]);
        setShowCampaignWizard(false);
        // Reset form
        setCampaignName("");
      } else {
        showFeedback(data.error || "Failed to create campaign.", "error");
      }
    } catch (err) {
      showFeedback("Error saving campaign.", "error");
    }
  };

  const handleUploadCreative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advertiserAccount || !creativeCampaignId) {
      showFeedback("Please select an active campaign.", "error");
      return;
    }

    setUploading(true);
    setAiVerdict(null);

    try {
      const response = await fetch(`/api/advertiser/${advertiserAccount.advertiserId}/creatives`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: creativeCampaignId,
          creativeType,
          title: creativeTitle,
          bodyText: creativeBody,
          callToAction: creativeCTA,
          mediaUrl: creativeMediaUrl,
          destinationUrl: creativeDestUrl,
          durationSeconds: creativeDuration,
          dimensions: creativeType === "Video" ? "1920x1080" : creativeType === "Banner" ? "728x90" : "300x250",
          fileSize: 1500000
        })
      });

      const data = await response.json();
      setUploading(false);

      if (data.success) {
        setCreatives([data.creative, ...creatives]);
        setAiVerdict({
          passed: data.automatedVerdict?.passed ?? true,
          reason: data.automatedVerdict?.reason || "Passed basic check."
        });
        
        if (data.automatedVerdict?.passed) {
          showFeedback("Ad Creative uploaded successfully and passed AI Safety screening!", "success");
          setShowCreativeModal(false);
          // reset form
          setCreativeTitle("");
          setCreativeBody("");
          setCreativeMediaUrl("");
          setCreativeDestUrl("https://");
        } else {
          showFeedback("Automated child-safety shield REJECTED this creative.", "error");
        }
      } else {
        showFeedback(data.error || "Creative upload failed.", "error");
      }
    } catch (err) {
      setUploading(false);
      showFeedback("Network error while submitting creative.", "error");
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advertiserAccount) return;

    try {
      const response = await fetch(`/api/advertiser/${advertiserAccount.advertiserId}/wallet/deposit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: depositAmount,
          paymentMethod: depositReference || "EFT Transfer Verification"
        })
      });

      const data = await response.json();
      if (data.success) {
        showFeedback(data.message, "success");
        if (advertiserWallet) {
          setAdvertiserWallet({ ...advertiserWallet, balance: data.balance });
        }
        setBillingTransactions([data.transaction, ...billingTransactions]);
        setShowDepositModal(false);
        setDepositAmount("");
        setDepositReference("");
      } else {
        showFeedback(data.error || "Deposit failed.", "error");
      }
    } catch (err) {
      showFeedback("Error logging deposit transaction.", "error");
    }
  };

  // Target utilities
  const togglePortal = (portal: string) => {
    setTargetPortals(prev => prev.includes(portal) ? prev.filter(p => p !== portal) : [...prev, portal]);
  };
  const toggleRole = (role: string) => {
    setTargetRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]);
  };
  const toggleGrade = (grade: string) => {
    setTargetGrades(prev => prev.includes(grade) ? prev.filter(g => g !== grade) : [...prev, grade]);
  };
  const toggleSubject = (subject: string) => {
    setTargetSubjects(prev => prev.includes(subject) ? prev.filter(s => s !== subject) : [...prev, subject]);
  };
  const toggleProvince = (prov: string) => {
    setTargetProvinces(prev => prev.includes(prov) ? prev.filter(p => p !== prov) : [...prev, prov]);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-3">
        <RefreshCw className="h-8 w-8 text-red-500 animate-spin" />
        <span className="text-sm text-[#AAA6A6]">Loading Sponsor Engine & Advertiser Ledger...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-white text-left">
      {/* BRANDING BANNER */}
      <div className="bg-gradient-to-r from-red-950/20 via-[#151414] to-[#151414] border border-[#2A2727] p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute top-0 right-0 h-40 w-40 bg-[#E92B2A]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#201E1E] border border-[#2A2727] rounded-full text-[10px] font-bold text-[#E92B2A] uppercase tracking-widest">
            <Building2 className="h-3.5 w-3.5" /> Spongein Ad Network
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Sponsor & Advertiser Manager</h2>
          <p className="text-xs text-[#AAA6A6] max-w-xl">
            Deliver education-safe messages, fund student data passes, and support public sector academic outcomes with the leading basic education ad platform.
          </p>
        </div>

        {advertiserAccount && (
          <div className="bg-[#1F1D1D] border border-[#2A2727] p-4 rounded-2xl flex items-center gap-3 shrink-0">
            <div className="h-10 w-10 bg-[#E92B2A]/10 rounded-xl flex items-center justify-center text-[#E92B2A]">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-[#706C6C] uppercase font-bold leading-none block">Wallet Balance</span>
              <span className="text-lg font-black text-emerald-400 font-mono tracking-tight leading-normal">
                ZAR {advertiserWallet?.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        )}
      </div>

      {activeTab === "onboard" ? (
        <div className="max-w-2xl mx-auto bg-[#151414] border border-[#2A2727] rounded-3xl p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-white">Self-Service Onboarding Registration</h3>
            <p className="text-xs text-[#AAA6A6] max-w-md mx-auto">
              Welcome to Spongein EMIS+ Advertising. Any organization promoting higher education, youth skills, bursaries, or general public health must register and pass basic verification.
            </p>
          </div>

          <form onSubmit={handleRegisterAdvertiser} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Company / Organization Name</label>
                <input 
                  type="text" 
                  value={coCompanyName} 
                  onChange={(e) => setCoCompanyName(e.target.value)}
                  placeholder="e.g. University of Cape Town" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Company Registration Number</label>
                <input 
                  type="text" 
                  value={coRegNumber} 
                  onChange={(e) => setCoRegNumber(e.target.value)}
                  placeholder="e.g. 1918/000244/ZA" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">VAT Number (Optional)</label>
                <input 
                  type="text" 
                  value={coVatNumber} 
                  onChange={(e) => setCoVatNumber(e.target.value)}
                  placeholder="e.g. ZA492019283" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Industry Category</label>
                <select 
                  value={coIndustry} 
                  onChange={(e) => setCoIndustry(e.target.value)}
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="Higher Education & Training">Higher Education & Training</option>
                  <option value="Telecommunications & Digital Services">Telecommunications & Digital Services</option>
                  <option value="Educational Software & Tools">Educational Software & Tools</option>
                  <option value="Public Health & Safe Hygiene">Public Health & Safe Hygiene</option>
                  <option value="Stationery & School Supplies">Stationery & School Supplies</option>
                  <option value="General Consumer (CAPS Compliant)">General Consumer (CAPS Compliant)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#2A2727] pt-4">
              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Contact Representative</label>
                <input 
                  type="text" 
                  value={coContactName} 
                  onChange={(e) => setCoContactName(e.target.value)}
                  placeholder="Prof. Lungile Sithole" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Representative Email</label>
                <input 
                  type="email" 
                  value={coContactEmail} 
                  onChange={(e) => setCoContactEmail(e.target.value)}
                  placeholder="l.sithole@uct.ac.za" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Representative Phone</label>
                <input 
                  type="text" 
                  value={coContactPhone} 
                  onChange={(e) => setCoContactPhone(e.target.value)}
                  placeholder="+27 21 650 9111" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#AAA6A6] font-semibold">Physical / Billing Address</label>
              <textarea 
                value={coAddress} 
                onChange={(e) => setCoAddress(e.target.value)}
                placeholder="Upper Campus, Lovers Walk, Rondebosch, Cape Town, 7701" 
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A] h-16 resize-none"
                required
              />
            </div>

            <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl space-y-3">
              <h4 className="font-bold text-red-400 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                <ShieldAlert className="h-4 w-4" /> CAPS Child-Safety and Consent Covenant
              </h4>
              <p className="text-[11px] text-[#AAA6A6] leading-relaxed">
                By registering, you legally certify that your advertisements will NEVER promote: sports betting, gambling, liquor, tobacco/vaping, political profiling, dating services, high-interest microloans, cosmetic surgeries, or buy-now-pay-later schemes targeting minor children. All creative files are automatically checked by the **Spongein AI Safety Shield** and require Department of Basic Education supervisor approval before serving. Violators are immediately reported for prosecution under the Child Protection Act of South Africa.
              </p>
              <label className="flex items-start gap-2 text-white font-bold cursor-pointer pt-1 select-none">
                <input 
                  type="checkbox" 
                  checked={acceptCompliance} 
                  onChange={(e) => setAcceptCompliance(e.target.checked)}
                  className="mt-0.5 rounded border-[#2A2727] bg-[#201E1E] text-[#E92B2A] focus:ring-[#E92B2A]" 
                />
                <span>We accept the Spongein Child-Safety Compliance Rules and CAPS Privacy Guidelines.</span>
              </label>
            </div>

            <button 
              type="submit"
              className="w-full py-3 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl shadow-xl shadow-red-950/20 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              Submit Onboarding Registration for Compliance Review
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* ADVERTISER PORTAL SUB-TABS */}
          <div className="flex border-b border-[#2A2727] bg-[#151414] p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "dashboard" ? "bg-[#1F1D1D] text-[#E92B2A] border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
              }`}
            >
              <BarChart3 className="h-4 w-4" /> Reporting Analytics
            </button>
            <button
              onClick={() => setActiveTab("campaigns")}
              className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "campaigns" ? "bg-[#1F1D1D] text-[#E92B2A] border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
              }`}
            >
              <Compass className="h-4 w-4" /> Campaigns Wizard ({campaigns.length})
            </button>
            <button
              onClick={() => setActiveTab("creative")}
              className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "creative" ? "bg-[#1F1D1D] text-[#E92B2A] border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
              }`}
            >
              <Upload className="h-4 w-4" /> Ad Creative Shield ({creatives.length})
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "billing" ? "bg-[#1F1D1D] text-[#E92B2A] border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
              }`}
            >
              <Wallet className="h-4 w-4" /> Invoicing & Wallet
            </button>
          </div>

          {/* TAB 1: REPORTING ANALYTICS */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* STATE AND STATUS NOTIFICATIONS */}
              {advertiserAccount?.verificationStatus !== "Verified" && (
                <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-amber-500 block uppercase tracking-wider">Account Review Pending</span>
                    <p className="text-[11px] text-[#AAA6A6] leading-relaxed">
                      Your advertiser account <strong>{advertiserAccount?.companyName}</strong> is undergoing official Department compliance review. While you can draft campaigns, upload creatives to test the **AI Safety Shield**, and deposit budget, actual ad serving is disabled until verification succeeds.
                    </p>
                  </div>
                </div>
              )}

              {/* ANALYTICS CARD GRID */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
                  <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Ad Impressions</span>
                  <div className="text-xl font-black text-white font-mono mt-1">21,489</div>
                  <span className="text-[10px] text-emerald-400 mt-1 block">▲ 14.5% vs last week</span>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
                  <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Clicks Driven</span>
                  <div className="text-xl font-black text-white font-mono mt-1">1,942</div>
                  <span className="text-[10px] text-emerald-400 mt-1 block">▲ 9.2% CTR average</span>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
                  <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Completed Views</span>
                  <div className="text-xl font-black text-white font-mono mt-1">11,051</div>
                  <span className="text-[10px] text-emerald-400 mt-1 block">51.4% video completion</span>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-4 rounded-2xl">
                  <span className="text-[10px] text-[#706C6C] uppercase font-bold block">Total Spend (ZAR)</span>
                  <div className="text-xl font-black text-white font-mono mt-1">R 8,540.25</div>
                  <span className="text-[10px] text-emerald-400 mt-1 block">ZAR 0.39 average eCPM</span>
                </div>
              </div>

              {/* CHART PLACEMENTS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
                  <div className="flex justify-between items-center flex-wrap gap-2">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Campaign Impression and Click Logs</h3>
                    <div className="flex items-center gap-4 text-[10px] text-[#AAA6A6]">
                      <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500"></span> Impressions</span>
                      <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-400"></span> Clicks</span>
                    </div>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { date: "June 19", impressions: 1200, clicks: 110 },
                        { date: "June 20", impressions: 2400, clicks: 230 },
                        { date: "June 21", impressions: 3800, clicks: 350 },
                        { date: "June 22", impressions: 2900, clicks: 250 },
                        { date: "June 23", impressions: 4500, clicks: 410 },
                        { date: "June 24", impressions: 5300, clicks: 490 },
                        { date: "June 25", impressions: 6100, clicks: 590 },
                      ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                        <XAxis dataKey="date" stroke="#706C6C" fontSize={11} />
                        <YAxis stroke="#706C6C" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: "#151414", borderColor: "#2A2727", color: "#FAFAFA" }} />
                        <Area type="monotone" dataKey="impressions" stroke="#E92B2A" fill="rgba(233, 43, 42, 0.08)" strokeWidth={2.5} />
                        <Area type="monotone" dataKey="clicks" stroke="#2196F3" fill="rgba(33, 150, 243, 0.05)" strokeWidth={1.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Placement Efficiencies</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: "Pre-Roll Video", efficiency: 72 },
                        { name: "Sponsor Card", efficiency: 45 },
                        { name: "Sidebar Logo", efficiency: 21 },
                        { name: "Central Banner", efficiency: 38 },
                      ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2727" />
                        <XAxis dataKey="name" stroke="#706C6C" fontSize={10} />
                        <YAxis stroke="#706C6C" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: "#151414", borderColor: "#2A2727", color: "#FAFAFA" }} />
                        <Bar dataKey="efficiency" fill="#E92B2A" radius={[4, 4, 0, 0]}>
                          { [0, 1, 2, 3].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? "#E92B2A" : index === 1 ? "#EF5350" : index === 2 ? "#EF9A9A" : "#D32F2F"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CAMPAIGNS WIZARD */}
          {activeTab === "campaigns" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Your Advertising Campaigns</h3>
                  <p className="text-xs text-[#AAA6A6]">Deploy highly targeted academic bursaries, tech camps, and safe hygiene campaigns.</p>
                </div>
                <button
                  onClick={() => setShowCampaignWizard(true)}
                  className="px-3.5 py-2 bg-[#E92B2A] hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <PlusCircle className="h-4 w-4" /> Create Campaign Wizard
                </button>
              </div>

              {/* CAMPAIGN CARDS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {campaigns.map((camp) => (
                  <div key={camp.campaignId} className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase border ${
                          camp.status === "Active" ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" :
                          camp.status === "Pending" ? "bg-amber-950/40 text-amber-500 border-amber-500/20" :
                          "bg-zinc-950 text-zinc-500 border-zinc-800"
                        }`}>
                          {camp.status}
                        </span>
                        <h4 className="text-sm font-extrabold text-white mt-2 leading-snug">{camp.campaignName}</h4>
                      </div>
                      <span className="text-xs text-[#AAA6A6] font-bold font-mono">
                        {camp.pricingModel} • R {camp.bidAmount}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#AAA6A6] leading-relaxed">
                      <strong className="text-white block">Objective:</strong>
                      {camp.objective}
                    </p>

                    {/* TARGETS SUMMARY */}
                    <div className="p-3 bg-[#201E1E] rounded-xl text-[10px] space-y-1.5">
                      <div className="flex justify-between text-[#AAA6A6]">
                        <span>Target Portals:</span>
                        <span className="text-white font-bold">{camp.targetPortalTypes.join(", ")}</span>
                      </div>
                      <div className="flex justify-between text-[#AAA6A6]">
                        <span>Syllabus Subjects:</span>
                        <span className="text-white font-bold">
                          {camp.targetSubjects.length > 0 ? camp.targetSubjects.join(", ") : "All Subject Contexts"}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#AAA6A6]">
                        <span>Grade Target Bands:</span>
                        <span className="text-white font-bold">
                          {camp.targetGradeBands.length > 0 ? camp.targetGradeBands.join(", ") : "All Grades"}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#AAA6A6]">
                        <span>Budget Cap:</span>
                        <span className="text-white font-bold">
                          {camp.budgetType === "daily" ? `R ${camp.dailyBudget}/day` : `R ${camp.lifetimeBudget} Lifetime`}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-[#706C6C] border-t border-[#201E1E] pt-2">
                      <span>Approval: <strong>{camp.approvalStatus}</strong></span>
                      <span>Run: {camp.startDate} to {camp.endDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CREATIVE AND AI SAFETY SHIELD */}
          {activeTab === "creative" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Ad Creatives & AI Shield Reviews</h3>
                  <p className="text-xs text-[#AAA6A6]">Manage visual, video, or sponsor card layouts. Uploads undergo automatic compliance reviews.</p>
                </div>
                <button
                  onClick={() => {
                    if (campaigns.length === 0) {
                      showFeedback("Create a campaign first before uploading creatives.", "error");
                    } else {
                      setCreativeCampaignId(campaigns[0].campaignId);
                      setShowCreativeModal(true);
                    }
                  }}
                  className="px-3.5 py-2 bg-[#E92B2A] hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <Upload className="h-4 w-4" /> Upload Ad Creative
                </button>
              </div>

              {/* LIST OF CREATIVES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {creatives.map((creative) => (
                  <div key={creative.creativeId} className="bg-[#151414] border border-[#2A2727] rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-lg">
                    <div className="md:w-1/3 bg-neutral-900 relative flex items-center justify-center min-h-[120px]">
                      {creative.creativeType === "Video" ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 group cursor-pointer">
                          <img src={creative.thumbnailUrl} className="w-full h-full object-cover opacity-40" alt="Preview" />
                          <PlaySquare className="h-8 w-8 text-white absolute" />
                        </div>
                      ) : (
                        <img src={creative.mediaUrl} className="w-full h-full object-cover" alt="Banner" />
                      )}
                    </div>

                    <div className="md:w-2/3 p-5 space-y-3 flex flex-col justify-between">
                      <div className="space-y-1 text-left">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] px-2 py-0.5 bg-[#201E1E] text-[#AAA6A6] border border-[#2A2727] rounded font-bold uppercase font-mono">
                            {creative.creativeType}
                          </span>
                          <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase border ${
                            creative.status === "Approved" ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" :
                            creative.status === "Submitted" ? "bg-blue-950/40 text-blue-400 border-blue-500/20" :
                            "bg-red-950/40 text-red-400 border-red-500/20"
                          }`}>
                            {creative.status}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{creative.title}</h4>
                        <p className="text-[11px] text-[#AAA6A6] line-clamp-2 leading-relaxed">{creative.bodyText}</p>
                      </div>

                      {creative.rejectionReason && (
                        <div className="p-2.5 bg-red-950/10 border border-red-500/10 rounded-xl">
                          <span className="text-[9px] font-bold text-red-400 block uppercase tracking-wider">AI Shield Verdict Details</span>
                          <p className="text-[10px] text-[#AAA6A6] leading-tight line-clamp-2">{creative.rejectionReason}</p>
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[9px] text-[#706C6C] border-t border-[#201E1E] pt-2">
                        <span>AI Check: <strong>{creative.automatedReviewStatus}</strong></span>
                        <span>CTA: <strong className="text-white">{creative.callToAction}</strong></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: BILLING & WALLET */}
          {activeTab === "billing" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* WALLET SUMMARY */}
                <div className="bg-[#151414] border border-[#2A2727] p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Top Up Ad Wallet Balance</h3>
                  <p className="text-xs text-[#AAA6A6]">Fund campaigns using secure ZAR credits. Maintain a positive balance to avoid ad pausing.</p>
                  
                  <button
                    onClick={() => setShowDepositModal(true)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Deposit Funds ZAR
                  </button>
                </div>

                {/* INVOICES AND LEDGER LOG */}
                <div className="md:col-span-2 bg-[#151414] border border-[#2A2727] p-5 rounded-3xl space-y-4">
                  <h3 className="text-xs font-extrabold text-[#FAFAFA] uppercase tracking-wider">Recent Transactions & Invoices</h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-[#AAA6A6]">
                      <thead>
                        <tr className="border-b border-[#2A2727] text-left">
                          <th className="pb-2.5 font-bold uppercase tracking-wider text-[10px] text-[#706C6C]">Reference</th>
                          <th className="pb-2.5 font-bold uppercase tracking-wider text-[10px] text-[#706C6C]">Type</th>
                          <th className="pb-2.5 font-bold uppercase tracking-wider text-[10px] text-[#706C6C]">Description</th>
                          <th className="pb-2.5 font-bold uppercase tracking-wider text-[10px] text-[#706C6C]">Date</th>
                          <th className="pb-2.5 font-bold uppercase tracking-wider text-[10px] text-[#706C6C] text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#201E1E]">
                        {billingTransactions.map((tx) => (
                          <tr key={tx.transactionId}>
                            <td className="py-2.5 font-mono text-[10px] text-white">{tx.invoiceReference}</td>
                            <td className="py-2.5 capitalize">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                tx.type === "deposit" ? "bg-emerald-950/40 text-emerald-400" : "bg-red-950/40 text-red-400"
                              }`}>
                                {tx.type}
                              </span>
                            </td>
                            <td className="py-2.5 text-[#AAA6A6]">{tx.description}</td>
                            <td className="py-2.5 text-[10px] font-mono">{new Date(tx.createdAt).toLocaleDateString()}</td>
                            <td className={`py-2.5 text-right font-bold font-mono ${
                              tx.amount > 0 ? "text-emerald-400" : "text-red-400"
                            }`}>
                              {tx.amount > 0 ? "+" : ""}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ZAR
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}
        </>
      )}

      {/* MODAL: CAMPAIGN WIZARD */}
      {showCampaignWizard && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="h-4 w-4 text-[#E92B2A]" /> Create Campaign Wizard Flow
              </h3>
              <button onClick={() => setShowCampaignWizard(false)} className="p-1 hover:bg-[#201E1E] text-[#AAA6A6] hover:text-white rounded">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Campaign Name</label>
                  <input 
                    type="text" 
                    value={campaignName} 
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="e.g. Science Bursaries Promotion" 
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Campaign Objective</label>
                  <input 
                    type="text" 
                    value={campaignObjective} 
                    onChange={(e) => setCampaignObjective(e.target.value)}
                    placeholder="e.g. Acquire signups for FET masterclasses" 
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t border-[#2A2727] pt-4">
                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Pricing Model</label>
                  <select 
                    value={pricingModel} 
                    onChange={(e) => {
                      setPricingModel(e.target.value as any);
                      if (e.target.value === "CPM") setBidAmount("45");
                      else if (e.target.value === "CPC") setBidAmount("8");
                      else setBidAmount("1.50");
                    }}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                  >
                    <option value="CPM">CPM (Cost per Mille Impressions)</option>
                    <option value="CPV">CPV (Cost per Completed Video View)</option>
                    <option value="CPC">CPC (Cost per Clickout)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Bid Amount (ZAR)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={bidAmount} 
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Budget Type</label>
                  <select 
                    value={budgetType} 
                    onChange={(e) => setBudgetType(e.target.value as any)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                  >
                    <option value="daily">Daily Budget Limit</option>
                    <option value="lifetime">Lifetime Budget Cap</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Budget Cap (ZAR)</label>
                  <input 
                    type="number" 
                    value={budgetType === "daily" ? dailyBudget : lifetimeBudget} 
                    onChange={(e) => budgetType === "daily" ? setDailyBudget(e.target.value) : setLifetimeBudget(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                    required
                  />
                </div>
              </div>

              {/* TARGETING MATRIX */}
              <div className="border-t border-[#2A2727] pt-4 space-y-3 text-left">
                <span className="text-[10px] text-[#706C6C] uppercase font-bold tracking-widest block">Demographic & Contextual Targeting</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="font-bold text-white block text-[11px]">Syllabus Subjects</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Mathematics", "Physical Sciences", "Accounting", "English First Additional Language", "Life Sciences"].map(sub => (
                        <button
                          type="button"
                          key={sub}
                          onClick={() => toggleSubject(sub)}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            targetSubjects.includes(sub) 
                              ? "bg-red-950/40 text-[#E92B2A] border-[#E92B2A]" 
                              : "bg-[#201E1E] text-[#AAA6A6] border-[#2A2727]"
                          }`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-bold text-white block text-[11px]">Grade Band Targets</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Grade 12", "Grade 11", "Grade 10", "Grade 9", "Grade 8"].map(g => (
                        <button
                          type="button"
                          key={g}
                          onClick={() => toggleGrade(g)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            targetGrades.includes(g) 
                              ? "bg-red-950/40 text-[#E92B2A] border-[#E92B2A]" 
                              : "bg-[#201E1E] text-[#AAA6A6] border-[#2A2727]"
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <span className="font-bold text-white block text-[11px]">Target Portals</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["learner", "parent", "teacher", "school_admin"].map(p => (
                        <button
                          type="button"
                          key={p}
                          onClick={() => togglePortal(p)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all uppercase ${
                            targetPortals.includes(p) 
                              ? "bg-red-950/40 text-[#E92B2A] border-[#E92B2A]" 
                              : "bg-[#201E1E] text-[#AAA6A6] border-[#2A2727]"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-bold text-white block text-[11px]">Province Scope (CAPS Geotargeting)</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["GP", "WC", "KZN", "EC", "LP"].map(p => (
                        <button
                          type="button"
                          key={p}
                          onClick={() => toggleProvince(p)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            targetProvinces.includes(p) 
                              ? "bg-red-950/40 text-[#E92B2A] border-[#E92B2A]" 
                              : "bg-[#201E1E] text-[#AAA6A6] border-[#2A2727]"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 text-white font-bold cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={contextualTargeting} 
                    onChange={(e) => setContextualTargeting(e.target.checked)}
                    className="rounded border-[#2A2727] bg-[#201E1E] text-[#E92B2A]" 
                  />
                  <span>Enable Contextual Ad Placement matching based on student's current CAPS lesson subject</span>
                </label>
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl"
              >
                Launch Campaign & Submit for Security Verification
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATIVE UPLOAD */}
      {showCreativeModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Upload className="h-4 w-4 text-[#E92B2A]" /> Ad Creative & AI Review Shield
              </h3>
              <button onClick={() => setShowCreativeModal(false)} className="p-1 hover:bg-[#201E1E] text-[#AAA6A6] hover:text-white rounded">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUploadCreative} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Select Campaign</label>
                  <select 
                    value={creativeCampaignId} 
                    onChange={(e) => setCreativeCampaignId(e.target.value)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                    required
                  >
                    {campaigns.map(c => (
                      <option key={c.campaignId} value={c.campaignId} className="bg-[#201E1E]">{c.campaignName}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Creative Type</label>
                  <select 
                    value={creativeType} 
                    onChange={(e) => setCreativeType(e.target.value as any)}
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                  >
                    <option value="Video">Video Ad (CAPS Lesson Pre-Rolls)</option>
                    <option value="Banner">Central Billboard Banner (728x90)</option>
                    <option value="Sponsored Card">Sponsored Lesson-recommendation Card</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Creative Header / Headline Title</label>
                <input 
                  type="text" 
                  value={creativeTitle} 
                  onChange={(e) => setCreativeTitle(e.target.value)}
                  placeholder="e.g. Apply to Stellenbosch Academic 2027" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6] font-semibold">Ad Body Description Text</label>
                <textarea 
                  value={creativeBody} 
                  onChange={(e) => setCreativeBody(e.target.value)}
                  placeholder="Draft your message. Ensure it provides value to CAPS learners, teachers, or parents..." 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A] h-16 resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Call To Action (CTA) Label</label>
                  <input 
                    type="text" 
                    value={creativeCTA} 
                    onChange={(e) => setCreativeCTA(e.target.value)}
                    placeholder="e.g. Register Free, Apply Now" 
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Destination Redirect URL</label>
                  <input 
                    type="text" 
                    value={creativeDestUrl} 
                    onChange={(e) => setCreativeDestUrl(e.target.value)}
                    placeholder="https://www.mysite.com/signup" 
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[#AAA6A6] font-semibold">Media File URL (Video or Image)</label>
                  <input 
                    type="text" 
                    value={creativeMediaUrl} 
                    onChange={(e) => setCreativeMediaUrl(e.target.value)}
                    placeholder="e.g. https://domain.com/video.mp4" 
                    className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  />
                </div>

                {creativeType === "Video" && (
                  <div className="space-y-1">
                    <label className="text-[#AAA6A6] font-semibold">Video Duration (Seconds)</label>
                    <input 
                      type="number" 
                      value={creativeDuration} 
                      onChange={(e) => setCreativeDuration(e.target.value)}
                      className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                    />
                  </div>
                )}
              </div>

              <button 
                type="submit"
                disabled={uploading}
                className="w-full py-3 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-xs uppercase"
              >
                {uploading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Performing Automated AI Ad Review...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Verify & Upload with Automated AI Shield
                  </>
                )}
              </button>
            </form>

            {aiVerdict && (
              <div className={`p-4 rounded-2xl border text-xs text-left ${
                aiVerdict.passed 
                  ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400" 
                  : "bg-red-950/20 border-red-500/20 text-red-400"
              }`}>
                <span className="font-extrabold uppercase tracking-wider block mb-1">
                  {aiVerdict.passed ? "✔ Automated AI Safety Shield Passed" : "✘ Child-Safety Shield Policy Violation"}
                </span>
                <p className="text-[11px] text-[#AAA6A6] leading-relaxed">{aiVerdict.reason}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: WALLET DEPOSIT */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#2A2727] pb-3">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Top-up Wallet Balance</h3>
              <button onClick={() => setShowDepositModal(false)} className="p-1 hover:bg-[#201E1E] text-[#AAA6A6] hover:text-white rounded">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleDeposit} className="space-y-4 text-xs text-left">
              <div className="space-y-1">
                <label className="text-[#AAA6A6]">Deposit Amount (ZAR)</label>
                <input 
                  type="number" 
                  value={depositAmount} 
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="e.g. 5000" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#AAA6A6]">EFT Bank Reference / Gateway Code</label>
                <input 
                  type="text" 
                  value={depositReference} 
                  onChange={(e) => setDepositReference(e.target.value)}
                  placeholder="e.g. FT-928392-ZA" 
                  className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none focus:border-[#E92B2A]"
                  required
                />
              </div>

              <div className="p-3 bg-neutral-900 border border-[#2A2727] rounded-xl text-[10px] text-[#AAA6A6] leading-normal">
                Payments are securely credited in South African Rand (ZAR) as pre-paid campaign budget. Funds are debited based on actual CPM (Impressions) or CPV (Completed views) delivery metrics recorded server-side.
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Confirm Mock EFT Ledger Deposit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
