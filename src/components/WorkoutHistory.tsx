import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { History, Trash2, Flame, Clock } from "lucide-react";
import { format } from "date-fns";

interface Workout {
  id: string;
  workout_type: string;
  duration_minutes: number;
  calories_burned: number;
  workout_date: string;
  notes: string | null;
  created_at: string;
}

interface WorkoutHistoryProps {
  workouts: Workout[];
  onWorkoutDeleted: () => void;
}

const WorkoutHistory = ({ workouts, onWorkoutDeleted }: WorkoutHistoryProps) => {
  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("workouts").delete().eq("id", id);
      if (error) throw error;

      toast({
        title: "Workout Deleted",
        description: "The workout has been removed from your history.",
      });
      onWorkoutDeleted();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete workout. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="bg-gradient-card border-0 shadow-md">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Workout History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {workouts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-medium">No workouts yet</p>
            <p className="text-sm">Start logging your workouts to see them here!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Duration
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <Flame className="w-4 h-4" />
                      Calories
                    </div>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">Notes</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workouts.map((workout) => (
                  <TableRow key={workout.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {format(new Date(workout.workout_date), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {workout.workout_type}
                      </span>
                    </TableCell>
                    <TableCell>{workout.duration_minutes} min</TableCell>
                    <TableCell className="text-accent font-semibold">
                      {workout.calories_burned}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-sm max-w-[200px] truncate">
                      {workout.notes || "—"}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(workout.id)}
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkoutHistory;
