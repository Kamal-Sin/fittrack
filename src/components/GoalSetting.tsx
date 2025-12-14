import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { Target, Loader2, TrendingUp } from "lucide-react";

interface GoalSettingProps {
  userId: string;
  currentGoal: number;
  weeklyCalories: number;
  onGoalUpdated: () => void;
}

const GoalSetting = ({ userId, currentGoal, weeklyCalories, onGoalUpdated }: GoalSettingProps) => {
  const [loading, setLoading] = useState(false);
  const [newGoal, setNewGoal] = useState(currentGoal.toString());
  const [isEditing, setIsEditing] = useState(false);

  const progress = currentGoal > 0 ? Math.min((weeklyCalories / currentGoal) * 100, 100) : 0;
  const isGoalMet = weeklyCalories >= currentGoal;

  const handleSaveGoal = async () => {
    const goalNum = parseInt(newGoal);
    
    if (!goalNum || goalNum < 100 || goalNum > 50000) {
      toast({
        title: "Invalid Goal",
        description: "Please enter a goal between 100 and 50,000 calories.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ weekly_calorie_goal: goalNum })
        .eq("user_id", userId);

      if (error) throw error;

      toast({
        title: "Goal Updated!",
        description: `Your new weekly goal is ${goalNum.toLocaleString()} calories.`,
      });
      setIsEditing(false);
      onGoalUpdated();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update goal. Please try again.",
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
          <Target className="w-5 h-5 text-primary" />
          Weekly Calorie Goal
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress this week</span>
            <span className="font-semibold text-foreground">
              {weeklyCalories.toLocaleString()} / {currentGoal.toLocaleString()} cal
            </span>
          </div>
          <Progress 
            value={progress} 
            className="h-3"
          />
          {isGoalMet && (
            <div className="flex items-center gap-2 text-sm text-success font-medium">
              <TrendingUp className="w-4 h-4" />
              Congratulations! You've reached your weekly goal!
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newGoal">New Weekly Goal (calories)</Label>
              <Input
                id="newGoal"
                type="number"
                placeholder="3500"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                min="100"
                max="50000"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSaveGoal}
                disabled={loading}
                className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Goal"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setNewGoal(currentGoal.toString());
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={() => setIsEditing(true)}
            className="w-full"
          >
            <Target className="mr-2 h-4 w-4" />
            Update Goal
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default GoalSetting;
