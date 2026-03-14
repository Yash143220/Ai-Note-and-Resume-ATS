import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { studyService } from "../services/studyService";

export default function NotesPage() {
  const [materials, setMaterials] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [material, setMaterial] = useState(null);
  const [openSection, setOpenSection] = useState("summary");
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const hasNotesContent = Boolean(
    (material?.summary?.structuredSummary || []).length ||
      (material?.summary?.keyConcepts || []).length ||
      (material?.summary?.importantFormulas || []).length ||
      (material?.summary?.highlightedKeywords || []).length ||
      (material?.summary?.simplifiedExplanation || "").trim()
  );

  useEffect(() => {
    studyService.listMaterials().then((response) => {
      const list = response.data.materials || [];
      setMaterials(list);
      const preferred = list.find((item) => item.generationStatus === "completed") || list[0];
      if (preferred) setActiveId(preferred._id);
    });
  }, []);

  useEffect(() => {
    if (!activeId) return;
    studyService.getMaterial(activeId).then((response) => setMaterial(response.data.material));
  }, [activeId]);

  const generateNow = async () => {
    if (!material?._id || generating) return;
    setGenerating(true);
    setStatusMessage("");

    try {
      const response = await studyService.generateMaterial(material._id);
      setMaterial(response.data.material);
      const listResponse = await studyService.listMaterials();
      setMaterials(listResponse.data.materials || []);
      setStatusMessage("AI content generated successfully.");
    } catch (error) {
      setStatusMessage(error.response?.data?.message || "AI generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const deleteMaterial = async (id) => {
    if (!id || deletingId) return;

    setDeletingId(id);
    setStatusMessage("");
    try {
      await studyService.deleteMaterial(id);
      const listResponse = await studyService.listMaterials();
      const updated = listResponse.data.materials || [];
      setMaterials(updated);

      if (!updated.length) {
        setActiveId("");
        setMaterial(null);
      } else if (activeId === id) {
        setActiveId(updated[0]._id);
      }
      setStatusMessage("Material deleted.");
    } catch (error) {
      setStatusMessage(error.response?.data?.message || "Delete failed. Please try again.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-bold text-primary">AI Generated Notes</h1>
        <div className="mt-4 space-y-2">
          {materials.map((item) => (
            <div key={item._id} className="flex flex-wrap items-center gap-2">
              <Button
                className={activeId === item._id ? "" : "bg-secondary"}
                onClick={() => setActiveId(item._id)}
                type="button"
              >
                {item.title} ({item.generationStatus})
              </Button>
              {item.generationStatus === "failed" || item.generationStatus === "completed" ? (
                <button
                  className="rounded-xl border border-accent/40 px-3 py-2 text-xs font-semibold text-accent transition hover:bg-accent/10"
                  disabled={Boolean(deletingId)}
                  onClick={() => deleteMaterial(item._id)}
                  type="button"
                >
                  {deletingId === item._id ? "Deleting..." : "Delete"}
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      {statusMessage ? (
        <Card>
          <p className="text-sm text-slate-700">{statusMessage}</p>
        </Card>
      ) : null}

      {material && material.generationStatus === "completed" && hasNotesContent ? (
        <Card>
          <div className="mb-4 flex flex-wrap gap-2">
            {[
              ["summary", "Structured Summary"],
              ["concepts", "Key Concepts"],
              ["formulas", "Important Formulas"],
              ["simple", "Simplified Explanation"]
            ].map(([key, label]) => (
              <button
                key={key}
                className={`rounded-xl px-3 py-2 text-sm ${openSection === key ? "bg-primary text-white" : "bg-slate-100"}`}
                onClick={() => setOpenSection(key)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          {openSection === "summary" ? (
            <ul className="list-disc space-y-2 pl-5 text-slate-700">
              {(material.summary?.structuredSummary || []).map((line, index) => (
                <li key={index}>{line}</li>
              ))}
            </ul>
          ) : null}

          {openSection === "concepts" ? (
            <div className="flex flex-wrap gap-2">
              {(material.summary?.keyConcepts || []).map((concept, index) => (
                <span key={index} className="rounded-full bg-secondary/20 px-3 py-1 text-sm text-slate-700">
                  {concept}
                </span>
              ))}
            </div>
          ) : null}

          {openSection === "formulas" ? (
            <ul className="space-y-2 text-slate-700">
              {(material.summary?.importantFormulas || []).map((formula, index) => (
                <li key={index} className="rounded-lg bg-slate-50 p-2 font-mono text-sm">{formula}</li>
              ))}
            </ul>
          ) : null}

          {openSection === "simple" ? (
            <p className="leading-7 text-slate-700">{material.summary?.simplifiedExplanation}</p>
          ) : null}

          <div className="mt-4 border-t border-slate-200 pt-4">
            <p className="mb-2 text-sm font-semibold text-slate-700">Highlighted Keywords</p>
            <div className="flex flex-wrap gap-2">
              {(material.summary?.highlightedKeywords || []).map((keyword, index) => (
                <span key={index} className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </Card>
      ) : material ? (
        <Card>
          <p className="text-sm text-slate-600">
            {material.generationStatus === "completed"
              ? "Generation finished but no notes were created. Please retry generation."
              : `This material is ${material.generationStatus}. Generate AI content to view notes.`}
          </p>
          <Button className="mt-3" disabled={generating} onClick={generateNow} type="button">
            {generating ? "Generating..." : material.generationStatus === "failed" || material.generationStatus === "completed" ? "Retry Generation" : "Generate Now"}
          </Button>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-slate-600">No materials yet. Upload material first.</p>
        </Card>
      )}
    </div>
  );
}
