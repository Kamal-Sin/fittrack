import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Plus, Loader2 } from "lucide-react";

const workoutTypes = [
  "Running",
  "Cycling",
  "Swimming",
  "Weight Training",
  "Yoga",
  "HIIT",
  "Walking",
  "Cardio",
  "Sports",
  "Other",
];

interface WorkoutFormProps {
  userId: string;
  onWorkoutAdded: () => void;
}

const WorkoutForm = ({ userId, onWorkoutAdded }: WorkoutFormProps) => {
  const [loading, setLoading] = useState(false);
  const [workoutType, setWorkoutType] = useState("");
  const [duration, setDuration] = useState("");
  const [calories, setCalories] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!workoutType || !duration || !calories) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const durationNum = parseInt(duration);
    const caloriesNum = parseInt(calories);

    if (durationNum <= 0 || durationNum > 600) {
      toast({
        title: "Invalid Duration",
        description: "Duration must be between 1 and 600 minutes.",
        variant: "destructive",
      });
      return;
    }

    if (caloriesNum <= 0 || caloriesNum > 5000) {
      toast({
        title: "Invalid Calories",
        description: "Calories must be between 1 and 5000.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from("workouts").insert({
        user_id: userId,
        workout_type: workoutType,
        duration_minutes: durationNum,
        calories_burned: caloriesNum,
        notes: notes.trim() || null,
      });

      if (error) throw error;

      toast({
        title: "Workout Logged!",
        description: `Great job! You burned ${caloriesNum} calories.`,
      });

      // Reset form
      setWorkoutType("");
      setDuration("");
      setCalories("");
      setNotes("");
      onWorkoutAdded();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to log workout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-gradient-card border-0 shadow-md">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" />
          Log Workout
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workoutType">Workout Type *</Label>
              <Select value={workoutType} onValueChange={setWorkoutType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {workoutTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (mins) *</Label>
              <Input
                id="duration"
                type="number"
                placeholder="30"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="1"
                max="600"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="calories">Calories Burned *</Label>
              <Input
                id="calories"
                type="number"
                placeholder="200"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                min="1"
                max="5000"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="How did your workout go?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              className="resize-none"
              rows={2}
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-primary hover:opacity-90 transition-opacity text-primary-foreground font-semibold"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Log Workout
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default WorkoutForm;
