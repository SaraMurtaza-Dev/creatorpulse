"use client";

import { useEffect, useState } from "react";
import {
  KeyRound,
  CheckCircle2,
  XCircle,
  FlaskConical,
  Loader2,
  ShieldCheck,
  RefreshCw,
  Mail,
  Youtube,
  BrainCircuit,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  fetchWorkspaceIntegrations,
  testAndSaveIntegrations,
} from "@/lib/api";
import {
  WorkspaceSettingsOut,
  WorkspaceSettingsUpdateSchema,
  ConnectionTestResponse,
} from "@/lib/schemas";

function StatusBadge({ status }: { status?: string }) {
  if (status === "Active") {
    return (
      <Badge variant="outline" className="gap-1.5 text-emerald-600 border-emerald-200 bg-emerald-50">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Active
      </Badge>
    );
  }
  if (status === "Sandbox") {
    return (
      <Badge variant="outline" className="gap-1.5 text-amber-700 border-amber-200 bg-amber-50">
        <FlaskConical className="w-3.5 h-3.5" />
        Sandbox
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1.5 text-rose-600 border-rose-200 bg-rose-50">
      <XCircle className="w-3.5 h-3.5" />
      Disconnected
    </Badge>
  );
}

export function AdminIntegrationsPanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<WorkspaceSettingsOut | null>(null);
  const [diagnostics, setDiagnostics] = useState<ConnectionTestResponse | null>(null);

  const [form, setForm] = useState({
    youtube_api_key: "",
    openai_api_key: "",
    resend_api_key: "",
    smtp_host: "",
    smtp_port: "587",
    smtp_user: "",
    smtp_password: "",
    sender_name: "CreatorPulse AI",
    sender_email: "",
    sandbox_mode: true,
  });

  useEffect(() => {
    fetchWorkspaceIntegrations()
      .then((data: WorkspaceSettingsOut) => {
        setSettings(data);
        setForm((prev) => ({
          ...prev,
          smtp_host: data.smtp_host || "",
          smtp_port: String(data.smtp_port || 587),
          smtp_user: data.smtp_user || "",
          sender_name: data.sender_name || "CreatorPulse AI",
          sender_email: data.sender_email || "",
          sandbox_mode: data.sandbox_mode ?? true,
        }));
      })
      .catch((err) => {
        toast.error(err.message || "Failed to load workspace integrations");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleTestAndSave = async () => {
    const parsed = WorkspaceSettingsUpdateSchema.safeParse({
      youtube_api_key: form.youtube_api_key || undefined,
      openai_api_key: form.openai_api_key || undefined,
      resend_api_key: form.resend_api_key || undefined,
      smtp_host: form.smtp_host || undefined,
      smtp_port: form.smtp_port ? Number(form.smtp_port) : undefined,
      smtp_user: form.smtp_user || undefined,
      smtp_password: form.smtp_password || undefined,
      sender_name: form.sender_name || undefined,
      sender_email: form.sender_email || "",
      sandbox_mode: form.sandbox_mode,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid configuration input");
      return;
    }

    setSaving(true);
    try {
      const result: ConnectionTestResponse = await testAndSaveIntegrations(parsed.data);
      setDiagnostics(result);
      setSettings(result.settings);
      // Clear plaintext secret inputs after encryption & persistence
      setForm((prev) => ({
        ...prev,
        youtube_api_key: "",
        openai_api_key: "",
        resend_api_key: "",
        smtp_password: "",
      }));
      toast.success("Integrations saved, encrypted at rest, and connection tests completed.");
    } catch (err: any) {
      toast.error(err.message || "Failed to test and save integrations");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        Loading encrypted connector settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Overview Strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10 text-red-600">
                <Youtube className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">YouTube Data API v3</div>
                <div className="text-xs text-muted-foreground">
                  {settings?.youtube_api_key_masked || "Not configured"}
                </div>
              </div>
            </div>
            <StatusBadge status={settings?.youtube_status} />
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">OpenAI LLM Service</div>
                <div className="text-xs text-muted-foreground">
                  {settings?.openai_api_key_masked || "Not configured"}
                </div>
              </div>
            </div>
            <StatusBadge status={settings?.openai_status} />
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">Email Delivery</div>
                <div className="text-xs text-muted-foreground">
                  {settings?.sandbox_mode
                    ? "Offline Sandbox Mode"
                    : settings?.resend_api_key_masked || settings?.smtp_host || "Not configured"}
                </div>
              </div>
            </div>
            <StatusBadge status={settings?.email_status} />
          </CardContent>
        </Card>
      </div>

      {/* API Keys Card */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                External API Connectors & Workspace Keys
              </CardTitle>
              <CardDescription className="mt-1">
                All API keys are encrypted at rest in PostgreSQL (Fernet AES) and audit-logged on update.
              </CardDescription>
            </div>
            <Badge variant="outline" className="gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              Admin Only
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="youtube-key">YouTube Data API v3 Key</Label>
              <Input
                id="youtube-key"
                type="password"
                placeholder={settings?.youtube_api_key_masked || "AIza..."}
                value={form.youtube_api_key}
                onChange={(e) => setForm({ ...form, youtube_api_key: e.target.value })}
              />
              {diagnostics?.youtube && (
                <p className="text-xs text-muted-foreground">{diagnostics.youtube.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="openai-key">OpenAI LLM API Key</Label>
              <Input
                id="openai-key"
                type="password"
                placeholder={settings?.openai_api_key_masked || "sk-..."}
                value={form.openai_api_key}
                onChange={(e) => setForm({ ...form, openai_api_key: e.target.value })}
              />
              {diagnostics?.openai && (
                <p className="text-xs text-muted-foreground">{diagnostics.openai.message}</p>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-6 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="space-y-0.5">
                <Label htmlFor="sandbox-toggle" className="text-sm font-semibold flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-amber-600" />
                  Sandbox Test Mode (Offline Email Simulation)
                </Label>
                <p className="text-xs text-muted-foreground">
                  Dispatches outreach sequences deterministically into the local database without requiring live SMTP/Resend credentials.
                </p>
              </div>
              <Switch
                id="sandbox-toggle"
                checked={form.sandbox_mode}
                onCheckedChange={(checked) => setForm({ ...form, sandbox_mode: checked })}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sender-name">Sender Display Name (Compliance Header)</Label>
                <Input
                  id="sender-name"
                  placeholder="CreatorPulse AI"
                  value={form.sender_name}
                  onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sender-email">Sender Email Address</Label>
                <Input
                  id="sender-email"
                  type="email"
                  placeholder="outreach@creatorpulse.ai"
                  value={form.sender_email}
                  onChange={(e) => setForm({ ...form, sender_email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resend-key">Resend API Key (Optional)</Label>
                <Input
                  id="resend-key"
                  type="password"
                  placeholder={settings?.resend_api_key_masked || "re_..."}
                  value={form.resend_api_key}
                  onChange={(e) => setForm({ ...form, resend_api_key: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-host">SMTP Host (Optional)</Label>
                <Input
                  id="smtp-host"
                  placeholder="smtp.gmail.com"
                  value={form.smtp_host}
                  onChange={(e) => setForm({ ...form, smtp_host: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-user">SMTP Username</Label>
                <Input
                  id="smtp-user"
                  placeholder="user@domain.com"
                  value={form.smtp_user}
                  onChange={(e) => setForm({ ...form, smtp_user: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="smtp-port">SMTP Port</Label>
                  <Input
                    id="smtp-port"
                    type="number"
                    value={form.smtp_port}
                    onChange={(e) => setForm({ ...form, smtp_port: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-pass">SMTP Password</Label>
                  <Input
                    id="smtp-pass"
                    type="password"
                    placeholder={settings?.smtp_password_set ? "••••••••" : "Password"}
                    value={form.smtp_password}
                    onChange={(e) => setForm({ ...form, smtp_password: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {diagnostics?.email && (
              <p className="text-xs text-muted-foreground">{diagnostics.email.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="text-xs text-muted-foreground">
              {settings?.last_tested_at
                ? `Last tested: ${new Date(settings.last_tested_at).toLocaleString()}`
                : "Not tested yet"}
            </span>
            <Button onClick={handleTestAndSave} disabled={saving} className="gap-2">
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Testing & Saving...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Test Connection & Save
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
