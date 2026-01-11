import { useState } from "react";

function App() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");

  const startApplying = () => {
    console.log("Button clicked");   // 👈 DEBUG
    console.log(keyword, location, experience);

    alert("Button is working!");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Auto Apply Bot</h2>

      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Keyword"
      /><br /><br />

      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location"
      /><br /><br />

      <input
        value={experience}
        onChange={(e) => setExperience(e.target.value)}
        placeholder="Experience Level"
      /><br /><br />

      <button type="button" onClick={startApplying}>
        Applying
      </button>
    </div>
  );
}

export default App;
