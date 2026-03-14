import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import ProgressBar from "../components/ui/ProgressBar";
import { studyService } from "../services/studyService";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [materials, setMaterials] = useState([]);

  useEffect(() => {
    Promise.all([studyService.getDashboardSummary(), studyService.listMaterials()]).then(
      ([summaryResponse, materialsResponse]) => {
        setSummary(summaryResponse.data);
        setMaterials(materialsResponse.data.materials || []);
      }
    );
  }, []);

  if (!summary) {
    return <p className="text-sm text-slate-600">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-sm text-slate-500">Uploaded Materials</p><p className="mt-2 text-3xl font-bold text-primary">{summary.uploadedCount}</p></Card>
        <Card><p className="text-sm text-slate-500">Generated Modules</p><p className="mt-2 text-3xl font-bold text-primary">{summary.generatedCount}</p></Card>
        <Card><p className="text-sm text-slate-500">Flashcards</p><p className="mt-2 text-3xl font-bold text-primary">{summary.totalFlashcards}</p></Card>
        <Card><p className="text-sm text-slate-500">Quiz Performance</p><p className="mt-2 text-3xl font-bold text-primary">{summary.quizPerformance}%</p></Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-slate-800">Study Completion</h2>
          <div className="mt-4">
            <ProgressBar label="AI Content Completion" value={summary.completionRate} />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-800">Flashcards Progress</h2>
          <div className="mt-4 space-y-3">
            <ProgressBar
              label="Reviewed"
              value={summary.totalFlashcards ? (summary.reviewedFlashcards / summary.totalFlashcards) * 100 : 0}
            />
            <ProgressBar
              label="Mastered"
              value={summary.totalFlashcards ? (summary.masteredFlashcards / summary.totalFlashcards) * 100 : 0}
            />
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-slate-800">Recent Materials</h2>
        <div className="mt-3 space-y-2">
          {materials.slice(0, 5).map((item) => (
            <div key={item._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <p className="font-medium text-slate-700">{item.title}</p>
              <span className="rounded-full bg-secondary/20 px-2 py-1 text-xs text-slate-700">{item.generationStatus}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
