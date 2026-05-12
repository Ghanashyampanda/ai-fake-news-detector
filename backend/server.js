import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/analyze', async (req, res) => {
  try {
    const { text, image } = req.body;

    if ((!text || text.trim() === '') && !image) {
      return res.status(400).json({ error: 'News text or an image is required for analysis.' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an AI misinformation detection assistant. Analyze the provided news content (text and/or image) and identify suspicious claims, emotional manipulation, misleading wording, bias, and possible fake news indicators. 
    
News Content (Text):
"${text || 'No text provided.'}"

Provide your response in the following JSON structure exactly:
{
  "verdict": "Likely Fake" | "Possibly Misleading" | "Likely Genuine",
  "riskPercentage": <number between 0 and 100>,
  "biasDetection": "<brief description of any bias found>",
  "explanation": "<detailed simple explanation of your reasoning>",
  "suspiciousPhrases": ["<phrase 1>", "<phrase 2>", ...],
  "confidenceLevel": "<High | Medium | Low>"
}
Make sure to only output valid JSON.`;

    const requestParts = [prompt];

    if (image) {
      // image is expected to be a base64 string directly from FileReader (e.g. data:image/jpeg;base64,...)
      const mimeType = image.substring(image.indexOf(':') + 1, image.indexOf(';'));
      const base64Data = image.substring(image.indexOf(',') + 1);

      requestParts.push({
        inlineData: {
          data: base64Data,
          mimeType
        }
      });
    }

    const result = await model.generateContent(requestParts);
    const responseText = result.response.text();
    
    // Clean up potential markdown formatting in response (e.g., ```json ... ```)
    const jsonString = responseText.replace(/```json\n?|\n?```/g, '').trim();
    
    const analysisResult = JSON.parse(jsonString);

    res.json(analysisResult);
  } catch (error) {
    console.error('Error analyzing text:', error);
    res.status(500).json({ error: 'Failed to analyze the text due to server error or AI API failure.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
