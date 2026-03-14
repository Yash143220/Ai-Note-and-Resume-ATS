import { useState } from "react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { studyService } from "../services/studyService";

export default function AtsResumePage() {
  const [targetRole, setTargetRole] = useState("Software Engineer Intern");
  const [resumeText, setResumeText] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    if (!resumeFile && !resumeText.trim()) {
      setError("Upload resume file or paste resume text first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let response;

      if (resumeFile) {
        const formData = new FormData();
        formData.append("file", resumeFile);
        formData.append("targetRole", targetRole);
        response = await studyService.analyzeAtsUpload(formData);
      } else {
        response = await studyService.analyzeAts({
          resumeText,
          targetRole
        });
      }

      setAnalysis(response.data.analysis);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "ATS analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-bold text-primary">AI Resume ATS Lab</h1>
        <p className="mt-2 text-sm text-slate-300">
          Get an ATS score prediction and exact actions to increase your score for your target role.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            className="w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
            placeholder="Target role (e.g., Data Analyst Intern)"
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
          />
          <Button disabled={loading} onClick={runAnalysis} type="button">
            {loading ? "Analyzing..." : "Predict ATS Score"}
          </Button>
        </div>

        <input
          className="mt-3 w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
          type="file"
          accept=".pdf,.txt,.pptx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.presentationml.presentation"
          onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
        />

        <p className="mt-2 text-xs text-slate-400">Upload resume file (PDF/TXT/PPTX) or paste text below.</p>

        <textarea
          className="mt-3 h-64 w-full rounded-xl border border-primary/30 bg-slate-950/70 px-3 py-2 text-slate-100"
          placeholder="Paste full resume text here"
          value={resumeText}
          onChange={(event) => setResumeText(event.target.value)}
        />

        {error ? <p className="mt-3 text-sm text-accent">{error}</p> : null}
      </Card>

      {analysis ? (
        <>
          <div className="grid gap-4 md:grid-cols-5">
            <Card className="md:col-span-2">
              <p className="text-sm text-slate-300">Predicted ATS Score</p>
              <p className="mt-2 text-5xl font-bold text-primary">{analysis.overallScore}</p>
              <p className="mt-1 text-sm text-slate-300">out of 100</p>
            </Card>
            <Card className="md:col-span-3">
              <p className="text-sm text-slate-300">Category Breakdown</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Object.entries(analysis.categoryScores || {}).map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-primary/20 bg-slate-950/50 p-3">
                    <p className="text-xs uppercase tracking-wide text-slate-300">{key}</p>
                    <p className="mt-1 text-2xl font-semibold text-primary">{value}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="text-lg font-semibold text-slate-100">Strengths</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
                {(analysis.strengths || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </Card>

            <Card>
              <h2 className="text-lg font-semibold text-slate-100">Missing Keywords</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(analysis.missingKeywords || []).map((keyword, index) => (
                  <span key={index} className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                    {keyword}
                  </span>
                ))}
              </div>
            </Card>
          </div>

          <Card>
            <h2 className="text-lg font-semibold text-slate-100">How To Increase Score</h2>
            <div className="mt-3 space-y-3">
              {(analysis.improvements || []).map((item, index) => (
                <div key={index} className="rounded-xl border border-primary/20 bg-slate-950/50 p-3">
                  <p className="font-semibold text-primary">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-300">Why: {item.why}</p>
                  <p className="mt-1 text-sm text-slate-200">Action: {item.howToImprove}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-100">Improved Bullet Examples</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
              {(analysis.rewrittenBulletExamples || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </Card>
        </>
      ) : null}
    </div>
  );
}
