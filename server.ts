import express from "express";
import { createServer as createViteServer } from "vite";
import ytdl from "@distube/ytdl-core";
import cors from "cors";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/info", async (req, res) => {
    const videoURL = req.query.url as string;
    const cookie = req.headers["x-youtube-cookie"] as string;

    if (!videoURL || !ytdl.validateURL(videoURL)) {
      return res.status(400).json({ error: "Invalid YouTube URL" });
    }

    try {
      const options: any = {
        requestOptions: {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          }
        }
      };

      if (cookie) {
        options.requestOptions.headers.cookie = cookie;
      }

      const info = await ytdl.getInfo(videoURL, options);
      const formats = ytdl.filterFormats(info.formats, "audioandvideo");
      const audioOnly = ytdl.filterFormats(info.formats, "audioonly");

      res.json({
        title: info.videoDetails.title,
        thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url,
        duration: info.videoDetails.lengthSeconds,
        author: info.videoDetails.author.name,
        formats: formats.map(f => ({
          quality: f.qualityLabel,
          container: f.container,
          url: f.url,
          hasVideo: f.hasVideo,
          hasAudio: f.hasAudio,
          size: f.contentLength
        })),
        audioFormats: audioOnly.map(f => ({
          quality: f.audioBitrate + "kbps",
          container: f.container,
          url: f.url,
          size: f.contentLength
        }))
      });
    } catch (error: any) {
      console.error("Error fetching info:", error);
      res.status(500).json({ 
        error: "YouTube memblokir permintaan dari server ini (IP Blocked).",
        details: error.message 
      });
    }
  });

  // Proxy download to handle headers and filename
  app.get("/api/download", async (req, res) => {
    const videoURL = req.query.url as string;
    const itag = req.query.itag as string;

    if (!videoURL || !ytdl.validateURL(videoURL)) {
      return res.status(400).send("Invalid URL");
    }

    try {
      const info = await ytdl.getInfo(videoURL);
      const title = info.videoDetails.title.replace(/[^\x00-\x7F]/g, ""); // Basic cleanup
      
      res.header("Content-Disposition", `attachment; filename="${title}.mp4"`);
      
      ytdl(videoURL, {
        quality: itag || "highest",
        filter: "audioandvideo"
      }).pipe(res);
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).send("Download failed");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
