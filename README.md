# Mood Mirror 🎭

Mood Mirror is a smart, interactive, and fun web app that detects your facial expressions in real-time and dynamically changes the background theme to match your mood — powered by [face-api.js](https://github.com/justadudewhohacks/face-api.js).

---

## 🚀 Features

* Real-time emotion detection using your webcam
* Automatic background color changes based on your mood
* Lightweight, fast, and runs entirely in the browser
* No backend required — fully client-side

---

## 🖼 How It Works

* **tiny\_face\_detector**: Lightweight model for fast face detection
* **face\_expression\_model**: Classifies emotions into:

  * Happy
  * Sad
  * Angry
  * Surprised
  * Neutral
  * Disgusted
  * Fearful
* Each emotion is mapped to a unique background color theme

---

## 📂 Project Structure

```
mood-mirror/
├── public/
│   └── models/              # Face-api.js model weights
│       ├── face_expression_model-weights_manifest.json
│       ├── face_expression_model-shard1
│       ├── tiny_face_detector_model-weights_manifest.json
│       └── tiny_face_detector_model-shard1
├── src/
│   ├── App.jsx               # Main React component
│   └── styles.css            # Styling for the app
├── package.json
└── README.md
```

---

## ⚡ Getting Started

### 1️⃣ Clone the repo

```bash
git clone https://github.com/your-username/mood-mirror.git
cd mood-mirror
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Download model files

Download the following from the [face-api.js weights folder](https://github.com/justadudewhohacks/face-api.js/tree/master/weights):

* `face_expression_model-weights_manifest.json`
* `face_expression_model-shard1`
* `tiny_face_detector_model-weights_manifest.json`
* `tiny_face_detector_model-shard1`

Place them in:

```
public/models/
```

### 4️⃣ Run the project

```bash
npm start
```

Then open **[http://localhost:3000](http://localhost:3000)** and allow camera access.

---

## 🎨 Mood Color Mapping

| Emotion   | Background Color   |
| --------- | ------------------ |
| Happy     | Yellow / Orange    |
| Sad       | Blue / Grey        |
| Angry     | Red                |
| Surprised | Purple             |
| Neutral   | White / Light Grey |
| Disgusted | Green              |
| Fearful   | Dark Blue          |

---

## 📜 License

MIT License — free to use and modify.

---

## 🙌 Credits

* [face-api.js](https://github.com/justadudewhohacks/face-api.js) by justadudewhohacks
* Built with ❤️ using React
