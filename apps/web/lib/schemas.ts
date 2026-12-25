import { z } from "zod";

/** FR-01: User & RBAC Role Schema */
export const UserRoleSchema = z.enum(["admin", "campaign_manager"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserOutSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  full_name: z.string(),
  role: z.string().default("campaign_manager"),
  is_active: z.boolean(),
  created_at: z.string(),
  brand: z.any().nullable().optional(),
});
export type UserOut = z.infer<typeof UserOutSchema>;

/** FR-01 / UC-01: Admin User Management & Password Reset Schemas */
export const AdminUserCreateSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: UserRoleSchema.default("campaign_manager"),
});
export type AdminUserCreate = z.infer<typeof AdminUserCreateSchema>;

export const AdminUserUpdateSchema = z.object({
  full_name: z.string().trim().min(2).optional(),
  role: UserRoleSchema.optional(),
  is_active: z.boolean().optional(),
});
export type AdminUserUpdate = z.infer<typeof AdminUserUpdateSchema>;

export const AdminUserOutSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  full_name: z.string(),
  role: z.string(),
  is_active: z.boolean(),
  created_at: z.string(),
});
export type AdminUserOut = z.infer<typeof AdminUserOutSchema>;

export const PasswordResetRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const PasswordResetConfirmSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
  new_password: z.string().min(8, "Password must be at least 8 characters"),
});

/** FR-02: Admin API Connectors & Workspace Settings Schema */
export const WorkspaceSettingsUpdateSchema = z.object({
  youtube_api_key: z.string().optional(),
  openai_api_key: z.string().optional(),
  resend_api_key: z.string().optional(),
  smtp_host: z.string().optional(),
  smtp_port: z.coerce.number().int().min(1).max(65535).optional(),
  smtp_user: z.string().optional(),
  smtp_password: z.string().optional(),
  sender_name: z.string().optional(),
  sender_email: z.string().email("Enter a valid sender email").or(z.literal("")).optional(),
  sandbox_mode: z.boolean().optional(),
});
export type WorkspaceSettingsUpdate = z.infer<typeof WorkspaceSettingsUpdateSchema>;

export const WorkspaceSettingsOutSchema = z.object({
  youtube_api_key_masked: z.string().nullable().optional(),
  openai_api_key_masked: z.string().nullable().optional(),
  resend_api_key_masked: z.string().nullable().optional(),
  smtp_password_set: z.boolean().default(false),
  smtp_host: z.string().nullable().optional(),
  smtp_port: z.number().nullable().optional(),
  smtp_user: z.string().nullable().optional(),
  sender_name: z.string().nullable().optional(),
  sender_email: z.string().nullable().optional(),
  sandbox_mode: z.boolean().default(true),
  youtube_status: z.string().default("Disconnected"),
  openai_status: z.string().default("Disconnected"),
  email_status: z.string().default("Sandbox"),
  last_tested_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});
export type WorkspaceSettingsOut = z.infer<typeof WorkspaceSettingsOutSchema>;

export const ConnectorTestDetailSchema = z.object({
  status: z.string(),
  message: z.string(),
});

export const ConnectionTestResponseSchema = z.object({
  youtube: ConnectorTestDetailSchema,
  openai: ConnectorTestDetailSchema,
  email: ConnectorTestDetailSchema,
  settings: WorkspaceSettingsOutSchema,
});
export type ConnectionTestResponse = z.infer<typeof ConnectionTestResponseSchema>;

/** NFR-07: Immutable Audit Log Schema */
export const AuditLogOutSchema = z.object({
  id: z.number(),
  user_id: z.number().nullable().optional(),
  user_email: z.string().nullable().optional(),
  action: z.string(),
  resource: z.string().nullable().optional(),
  status: z.string(),
  details: z.any().nullable().optional(),
  ip_address: z.string().nullable().optional(),
  created_at: z.string(),
});
export type AuditLogOut = z.infer<typeof AuditLogOutSchema>;

/** FR-03 / UC-03: Bulk Creator Dataset Import (CSV) Schemas */
export const CsvPreviewRowSchema = z.object({
  row_number: z.number(),
  handle: z.string(),
  name: z.string(),
  platform: z.string(),
  niche: z.string().nullable().optional(),
  followers: z.number().default(0),
  engagement_rate: z.number().default(0),
  country: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  status: z.enum(["valid", "duplicate", "invalid"]),
  error: z.string().nullable().optional(),
});
export type CsvPreviewRow = z.infer<typeof CsvPreviewRowSchema>;

export const CsvImportPreviewResponseSchema = z.object({
  valid: z.boolean(),
  filename: z.string(),
  headers: z.array(z.string()).default([]),
  missing_columns: z.array(z.string()).default([]),
  error: z.string().nullable().optional(),
  total_rows: z.number().default(0),
  valid_rows: z.number().default(0),
  duplicate_rows: z.number().default(0),
  invalid_rows: z.number().default(0),
  preview_rows: z.array(CsvPreviewRowSchema).default([]),
});
export type CsvImportPreviewResponse = z.infer<typeof CsvImportPreviewResponseSchema>;

export const CsvImportConfirmResponseSchema = z.object({
  filename: z.string(),
  total_rows: z.number(),
  inserted: z.number(),
  skipped_duplicates: z.number(),
  invalid_rows: z.number(),
  message: z.string(),
});
export type CsvImportConfirmResponse = z.infer<typeof CsvImportConfirmResponseSchema>;

/** FR-04 / UC-04: Brand Campaign & Product Brief Management Schemas */
export const OutreachToneSchema = z.enum(["Casual", "Professional", "Executive", "Enthusiastic"]);
export type OutreachTone = z.infer<typeof OutreachToneSchema>;

export const CampaignPipelineSummarySchema = z.object({
  assigned: z.number().default(0),
  contacted: z.number().default(0),
  replied: z.number().default(0),
  negotiating: z.number().default(0),
  onboarded: z.number().default(0),
  declined: z.number().default(0),
  total: z.number().default(0),
});
export type CampaignPipelineSummary = z.infer<typeof CampaignPipelineSummarySchema>;

export const CampaignCreateSchema = z.object({
  title: z.string().trim().min(2, "Campaign title is required (min 2 characters)"),
  product_description: z.string().trim().min(5, "Product description is required (min 5 characters)"),
  target_niche: z.string().trim().min(2, "Target niche is required"),
  target_audience: z.string().trim().optional().or(z.literal("")),
  audience_geography: z.string().trim().min(2, "Audience geography is required"),
  deliverables: z.string().trim().min(2, "Deliverables are required"),
  compensation_terms: z.string().trim().min(2, "Budget / compensation offer is required"),
  outreach_tone: OutreachToneSchema.default("Professional"),
});
export type CampaignCreateInput = z.infer<typeof CampaignCreateSchema>;

export const CampaignOutSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  title: z.string(),
  product_description: z.string(),
  target_niche: z.string(),
  target_audience: z.string().nullable().optional(),
  audience_geography: z.string(),
  deliverables: z.string(),
  compensation_terms: z.string(),
  outreach_tone: z.string(),
  status: z.string(),
  is_archived: z.boolean(),
  created_at: z.string(),
  updated_at: z.string().nullable().optional(),
  pipeline: CampaignPipelineSummarySchema.default({
    assigned: 0,
    contacted: 0,
    replied: 0,
    negotiating: 0,
    onboarded: 0,
    declined: 0,
    total: 0,
  }),
});
export type CampaignOut = z.infer<typeof CampaignOutSchema>;

/** FR-05 / UC-05: Multi-Criteria Creator Discovery & Campaign Assignment Schemas */
export const DiscoveryCreatorSchema = z.object({
  id: z.number(),
  handle: z.string().nullable().optional(),
  name: z.string(),
  platform: z.string(),
  platform_name: z.string().nullable().optional(),
  niche: z.string().nullable().optional(),
  followers: z.number().default(0),
  engagement_rate: z.number().default(0),
  country: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  social_url: z.string().nullable().optional(),
  brand_fit_score: z.number().nullable().optional(),
  authenticity_rating: z.string().nullable().optional(),
  source: z.string().default("csv"),
  assigned_stage: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
});
export type DiscoveryCreator = z.infer<typeof DiscoveryCreatorSchema>;

export const DiscoverySearchResponseSchema = z.object({
  total: z.number(),
  query_ms: z.number(),
  limit: z.number(),
  offset: z.number(),
  items: z.array(DiscoveryCreatorSchema),
  facets: z.object({
    platforms: z.array(z.string()),
    niches: z.array(z.string()),
    countries: z.array(z.string()),
  }),
});
export type DiscoverySearchResponse = z.infer<typeof DiscoverySearchResponseSchema>;

export const AssignCreatorsResponseSchema = z.object({
  campaign_id: z.number(),
  assigned_count: z.number(),
  already_assigned_count: z.number(),
  total_in_campaign: z.number(),
  message: z.string(),
});
export type AssignCreatorsResponse = z.infer<typeof AssignCreatorsResponseSchema>;
