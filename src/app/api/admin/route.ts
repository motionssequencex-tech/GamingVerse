import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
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

    const { data: role } = await supabase
      .from("admin_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!role || !["super_admin", "admin"].includes(role.role)) {
      return NextResponse.json({ error: "Forbidden: Admin access required." }, { status: 403 });
    }

    const { targetUsername, amount, reason } = await request.json();
    const numericAmount = Number(amount);
    if (!targetUsername || !numericAmount || !reason) {
      return NextResponse.json(
        { error: "Username, non-zero amount, and reason are required." },
        { status: 400 }
      );
    }

    const cleanUsername = String(targetUsername).replace(/^@/, "").trim();
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const adminClient = createClient(url, serviceKey);

    const { data: profile, error: pErr } = await adminClient
      .from("profiles")
      .select("id, username, token_balance, lifetime_tokens_earned")
      .or(`username.ilike.${cleanUsername},email.ilike.${cleanUsername}`)
      .maybeSingle();

    if (pErr || !profile) {
      return NextResponse.json({ error: `Player '${cleanUsername}' not found.` }, { status: 404 });
    }

    const newBalance = Math.max(0, (profile.token_balance || 0) + numericAmount);
    const newLifetime =
      numericAmount > 0
        ? (profile.lifetime_tokens_earned || 0) + numericAmount
        : profile.lifetime_tokens_earned || 0;

    await adminClient
      .from("profiles")
      .update({
        token_balance: newBalance,
        lifetime_tokens_earned: newLifetime,
      })
      .eq("id", profile.id);

    await adminClient.from("token_transactions").insert({
      user_id: profile.id,
      amount: Math.abs(numericAmount),
      type: numericAmount >= 0 ? "credit" : "debit",
      category: "admin_adjustment",
      description: reason,
      status: "completed",
      created_by: user.id,
    });

    await adminClient.from("audit_logs").insert({
      actor_id: user.id,
      action: numericAmount >= 0 ? "admin_award_tokens" : "admin_deduct_tokens",
      target_table: "profiles",
      target_id: profile.id,
      reason,
      metadata: { amount: numericAmount, new_balance: newBalance },
    });

    return NextResponse.json({
      success: true,
      username: profile.username,
      newBalance,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
