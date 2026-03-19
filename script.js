const samplePreset = {
  goal: "Clarify the homepage message and improve demo quality before the next campaign cycle.",
  offer: "Homepage rewrite plus conversion messaging sprint",
  silence: "18 days",
  reason: "busy",
  proof: "Similar SaaS messaging project that improved demo quality before launch",
  nextStep: "A 15-minute re-align call or a quick yes/no on revised scope",
  cost: "The next campaign still lands on a weak homepage and lead quality stays noisy",
  tone: "steady"
};

const reasonMap = {
  busy: {
    diagnosis: "Interest may still exist, but the conversation likely fell behind more urgent work.",
    shift: "give them a reason to reply without reopening the whole decision"
  },
  unclear: {
    diagnosis: "Silence may reflect unresolved uncertainty rather than a hard no.",
    shift: "reduce ambiguity and ask for a smaller answer"
  },
  budget: {
    diagnosis: "They may still want the outcome, but the spend likely created quiet hesitation.",
    shift: "offer a lighter re-entry path"
  },
  consensus: {
    diagnosis: "The thread may be quiet because the internal decision path stalled.",
    shift: "help them move the issue internally"
  },
  timing: {
    diagnosis: "The work may still matter, but it is waiting on a more favorable moment.",
    shift: "tie the conversation to one clear checkpoint"
  }
};

const toneMap = {
  steady: {
    angle: "Make re-entry easy and credible.",
    opener: "Wanted to send one low-friction follow-up"
  },
  light: {
    angle: "Keep the note easy to reply to without pressure.",
    opener: "Quick nudge in case this is still on your radar"
  },
  direct: {
    angle: "Name the silence, lower the ask, and give them a clean path to reply.",
    opener: "Circling back directly since this may have gone quiet"
  },
  executive: {
    angle: "Compress the note to outcome, cost of delay, and one next step.",
    opener: "Wanted to send a short re-open note"
  }
};

const form = document.getElementById("reviveForm");
const sampleButton = document.getElementById("sampleButton");
const resetButton = document.getElementById("resetButton");
const copyButton = document.getElementById("copyButton");
const walletButton = document.getElementById("walletButton");
const walletAddress = document.getElementById("walletAddress");

const silenceDiagnosis = document.getElementById("silenceDiagnosis");
const reopenAngle = document.getElementById("reopenAngle");
const shortBump = document.getElementById("shortBump");
const nextAsk = document.getElementById("nextAsk");
const followupEmail = document.getElementById("followupEmail");
const breakupNote = document.getElementById("breakupNote");

function clean(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

function setMuted(element, text) {
  element.textContent = text;
  element.classList.add("muted");
}

function setActive(element, text) {
  element.textContent = text;
  element.classList.remove("muted");
}

function getValues() {
  const data = new FormData(form);
  return {
    goal: clean(data.get("goal")),
    offer: clean(data.get("offer")),
    silence: clean(data.get("silence")),
    reason: clean(data.get("reason")),
    proof: clean(data.get("proof")),
    nextStep: clean(data.get("nextStep")),
    cost: clean(data.get("cost")),
    tone: clean(data.get("tone"))
  };
}

function buildFollowupEmail(values, reason, tone) {
  const lines = [
    `${tone.opener}.`,
    ``,
    `It has been about ${values.silence.toLowerCase()} since we last touched this, so my assumption is not that the need disappeared, but that other things likely took over. ${reason.diagnosis}`,
    ``,
    `Because the goal is still to ${values.goal.toLowerCase()}, staying quiet may simply mean ${values.cost.toLowerCase()}.`,
    ``,
    `If it helps, we do not need to reopen the full thread. A simple response around ${values.nextStep.toLowerCase()} is enough to tell me whether ${values.offer.toLowerCase()} is still worth revisiting.`,
    ``,
    `Relevant reminder from my side: ${values.proof.toLowerCase()}.`
  ];

  return lines.join("\n");
}

function render() {
  const values = getValues();
  const reason = reasonMap[values.reason];
  const tone = toneMap[values.tone];

  setActive(silenceDiagnosis, reason.diagnosis);
  setActive(
    reopenAngle,
    `${tone.angle} Current best move: ${reason.shift}.`
  );
  setActive(
    shortBump,
    `Quick bump: still worth revisiting, or should I close the loop for now?`
  );
  setActive(
    nextAsk,
    `Next-step ask: would ${values.nextStep.toLowerCase()} be the easiest way to restart the conversation?`
  );
  setActive(followupEmail, buildFollowupEmail(values, reason, tone));
  setActive(
    breakupNote,
    `Break-up note: if priorities shifted, no problem. I can close the loop for now and reconnect if ${values.goal.toLowerCase()} moves back up.`
  );
}

function resetOutput() {
  setMuted(silenceDiagnosis, "The silence diagnosis will appear here.");
  setMuted(reopenAngle, "The re-open angle will appear here.");
  setMuted(shortBump, "The short bump will appear here.");
  setMuted(nextAsk, "The next-step ask will appear here.");
  setMuted(followupEmail, "The follow-up email will appear here.");
  setMuted(breakupNote, "The break-up note will appear here.");
}

function fillSample() {
  Object.entries(samplePreset).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field) {
      field.value = value;
    }
  });

  render();
}

async function copyText(value, button, idleLabel, successLabel) {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = successLabel;
  } catch (error) {
    button.textContent = "Copy failed";
  }

  window.setTimeout(() => {
    button.textContent = idleLabel;
  }, 1400);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  render();
});

resetButton.addEventListener("click", () => {
  window.setTimeout(resetOutput, 0);
});

sampleButton.addEventListener("click", fillSample);

copyButton.addEventListener("click", () => {
  const payload = [
    "SilenceRevive Lab",
    "",
    `Silence diagnosis: ${silenceDiagnosis.textContent}`,
    "",
    `Re-open angle: ${reopenAngle.textContent}`,
    "",
    `Short bump: ${shortBump.textContent}`,
    "",
    `Next-step ask: ${nextAsk.textContent}`,
    "",
    "Follow-up email:",
    followupEmail.textContent,
    "",
    `Break-up note: ${breakupNote.textContent}`
  ].join("\n");

  copyText(payload, copyButton, "Copy all", "Copied");
});

walletButton.addEventListener("click", () => {
  copyText(walletAddress.textContent.trim(), walletButton, "Copy wallet", "Copied");
});

fillSample();
