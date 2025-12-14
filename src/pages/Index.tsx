import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import DashboardHeader from "@/components/DashboardHeader";
import StatsCard from "@/components/StatsCard";
import WorkoutForm from "@/components/WorkoutForm";
import WorkoutHistory from "@/components/WorkoutHistory";
import GoalSetting from "@/components/GoalSetting";
import { Skeleton } from "@/components/ui/skeleton";
import { Dumbbell, Flame, Clock, Calendar } from "lucide-react";
import { startOfWeek, endOfWeek, startOfDay, endOfDay, format } from "date-fns";

interface Profile {
  full_name: string | null;
  weekly_calorie_goal: number;
}

interface Workout {
  id: string;
  workout_type: string;
  duration_minutes: number;
  calories_burned: number;
  workout_date: string;
  notes: string | null;
  created_at: string;
}

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [todayStats, setTodayStats] = useState({ workouts: 0, calories: 0, duration: 0 });
  const [weeklyCalories, setWeeklyCalories] = useState(0);
  const navigate = useNavigate();

  const fetchData = useCallback(async (userId: string) => {
    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name, weekly_calorie_goal")
        .eq("user_id", userId)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData);
      }

      // Fetch all workouts for history (limit to recent 50)
      const { data: workoutsData } = await supabase
        .from("workouts")
        .select("*")
        .eq("user_id", userId)
        .order("workout_date", { ascending: false })
        .limit(50);

      if (workoutsData) {
        setWorkouts(workoutsData);
      }

      // Calculate today's stats
      const today = new Date();
      const todayStr = format(today, "yyyy-MM-dd");
      
      const todayWorkouts = workoutsData?.filter(w => w.workout_date === todayStr) || [];
      setTodayStats({
        workouts: todayWorkouts.length,
        calories: todayWorkouts.reduce((sum, w) => sum + w.calories_burned, 0),
        duration: todayWorkouts.reduce((sum, w) => sum + w.duration_minutes, 0),
      });

      // Calculate weekly calories
      const weekStart = startOfWeek(today, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
      const weekStartStr = format(weekStart, "yyyy-MM-dd");
      const weekEndStr = format(weekEnd, "yyyy-MM-dd");

      const weekWorkouts = workoutsData?.filter(w => 
        w.workout_date >= weekStartStr && w.workout_date <= weekEndStr
      ) || [];
      setWeeklyCalories(weekWorkouts.reduce((sum, w) => sum + w.calories_burned, 0));

    } catch (error) {
      // Error handled silently - data will remain in previous state
    }
  }, []);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session) {
          navigate("/auth");
        } else if (session?.user) {
          // Defer Supabase calls with setTimeout
          setTimeout(() => {
            fetchData(session.user.id);
          }, 0);
        }
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      } else if (session?.user) {
        fetchData(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate, fetchData]);

  const handleDataRefresh = () => {
    if (user) {
      fetchData(user.id);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-16 w-full mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={profile?.full_name || undefined} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {profile?.full_name?.split(" ")[0] || "Athlete"}! 💪
          </h2>
          <p className="text-muted-foreground">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <StatsCard
            title="Today's Workouts"
            value={todayStats.workouts}
            subtitle="completed"
            icon={Dumbbell}
            variant="primary"
          />
          <StatsCard
            title="Calories Burned"
            value={todayStats.calories.toLocaleString()}
            subtitle="today"
            icon={Flame}
            variant="accent"
          />
          <StatsCard
            title="Active Time"
            value={`${todayStats.duration}`}
            subtitle="minutes today"
            icon={Clock}
            variant="success"
          />
          <StatsCard
            title="Weekly Calories"
            value={weeklyCalories.toLocaleString()}
            subtitle={`of ${profile?.weekly_calorie_goal?.toLocaleString() || 3500} goal`}
            icon={Calendar}
            variant="default"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-6">
            <WorkoutForm userId={user.id} onWorkoutAdded={handleDataRefresh} />
            <WorkoutHistory workouts={workouts} onWorkoutDeleted={handleDataRefresh} />
          </div>
          <div>
            <GoalSetting
              userId={user.id}
              currentGoal={profile?.weekly_calorie_goal || 3500}
              weeklyCalories={weeklyCalories}
              onGoalUpdated={handleDataRefresh}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
