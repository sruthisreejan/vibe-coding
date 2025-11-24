import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { getTodayString, getWeekDates, getDayOfWeek } from "@/lib/date-utils";
import type { Habit, HabitCheck } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

export default function Habits() {
  const [newHabitName, setNewHabitName] = useState("");
  const { toast } = useToast();
  const today = getTodayString();
  const weekDates = getWeekDates();

  const { data: habits = [], isLoading: habitsLoading } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: todayChecks = [], isLoading: checksLoading } = useQuery<HabitCheck[]>({
    queryKey: ["/api/habit-checks", today],
  });

  const { data: weekChecks = [] } = useQuery<HabitCheck[]>({
    queryKey: ["/api/habit-checks/week"],
  });

  const { data: allChecks = [] } = useQuery<HabitCheck[]>({
    queryKey: ["/api/habit-checks/all"],
  });

  const createHabitMutation = useMutation({
    mutationFn: async (name: string) => {
      return await apiRequest("POST", "/api/habits", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      setNewHabitName("");
      toast({
        title: "Habit Created",
        description: "Your new habit has been added.",
      });
    },
  });

  const deleteHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return await apiRequest("DELETE", `/api/habits/${habitId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/habit-checks"], exact: false });
      toast({
        title: "Habit Deleted",
        description: "The habit has been removed.",
      });
    },
  });

  const toggleCheckMutation = useMutation({
    mutationFn: async ({ habitId, completed }: { habitId: string; completed: boolean }) => {
      return await apiRequest("POST", "/api/habit-checks/toggle", {
        habitId,
        date: today,
        completed,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habit-checks"], exact: false });
    },
  });

  const handleCreateHabit = () => {
    if (!newHabitName.trim()) {
      toast({
        title: "Empty Name",
        description: "Please enter a habit name.",
        variant: "destructive",
      });
      return;
    }
    createHabitMutation.mutate(newHabitName);
  };

  const isHabitChecked = (habitId: string): boolean => {
    const check = todayChecks.find((c) => c.habitId === habitId);
    return check?.completed ?? false;
  };

  const getWeekCheckStatus = (habitId: string, date: string): boolean => {
    const check = weekChecks.find((c) => c.habitId === habitId && c.date === date);
    return check?.completed ?? false;
  };

  const calculateStreak = (habitId: string): number => {
    const sortedChecks = allChecks
      .filter((c) => c.habitId === habitId && c.completed)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    if (sortedChecks.length === 0) return 0;
    
    let streak = 0;
    const todayDate = getTodayString();
    let currentDate = todayDate;
    
    for (const check of sortedChecks) {
      if (check.date === currentDate) {
        streak++;
        const date = new Date(currentDate);
        date.setDate(date.getDate() - 1);
        currentDate = date.toISOString().split('T')[0];
      } else {
        break;
      }
    }
    
    return streak;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <h1 className="text-3xl font-semibold">Habits</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Add New Habit</CardTitle>
            <CardDescription>Create a habit you want to track daily</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="e.g., Exercise, Read 10 pages, Drink 2L water"
                onKeyDown={(e) => e.key === "Enter" && handleCreateHabit()}
                data-testid="input-habit-name"
              />
              <Button
                onClick={handleCreateHabit}
                disabled={createHabitMutation.isPending}
                className="gap-2"
                data-testid="button-add-habit"
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h2 className="text-xl font-medium">Today's Habits</h2>
          {habitsLoading || checksLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : habits.length === 0 ? (
            <Card className="p-8">
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">No habits yet. Create one to get started!</p>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => {
                const checked = isHabitChecked(habit.id);
                const streak = calculateStreak(habit.id);
                return (
                  <Card key={habit.id} className="hover-elevate" data-testid={`card-habit-${habit.id}`}>
                    <CardContent className="py-4 px-6">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1">
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(checked) =>
                              toggleCheckMutation.mutate({
                                habitId: habit.id,
                                completed: checked as boolean,
                              })
                            }
                            className="w-6 h-6"
                            data-testid={`checkbox-habit-${habit.id}`}
                          />
                          <div className="flex-1">
                            <p className={`font-medium ${checked ? "line-through text-muted-foreground" : ""}`}>
                              {habit.name}
                            </p>
                            {streak > 0 && (
                              <p className="text-sm text-muted-foreground mt-1">
                                🔥 {streak} day streak
                              </p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteHabitMutation.mutate(habit.id)}
                          data-testid={`button-delete-${habit.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {habits.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-medium">Weekly Progress</h2>
            <Card>
              <CardContent className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-sm">Habit</th>
                        {weekDates.map((date) => (
                          <th key={date} className="py-3 px-2 font-medium text-sm text-center min-w-[3rem]">
                            {getDayOfWeek(date)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {habits.map((habit, index) => (
                        <tr
                          key={habit.id}
                          className={index % 2 === 0 ? "bg-muted/30" : ""}
                          data-testid={`row-habit-${habit.id}`}
                        >
                          <td className="py-3 px-4 font-medium text-sm">{habit.name}</td>
                          {weekDates.map((date) => {
                            const isChecked = getWeekCheckStatus(habit.id, date);
                            return (
                              <td key={date} className="py-3 px-2 text-center">
                                {isChecked ? (
                                  <div className="flex justify-center">
                                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                      <Check className="w-4 h-4 text-primary-foreground" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex justify-center">
                                    <div className="w-6 h-6 rounded-full border-2 border-muted" />
                                  </div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
