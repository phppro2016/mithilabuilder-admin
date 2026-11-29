export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sort_order?: number;
  status: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}
