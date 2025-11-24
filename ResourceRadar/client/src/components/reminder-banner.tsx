import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface ReminderBannerProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ReminderBanner({ message, actionLabel, onAction }: ReminderBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-accent border border-accent-border rounded-lg p-4 flex items-center justify-between gap-4" data-testid="reminder-banner">
      <div className="flex items-center gap-3 flex-1">
        <AlertCircle className="w-5 h-5 text-accent-foreground flex-shrink-0" />
        <p className="text-sm font-medium text-accent-foreground">{message}</p>
      </div>
      <div className="flex items-center gap-2">
        {actionLabel && onAction && (
          <Button 
            size="sm" 
            onClick={onAction}
            data-testid="button-reminder-action"
          >
            {actionLabel}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setDismissed(true)}
          data-testid="button-dismiss-reminder"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
