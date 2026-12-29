import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    // Verify admin role server-side
    const { data: role } = await supabase
      .from("admin_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!role || !["super_admin", "admin"].includes(role.role)) {
      return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { data, error } = await supabase
      .from("tournaments")
      .insert({
        title: body.title,
        game: body.game,
        description: body.description || "",
        banner_url: body.banner_url || "/images/tournament-freefire.png",
        game_mode: body.game_mode || "Solo",
        map_name: body.map_name || "Bermuda",
        status: body.status || "ongoing",
        max_participants: Number(body.max_participants) || 48,
        prize_pool_tokens: Number(body.prize_pool_tokens) || 0,
        registration_deadline: body.registration_deadline || new Date().toISOString(),
        start_time: body.start_time || new Date().toISOString(),
        is_published: true,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, tournament: data });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
