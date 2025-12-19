import { useEffect, useRef } from "react";
import { Terminal } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TerminalViewProps {
  logs?: string[] | null;
  className?: string;
}

export function TerminalView({ logs, className }: TerminalViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when logs update
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [logs]);

  return (
    <div className={`flex flex-col rounded-xl overflow-hidden border bg-[#1e1e1e] shadow-2xl ${className}`}>
      <div className="flex items-center gap-2 px-4 py-3 bg-[#252526] border-b border-[#3e3e42]">
        <Terminal className="w-4 h-4 text-blue-400" />
        <span className="text-sm font-medium text-gray-300 font-mono">Process Logs</span>
        <div className="ml-auto flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
      </div>
      
      <ScrollArea ref={scrollRef} className="h-[400px] w-full p-4 terminal-scroll">
        <div className="font-mono text-sm space-y-1">
          {(!logs || logs.length === 0) ? (
            <div className="text-gray-500 italic animate-pulse">Waiting for process to start...</div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="flex gap-3 text-gray-300 hover:bg-white/5 px-2 py-0.5 rounded transition-colors">
                <span className="text-gray-600 select-none w-8 text-right shrink-0">{i + 1}</span>
                <span className="break-all whitespace-pre-wrap">{log}</span>
              </div>
            ))
          )}
          {/* Cursor effect */}
          <div className="flex items-center gap-3 px-2 mt-2">
            <span className="text-gray-600 select-none w-8 text-right shrink-0">~</span>
            <span className="w-2.5 h-4 bg-blue-500 animate-pulse block"></span>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
