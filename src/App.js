import React, { useState } from "react";
import axios from "axios";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  CircularProgress,
  Box,
  Button
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList
} from "recharts";

function App() {
  const [rubric, setRubric] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [aiDetection, setAiDetection] = useState(null);
  const [plagiarism, setPlagiarism] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [acknowledged, setAcknowledged] = useState(false);

  // ✅ Feedback state
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [feedbackRole, setFeedbackRole] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const apiUrl = process.env.REACT_APP_API_URL;

  // Grading
  const handleGrade = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("rubric", rubric);
    for (let i = 0; i < answer.length; i++) {
      formData.append("answers", answer[i]);
    }
    try {
      const res = await axios.post(`${apiUrl}/grade`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data.results);
    } catch (error) {
      console.error("Error grading:", error);
      setResult([{ student: "Error", result: "Could not connect to backend" }]);
    }
  };

  // AI Detection
  const handleAiDetection = async () => {
    if (!answer || answer.length === 0) {
      setAiDetection([{ studentFile: "N/A", detection: "Please upload files first" }]);
      return;
    }
    const formData = new FormData();
    for (let i = 0; i < answer.length; i++) {
      formData.append("answers", answer[i]);
    }
    try {
      const res = await axios.post(`${apiUrl}/detect-ai`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAiDetection(res.data.results);
    } catch (error) {
      console.error("Error AI detection:", error);
      setAiDetection([{ studentFile: "Error", detection: "Could not connect to backend" }]);
    }
  };

  // Plagiarism
  const handlePlagiarism = async () => {
    if (!answer || answer.length === 0) {
      setPlagiarism([{ studentFile: "N/A", plagiarism: "Please upload files first" }]);
      return;
    }
    const formData = new FormData();
    for (let i = 0; i < answer.length; i++) {
      formData.append("answers", answer[i]);
    }
    try {
      const res = await axios.post(`${apiUrl}/plagiarism-check`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setPlagiarism(res.data.results);
    } catch (error) {
      console.error("Error plagiarism check:", error);
      setPlagiarism([{ studentFile: "Error", plagiarism: "Could not connect to backend" }]);
    }
  };

  // Analytics
  const handleAnalytics = async () => {
    try {
      const res = await axios.get(`${apiUrl}/analytics`);
      setAnalytics(res.data);
    } catch (error) {
      console.error("Error analytics:", error);
      setAnalytics({ error: "Could not connect to backend" });
    }
  };

  // ✅ Feedback submission
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiUrl}/feedback`, {
        name: feedbackName,
        email: feedbackEmail,
        role: feedbackRole,
        message: feedback,
      });
      setFeedbackMessage("✅ Thank you for your feedback!");
      setFeedbackName("");
      setFeedbackEmail("");
      setFeedbackRole("");
      setFeedback("");
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setFeedbackMessage("❌ Failed to submit feedback. Try again.");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <Typography variant="h4" gutterBottom>
        AI Grader
      </Typography>

      {/* Upload Form */}
      <form onSubmit={handleGrade}>
        <Typography>Upload Rubric:</Typography>
        <input type="file" onChange={(e) => setRubric(e.target.files[0])} required />
        <br /><br />
        <Typography>Upload Student Answers (multiple allowed):</Typography>
        <input type="file" multiple onChange={(e) => setAnswer(e.target.files)} required />
        <br /><br />

        {/* FERPA */}
        <Box style={{ marginTop: 10, marginBottom: 10 }}>
          <label>
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
            />
            &nbsp; I acknowledge this system is for <b>testing purposes only</b> and no real student
            data should be uploaded (FERPA compliance).
          </label>
        </Box>

        <Button variant="contained" type="submit" disabled={!acknowledged}>
          Grade
        </Button>
      </form>

      {/* Results */}
      {result && (
        <>
          <Typography variant="h5" style={{ marginTop: 20 }}>Grading Results</Typography>
          {result.map((r, i) => (
            <Accordion key={i}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography><b>{r.student}</b> — {r.result.match(/\*\*Score.*?\*\*/)?.[0]}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography style={{ whiteSpace: "pre-wrap" }}>
                  {r.result.replace(/\*\*/g, "")}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </>
      )}

      <hr />

      <Typography variant="h5">Additional Features</Typography>
      {/* AI Detection */}
      <Button variant="outlined" onClick={handleAiDetection} disabled={!answer} style={{ marginTop: 10 }}>
        AI Content Detection
      </Button>
      {aiDetection && (
        <table style={{ width: "100%", marginTop: 10, borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Likelihood</th>
            </tr>
          </thead>
          <tbody>
            {aiDetection.map((r, i) => {
              const percent = parseInt(r.detection.match(/\d+/)?.[0] || "0", 10);
              let color = "green";
              if (percent > 50) color = "orange";
              if (percent > 70) color = "red";
              return (
                <tr key={i}>
                  <td>{r.studentFile}</td>
                  <td style={{ color }}>{r.detection}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {/* Plagiarism */}
      <Button variant="outlined" onClick={handlePlagiarism} disabled={!answer} style={{ marginTop: 10 }}>
        Plagiarism Check
      </Button>
      {plagiarism && plagiarism.map((r, i) => {
        let parsed = {};
        try {
          parsed = JSON.parse(r.plagiarism.replace(/```json|```/g, ""));
        } catch {
          parsed = { plagiarismLikelihood: "-", notes: r.plagiarism };
        }
        return (
          <Accordion key={i} style={{ marginTop: 10 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography><b>{r.studentFile}</b> — {parsed.plagiarismLikelihood}% likelihood</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography>{parsed.notes}</Typography>
            </AccordionDetails>
          </Accordion>
        );
      })}

      {/* Analytics */}
      <Button variant="outlined" onClick={handleAnalytics} style={{ marginTop: 20 }}>
        View Analytics
      </Button>
      {analytics && !analytics.error && (
        <div style={{ marginTop: 20 }}>
          <Typography variant="h5">Analytics</Typography>
          <Box display="flex" alignItems="center" gap={2} marginBottom={2}>
            <CircularProgress
              variant="determinate"
              value={(analytics.averageScore / 30) * 100}
              size={80}
              thickness={6}
            />
            <Typography variant="h6">
              Avg Score: {analytics.averageScore}/30
            </Typography>
          </Box>
          <Typography><b>Summary:</b> {analytics.summary}</Typography>
          <Typography><b>Common Weak Areas:</b></Typography>
          <ul>
            {analytics.commonWeakAreas.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
          <Typography variant="subtitle1" style={{ marginTop: 10 }}>
            Grade Distribution (Total Students:{" "}
            {Object.values(analytics.gradeDistribution).reduce((a, b) => a + b, 0)})
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={Object.entries(analytics.gradeDistribution)
                .filter(([_, v]) => v > 0)
                .map(([k, v]) => ({ grade: k, count: v }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="grade" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#1976d2">
                <LabelList dataKey="count" position="top" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {analytics && analytics.error && (
        <Typography color="error">{analytics.error}</Typography>
      )}

      <hr />
      <Typography variant="h5">Canvas Integration (Coming Soon)</Typography>
      <Button disabled>Connect to Canvas</Button>
      <Button disabled>Fetch Submissions</Button>
      <Button disabled>Push Grades</Button>

      {/* ✅ Feedback Form */}
      <hr />
      <Typography variant="h5" style={{ marginTop: 20 }}>Feedback</Typography>
      <form onSubmit={handleFeedbackSubmit}>
        <input
          type="text"
          placeholder="Your name (optional)"
          value={feedbackName}
          onChange={(e) => setFeedbackName(e.target.value)}
          style={{ width: "100%", marginTop: "10px", padding: "8px" }}
        />
        <br />
        <input
          type="email"
          placeholder="Your email (optional)"
          value={feedbackEmail}
          onChange={(e) => setFeedbackEmail(e.target.value)}
          style={{ width: "100%", marginTop: "10px", padding: "8px" }}
        />
        <br />
        <input
          type="text"
          placeholder="Your role (Faculty / Student / Other)"
          value={feedbackRole}
          onChange={(e) => setFeedbackRole(e.target.value)}
          style={{ width: "100%", marginTop: "10px", padding: "8px" }}
        />
        <br />
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share your thoughts about the AI Grader..."
          style={{ width: "100%", height: "100px", marginTop: "10px", padding: "10px" }}
          required
        />
        <br />
        <Button type="submit" variant="contained" style={{ marginTop: 10 }}>
          Submit Feedback
        </Button>
      </form>
      {feedbackMessage && (
        <Typography style={{ marginTop: 10 }}>{feedbackMessage}</Typography>
      )}
    </div>
  );
}

export default App;
