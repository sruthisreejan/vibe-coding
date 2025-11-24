import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Calendar, Save, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { formatDisplayDate, getTodayString, getPreviousDay, getNextDay, isToday } from "@/lib/date-utils";
import { useLocation } from "wouter";
import type { JournalEntry, InsertJournalEntry } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Journal() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1]);
  const dateFromUrl = urlParams.get('date') || getTodayString();
  
  const [selectedDate, setSelectedDate] = useState(dateFromUrl);
  const [content, setContent] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const { toast } = useToast();
  
  useEffect(() => {
    setSelectedDate(dateFromUrl);
  }, [dateFromUrl]);

  const { data: entry, isLoading } = useQuery<JournalEntry | null>({
    queryKey: ["/api/journal", selectedDate],
  });

  useEffect(() => {
    if (entry) {
      setContent(entry.content);
      setHasUnsavedChanges(false);
    } else {
      setContent("");
      setHasUnsavedChanges(false);
    }
  }, [entry, selectedDate]);

  const saveMutation = useMutation({
    mutationFn: async (data: InsertJournalEntry) => {
      return await apiRequest("POST", "/api/journal", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      queryClient.invalidateQueries({ queryKey: ["/api/journal", selectedDate] });
      toast({
        title: "Saved",
        description: "Your journal entry has been saved.",
      });
      setHasUnsavedChanges(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save journal entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!content.trim()) {
      toast({
        title: "Empty Entry",
        description: "Please write something before saving.",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate({ date: selectedDate, content });
  };

  const handleContentChange = (value: string) => {
    setContent(value);
    setHasUnsavedChanges(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold">Journal</h1>
          <Link href="/journal/history">
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-view-history">
              <History className="w-4 h-4" />
              History
            </Button>
          </Link>
        </div>

        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSelectedDate(getPreviousDay(selectedDate))}
              data-testid="button-previous-day"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="flex items-center gap-2 flex-1 justify-center">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <span className="text-lg font-medium" data-testid="text-selected-date">
                {formatDisplayDate(selectedDate)}
              </span>
              {isToday(selectedDate) && (
                <span className="text-xs px-2 py-1 bg-primary text-primary-foreground rounded-md">
                  Today
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isToday(selectedDate) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedDate(getTodayString())}
                  data-testid="button-today"
                >
                  Today
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSelectedDate(getNextDay(selectedDate))}
                data-testid="button-next-day"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {isLoading ? (
            <Skeleton className="h-[400px] w-full" />
          ) : (
            <div className="space-y-4">
              <Textarea
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="What's on your mind today? Write about your thoughts, feelings, experiences..."
                className="min-h-[400px] text-lg font-serif leading-relaxed resize-none"
                data-testid="input-journal-content"
              />
              
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {hasUnsavedChanges && (
                    <span className="text-accent-foreground" data-testid="text-unsaved-changes">
                      Unsaved changes
                    </span>
                  )}
                </div>
                <Button
                  onClick={handleSave}
                  disabled={saveMutation.isPending || !hasUnsavedChanges}
                  className="gap-2"
                  data-testid="button-save-entry"
                >
                  <Save className="w-4 h-4" />
                  {saveMutation.isPending ? "Saving..." : "Save Entry"}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
