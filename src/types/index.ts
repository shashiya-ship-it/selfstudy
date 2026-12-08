
export type ThemeMode = "dark" | "light";

export type Subject = {
  id: string;
  user_id: string;
  name: string;
  description?: string | null;
  color: string;
  icon?: string | null;
  created_at: string;
  updated_at?: string;
};

export type StudyTask = {
  id: string;
  user_id: string;
  subject_id?: string | null;
  title: string;
  description?: string | null;
  due_date?: string | null;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "completed";
  created_at: string;
};

export type StudySession = {
  id: string;
  user_id: string;
  subject_id?: string | null;
  duration: number;
  session_date: string;
  notes?: string | null;
  created_at: string;
};

export type StudyGoal = {
  id: string;
  user_id: string;
  title: string;
  description?: string | null;
  target_value: number;
  current_value: number;
  deadline?: string | null;
  completed: boolean;
  created_at: string;
};

export type StudyNote = {
  id: string;
  user_id: string;
  subject_id?: string | null;
  title: string;
  content: string;
  created_at: string;
  updated_at?: string;
};

export type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  created_at: string;
};

export type UserSettings = {
  id: string;
  user_id: string;
  theme: ThemeMode;
  daily_study_goal: number;
  notifications_enabled: boolean;
  created_at: string;
  updated_at?: string;
};
