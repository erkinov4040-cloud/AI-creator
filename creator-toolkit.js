/* ============================================================
   KinetiX — creator-toolkit.js
   Viral Content Pack Generator via Anthropic API
   ============================================================ */

/* ── STATE ── */
let selectedPlatform = 'YouTube';
let selectedCtSport  = 'Calisthenics';
let selectedVibe     = 'Hype';

/* ── PLATFORM ── */
document.querySelectorAll('#platformGrid .sport-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#platformGrid .sport-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPlatform = btn.dataset.platform;
  });
});

/* ── SPORT ── */
document.querySelectorAll('#ctSportGrid .sport-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#ctSportGrid .sport-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedCtSport = btn.dataset.ctsport;
  });
});

/* ── VIBE ── */
document.querySelectorAll('#vibeSelector .depth-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vibeSelector .depth-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedVibe = btn.dataset.vibe;
  });
});

/* ── LOADING MESSAGES ── */
const CREATOR_LOADING = [
  'Activating Creator AI...',
  'Studying viral patterns...',
  'Crafting hook-first titles...',
  'Injecting street energy...',
  'Packaging your content pack...',
];

/* ── GENERATE BUTTON ── */
document.getElementById('generateBtn').addEventListener('click', runGeneration);

async function runGeneration() {
  const desc      = document.getElementById('videoDesc').value.trim();
  const platform  = selectedPlatform;
  const sport     = selectedCtSport;
  const vibe      = selectedVibe;
  const wantTitles   = document.getElementById('chkTitles').checked;
  const wantDesc     = document.getElementById('chkDesc').checked;
  const wantCaptions = document.getElementById('chkCaptions').checked;
  const wantHashtags = document.getElementById('chkHashtags').checked;

  if (!desc) {
    document.getElementById('videoDesc').focus();
    document.getElementById('videoDesc').style.borderColor = 'var(--red)';
    setTimeout(() => { document.getElementById('videoDesc').style.borderColor = ''; }, 2000);
    return;
  }

  setUIState('loading');

  let msgIdx = 0;
  const loadingTextEl = document.getElementById('loadingText');
  const loadingBarEl  = document.getElementById('loadingBar');
  loadingBarEl.style.width = '0%';

  const msgInterval = setInterval(() => {
    if (msgIdx < CREATOR_LOADING.length - 1) msgIdx++;
    loadingTextEl.textContent = CREATOR_LOADING[msgIdx];
    loadingBarEl.style.width  = `${((msgIdx + 1) / CREATOR_LOADING.length) * 100}%`;
  }, 800);

  const wantList = [];
  if (wantTitles)   wantList.push('5 viral titles optimized for ' + platform);
  if (wantDesc)     wantList.push('full video description (150-250 words)');
  if (wantCaptions) wantList.push('3 street-slang captions (short, punchy, global street culture language)');
  if (wantHashtags) wantList.push('15-20 strategic hashtags');

  const systemPrompt = `You are KinetiX Creator, the world's most elite sports content strategist. You combine the algorithmic precision of a top YouTube strategist with the raw street energy of viral sports creators across TikTok, YouTube, and Instagram. You know every global street culture reference — UK drill, NYC trap, Brazilian funk, Tokyo street, Lagos hustle.

Generate content that is authentic, high-energy, and engineered to go viral. Your titles use proven psychology: curiosity gaps, power words, specific numbers, and emotional triggers. Your street captions feel real — not corporate.`;

  const userPrompt = `Platform: ${platform}
Sport / Niche: ${sport}
Video Vibe: ${vibe}
Video Description: ${desc}

Generate the following: ${wantList.join(', ')}.

Return ONLY valid JSON with this structure (include only the keys for what was requested):
{
  ${wantTitles ? `"titles": ["<title 1>", "<title 2>", "<title 3>", "<title 4>", "<title 5>"],` : ''}
  ${wantDesc   ? `"description": "<full 150-250 word video description with natural keyword placement and strong opening hook>",` : ''}
  ${wantCaptions ? `"captions": ["<short punchy street-slang caption 1>", "<caption 2>", "<caption 3>"],` : ''}
  ${wantHashtags ? `"hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5", "#tag6", "#tag7", "#tag8", "#tag9", "#tag10", "#tag11", "#tag12", "#tag13", "#tag14", "#tag15"]` : '"_placeholder": true'}
}

Make titles impossible to scroll past. Make captions sound like a real athlete who grew up on the streets, not an AI. Include global street language variety.`;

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

    const data    = await response.json();
    const rawText = data.content.filter(c => c.type === 'text').map(c => c.text).join('');
    const cleaned = rawText.replace(/```json|```/g, '').trim();
    const result  = JSON.parse(cleaned);

    await new Promise(r => setTimeout(r, 350));
    renderCreatorOutput(result, { wantTitles, wantDesc, wantCaptions, wantHashtags });
    setUIState('results');
    document.getElementById('panelStatus').textContent = 'Pack Ready';

  } catch (err) {
    clearInterval(msgInterval);
    console.error('Generator error:', err);
    const demo = buildDemoContent(sport, vibe, platform, { wantTitles, wantDesc, wantCaptions, wantHashtags });
    await new Promise(r => setTimeout(r, 350));
    renderCreatorOutput(demo, { wantTitles, wantDesc, wantCaptions, wantHashtags });
    setUIState('results');
    document.getElementById('panelStatus').textContent = 'Demo Mode';
  }
}

/* ── RENDER ── */
function renderCreatorOutput(data, flags) {
  const container = document.getElementById('creatorOutput');
  container.innerHTML = '';

  if (flags.wantTitles && data.titles) {
    container.appendChild(buildBlock(
      '🎯 Viral Titles',
      data.titles.map(t => `<div class="output-title-item" title="Click to copy" onclick="copyText('${t.replace(/'/g, "\\'")}', this)">${t}</div>`).join(''),
      data.titles.join('\n')
    ));
  }

  if (flags.wantDesc && data.description) {
    container.appendChild(buildBlock(
      '📋 Video Description',
      `<p class="output-desc">${data.description}</p>`,
      data.description
    ));
  }

  if (flags.wantCaptions && data.captions) {
    container.appendChild(buildBlock(
      '🌍 Street-Slang Captions',
      data.captions.map(c => `<div class="output-title-item" onclick="copyText('${c.replace(/'/g, "\\'")}', this)">${c}</div>`).join(''),
      data.captions.join('\n\n')
    ));
  }

  if (flags.wantHashtags && data.hashtags) {
    container.appendChild(buildBlock(
      '# Hashtag Pack',
      `<div class="output-hashtags">${data.hashtags.map(h => `<span class="hashtag-pill">${h}</span>`).join('')}</div>`,
      data.hashtags.join(' ')
    ));
  }

  // Copy all / regen
  document.getElementById('copyAllBtn').onclick = () => {
    let allText = '=== KinetiX Content Pack ===\n\n';
    if (data.titles)    allText += 'TITLES:\n' + data.titles.join('\n') + '\n\n';
    if (data.description) allText += 'DESCRIPTION:\n' + data.description + '\n\n';
    if (data.captions)  allText += 'CAPTIONS:\n' + data.captions.join('\n\n') + '\n\n';
    if (data.hashtags)  allText += 'HASHTAGS:\n' + data.hashtags.join(' ') + '\n';
    navigator.clipboard.writeText(allText).then(() => {
      const btn = document.getElementById('copyAllBtn');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy All'; }, 2000);
    });
  };

  document.getElementById('regenerateBtn').onclick = runGeneration;
}

function buildBlock(title, bodyHTML, rawText) {
  const div = document.createElement('div');
  div.className = 'output-block';
  div.innerHTML = `
    <div class="output-block-header">
      <span class="output-block-title">${title}</span>
      <button class="copy-block-btn" onclick="navigator.clipboard.writeText(\`${rawText.replace(/`/g, '\\`')}\`).then(() => { this.textContent = 'Copied!'; setTimeout(() => { this.textContent = 'Copy'; }, 1500); })">Copy</button>
    </div>
    <div class="output-block-body">${bodyHTML}</div>
  `;
  return div;
}

window.copyText = function(text, el) {
  navigator.clipboard.writeText(text).then(() => {
    const orig = el.textContent;
    el.style.borderColor = 'var(--red)';
    el.style.color = 'var(--red)';
    setTimeout(() => {
      el.style.borderColor = '';
      el.style.color = '';
    }, 1200);
  });
};

/* ── UI STATE ── */
function setUIState(state) {
  document.getElementById('resultsIdle').style.display    = state === 'idle'    ? 'flex' : 'none';
  document.getElementById('resultsLoading').style.display = state === 'loading' ? 'flex' : 'none';
  document.getElementById('resultsOutput').style.display  = state === 'results' ? 'flex' : 'none';
}

/* ── DEMO FALLBACK ── */
function buildDemoContent(sport, vibe, platform, flags) {
  const result = {};
  if (flags.wantTitles) result.titles = [
    `I Did 1000 ${sport} Reps Every Day for 30 Days (This Changed My Body)`,
    `The ${sport} Secret Nobody Talks About (I Gained 15lbs of Muscle)`,
    `This ONE ${sport} Drill Will Make You ELITE in 30 Days`,
    `I Trained Like an Underground ${sport} Champion for a Week`,
    `Why 99% of ${sport} Athletes Are Training WRONG (Fix This Now)`
  ];
  if (flags.wantDesc) result.description = `What's up everyone — this video is going to change how you think about ${sport} training. I've been in the game for years and I'm dropping the tactics that nobody in the community is talking about.

In today's video, I break down the exact technique that took my performance from average to elite in just 8 weeks. No fluff, no supplements, no excuses — just raw, honest training science and street knowledge.

Whether you're a beginner or an advanced athlete, this system works because it attacks the fundamentals that everyone else skips. I'll show you the biggest mistake I see ${sport} athletes making and how to fix it today.

Drop a 🔥 in the comments if you're going to try this. Subscribe for more no-nonsense ${sport} content every week. Let's get it.`;
  if (flags.wantCaptions) result.captions = [
    `No cap, this ${sport} drill hit different 🔥 Built different out here`,
    `Yute don't sleep on the basics — this is how you level up fr fr 💪`,
    `Sangue bom não mente — grind don't lie 🏆 #${sport.replace(' ', '')}`
  ];
  if (flags.wantHashtags) result.hashtags = [
    `#${sport.replace(' ', '')}`, '#FitnessMotivation', '#AthleteLife',
    '#Calisthenics', '#WorkoutInspiration', '#GrindMentality',
    '#FitnessTikTok', '#StreetWorkout', '#EpicPhysique',
    '#TrainHard', '#NoCap', '#GymTok', '#FitnessGoals',
    '#EliteAthlete', '#BodyTransformation'
  ];
  return result;
}
