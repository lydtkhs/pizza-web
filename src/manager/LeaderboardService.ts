import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

const supabase = createClient(supabaseUrl, supabaseKey);

export interface LeaderboardEntry {
  id?: number;
  player_name: string;
  score: number;
  correct_orders: number;
  wrong_orders: number;
  created_at?: string;
}

export async function submitScore(entry: Omit<LeaderboardEntry, "id" | "created_at">): Promise<boolean> {
  const { error } = await supabase.from("leaderboard").insert([entry]);
  if (error) {
    console.error("Skor kaydedilemedi:", error);
    return false;
  }
  return true;
}

export async function fetchTopScores(limit: number = 10): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase
    .from("leaderboard")
    .select("player_name, score, correct_orders, wrong_orders, created_at")
    .order("score", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Leaderboard alınamadı:", error);
    return [];
  }
  return data ?? [];
}