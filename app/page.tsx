
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/landing/Hero";
import DashboardContent from "@/components/dashboard/DashboardContent";

import { useTheme } from "@/hooks/useTheme";
import { createClient } from "@/lib/supabase/client";

type Subject = {
  id: string;
  name: string;
};

type StudySession = {
  id: string;
  duration_minutes: number;
  studied_at: string;
  created_at: string;
  subject_id: string | null;
};

type StudyTask = {
  id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
};

type DashboardData = {
  studyHours: number;
  completedTasks: number;
  subjects: number;
  streak: number;
  weeklyData: { day: string; value: number }[];
  weeklyMinutes: number;
  recentActivity: {
    id: string;
    subject: string;
    duration: number;
    date: string;
  }[];
  upcomingTasks: {
    id: string;
    title: string;
    dueDate: string;
  }[];
};

const emptyDashboard: DashboardData = {
  studyHours: 0,
  completedTasks: 0,
  subjects: 0,
  streak: 0,
  weeklyData: [
    { day: "Mon", value: 0 },
    { day: "Tue", value: 0 },
    { day: "Wed", value: 0 },
    { day: "Thu", value: 0 },
    { day: "Fri", value: 0 },
    { day: "Sat", value: 0 },
    { day: "Sun", value: 0 },
  ],
  weeklyMinutes: 0,
  recentActivity: [],
  upcomingTasks: [],
};

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function calculateStreak(sessions: StudySession[]) {
  const studiedDates = new Set(
    sessions.map((session) => session.studied_at)
  );

  const today = new Date();
  const todayString = getLocalDate(today);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let currentDate = studiedDates.has(todayString)
    ? today
    : studiedDates.has(getLocalDate(yesterday))
      ? yesterday
      : null;

  if (!currentDate) return 0;

  let streak = 0;

  while (currentDate && studiedDates.has(getLocalDate(currentDate))) {
    streak++;

    const previousDate: Date = new Date(currentDate);
previousDate.setDate(previousDate.getDate() - 1);
currentDate = previousDate;
  }

  return streak;
}

function getWeeklyData(sessions: StudySession[]) {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return days.map((day, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    const dateString = getLocalDate(date);

    const minutes = sessions
      .filter((session) => session.studied_at === dateString)
      .reduce(
        (sum, session) => sum + (session.duration_minutes || 0),
        0
      );

    return {
      day,
      value: minutes,
    };
  });
}

export default function Home() {
  const { dark, toggleTheme, mounted } = useTheme();
  const router = useRouter();

  const [supabase] = useState(() => createClient());

  const [showDashboard, setShowDashboard] = useState(false);
  const [name, setName] = useState("Student");
  const [authChecked, setAuthChecked] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [dashboard, setDashboard] =
    useState<DashboardData>(emptyDashboard);

  // LOAD USER DASHBOARD DATA
  const loadDashboardData = useCallback(
    async (userId: string) => {
      setLoadingData(true);

      try {
        const [
          subjectsResult,
          sessionsResult,
          tasksResult,
        ] = await Promise.all([
          supabase
            .from("subjects")
            .select("id, name")
            .eq("user_id", userId),

          supabase
            .from("study_sessions")
            .select(
              "id, duration_minutes, studied_at, created_at, subject_id"
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false }),

          supabase
            .from("tasks")
            .select("id, title, due_date, completed")
            .eq("user_id", userId)
            .eq("completed", false)
            .not("due_date", "is", null)
            .order("due_date", { ascending: true })
            .limit(5),
        ]);

        if (subjectsResult.error) throw subjectsResult.error;
        if (sessionsResult.error) throw sessionsResult.error;
        if (tasksResult.error) throw tasksResult.error;

        const subjects = (subjectsResult.data || []) as Subject[];
        const sessions = (sessionsResult.data || []) as StudySession[];
        const tasks = (tasksResult.data || []) as StudyTask[];

        // COMPLETED TASK COUNT
        const completedResult = await supabase
          .from("tasks")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("completed", true);

        if (completedResult.error) throw completedResult.error;

        // TOTAL STUDY TIME
        const totalMinutes = sessions.reduce(
          (sum, session) =>
            sum + (session.duration_minutes || 0),
          0
        );

        // SUBJECT LOOKUP
        const subjectMap = new Map(
          subjects.map((subject) => [
            subject.id,
            subject.name,
          ])
        );

        // RECENT ACTIVITY
        const recentActivity = sessions.slice(0, 5).map((session) => ({
          id: session.id,
          subject: session.subject_id
            ? subjectMap.get(session.subject_id) || "Study Session"
            : "General Study",
          duration: session.duration_minutes,
          date: session.studied_at,
        }));

        // WEEKLY ACTIVITY
        const weeklyData = getWeeklyData(sessions);

        const weeklyMinutes = weeklyData.reduce(
          (sum, item) => sum + item.value,
          0
        );

        // UPCOMING TASKS
        const upcomingTasks = tasks.map((task) => ({
          id: task.id,
          title: task.title,
          dueDate: task.due_date || "",
        }));

        setDashboard({
          studyHours: Number((totalMinutes / 60).toFixed(1)),
          completedTasks: completedResult.count || 0,
          subjects: subjects.length,
          streak: calculateStreak(sessions),
          weeklyData,
          weeklyMinutes,
          recentActivity,
          upcomingTasks,
        });
      } catch (error) {
        console.error("Dashboard data error:", error);
      } finally {
        setLoadingData(false);
      }
    },
    [supabase]
  );

  // CHECK LOGIN AND USER DETAILS
  useEffect(() => {
    let active = true;

    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user) {
        const fullName = user.user_metadata?.full_name;

        setName(
          typeof fullName === "string" && fullName.trim()
            ? fullName.trim()
            : user.email?.split("@")[0] || "Student"
        );
      }

      setAuthChecked(true);
    };

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (session?.user) {
        const fullName = session.user.user_metadata?.full_name;

        setName(
          typeof fullName === "string" && fullName.trim()
            ? fullName.trim()
            : session.user.email?.split("@")[0] || "Student"
        );
      } else {
        setName("Student");
        setShowDashboard(false);
        setDashboard(emptyDashboard);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // HANDLE HOME / DASHBOARD VIEW
  useEffect(() => {
    const updateView = () => {
      setShowDashboard(
        window.location.hash === "#dashboard"
      );
    };

    updateView();

    window.addEventListener("hashchange", updateView);

    return () => {
      window.removeEventListener("hashchange", updateView);
    };
  }, []);

  // LOAD DASHBOARD DATA
  useEffect(() => {
    if (!showDashboard || !authChecked) return;

    let active = true;

    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.push("/login");
        return;
      }

      await loadDashboardData(user.id);
    };

    load();

    return () => {
      active = false;
    };
  }, [
    showDashboard,
    authChecked,
    supabase,
    router,
    loadDashboardData,
  ]);

  // THEME LOADING
  if (!mounted || !authChecked) {
    return (
      <div
        className={`min-h-screen transition-colors duration-300 ${
          dark ? "bg-[#050B18]" : "bg-slate-50"
        }`}
      />
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        dark
          ? "bg-[#050B18] text-white"
          : "bg-white text-slate-900"
      }`}
    >
      <Navbar
        dark={dark}
        onThemeToggle={toggleTheme}
      />

      {/* HOME VIEW */}
      {!showDashboard && (
        <main>
          <Hero dark={dark} />
        </main>
      )}

      {/* DASHBOARD VIEW */}
      {showDashboard && (
        <div className="pt-20">
          <DashboardContent
            userName={name}
            studyHours={dashboard.studyHours}
            completedTasks={dashboard.completedTasks}
            subjects={dashboard.subjects}
            streak={dashboard.streak}
            weeklyData={dashboard.weeklyData}
            weeklyMinutes={dashboard.weeklyMinutes}
            recentActivities={dashboard.recentActivity}
            upcomingTasks={dashboard.upcomingTasks}
            loading={loadingData}
            dark={dark}
          />
        </div>
      )}

      <Footer dark={dark} />
    </div>
  );
}
