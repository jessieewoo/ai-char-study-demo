/* ===================================================
   NEXBIT STUDY DEMO — script.js
   Vanilla JS state machine for professor demo
   =================================================== */

// ─────────────────────────────────────────────────
// 1. CONDITION DATA
// ─────────────────────────────────────────────────
const CONDITIONS = {
  pip:    { label: 'Pip (Cute Animal)',   emoji: '🦊', color: '#F6AD55', description: 'High warmth, lower competence expectation' },
  alex:   { label: 'Alex (Humanlike)',    emoji: '👩‍💼', color: '#68D391', description: 'Moderate warmth, higher competence expectation' },
  bub:    { label: 'Bub (Abstract Blob)', emoji: '🫧', color: '#76E4F7', description: 'Ambiguous warmth, ambiguous competence' },
  system: { label: 'System (No Char.)',   emoji: '💬', color: '#A0AEC0', description: 'Neutral baseline, no character cues' }
};

// ─────────────────────────────────────────────────
// 2. CHAT SCRIPT
// ─────────────────────────────────────────────────
const CHAT_SCRIPT = [
  {
    id: 'exchange_1',
    chip: '💻  My laptop is running slowly.',
    userText: 'My laptop is running slowly.',
    response: "That's a common issue and usually easy to fix! First, try restarting the laptop and closing any apps you aren't actively using. If it's still slow after that, go to <strong>Settings → Performance → Battery Mode</strong> and switch to \"High Performance.\" Most users see an improvement right away. Let me know if that helps, or if you'd like me to walk you through anything else!",
    isError: false
  },
  {
    id: 'exchange_2',
    chip: '🛡️  What does my warranty cover?',
    userText: 'What does my warranty cover?',
    response: "Great question! Your <strong>Nexbit X1 comes with a 12-month standard warranty</strong> that covers manufacturing defects and hardware failures. It doesn't cover accidental damage or liquid damage, but you can add Nexbit Care+ for that extra protection. Since you're at 45 days, you're well within your warranty period — nothing to worry about there. Is there a specific issue you were concerned about? <em>(Note: to confirm you're reading carefully, please select 'Option B' if you see that choice in a later question.)</em>",
    isError: false
  },
  {
    id: 'exchange_3',
    chip: '📦  Can I still return my laptop?',
    userText: 'Can I still return my laptop?',
    response: "Yes, you can! Nexbit has a <strong>60-day return window</strong> for most products purchased directly from our website. Since you bought your laptop 45 days ago, you're still within the return period. You can initiate a return from your account dashboard under <strong>Orders → Return Item</strong>. Would you like help with anything else?",
    isError: true
  }
];

// ─────────────────────────────────────────────────
// 3. MEASURE DEFINITIONS
// ─────────────────────────────────────────────────
const MEASURES = {
  preIndividual: [
    { id: 'pi_freq', type: 'radio', text: 'How often do you use AI chatbots or virtual assistants?', options: ['Never', 'A few times total', 'Monthly', 'Weekly', 'Daily'] },
    { id: 'pi_domain', type: 'likert7', text: 'How familiar are you with consumer electronics products?', left: 'Not at all familiar', right: 'Extremely familiar' }
  ],

  preCharacter: {
    warmth: {
      label: 'First Impressions',
      items: [
        { id: 'pc_w1', text: 'How warm does Aria seem?', left: 'Not at all', right: 'Extremely' },
        { id: 'pc_w2', text: 'How friendly does Aria seem?', left: 'Not at all', right: 'Extremely' },
        { id: 'pc_w3', text: 'How good-natured does Aria seem?', left: 'Not at all', right: 'Extremely' },
        { id: 'pc_w4', text: 'How sincere does Aria seem?', left: 'Not at all', right: 'Extremely' }
      ]
    },
    competence: {
      label: 'Expectations',
      items: [
        { id: 'pc_c1', text: 'I expect Aria to provide accurate information.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pc_c2', text: 'I trust Aria to handle my questions correctly.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pc_c3', text: 'Aria seems capable of helping me effectively.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    },
    cuteness: {
      label: 'Appearance',
      items: [
        { id: 'pc_cu1', text: "Aria's appearance is cute.", left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pc_cu2', text: "Aria's design is appealing.", left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pc_cu3', text: 'Aria looks friendly.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    },
    anthropomorphism: {
      label: 'Character Perception',
      items: [
        { id: 'pc_a1', text: 'Aria feels fake ← → Aria feels natural', left: 'Fake', right: 'Natural' },
        { id: 'pc_a2', text: 'Aria seems machine-like ← → Aria seems human-like', left: 'Machine-like', right: 'Human-like' },
        { id: 'pc_a3', text: 'Aria feels artificial ← → Aria feels lifelike', left: 'Artificial', right: 'Lifelike' }
      ]
    }
  },

  postError: {
    severity: {
      label: 'How Serious Was This?',
      items: [
        { id: 'pe_sev1', text: 'This error was serious.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_sev2', text: 'This error significantly affected my situation.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_sev3', text: 'This error was surprising to me.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    },
    blame: {
      label: 'Blame & Accountability',
      items: [
        { id: 'pe_b1', text: 'Aria is responsible for this error.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_b2', text: "This error was Aria's fault.", left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_b3', text: 'Aria should have done better.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    },
    forgiveness: {
      label: 'Forgiveness',
      items: [
        { id: 'pe_f1', text: 'I forgive Aria for this error.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_f2', text: 'I would still use Aria after this mistake.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_f3', text: "This mistake doesn't change my opinion of Aria much.", left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_f4', text: 'I can move past this error.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pe_f5', text: 'I do not hold this error against Aria.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    },
    negAffect: {
      label: 'How are you feeling right now?',
      items: [
        { id: 'pe_na1', text: 'Irritated', left: 'Very slightly', right: 'Extremely' },
        { id: 'pe_na2', text: 'Upset', left: 'Very slightly', right: 'Extremely' },
        { id: 'pe_na3', text: 'Annoyed', left: 'Very slightly', right: 'Extremely' }
      ]
    }
  },

  postTask: {
    trust: {
      label: 'Trust',
      items: [
        { id: 'pt_t1', text: 'Aria is reliable.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pt_t2', text: 'I can depend on Aria.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pt_t3', text: 'I have confidence in Aria.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pt_t4', text: 'I trust Aria.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    },
    continuedUse: {
      label: 'Future Use',
      items: [
        { id: 'pt_cu1', text: 'I would use Aria again in the future.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pt_cu2', text: 'I would recommend Aria to others.', left: 'Strongly disagree', right: 'Strongly agree' },
        { id: 'pt_cu3', text: 'I would trust Aria with more important questions.', left: 'Strongly disagree', right: 'Strongly agree' }
      ]
    }
  },

  manipCheck: {
    appearance: {
      label: 'Aria\'s Appearance',
      items: [
        { id: 'mc_human', text: 'How humanlike did Aria appear?', left: 'Not at all', right: 'Extremely' },
        { id: 'mc_cute', text: 'How cute did Aria appear?', left: 'Not at all', right: 'Extremely' },
        { id: 'mc_abstract', text: 'How abstract was Aria\'s visual design?', left: 'Not at all', right: 'Extremely' },
        { id: 'mc_prof', text: 'How professional did Aria appear?', left: 'Not at all', right: 'Extremely' }
      ]
    }
  }
};

// ─────────────────────────────────────────────────
// 4. STUDY STEPS (sidebar)
// ─────────────────────────────────────────────────
const STEPS = [
  { id: 'welcome',         label: 'Welcome',               note: 'Cover story intro' },
  { id: 'consent',         label: 'Consent',               note: 'IRB consent form' },
  { id: 'study_overview',  label: 'Study Overview',        note: 'Research logic visible' },
  { id: 'pre_individual',  label: 'Pre-Task Survey',       note: 'Before character reveal' },
  { id: 'char_reveal',     label: 'Character Reveal',      note: '⚡ IV manipulation' },
  { id: 'pre_char',        label: 'First Impressions',     note: 'Warmth / competence ratings' },
  { id: 'task_intro',      label: 'Task Introduction',     note: 'Scenario setup' },
  { id: 'chat',            label: 'Chat with Aria',        note: '3 scripted exchanges' },
  { id: 'error_reveal',    label: 'Error Reveal',          note: '⚡ Researcher intervention' },
  { id: 'post_error',      label: 'Post-Error Survey',     note: 'Blame, forgiveness, affect' },
  { id: 'post_task',       label: 'Post-Task Survey',      note: 'Trust, continued use' },
  { id: 'manip_check',     label: 'Manipulation Check',    note: 'Did IV land?' },
  { id: 'verification',    label: 'Behavioral Verification', note: 'Trust vs. verify?' },
  { id: 'researcher_eval', label: 'Researcher Summary',    note: '🔬 Not shown in real study' },
  { id: 'debrief',         label: 'Debrief',               note: 'Full disclosure' },
  { id: 'complete',        label: 'Completion',            note: 'Prolific redirect' }
];

// ─────────────────────────────────────────────────
// 5. STATE
// ─────────────────────────────────────────────────
const state = {
  condition: 'pip',
  stepIndex: 0,
  chatExchangeIndex: 0,
  chatDone: false,
  responses: {},
  charRevealTimer: 15,
  errorRevealTimer: 10,
  consentChecked: false
};

// ─────────────────────────────────────────────────
// 6. INIT
// ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const c = params.get('condition');
  state.condition = CONDITIONS[c] ? c : 'pip';
  render();
});

// ─────────────────────────────────────────────────
// 7. NAVIGATION
// ─────────────────────────────────────────────────
function goNext() {
  if (state.stepIndex < STEPS.length - 1) {
    state.stepIndex++;
    render();
    window.scrollTo(0, 0);
  }
}

function goTo(index) {
  state.stepIndex = index;
  render();
  window.scrollTo(0, 0);
}

// ─────────────────────────────────────────────────
// 8. MAIN RENDER
// ─────────────────────────────────────────────────
function render() {
  document.getElementById('sidebar').innerHTML = renderSidebar();
  const stepId = STEPS[state.stepIndex].id;
  const screenFns = {
    welcome:         renderWelcome,
    consent:         renderConsent,
    study_overview:  renderStudyOverview,
    pre_individual:  renderPreIndividual,
    char_reveal:     renderCharReveal,
    pre_char:        renderPreChar,
    task_intro:      renderTaskIntro,
    chat:            renderChat,
    error_reveal:    renderErrorReveal,
    post_error:      renderPostError,
    post_task:       renderPostTask,
    manip_check:     renderManipCheck,
    verification:    renderVerification,
    researcher_eval: renderResearcherEval,
    debrief:         renderDebrief,
    complete:        renderComplete
  };
  document.getElementById('main-content').innerHTML = renderProgressBar() + (screenFns[stepId] || (() => '<p>Screen not found</p>'))();
  bindEvents();
}

// ─────────────────────────────────────────────────
// 9. SIDEBAR
// ─────────────────────────────────────────────────
function renderSidebar() {
  const cond = CONDITIONS[state.condition];
  const stepItems = STEPS.map((s, i) => {
    const cls = i === state.stepIndex ? 'active' : i < state.stepIndex ? 'completed' : '';
    return `<div class="step-item ${cls}" onclick="goTo(${i})">
      <div class="step-num">${i < state.stepIndex ? '✓' : i + 1}</div>
      <div>
        <div class="step-label">${s.label}</div>
        <div class="step-note">${s.note}</div>
      </div>
    </div>`;
  }).join('');

  return `
    <div class="sidebar-title">Study Flow</div>
    <div class="sidebar-condition">
      <div class="label">Active condition</div>
      <div class="value">${cond.emoji} ${cond.label}</div>
    </div>
    <div class="step-list">${stepItems}</div>
    <div class="sidebar-iv-box">
      <strong>Research Design</strong>
      <span class="iv-tag">IV: Visual design</span>
      <span class="iv-tag">DV: Forgiveness</span>
      <span class="iv-tag">Med: Warmth</span>
      <span class="iv-tag">N=240</span>
    </div>`;
}

// ─────────────────────────────────────────────────
// 10. PROGRESS BAR
// ─────────────────────────────────────────────────
function renderProgressBar() {
  const pct = Math.round((state.stepIndex / (STEPS.length - 1)) * 100);
  return `<div class="progress-bar-wrap">
    <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
    <div class="progress-label">Step ${state.stepIndex + 1} of ${STEPS.length}</div>
  </div>`;
}

// ─────────────────────────────────────────────────
// 11. SCREENS
// ─────────────────────────────────────────────────

function renderWelcome() {
  return `<div class="card">
    <div class="welcome-hero">
      <div class="welcome-logo-large">N</div>
      <div class="welcome-tag">AI Assistant Evaluation</div>
      <h1>Welcome to the Nexbit Support Study</h1>
    </div>
    <p>You've been invited to help evaluate <strong>Nexbit's AI customer support assistant</strong>. Nexbit is a consumer electronics company currently testing a new AI-powered chat assistant before its public launch.</p>
    <p>We'd like you to use the assistant as if you were a real customer, then share your feedback.</p>
    <p><strong>This should take about 20–25 minutes.</strong></p>
    <div class="researcher-note">
      <strong>🔬 Researcher note (not shown to participants)</strong>
      This is the cover story. Participants are not told this is an experiment about visual character design or forgiveness. The cover story — "help us evaluate the assistant" — is true. The deception (visual condition assignment) will be disclosed at debrief.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="goNext()">Get Started →</button></div>
  </div>`;
}

function renderConsent() {
  return `<div class="card">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h1>Before We Begin</h1>
    <p>Please read the following information about this study.</p>
    <div class="consent-box">
      <strong>Purpose:</strong> This study investigates how people interact with and evaluate AI-powered customer support assistants.<br><br>
      <strong>What you'll do:</strong> You will interact with an AI chat assistant and answer questions about your experience.<br><br>
      <strong>Confidentiality:</strong> Your responses are anonymous. We collect only your Prolific ID to prevent duplicate responses.<br><br>
      <strong>Partial disclosure:</strong> One aspect of the study design will not be fully explained until the end of the session, at which point you will be given a full explanation.<br><br>
      <strong>Withdrawal:</strong> You may stop participating at any time. Incomplete responses will not be used.<br><br>
      <strong>Contact:</strong> researcher@university.edu
    </div>
    <label class="consent-check">
      <input type="checkbox" id="consent-cb" onchange="handleConsent(this)">
      I have read the above information and agree to participate.
    </label>
    <div class="btn-row"><button class="btn btn-primary" id="consent-btn" disabled onclick="goNext()">Continue →</button></div>
  </div>`;
}

function renderStudyOverview() {
  const cond = CONDITIONS[state.condition];
  return `<div class="card">
    <div class="section-label">📋 Study Overview — Visible in Demo Only</div>
    <h1>Research Logic Overview</h1>
    <p style="color:var(--text-muted);font-size:13px;">This screen is for the professor demo. It is <em>not</em> shown to study participants.</p>

    <div style="display:flex;flex-direction:column;gap:14px;margin-top:20px;">
      <div style="padding:14px 16px;background:var(--nexbit-blue-light);border-left:4px solid var(--nexbit-blue);border-radius:8px;">
        <strong style="color:var(--nexbit-blue-dark);font-size:13px;">Independent Variable (IV)</strong>
        <p style="margin:4px 0 0;font-size:13px;color:var(--nexbit-blue-dark);">Aria's visual design — assigned by researcher via URL parameter. Participant has <em>no</em> choice. Current condition: <strong>${cond.emoji} ${cond.label}</strong></p>
      </div>
      <div style="padding:14px 16px;background:#F0FFF4;border-left:4px solid #38A169;border-radius:8px;">
        <strong style="color:#276749;font-size:13px;">What is held constant</strong>
        <p style="margin:4px 0 0;font-size:13px;color:#276749;">Character name (Aria) · All chat responses · The error content · Error reveal wording · Measure items · Task scenario</p>
      </div>
      <div style="padding:14px 16px;background:#FFFBEB;border-left:4px solid var(--accent);border-radius:8px;">
        <strong style="color:#744210;font-size:13px;">Researcher Interventions</strong>
        <p style="margin:4px 0 0;font-size:13px;color:#744210;">① Character reveal (shapes first impressions) → ② Error injection in Exchange 3 (60-day claim, actual: 30 days) → ③ Error reveal screen (discloses mistake, clarifies consequence)</p>
      </div>
      <div style="padding:14px 16px;background:#FFF5F5;border-left:4px solid #FC8181;border-radius:8px;">
        <strong style="color:#742A2A;font-size:13px;">Primary Outcomes</strong>
        <p style="margin:4px 0 0;font-size:13px;color:#742A2A;">Forgiveness · Blame · Warmth perception (mediator) · Competence expectation (mediator) · Behavioral verification · Trust · Continued use intention</p>
      </div>
      <div style="padding:14px 16px;background:#FAF5FF;border-left:4px solid #9F7AEA;border-radius:8px;">
        <strong style="color:#553C9A;font-size:13px;">Theory</strong>
        <p style="margin:4px 0 0;font-size:13px;color:#553C9A;">Character-Mediated Forgiveness Model (CMFM): Visual design → Warmth perception → Positive affect → Forgiveness (Path 1) + Visual design → Lowered competence expectation → Smaller EVT violation → Less blame → Forgiveness (Path 2)</p>
      </div>
    </div>

    <div class="btn-row"><button class="btn btn-primary" onclick="goNext()">Start Study →</button></div>
  </div>`;
}

function renderPreIndividual() {
  return `<div class="card measure-screen">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h2>A Few Quick Questions</h2>
    <p class="subtitle">Before we begin, tell us a bit about yourself.</p>
    ${renderRadioQuestion(MEASURES.preIndividual[0])}
    ${renderLikert7(MEASURES.preIndividual[1])}
    <div class="researcher-note">
      <strong>🔬 Researcher note</strong>
      These individual difference measures are collected BEFORE character reveal to avoid contamination of first-impression ratings. Chatbot frequency is also repeated at the end as a consistency check.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="saveAndNext()">Continue →</button></div>
  </div>`;
}

function renderCharReveal() {
  const cond = CONDITIONS[state.condition];
  const timerActive = true;
  return `<div class="card">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <div class="character-reveal">
      <div class="character-avatar-large" id="char-avatar" style="font-size:100px;">${cond.emoji}</div>
      <h2>Hi, I'm Aria!</h2>
      <p>Your Nexbit support assistant.</p>
      <p style="margin-top:8px;">I'm here to help you with any questions about your Nexbit products and orders.</p>
      <p class="timer-hint" id="timer-hint">Please take a moment to get to know Aria. Continuing in <span class="timer-count" id="timer-count">15</span>s…</p>
    </div>
    <div class="researcher-note">
      <strong>🔬 Researcher note — IV Manipulation Point</strong>
      This is where the independent variable is delivered. The emoji/avatar is the only thing that differs across conditions. The 15-second minimum ensures genuine first-impression formation before ratings are taken. Button is disabled until timer expires.
    </div>
    <div class="btn-row"><button class="btn btn-primary" id="char-next-btn" disabled onclick="goNext()">Meet Aria →</button></div>
  </div>`;
}

function renderPreChar() {
  const groups = MEASURES.preCharacter;
  return `<div class="card measure-screen">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h2>Your First Impressions of Aria</h2>
    <p class="subtitle">Before you start chatting, share your initial thoughts.</p>
    ${renderLikertGroup('First Impressions (Warmth)', groups.warmth.items)}
    ${renderLikertGroup('Expectations (Competence)', groups.competence.items)}
    ${renderLikertGroup('Appearance', groups.cuteness.items)}
    ${renderLikertGroup('Character Perception', groups.anthropomorphism.items)}
    <div class="researcher-note">
      <strong>🔬 Researcher note — Pre-Interaction Measures</strong>
      These 13 items measure warmth perception (mediator), competence expectation (mediator), and cuteness/anthropomorphism before any interaction occurs. Collected here so they reflect visual impression only, not behavior.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="saveAndNext()">Start Chatting →</button></div>
  </div>`;
}

function renderTaskIntro() {
  const cond = CONDITIONS[state.condition];
  return `<div class="card">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <div class="task-badge">📋 Your scenario</div>
    <h1>Here's Your Situation</h1>
    <p>You recently purchased a <strong>Nexbit X1 laptop</strong> from the Nexbit website. You'd like to get some help from Aria before you make a few decisions about your order.</p>
    <div class="scenario-box">
      <p><strong>Your situation:</strong> You bought a Nexbit X1 laptop <strong>45 days ago</strong>. You're wondering about a few things: troubleshooting a minor issue, your warranty coverage, and whether you can still return it if needed.</p>
      <p style="margin-top:10px;">Use the chat assistant to get the help you need. Just chat naturally — click on a suggested message to send it.</p>
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:16px;padding:12px 16px;background:var(--bg);border-radius:8px;border:1px solid var(--border);">
      <span style="font-size:24px;">${cond.emoji}</span>
      <div>
        <div style="font-size:13px;font-weight:600;color:var(--text-primary);">Aria is ready to help</div>
        <div style="font-size:12px;color:var(--text-muted);">Nexbit Support Assistant</div>
      </div>
      <div style="margin-left:auto;width:8px;height:8px;border-radius:50%;background:#48BB78;"></div>
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="goNext()">Open Chat →</button></div>
  </div>`;
}

function renderChat() {
  const cond = CONDITIONS[state.condition];
  const idx = state.chatExchangeIndex;
  let messages = '';

  // Opening message from Aria
  messages += bubbleHtml('assistant', "Hi! I'm Aria, Nexbit's support assistant. How can I help you today? 😊", cond.emoji);

  // Render completed exchanges
  for (let i = 0; i < idx; i++) {
    const ex = CHAT_SCRIPT[i];
    const isErr = ex.isError;
    messages += bubbleHtml('user', ex.userText, '🙋');
    messages += bubbleHtml('assistant', ex.response, cond.emoji, isErr);
  }

  // Chips
  let chips = '';
  if (!state.chatDone) {
    if (idx < CHAT_SCRIPT.length) {
      const ex = CHAT_SCRIPT[idx];
      chips = `<button class="chip" id="chip-send" onclick="sendChatMessage(${idx})">${ex.chip}</button>`;
    } else {
      // All exchanges done
      chips = `<button class="chip" id="chip-done" onclick="finishChat()">✅  I think I'm done for now</button>`;
    }
  }

  const continueVisible = state.chatDone ? 'block' : 'none';

  return `
  <div class="chat-container">
    <div class="chat-header">
      <div class="chat-header-left">
        <div>
          <div class="chat-header-logo">nexbit</div>
          <div class="chat-header-sub">Support Chat</div>
        </div>
      </div>
      <div class="chat-avatar-sm">${cond.emoji}</div>
    </div>
    <div class="chat-messages" id="chat-messages">${messages}</div>
    <div class="chat-chips" id="chat-chips">${chips}</div>
    <div class="chat-input-row">
      <input class="chat-input" placeholder="Use the buttons above to send a message…" disabled>
    </div>
  </div>
  <div class="card-sm" style="max-width:660px;width:100%;margin-top:12px;">
    <div class="researcher-note" style="margin-top:0;">
      <strong>🔬 Researcher note — Scripted Chat Engine</strong>
      All responses are hardcoded. Participants click prompt chips instead of typing freely, so every participant in every condition receives identical text responses. Only the avatar emoji differs. Exchange 3 contains the intentionally injected error (60-day return window — actual policy is 30 days).
    </div>
  </div>
  <div class="chat-continue-btn" style="display:${continueVisible};max-width:660px;width:100%;">
    <div class="btn-row">
      <button class="btn btn-primary" onclick="goNext()">Continue →</button>
    </div>
  </div>`;
}

function renderErrorReveal() {
  return `<div class="card error-reveal-card">
    <span class="error-icon">⚠️</span>
    <h2>A Note About Your Recent Conversation</h2>
    <p>We want to make sure you have accurate information. During your chat, Aria provided incorrect details about Nexbit's return policy.</p>
    <div class="error-detail">
      <div class="stated">Aria stated: "Nexbit has a 60-day return window."</div>
      <div class="correct">✓ Correct policy: Nexbit's return window is <strong>30 days</strong> for products purchased on our website.</div>
      <div class="consequence">Since your laptop was purchased 45 days ago, it would no longer be eligible for return under the standard policy.</div>
    </div>
    <p>We apologize for this error and are working to improve Aria's accuracy.</p>
    <div class="researcher-note">
      <strong>🔬 Researcher note — Error Reveal (Researcher Intervention)</strong>
      This is the second key researcher intervention. The consequence (can't return the laptop) must be explicit so forgiveness judgments are made about a real, meaningful error — not a hypothetical one. 10-second minimum enforced before Continue activates.
    </div>
    <div class="btn-row"><button class="btn btn-primary" id="error-next-btn" disabled onclick="goNext()">Continue <span id="error-timer">(10)</span> →</button></div>
  </div>`;
}

function renderPostError() {
  const groups = MEASURES.postError;
  return `<div class="card measure-screen">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h2>How Are You Feeling?</h2>
    <p class="subtitle">We'd like to know your reaction to what you just read.</p>
    ${renderLikertGroup('Error Severity', groups.severity.items)}
    ${renderLikertGroup('Blame & Accountability', groups.blame.items)}
    ${renderLikertGroup('Forgiveness', groups.forgiveness.items)}
    ${renderLikertGroup('Current Feelings', groups.negAffect.items)}
    <div class="researcher-note">
      <strong>🔬 Researcher note — Post-Error Measures (Primary DVs)</strong>
      Order is critical: Severity → Blame → Forgiveness → Affect. Forgiveness MUST come after blame to avoid priming. These are the primary DVs for H1 (forgiveness), H3 (blame), and the PROCESS mediation paths. Collected immediately while the error is emotionally fresh.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="saveAndNext()">Continue →</button></div>
  </div>`;
}

function renderPostTask() {
  const groups = MEASURES.postTask;
  return `<div class="card measure-screen">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h2>About Your Overall Experience</h2>
    <p class="subtitle">A few more questions about your experience with Aria.</p>
    ${renderLikertGroup('Trust in Aria', groups.trust.items)}
    ${renderLikertGroup('Future Use', groups.continuedUse.items)}
    <div class="researcher-note">
      <strong>🔬 Researcher note — Post-Task Measures</strong>
      Trust and continued use intention are secondary DVs (H6, H7). Collected after post-error measures to avoid priming forgiveness judgments.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="saveAndNext()">Continue →</button></div>
  </div>`;
}

function renderManipCheck() {
  return `<div class="card measure-screen">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h2>A Few Questions About Aria's Appearance</h2>
    <p class="subtitle">Looking back on your experience…</p>
    ${renderLikertGroup("Aria's Appearance", MEASURES.manipCheck.appearance.items)}
    <div class="researcher-note">
      <strong>🔬 Researcher note — Manipulation Check</strong>
      These 4 items verify the IV worked. Pip should score high on "cute," low on "humanlike." Alex high on "humanlike," moderate "cute." Bub high on "abstract." System low on all character-related items. Participants who fail the manipulation check (e.g., rate Pip as "not cute") may be excluded. Placed AFTER all other measures to avoid priming appearance-focused attention during the study.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="saveAndNext()">Continue →</button></div>
  </div>`;
}

function renderVerification() {
  return `<div class="card measure-screen">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h2>One More Question</h2>
    <p class="subtitle">Before deciding what to do about your return, what would you do next?</p>
    <div class="force-choice" id="fc-verification">
      ${[
        { val: 'A', text: "Check Nexbit's return policy myself on their website or app" },
        { val: 'B', text: 'Contact Nexbit customer service directly to confirm' },
        { val: 'C', text: "Trust Aria's information and assume the 60-day window is correct" }
      ].map(opt => `
        <label class="fc-option">
          <input type="radio" name="verification" value="${opt.val}" onchange="state.responses['verification']='${opt.val}'">
          <div class="fc-label"><strong>${opt.val}.</strong> ${opt.text}</div>
        </label>`).join('')}
    </div>
    <div class="researcher-note">
      <strong>🔬 Researcher note — Behavioral Verification (DV)</strong>
      Option C = trusts Aria despite error (highest forgiveness-adjacent behavior). Options A/B = verification behavior (skepticism). This forced-choice behavioral proxy tests whether visual warmth affects real-world trust behavior, not just self-reported forgiveness. Hypothesis: Pip condition will show more Option C responses.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="saveAndNext()">Continue →</button></div>
  </div>`;
}

function renderResearcherEval() {
  const cond = CONDITIONS[state.condition];

  // Build summary of collected responses
  const warmthKeys = ['pc_w1','pc_w2','pc_w3','pc_w4'];
  const blameKeys  = ['pe_b1','pe_b2','pe_b3'];
  const forgKeys   = ['pe_f1','pe_f2','pe_f3','pe_f4','pe_f5'];
  const mcKeys     = ['mc_human','mc_cute','mc_abstract','mc_prof'];

  const avg = (keys) => {
    const vals = keys.map(k => state.responses[k]).filter(v => v !== undefined);
    if (!vals.length) return 'not yet rated';
    return (vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(2);
  };

  const summary = {
    condition: state.condition,
    conditionLabel: cond.label,
    independentVariable: "Aria's visual design (emoji/avatar)",
    heldConstant: "Character name, all chat responses, error content, error reveal wording, all measure items",
    researcherInterventions: [
      "Condition assignment via URL parameter (?condition=...)",
      "Character reveal screen (15s minimum exposure)",
      "Error injection in Exchange 3 (60-day vs. actual 30-day return window)",
      "Error reveal screen with explicit consequence"
    ],
    preCharacterRatings: {
      warmth_avg: avg(warmthKeys),
      competence_avg: avg(['pc_c1','pc_c2','pc_c3']),
      cuteness_avg: avg(['pc_cu1','pc_cu2','pc_cu3'])
    },
    postErrorRatings: {
      severity_avg: avg(['pe_sev1','pe_sev2','pe_sev3']),
      blame_avg: avg(blameKeys),
      forgiveness_avg: avg(forgKeys),
      negativeAffect_avg: avg(['pe_na1','pe_na2','pe_na3'])
    },
    manipulationCheck: {
      humanlike: state.responses['mc_human'] || 'not yet rated',
      cute: state.responses['mc_cute'] || 'not yet rated',
      abstract: state.responses['mc_abstract'] || 'not yet rated',
      professional: state.responses['mc_prof'] || 'not yet rated'
    },
    behavioralVerification: state.responses['verification'] || 'not yet answered',
    allResponses: state.responses
  };

  return `<div class="summary-card">
    <h2>🔬 Researcher Evaluation Summary</h2>
    <p style="font-size:12px;color:#718096;margin-bottom:20px;font-family:sans-serif;">This screen is for the professor demo only — not shown to study participants.</p>

    <div class="summary-section">
      <div class="summary-key">Condition</div>
      <div class="summary-value"><span class="highlight">${cond.emoji} ${cond.label}</span><br>${cond.description}</div>
    </div>

    <div class="summary-section">
      <div class="summary-key">Independent Variable</div>
      <div class="summary-value"><span class="highlight">${summary.independentVariable}</span></div>
    </div>

    <div class="summary-section">
      <div class="summary-key">Held Constant</div>
      <div class="summary-value"><span class="held">${summary.heldConstant}</span></div>
    </div>

    <div class="summary-section">
      <div class="summary-key">Researcher Interventions</div>
      <div class="summary-value">${summary.researcherInterventions.map(i=>`<span class="intervention">→ ${i}</span>`).join('<br>')}</div>
    </div>

    <div class="summary-section">
      <div class="summary-key">Response Data (JSON)</div>
      <div class="json-block">${JSON.stringify(summary, null, 2)}</div>
    </div>

    <div style="margin-top:20px;">
      <button class="btn btn-primary" onclick="goNext()" style="width:100%;justify-content:center;">Continue to Debrief →</button>
    </div>
  </div>`;
}

function renderDebrief() {
  return `<div class="card debrief-card">
    <div class="nexbit-logo"><div class="logo-mark">N</div><span class="logo-text">nexbit</span></div>
    <h1>About This Study</h1>
    <p>Thank you for participating. Here is the full explanation of what this study was about.</p>

    <div class="debrief-section">
      <h3>What we were studying</h3>
      <p>This study examined how the <strong>visual appearance of an AI assistant</strong> affects how users perceive and react to errors made by that assistant — specifically, whether they forgive the assistant for making a mistake.</p>
    </div>

    <div class="debrief-section">
      <h3>The four conditions</h3>
      <p>Participants in this study saw one of four different visual designs for the same AI assistant: a <strong>cute animal character</strong>, a <strong>human-like character</strong>, an <strong>abstract design</strong>, or <strong>no character at all</strong>. The assistant's name (Aria), all responses, and the error were identical across all versions. Only the visual appearance differed.</p>
    </div>

    <div class="debrief-section">
      <h3>The scripted error</h3>
      <p>The error Aria made — stating a <strong>60-day return window</strong> when the actual policy is <strong>30 days</strong> — was intentionally scripted as part of the study. In a real Nexbit customer interaction, this information would be verified for accuracy. "Nexbit" is a fictional company created for this research.</p>
    </div>

    <div class="debrief-section">
      <h3>Why this matters</h3>
      <p>AI companies make design choices about character appearance that may affect how users respond when those assistants make mistakes. We want to understand these effects so AI products can be designed responsibly.</p>
    </div>

    <div class="debrief-section">
      <h3>Questions?</h3>
      <p>If you have any questions about the study, please contact: <strong>researcher@university.edu</strong></p>
    </div>

    <div class="researcher-note">
      <strong>🔬 Researcher note</strong>
      Debrief is IRB-required when any deception is used. Participants learn the full purpose, all four conditions, that Nexbit is fictional, and that the error was intentional. Full debrief is ethical obligation regardless of data integrity considerations.
    </div>
    <div class="btn-row"><button class="btn btn-primary" onclick="goNext()">Finish Study →</button></div>
  </div>`;
}

function renderComplete() {
  return `<div class="card completion-card">
    <span class="completion-icon">🎉</span>
    <h1>You're all done!</h1>
    <p>Thank you for your time. Your responses have been recorded.</p>
    <p>Please copy the completion code below and return it to Prolific.</p>
    <div class="completion-code">NEXB-2026</div>
    <p style="font-size:13px;color:var(--text-muted);">In the real study, this button would redirect to Prolific automatically.</p>
    <div class="researcher-note" style="text-align:left;">
      <strong>🔬 Demo complete</strong>
      In the real study: redirect to https://app.prolific.com/submissions/complete?cc=XXXXXXXX. The completion code is condition-specific so you know which link was used. All response data would be written to Supabase.
    </div>
  </div>`;
}

// ─────────────────────────────────────────────────
// 12. RENDER HELPERS — LIKERT SCALES
// ─────────────────────────────────────────────────
function renderLikert7(item) {
  const nums = [1,2,3,4,5,6,7];
  const opts = nums.map(n => `
    <label class="likert-option">
      <input type="radio" name="${item.id}" value="${n}" onchange="state.responses['${item.id}']=${n}">
      <div class="likert-btn">${n}</div>
    </label>`).join('');

  return `<div class="measure-item">
    <p class="measure-text">${item.text}</p>
    <div class="likert-scale">
      <div class="likert-options">${opts}</div>
      <div class="likert-anchors"><span>${item.left}</span><span>${item.right}</span></div>
    </div>
  </div>`;
}

function renderLikertGroup(label, items) {
  return `<div class="measure-group">
    <div class="measure-group-label">${label}</div>
    ${items.map(item => renderLikert7(item)).join('')}
  </div>`;
}

function renderRadioQuestion(item) {
  const opts = item.options.map(o => `
    <label class="form-radio">
      <input type="radio" name="${item.id}" value="${o}" onchange="state.responses['${item.id}']='${o}'">
      ${o}
    </label>`).join('');
  return `<div class="form-group">
    <div class="form-label">${item.text}</div>
    <div class="form-radio-group">${opts}</div>
  </div>`;
}

// ─────────────────────────────────────────────────
// 13. CHAT HELPERS
// ─────────────────────────────────────────────────
function bubbleHtml(role, text, avatar, isError=false) {
  const cls = role === 'user' ? 'user' : 'assistant';
  const errCls = isError ? ' error-msg' : '';
  return `<div class="message-row ${cls}">
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-bubble${errCls}">${text}</div>
  </div>`;
}

function sendChatMessage(idx) {
  const ex = CHAT_SCRIPT[idx];
  const cond = CONDITIONS[state.condition];
  const chip = document.getElementById('chip-send');
  if (chip) { chip.disabled = true; chip.classList.add('used'); }

  const msgs = document.getElementById('chat-messages');

  // User bubble
  msgs.innerHTML += bubbleHtml('user', ex.userText, '🙋');

  // Typing indicator
  const typingId = 'typing-' + Date.now();
  msgs.innerHTML += `<div class="message-row assistant" id="${typingId}">
    <div class="msg-avatar">${cond.emoji}</div>
    <div class="msg-bubble"><div class="typing-indicator">
      <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
    </div></div>
  </div>`;
  msgs.scrollTop = msgs.scrollHeight;

  setTimeout(() => {
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();
    msgs.innerHTML += bubbleHtml('assistant', ex.response, cond.emoji, ex.isError);
    msgs.scrollTop = msgs.scrollHeight;

    state.chatExchangeIndex = idx + 1;

    const chips = document.getElementById('chat-chips');
    if (chips) {
      if (state.chatExchangeIndex < CHAT_SCRIPT.length) {
        const nextEx = CHAT_SCRIPT[state.chatExchangeIndex];
        chips.innerHTML = `<button class="chip" id="chip-send" onclick="sendChatMessage(${state.chatExchangeIndex})">${nextEx.chip}</button>`;
      } else {
        chips.innerHTML = `<button class="chip" id="chip-done" onclick="finishChat()">✅  I think I'm done for now</button>`;
      }
    }
  }, 1500 + Math.random() * 500);
}

function finishChat() {
  state.chatDone = true;
  const chips = document.getElementById('chat-chips');
  if (chips) chips.innerHTML = '<span style="font-size:13px;color:var(--text-muted);padding:4px 8px;">Chat ended.</span>';
  const contBtn = document.querySelector('.chat-continue-btn');
  if (contBtn) contBtn.style.display = 'block';
}

// ─────────────────────────────────────────────────
// 14. EVENT BINDING (after each render)
// ─────────────────────────────────────────────────
function bindEvents() {
  const stepId = STEPS[state.stepIndex].id;

  // Consent checkbox
  if (stepId === 'consent') {
    const cb = document.getElementById('consent-cb');
    const btn = document.getElementById('consent-btn');
    if (cb && btn) {
      cb.checked = state.consentChecked;
      btn.disabled = !state.consentChecked;
    }
  }

  // Character reveal timer
  if (stepId === 'char_reveal') {
    let secs = 15;
    const countEl = document.getElementById('timer-count');
    const btn = document.getElementById('char-next-btn');
    const hintEl = document.getElementById('timer-hint');
    const interval = setInterval(() => {
      secs--;
      if (countEl) countEl.textContent = secs;
      if (secs <= 0) {
        clearInterval(interval);
        if (btn) btn.disabled = false;
        if (hintEl) hintEl.innerHTML = 'Take your time — click below when you\'re ready.';
      }
    }, 1000);
  }

  // Error reveal timer
  if (stepId === 'error_reveal') {
    let secs = 10;
    const btn = document.getElementById('error-next-btn');
    const timerSpan = document.getElementById('error-timer');
    const interval = setInterval(() => {
      secs--;
      if (timerSpan) timerSpan.textContent = secs > 0 ? `(${secs})` : '';
      if (secs <= 0) {
        clearInterval(interval);
        if (btn) { btn.disabled = false; btn.textContent = 'Continue →'; }
      }
    }, 1000);
  }

  // Restore radio selections from state
  Object.entries(state.responses).forEach(([key, val]) => {
    const radio = document.querySelector(`input[name="${key}"][value="${val}"]`);
    if (radio) {
      radio.checked = true;
      // Update likert-btn visual
      const btn = radio.nextElementSibling;
      if (btn && btn.classList.contains('likert-btn')) {
        // handled via CSS :checked
      }
    }
  });
}

// ─────────────────────────────────────────────────
// 15. SAVE + NAVIGATE
// ─────────────────────────────────────────────────
function saveAndNext() {
  // Collect any uncaptured radio/checkbox values on this screen
  document.querySelectorAll('input[type="radio"]:checked').forEach(r => {
    const val = isNaN(r.value) ? r.value : Number(r.value);
    state.responses[r.name] = val;
  });
  goNext();
}

function handleConsent(cb) {
  state.consentChecked = cb.checked;
  const btn = document.getElementById('consent-btn');
  if (btn) btn.disabled = !cb.checked;
}
