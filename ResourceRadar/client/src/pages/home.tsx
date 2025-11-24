import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { BookOpen, CheckCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReminderBanner } from "@/components/reminder-banner";
import { formatDisplayDate, getTodayString } from "@/lib/date-utils";
import type { JournalEntry, HabitCheck } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [, setLocation] = useLocation();
  const today = getTodayString();
  
  const { data: journalEntry, isLoading: journalLoading } = useQuery<JournalEntry | null>({
    queryKey: ["/api/journal", today],
  });

  const { data: todayChecks = [], isLoading: habitsLoading } = useQuery<HabitCheck[]>({
    queryKey: ["/api/habit-checks", today],
  });

  const { data: allHabits = [] } = useQuery({
    queryKey: ["/api/habits"],
  });

  const totalHabits = allHabits.length;
  const completedHabits = todayChecks.filter(check => check.completed).length;
  const hasWrittenToday = Boolean(journalEntry?.content);
  const hasIncompleteHabits = completedHabits < totalHabits && totalHabits > 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-semibold text-foreground">Welcome back</h1>
              <p className="text-muted-foreground">{formatDisplayDate(today)}</p>
            </div>
          </div>

          {!hasWrittenToday && (
            <ReminderBanner
              message="You haven't written your journal entry today!"
              actionLabel="Write Now"
              onAction={() => setLocation('/journal')}
            />
          )}

          {hasIncompleteHabits && hasWrittenToday && (
            <ReminderBanner
              message={`You have ${totalHabits - completedHabits} habit${totalHabits - completedHabits > 1 ? 's' : ''} left to complete today!`}
              actionLabel="Check Habits"
              onAction={() => setLocation('/habits')}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover-elevate">
            <CardHeader className="space-y-1">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-medium flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Journal
                </CardTitle>
                {hasWrittenToday && (
                  <div className="w-2 h-2 rounded-full bg-primary" data-testid="status-journal-complete" />
                )}
              </div>
              <CardDescription>
                {hasWrittenToday ? "Entry written today" : "No entry yet today"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {journalLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : hasWrittenToday ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-3 font-serif">
                    {journalEntry?.content}
                  </p>
                  <Link href="/journal">
                    <Button variant="outline" className="w-full" data-testid="button-view-entry">
                      View Entry
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link href="/journal">
                  <Button className="w-full" data-testid="button-write-entry">
                    Write Today's Entry
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="space-y-1">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-medium flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  Habits
                </CardTitle>
                {totalHabits > 0 && (
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-habits-progress">
                    {completedHabits}/{totalHabits}
                  </div>
                )}
              </div>
              <CardDescription>
                {totalHabits === 0 
                  ? "No habits created yet" 
                  : `${completedHabits} of ${totalHabits} completed today`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {habitsLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : totalHabits === 0 ? (
                <Link href="/habits">
                  <Button className="w-full" data-testid="button-create-habits">
                    Create Your First Habit
                  </Button>
                </Link>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-center py-6">
                    <div className="relative w-24 h-24">
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="44"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-muted"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="44"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 44}`}
                          strokeDashoffset={`${2 * Math.PI * 44 * (1 - completedHabits / totalHabits)}`}
                          className="text-primary transition-all duration-300"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-semibold">
                          {totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link href="/habits">
                    <Button variant="outline" className="w-full" data-testid="button-check-habits">
                      {completedHabits === totalHabits ? "View Habits" : "Complete Habits"}
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/journal/history">
            <Card className="hover-elevate cursor-pointer" data-testid="card-journal-history">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium">Journal History</CardTitle>
                <CardDescription className="text-sm">View all your past entries</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link href="/habits">
            <Card className="hover-elevate cursor-pointer" data-testid="card-weekly-progress">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-medium">Weekly Progress</CardTitle>
                <CardDescription className="text-sm">See your habit streaks</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
