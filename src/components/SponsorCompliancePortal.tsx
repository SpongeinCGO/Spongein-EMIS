import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, CheckCircle, XCircle, AlertTriangle, Building2, Eye, 
  FileText, RefreshCw, UserCheck, ShieldCheck, HelpCircle, ArrowRight, BookOpen, Settings
} from "lucide-react";
import { AdvertiserAccount, AdCreative, AdComplaint, AdPolicy } from "../types";

interface SponsorCompliancePortalProps {
  currentUserUid: string;
  showFeedback: (msg: string, type: "success" | "error") => void;
}

export const SponsorCompliancePortal: React.FC<SponsorCompliancePortalProps> = ({
  currentUserUid,
  showFeedback
}) => {
  const [activeTab, setActiveTab] = useState<"advertisers" | "reviews" | "complaints" | "policies">("advertisers");
  const [advertisers, setAdvertisers] = useState<AdvertiserAccount[]>([]);
  const [creatives, setCreatives] = useState<AdCreative[]>([]);
  const [complaints, setComplaints] = useState<AdComplaint[]>([]);
  const [policy, setPolicy] = useState<AdPolicy | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Policy Form State
  const [maxAdsPerSession, setMaxAdsPerSession] = useState(3);
  const [maxAdsPerDay, setMaxAdsPerDay] = useState(10);
  const [allowLearnerAds, setAllowLearnerAds] = useState(true);

  useEffect(() => {
    fetchComplianceData();
  }, []);

  const fetchComplianceData = async () => {
    setLoading(true);
    try {
      // 1. Fetch advertisers
      const advRes = await fetch("/api/admin/ads/advertisers");
      const advData = await advRes.json();
      if (advData.success) {
        setAdvertisers(advData.advertisers);
      }

      // 2. Fetch creatives
      const crRes = await fetch("/api/admin/ads/reviews");
      const crData = await crRes.json();
      if (crData.success) {
        setCreatives(crData.creatives);
      }

      // 3. Fetch complaints
      const cpRes = await fetch("/api/admin/ads/complaints");
      const cpData = await cpRes.json();
      if (cpData.success) {
        setComplaints(cpData.complaints);
      }

      // 4. Fetch policy
      const polRes = await fetch("/api/admin/ads/policies");
      const polData = await polRes.json();
      if (polData.success && polData.policies && polData.policies.length > 0) {
        const activePolicy = polData.policies[0];
        setPolicy(activePolicy);
        setMaxAdsPerSession(activePolicy.maxAdsPerSession);
        setMaxAdsPerDay(activePolicy.maxAdsPerDay);
        setAllowLearnerAds(activePolicy.allowLearnerAds);
      }
    } catch (err) {
      console.error("Error fetching compliance registers:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAdvertiser = async (advertiserId: string, action: "verify" | "reject" | "suspend") => {
    try {
      const response = await fetch(`/api/admin/ads/advertisers/${advertiserId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reviewerId: currentUserUid })
      });
      const data = await response.json();
      if (data.success) {
        showFeedback(data.message, "success");
        setAdvertisers(prev => prev.map(adv => 
          adv.advertiserId === advertiserId 
            ? { 
                ...adv, 
                verificationStatus: action === "verify" ? "Verified" : action === "reject" ? "Rejected" : adv.verificationStatus,
                accountStatus: action === "suspend" ? "Suspended" : action === "verify" ? "Active" : adv.accountStatus
              } 
            : adv
        ));
      } else {
        showFeedback(data.error || "Verification update failed.", "error");
      }
    } catch (err) {
      showFeedback("Error reaching database.", "error");
    }
  };

  const handleCreativeAction = async (creativeId: string, status: "Approved" | "Rejected", reason?: string) => {
    try {
      const response = await fetch(`/api/admin/ads/reviews/${creativeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason: reason || "Manually approved by admin.", reviewerId: currentUserUid })
      });
      const data = await response.json();
      if (data.success) {
        showFeedback(`Creative status updated to: ${status}`, "success");
        setCreatives(prev => prev.map(cr => 
          cr.creativeId === creativeId ? { ...cr, status, rejectionReason: reason || cr.rejectionReason } : cr
        ));
      } else {
        showFeedback(data.error || "Creative override failed.", "error");
      }
    } catch (err) {
      showFeedback("Error reaching database.", "error");
    }
  };

  const handleComplaintAction = async (complaintId: string, action: "Dismiss" | "RemoveAd" | "SuspendAdvertiser") => {
    try {
      const response = await fetch(`/api/admin/ads/complaints/${complaintId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, actionTaken: `Executed ${action} via DBE central administration panel.`, reviewerId: currentUserUid })
      });
      const data = await response.json();
      if (data.success) {
        showFeedback(`Complaint resolved: ${action}`, "success");
        setComplaints(prev => prev.map(cp => 
          cp.complaintId === complaintId ? { ...cp, status: "Resolved", actionTaken: `Executed ${action}.` } : cp
        ));
        fetchComplianceData(); // refresh lists
      } else {
        showFeedback(data.error || "Complaint action failed.", "error");
      }
    } catch (err) {
      showFeedback("Error reaching database.", "error");
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!policy) return;

    try {
      const response = await fetch("/api/admin/ads/policies/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyId: policy.policyId,
          blockedCategories: policy.blockedCategories,
          allowedCategories: policy.allowedCategories,
          maxAdsPerSession,
          maxAdsPerDay,
          allowLearnerAds
        })
      });
      const data = await response.json();
      if (data.success) {
        showFeedback("Global Sponsorship Compliance Policy updated successfully!", "success");
        setPolicy(data.policy);
      } else {
        showFeedback(data.error || "Policy save failed.", "error");
      }
    } catch (err) {
      showFeedback("Error saving policy rules.", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-3">
        <RefreshCw className="h-8 w-8 text-[#E92B2A] animate-spin" />
        <span className="text-sm text-[#AAA6A6]">Retrieving Department Security Records...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-white text-left">
      {/* BRANDING HEADER */}
      <div className="bg-gradient-to-r from-red-950/20 via-[#151414] to-[#151414] border border-[#2A2727] p-6 rounded-3xl space-y-2">
        <span className="text-xs text-red-500 font-extrabold uppercase tracking-widest flex items-center gap-1">
          <ShieldAlert className="h-4 w-4" /> Sponsor Safety & Compliance Center
        </span>
        <h2 className="text-2xl font-black text-white">Sponsorship Oversight & Compliance Framework</h2>
        <p className="text-xs text-[#AAA6A6]">
          Protecting South African learners and public-sector trust. Verify corporate sponsors, audit AI Safety Shield decisions, and review student complaints.
        </p>
      </div>

      {/* TABS */}
      <div className="flex border-b border-[#2A2727] bg-[#151414] p-1 rounded-2xl">
        <button
          onClick={() => setActiveTab("advertisers")}
          className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "advertisers" ? "bg-[#1E1C1C] text-white border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
          }`}
        >
          <Building2 className="h-4 w-4" /> Sponsors ({advertisers.length})
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "reviews" ? "bg-[#1E1C1C] text-white border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
          }`}
        >
          <ShieldCheck className="h-4 w-4" /> AI Shield Audits ({creatives.length})
        </button>
        <button
          onClick={() => setActiveTab("complaints")}
          className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "complaints" ? "bg-[#1E1C1C] text-white border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-orange-500" /> Learner Complaints ({complaints.length})
        </button>
        <button
          onClick={() => setActiveTab("policies")}
          className={`flex-1 py-3 text-[11px] font-extrabold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "policies" ? "bg-[#1E1C1C] text-white border border-[#2A2727]" : "text-[#AAA6A6] hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4" /> Global Policy Control
        </button>
      </div>

      {/* TAB 1: ADVERTISERS */}
      {activeTab === "advertisers" && (
        <div className="bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#AAA6A6]">Registered Educational Sponsors & Advertisers</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-[#AAA6A6]">
              <thead>
                <tr className="border-b border-[#2A2727] text-left text-[10px] uppercase font-bold text-[#706C6C]">
                  <th className="pb-3">Sponsor Entity</th>
                  <th className="pb-3">Industry</th>
                  <th className="pb-3">Contact</th>
                  <th className="pb-3">Verification</th>
                  <th className="pb-3 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#201E1E]">
                {advertisers.map(adv => (
                  <tr key={adv.advertiserId}>
                    <td className="py-3">
                      <div>
                        <span className="font-bold text-white block">{adv.companyName}</span>
                        <span className="text-[10px] font-mono text-[#706C6C]">ID: {adv.advertiserId} • Reg: {adv.registrationNumber}</span>
                      </div>
                    </td>
                    <td className="py-3">{adv.industryCategory}</td>
                    <td className="py-3">
                      <div>
                        <span className="text-white block">{adv.contactName}</span>
                        <span className="text-[10px] font-mono">{adv.contactEmail}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border uppercase ${
                        adv.verificationStatus === "Verified" ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" :
                        adv.verificationStatus === "Pending" ? "bg-amber-950/40 text-amber-500 border-amber-500/20" :
                        "bg-red-950/40 text-red-400 border-red-500/20"
                      }`}>
                        {adv.verificationStatus}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        {adv.verificationStatus !== "Verified" && (
                          <button
                            onClick={() => handleVerifyAdvertiser(adv.advertiserId, "verify")}
                            className="px-2 py-1 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded text-[10px] font-bold border border-emerald-500/20 transition-all"
                          >
                            Approve
                          </button>
                        )}
                        {adv.verificationStatus === "Pending" && (
                          <button
                            onClick={() => handleVerifyAdvertiser(adv.advertiserId, "reject")}
                            className="px-2 py-1 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded text-[10px] font-bold border border-red-500/20 transition-all"
                          >
                            Reject
                          </button>
                        )}
                        {adv.accountStatus === "Active" && (
                          <button
                            onClick={() => handleVerifyAdvertiser(adv.advertiserId, "suspend")}
                            className="px-2 py-1 bg-amber-600/10 hover:bg-amber-600 text-amber-400 hover:text-white rounded text-[10px] font-bold border border-amber-500/20 transition-all"
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: AI SHIELD AUDITS */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          <div className="p-4 bg-[#151414] border border-[#2A2727] rounded-3xl text-xs text-[#AAA6A6] leading-relaxed">
            All uploaded sponsor files are automatically checked by the <strong>Spongein AI Safety Shield</strong> against child safety, data privacy, and ethical standards. Supervisors can inspect the AI rationales below and override them to protect education integrity.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {creatives.map(creative => (
              <div key={creative.creativeId} className="bg-[#151414] border border-[#2A2727] rounded-3xl overflow-hidden flex flex-col justify-between">
                <div className="p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] px-2 py-0.5 bg-[#201E1E] text-[#AAA6A6] rounded border border-[#2A2727] font-bold font-mono">
                        {creative.creativeType}
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1.5">{creative.title}</h4>
                      <p className="text-[10px] text-[#AAA6A6] line-clamp-2 mt-0.5">{creative.bodyText}</p>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase border ${
                      creative.status === "Approved" ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" :
                      creative.status === "Submitted" ? "bg-blue-950/40 text-blue-400 border-blue-500/20" :
                      "bg-red-950/40 text-red-400 border-red-500/20"
                    }`}>
                      {creative.status}
                    </span>
                  </div>

                  <div className="p-3 bg-[#201E1E] rounded-xl text-[10px] space-y-1 text-[#AAA6A6]">
                    <div><strong>Destination URL:</strong> <a href={creative.destinationUrl} target="_blank" className="text-blue-400 hover:underline">{creative.destinationUrl}</a></div>
                    <div><strong>Duration limit:</strong> {creative.durationSeconds || 0} Seconds</div>
                    <div><strong>AI Shield check status:</strong> <strong className="text-white">{creative.automatedReviewStatus}</strong></div>
                  </div>

                  {creative.rejectionReason && (
                    <div className="p-3 bg-red-950/10 border border-red-500/10 rounded-xl">
                      <span className="text-[9px] font-bold text-red-400 block uppercase tracking-wider">Automated AI Shield Reasoning</span>
                      <p className="text-[10px] text-[#AAA6A6] leading-relaxed mt-0.5">{creative.rejectionReason}</p>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-[#1F1D1D] border-t border-[#2A2727] flex gap-2 justify-end">
                  {creative.status !== "Approved" && (
                    <button
                      onClick={() => handleCreativeAction(creative.creativeId, "Approved")}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-[10px] transition-colors"
                    >
                      Manually Approve Override
                    </button>
                  )}
                  {creative.status !== "Rejected" && (
                    <button
                      onClick={() => {
                        const reason = prompt("Enter rejection reason for Sponsor Creative:");
                        if (reason) handleCreativeAction(creative.creativeId, "Rejected", reason);
                      }}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-[10px] transition-colors"
                    >
                      Manually Block / Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LEARNER COMPLAINTS */}
      {activeTab === "complaints" && (
        <div className="bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#AAA6A6]">Sponsorship Complaints Registry (Student/Parent Feedback Loops)</h3>
            <span className="text-[10px] font-bold font-mono text-orange-500">
              {complaints.filter(c => c.status === "Pending").length} UNRESOLVED ISSUES
            </span>
          </div>

          <div className="space-y-4">
            {complaints.map(cp => (
              <div key={cp.complaintId} className="p-4 bg-[#1F1D1D] border border-[#2A2727] rounded-2xl space-y-3 relative overflow-hidden">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#E92B2A] bg-red-950/40 px-2 py-0.5 rounded border border-red-500/20">
                      Reason: {cp.complaintReason}
                    </span>
                    <h4 className="text-xs font-bold text-white mt-1.5">Complaint Ref: {cp.complaintId}</h4>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold uppercase border ${
                    cp.status === "Resolved" ? "bg-emerald-950/40 text-emerald-400 border-emerald-500/20" : "bg-amber-950/40 text-amber-500 border-amber-500/20 animate-pulse"
                  }`}>
                    {cp.status}
                  </span>
                </div>

                <p className="text-[11px] text-[#AAA6A6] leading-relaxed">
                  <strong className="text-white block">Learner/Parent Details:</strong>
                  {cp.details}
                </p>

                <div className="p-2.5 bg-black/40 rounded-xl text-[10px] text-[#AAA6A6] font-mono flex justify-between">
                  <span>Ad ID: {cp.creativeId}</span>
                  <span>Reporter: {cp.reporterUserId} ({cp.reporterRole})</span>
                </div>

                {cp.actionTaken && (
                  <div className="p-2.5 bg-emerald-950/10 border border-emerald-500/10 rounded-xl text-[10px] text-emerald-400">
                    <strong>Disciplinary Outcome:</strong> {cp.actionTaken}
                  </div>
                )}

                {cp.status === "Pending" && (
                  <div className="flex gap-2 justify-end pt-2 border-t border-[#2A2727]">
                    <button
                      onClick={() => handleComplaintAction(cp.complaintId, "Dismiss")}
                      className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-[10px] font-bold transition-all"
                    >
                      Dismiss Complaint
                    </button>
                    <button
                      onClick={() => handleComplaintAction(cp.complaintId, "RemoveAd")}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[10px] font-bold transition-all"
                    >
                      Take Down Creative Ad
                    </button>
                    <button
                      onClick={() => handleComplaintAction(cp.complaintId, "SuspendAdvertiser")}
                      className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-bold transition-all"
                    >
                      Suspend Sponsor Entity
                    </button>
                  </div>
                )}
              </div>
            ))}

            {complaints.length === 0 && (
              <div className="py-12 text-center text-[#AAA6A6] space-y-2">
                <ShieldCheck className="h-8 w-8 text-emerald-500 mx-auto" />
                <p>No compliance complaints have been submitted. Zero child-safety incidents logged.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: POLICY */}
      {activeTab === "policies" && (
        <div className="max-w-xl bg-[#151414] border border-[#2A2727] rounded-3xl p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Global Sponsorship Policy Safeguards</h3>
            <p className="text-xs text-[#AAA6A6]">Control session thresholds, CAPS matching settings, and active ad blocks.</p>
          </div>

          <form onSubmit={handleSavePolicy} className="space-y-4 text-xs text-left">
            <div className="space-y-1.5">
              <label className="text-[#AAA6A6] font-semibold">Max Ads Delivered per Session</label>
              <input 
                type="number" 
                value={maxAdsPerSession} 
                onChange={(e) => setMaxAdsPerSession(Number(e.target.value))}
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#AAA6A6] font-semibold">Daily Frequency Cap Limit</label>
              <input 
                type="number" 
                value={maxAdsPerDay} 
                onChange={(e) => setMaxAdsPerDay(Number(e.target.value))}
                className="w-full bg-[#201E1E] border border-[#2A2727] rounded-xl px-3 py-2 text-white outline-none"
                required
              />
            </div>

            <div className="p-3 bg-[#1F1D1D] rounded-xl border border-[#2A2727] space-y-2">
              <span className="text-[10px] text-red-500 font-extrabold uppercase tracking-widest block">Prohibited Sponsorship Product Categories</span>
              <p className="text-[11px] text-[#AAA6A6] leading-normal">
                By default, the central DBE registry blocks: Gambling, sports betting, alcohol, vaping, dating services, microloans, cosmetic surgery, political profiling, junk food/high-sugar cereals, and religious outreach campaigns targeting South African youth.
              </p>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 text-white font-bold cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={allowLearnerAds} 
                  onChange={(e) => setAllowLearnerAds(e.target.checked)}
                  className="rounded border-[#2A2727] bg-[#201E1E] text-[#E92B2A]" 
                />
                <span>Allow education-safe sponsor placements inside Student Streaming portals</span>
              </label>
            </div>

            <button 
              type="submit"
              className="w-full py-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white font-bold rounded-xl transition-colors"
            >
              Update Global Security Policy
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
