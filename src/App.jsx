import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import "./styles.css";

const TFD_OPTS = new faceapi.TinyFaceDetectorOptions({
  inputSize: 224,       // good speed/accuracy tradeoff
  scoreThreshold: 0.4,  // lower -> more sensitive
});

const EMOJI = {
  happy: "😄",
  sad: "😢",
  angry: "😠",
  surprised: "😲",
  disgusted: "🤢",
  fearful: "😨",
  neutral: "🙂",
};

const MOOD_LINES = {
  happy: "You look joyful! Keep that energy ✨",
  sad: "Tough day? Sending you a gentle nudge 💛",
  angry: "Deep breath. You’ve got this. 💪",
  surprised: "Whoa! Didn’t see that coming 😅",
  disgusted: "Yikes. Let’s switch vibes 🧼",
  fearful: "It’s okay to take it slow 🌱",
  neutral: "Calm seas. Smooth sailing ⛵",
};

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const loopRef = useRef(null);
  const recentMoodsRef = useRef([]); // for smoothing
  const [mood, setMood] = useState("neutral");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  // Load models then start camera
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceExpressionNet.loadFromUri("/models"),
        ]);
        await startVideo();
        setReady(true);
      } catch (e) {
        console.error(e);
        setError("Failed to load models or start camera.");
      }
    })();
    return () => stopLoop();
  }, []);

  // Start webcam
  const startVideo = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    if (videoRef.current) videoRef.current.srcObject = stream;
  };

  const stopLoop = () => {
    if (loopRef.current) {
      clearInterval(loopRef.current);
      loopRef.current = null;
    }
  };

  // Handle video playing -> begin detection loop
  const handlePlay = () => {
    if (!videoRef.current) return;

    // match canvas to video size
    const v = videoRef.current;
    const c = canvasRef.current;
    c.width = v.videoWidth;
    c.height = v.videoHeight;

    stopLoop();
    loopRef.current = setInterval(async () => {
      try {
        const detection = await faceapi
          .detectSingleFace(v, TFD_OPTS)
          .withFaceExpressions();

        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, c.width, c.height);

        if (detection) {
          // draw simple box + label
          const { x, y, width, height } = detection.detection.box;
          ctx.lineWidth = 2;
          ctx.strokeStyle = "white";
          ctx.strokeRect(x, y, width, height);

          const best = topExpression(detection.expressions);
          const stable = smoothMood(best);
          setMood((prev) => {
            if (prev !== stable) applyTheme(stable);
            return stable;
          });

          ctx.fillStyle = "white";
          ctx.font = "16px system-ui, sans-serif";
          ctx.fillText(`${stable.toUpperCase()} ${EMOJI[stable]}`, x, y - 8);
        } else {
          const stable = smoothMood("neutral");
          setMood((prev) => {
            if (prev !== stable) applyTheme(stable);
            return stable;
          });
        }
      } catch (e) {
        console.error(e);
        setError("Detection error.");
      }
    }, 400); // every 400ms
  };

  const topExpression = (expressions) => {
    // expressions: {happy:0.2, sad:0.01, ...}
    const entries = Object.entries(expressions);
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0] || "neutral";
  };

  // Keep last 7 moods and use the mode to avoid flicker
  const smoothMood = (newMood) => {
    const buf = recentMoodsRef.current;
    buf.push(newMood);
    if (buf.length > 7) buf.shift();
    const counts = {};
    for (const m of buf) counts[m] = (counts[m] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  };

  const applyTheme = (m) => {
    document.documentElement.setAttribute("data-mood", m);
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1>Mood Mirror <span className="blink">• live</span></h1>
        <div className="status">
          {ready ? "Models ready" : "Loading models…"}
          {error && <span className="err"> — {error}</span>}
        </div>
      </header>

      <main className="grid">
        <section className="preview">
          <div className="videoWrap">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              onPlay={handlePlay}
            />
            <canvas ref={canvasRef} />
          </div>
          <p className="hint">Grant camera permission to see it react.</p>
        </section>

        <section className="panel">
          <div className="pill">
            <span className="emoji">{EMOJI[mood]}</span>
            <span className="mood">{mood.toUpperCase()}</span>
          </div>
          <p className="line">{MOOD_LINES[mood]}</p>

          <div className="chips">
            {Object.keys(EMOJI).map((m) => (
              <button
                key={m}
                className={`chip ${m === mood ? "active" : ""}`}
                onClick={() => {
                  // manual override for demo/testing
                  setMood(m);
                  applyTheme(m);
                }}
                title="Click to preview this theme"
              >
                {EMOJI[m]} {m}
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="foot">
        Built with face-api.js · No video is uploaded; all processing runs locally in your browser.
      </footer>
    </div>
  );
}
