import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ isAdmin: true, demo: true });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ isAdmin: false, reason: "not_logged_in" }, { status: 401 });
  }

  const { data: role, error } = await supabase
    .from("admin_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!role) {
    return NextResponse.json(
      { isAdmin: false, reason: "not_admin", email: user.email, uid: user.id, error: error?.message },
      { status: 403 }
    );
  }

  return NextResponse.json({ isAdmin: true, role: role.role, email: user.email });
}
