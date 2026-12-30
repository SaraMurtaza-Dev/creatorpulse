"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Shield,
  Briefcase,
  Search,
  RefreshCw,
  CheckCircle2,
  Ban,
  Loader2,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { fetchAdminUsers, createAdminUser, updateAdminUser, fetchUser } from "@/lib/api";
import { AdminUserCreateSchema, AdminUserOut } from "@/lib/schemas";

export default function UserManagementPage() {
  const [users, setUsers] = useState<AdminUserOut[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  // Create User Dialog State
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "campaign_manager" as "admin" | "campaign_manager",
  });

  const loadUsers = async (opts?: { search?: string; role?: string }) => {
    setLoading(true);
    try {
      const data = await fetchAdminUsers({
        search: (opts?.search ?? search) || undefined,
        role: (opts?.role ?? roleFilter) || undefined,
      });
      setUsers(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser()
      .then((u) => {
        const admin = u?.role === "admin";
        setIsAdmin(admin);
        setCurrentUserId(u?.id ?? null);
        if (admin) {
          loadUsers();
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setIsAdmin(false);
        setLoading(false);
      });
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = AdminUserCreateSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Please check all fields");
      return;
    }

    setCreating(true);
    try {
      await createAdminUser(parsed.data);
      toast.success(`Created account for ${parsed.data.full_name}`);
      setCreateOpen(false);
      setForm({ full_name: "", email: "", password: "", role: "campaign_manager" });
      await loadUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleRole = async (target: AdminUserOut) => {
    const nextRole = target.role === "admin" ? "campaign_manager" : "admin";
    setBusyUserId(target.id);
    try {
      await updateAdminUser(target.id, { role: nextRole });
      toast.success(
        `${target.full_name} is now ${nextRole === "admin" ? "System Administrator" : "Campaign Manager"}`
      );
      await loadUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to change role");
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleActive = async (target: AdminUserOut) => {
    const nextActive = !target.is_active;
    setBusyUserId(target.id);
    try {
      await updateAdminUser(target.id, { is_active: nextActive });
      toast.success(
        nextActive
          ? `Reactivated ${target.full_name}`
          : `Deactivated ${target.full_name} — login access revoked`
      );
      await loadUsers();
    } catch (err: any) {
      toast.error(err.message || "Failed to update account status");
    } finally {
      setBusyUserId(null);
    }
  };

  if (isAdmin === false) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold">System Administrator Access Required</h1>
        <p className="text-muted-foreground">
          User and Role Management is restricted to System Administrators under CreatorPulse AI RBAC policy (FR-01 / UC-01).
        </p>
      </div>
    );
  }

  const totalCount = users.length;
  const activeCount = users.filter((u) => u.is_active).length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const managerCount = users.filter((u) => u.role !== "admin").length;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-primary shrink-0" />
            User &amp; Role Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create Campaign Manager accounts, assign RBAC roles, and deactivate access with full audit logging.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => loadUsers()} disabled={loading} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button onClick={() => setCreateOpen(true)} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
            <UserPlus className="w-4 h-4" />
            Create User
          </Button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Accounts</p>
            <p className="text-2xl font-bold mt-1">{totalCount}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Accounts</p>
            <p className="text-2xl font-bold mt-1 text-emerald-600">{activeCount}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">System Admins</p>
            <p className="text-2xl font-bold mt-1 text-primary">{adminCount}</p>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="pt-5 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Campaign Managers</p>
            <p className="text-2xl font-bold mt-1">{managerCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Role Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers({ search });
          }}
          className="relative flex-1 min-w-[240px] max-w-md"
        >
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9 bg-card"
            aria-label="Search users"
          />
        </form>
        <div className="flex items-center gap-2">
          {[
            { label: "All Roles", value: "" },
            { label: "System Admins", value: "admin" },
            { label: "Campaign Managers", value: "campaign_manager" },
          ].map((f) => (
            <Button
              key={f.value || "all"}
              size="sm"
              variant={roleFilter === f.value ? "default" : "outline"}
              onClick={() => {
                setRoleFilter(f.value);
                loadUsers({ role: f.value });
              }}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Workspace Accounts ({users.length})</CardTitle>
          <CardDescription>
            Changes take effect immediately and are recorded in the immutable Audit Log.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Loading workspace accounts...
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No accounts match your filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-3 pr-4 font-semibold">User</th>
                    <th className="py-3 pr-4 font-semibold">Role</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 pr-4 font-semibold">Created</th>
                    <th className="py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {users.map((u) => {
                    const isSelf = u.id === currentUserId;
                    const isBusy = busyUserId === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-muted/30">
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-foreground flex items-center gap-2">
                            {u.full_name}
                            {isSelf && (
                              <Badge variant="secondary" className="text-[10px]">
                                You
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </td>
                        <td className="py-3.5 pr-4">
                          {u.role === "admin" ? (
                            <Badge className="gap-1 bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15">
                              <Shield className="w-3 h-3" />
                              System Administrator
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="gap-1">
                              <Briefcase className="w-3 h-3" />
                              Campaign Manager
                            </Badge>
                          )}
                        </td>
                        <td className="py-3.5 pr-4">
                          {u.is_active ? (
                            <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-200 bg-emerald-50">
                              <CheckCircle2 className="w-3 h-3" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="gap-1 text-rose-600 border-rose-200 bg-rose-50">
                              <Ban className="w-3 h-3" />
                              Deactivated
                            </Badge>
                          )}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleToggleRole(u)}
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : u.role === "admin" ? (
                              "Set Manager"
                            ) : (
                              "Make Admin"
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant={u.is_active ? "outline" : "default"}
                            disabled={isBusy || isSelf}
                            title={isSelf ? "You cannot deactivate your own account" : undefined}
                            className={
                              u.is_active
                                ? "text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white"
                            }
                            onClick={() => handleToggleActive(u)}
                          >
                            {u.is_active ? "Deactivate" : "Reactivate"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create User Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Create Workspace Account</DialogTitle>
            <DialogDescription>
              Provision a new Campaign Manager or System Administrator account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateUser} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-full-name">Full Name</Label>
              <Input
                id="new-full-name"
                placeholder="Ayesha Khan"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-email">Work Email</Label>
              <Input
                id="new-email"
                type="email"
                placeholder="ayesha@brand.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Temporary Password (min 8 chars)</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="pr-10"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-role">Assigned Role</Label>
              <select
                id="new-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as "admin" | "campaign_manager" })}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="campaign_manager">Campaign Manager</option>
                <option value="admin">System Administrator</option>
              </select>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} disabled={creating}>
                Cancel
              </Button>
              <Button type="submit" disabled={creating} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {creating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Create Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
