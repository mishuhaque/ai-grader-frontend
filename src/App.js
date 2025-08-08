import React, { useState } from "react";
import axios from "axios";

function App() {
  const [rubric, setRubric] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [result, setResult] = useState("");

  const handleSubmit = async (e) => { 
    e.preventDefault();
    const formData = new FormData();
    formData.append("rubric", rubric);
    formData.append("answer", answer);

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/grade`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" }
        }
      );
      setResult(res.data.result);
    } catch (error) {
      console.error("Error grading:", error);
      setResult("Error: Could not connect to backend");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>AI Grader</h1>
      <form onSubmit={handleSubmit}>
        <label>Upload Rubric:</label><br />
        <input type="file" onChange={(e) => setRubric(e.target.files[0])} required /><br /><br />

        <label>Upload Student Answer:</label><br />
        <input type="file" onChange={(e) => setAnswer(e.target.files[0])} required /><br /><br />

        <button type="submit">Grade</button>
      </form>
      <h3>Result:</h3>
      <pre>{result}</pre>
    </div>
  );
}

export default App;
