import { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { studyService } from "../services/studyService";

export default function QuizMode() {
  const [materials, setMaterials] = useState([]);
  const [materialId, setMaterialId] = useState("");
  const [material, setMaterial] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [refreshingQuiz, setRefreshingQuiz] = useState(false);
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
    setResult(null);
    studyService.getMaterial(materialId).then((response) => {
      const selected = response.data.material;
      setMaterial(selected);
      setAnswers(new Array(selected.quizQuestions?.length || 0).fill(""));
    });
  }, [materialId]);

  const setAnswerAt = (index, value) => {
    setAnswers((previous) => {
      const clone = [...previous];
      clone[index] = value;
      return clone;
    });
  };

  const submitQuiz = async () => {
    const response = await studyService.submitQuiz(materialId, answers);
    setResult(response.data);
  };

  const generateNow = async () => {
    if (!material?._id || generating) return;
    setGenerating(true);
    setStatusMessage("");

    try {
      const response = await studyService.generateMaterial(material._id);
      const updatedMaterial = response.data.material;
      setMaterial(updatedMaterial);
      setAnswers(new Array(updatedMaterial.quizQuestions?.length || 0).fill(""));
      setResult(null);
      const listResponse = await studyService.listMaterials();
      setMaterials(listResponse.data.materials || []);
      setStatusMessage("AI content generated successfully.");
    } catch (error) {
      setStatusMessage(error.response?.data?.message || "AI generation failed. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const refreshQuiz = async () => {
    if (!material?._id || refreshingQuiz) return;

    setRefreshingQuiz(true);
    setStatusMessage("");

    try {
      const response = await studyService.refreshQuiz(material._id);
      const updatedMaterial = response.data.material;
      setMaterial(updatedMaterial);
      setAnswers(new Array(updatedMaterial.quizQuestions?.length || 0).fill(""));
      setResult(null);
      setStatusMessage("Quiz refreshed with new questions.");
    } catch (error) {
      setStatusMessage(error.response?.data?.message || "Failed to refresh quiz. Please try again.");
    } finally {
      setRefreshingQuiz(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-bold text-primary">Quiz Mode</h1>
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

      {material && (material.generationStatus !== "completed" || !(material.quizQuestions?.length || 0)) ? (
        <Card>
          <p className="text-sm text-slate-600">
            {material.generationStatus === "completed"
              ? "Generation finished but no quiz questions were created. Please retry generation."
              : `This material is ${material.generationStatus}. Generate AI content to start quiz mode.`}
          </p>
          <Button className="mt-3" disabled={generating} onClick={generateNow} type="button">
            {generating ? "Generating..." : material.generationStatus === "failed" || material.generationStatus === "completed" ? "Retry Generation" : "Generate Now"}
          </Button>
        </Card>
      ) : material?.quizQuestions?.length ? (
        <Card>
          <div className="space-y-4">
            {material.quizQuestions.map((question, index) => (
              <div key={index} className="rounded-xl border border-primary/10 p-3">
                <p className="inline-flex rounded-full border border-primary/40 bg-primary/15 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
                  {question.type.replace("_", " ")}
                </p>
                <p className="mt-1 font-semibold text-slate-800">{index + 1}. {question.question}</p>
                {question.type === "multiple_choice" ? (
                  <div className="mt-2 space-y-2">
                    {(question.options || []).map((option, optionIndex) => (
                      <label key={optionIndex} className="flex items-center gap-2 text-sm">
                        <input
                          checked={answers[index] === option}
                          name={`question-${index}`}
                          onChange={() => setAnswerAt(index, option)}
                          type="radio"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    className="mt-2 w-full rounded-lg border border-primary/20 px-3 py-2"
                    placeholder="Your answer"
                    value={answers[index] || ""}
                    onChange={(event) => setAnswerAt(index, event.target.value)}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={submitQuiz} type="button">Submit Quiz</Button>
            <Button className="bg-secondary" disabled={refreshingQuiz} onClick={refreshQuiz} type="button">
              {refreshingQuiz ? "Refreshing..." : "Refresh Questions"}
            </Button>
          </div>

          {result ? (
            <div className="mt-4 rounded-xl bg-primary/5 p-4">
              <p className="text-lg font-bold text-primary">Score: {result.analytics.scorePercent}%</p>
              <p className="text-sm text-slate-600">Correct: {result.analytics.correct}/{result.analytics.total}</p>
              <div className="mt-3 space-y-2">
                {result.feedback.map((item, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-3 text-sm">
                    <p className="font-semibold text-slate-700">{item.question}</p>
                    <p className={item.isCorrect ? "text-primary" : "text-accent"}>
                      {item.isCorrect ? "Correct" : "Incorrect"}
                    </p>
                    {!item.isCorrect ? <p className="text-slate-500">Answer: {item.correctAnswer}</p> : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Card>
      ) : (
        <Card><p className="text-sm text-slate-600">No materials yet. Upload material first.</p></Card>
      )}
    </div>
  );
}
