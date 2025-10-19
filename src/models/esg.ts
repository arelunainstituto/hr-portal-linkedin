import { z } from "zod";

// ============================================
// ENUMS
// ============================================

export const EsgPillarEnum = z.enum(["ENVIRONMENTAL", "SOCIAL", "GOVERNANCE", "INTEGRATED"]);
export const FrameworkEnum = z.enum(["SASB", "GRI", "ODS", "CDP", "TCFD", "ISO", "UNGC", "CUSTOM"]);
export const PriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export const FrequencyEnum = z.enum(["DAILY", "WEEKLY", "MONTHLY", "QUARTERLY", "SEMIANNUAL", "ANNUAL"]);
export const ActionStatusEnum = z.enum(["PLANNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]);
export const DiagnosticStatusEnum = z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "REVIEWED"]);
export const RegStatusEnum = z.enum(["PENDING", "IN_ANALYSIS", "IN_PROGRESS", "COMPLIANT", "NON_COMPLIANT"]);

export type EsgPillar = z.infer<typeof EsgPillarEnum>;
export type Framework = z.infer<typeof FrameworkEnum>;
export type Priority = z.infer<typeof PriorityEnum>;
export type Frequency = z.infer<typeof FrequencyEnum>;

// ============================================
// ORGANIZATION
// ============================================

export interface Organization {
  id: number;
  name: string;
  sector?: string;
  size: string;
  country: string;
  website?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateOrganizationSchema = z.object({
  name: z.string().min(3).max(200),
  sector: z.string().max(100).optional(),
  size: z.enum(["MICRO", "SMALL", "MEDIUM", "LARGE", "ENTERPRISE"]).default("MEDIUM"),
  country: z.string().length(2).default("BR"),
  website: z.string().url().optional(),
  description: z.string().optional(),
});

export const UpdateOrganizationSchema = CreateOrganizationSchema.partial();

// ============================================
// ESG DIAGNOSTIC
// ============================================

export interface EsgDiagnostic {
  id: number;
  organizationId: number;
  pillar: EsgPillar;
  question: string;
  answer?: string;
  score?: number;
  status: string;
  gaps?: string;
  recommendations?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateEsgDiagnosticSchema = z.object({
  organizationId: z.number().int().positive(),
  pillar: EsgPillarEnum,
  question: z.string().min(10),
  answer: z.string().optional(),
  score: z.number().int().min(0).max(100).optional(),
  status: DiagnosticStatusEnum.default("PENDING"),
  gaps: z.string().optional(),
  recommendations: z.string().optional(),
});

export const UpdateEsgDiagnosticSchema = CreateEsgDiagnosticSchema.partial().omit({ organizationId: true });

// ============================================
// ESG INDICATOR
// ============================================

export interface EsgIndicator {
  id: number;
  organizationId: number;
  name: string;
  pillar: EsgPillar;
  framework?: Framework;
  code?: string;
  description?: string;
  unit?: string;
  target?: number;
  currentValue?: number;
  frequency: Frequency;
  priority: Priority;
  responsible?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateEsgIndicatorSchema = z.object({
  organizationId: z.number().int().positive(),
  name: z.string().min(3).max(200),
  pillar: EsgPillarEnum,
  framework: FrameworkEnum.optional(),
  code: z.string().max(50).optional(),
  description: z.string().optional(),
  unit: z.string().max(50).optional(),
  target: z.number().optional(),
  currentValue: z.number().optional(),
  frequency: FrequencyEnum.default("MONTHLY"),
  priority: PriorityEnum.default("MEDIUM"),
  responsible: z.string().max(100).optional(),
});

export const UpdateEsgIndicatorSchema = CreateEsgIndicatorSchema.partial().omit({ organizationId: true });

// ============================================
// ESG ACTION
// ============================================

export interface EsgAction {
  id: number;
  organizationId: number;
  title: string;
  description?: string;
  pillar: EsgPillar;
  ods?: string;
  status: string;
  priority: Priority;
  startDate?: Date;
  endDate?: Date;
  budget?: number;
  impact?: string;
  responsible?: string;
  department?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateEsgActionSchema = z.object({
  organizationId: z.number().int().positive(),
  title: z.string().min(5).max(200),
  description: z.string().optional(),
  pillar: EsgPillarEnum,
  ods: z.string().max(50).optional(),
  status: ActionStatusEnum.default("PLANNED"),
  priority: PriorityEnum.default("MEDIUM"),
  startDate: z.string().optional(), // ISO date string
  endDate: z.string().optional(),
  budget: z.number().optional(),
  impact: z.string().optional(),
  responsible: z.string().max(100).optional(),
  department: z.string().max(100).optional(),
});

export const UpdateEsgActionSchema = CreateEsgActionSchema.partial().omit({ organizationId: true });

// ============================================
// ESG COMMITTEE
// ============================================

export interface EsgCommittee {
  id: number;
  organizationId: number;
  name: string;
  description?: string;
  departments: string; // JSON array
  leader?: string;
  members: string; // JSON array
  meetingFreq: Frequency;
  nextMeeting?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateEsgCommitteeSchema = z.object({
  organizationId: z.number().int().positive(),
  name: z.string().min(3).max(200),
  description: z.string().optional(),
  departments: z.string(), // JSON stringified array
  leader: z.string().max(100).optional(),
  members: z.string(), // JSON stringified array
  meetingFreq: FrequencyEnum.default("MONTHLY"),
  nextMeeting: z.string().optional(), // ISO date string
});

export const UpdateEsgCommitteeSchema = CreateEsgCommitteeSchema.partial().omit({ organizationId: true });

// ============================================
// ESG TRAINING
// ============================================

export interface EsgTraining {
  id: number;
  organizationId: number;
  title: string;
  description?: string;
  pillar: EsgPillar;
  type: string;
  startDate?: Date;
  duration?: number;
  instructor?: string;
  capacity?: number;
  enrolled: number;
  status: string;
  materials?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateEsgTrainingSchema = z.object({
  organizationId: z.number().int().positive(),
  title: z.string().min(5).max(200),
  description: z.string().optional(),
  pillar: EsgPillarEnum,
  type: z.enum(["WORKSHOP", "ONLINE", "SEMINAR", "CONFERENCE", "CERTIFICATION", "AWARENESS"]).default("WORKSHOP"),
  startDate: z.string().optional(),
  duration: z.number().int().positive().optional(),
  instructor: z.string().max(100).optional(),
  capacity: z.number().int().positive().optional(),
  enrolled: z.number().int().min(0).default(0),
  status: z.enum(["SCHEDULED", "ONGOING", "COMPLETED", "CANCELLED"]).default("SCHEDULED"),
  materials: z.string().optional(),
});

export const UpdateEsgTrainingSchema = CreateEsgTrainingSchema.partial().omit({ organizationId: true });

// ============================================
// REGULATION ALERT
// ============================================

export interface RegulationAlert {
  id: number;
  organizationId: number;
  title: string;
  description: string;
  type: string;
  region: string;
  effectiveDate?: Date;
  deadline?: Date;
  impact: Priority;
  status: string;
  sourceUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateRegulationAlertSchema = z.object({
  organizationId: z.number().int().positive(),
  title: z.string().min(5).max(200),
  description: z.string().min(10),
  type: z.enum(["LAW", "REGULATION", "STANDARD", "CERTIFICATION", "GUIDELINE", "BEST_PRACTICE"]).default("LAW"),
  region: z.string().max(50),
  effectiveDate: z.string().optional(),
  deadline: z.string().optional(),
  impact: PriorityEnum.default("MEDIUM"),
  status: RegStatusEnum.default("PENDING"),
  sourceUrl: z.string().url().optional(),
});

export const UpdateRegulationAlertSchema = CreateRegulationAlertSchema.partial().omit({ organizationId: true });

// ============================================
// ESG REPORT
// ============================================

export interface EsgReport {
  id: number;
  organizationId: number;
  title: string;
  type: string;
  framework?: Framework;
  period: string;
  status: string;
  content?: string;
  fileUrl?: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const CreateEsgReportSchema = z.object({
  organizationId: z.number().int().positive(),
  title: z.string().min(5).max(200),
  type: z.enum(["MONTHLY", "QUARTERLY", "SEMIANNUAL", "ANNUAL", "SUSTAINABILITY", "IMPACT", "CUSTOM"]).default("ANNUAL"),
  framework: FrameworkEnum.optional(),
  period: z.string().max(50),
  status: z.enum(["DRAFT", "REVIEW", "APPROVED", "PUBLISHED"]).default("DRAFT"),
  content: z.string().optional(),
  fileUrl: z.string().url().optional(),
  publishedAt: z.string().optional(),
});

export const UpdateEsgReportSchema = CreateEsgReportSchema.partial().omit({ organizationId: true });


