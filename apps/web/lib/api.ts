const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function getAuthHeaders(contentType: string = 'application/json') {
    const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;
    const headers: Record<string, string> = {};
    if (contentType) {
        headers['Content-Type'] = contentType;
    }
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

export async function fetchSequences() {
    try {
        const response = await fetch(`${API_URL}/sequences`, {
            cache: 'no-store',
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch sequences: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchSequences):", error);
        throw error;
    }
}

export async function createSequence(sequenceData: any) {
    try {
        const response = await fetch(`${API_URL}/sequences`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(sequenceData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to create sequence: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (createSequence):", error);
        throw error;
    }
}

export async function generateSequence(requestData: any) {
    try {
        const response = await fetch(`${API_URL}/outreach/start`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(requestData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to generate sequence: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (generateSequence):", error);
        throw error;
    }
}
export async function updateSequence(sequenceId: number | string, sequenceData: any) {
    try {
        const response = await fetch(`${API_URL}/sequences/${sequenceId}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(sequenceData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to update sequence: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (updateSequence):", error);
        throw error;
    }
}

export async function deleteSequence(sequenceId: number | string) {
    try {
        const response = await fetch(`${API_URL}/sequences/${sequenceId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to delete sequence: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (deleteSequence):", error);
        throw error;
    }
}

export async function generateEmail(prompt: string, context: string = "") {
    try {
        const response = await fetch(`${API_URL}/generate-email`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ prompt, context }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to generate email: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (generateEmail):", error);
        throw error;
    }
}

export async function addLead(leadData: any) {
    try {
        const response = await fetch(`${API_URL}/leads`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(leadData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to add lead: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (addLead):", error);
        throw error;
    }
}

export async function fetchLeads() {
    try {
        const response = await fetch(`${API_URL}/leads`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch leads: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchLeads):", error);
        throw error;
    }
}

export async function fetchSequenceLeads(sequenceId: number | string) {
    try {
        const response = await fetch(`${API_URL}/sequences/${sequenceId}/leads`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch leads: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchSequenceLeads):", error);
        throw error;
    }
}

export async function deleteLead(leadId: number | string) {
    try {
        const response = await fetch(`${API_URL}/leads/${leadId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to delete lead: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (deleteLead):", error);
        throw error;
    }
}

export async function updateLead(leadId: number | string, data: any) {
    try {
        const response = await fetch(`${API_URL}/leads/${leadId}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to update lead: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (updateLead):", error);
        throw error;
    }
}

export async function deleteCreator(creatorId: number | string) {
    try {
        const response = await fetch(`${API_URL}/creators/${creatorId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to delete creator: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (deleteCreator):", error);
        throw error;
    }
}

export async function batchUpdateLeads(data: { lead_ids: number[]; stage: string }) {
    try {
        const response = await fetch(`${API_URL}/leads/batch-update`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to batch update leads: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (batchUpdateLeads):", error);
        throw error;
    }
}

export async function fetchActivityLogs(sequenceId: number | string) {
    try {
        const response = await fetch(`${API_URL}/sequences/${sequenceId}/activities`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch activities: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchActivityLogs):", error);
        throw error;
    }
}

export async function fetchEmailLogs(sequenceId: number | string) {
    try {
        const response = await fetch(`${API_URL}/sequences/${sequenceId}/emails`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch email logs: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchEmailLogs):", error);
        throw error;
    }
}

export interface LevantaCreator {
    id: string;
    name: string;
    email: string;
    bio: string;
    partneredBrandIds: string[];
    platform: string;
    /** Creator type/role from Levanta (e.g. Publisher, Deal Site, Media Buyer) */
    type?: string;
    role?: string;
    location?: string;
    phone?: string;
    status?: string;
    /** Company or brand name from Levanta */
    company?: string;
    /** Marketplace (e.g. amazon.com, amazon.co.uk) */
    marketplace?: string;
    // Potential social fields
    social_url?: string;
    website?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    twitter?: string;
    linkedin?: string;
    followers?: number | string;

    // Mapped fields from backend transformation
    creator_id?: string;
    creator_name?: string;
    joined_at?: string;
    social_profiles?: {
        platform: string;
        handle: string;
        url: string;
    }[];
}

export interface LevantaCreatorsResponse {
    creators: LevantaCreator[];
    cursor: string | null;
}

export interface SavedCreator {
    id: number;
    name: string;
    email: string;
    role: string | null;
    platform: string;
    platform_name: string | null;
    stage: string | null;
    location: string | null;
    timezone: string | null;
    notes: string | null;
    social_url: string | null;
    phone: string | null;
    followers?: number | string;
    created_at: string;
}

export async function fetchCreators(): Promise<SavedCreator[]> {
    try {
        const response = await fetch(`${API_URL}/creators`, {
            cache: 'no-store',
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch creators: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchCreators):", error);
        throw error;
    }
}

export async function createCreator(data: {
    name: string;
    email: string;
    role?: string;
    platform?: string;
    platform_name?: string;
    stage?: string;
    location?: string;
    timezone?: string;
    notes?: string;
    social_url?: string;
    phone?: string;
}): Promise<SavedCreator> {
    try {
        const response = await fetch(`${API_URL}/creators`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to create creator: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (createCreator):", error);
        throw error;
    }
}

export async function batchCreateCreators(data: any[]): Promise<SavedCreator[]> {
    try {
        const response = await fetch(`${API_URL}/creators/batch`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to batch create creators: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (batchCreateCreators):", error);
        throw error;
    }
}

export async function fetchLevantaCreators(params?: {
    limit?: number;
    cursor?: string;
    brand_ids?: string;
}): Promise<LevantaCreatorsResponse> {
    try {
        const search = new URLSearchParams();
        if (params?.limit != null) search.set("limit", String(params.limit));
        if (params?.cursor) search.set("cursor", params.cursor);
        if (params?.brand_ids) search.set("brand_ids", params.brand_ids);
        const qs = search.toString();
        const url = `${API_URL}/levanta/creators${qs ? `?${qs}` : ""}`;
        const response = await fetch(url, {
            cache: 'no-store',
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch creators: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchLevantaCreators):", error);
        throw error;
    }
}

export async function sendTestEmail(emailData: { to: string; subject: string; body: string }) {
    try {
        const response = await fetch(`${API_URL}/send-test-email`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(emailData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to send test email: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (sendTestEmail):", error);
        throw error;
    }
}

export async function checkSpamScore(emailData: { subject: string; body: string }) {
    try {
        const response = await fetch(`${API_URL}/check-spam-score`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(emailData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to check spam score: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (checkSpamScore):", error);
        throw error;
    }
}

export async function fetchAnalytics(timeRange: string = "30d") {
    try {
        const response = await fetch(`${API_URL}/analytics?time_range=${timeRange}`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to fetch analytics: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchAnalytics):", error);
        throw error;
    }
}

export async function chatWithAgent(message: string, context?: string) {
    try {
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ message, context }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to chat with agent: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (chatWithAgent):", error);
        throw error;
    }
}

// --- Conversation / Replies ---

export interface ConversationItem {
    id: string;
    lead_id?: number;
    sender_email: string; // From User or Creator
    recipient_email: string;
    subject?: string;
    body: string;
    timestamp: string; // ISO Date
    direction: "inbound" | "outbound"; // inbound = From Creator, outbound = From User
    is_read: boolean;
}

// Keeping Reply for backward compatibility if needed, but fetchReplies now returns ConversationItem[]
export interface Reply {
    id: number;
    lead_id?: number;
    sender_email: string;
    subject?: string;
    body: string;
    received_at: string;
    is_read: boolean;
}

export interface ReplyCreate {
    sender_email: string;
    subject?: string;
    body: string;
}

export async function sendSimulatedReply(data: ReplyCreate): Promise<ConversationItem> {
    const res = await fetch(`${API_URL}/replies`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to send reply");
    // If backend returns ReplySchema, we might need to cast or backend should return ConversationItem.
    // Assuming backend returns ReplySchema for POST, we can map it locally or update backend.
    // For now, let's assume backend returns something we can use. 
    // Actually, simulated reply is "inbound".
    const reply = await res.json();
    return {
        id: `reply_${reply.id}`,
        lead_id: reply.lead_id,
        sender_email: reply.sender_email,
        recipient_email: "you@example.com",
        subject: reply.subject,
        body: reply.body,
        timestamp: reply.received_at,
        direction: "inbound",
        is_read: reply.is_read
    };
}

export async function fetchReplies(): Promise<ConversationItem[]> {
    try {
        console.log(`Fetching conversation from: ${API_URL}/replies`);
        const res = await fetch(`${API_URL}/replies`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) {
            console.error(`Status: ${res.status}`);
            throw new Error(`Failed to fetch replies: ${res.status}`);
        }
        return res.json();
    } catch (error) {
        console.error("FetchReplies Error:", error);
        return [];
    }
}

export interface SuggestionResponse {
    suggestion: string;
    confidence: number;
}

export async function fetchSuggestion(leadId: string | number): Promise<SuggestionResponse> {
    const res = await fetch(`${API_URL}/leads/${leadId}/suggestion`, {
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Failed to fetch suggestion");
    return res.json();
}

export async function sendReply(leadId: number | string, body: string, subject?: string, status: string = "Contacted") {
    try {
        const response = await fetch(`${API_URL}/leads/${leadId}/reply`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ body, subject, status }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || "Failed to send reply");
        }
        return response.json();
    } catch (e: any) {
        console.error("API Error (sendReply):", e);
        throw e;
    }
}

export async function login(data: any) {
    const formData = new FormData();
    formData.append('username', data.email);
    formData.append('password', data.password);

    try {
        const response = await fetch(`${API_URL}/token`, {
            method: 'POST',
            body: formData,
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to login: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (login):", error);
        throw error;
    }
}

export async function register(data: any) {
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to register: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (register):", error);
        throw error;
    }
}

export async function sendOtp(email: string) {
    try {
        const response = await fetch(`${API_URL}/auth/send-otp?email=${encodeURIComponent(email)}`, {
            method: 'POST',
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to send OTP: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (sendOtp):", error);
        // Don't throw for simulation purposes if backend fails (e.g. no SMTP)
        // throw error; 
        return { message: "OTP Simulated (Check console)" };
    }
}

export async function verifyOtp(email: string, code: string) {
    try {
        const response = await fetch(`${API_URL}/auth/verify-otp?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`, {
            method: 'POST',
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to verify OTP: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (verifyOtp):", error);
        throw error;
    }
}

export async function analyzeBrand(urls: string[]) {
    try {
        const response = await fetch(`${API_URL}/onboarding/analyze`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ urls, analyze_depth: "standard" }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to analyze brand: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (analyzeBrand):", error);
        throw error;
    }
}

export async function fetchUser() {
    try {
        const response = await fetch(`${API_URL}/users/me`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) {
            throw new Error(`Failed to fetch user: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (fetchUser):", error);
        throw error;
    }
}

export async function createBrand(brandData: any) {
    try {
        const response = await fetch(`${API_URL}/brands`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(brandData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || `Failed to create brand: ${response.status} ${response.statusText}`);
        }
        return response.json();
    } catch (error: any) {
        console.error("API Error (createBrand):", error);
        throw error;
    }
}

// --- FR-02: Admin Integrations & Workspace Settings ---
export async function fetchWorkspaceIntegrations() {
    const response = await fetch(`${API_URL}/admin/settings/integrations`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to load integrations: ${response.status}`);
    }
    return response.json();
}

export async function updateWorkspaceIntegrations(payload: Record<string, any>) {
    const response = await fetch(`${API_URL}/admin/settings/integrations`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to save integrations: ${response.status}`);
    }
    return response.json();
}

export async function testAndSaveIntegrations(payload?: Record<string, any>) {
    const response = await fetch(`${API_URL}/admin/settings/test-connection`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: payload ? JSON.stringify(payload) : undefined,
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Connection test failed: ${response.status}`);
    }
    return response.json();
}

// --- NFR-07: Immutable Audit Logs (Admin) ---
export async function fetchAuditLogs(params?: { action?: string; status?: string; limit?: number }) {
    const qs = new URLSearchParams();
    if (params?.action) qs.set("action", params.action);
    if (params?.status) qs.set("status", params.status);
    if (params?.limit) qs.set("limit", String(params.limit));
    const queryStr = qs.toString() ? `?${qs.toString()}` : "";

    const response = await fetch(`${API_URL}/admin/audit-logs${queryStr}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to fetch audit logs: ${response.status}`);
    }
    return response.json();
}

// --- FR-01 / UC-01: Password Reset ---
export async function requestPasswordReset(email: string): Promise<{
    message: string;
    sandbox_mode?: boolean;
    sandbox_code?: string | null;
}> {
    const response = await fetch(`${API_URL}/auth/password-reset/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to request password reset: ${response.status}`);
    }
    return response.json();
}

export async function confirmPasswordReset(payload: {
    email: string;
    code: string;
    new_password: string;
}): Promise<{ message: string }> {
    const response = await fetch(`${API_URL}/auth/password-reset/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to reset password: ${response.status}`);
    }
    return response.json();
}

// --- FR-01 / UC-01: System Administrator User & Role Management ---
export async function fetchAdminUsers(params?: { search?: string; role?: string; is_active?: boolean }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.role) qs.set("role", params.role);
    if (params?.is_active !== undefined) qs.set("is_active", String(params.is_active));
    const queryStr = qs.toString() ? `?${qs.toString()}` : "";

    const response = await fetch(`${API_URL}/admin/users${queryStr}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to fetch users: ${response.status}`);
    }
    return response.json();
}

export async function createAdminUser(payload: {
    full_name: string;
    email: string;
    password: string;
    role: "admin" | "campaign_manager";
}) {
    const response = await fetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to create user: ${response.status}`);
    }
    return response.json();
}

export async function updateAdminUser(
    userId: number,
    payload: { full_name?: string; role?: "admin" | "campaign_manager"; is_active?: boolean }
) {
    const response = await fetch(`${API_URL}/admin/users/${userId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to update user: ${response.status}`);
    }
    return response.json();
}

// --- FR-03 / UC-03: Bulk Creator Dataset Import (CSV) ---
export async function downloadCreatorCsvTemplate() {
    const response = await fetch(`${API_URL}/admin/creators/csv-template`, {
        headers: getAuthHeaders(''),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to download CSV template: ${response.status}`);
    }
    return response.text();
}

export async function previewCreatorCsv(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_URL}/admin/creators/import/preview`, {
        method: 'POST',
        headers: getAuthHeaders(''),
        body: formData,
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to preview CSV: ${response.status}`);
    }
    return response.json();
}

export async function confirmCreatorCsvImport(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_URL}/admin/creators/import/confirm`, {
        method: 'POST',
        headers: getAuthHeaders(''),
        body: formData,
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `CSV import failed: ${response.status}`);
    }
    return response.json();
}

// --- FR-04 / UC-04: Brand Campaign & Product Brief Management ---
export async function fetchCampaigns(params?: { q?: string; status?: "active" | "archived" | "all"; tone?: string }) {
    const qs = new URLSearchParams();
    if (params?.q) qs.set("q", params.q);
    if (params?.status) qs.set("status", params.status);
    if (params?.tone) qs.set("tone", params.tone);
    const queryStr = qs.toString() ? `?${qs.toString()}` : "";

    const response = await fetch(`${API_URL}/campaigns${queryStr}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to load campaigns: ${response.status}`);
    }
    return response.json();
}

export async function createCampaign(payload: {
    title: string;
    product_description: string;
    target_niche: string;
    target_audience?: string;
    audience_geography: string;
    deliverables: string;
    compensation_terms: string;
    outreach_tone: "Casual" | "Professional" | "Executive" | "Enthusiastic";
}) {
    const response = await fetch(`${API_URL}/campaigns`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to create campaign: ${response.status}`);
    }
    return response.json();
}

export async function updateCampaign(campaignId: number, payload: Record<string, any>) {
    const response = await fetch(`${API_URL}/campaigns/${campaignId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to update campaign: ${response.status}`);
    }
    return response.json();
}

export async function archiveCampaign(campaignId: number, isArchived: boolean = true) {
    const response = await fetch(`${API_URL}/campaigns/${campaignId}/archive`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ is_archived: isArchived }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to update archive status: ${response.status}`);
    }
    return response.json();
}

export async function duplicateCampaign(campaignId: number) {
    const response = await fetch(`${API_URL}/campaigns/${campaignId}/duplicate`, {
        method: 'POST',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to duplicate campaign: ${response.status}`);
    }
    return response.json();
}

// --- FR-05 / UC-05: Multi-Criteria Creator Discovery & Assign to Campaign ---
export async function searchDiscoveryCreators(params?: {
    q?: string;
    platform?: string;
    niche?: string;
    min_followers?: number;
    max_followers?: number;
    min_engagement?: number;
    country?: string;
    min_brand_fit?: number;
    sort_by?: "engagement_desc" | "followers_desc" | "brand_fit_desc" | "newest";
    campaign_id?: number;
    limit?: number;
    offset?: number;
}) {
    const qs = new URLSearchParams();
    if (params?.q) qs.set("q", params.q);
    if (params?.platform) qs.set("platform", params.platform);
    if (params?.niche) qs.set("niche", params.niche);
    if (params?.min_followers !== undefined) qs.set("min_followers", String(params.min_followers));
    if (params?.max_followers !== undefined) qs.set("max_followers", String(params.max_followers));
    if (params?.min_engagement !== undefined) qs.set("min_engagement", String(params.min_engagement));
    if (params?.country) qs.set("country", params.country);
    if (params?.min_brand_fit !== undefined) qs.set("min_brand_fit", String(params.min_brand_fit));
    if (params?.sort_by) qs.set("sort_by", params.sort_by);
    if (params?.campaign_id !== undefined) qs.set("campaign_id", String(params.campaign_id));
    if (params?.limit !== undefined) qs.set("limit", String(params.limit));
    if (params?.offset !== undefined) qs.set("offset", String(params.offset));
    const queryStr = qs.toString() ? `?${qs.toString()}` : "";

    const response = await fetch(`${API_URL}/discovery/creators${queryStr}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to search creators: ${response.status}`);
    }
    return response.json();
}

export async function assignCreatorsToCampaign(campaignId: number, creatorIds: number[]) {
    const response = await fetch(`${API_URL}/campaigns/${campaignId}/assign`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ creator_ids: creatorIds }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to assign creators: ${response.status}`);
    }
    return response.json();
}

// --- FR-06 / UC-06: Live Creator Enrichment (YouTube Data API v3 & Web Parser) ---
export async function fetchCreatorDetail(creatorId: number, campaignId?: number) {
    const qs = campaignId !== undefined ? `?campaign_id=${campaignId}` : "";
    const response = await fetch(`${API_URL}/discovery/creators/${creatorId}${qs}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to load creator profile: ${response.status}`);
    }
    return response.json();
}

export async function enrichYouTubeCreators(query: string, maxResults: number = 5) {
    const response = await fetch(`${API_URL}/discovery/enrich/youtube`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ query, max_results: maxResults }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `YouTube enrichment failed: ${response.status}`);
    }
    return response.json();
}

export async function enrichWebProfileUrl(url: string, niche?: string) {
    const response = await fetch(`${API_URL}/discovery/enrich/web-url`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ url, niche: niche || undefined }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Web profile parsing failed: ${response.status}`);
    }
    return response.json();
}

// --- FR-07 / UC-07: AI Brand-Fit & Estimated Authenticity Scoring ---
export async function runBrandFitScore(campaignId: number, creatorId: number) {
    const response = await fetch(`${API_URL}/ai/brand-fit/score`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ campaign_id: campaignId, creator_id: creatorId }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Brand-Fit scoring failed: ${response.status}`);
    }
    return response.json();
}

export async function runBrandFitBatch(campaignId: number, creatorIds: number[]) {
    const response = await fetch(`${API_URL}/ai/brand-fit/batch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ campaign_id: campaignId, creator_ids: creatorIds }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Batch Brand-Fit scoring failed: ${response.status}`);
    }
    return response.json();
}

// --- FR-08 / UC-08: AI Personalized 3-Step Cold Email Sequences ---
export async function fetchOutreachSequences(campaignId: number) {
    const response = await fetch(`${API_URL}/outreach/sequences?campaign_id=${campaignId}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to load outreach sequences: ${response.status}`);
    }
    return response.json();
}

export async function generateOutreachSequence(campaignId: number, creatorId: number, tone?: string) {
    const response = await fetch(`${API_URL}/outreach/sequences/generate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ campaign_id: campaignId, creator_id: creatorId, tone: tone || undefined }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to generate 3-step sequence: ${response.status}`);
    }
    return response.json();
}

export async function regenerateOutreachStep(
    campaignId: number,
    creatorId: number,
    stepNumber: 1 | 2 | 3,
    tone: "Casual" | "Professional" | "Executive" | "Enthusiastic"
) {
    const response = await fetch(`${API_URL}/outreach/sequences/regenerate-step`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            campaign_id: campaignId,
            creator_id: creatorId,
            step_number: stepNumber,
            tone,
        }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to regenerate step: ${response.status}`);
    }
    return response.json();
}

export async function updateOutreachEmailDraft(emailId: number, payload: { subject: string; body: string }) {
    const response = await fetch(`${API_URL}/outreach/emails/${emailId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to save draft: ${response.status}`);
    }
    return response.json();
}

// --- FR-09 / UC-09: HITL Approve & Launch Dispatch, Pause/Resume & 1-Click Unsubscribe ---
export async function launchOutreachSequence(campaignId: number, creatorId: number) {
    const response = await fetch(`${API_URL}/outreach/sequences/launch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ campaign_id: campaignId, creator_id: creatorId }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to launch outreach sequence: ${response.status}`);
    }
    return response.json();
}

export async function togglePauseOutreachSequence(campaignId: number, creatorId: number, pause: boolean) {
    const response = await fetch(`${API_URL}/outreach/sequences/pause`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ campaign_id: campaignId, creator_id: creatorId, pause }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to update sequence pause status: ${response.status}`);
    }
    return response.json();
}

export async function confirmUnsubscribe(token: string) {
    const response = await fetch(`${API_URL}/outreach/unsubscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Unsubscribe failed: ${response.status}`);
    }
    return response.json();
}

// --- FR-10 / UC-10: Autonomous Reply Triage, Reply Simulator & 6-Stage CRM ---
export async function fetchTriageReplies(params?: {
    campaign_id?: number;
    intent?: string;
    sentiment?: string;
    needs_review?: boolean;
}) {
    const qs = new URLSearchParams();
    if (params?.campaign_id !== undefined) qs.set("campaign_id", String(params.campaign_id));
    if (params?.intent) qs.set("intent", params.intent);
    if (params?.sentiment) qs.set("sentiment", params.sentiment);
    if (params?.needs_review !== undefined) qs.set("needs_review", String(params.needs_review));
    const queryStr = qs.toString() ? `?${qs.toString()}` : "";

    const response = await fetch(`${API_URL}/triage/replies${queryStr}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to load triaged replies: ${response.status}`);
    }
    return response.json();
}

export async function simulateCreatorReply(payload: {
    campaign_id: number;
    creator_id: number;
    subject?: string;
    body: string;
}) {
    const response = await fetch(`${API_URL}/triage/simulate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Reply simulation failed: ${response.status}`);
    }
    return response.json();
}

export async function confirmCrmStage(payload: {
    campaign_id: number;
    creator_id: number;
    crm_stage: "Assigned" | "Contacted" | "Replied" | "Negotiating" | "Onboarded" | "Declined";
    reply_id?: number;
}) {
    const response = await fetch(`${API_URL}/triage/crm-stage`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to update CRM stage: ${response.status}`);
    }
    return response.json();
}

export async function sendSmartReplyResponse(replyId: number, payload: { subject?: string; body: string }) {
    const response = await fetch(`${API_URL}/triage/replies/${replyId}/send-response`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to send smart reply: ${response.status}`);
    }
    return response.json();
}

// --- FR-11: Executive Analytics, Funnel Reporting & CSV/PDF Exports ---
export async function fetchExecutiveAnalytics(campaignId?: number) {
    const qs = campaignId !== undefined ? `?campaign_id=${campaignId}` : "";
    const response = await fetch(`${API_URL}/analytics/executive${qs}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to load executive analytics: ${response.status}`);
    }
    return response.json();
}

export async function downloadAnalyticsCsv(campaignId?: number): Promise<Blob> {
    const qs = campaignId !== undefined ? `?campaign_id=${campaignId}` : "";
    const response = await fetch(`${API_URL}/analytics/export/csv${qs}`, {
        headers: getAuthHeaders(''),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `CSV export failed: ${response.status}`);
    }
    return response.blob();
}

export async function downloadAnalyticsPdf(campaignId?: number): Promise<Blob> {
    const qs = campaignId !== undefined ? `?campaign_id=${campaignId}` : "";
    const response = await fetch(`${API_URL}/analytics/export/pdf${qs}`, {
        headers: getAuthHeaders(''),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `PDF export failed: ${response.status}`);
    }
    return response.blob();
}

// --- NFR-01: Asynchronous Background AI Jobs (Real-Time Progress) ---
export async function startAsyncBrandFitBatch(campaignId: number, creatorIds: number[]) {
    const response = await fetch(`${API_URL}/jobs/brand-fit/batch`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ campaign_id: campaignId, creator_ids: creatorIds }),
    });
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to start background Brand-Fit job: ${response.status}`);
    }
    return response.json();
}

export async function fetchAiJobs() {
    const response = await fetch(`${API_URL}/jobs`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch AI jobs: ${response.status}`);
    }
    return response.json();
}

export async function fetchAiJob(jobId: string) {
    const response = await fetch(`${API_URL}/jobs/${jobId}`, {
        cache: 'no-store',
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch AI job status: ${response.status}`);
    }
    return response.json();
}
