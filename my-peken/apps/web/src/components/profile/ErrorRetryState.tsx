"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";

interface ErrorRetryStateProps {
  message: string;
  onRetry: () => void;
  compact?: boolean;
}

export function ErrorRetryState({
  message,
  onRetry,
  compact = false,
}: ErrorRetryStateProps) {
  if (compact) {
    return (
      <Alert
        variant="destructive"
        className="border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
      >
        <AlertCircle className="size-4" aria-hidden="true" />
        <AlertDescription className="flex flex-wrap items-center gap-3 text-xs text-red-700">
          <span>{message}</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={onRetry}
            className="border-red-300 bg-white text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-300 dark:bg-white dark:hover:bg-red-50"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Coba Lagi
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert
      variant="destructive"
      className="flex flex-col items-center gap-3 rounded-xl border-red-200 bg-red-50 px-4 py-8 text-center text-red-700"
    >
      <AlertCircle className="size-6" aria-hidden="true" />
      <AlertDescription className="text-sm text-red-700">
        {message}
      </AlertDescription>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="border-red-300 bg-white text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-300 dark:bg-white dark:hover:bg-red-50"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Coba Lagi
      </Button>
    </Alert>
  );
}
