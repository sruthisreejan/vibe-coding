import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Calendar, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatDisplayDate } from "@/lib/date-utils";
import type { JournalEntry } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function JournalHistory() {
  const { data: entries = [], isLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/journal">
              <Button variant="outline" size="icon" data-testid="button-back">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-semibold">Journal History</h1>
          </div>
          <Link href="/journal">
            <Button size="sm" data-testid="button-write-new">
              Write New Entry
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-medium">No Entries Yet</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Start writing your first journal entry to see it here.
                </p>
              </div>
              <Link href="/journal">
                <Button data-testid="button-start-writing">
                  Start Writing
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'} total
            </p>
            <div className="space-y-4">
              {entries.map((entry) => (
                <Link key={entry.id} href={`/journal?date=${entry.date}`}>
                  <Card 
                    className="hover-elevate cursor-pointer transition-all" 
                    data-testid={`card-entry-${entry.date}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDisplayDate(entry.date)}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-base font-serif leading-relaxed line-clamp-3">
                        {entry.content}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
