import "dotenv/config";
import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

if (!process.env.GEMINI_API_KEY) {
  console.warn(
    "⚠️  GEMINI_API_KEY is not set in backend/.env — trip generation requests will fail until it is."
  );
}

app.listen(PORT, () => {
  console.log(`Wander API server running on http://localhost:${PORT}`);
});
