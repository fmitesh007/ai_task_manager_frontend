import { useState } from "react";
import { getTasksSummary } from "@/lib/api";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";

interface AISummaryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AISummaryPanel({ open, onOpenChange }: AISummaryPanelProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await getTasksSummary();
      setSummary(typeof res.summary === "string" ? res.summary : JSON.stringify(res.summary, null, 2));
    } catch (err: any) {
      toast.error(err.message || "Failed to generate summary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Summary
          </SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          <p className="text-sm text-muted-foreground">
            Get an AI-generated overview of all your tasks, priorities, and progress.
          </p>
          <Button onClick={handleGenerate} disabled={loading} className="w-full active:scale-[0.97]">
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="w-4 h-4 mr-2" /> Generate Summary</>
            )}
          </Button>
          {summary && (
            <div className="bg-muted rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap animate-fade-in-up">
              {summary}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
