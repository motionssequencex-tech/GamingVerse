import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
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

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return NextResponse.json({ isAdmin: false, reason: "missing_service_key" }, { status: 500 });
  }

  const adminClient = createClient(url, serviceKey);
  const { data: role } = await adminClient
    .from("admin_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!role) {
    return NextResponse.json({ isAdmin: false, reason: "not_admin", email: user.email }, { status: 403 });
  }

  return NextResponse.json({ isAdmin: true, role: role.role, email: user.email });
}
