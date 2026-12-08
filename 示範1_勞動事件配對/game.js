"use strict";

const laws = [
  { id: "standards", name: "勞基法", fullName: "勞動基準法", code: "N0030001" },
  { id: "equality", name: "性別平等工作法", code: "N0030014" },
  { id: "insurance", name: "勞保條例", fullName: "勞工保險條例", code: "N0050001" },
  { id: "disputes", name: "勞資爭議處理法", code: "N0020007" },
  { id: "pension", name: "勞工退休金條例", code: "N0030020" },
  { id: "employment", name: "就業保險法", code: "N0050021" }
];

const cases = [
  {
    id: "overtime", law: "standards", article: 24, title: "平日加班費",
    text: "公司要求小庭在正常下班時間後再工作 2 小時。這 2 小時的工資應如何加給？",
    hint: "想想哪部法令規定延長工時的工資。",
    rule: "平日延長工時的前 2 小時，每小時應在平日每小時工資額之外，再加給至少三分之一。"
  },
  {
    id: "annual-leave", law: "standards", article: 38, title: "做滿半年有幾天特休？",
    text: "阿哲在同一家公司連續工作滿半年，想確認自己有幾天特別休假。",
    hint: "留意同一雇主的年資與特別休假日數。",
    rule: "在同一雇主或事業單位繼續工作滿 6 個月、未滿 1 年，有 3 天特別休假。"
  },
  {
    id: "hiring", law: "equality", article: 7, title: "行政助理只收男性？",
    text: "公司招募一般行政助理，人資以「這個職缺只收男性」為由，拒絕讓小玲參加面試。",
    hint: "這題要判斷招募時以性別設限的問題。",
    rule: "招募或甄試原則上不得因性別或性傾向而給予不同待遇。工作性質僅適合特定性別時，才適用法定例外。"
  },
  {
    id: "equal-pay", law: "equality", article: 10, title: "同樣工作，薪水卻不同",
    text: "兩位分析師的工作內容、年資與績效相同，公司只因其中一位是女性，就給她較低的薪資。",
    hint: "這題的薪資差異來自性別。",
    rule: "雇主不得因性別或性傾向而給付不同薪資。工作或其價值相同時，原則上應給付同等薪資。"
  },
  {
    id: "birth", law: "insurance", article: 31, title: "分娩後的生育給付",
    text: "雅雯參加普通事故保險已滿 2 年。她分娩後，要向勞保局請領這項保險的生育給付。",
    hint: "題目問的是普通事故保險的生育給付。",
    rule: "依第 31 條第 1 項第 1 款，被保險人參加保險滿 280 日後分娩，可請領生育給付。"
  },
  {
    id: "old-age", law: "insurance", article: 58, title: "退保後的老年年金",
    text: "吳伯伯 65 歲離職退保，累計 25 年普通事故保險年資。他想依這段投保年資按月領老年給付。",
    hint: "留意題目採計的是保險年資。",
    rule: "達到法定請領年齡、保險年資合計滿 15 年，並已離職退保，可請領老年年金給付。"
  },
  {
    id: "mediation", law: "disputes", article: 9, title: "向市政府申請調解",
    text: "小宇和公司對薪資金額有爭議，他想向工作地的市政府提出勞資爭議調解申請。",
    hint: "這題要判斷向主管機關申請調解的程序。",
    rule: "爭議當事人一方申請調解時，應向勞方提供勞務所在地的直轄市或縣市主管機關提出申請。"
  },
  {
    id: "arbitration", law: "disputes", article: 25, title: "調解後共同申請仲裁",
    text: "民營公司的工會與資方就輪班津貼調解未果，雙方決定共同向市政府申請交付仲裁。",
    hint: "留意調解未成立後，雙方想走的程序。",
    rule: "勞資爭議調解不成立時，雙方當事人可共同向直轄市或縣市主管機關申請交付仲裁。"
  },
  {
    id: "contribution", law: "pension", article: 14, title: "雇主每月提繳至少 6%",
    text: "小安適用退休金新制。她想確認公司每個月至少應提繳多少到她的退休金個人專戶。",
    hint: "這題關心的是雇主提繳與個人專戶。",
    rule: "雇主負擔的提繳比率不得低於 6%，提繳金額按月提繳工資分級表計算，存入勞工退休金個人專戶。"
  },
  {
    id: "pension-claim", law: "pension", article: 24, title: "60 歲請領個人專戶",
    text: "李阿姨年滿 60 歲，退休金實際提繳年資為 12 年，想領取個人專戶累積的退休金。",
    hint: "想想個人專戶與實際提繳年資適用哪部法令。",
    rule: "年滿 60 歲且實際提繳退休金的年資未滿 15 年，可請領一次退休金。"
  },
  {
    id: "unemployment", law: "employment", article: 11, title: "資遣後的失業給付",
    text: "小萱遭資遣，退保前 3 年有 2 年就保年資。她能且願意繼續工作，向公立就服機構求職登記滿 14 天，仍未獲推介就業或安排職訓，於是申請失業給付。",
    hint: "這題問的是求職期間的失業給付。",
    rule: "非自願離職者符合就保年資、工作能力與意願，以及公立就服機構求職登記等條件時，可請領失業給付。"
  },
  {
    id: "reemployment", law: "employment", article: 18, title: "提早找到新工作",
    text: "小傑在失業給付請領期間屆滿前找到工作，重新參加就保已滿 3 個月。他想申請提早就業獎助津貼。",
    hint: "留意給付與提早再就業有關。",
    rule: "符合失業給付請領資格、提前就業且再參加就保滿 3 個月，可一次請領尚未請領失業給付金額的一半。"
  }
];

const get = (id) => document.getElementById(id);
const lawList = get("laws");
const eventList = get("events");
const feedback = get("feedback");
const cleared = get("cleared");
const review = get("review");
const caseById = new Map(cases.map((item) => [item.id, item]));
const targets = new Map();
const defaultFeedback = "也可以先點事件，再點法令。";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let matched = 0;
let selected = null;
let drag = null;
let previousOrder = "";

function make(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  if (tag === "button") node.type = "button";
  return node;
}

function lawLink(code, article) {
  const directory = "https://law.moj.gov.tw/LawClass/";
  return article
    ? directory + "LawSingle.aspx?pcode=" + code + "&flno=" + article
    : directory + "LawAll.aspx?pcode=" + code;
}

function addLaw(law) {
  const panel = make("div", "law");
  panel.dataset.law = law.id;
  const target = make("button", "law-target");
  const illustration = make("img", "law-image");
  illustration.src = "assets/images/" + law.id + ".png";
  illustration.alt = "";
  illustration.draggable = false;
  const name = make("span", "law-name", law.name);
  const count = make("span", "law-count");
  const stamps = make("div", "stamps");
  target.append(illustration, name, count);
  panel.append(target, stamps);
  lawList.append(panel);
  const total = cases.filter((item) => item.law === law.id).length;
  targets.set(law.id, { law, panel, target, count, stamps, total });
  let touchStart = null;
  let handledTouch = false;
  const chooseLaw = () => {
    if (selected) {
      attempt(selected, panel, true);
    } else {
      say("請先選一張事件卷軸。");
    }
  };
  target.addEventListener("pointerdown", (event) => {
    handledTouch = false;
    if (event.pointerType === "touch" && event.isPrimary) {
      touchStart = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  target.addEventListener("pointercancel", () => { touchStart = null; });
  target.addEventListener("pointerup", (event) => {
    if (event.pointerId !== touchStart?.pointer) return;
    const distance = Math.hypot(event.clientX - touchStart.x, event.clientY - touchStart.y);
    touchStart = null;
    if (distance > 7 || !target.contains(document.elementFromPoint(event.clientX, event.clientY))) return;
    handledTouch = true;
    chooseLaw();
  });
  target.addEventListener("click", (event) => {
    if (handledTouch && (event.detail > 0 || event.pointerType === "touch")) return;
    chooseLaw();
  });

  const sourceItem = make("li");
  const link = make("a", "", law.fullName || law.name);
  link.href = lawLink(law.code);
  link.target = "_blank";
  link.rel = "noopener";
  sourceItem.append(link);
  get("sources").append(sourceItem);
}

function buildCard(item) {
  const card = make("button", "event-card");
  card.dataset.event = item.id;
  card.setAttribute("aria-pressed", "false");
  const grip = make("span", "grip");
  grip.setAttribute("aria-hidden", "true");
  const copy = make("span", "event-copy");
  copy.append(make("span", "event-title", item.title), make("span", "event-text", item.text));
  card.append(grip, copy);
  return card;
}

function shuffledCases() {
  const order = [...cases];
  for (let index = order.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  const signature = () => order.map((item) => item.id).join(",");
  if (signature() === previousOrder) order.push(order.shift());
  previousOrder = signature();
  return order;
}

function say(message, kind = "") {
  feedback.dataset.kind = kind;
  feedback.textContent = message;
}

function updateLaw(target) {
  const count = target.stamps.childElementCount;
  target.panel.classList.toggle("filled", count === target.total);
  target.count.textContent = count + "/" + target.total;
  target.target.setAttribute("aria-label", target.law.name + "，已配對 " + count + " 張，共 " + target.total + " 張");
}

function updateProgress() {
  get("score").textContent = matched + " / " + cases.length;
  get("progress").value = matched;
}

function select(card) {
  selected?.setAttribute("aria-pressed", "false");
  selected = card;
  selected?.setAttribute("aria-pressed", "true");
  lawList.classList.toggle("choosing", Boolean(selected));
}

function toggleCardSelection(card) {
  select(selected === card ? null : card);
  say(selected ? "已選取「" + caseById.get(card.dataset.event).title + "」。請點選法令。" : defaultFeedback);
}

function reset(focus = false) {
  cancelDrag();
  select(null);
  if (review.open) review.close();
  matched = 0;
  for (const target of targets.values()) {
    target.stamps.replaceChildren();
    updateLaw(target);
  }
  eventList.replaceChildren(...shuffledCases().map(buildCard));
  eventList.hidden = false;
  cleared.hidden = true;
  updateProgress();
  say(defaultFeedback);
  if (focus) {
    window.scrollTo(0, 0);
    eventList.firstElementChild.focus({ preventScroll: true });
  }
}

function openReview(item, law) {
  get("review-law").textContent = law.fullName || law.name;
  get("review-title").textContent = item.title;
  get("review-case").textContent = item.text;
  get("review-rule").textContent = item.rule;
  const link = get("review-link");
  link.textContent = "查閱第 " + item.article + " 條";
  link.href = lawLink(law.code, item.article);
  review.showModal();
}

function attempt(card, panel, focus) {
  const item = caseById.get(card.dataset.event);
  const target = targets.get(panel.dataset.law);
  select(null);
  if (item.law !== target.law.id) {
    say("再試一次。 " + item.hint, "wrong");
    if (focus) card.focus();
    return false;
  }

  const nextCard = card.nextElementSibling || card.previousElementSibling;
  card.remove();
  const stamp = make("button", "stamp", "正確");
  stamp.setAttribute("aria-label", "正確，回顧「" + item.title + "」");
  stamp.addEventListener("click", () => openReview(item, target.law));
  target.stamps.append(stamp);
  updateLaw(target);
  matched++;
  updateProgress();

  if (matched === cases.length) {
    eventList.hidden = true;
    cleared.hidden = false;
    if (parent !== window && location.hash === "#adventure-play") {
      parent.postMessage("adventure:complete", "*");
    } else {
      get("adventure-return").hash = "award/labor";
    }
    say("過關！12 張事件全數配對成功。", "correct");
    cleared.querySelector("h3").focus({ preventScroll: true });
    cleared.scrollIntoView({ block: "nearest" });
  } else {
    say("配對正確！「" + item.title + "」已歸入" + target.law.name + "。", "correct");
    if (focus) nextCard?.focus({ preventScroll: true });
  }
  return true;
}

function dropTargetAt(x, y) {
  return document.elementFromPoint(x, y)?.closest(".law") || null;
}

function moveGhost() {
  const left = drag.x - drag.offsetX;
  const top = drag.y - drag.offsetY;
  drag.ghost.style.transform = "translate3d(" + left + "px," + top + "px,0)";
  const over = dropTargetAt(drag.x, drag.y);
  if (over !== drag.over) {
    drag.over?.classList.remove("drag-over");
    over?.classList.add("drag-over");
    drag.over = over;
  }
}

function scrollWhileDragging() {
  if (!drag?.ghost) return;
  const edge = 68;
  const safeTop = Math.max(0, document.querySelector(".toolbar").getBoundingClientRect().bottom);
  const topDistance = safeTop + edge - drag.y;
  const bottomDistance = drag.y - (window.innerHeight - edge);
  const delta = bottomDistance > 0 ? Math.min(16, bottomDistance / 4)
    : topDistance > 0 ? -Math.min(16, topDistance / 4) : 0;
  if (delta) {
    window.scrollBy(0, delta);
    moveGhost();
  }
  drag.frame = requestAnimationFrame(scrollWhileDragging);
}

function beginDrag(event) {
  const card = event.target.closest(".event-card");
  if (!card || !event.isPrimary || event.button !== 0 || drag) return;
  delete card.dataset.handledPointer;
  const bounds = card.getBoundingClientRect();
  drag = {
    card, pointer: event.pointerId, x: event.clientX, y: event.clientY,
    offsetX: event.clientX - bounds.left, offsetY: event.clientY - bounds.top,
    width: bounds.width, height: bounds.height
  };
}

function dragMove(event) {
  if (event.pointerId !== drag?.pointer) return;
  if (event.pointerType === "mouse" && !(event.buttons & 1)) {
    cancelDrag();
    return;
  }
  if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
  if (!drag.ghost) {
    if (event.pointerType !== "touch") drag.card.setPointerCapture(event.pointerId);
    select(null);
    drag.ghost = drag.card.cloneNode(true);
    drag.ghost.classList.add("drag-ghost");
    drag.ghost.setAttribute("aria-hidden", "true");
    drag.ghost.tabIndex = -1;
    drag.ghost.style.width = drag.width + "px";
    drag.ghost.style.height = drag.height + "px";
    document.body.append(drag.ghost);
    drag.card.classList.add("drag-origin");
    drag.frame = requestAnimationFrame(scrollWhileDragging);
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
  moveGhost();
}

function cancelDrag() {
  const state = drag;
  if (!state) return;
  drag = null;
  cancelAnimationFrame(state.frame);
  state.over?.classList.remove("drag-over");
  state.card.classList.remove("drag-origin");
  state.ghost?.remove();
  if (state.ghost && state.card.hasPointerCapture(state.pointer)) state.card.releasePointerCapture(state.pointer);
}

function returnToDeck(state) {
  if (reducedMotion.matches) return;
  const from = state.ghost.style.transform;
  const bounds = state.card.getBoundingClientRect();
  const to = "translate3d(" + bounds.left + "px," + bounds.top + "px,0)";
  document.body.append(state.ghost);
  const animation = state.ghost.animate(
    [{ transform: from, opacity: 0.95 }, { transform: to, opacity: 0 }],
    { duration: 220, easing: "ease-out" }
  );
  animation.onfinish = () => state.ghost.remove();
}

function endDrag(event) {
  if (event.pointerId !== drag?.pointer) return;
  const state = drag;
  if (!state.ghost) {
    cancelDrag();
    const tappedCard = document.elementFromPoint(event.clientX, event.clientY)?.closest(".event-card");
    if (event.pointerType === "touch" && tappedCard === state.card) {
      state.card.dataset.handledPointer = "true";
      toggleCardSelection(state.card);
    }
    return;
  }
  const panel = dropTargetAt(event.clientX, event.clientY);
  // A completed pointer drag can still produce a click on its capture target.
  state.card.dataset.handledPointer = "true";
  cancelDrag();
  if (!panel) {
    say("請把卷軸放到法令上。");
    returnToDeck(state);
  } else if (!attempt(state.card, panel, false)) {
    returnToDeck(state);
  }
}

eventList.addEventListener("pointerdown", beginDrag);
document.addEventListener("pointermove", dragMove);
document.addEventListener("pointerup", endDrag);
document.addEventListener("pointercancel", (event) => {
  if (event.pointerId === drag?.pointer) cancelDrag();
});
window.addEventListener("blur", cancelDrag);
eventList.addEventListener("click", (event) => {
  const card = event.target.closest(".event-card");
  if (!card) return;
  const pointerClick = event.detail > 0 || event.pointerType === "touch";
  if (pointerClick && card.dataset.handledPointer === "true") return;
  toggleCardSelection(card);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !review.open && (drag || selected)) {
    cancelDrag();
    select(null);
    say(defaultFeedback);
  }
});
get("restart").addEventListener("click", () => reset(true));
get("play-again").addEventListener("click", () => reset(true));
get("progress").max = cases.length;
laws.forEach(addLaw);
reset();
