"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, RefreshCw, CheckCircle2, XCircle, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchAuditLogs, fetchUser } from "@/lib/api";
import { AuditLogOut } from "@/lib/schemas";

const ACTION_FILTERS = [
  { label: "All Events", value: "" },
  { label: "Login Success", value: "AUTH_LOGIN_SUCCESS" },
  { label: "Login Failed", value: "AUTH_LOGIN_FAILED" },
  { label: "Password Reset", value: "AUTH_PASSWORD_RESET_SUCCESS" },
  { label: "User Created", value: "ADMIN_USER_CREATED" },
  { label: "User Updated", value: "ADMIN_USER_UPDATED" },
  { label: "API Config Updated", value: "API_CONFIG_UPDATED" },
  { label: "API Tested", value: "API_CONNECTION_TESTED" },
  { label: "CSV Imported", value: "CSV_IMPORTED" },
  { label: "Email Dispatched", value: "EMAIL_DISPATCHED" },
];

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [actionFilter, setActionFilter] = useState("");

  const loadLogs = async (action?: string) => {
    setLoading(true);
    try {
      const data = await fetchAuditLogs({ action: action || undefined, limit: 150 });
      setLogs(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser()
      .then((u) => {
        const admin = u?.role === "admin";
        setIsAdmin(admin);
        if (admin) {
          loadLogs();
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setIsAdmin(false);
        setLoading(false);
      });
  }, []);

  if (isAdmin === false) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold">System Administrator Access Required</h1>
        <p className="text-muted-foreground">
          Immutable audit logs are restricted to System Administrators under CreatorPulse AI RBAC policy (FR-01 / NFR-07).
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-primary shrink-0" />
            Immutable Audit Logs
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Append-only security and operational trail for authentication, API configuration, CSV imports, and outreach dispatches (NFR-07).
          </p>
        </div>
        <Button variant="outline" onClick={() => loadLogs(actionFilter)} disabled={loading} className="gap-2 shrink-0">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {ACTION_FILTERS.map((f) => (
          <Button
            key={f.value || "all"}
            size="sm"
            variant={actionFilter === f.value ? "default" : "outline"}
            onClick={() => {
              setActionFilter(f.value);
              loadLogs(f.value);
            }}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Audit Events ({logs.length})</CardTitle>
          <CardDescription>Records cannot be modified or deleted via the API.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Loading audit trail...
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No audit log entries match the selected filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-3 pr-4 font-semibold">Timestamp</th>
                    <th className="py-3 pr-4 font-semibold">Action</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 pr-4 font-semibold">User</th>
                    <th className="py-3 pr-4 font-semibold">Resource</th>
                    <th className="py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {logs.map((entry) => (
                    <tr key={entry.id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground">
                        {new Date(entry.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold">{entry.action}</td>
                      <td className="py-3 pr-4">
                        {entry.status === "success" ? (
                          <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-200 bg-emerald-50">
                            <CheckCircle2 className="w-3 h-3" />
                            Success
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="gap-1 text-rose-600 border-rose-200 bg-rose-50">
                            <XCircle className="w-3 h-3" />
                            Failure
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs">{entry.user_email || "System"}</td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">{entry.resource || "—"}</td>
                      <td className="py-3 text-xs font-mono text-muted-foreground max-w-xs truncate">
                        {entry.details ? JSON.stringify(entry.details) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
