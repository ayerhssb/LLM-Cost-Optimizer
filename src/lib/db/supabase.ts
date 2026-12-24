import { createClient, SupabaseClient } from "@supabase/supabase-js";
import crypto from "crypto";
import { PublicReportData, WorkloadLine, CostReportResult } from "@/types/workload";

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
      serviceKey &&
      !url.includes("your-project-ref") &&
      !serviceKey.includes("your-supabase")
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }
  return cachedClient;
}

export function generatePublicId(): string {
  return crypto.randomBytes(6).toString("base64url");
}

export interface RawReportRow {
  id?: string;
  public_id: string;
  workload_data: WorkloadLine[];
  calculation_results: CostReportResult;
  created_at: string;
  // Defensive: ensure any accidentally joined lead fields are stripped
  email?: string;
  company_name?: string;
  role?: string;
}

/**
 * Strips all private fields (email, company_name, role, internal UUID)
 * before returning a report to any public route or Open Graph endpoint.
 */
export function sanitizePublicReport(row: RawReportRow): PublicReportData {
  return {
    publicId: row.public_id,
    workloads: row.workload_data,
    calculationResults: row.calculation_results,
    createdAt: row.created_at,
  };
}
