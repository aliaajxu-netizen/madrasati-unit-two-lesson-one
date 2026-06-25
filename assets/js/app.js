(function () {
  "use strict";

  const STORAGE_KEY = "madrasati-unit-two-lesson-one-v1";
  const activities = window.SOURCE_ACTIVITIES || [];
  const sourceMeta = window.SOURCE_METADATA || {};
  const root = document.getElementById("app");

  const defaultState = () => ({
    version: 1,
    started: false,
    submitted: false,
    current: 0,
    view: "home",
    student: { name: "", school: "" },
    answers: {},
    matches: {},
    ui: { activeInputId: "", activeLeftId: "", theme: "light" },
    submittedAt: ""
  });

  let state = loadState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === 1) {
        return {
          ...defaultState(),
          ...saved,
          student: { ...defaultState().student, ...(saved.student || {}) },
          answers: saved.answers || {},
          matches: saved.matches || {},
          ui: { ...defaultState().ui, ...(saved.ui || {}) }
        };
      }
    } catch (error) {
      console.warn("Could not restore saved attempt.", error);
    }
    return defaultState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function clearAttempt() {
    const theme = state.ui.theme;
    state = defaultState();
    state.ui.theme = theme;
    saveState();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function fixed(value, decimals = 0) {
    return Number(value).toFixed(decimals);
  }

  function currentActivity() {
    return activities[state.current] || activities[0];
  }

  function componentCount() {
    return Number(sourceMeta.totalComponents || activities.flatMap((a) => a.components).length);
  }

  function answeredComponents() {
    return activities.reduce((sum, activity) => {
      if (activity.type === "matching") return sum + Object.keys(state.matches[activity.id] || {}).length;
      return sum + activity.components.filter((component) => normalize(state.answers[component.id])).length;
    }, 0);
  }

  function progressPercent() {
    return componentCount() ? Math.round((answeredComponents() / componentCount()) * 100) : 0;
  }

  function isActivityComplete(activity) {
    if (activity.type === "matching") {
      return Object.keys(state.matches[activity.id] || {}).length === activity.left.length;
    }
    return activity.components.every((component) => normalize(state.answers[component.id]));
  }

  function allComplete() {
    return activities.every(isActivityComplete);
  }

  function isCorrect(activity, component) {
    if (component.kind === "matching") {
      return (state.matches[activity.id] || {})[component.leftId] === component.answer;
    }
    return normalize(state.answers[component.id]) === normalize(component.answer);
  }

  function results() {
    let score = 0;
    let maximum = 0;
    const activityResults = activities.map((activity) => {
      const components = activity.components.map((component) => {
        const correct = isCorrect(activity, component);
        const earned = correct ? component.maxMarks : 0;
        score += earned;
        maximum += component.maxMarks;
        return { component, correct, earned };
      });
      return { activity, components };
    });
    score = Number(score.toFixed(2));
    maximum = Number(maximum.toFixed(2));
    return {
      score,
      maximum,
      percentage: maximum ? Number(((score / maximum) * 100).toFixed(2)) : 0,
      activityResults
    };
  }

  function sourceActivityName(activity) {
    return activity.sourceExerciseLabel ? `Exercise ${escapeHtml(activity.sourceExerciseLabel)}` : "Source activity";
  }

  function renderLogo(className = "") {
    return `<img class="madrasati-logo ${className}" src="./assets/images/madrasati-logo.png" alt="شعار منصة مدرسي">`;
  }

  function renderTopBar() {
    return `
      <header class="topbar">
        <button type="button" class="brand" data-action="home" aria-label="العودة إلى الرئيسية">
          ${renderLogo("top-logo")}
          <span class="brand-copy">
            <b>منصة مدرسي</b>
            <small dir="ltr">Interactive English Practice</small>
          </span>
        </button>
        <div class="top-actions">
          ${state.started && !state.submitted ? `<button class="plain-action" type="button" data-action="home">الرئيسية</button>` : ""}
          <button class="theme-toggle" type="button" data-action="theme" aria-label="تبديل المظهر">
            <span aria-hidden="true">${state.ui.theme === "dark" ? "☀" : "◐"}</span>
            <span>${state.ui.theme === "dark" ? "فاتح" : "داكن"}</span>
          </button>
        </div>
      </header>
    `;
  }

  function renderHome() {
    root.innerHTML = `
      ${renderTopBar()}
      <main class="home-page">
        <section class="hero-panel">
          <div class="hero-logo-wrap">${renderLogo("hero-logo")}</div>
          <div class="hero-content">
            <span class="kicker" dir="ltr">${escapeHtml(sourceMeta.unit || "Unit Two")} · ${escapeHtml(sourceMeta.lesson || "Lesson 1")}</span>
            <p class="hero-note">أكمل أنشطة الدرس بالترتيب نفسه، ثم راجع نتيجتك وإجاباتك.</p>
            <div class="hero-stats" dir="ltr">
              <div><span>Activities</span><strong>${fixed(sourceMeta.totalActivities || activities.length)}</strong></div>
              <div><span>Answers</span><strong>${fixed(componentCount())}</strong></div>
              <div><span>Total</span><strong>${fixed(sourceMeta.totalMarks || 100, 2)}</strong></div>
            </div>
          </div>
        </section>

        <section class="start-card">
          <div class="section-title">
            <div>
              <span class="kicker">بدء التدريب</span>
              <h2>بيانات الطالب اختيارية</h2>
              <p>يمكنك البدء مباشرة بدون كتابة الاسم أو المدرسة.</p>
            </div>
            <span class="optional-badge">اختياري</span>
          </div>
          <div class="optional-fields">
            <label>
              <span>اسم الطالب <em>(اختياري)</em></span>
              <input id="student-name" type="text" autocomplete="name" placeholder="" value="${escapeHtml(state.student.name)}">
            </label>
            <label>
              <span>اسم المدرسة <em>(اختياري)</em></span>
              <input id="school-name" type="text" placeholder="" value="${escapeHtml(state.student.school)}">
            </label>
          </div>
          <div class="home-actions">
            ${state.started && !state.submitted
              ? `<button class="secondary-button" type="button" data-action="reset">بدء محاولة جديدة</button><button class="primary-button" type="button" data-action="continue">استئناف التدريب</button>`
              : `<button class="primary-button" type="button" data-action="start">ابدأ التدريب</button>`}
          </div>
        </section>
      </main>
    `;
  }

  function renderWordBank(activity) {
    return `
      <section class="word-box" dir="ltr" lang="en">
        <div class="word-box-header"><span>Word Box</span><small>Click a word after selecting an answer field.</small></div>
        <div class="word-list">
          ${activity.wordBank.map((word) => `<button type="button" class="word-chip" data-action="word" data-word="${escapeHtml(word)}" ${state.submitted ? "disabled" : ""}>${escapeHtml(word)}</button>`).join("")}
        </div>
      </section>
    `;
  }

  function answerInput(item) {
    const value = state.answers[item.id] || "";
    const width = Math.max(112, Math.min(220, item.answer.length * 10 + 42));
    return `<input class="inline-answer" style="--answer-width:${width}px" data-answer-id="${escapeHtml(item.id)}" value="${escapeHtml(value)}" aria-label="Answer for item ${item.number}" ${state.submitted ? "disabled" : ""}>`;
  }

  function renderWordBoxFill(activity) {
    return `
      ${renderWordBank(activity)}
      <div class="sentence-list" dir="ltr" lang="en">
        ${activity.items.map((item) => `
          <article class="sentence-row">
            <span class="item-number">${fixed(item.number)}</span>
            <p>${escapeHtml(item.before)}${answerInput(item)}${escapeHtml(item.after)}</p>
          </article>
        `).join("")}
      </div>
    `;
  }

  function getRightById(activity, id) {
    return activity.right.find((item) => item.id === id);
  }

  function usedRightIds(activityId) {
    return Object.values(state.matches[activityId] || {});
  }

  function renderMatching(activity) {
    const matches = state.matches[activity.id] || {};
    const selectedLeft = state.ui.activeLeftId;
    const used = usedRightIds(activity.id);

    return `
      <section class="matching-help" dir="ltr" lang="en">
        <span>Step 1: choose an item from List A.</span>
        <span>Step 2: choose its match from List B.</span>
      </section>
      <section class="matching-grid" dir="ltr" lang="en" aria-label="Compound noun matching">
        <div class="matching-column">
          <h3>List A</h3>
          <div class="matching-items">
            ${activity.left.map((item) => {
              const right = getRightById(activity, matches[item.id]);
              const chosen = selectedLeft === item.id ? " is-selected" : "";
              return `
                <button type="button" class="match-left${chosen}" data-action="select-left" data-left-id="${item.id}" ${state.submitted ? "disabled" : ""}>
                  <span class="match-index">${fixed(item.number)}</span>
                  <span>${escapeHtml(item.text)}</span>
                  ${right ? `<span class="match-status">${escapeHtml(right.letter)}</span>` : `<span class="match-status is-empty">—</span>`}
                </button>
              `;
            }).join("")}
          </div>
        </div>
        <div class="matching-column">
          <h3>List B</h3>
          <div class="matching-items">
            ${activity.right.map((item) => {
              const inUse = used.includes(item.id);
              return `
                <button type="button" class="match-right${inUse ? " is-used" : ""}" data-action="select-right" data-right-id="${item.id}" ${state.submitted || (!selectedLeft && !inUse) ? "disabled" : ""}>
                  <span class="match-letter">${escapeHtml(item.letter)}</span>
                  <span>${escapeHtml(item.text)}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>
      <p class="matching-note" dir="ltr">Choose a matched item in List A again to replace its selected pair.</p>
    `;
  }

  function renderBody(activity) {
    if (activity.type === "word-box-fill") return renderWordBoxFill(activity);
    if (activity.type === "matching") return renderMatching(activity);
    return "";
  }

  function renderNavigator() {
    return `
      <aside class="exam-sidebar">
        <section class="progress-card">
          <span>التقدم</span>
          <strong dir="ltr">${fixed(progressPercent())}%</strong>
          <div class="progress-bar"><span style="width:${progressPercent()}%"></span></div>
          <small dir="ltr">${fixed(answeredComponents())} / ${fixed(componentCount())} answers</small>
        </section>
        <section class="navigator-card">
          <div class="navigator-heading"><span>الأنشطة</span><b dir="ltr">${fixed(activities.length)}</b></div>
          <div class="activity-numbers" dir="ltr">
            ${activities.map((activity, index) => `<button type="button" class="activity-number${index === state.current ? " is-active" : ""}${isActivityComplete(activity) ? " is-complete" : ""}" data-action="goto" data-index="${index}">${fixed(index + 1)}</button>`).join("")}
          </div>
        </section>
        <button class="outline-button" type="button" data-action="review">مراجعة الإجابات</button>
      </aside>
    `;
  }

  function renderExam() {
    const activity = currentActivity();
    root.innerHTML = `
      ${renderTopBar()}
      <main class="exam-layout">
        <section class="exam-content">
          <article class="activity-card">
            <div class="activity-head">
              <div>
                <span class="kicker" dir="ltr">${sourceActivityName(activity)} · Page ${fixed(activity.sourcePage)}</span>
                <h1>النشاط ${fixed(state.current + 1)}</h1>
              </div>
              <span class="activity-counter" dir="ltr">${fixed(state.current + 1)} / ${fixed(activities.length)}</span>
            </div>
            <div class="instruction-box" dir="ltr" lang="en">${escapeHtml(activity.sourceInstruction)}</div>
            <div class="task-content">${renderBody(activity)}</div>
            <div class="exam-controls">
              <button type="button" class="secondary-button" data-action="prev" ${state.current === 0 ? "disabled" : ""}>السابق</button>
              <button type="button" class="primary-button" data-action="next" ${state.current === activities.length - 1 ? "disabled" : ""}>التالي</button>
            </div>
          </article>
        </section>
        ${renderNavigator()}
      </main>
    `;
  }

  function renderReview() {
    root.innerHTML = `
      ${renderTopBar()}
      <main class="review-page">
        <section class="review-card">
          <div class="section-title">
            <div>
              <span class="kicker">المراجعة</span>
              <h1>مراجعة الإجابات قبل التسليم</h1>
              <p>يمكنك العودة لأي نشاط لإكماله أو تعديله.</p>
            </div>
            <div class="review-total" dir="ltr">${fixed(answeredComponents())} / ${fixed(componentCount())}</div>
          </div>
          <div class="review-list">
            ${activities.map((activity, index) => `
              <article class="review-row">
                <div>
                  <span class="review-index" dir="ltr">${fixed(index + 1)}</span>
                  <div><strong>${sourceActivityName(activity)}</strong><small dir="ltr">Page ${fixed(activity.sourcePage)}</small></div>
                </div>
                <div class="review-actions">
                  <span class="completion-pill${isActivityComplete(activity) ? " is-done" : ""}">${isActivityComplete(activity) ? "مكتمل" : "غير مكتمل"}</span>
                  <button type="button" class="mini-button" data-action="goto" data-index="${index}">فتح</button>
                </div>
              </article>
            `).join("")}
          </div>
          <div class="review-footer">
            <p class="submit-note${allComplete() ? " is-ready" : ""}">${allComplete() ? "جميع الإجابات مكتملة ويمكنك تسليم التدريب." : "أكمل جميع الإجابات قبل التسليم."}</p>
            <div>
              <button type="button" class="secondary-button" data-action="back">السابق</button>
              <button type="button" class="primary-button" data-action="submit" ${allComplete() ? "" : "disabled"}>تسليم التدريب</button>
            </div>
          </div>
        </section>
      </main>
    `;
  }

  function formatStudentAnswer(activity, component) {
    if (component.kind === "matching") {
      const right = getRightById(activity, (state.matches[activity.id] || {})[component.leftId]);
      return right ? `${right.letter}. ${right.text}` : "—";
    }
    return state.answers[component.id] || "—";
  }

  function formatCorrectAnswer(activity, component) {
    if (component.kind === "matching") {
      const right = getRightById(activity, component.answer);
      return right ? `${right.letter}. ${right.text}` : component.answer;
    }
    return component.answer;
  }

  function renderResultActivity(result, index) {
    const earned = Number(result.components.reduce((sum, item) => sum + item.earned, 0).toFixed(2));
    const maximum = Number(result.components.reduce((sum, item) => sum + item.component.maxMarks, 0).toFixed(2));
    return `
      <article class="result-activity">
        <header>
          <div><span class="result-index" dir="ltr">${fixed(index + 1)}</span><strong>${sourceActivityName(result.activity)}</strong></div>
          <b dir="ltr">${fixed(earned, 2)} / ${fixed(maximum, 2)}</b>
        </header>
        <div class="result-items" dir="ltr" lang="en">
          ${result.components.map(({ component, correct }) => `
            <div class="result-item${correct ? " is-correct" : " is-wrong"}">
              <span class="result-state">${correct ? "Correct" : "Incorrect"}</span>
              <div><small>Your answer</small><b>${escapeHtml(formatStudentAnswer(result.activity, component))}</b></div>
              ${correct ? "" : `<div><small>Correct answer</small><b>${escapeHtml(formatCorrectAnswer(result.activity, component))}</b></div>`}
              <span class="mark" dir="ltr">${fixed(correct ? component.maxMarks : 0, 2)} / ${fixed(component.maxMarks, 2)}</span>
            </div>
          `).join("")}
        </div>
      </article>
    `;
  }

  function renderResults() {
    const outcome = results();
    const status = outcome.score >= 50 ? "ناجح" : "يحتاج إلى مراجعة";
    root.innerHTML = `
      ${renderTopBar()}
      <main class="results-page">
        <section class="result-summary">
          <div>
            <span class="kicker">النتيجة</span>
            <h1>${state.student.name ? `أحسنت يا ${escapeHtml(state.student.name)}` : "نتيجة التدريب"}</h1>
            <p>تم التصحيح بالاعتماد على إجابات المصدر فقط.</p>
          </div>
          <div class="score-circle" dir="ltr"><span>Score</span><strong>${fixed(outcome.score, 2)}</strong><small>/ 100.00</small></div>
        </section>
        <section class="metric-grid" dir="ltr">
          <div><span>Score</span><b>${fixed(outcome.score, 2)} / ${fixed(outcome.maximum, 2)}</b></div>
          <div><span>Percentage</span><b>${fixed(outcome.percentage, 2)}%</b></div>
          <div><span>Status</span><b dir="rtl">${status}</b></div>
        </section>
        <section class="results-detail">
          <div class="section-title"><div><span class="kicker">التصحيح</span><h2>تفصيل الإجابات</h2></div></div>
          ${outcome.activityResults.map(renderResultActivity).join("")}
        </section>
        <div class="result-actions">
          <button class="secondary-button" type="button" data-action="home">العودة للرئيسية</button>
          <button class="primary-button" type="button" data-action="retry">إعادة التدريب</button>
        </div>
      </main>
    `;
  }

  function saveHomeFields() {
    const name = document.getElementById("student-name");
    const school = document.getElementById("school-name");
    if (name) state.student.name = name.value.trim();
    if (school) state.student.school = school.value.trim();
  }

  function start() {
    saveHomeFields();
    state.started = true;
    state.submitted = false;
    state.view = "exam";
    saveState();
    renderExam();
  }

  function updateProgress() {
    document.querySelectorAll(".progress-card strong").forEach((el) => { el.textContent = `${fixed(progressPercent())}%`; });
    document.querySelectorAll(".progress-bar > span").forEach((el) => { el.style.width = `${progressPercent()}%`; });
    document.querySelectorAll(".progress-card small").forEach((el) => { el.textContent = `${fixed(answeredComponents())} / ${fixed(componentCount())} answers`; });
    document.querySelectorAll(".activity-number").forEach((button, index) => button.classList.toggle("is-complete", isActivityComplete(activities[index])));
  }

  function setAnswer(id, value) {
    if (state.submitted) return;
    state.answers[id] = value;
    saveState();
    updateProgress();
  }

  function chooseLeft(id) {
    if (state.submitted) return;
    state.ui.activeLeftId = state.ui.activeLeftId === id ? "" : id;
    saveState();
    renderExam();
  }

  function chooseRight(id) {
    if (state.submitted || !state.ui.activeLeftId) return;
    const activity = currentActivity();
    const map = { ...(state.matches[activity.id] || {}) };
    const activeLeft = state.ui.activeLeftId;
    Object.keys(map).forEach((leftId) => {
      if (map[leftId] === id) delete map[leftId];
    });
    map[activeLeft] = id;
    state.matches[activity.id] = map;
    state.ui.activeLeftId = "";
    saveState();
    renderExam();
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    if (action === "theme") {
      state.ui.theme = state.ui.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = state.ui.theme;
      saveState();
      if (state.submitted) renderResults();
      else if (state.view === "review") renderReview();
      else if (state.started) renderExam();
      else renderHome();
      return;
    }

    if (action === "home") {
      saveHomeFields();
      state.view = "home";
      saveState();
      renderHome();
      return;
    }

    if (action === "start" || action === "continue") {
      start();
      return;
    }

    if (action === "reset" || action === "retry") {
      clearAttempt();
      renderHome();
      return;
    }

    if (action === "next") {
      state.current = Math.min(activities.length - 1, state.current + 1);
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }

    if (action === "prev") {
      state.current = Math.max(0, state.current - 1);
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }

    if (action === "goto") {
      state.current = Number(target.dataset.index);
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }

    if (action === "review") {
      state.view = "review";
      saveState();
      renderReview();
      return;
    }

    if (action === "back") {
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }

    if (action === "submit") {
      if (!allComplete()) return;
      state.submitted = true;
      state.submittedAt = new Date().toISOString();
      state.view = "results";
      saveState();
      renderResults();
      return;
    }

    if (action === "word") {
      if (!state.ui.activeInputId || state.submitted) return;
      state.answers[state.ui.activeInputId] = target.dataset.word;
      state.ui.activeInputId = "";
      saveState();
      renderExam();
      return;
    }

    if (action === "select-left") {
      chooseLeft(target.dataset.leftId);
      return;
    }

    if (action === "select-right") {
      chooseRight(target.dataset.rightId);
    }
  }

  function handleInput(event) {
    const input = event.target.closest("[data-answer-id]");
    if (!input) return;
    setAnswer(input.dataset.answerId, input.value);
  }

  function handleFocus(event) {
    const input = event.target.closest("[data-answer-id]");
    if (!input || state.submitted) return;
    state.ui.activeInputId = input.dataset.answerId;
    saveState();
  }

  function initialize() {
    document.documentElement.dataset.theme = state.ui.theme || "light";
    document.addEventListener("click", handleClick);
    document.addEventListener("input", handleInput);
    document.addEventListener("focusin", handleFocus);
    if (state.submitted) renderResults();
    else renderHome();
  }

  initialize();
}());
