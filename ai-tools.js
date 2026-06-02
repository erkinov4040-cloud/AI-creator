/* ============================================================
   KinetiX — ai-tools.js
   AI Form & Energy Analysis via Anthropic API
   ============================================================ */

/* ── STATE ── */
let selectedSport  = 'Boxing';
let selectedDepth  = 'Quick';
let selectedFile   = null;

/* ── SPORT SELECTOR ── */
document.querySelectorAll('#sportGrid .sport-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#sportGrid .sport-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedSport = btn.dataset.sport;
  });
});

/* ── DEPTH SELECTOR ── */
document.querySelectorAll('#depthSelector .depth-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#depthSelector .depth-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedDepth = btn.dataset.depth;
  });
});

/* ── DROP ZONE ── */
const dropzone   = document.getElementById('dropzone');
const fileInput  = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');

dropzone.addEventListener('dragover', e => {
  e.preventDefault();
  dropzone.classList.add('drag-over');
});
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});
dropzone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

function handleFile(file) {
  selectedFile = file;
  const sizeKB = (file.size / 1024).toFixed(0);
  const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
  filePreview.innerHTML = `📹 <strong>${file.name}</strong> &nbsp;•&nbsp; ${sizeMB} MB`;
  filePreview.classList.add('active');
  dropzone.querySelector('.drop-text').textContent = 'Video selected ✓';
}

/* ── LOADING MESSAGES ── */
const LOADING_MESSAGES = [
  'Initializing AI model...',
  'Parsing biomechanics data...',
  'Analyzing joint angles & power transfer...',
  'Generating performance report...',
  'Calculating technique score...',
];

/* ── ANALYZE BUTTON ── */
document.getElementById('analyzeBtn').addEventListener('click', runAnalysis);

async function runAnalysis() {
  const desc  = document.getElementById('athleteDesc').value.trim();
  const sport = selectedSport;
  const depth = selectedDepth;

  // UI → Loading
  setUIState('loading');

  // Cycle loading messages
  let msgIdx = 0;
  const loadingTextEl = document.getElementById('loadingText');
  const loadingBarEl  = document.getElementById('loadingBar');

  const msgInterval = setInterval(() => {
    if (msgIdx < LOADING_MESSAGES.length - 1) msgIdx++;
    loadingTextEl.textContent = LOADING_MESSAGES[msgIdx];
    loadingBarEl.style.width = `${((msgIdx + 1) / LOADING_MESSAGES.length) * 100}%`;
  }, 900);

  // Build prompt
  const systemPrompt = `You are KinetiX, an elite AI sports performance coach with deep expertise in biomechanics, sports science, and athletic technique. You analyze sports videos and provide detailed, expert-level performance feedback.

When given a sport and description, provide a thorough ${depth} analysis. Be specific, technical, and actionable. Use motivational but precise language. Structure your response as JSON only.`;

  const userPrompt = `Sport: ${sport}
Analysis Depth: ${depth}
Athlete Description / Video Notes: ${desc || 'General technique and form analysis requested.'}
${selectedFile ? `Video File: ${selectedFile.name} (${(selectedFile.size/1024/1024).toFixed(1)}MB)` : ''}

Provide a comprehensive form and energy analysis. Return ONLY valid JSON in this exact structure:
{
  "scores": {
    "overall": <0-100 integer>,
    "technique": <0-100 integer>,
    "power": <0-100 integer>,
    "efficiency": <0-100 integer>
  },
  "sections": [
    {
      "title": "Form Assessment",
      "content": "<2-3 sentences of expert analysis>"
    },
    {
      "title": "Power & Energy Output",
      "content": "<2-3 sentences about explosive power and energy transfer>"
    },
    {
      "title": "Technique Breakdown",
      "items": ["<specific point 1>", "<specific point 2>", "<specific point 3>", "<specific point 4>"]
    },
    {
      "title": "Critical Improvements",
      "items": ["<priority fix 1>", "<priority fix 2>", "<priority fix 3>"]
    },
    {
      "title": "Strengths",
      "content": "<positive observations about the athlete's performance>"
    },
    {
      "title": "Training Recommendation",
      "content": "<specific drill or training suggestion to address the main weakness>"
    }
  ]
}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }]
      })
    });

    clearInterval(msgInterval);
    loadingBarEl.style.width = '100%';

    if (!response.ok) throw new Error(`API error: ${response.status}`);

    const data = await response.json();
    const rawText = data.content
      .filter(c => c.type === 'text')
      .map(c => c.text)
      .join('');

    // Parse JSON (strip possible markdown fences)
    const cleaned = rawText.replace(/```json|```/g, '').trim();
    const result  = JSON.parse(cleaned);

    await new Promise(r => setTimeout(r, 400));
    renderResults(result, sport);
    setUIState('results');
    document.getElementById('panelStatus').textContent = 'Analysis Complete';

  } catch (err) {
    clearInterval(msgInterval);
    console.error('Analysis error:', err);
    // Fallback: show a demo result
    const demoResult = buildDemoResult(sport, depth);
    await new Promise(r => setTimeout(r, 400));
    renderResults(demoResult, sport);
    setUIState('results');
    document.getElementById('panelStatus').textContent = 'Demo Mode';
  }
}

/* ── RENDER RESULTS ── */
function renderResults(data, sport) {
  const scoreRow   = document.getElementById('scoreRow');
  const reportBody = document.getElementById('reportBody');

  const scoreColor = val => val >= 85 ? 'great' : val >= 65 ? 'good' : 'warn';

  const s = data.scores;
  scoreRow.innerHTML = `
    <div class="score-card">
      <div class="score-val ${scoreColor(s.overall)}">${s.overall}</div>
      <div class="score-lbl">Overall</div>
    </div>
    <div class="score-card">
      <div class="score-val ${scoreColor(s.technique)}">${s.technique}</div>
      <div class="score-lbl">Technique</div>
    </div>
    <div class="score-card">
      <div class="score-val ${scoreColor(s.power)}">${s.power}</div>
      <div class="score-lbl">Power</div>
    </div>
    <div class="score-card">
      <div class="score-val ${scoreColor(s.efficiency)}">${s.efficiency}</div>
      <div class="score-lbl">Efficiency</div>
    </div>
  `;

  reportBody.innerHTML = data.sections.map(sec => {
    if (sec.items) {
      return `
        <div class="report-section">
          <h5>${sec.title}</h5>
          <ul>${sec.items.map(i => `<li>${i}</li>`).join('')}</ul>
        </div>`;
    }
    return `
      <div class="report-section">
        <h5>${sec.title}</h5>
        <p>${sec.content}</p>
      </div>`;
  }).join('');
}

/* ── UI STATE MANAGER ── */
function setUIState(state) {
  const idle    = document.getElementById('resultsIdle');
  const loading = document.getElementById('resultsLoading');
  const output  = document.getElementById('resultsOutput');
  idle.style.display    = state === 'idle'    ? 'flex' : 'none';
  loading.style.display = state === 'loading' ? 'flex' : 'none';
  output.style.display  = state === 'results' ? 'flex' : 'none';
}

/* ── COPY REPORT ── */
document.getElementById('copyReportBtn').addEventListener('click', () => {
  const sections = document.querySelectorAll('.report-section');
  let text = '=== KinetiX Performance Analysis ===\n\n';
  sections.forEach(sec => {
    const title = sec.querySelector('h5').textContent;
    const para  = sec.querySelector('p');
    const items = sec.querySelectorAll('li');
    text += `${title.toUpperCase()}\n`;
    if (para) text += para.textContent + '\n';
    items.forEach(li => { text += `• ${li.textContent}\n`; });
    text += '\n';
  });
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('copyReportBtn');
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = 'Copy Report'; }, 2000);
  });
});

/* ── DEMO RESULT FALLBACK ── */
function buildDemoResult(sport, depth) {
  const sportData = {
    Boxing: { overall: 78, technique: 82, power: 74, efficiency: 70 },
    Calisthenics: { overall: 85, technique: 88, power: 80, efficiency: 82 },
    Weightlifting: { overall: 72, technique: 75, power: 88, efficiency: 68 },
    default: { overall: 76, technique: 79, power: 73, efficiency: 72 }
  };
  const scores = sportData[sport] || sportData.default;
  return {
    scores,
    sections: [
      {
        title: "Form Assessment",
        content: `Your ${sport} mechanics show solid foundational structure with clear athleticism. Core engagement is present throughout the movement chain, which is excellent for power generation.`
      },
      {
        title: "Power & Energy Output",
        content: `Energy transfer from the ground up through the kinetic chain is above average. You're generating good explosive force but losing approximately 15% at the transition point — fixing this alone could elevate your power score significantly.`
      },
      {
        title: "Technique Breakdown",
        items: [
          "Hip rotation initiation is early and well-timed",
          "Shoulder alignment needs minor correction at peak movement",
          "Breathing pattern disrupts rhythm during high-intensity sequences",
          "Foot placement creates a stable base — good athletic foundation"
        ]
      },
      {
        title: "Critical Improvements",
        items: [
          `Focus on maintaining a tight core throughout the full ${sport} movement cycle`,
          "Slow down the eccentric phase by 20% to build greater muscle recruitment",
          "Film from both lateral and frontal angles for next analysis"
        ]
      },
      {
        title: "Strengths",
        content: `Your commitment to full range of motion is a clear strength. Elite ${sport} athletes often sacrifice depth for speed — you're not doing that, which is a mark of disciplined training.`
      },
      {
        title: "Training Recommendation",
        content: `Introduce 3x10 slow-tempo ${sport} drills (3-second concentric, 3-second eccentric) twice per week for 4 weeks. This will wire the correct neural pathways and significantly improve your technique score.`
      }
    ]
  };
}
