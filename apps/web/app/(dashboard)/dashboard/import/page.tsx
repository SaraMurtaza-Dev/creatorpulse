"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Copy,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  confirmCreatorCsvImport,
  downloadCreatorCsvTemplate,
  fetchUser,
  previewCreatorCsv,
} from "@/lib/api";
import { CsvImportConfirmResponse, CsvImportPreviewResponse } from "@/lib/schemas";

function formatFollowers(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return String(count);
}

export default function ImportCsvPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<CsvImportPreviewResponse | null>(null);
  const [result, setResult] = useState<CsvImportConfirmResponse | null>(null);

  useEffect(() => {
    fetchUser()
      .then((u) => setIsAdmin(u?.role === "admin"))
      .catch(() => setIsAdmin(false));
  }, []);

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please select a valid .csv file.");
      return;
    }

    setSelectedFile(file);
    setResult(null);
    setPreview(null);
    setIsPreviewing(true);
    try {
      const data: CsvImportPreviewResponse = await previewCreatorCsv(file);
      setPreview(data);
      if (!data.valid) {
        toast.error(data.error || "CSV schema validation failed.");
      } else {
        toast.success(`Parsed ${data.total_rows} row(s) — review the first 10 rows before confirming.`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to parse CSV file.");
    } finally {
      setIsPreviewing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedFile || !preview?.valid) return;
    setIsConfirming(true);
    try {
      const res: CsvImportConfirmResponse = await confirmCreatorCsvImport(selectedFile);
      setResult(res);
      toast.success(res.message);
    } catch (err: any) {
      toast.error(err.message || "Import aborted due to validation error.");
    } finally {
      setIsConfirming(false);
    }
  };

  const handleDownloadTemplate = async () => {
    setIsDownloading(true);
    try {
      const csvText = await downloadCreatorCsvTemplate();
      const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "creatorpulse_creators_template.csv";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Downloaded sample CSV template.");
    } catch (err: any) {
      toast.error(err.message || "Failed to download template.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
  };

  if (isAdmin === false) {
    return (
      <div className="max-w-3xl mx-auto py-16 px-4 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold">System Administrator Access Required</h1>
        <p className="text-muted-foreground">
          Bulk Creator CSV Dataset Import is restricted to System Administrators under CreatorPulse AI RBAC policy (FR-03 / UC-03).
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <FileSpreadsheet className="w-7 h-7 text-primary shrink-0" />
            Data Ingestion — Import Creator CSV
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Upload multi-platform creator datasets (YouTube, Instagram, TikTok), validate column schemas, preview the first 10 rows, and deduplicate handles before persisting.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleDownloadTemplate}
          disabled={isDownloading}
          className="gap-2 shrink-0"
        >
          {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Download Sample CSV Template
        </Button>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => handleFileSelected(e.target.files?.[0])}
      />

      {/* Upload Dropzone Card */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">1. Select Multi-Platform CSV Dataset</CardTitle>
          <CardDescription>
            Mandatory columns: <code className="font-mono text-primary font-semibold">handle</code>,{" "}
            <code className="font-mono text-primary font-semibold">name</code>,{" "}
            <code className="font-mono text-primary font-semibold">platform</code> (YouTube, Instagram, or TikTok).
            Optional: <code className="font-mono">niche</code>, <code className="font-mono">followers</code>,{" "}
            <code className="font-mono">engagement_rate</code>, <code className="font-mono">country</code>,{" "}
            <code className="font-mono">email</code>, <code className="font-mono">bio</code>,{" "}
            <code className="font-mono">social_url</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileSelected(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/20 hover:border-primary/50"
            }`}
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              {isPreviewing ? (
                <Loader2 className="w-7 h-7 animate-spin" />
              ) : (
                <Upload className="w-7 h-7" />
              )}
            </div>
            <h2 className="text-base font-semibold text-foreground">
              {selectedFile ? selectedFile.name : "Drop your CSV file here, or click to browse"}
            </h2>
            <p className="text-xs text-muted-foreground mt-1 mb-5">
              UTF-8 CSV format · Duplicate handles are automatically skipped · Logged in immutable Audit Logs
            </p>
            <div className="flex items-center justify-center gap-3">
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isPreviewing || isConfirming}
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
              >
                <Upload className="w-4 h-4" />
                {selectedFile ? "Choose Different CSV" : "Select CSV File"}
              </Button>
              {selectedFile && (
                <Button variant="outline" onClick={handleReset} disabled={isPreviewing || isConfirming} className="gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schema Error Alert (UC-03 Exception) */}
      {preview && !preview.valid && (
        <Card className="border-rose-300 bg-rose-50/70 shadow-sm">
          <CardContent className="pt-6 flex items-start gap-3">
            <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-bold text-rose-900">Import Aborted — Malformed CSV Schema</h3>
              <p className="text-sm text-rose-800">{preview.error}</p>
              {preview.missing_columns.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-rose-900">Missing mandatory columns:</span>
                  {preview.missing_columns.map((col) => (
                    <Badge key={col} variant="outline" className="bg-white text-rose-700 border-rose-300 font-mono">
                      {col}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Validation Summary & First-10-Row Preview Table */}
      {preview && preview.valid && !result && (
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg">2. Column Validation &amp; First-10-Row Preview</CardTitle>
              <CardDescription>
                Showing {preview.preview_rows.length} of {preview.total_rows} parsed row(s) from{" "}
                <span className="font-medium text-foreground">{preview.filename}</span>.
              </CardDescription>
            </div>
            <Button
              onClick={handleConfirmImport}
              disabled={isConfirming || preview.valid_rows === 0}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 shadow-md"
            >
              {isConfirming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Importing {preview.valid_rows} Creators...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Import ({preview.valid_rows} Ready)
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Validation KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-border bg-muted/20 p-3.5">
                <p className="text-xs text-muted-foreground font-medium">Total Rows</p>
                <p className="text-2xl font-bold mt-0.5">{preview.total_rows}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <p className="text-xs text-emerald-700 font-medium">Valid &amp; Ready</p>
                <p className="text-2xl font-bold mt-0.5 text-emerald-700">{preview.valid_rows}</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                <p className="text-xs text-amber-800 font-medium">Duplicates (Skipped)</p>
                <p className="text-2xl font-bold mt-0.5 text-amber-700">{preview.duplicate_rows}</p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
                <p className="text-xs text-rose-700 font-medium">Invalid Rows</p>
                <p className="text-2xl font-bold mt-0.5 text-rose-700">{preview.invalid_rows}</p>
              </div>
            </div>

            {/* First 10 Rows Table */}
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-left text-muted-foreground">
                    <th className="py-3 px-3 font-semibold">Row</th>
                    <th className="py-3 px-3 font-semibold">Handle</th>
                    <th className="py-3 px-3 font-semibold">Creator</th>
                    <th className="py-3 px-3 font-semibold">Platform</th>
                    <th className="py-3 px-3 font-semibold">Niche</th>
                    <th className="py-3 px-3 font-semibold">Followers</th>
                    <th className="py-3 px-3 font-semibold">ER %</th>
                    <th className="py-3 px-3 font-semibold">Country</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {preview.preview_rows.map((row) => (
                    <tr key={row.row_number} className="hover:bg-muted/20">
                      <td className="py-2.5 px-3 text-xs text-muted-foreground font-mono">#{row.row_number}</td>
                      <td className="py-2.5 px-3 font-mono text-xs font-semibold text-primary">{row.handle || "—"}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-foreground">{row.name || "—"}</div>
                        <div className="text-xs text-muted-foreground">{row.email || "No email (flagged at outreach)"}</div>
                      </td>
                      <td className="py-2.5 px-3 capitalize">
                        <Badge variant="outline" className="text-xs capitalize">
                          {row.platform || "—"}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 text-xs">{row.niche || "—"}</td>
                      <td className="py-2.5 px-3 text-xs font-mono">{formatFollowers(row.followers)}</td>
                      <td className="py-2.5 px-3 text-xs font-mono">{row.engagement_rate.toFixed(1)}%</td>
                      <td className="py-2.5 px-3 text-xs">{row.country || "—"}</td>
                      <td className="py-2.5 px-3">
                        {row.status === "valid" && (
                          <Badge variant="outline" className="gap-1 text-emerald-700 border-emerald-200 bg-emerald-50">
                            <CheckCircle2 className="w-3 h-3" />
                            Valid
                          </Badge>
                        )}
                        {row.status === "duplicate" && (
                          <Badge variant="outline" className="gap-1 text-amber-700 border-amber-200 bg-amber-50" title={row.error || ""}>
                            <Copy className="w-3 h-3" />
                            Duplicate
                          </Badge>
                        )}
                        {row.status === "invalid" && (
                          <div className="space-y-1">
                            <Badge variant="outline" className="gap-1 text-rose-700 border-rose-200 bg-rose-50">
                              <AlertTriangle className="w-3 h-3" />
                              Invalid
                            </Badge>
                            {row.error && <p className="text-[11px] text-rose-600 max-w-[200px]">{row.error}</p>}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Import Complete Summary */}
      {result && (
        <Card className="border-emerald-300 bg-emerald-50/60 shadow-sm">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-emerald-950">CSV Dataset Persisted</h3>
                <p className="text-sm text-emerald-800 mt-0.5">{result.message}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-lg">
              <div className="rounded-xl bg-white border border-emerald-200 p-3">
                <p className="text-xs text-muted-foreground">Inserted</p>
                <p className="text-xl font-bold text-emerald-700">{result.inserted}</p>
              </div>
              <div className="rounded-xl bg-white border border-amber-200 p-3">
                <p className="text-xs text-muted-foreground">Skipped Duplicates</p>
                <p className="text-xl font-bold text-amber-700">{result.skipped_duplicates}</p>
              </div>
              <div className="rounded-xl bg-white border border-rose-200 p-3">
                <p className="text-xs text-muted-foreground">Invalid Rows</p>
                <p className="text-xl font-bold text-rose-700">{result.invalid_rows}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/dashboard/targeting">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                  Open Discovery Hub
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/dashboard/audit-logs">
                <Button variant="outline" className="gap-2 bg-white">
                  <ShieldCheck className="w-4 h-4" />
                  View Audit Log
                </Button>
              </Link>
              <Button variant="ghost" onClick={handleReset}>
                Import Another CSV
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
