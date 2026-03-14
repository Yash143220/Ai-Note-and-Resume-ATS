import { useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { studyService } from "../services/studyService";

const GENERATION_WAIT_TIMEOUT_MS = 60000;

export default function UploadMaterial() {
  const [title, setTitle] = useState("");
  const [pastedNotes, setPastedNotes] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [warning, setWarning] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setWarning("");
    setError("");

    if (!file && !pastedNotes.trim()) {
      setError("Please upload a file or paste notes before submitting.");
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      if (title) formData.append("title", title);
      if (pastedNotes) formData.append("pastedNotes", pastedNotes);
      if (file) formData.append("file", file);

      const uploadResponse = await studyService.uploadMaterial(formData);
      const materialId = uploadResponse.data.material._id;
      setMessage("Material uploaded successfully.");

      try {
        await studyService.generateMaterial(materialId, { timeout: GENERATION_WAIT_TIMEOUT_MS });
        setMessage("Material uploaded and AI content generated successfully.");
      } catch (generationError) {
        const timedOut = generationError.code === "ECONNABORTED";
        setWarning(
          timedOut
            ? "Material uploaded. AI generation is taking longer than expected. Open AI Notes or Quiz to continue or retry generation."
            : generationError.response?.data?.message ||
              "Material is saved, but AI generation failed. You can retry from Notes/Quiz pages later."
        );
      }

      setTitle("");
      setPastedNotes("");
      setFile(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-primary">Upload Study Material</h1>
      <p className="mt-2 text-sm text-slate-300">Upload PDF, TXT, PPTX, or paste lecture notes.</p>

      {message ? <p className="mt-3 text-sm text-primary">{message}</p> : null}
      {warning ? <p className="mt-3 text-sm text-amber-600">{warning}</p> : null}
      {error ? <p className="mt-3 text-sm text-accent">{error}</p> : null}

      <form className="mt-4 space-y-4" onSubmit={submit}>
        <input
          className="w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
          placeholder="Material title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />

        <input
          className="w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
          type="file"
          accept=".pdf,.txt,.pptx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.presentationml.presentation"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
        />

        <textarea
          className="h-40 w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
          placeholder="Or paste your notes here"
          value={pastedNotes}
          onChange={(event) => setPastedNotes(event.target.value)}
        />

        <Button disabled={loading} type="submit">
          {loading ? "Processing..." : "Upload and Generate"}
        </Button>
      </form>
    </Card>
  );
}
