import express from "express";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

const app = express();
app.use(express.json());

// CORS (optional for frontend)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.post("/playlist", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Missing URL" });
    }

    // CALL yt-dlp (IMPORTANT PART)
    const { stdout } = await exec(
      "yt-dlp",
      [
        "--flat-playlist",
        "--dump-single-json",
        url
      ],
      { maxBuffer: 1024 * 1024 * 10 }
    );

    const data = JSON.parse(stdout);

    const result = {
      title: data.title,
      creator: data.uploader,
      videos: (data.entries || []).map(v => ({
        id: v.id,
        title: v.title,
        url: `https://www.youtube.com/watch?v=${v.id}`
      }))
    };

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});