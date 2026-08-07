import { requireSupabase } from "./supabase";

export async function signIn(email: string, password: string) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

export async function signOut() {
  const supabase = requireSupabase();
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCurrentUser() {
  const supabase = requireSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return { user, error };
}

/**
 * Convenience check for the dashboard UI.
 *
 * This is a client-side hint only — it decides what to render, not what the
 * database will hand out. Row level security on `admin_users` and the tables
 * themselves is the real boundary (see the RLS migration).
 */
export async function isAdmin(): Promise<boolean> {
  try {
    const supabase = requireSupabase();
    const { user, error } = await getCurrentUser();
    if (error || !user) return false;

    const { data, error: roleError } = await supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (roleError || !data) return false;
    return data.role === "admin";
  } catch {
    return false;
  }
}
