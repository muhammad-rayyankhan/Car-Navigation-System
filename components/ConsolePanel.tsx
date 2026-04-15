/**
 * ===== CONSOLE PANEL =====
 * Displays a scrollable log of app activity and BFS algorithm steps.
 */

import { useEffect, useRef } from "react";
import { Terminal } from "lucide-react";

interface ConsolePanelProps {
  logs: string[];
}

const ConsolePanel = ({ logs }: ConsolePanelProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll within the console container only (no page scroll)
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-card rounded-lg border shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/50">
        <Terminal className="w-4 h-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold text-muted-foreground font-mono uppercase tracking-wider">
          Console
        </h2>
        <span className="ml-auto text-xs text-muted-foreground">{logs.length} entries</span>
      </div>
      <div ref={scrollContainerRef} className="h-full overflow-y-auto bg-background/50 p-3 font-mono text-xs leading-relaxed">
        {logs.length === 0 ? (
          <p className="text-muted-foreground italic">No activity yet. Use the controls to get started.</p>
        ) : (
          logs.map((log, i) => (
            <div
              key={i}
              className={`py-0.5 ${
                log.includes("✓") ? "text-green-600 dark:text-green-400 font-semibold" :
                log.includes("✗") || log.includes("ERROR") ? "text-destructive font-semibold" :
                log.includes("[BFS]") ? "text-blue-600 dark:text-blue-400" :
                "text-foreground"
              }`}
            >
              <span className="text-muted-foreground mr-2 select-none">{String(i + 1).padStart(3, " ")}.</span>
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ConsolePanel;
