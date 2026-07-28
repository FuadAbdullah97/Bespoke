import type { TypedSupabaseClient } from "@/lib/supabase/client";
import type { DownloadHistoryInsert } from "@/types/database";
import type { DownloadType } from "@/types/database";
import { fail, ok, type ServiceResult } from "@/services/service-result";

const TABLE = "download_history";

export interface DownloadHistoryEntry {
  id: string;
  userId: string;
  designId: string | null;
  downloadType: DownloadType;
  createdAt: string;
}

function fromRow(row: {
  id: string;
  user_id: string;
  design_id: string | null;
  download_type: DownloadType;
  created_at: string;
}): DownloadHistoryEntry {
  return {
    id: row.id,
    userId: row.user_id,
    designId: row.design_id,
    downloadType: row.download_type,
    createdAt: row.created_at,
  };
}

/** Records a single export event. No analytics processing during MVP — this is an append-only log. */
export async function recordDownload(
  supabase: TypedSupabaseClient,
  userId: string,
  input: { designId?: string | null; downloadType: DownloadType },
): Promise<ServiceResult<DownloadHistoryEntry>> {
  const insert: DownloadHistoryInsert = {
    user_id: userId,
    design_id: input.designId ?? null,
    download_type: input.downloadType,
  };

  const { data, error } = await supabase.from(TABLE).insert(insert).select().single();
  if (error) return fail(error.message, error.code);
  return ok(fromRow(data));
}

export async function listDownloadHistory(
  supabase: TypedSupabaseClient,
  userId: string,
  limit = 50,
): Promise<ServiceResult<DownloadHistoryEntry[]>> {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return fail(error.message, error.code);
  return ok(data.map(fromRow));
}
