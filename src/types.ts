/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StakeholderRole =
  | 'national'    // National Department of Basic Education
  | 'provincial'  // Provincial Education Department
  | 'district'    // Education District
  | 'school'      // School Management (Principal)
  | 'teacher'     // Teacher Daily Workspace
  | 'parent'      // Parent Mobile Dashboard
  | 'learner'     // Learner Profile / Portfolio
  | 'admin'       // Spongein System Administrator
  | 'invigilator' // Invigilator Limited-Purpose Portal
  | 'itsupport';  // School IT Support Portal

export type GranularRole =
  // National roles
  | 'National System Administrator'
  | 'National EMIS Official'
  | 'National Curriculum Official'
  | 'National Auditor'
  | 'National Read-Only Executive'
  // Provincial roles
  | 'Provincial System Administrator'
  | 'Provincial EMIS Official'
  | 'Provincial Curriculum Official'
  | 'Provincial Security Officer'
  | 'Provincial Read-Only Executive'
  // District and circuit roles
  | 'District Director'
  | 'District EMIS Official'
  | 'District Curriculum Specialist'
  | 'Circuit Manager'
  | 'District IT Support Technician'
  | 'District Auditor'
  // School roles
  | 'Principal'
  | 'Deputy Principal'
  | 'School Administrator'
  | 'Head of Department'
  | 'Subject Head'
  | 'Teacher'
  | 'Invigilator'
  | 'School IT Support'
  // Community roles
  | 'Learner'
  | 'Parent or Guardian';

export type Permission =
  | 'view'
  | 'create'
  | 'edit'
  | 'verify'
  | 'moderate'
  | 'submit'
  | 'approve'
  | 'export'
  | 'administer users'
  | 'unlock records'
  | 'request amendments'
  | 'approve amendments'
  | 'view audit logs';

export interface UserSession {
  uid: string;
  email: string;
  username: string;
  granularRole: GranularRole;
  broadRole: StakeholderRole;
  schoolId?: string;
  districtId?: string;
  provinceCode?: string;
  circuitId?: string;
  assignedSubjects?: string[];
  assignedGrades?: number[];
  disabled?: boolean;
}

export interface UserProfile {
  uid: string;
  title: string;
  firstName: string;
  middleNames: string;
  surname: string;
  preferredName: string;
  profilePhotoReference: string;
  primaryEmail: string;
  verifiedEmail: boolean;
  alternativeEmail: string;
  mobileNumber: string;
  alternativeNumber: string;
  preferredLanguage: string;
  additionalLanguages: string[];
  employeeNumber?: string;
  learnerNumber?: string;
  guardianReference?: string;
  jobTitle: string;
  accountType: 'Staff' | 'Learner' | 'Parent' | 'System';
  accountStatus: 'Active' | 'Pending' | 'Disabled' | 'Suspended';
  organisationAssignments: {
    organisationType: 'National' | 'Provincial' | 'District' | 'Circuit' | 'School';
    organisationId: string;
    organisationName: string;
  }[];
  roleAssignments: string[]; // List of assignmentId
  provinceId?: string;
  districtId?: string;
  circuitId?: string;
  schoolId?: string;
  gradeAssignments?: number[];
  subjectAssignments?: string[];
  classAssignments?: string[];
  parentToLearnerLinks?: string[]; // linked learner numbers
  accessibilityPreferences: {
    fontSize: 'normal' | 'large' | 'xlarge';
    contrast: 'normal' | 'high';
    screenReader: boolean;
    reduceMotion: boolean;
  };
  notificationPreferences: {
    email: boolean;
    sms: boolean;
    inApp: boolean;
    push: boolean;
  };
  mfaEnrolled: boolean;
  accountCreatedDate: string;
  lastSuccessfulLogin: string;
  lastFailedLogin: string;
  lastPasswordChange: string;
  activeSessionCount: number;
  permissionVersion: number;
  termsAcceptanceVersion: string;
  privacyNoticeAcceptanceVersion: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface RoleAssignment {
  assignmentId: string;
  userId: string;
  roleCode: GranularRole;
  organisationType: 'National' | 'Provincial' | 'District' | 'Circuit' | 'School';
  organisationId: string;
  provinceId?: string;
  districtId?: string;
  circuitId?: string;
  schoolId?: string;
  subjectIds?: string[];
  gradeIds?: number[];
  classIds?: string[];
  startDate: string;
  endDate: string;
  status: 'Active' | 'Expired' | 'Disabled' | 'Pending';
  delegatedBy?: string;
  delegationReason?: string;
  approvedBy?: string;
  createdAt: string;
  revokedAt?: string;
  revocationReason?: string;
}

export const ROLE_PERMISSION_MATRIX: Record<GranularRole, Permission[]> = {
  'National System Administrator': ['view', 'create', 'edit', 'verify', 'moderate', 'submit', 'approve', 'export', 'administer users', 'unlock records', 'request amendments', 'approve amendments', 'view audit logs'],
  'National EMIS Official': ['view', 'export', 'view audit logs'],
  'National Curriculum Official': ['view', 'moderate', 'view audit logs'],
  'National Auditor': ['view', 'view audit logs'],
  'National Read-Only Executive': ['view'],

  'Provincial System Administrator': ['view', 'create', 'edit', 'verify', 'moderate', 'submit', 'approve', 'export', 'administer users', 'unlock records', 'request amendments', 'approve amendments', 'view audit logs'],
  'Provincial EMIS Official': ['view', 'export', 'view audit logs'],
  'Provincial Curriculum Official': ['view', 'moderate'],
  'Provincial Security Officer': ['view', 'view audit logs'],
  'Provincial Read-Only Executive': ['view'],

  'District Director': ['view', 'approve', 'export', 'view audit logs'],
  'District EMIS Official': ['view', 'export'],
  'District Curriculum Specialist': ['view', 'moderate'],
  'Circuit Manager': ['view', 'approve'],
  'District IT Support Technician': ['view'],
  'District Auditor': ['view', 'view audit logs'],

  'Principal': ['view', 'create', 'edit', 'verify', 'moderate', 'submit', 'approve', 'export', 'administer users', 'unlock records', 'request amendments', 'approve amendments', 'view audit logs'],
  'Deputy Principal': ['view', 'create', 'edit', 'verify', 'moderate', 'submit', 'approve'],
  'School Administrator': ['view', 'create', 'edit', 'administer users'],
  'Head of Department': ['view', 'verify', 'moderate', 'approve', 'request amendments', 'approve amendments'],
  'Subject Head': ['view', 'verify', 'moderate', 'request amendments'],
  'Teacher': ['view', 'create', 'edit', 'submit', 'request amendments'],
  'Invigilator': ['view'],
  'School IT Support': ['view'],

  'Learner': ['view'],
  'Parent or Guardian': ['view']
};

export function hasPermission(role: GranularRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSION_MATRIX[role] || [];
  return permissions.includes(permission);
}

export interface ProvinceMetric {
  id: string;
  name: string;
  code: string;
  schoolsCount: number;
  learnersCount: number;
  educatorsCount: number;
  attendanceRate: number;
  passRate: number;
  curriculumCoverage: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  outstandingSubmissions: number;
}

export interface DistrictMetric {
  id: string;
  name: string;
  provinceCode: string;
  schoolsCount: number;
  learnersCount: number;
  attendanceRate: number;
  passRate: number;
  curriculumCoverage: number;
  riskSchoolsCount: number;
  outstandingSubmissions: number;
}

export interface SchoolMetric {
  id: string;
  name: string;
  emisNumber: string;
  districtId: string;
  provinceCode: string;
  quintile: number;
  learnersCount: number;
  educatorsCount: number;
  attendanceRate: number;
  passRate: number;
  curriculumCoverage: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  hasOutstandingSubmissions: boolean;
  infrastructureRisk: 'Low' | 'Medium' | 'High';
  spongeinEngagement: number; // 0 to 100%
}

export interface LearnerRecord {
  id: string;
  name: string;
  surname: string;
  idNumber: string;
  schoolId: string;
  schoolName: string;
  grade: number;
  classSection: string;
  attendanceRate: number;
  atRisk: boolean;
  riskFactors: string[];
  recentMarks: {
    subject: string;
    mark: number; // percentage
  }[];
  guardianName: string;
  guardianPhone: string;
  learningStreak: number;
  spongeinPoints: number;
}

export interface InterventionPlan {
  id: string;
  title: string;
  targetType: 'Learner' | 'School' | 'District';
  targetName: string; // Name of learner, school, or district
  subject?: string;
  grade?: number;
  riskFactor: string;
  strategy: string;
  status: 'Pending' | 'Active' | 'Completed';
  createdBy: string;
  dateCreated: string;
  reviewDate: string;
  progressPercentage: number;
}

export interface SystemIncident {
  id: string;
  title: string;
  schoolName: string;
  emisNumber: string;
  severity: 'Low' | 'Medium' | 'Critical';
  category: 'Infrastructure' | 'Discipline' | 'Safety' | 'Staffing';
  status: 'Open' | 'Investigating' | 'Resolved';
  reportedDate: string;
  description: string;
}

export interface SpongeinIntelligenceInsight {
  id: string;
  title: string;
  summary: string;
  confidence: 'High' | 'Medium' | 'Low';
  evidence: string;
  action: string;
  category: 'Performance' | 'Attendance' | 'Risk' | 'Infrastructure';
}

// ============================================================================
// SPONGEIN EMIS+ ADVERTISING, SUBSCRIPTION AND MONETISATION ENTITIES
// ============================================================================

export interface SubscriptionPlan {
  planId: string;
  name: string;
  code: string;
  description: string;
  billingPeriod: 'daily' | 'monthly' | 'annual' | 'free';
  price: number;
  currency: string;
  adsEnabled: boolean;
  aiTutorLimit: number; // e.g., message count
  lessonAccessLevel: 'limited' | 'full';
  downloadsEnabled: boolean;
  certificatesEnabled: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscription {
  userSubscriptionId: string;
  userId: string;
  planId: string;
  subscriptionContext: 'individual' | 'household' | 'school' | 'district' | 'provincial' | 'corporate' | 'campaign';
  sponsorType?: string;
  sponsorId?: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'canceled' | 'pending';
  paymentReference: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganisationSubscription {
  organisationSubscriptionId: string;
  organisationType: 'School' | 'District' | 'Province' | 'Corporate' | 'Campaign';
  organisationId: string;
  planId: string;
  coveredRoles: string[]; // list of roles, e.g., ['Learner', 'Teacher']
  coveredGrades: number[];
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'pending';
  sponsorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdvertiserAccount {
  advertiserId: string;
  companyName: string;
  registrationNumber: string;
  vatNumber: string;
  industryCategory: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  billingAddress: string;
  verificationStatus: 'Draft' | 'Pending verification' | 'Verified' | 'Rejected' | 'Suspended' | 'Disabled';
  accountStatus: 'Active' | 'Inactive' | 'Suspended';
  complianceAcceptedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdCampaign {
  campaignId: string;
  advertiserId: string;
  campaignName: string;
  objective: string;
  status: 'Active' | 'Paused' | 'Completed' | 'Pending' | 'Rejected' | 'Suspended';
  startDate: string;
  endDate: string;
  budgetType: 'daily' | 'lifetime';
  dailyBudget: number;
  lifetimeBudget: number;
  pricingModel: 'CPM' | 'CPV' | 'CPC' | 'Fixed' | 'Sponsorship';
  bidAmount: number;
  targetPortalTypes: string[]; // e.g. ['learner', 'parent', 'teacher', 'admin']
  targetRoles: string[]; // e.g. ['Learner', 'Teacher', 'Parent or Guardian']
  targetGradeBands: string[]; // e.g. ['FET', 'Senior'] or ['Grade 12']
  targetSubjects: string[]; // e.g. ['Mathematics', 'Physical Sciences']
  targetProvinceIds: string[];
  targetDistrictIds: string[];
  targetSchoolIds: string[];
  contextualTargeting: boolean;
  learnerSafe: boolean;
  approvalStatus: 'Draft' | 'Submitted' | 'Automated review pending' | 'Human review pending' | 'Compliance review pending' | 'Approved' | 'Approved with restrictions' | 'Rejected' | 'Changes requested' | 'Paused' | 'Suspended' | 'Archived';
  createdAt: string;
  updatedAt: string;
}

export interface AdCreative {
  creativeId: string;
  campaignId: string;
  advertiserId: string;
  creativeType: 'Video' | 'Image' | 'Banner' | 'Sponsored Card' | 'Logo' | 'Companion Image';
  title: string;
  bodyText: string;
  callToAction: string;
  mediaUrl: string;
  thumbnailUrl: string;
  destinationUrl: string;
  durationSeconds: number;
  dimensions: string; // e.g. '1920x1080', '300x250'
  fileSize: number; // in bytes
  fileChecksum: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Changes requested';
  automatedReviewStatus: 'Pending' | 'Passed' | 'Failed';
  humanReviewStatus: 'Pending' | 'Approved' | 'Rejected';
  complianceReviewStatus: 'Pending' | 'Approved' | 'Rejected' | 'Not Required';
  rejectionReason: string;
  approvedAt: string;
  approvedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdPlacement {
  placementId: string;
  placementName: string;
  portalType: string; // e.g. 'learner', 'parent', 'teacher', 'school_admin'
  page: string; // e.g. 'dashboard', 'lesson_view', 'quiz_complete'
  placementFormat: 'Video' | 'Banner' | 'Sponsored Card' | 'Sidebar';
  allowedCreativeTypes: string[];
  dimensions: string;
  maxDurationSeconds: number;
  learnerSafe: boolean;
  frequencyCap: number; // max per session/day
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdPolicy {
  policyId: string;
  policyScope: 'National' | 'Provincial' | 'District' | 'School' | 'Platform';
  organisationType: 'National' | 'Provincial' | 'District' | 'School' | 'Platform';
  organisationId: string;
  blockedCategories: string[];
  allowedCategories: string[];
  maxAdsPerSession: number;
  maxAdsPerDay: number;
  allowLearnerAds: boolean;
  allowExternalClicks: boolean;
  requireInstitutionalApproval: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdImpression {
  impressionId: string;
  adRequestId: string;
  campaignId: string;
  creativeId: string;
  placementId: string;
  userRole: string;
  userAgeBand: string;
  portalType: string;
  contextSubject?: string;
  contextGrade?: string;
  deviceType: string;
  timestamp: string;
  billable: boolean;
  cost: number;
  createdAt: string;
}

export interface AdClick {
  clickId: string;
  impressionId: string;
  campaignId: string;
  creativeId: string;
  placementId: string;
  timestamp: string;
  destinationUrl: string;
  createdAt: string;
}

export interface AdVideoEvent {
  eventId: string;
  impressionId: string;
  campaignId: string;
  creativeId: string;
  eventType: 'started' | 'firstQuartile' | 'midpoint' | 'thirdQuartile' | 'completed' | 'skipped' | 'muted' | 'unmuted';
  playbackPercentage: number;
  timestamp: string;
  createdAt: string;
}

export interface AdComplaint {
  complaintId: string;
  impressionId: string;
  campaignId: string;
  creativeId: string;
  reporterUserId: string;
  reporterRole: string;
  complaintReason: 'Inappropriate' | 'Misleading' | 'Offensive' | 'Repeated too often' | 'Not relevant' | 'Unsafe link' | 'Technical problem';
  details: string;
  status: 'Pending' | 'Reviewed' | 'Dismissed';
  reviewedBy?: string;
  reviewedAt?: string;
  actionTaken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdvertiserWallet {
  walletId: string;
  advertiserId: string;
  balance: number;
  currency: string;
  status: 'Active' | 'Suspended';
  createdAt: string;
  updatedAt: string;
}

export interface AdBillingTransaction {
  transactionId: string;
  advertiserId: string;
  campaignId?: string;
  type: 'deposit' | 'spend' | 'refund' | 'charge';
  amount: number;
  currency: string;
  description: string;
  invoiceReference: string;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
  ipAddress: string;
  severity: 'Info' | 'Warning' | 'Critical';
}

