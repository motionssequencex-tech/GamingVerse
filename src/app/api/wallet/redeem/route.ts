import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { rewardId } = await request.json();
    if (!rewardId) {
      return NextResponse.json({ error: "Reward ID is required." }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({
        success: true,
        demo: true,
        message: "Redemption request submitted (Demo Mode).",
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data: reward, error: rErr } = await supabase
      .from("rewards")
      .select("id, required_tokens, stock_quantity, is_active, name")
      .eq("id", rewardId)
      .single();

    if (rErr || !reward || !reward.is_active) {
      return NextResponse.json({ error: "Reward unavailable." }, { status: 404 });
    }
    if (reward.stock_quantity <= 0) {
      return NextResponse.json({ error: "Out of stock." }, { status: 400 });
    }

    const { data: profile, error: pErr } = await supabase
      .from("profiles")
      .select("token_balance, total_tokens_redeemed")
      .eq("id", user.id)
      .single();

    if (pErr || !profile) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }
    if (profile.token_balance < reward.required_tokens) {
      return NextResponse.json({ error: "Insufficient tokens." }, { status: 400 });
    }

    // Record redemption request
    const { error: reqErr } = await supabase.from("redemption_requests").insert({
      user_id: user.id,
      reward_id: reward.id,
      tokens_spent: reward.required_tokens,
      status: "pending",
    });

    if (reqErr) {
      return NextResponse.json({ error: reqErr.message }, { status: 500 });
    }

    // Deduct balance & log transaction
    await supabase
      .from("profiles")
      .update({
        token_balance: profile.token_balance - reward.required_tokens,
        total_tokens_redeemed: profile.total_tokens_redeemed + reward.required_tokens,
      })
      .eq("id", user.id);

    await supabase.from("token_transactions").insert({
      user_id: user.id,
      amount: reward.required_tokens,
      type: "debit",
      category: "reward_redemption",
      description: `Reward Redemption: ${reward.name}`,
      status: "pending",
    });

    return NextResponse.json({
      success: true,
      message: "Redemption request submitted and pending admin review.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
