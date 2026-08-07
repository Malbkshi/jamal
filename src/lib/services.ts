import { supabase, getServiceClient } from "./supabase";
import { services as seedServices, type Service } from "@/data/services";

export type { Service };

const TABLE = "services";

/**
 * Services from Supabase, falling back to the local catalogue whenever the
 * database is unset, unreachable, or empty — the site must never render an
 * empty service list.
 */
export async function getServices(): Promise<Service[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from(TABLE).select("*").order("id");
      if (error) throw error;
      if (data && data.length > 0) return data as Service[];
    } catch (error) {
      console.error("[services] Supabase read failed, using local catalogue:", error);
    }
  }
  return seedServices;
}

export async function getServiceById(id: string): Promise<Service | null> {
  const all = await getServices();
  return all.find((service) => service.id === id) ?? null;
}

/** Seeds the services table. Server-side only — requires the service role key. */
export async function insertServices(list: Service[]) {
  const admin = getServiceClient();
  if (!admin) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required to seed services.");
  }

  const { error: deleteError } = await admin.from(TABLE).delete().neq("id", "");
  if (deleteError) throw deleteError;

  const { data, error } = await admin.from(TABLE).insert(list).select();
  if (error) throw error;
  return data;
}
