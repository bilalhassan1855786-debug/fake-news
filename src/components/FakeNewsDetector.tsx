'use client';

import { useState } from 'react';

interface Analysis {
  verdict: 'REAL' | 'FAKE' | 'MISLEADING' | 'UNVERIFIED' | 'SATIRE';
  credibilityScore: number;
  confidence: number;
  summary: string;
  redFlags: string[];
  positiveIndicators: string[];
  claimsAnalysis: { claim: string; assessment: string; explanation: string }[];
  writingStyle: { tone: string; qualityScore: number; issues: string[] };
  recommendation: string;
  category: string;
}

const verdictConfig = {
  REAL:       { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)',  icon: '✅', label: 'Likely Real' },
  FAKE:       { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   icon: '❌', label: 'Likely Fake' },
  MISLEADING: { color: '#f97316', bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.3)',  icon: '⚠️', label: 'Misleading' },
  UNVERIFIED: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  icon: '🔍', label: 'Unverified' },
  SATIRE:     { color: '#a855f7', bg: 'rgba(168,85,247,0.1)',  border: 'rgba(168,85,247,0.3)',  icon: '😄', label: 'Satire' },
};

const assessmentColors: Record<string, string> = {
  True: '#10b981', False: '#ef4444', Misleading: '#f97316', Unverifiable: '#6b7280',
};

const sampleNews = [
  { label: '📰 Sample 1', text: 'Scientists have discovered that drinking 8 glasses of water daily can cure all types of cancer, according to a study from Harvard University. The study claims that 95% of cancer patients who followed this regimen were completely cured within 30 days. Doctors are "hiding" this cure to keep patients dependent on expensive medications.' },
  { label: '🗞️ Sample 2', text: 'Pakistan successfully launched its first domestically built satellite, PakSat-3, into orbit yesterday. The Pakistan Space and Upper Atmosphere Research Commission (SUPARCO) confirmed the successful launch. The satellite will provide enhanced communication services across the country.' },
];

export default function FakeNewsDetector() {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyze = async () => {
    if (!text.trim()) { setError('Please enter some news text'); return; }
    setLoading(true); setError(''); setAnalysis(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, url }),
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setAnalysis(data);
    } catch { setError('Analysis failed. Try again.'); }
    finally { setLoading(false); }
  };

  const verdict = analysis ? verdictConfig[analysis.verdict] : null;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a0a 50%, #0a1a2e 100%)',
      fontFamily: "'Inter', sans-serif", color: 'white',
    }}>
      {/* Header */}
      <div style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(239,68,68,0.2)', padding: '20px 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, #ef4444, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>🔎</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, background: 'linear-gradient(90deg, #ef4444, #f59e0b, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              TruthGuard AI
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Fake News Detector • Powered by Llama 3.3-70B</p>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px' }}>
        {/* Input Section */}
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 20, padding: 28, marginBottom: 28 }}>
          <h2 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 700 }}>📋 Paste News Article</h2>

          {/* Sample Buttons */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            {sampleNews.map(s => (
              <button key={s.label} onClick={() => setText(s.text)} style={{
                padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)',
                background: 'rgba(239,68,68,0.08)', color: '#ef4444',
                cursor: 'pointer', fontSize: 13, fontWeight: 600,
              }}>{s.label}</button>
            ))}
          </div>

          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste the news headline and article text here for analysis..."
            rows={6}
            style={{
              width: '100%', padding: '16px', boxSizing: 'border-box',
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, color: 'white', fontSize: 14, resize: 'vertical',
              outline: 'none', lineHeight: 1.7,
            }}
          />

          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="Source URL (optional) — https://..."
            style={{
              width: '100%', marginTop: 12, padding: '12px 16px', boxSizing: 'border-box',
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, color: 'white', fontSize: 14, outline: 'none',
            }}
          />

          {error && <p style={{ color: '#ef4444', marginTop: 10, fontSize: 13 }}>❌ {error}</p>}

          <button
            onClick={analyze}
            disabled={loading || !text.trim()}
            style={{
              marginTop: 16, padding: '14px 36px', borderRadius: 12, border: 'none', cursor: 'pointer',
              background: text.trim() && !loading ? 'linear-gradient(135deg, #ef4444, #f59e0b)' : 'rgba(255,255,255,0.1)',
              color: 'white', fontWeight: 800, fontSize: 16,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '🔄 Analyzing...' : '🔎 Analyze for Fake News'}
          </button>
        </div>

        {/* Results */}
        {analysis && verdict && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Verdict Card */}
            <div style={{
              gridColumn: '1 / -1',
              background: verdict.bg, border: `2px solid ${verdict.border}`,
              borderRadius: 20, padding: 32, textAlign: 'center',
            }}>
              <div style={{ fontSize: 56, marginBottom: 8 }}>{verdict.icon}</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: verdict.color, marginBottom: 4 }}>
                {verdict.label}
              </div>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 24 }}>
                Category: {analysis.category} • AI Confidence: {analysis.confidence}%
              </div>

              {/* Score Bars */}
              <div style={{ maxWidth: 500, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Credibility Score', value: analysis.credibilityScore, color: verdict.color },
                  { label: 'Writing Quality', value: analysis.writingStyle.qualityScore, color: '#a855f7' },
                ].map(bar => (
                  <div key={bar.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13 }}>{bar.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: bar.color }}>{bar.value}/100</span>
                    </div>
                    <div style={{ height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 6 }}>
                      <div style={{ height: '100%', width: `${bar.value}%`, borderRadius: 6, background: bar.color, transition: 'width 1s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: '#a855f7' }}>📊 Analysis Summary</h3>
              <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,0.8)' }}>{analysis.summary}</p>
              <div style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 11, color: '#a855f7', fontWeight: 700, marginBottom: 4 }}>💡 RECOMMENDATION</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{analysis.recommendation}</div>
              </div>
            </div>

            {/* Writing Style */}
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: '#06b6d4' }}>✍️ Writing Style</h3>
              <div style={{ display: 'inline-block', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.3)', borderRadius: 8, padding: '4px 12px', fontSize: 13, color: '#06b6d4', fontWeight: 700, marginBottom: 12 }}>
                Tone: {analysis.writingStyle.tone}
              </div>
              {analysis.writingStyle.issues.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {analysis.writingStyle.issues.map((issue, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                      <span style={{ color: '#f97316', flexShrink: 0 }}>⚠</span> {issue}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Red Flags */}
            {analysis.redFlags.length > 0 && (
              <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 16, padding: 24 }}>
                <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: '#ef4444' }}>🚩 Red Flags</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {analysis.redFlags.map((flag, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                      <span style={{ color: '#ef4444', flexShrink: 0 }}>●</span> {flag}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Positive Indicators */}
            {analysis.positiveIndicators.length > 0 && (
              <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 16, padding: 24 }}>
                <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: '#10b981' }}>✅ Credibility Factors</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {analysis.positiveIndicators.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                      <span style={{ color: '#10b981', flexShrink: 0 }}>●</span> {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Claims Analysis */}
            {analysis.claimsAnalysis.length > 0 && (
              <div style={{ gridColumn: '1 / -1', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 24 }}>
                <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#f59e0b' }}>🔬 Claims Analysis</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {analysis.claimsAnalysis.map((claim, i) => (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, flex: 1, marginRight: 12 }}>"{claim.claim}"</div>
                        <span style={{
                          flexShrink: 0, padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700,
                          background: `${assessmentColors[claim.assessment] || '#6b7280'}15`,
                          color: assessmentColors[claim.assessment] || '#6b7280',
                          border: `1px solid ${assessmentColors[claim.assessment] || '#6b7280'}30`,
                        }}>{claim.assessment}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{claim.explanation}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}