import express from "express";
import Replicate from "replicate";
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.json());

app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(express.static("public"));

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN
});

app.post("/generate", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.json({ error: "No prompt provided" });

  try {
    const prediction = await replicate.predictions.create({
      model: "google/imagen-4",
      input: {
        prompt,
        aspect_ratio: "16:9",
        safety_filter_level: "block_medium_and_above"
      }
    });

    let result;
    while (!result) {
      const status = await replicate.predictions.get(prediction.id);
      if (status.output) result = status.output;
      else await new Promise(r => setTimeout(r, 1000));
    }

    res.json({ images: Array.isArray(result) ? result : [result] });
  } catch (err) {
    console.error(err);
    if (err.response && err.response.status === 429) {
      res.json({ error: "Rate limit reached. Please wait a moment and try again. Add a payment method to your Replicate account for higher limits." });
    } else {
      res.json({ error: "Failed to generate image. Please try again." });
    }
  }
});

app.listen(5000, "0.0.0.0", () => console.log("Server running on port 5000"));
