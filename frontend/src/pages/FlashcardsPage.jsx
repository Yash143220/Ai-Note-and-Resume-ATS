import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import ProgressBar from "../components/ui/ProgressBar";
import Flashcard from "../components/ui/Flashcard";
import { studyService } from "../services/studyService";

export default function FlashcardsPage() {
  const [materials, setMaterials] = useState([]);
  const [materialId, setMaterialId] = useState("");
  const [material, setMaterial] = useState(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    studyService.listMaterials().then((response) => {
      const list = response.data.materials || [];
      setMaterials(list);
      const preferred = list.find((item) => item.generationStatus === "completed") || list[0];
      if (preferred) setMaterialId(preferred._id);
    });
  }, []);

  useEffect(() => {
    if (!materialId) return;
    setIndex(0);
    setFlipped(false);
    studyService.getMaterial(materialId).then((response) => {
      const selected = response.data.material;
      setMaterial(selected);
      setMastered(selected.flashcardProgress?.mastered || 0);
    });
  }, [materialId]);

  const cards = material?.flashcards || [];
  const current = cards[index];

  const generateNow = async () => {
    if (!material?._id || generating) return;
    setGenerating(true);
    setStatusMessage("");

    try {
      const response = await studyService.generateMaterial(material._id);
      const updatedMaterial = response.data.material;
      setMaterial(updatedMaterial);
      setMastered(updatedMaterial.flashcardProgress?.mastered || 0);
      setIndex(0);
      setFlipped(false);
      const listResponse = await studyService.listMaterials();
      setMaterials(listResponse.data.materials || []);
      setStatusMessage("AI content generated successfully.");
    } catch (error) {
      setStatusMessage(error.response?.data?.message || "AI generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const markKnown = async () => {
    const newMastered = Math.min(cards.length, mastered + 1);
    setMastered(newMastered);
    await studyService.updateFlashcardsProgress(materialId, {
      reviewed: Math.max(index + 1, material?.flashcardProgress?.reviewed || 0),
      mastered: newMastered
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-bold text-primary">Flashcard Study Mode</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {materials.map((item) => (
            <Button
              key={item._id}
              className={item._id === materialId ? "" : "bg-secondary"}
              onClick={() => setMaterialId(item._id)}
              type="button"
            >
              {item.title} ({item.generationStatus})
            </Button>
          ))}
        </div>
      </Card>

      {statusMessage ? (
        <Card>
          <p className="text-sm text-slate-700">{statusMessage}</p>
        </Card>
      ) : null}

      {material && (material.generationStatus !== "completed" || !cards.length) ? (
        <Card>
          <p className="text-sm text-slate-600">
            {material.generationStatus === "completed"
              ? "Generation finished but no flashcards were created. Please retry generation."
              : `This material is ${material.generationStatus}. Generate AI content to start flashcards.`}
          </p>
          <Button className="mt-3" disabled={generating} onClick={generateNow} type="button">
            {generating ? "Generating..." : material.generationStatus === "failed" || material.generationStatus === "completed" ? "Retry Generation" : "Generate Now"}
          </Button>
        </Card>
      ) : current ? (
        <Card>
          <Flashcard card={current} flipped={flipped} onToggle={() => setFlipped((value) => !value)} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              className="bg-secondary"
              onClick={() => {
                setIndex((value) => Math.max(0, value - 1));
                setFlipped(false);
              }}
              type="button"
            >
              Previous
            </Button>
            <Button onClick={markKnown} type="button">Mark as Known</Button>
            <Button
              className="bg-accent"
              onClick={() => {
                setIndex((value) => Math.min(cards.length - 1, value + 1));
                setFlipped(false);
              }}
              type="button"
            >
              Next
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            <ProgressBar label="Cards Reviewed" value={cards.length ? ((index + 1) / cards.length) * 100 : 0} />
            <ProgressBar label="Cards Mastered" value={cards.length ? (mastered / cards.length) * 100 : 0} />
          </div>
        </Card>
      ) : (
        <Card><p className="text-sm text-slate-600">No materials yet. Upload material first.</p></Card>
      )}
    </div>
  );
}
