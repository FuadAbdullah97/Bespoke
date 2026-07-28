/**
 * Hand-authored mirror of the Supabase Postgres schema defined in
 * `supabase/schema.sql`. Keep this file in sync with that file.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DownloadType = "png" | "jpg" | "pdf" | "svg";

// NOTE: these row shapes use `type` (object type literals), not `interface`.
// Interfaces don't structurally satisfy `Record<string, unknown>` in
// TypeScript's conditional-type checks, which breaks the `GenericTable`
// constraint that @supabase/supabase-js uses to type `.from(...)` calls.
export type BrandProfileRow = {
  id: string;
  business_name: string | null;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  neutral_color: string;
  text_color: string;
  qr_color: string;
  border_color: string;
  typography: string;
  website: string | null;
  instagram: string | null;
  phone: string | null;
  address: string | null;
  review_link: string | null;
  preferred_template_id: string | null;
  email_preferences: Json;
  created_at: string;
  updated_at: string;
};

export type BrandProfileInsert = Partial<
  Omit<BrandProfileRow, "id" | "created_at" | "updated_at">
> & {
  id: string;
};

export type BrandProfileUpdate = Partial<
  Omit<BrandProfileRow, "id" | "created_at" | "updated_at">
>;

export type SavedDesignRow = {
  id: string;
  user_id: string;
  name: string;
  template_id: string;
  brand_profile_id: string | null;
  layout_settings: Json;
  review_link: string | null;
  design_version: number;
  created_at: string;
  updated_at: string;
};

export type SavedDesignInsert = Partial<
  Omit<SavedDesignRow, "id" | "created_at" | "updated_at" | "design_version">
> & {
  user_id: string;
  name: string;
  template_id: string;
};

export type SavedDesignUpdate = Partial<
  Omit<SavedDesignRow, "id" | "user_id" | "created_at" | "updated_at">
>;

export type FavoriteTemplateRow = {
  user_id: string;
  template_id: string;
  created_at: string;
};

export type FavoriteTemplateInsert = Omit<FavoriteTemplateRow, "created_at">;

export type DownloadHistoryRow = {
  id: string;
  user_id: string;
  design_id: string | null;
  download_type: DownloadType;
  created_at: string;
};

export type DownloadHistoryInsert = Partial<
  Omit<DownloadHistoryRow, "id" | "created_at">
> & {
  user_id: string;
  download_type: DownloadType;
};

interface TableRelationship {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
}

export interface Database {
  public: {
    Tables: {
      brand_profiles: {
        Row: BrandProfileRow;
        Insert: BrandProfileInsert;
        Update: BrandProfileUpdate;
        Relationships: TableRelationship[];
      };
      saved_designs: {
        Row: SavedDesignRow;
        Insert: SavedDesignInsert;
        Update: SavedDesignUpdate;
        Relationships: TableRelationship[];
      };
      favorite_templates: {
        Row: FavoriteTemplateRow;
        Insert: FavoriteTemplateInsert;
        Update: Partial<FavoriteTemplateInsert>;
        Relationships: TableRelationship[];
      };
      download_history: {
        Row: DownloadHistoryRow;
        Insert: DownloadHistoryInsert;
        Update: Partial<DownloadHistoryInsert>;
        Relationships: TableRelationship[];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
