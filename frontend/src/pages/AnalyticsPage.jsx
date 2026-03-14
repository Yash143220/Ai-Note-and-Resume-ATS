import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import ProgressBar from "../components/ui/ProgressBar";
import { studyService } from "../services/studyService";

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    studyService.getDashboardSummary().then((response) => setSummary(response.data));
  }, []);

  if (!summary) {
    return <p className="text-sm text-slate-600">Loading analytics...</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <h2 className="text-lg font-semibold text-slate-800">Quiz Performance</h2>
        <div className="mt-4">
          <ProgressBar label="Average score" value={summary.quizPerformance} />
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-slate-800">AI Generation Coverage</h2>
        <div className="mt-4">
          <ProgressBar label="Materials with generated content" value={summary.completionRate} />
        </div>
      </Card>

      <Card className="md:col-span-2">
        <h2 className="text-lg font-semibold text-slate-800">Study Metrics</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Reviewed flashcards</p>
            <p className="mt-2 text-2xl font-bold text-primary">{summary.reviewedFlashcards}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Mastered flashcards</p>
            <p className="mt-2 text-2xl font-bold text-primary">{summary.masteredFlashcards}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Generated modules</p>
            <p className="mt-2 text-2xl font-bold text-primary">{summary.generatedCount}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
