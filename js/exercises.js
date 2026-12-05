/* ═══════════════════════════════════════════════════════════════
   Exercises & Concept Reinforcement Engine — Command Line In Depth
   ═══════════════════════════════════════════════════════════════ */

window.Exercises = (() => {
  const exerciseBank = {
    "pipes-and-pipelines": {
      title: "Exit Status in a Pipeline",
      difficulty: "Foundational",
      prompt: "Without set -o pipefail, what is the exit status of `false | true` in bash?",
      scenario: "A backup script runs `tar -czf - /data | gzip > out.tgz` and checks `$?`.",
      options: [
        "1, because the first command failed.",
        "0, because bash reports the exit status of the last command in the pipeline by default.",
        "141, because SIGPIPE is always raised.",
        "The bitwise OR of all commands in the pipeline."
      ],
      answer: 1,
      explanation: "By default, a pipeline's exit status is the exit status of its rightmost command. Enabling `set -o pipefail` makes it return the rightmost non-zero status instead."
    },
    "inodes-and-directory-entries": {
      title: "Unlinking an Open Log File",
      difficulty: "Intermediate",
      prompt: "Why does `df` still report 100% disk usage after you run `rm /var/log/app.log` while the service is still running?",
      scenario: "Production disk alert after deleting a 20 GB log file.",
      options: [
        "`rm` only moves files into a hidden trash directory until reboot.",
        "`rm` removes the directory entry, but the kernel does not free the inode's data blocks until every open file descriptor pointing to it is closed.",
        "`df` caches its output for 10 minutes before refreshing.",
        "Only root can reclaim space from files larger than 4 GB."
      ],
      answer: 1,
      explanation: "A file's blocks stay allocated while either its link count or its open file descriptor count is non-zero. Truncating (`: > file`) or restarting/reloading the process releases the space."
    }
  };

  function getExercise(slug) {
    if (exerciseBank[slug]) return exerciseBank[slug];
    const qList = window.QUESTION_BANK?.[slug];
    if (Array.isArray(qList) && qList.length > 0) {
      const q = qList[qList.length - 1];
      if (Array.isArray(q.options) && typeof q.answer === 'number') {
        return {
          title: "Algorithmic Design & Complexity Check",
          difficulty: q.difficulty === 'staff' ? 'Staff Level' : (q.difficulty === 'apply' ? 'Intermediate' : 'Foundational'),
          prompt: q.question || q.prompt,
          scenario: "Analyze the invariant, asymptotic bound, and hardware behavior before selecting.",
          options: q.options,
          answer: q.answer,
          explanation: q.explanation
        };
      }
    }
    return null;
  }

  function renderExercise(slug, unitTitle) {
    const ex = getExercise(slug);
    if (!ex) return '';
    const optionsHtml = ex.options.map((opt, idx) => `
      <button type="button" class="exercise-option" data-action="check-exercise" data-slug="${slug}" data-idx="${idx}" data-ans="${ex.answer}">
        <span class="exercise-option__letter">${String.fromCharCode(65 + idx)}</span>
        <span class="exercise-option__text">${opt}</span>
      </button>
    `).join('');

    return `
      <div class="exercise-card" id="exercise-${slug}">
        <div class="exercise-card__header">
          <span class="exercise-card__badge">Interactive Challenge · ${ex.difficulty}</span>
          <h3 class="exercise-card__title">${ex.title || unitTitle}</h3>
        </div>
        ${ex.scenario ? `<div class="exercise-card__scenario">${ex.scenario}</div>` : ''}
        <p class="exercise-card__prompt">${ex.prompt}</p>
        <div class="exercise-card__options" id="exercise-options-${slug}">
          ${optionsHtml}
        </div>
        <div class="exercise-card__feedback" id="exercise-feedback-${slug}" style="display:none;">
          <div class="exercise-card__explanation">${ex.explanation}</div>
        </div>
      </div>
    `;
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="check-exercise"]');
    if (!btn) return;
    const slug = btn.dataset.slug;
    const idx = parseInt(btn.dataset.idx, 10);
    const ans = parseInt(btn.dataset.ans, 10);
    const container = document.getElementById('exercise-options-' + slug);
    const feedback = document.getElementById('exercise-feedback-' + slug);
    if (!container) return;
    container.querySelectorAll('.exercise-option').forEach((b, i) => {
      b.disabled = true;
      if (i === ans) b.classList.add('is-correct');
      else if (i === idx) b.classList.add('is-wrong');
    });
    if (feedback) feedback.style.display = 'block';
  });

  return { renderExercise, getExercise };
})();
