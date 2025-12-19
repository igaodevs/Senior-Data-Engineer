import { clsx } from "clsx";
import { Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusStyles = (s: string) => {
    switch (s.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300 border-green-200 dark:border-green-500/30";
      case "processing":
        return "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 border-blue-200 dark:border-blue-500/30";
      case "failed":
        return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300 border-red-200 dark:border-red-500/30";
      default: // pending
        return "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-300 border-gray-200 dark:border-gray-500/30";
    }
  };

  const getIcon = (s: string) => {
    switch (s.toLowerCase()) {
      case "completed":
        return <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />;
      case "processing":
        return <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />;
      case "failed":
        return <XCircle className="w-3.5 h-3.5 mr-1.5" />;
      default:
        return <Clock className="w-3.5 h-3.5 mr-1.5" />;
    }
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider",
        getStatusStyles(status),
        className
      )}
    >
      {getIcon(status)}
      {status}
    </span>
  );
}
