import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { tournamentId, teamName, inGameId } = await request.json();
    if (!tournamentId) {
      return NextResponse.json({ error: "Tournament ID is required." }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({
        success: true,
        demo: true,
        message: "Registered successfully (Demo Mode).",
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in to register." }, { status: 401 });
    }

    // Check tournament exists & has slots
    const { data: tournament, error: tErr } = await supabase
      .from("tournaments")
      .select("id, max_participants, registered_count, status, registration_deadline")
      .eq("id", tournamentId)
      .single();

    if (tErr || !tournament) {
      return NextResponse.json({ error: "Tournament not found." }, { status: 404 });
    }
    if (tournament.status === "ended" || tournament.status === "cancelled") {
      return NextResponse.json({ error: "Registration is closed." }, { status: 400 });
    }
    if (tournament.registered_count >= tournament.max_participants) {
      return NextResponse.json({ error: "Tournament slots are full." }, { status: 400 });
    }

    // Prevent duplicate registration
    const { data: existing } = await supabase
      .from("tournament_registrations")
      .select("id")
      .eq("tournament_id", tournamentId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: "You are already registered." }, { status: 409 });
    }

    const { error: regErr } = await supabase.from("tournament_registrations").insert({
      tournament_id: tournamentId,
      user_id: user.id,
      team_name: teamName || null,
      in_game_id: inGameId || null,
      status: "approved",
    });

    if (regErr) {
      return NextResponse.json({ error: regErr.message }, { status: 500 });
    }

    await supabase
      .from("tournaments")
      .update({ registered_count: tournament.registered_count + 1 })
      .eq("id", tournamentId);

    return NextResponse.json({ success: true, message: "Successfully registered!" });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
