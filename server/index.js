require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { scrapeArticle } = require('./scraper');
const { getCredibilityScore, generateExplanation } = require('./classifier');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// MongoDB Schema
const assessmentSchema = new mongoose.Schema({
  url: String,
  title: String,
  textSnippet: String,
  score: Number,
  explanation: String,
  date: { type: Date, default: Date.now }
});

const Assessment = mongoose.model('Assessment', assessmentSchema);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

app.post('/api/assess', async (req, res) => {
  try {
    const { url, text } = req.body;

    if (!url && !text) {
      return res.status(400).json({ error: 'Provide URL or text' });
    }

    let content = '';
    let title = 'Direct Text Input';

    if (url) {
      const result = await scrapeArticle(url);
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      content = result.text;
      title = url;
    } else {
      content = text.trim();
    }

    const score = await getCredibilityScore(content);
    const explanation = generateExplanation(content, score);

    // Save to DB
    const assessment = new Assessment({
      url,
      title,
      textSnippet: content.slice(0, 200),
      score,
      explanation
    });
    await assessment.save();

    const verdict = score >= 80 ? "Highly Credible" :
                    score >= 60 ? "Likely Credible" :
                    score >= 40 ? "Questionable" : "Likely Unreliable";

    res.json({ score, explanation, verdict, title });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});