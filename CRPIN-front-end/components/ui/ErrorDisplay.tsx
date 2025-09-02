// components/ui/ErrorDisplay.tsx
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorDisplay({ message, onRetry }: ErrorDisplayProps) {
  return (
    <Card className="p-4 bg-red-50 border-red-200">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-6 w-6 text-red-600" />
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-red-800">Error</h3>
          <p className="text-red-700">{message || "An unexpected error occurred"}</p>
        </div>
        {onRetry && (
          <Button
            variant="outline"
            className="text-red-600 border-red-600 hover:bg-red-100"
            onClick={onRetry}
          >
            Retry
          </Button>
        )}
      </div>
    </Card>
  );
}