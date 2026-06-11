import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up server-side Gemini client with correct User-Agent and key
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// JSON parsing middleware
app.use(express.json());

// API: Server health status
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiActive: !!ai });
});

// API: Weather AI insights generators
app.post("/api/weather/insight", async (req, res) => {
  try {
    const { weatherData } = req.body;
    if (!weatherData) {
      return res.status(400).json({ error: "Missing weatherData in request body." });
    }

    if (!ai) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please set GEMINI_API_KEY in the Secrets panel.",
      });
    }

    const { city, current, daily } = weatherData;

    const prompt = `
You are an expert meteorological advisor and lifestyle companion. Prepare a concise, highly engaging, and helpful personalized daily weather summary and activity suggestion block for:
City: ${city}
Current Weather: Temp ${current.temperature}°C, Wind Speed ${current.windSpeed} km/h, Weather Code ${current.weatherCode}, ${current.isDay ? "Daytime" : "Nighttime"}.
Today's Forecast Summary: Max ${daily.temperatureMax[0]}°C, Min ${daily.temperatureMin[0]}°C, Rain probability: ${daily.precipitationProbability[0]}%.
7-Day Forecast temperatures: max [${daily.temperatureMax.join(", ")}], min [${daily.temperatureMin.join(", ")}].

Provide your response strictly as a JSON object matching this schema. Be creative, practical, and highly direct:
{
  "summary": "1-2 sentence friendly briefing about today's weather and what to expect.",
  "clothingAdvice": "Practical clothing advice tailored specifically to the temp, wind, and rain risk (e.g., layers, rain gear, sun cream).",
  "activityScore": 0-100 score on how suitable today is for outdoor plans (100 being pristine, 0 being terrible storms/extremes), with a trailing reason.
  "outdoorActivities": ["3 fun, specific outdoor activity ideas suitable for actual conditions. If storms/extreme weather, recommend indoor alternatives."],
  "funFact": "A fascinating, short atmospheric weather phenomenon trivia fact (related to cold/heat/rain/wind/clouds if possible)."
}
`;

    // Resilient content generation with model fallbacks and retries
    const modelsToTry = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
    let parsedData = null;
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      // Try twice per model with an exponential delay under temporary error conditions
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          console.log(`Attempting to generate weather insights using "${modelName}" (attempt ${attempt})...`);
          
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: "application/json",
            },
          });

          const aiText = response.text;
          if (!aiText) {
            throw new Error(`Empty response returned from model ${modelName}.`);
          }

          // Validate and parse the generated JSON
          parsedData = JSON.parse(aiText.trim());
          console.log(`Successfully generated insights using model "${modelName}"`);
          break; // Exit the attempt loop
        } catch (error: any) {
          console.error(`Attempt ${attempt} with model ${modelName} failed:`, error.message || error);
          lastError = error;

          // If this is the first attempt, wait briefly before retrying this model
          if (attempt === 1) {
            const is503Or429 = 
              error.status === 503 || 
              error.status === 429 ||
              (error.message && (
                error.message.includes("503") || 
                error.message.includes("429") || 
                error.message.includes("high demand") || 
                error.message.includes("UNAVAILABLE")
              ));

            if (is503Or429) {
              const backoffDelay = 1500;
              console.log(`Temporary high demand or rate limit detected. Backing off ${backoffDelay}ms before retry...`);
              await new Promise((resolve) => setTimeout(resolve, backoffDelay));
            }
          }
        }
      }

      // If we got a successful parsed response, discontinue fallback models
      if (parsedData) {
        break;
      }
    }

    if (!parsedData) {
      throw lastError || new Error("All fallback models failed to generate valid weather insights.");
    }

    return res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating Gemini weather insights:", error);
    return res.status(500).json({
      error: "Failed to generate AI insights.",
      details: error.message || error,
    });
  }
});

// Set up Vite development server middleware or production static folder serving
async function configureApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather App server running on http://0.0.0.0:${PORT}`);
  });
}

configureApp().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
