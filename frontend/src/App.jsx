import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, CheckCircle, AlertTriangle, AlertCircle, Copy, History, Loader2, Sparkles, XCircle, Info, ImagePlus, X } from 'lucide-react';
import clsx from 'clsx';

const API_URL = 'http://localhost:5000/api/analyze';

const SAMPLE_TEXTS = [
  {
    title: "Clickbait Title",
    content: "SHOCKING TRUTH REVEALED: Drinking this one weird liquid every morning guarantees you will lose 50 pounds in a week! Doctors hate this secret! Click here before it's taken down forever!!!"
  },
  {
    title: "Political Bias",
    content: "The opposition party's latest catastrophic policy is clearly designed to destroy our economy. Only our beloved leader can save us from their malicious and greedy intentions. Wake up, people!"
  },
  {
    title: "Genuine News",
    content: "NASA successfully launched its new weather satellite today. The satellite aims to improve forecasting of severe storms and climate monitoring over the next decade. Scientists report the launch went exactly as planned."
  }
];

function App() {
  const [inputText, setInputText] = useState('');
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageBase64(null);
  };

  const handleAnalyze = async () => {
    if (!inputText.trim() && !imageBase64) {
      setError('Please enter some text or upload an image to analyze.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post(API_URL, { text: inputText, image: imageBase64 });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to the server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict) => {
    if (verdict === 'Likely Fake') return 'text-red-500';
    if (verdict === 'Possibly Misleading') return 'text-yellow-500';
    return 'text-green-500';
  };

  const getVerdictBg = (verdict) => {
    if (verdict === 'Likely Fake') return 'bg-red-500/10 border-red-500/30';
    if (verdict === 'Possibly Misleading') return 'bg-yellow-500/10 border-yellow-500/30';
    return 'bg-green-500/10 border-green-500/30';
  };

  const getVerdictIcon = (verdict) => {
    if (verdict === 'Likely Fake') return <XCircle className="w-8 h-8 text-red-500" />;
    if (verdict === 'Possibly Misleading') return <AlertTriangle className="w-8 h-8 text-yellow-500" />;
    return <CheckCircle className="w-8 h-8 text-green-500" />;
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-blue-500/30">
      

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-start p-4 sm:p-8">
        
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mt-8 mb-12"
        >
          <h1 className="text-4xl sm:text-6xl font-extrabold mb-6 tracking-tight">
            AI Fake News <span className="text-gradient">Detector</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 mb-8 leading-relaxed">
            Analyze news content using AI-powered reasoning and misinformation detection. Uncover hidden biases, emotional manipulation, and verify the authenticity of what you read.
          </p>
        </motion.div>

        {/* Input Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-4xl relative"
        >
          {/* Glowing background effect */}
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-20 transition duration-1000 group-hover:opacity-40"></div>
          
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Paste Article, Headline, or Post
              </label>
              
              <div className="flex gap-2 hidden sm:flex">
                {SAMPLE_TEXTS.map((sample, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setInputText(sample.content)}
                    className="text-xs px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-300 transition"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              className="w-full h-48 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition"
              placeholder="Paste the text you want to analyze here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />

            {imageBase64 && (
              <div className="mt-4 relative inline-block">
                <img src={imageBase64} alt="Uploaded preview" className="max-h-48 rounded-xl border border-slate-700 shadow-md" />
                <button 
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-start gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              
              <div>
                <input 
                  type="file" 
                  accept="image/*" 
                  id="image-upload" 
                  className="hidden" 
                  onChange={handleImageUpload}
                />
                <label 
                  htmlFor="image-upload" 
                  className="cursor-pointer px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 text-sm font-medium flex items-center gap-2 transition"
                >
                  <ImagePlus className="w-4 h-4" />
                  {imageBase64 ? 'Change Image' : 'Upload Image'}
                </label>
              </div>

              <button
                onClick={handleAnalyze}
                disabled={loading || (!inputText.trim() && !imageBase64)}
                className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Analyze Content
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-4xl mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              
              {/* Verdict Card */}
              <div className={clsx("col-span-1 md:col-span-3 border rounded-2xl p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6", getVerdictBg(result.verdict))}>
                <div className="p-4 bg-white/5 rounded-full shrink-0">
                  {getVerdictIcon(result.verdict)}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h2 className={clsx("text-2xl font-bold mb-2", getVerdictColor(result.verdict))}>
                    {result.verdict}
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                    {result.explanation}
                  </p>
                </div>
                <div className="shrink-0 text-center flex flex-col items-center justify-center bg-black/20 p-4 rounded-xl border border-white/5 min-w-[120px]">
                  <span className="text-3xl font-black text-white">{result.riskPercentage}%</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">Risk Score</span>
                </div>
              </div>

              {/* Confidence & Bias */}
              <div className="col-span-1 border border-slate-800 bg-slate-900/50 rounded-2xl p-6 flex flex-col gap-4">
                <div>
                  <h3 className="text-sm text-slate-400 font-semibold mb-1 flex items-center gap-2">
                    <Info className="w-4 h-4" /> Confidence Level
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={clsx("h-full rounded-full transition-all duration-1000", 
                          result.confidenceLevel === 'High' ? 'w-full bg-green-500' :
                          result.confidenceLevel === 'Medium' ? 'w-2/3 bg-yellow-500' : 'w-1/3 bg-red-500'
                        )}
                      />
                    </div>
                    <span className="text-sm font-medium text-white">{result.confidenceLevel}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="text-sm text-slate-400 font-semibold mb-2 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" /> Bias Detection
                  </h3>
                  <p className="text-sm text-slate-300">
                    {result.biasDetection || 'No significant bias detected.'}
                  </p>
                </div>
              </div>

              {/* Suspicious Phrases */}
              <div className="col-span-1 md:col-span-2 border border-slate-800 bg-slate-900/50 rounded-2xl p-6">
                <h3 className="text-sm text-slate-400 font-semibold mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" /> Highlighted Suspicious Phrases
                </h3>
                {result.suspiciousPhrases && result.suspiciousPhrases.length > 0 ? (
                  <ul className="space-y-2">
                    {result.suspiciousPhrases.map((phrase, idx) => (
                      <li key={idx} className="bg-slate-800/50 border border-slate-700/50 px-3 py-2 rounded-lg text-sm text-slate-300 flex items-start gap-2">
                        <span className="text-yellow-500 mt-1">•</span>
                        <span>"{phrase}"</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex items-center gap-2 text-slate-500 text-sm italic h-full pb-4">
                    <CheckCircle className="w-4 h-4" /> No suspicious phrases flagged.
                  </div>
                )}
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 bg-black/20 mt-12 py-8 text-center text-slate-500 text-sm">
        <p>Built using React, Node.js, Express, and Gemini AI</p>
      </footer>
    </div>
  );
}

export default App;
