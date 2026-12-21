export type GameMode = "Solo" | "Duo" | "Squad";
export type TournamentStatus = "ongoing" | "upcoming" | "ended" | "cancelled" | "archived";
export type MatchStatus = "scheduled" | "room_released" | "live" | "under_review" | "completed" | "cancelled";
export type RedemptionStatus = "pending" | "approved" | "rejected" | "fulfilled";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type AdminRoleType = "super_admin" | "admin" | "moderator";

export interface Profile {
  id: string;
  full_name: string;
  username: string;
  email: string;
  avatar_url?: string;
  date_of_birth: string;
  guardian_consent: boolean;
  player_level: number;
  player_rank: string;
  total_points: number;
  matches_played: number;
  total_victories: number;
  total_kills: number;
  token_balance: number;
  lifetime_tokens_earned: number;
  total_tokens_redeemed: number;
  referral_code: string;
  is_restricted: boolean;
  created_at: string;
}

export interface Tournament {
  id: string;
  title: string;
  game: string;
  description: string;
  banner_url?: string;
  game_mode: GameMode;
  map_name: string;
  tournament_format: string;
  status: TournamentStatus;
  max_participants: number;
  registered_count: number;
  prize_pool_tokens: number;
  entry_fee_tokens: number;
  rules: string[];
  fair_play_guidelines: string[];
  disqualification_conditions: string[];
  rewards_distribution: { position: string; tokens: number; points: number }[];
  registration_deadline: string;
  start_time: string;
  result_announcement_date?: string;
  manual_approval: boolean;
  is_published: boolean;
}

export interface Match {
  id: string;
  tournament_id: string;
  tournament_name?: string;
  title: string;
  match_time: string;
  status: MatchStatus;
  instructions?: string;
  room_id?: string;
  room_password?: string;
  credentials_released: boolean;
}

export interface TokenTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: "credit" | "debit";
  category: string;
  description: string;
  status: "pending" | "completed" | "failed" | "reversed";
  created_at: string;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  category: "Gift Cards" | "Gaming Accessories" | "Digital Rewards" | "Other";
  image_url?: string;
  required_tokens: number;
  stock_quantity: number;
  is_active: boolean;
  is_real_money: boolean;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface Certificate {
  id: string;
  certificate_code: string;
  tournament_name: string;
  achievement_title: string;
  player_name: string;
  issued_at: string;
}

export interface SupportTicket {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: TicketStatus;
  created_at: string;
}
