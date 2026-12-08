// 遊戲數值可在此處調整。題目與答案位於 questions.js。
const RULES = {
  maxHP: 100,
  baseAttack: 30,
  goldPerAnswer: 10,
  stageBonus: 10,
  potionHealing: 45,
  crystalBonus: 10,
  reviveHP: 55,
};

const STAGES = [
  { name: "野狼", place: "薄暮森林", sprite: "wolf", scene: "forest", hp: 60, damage: 10 },
  { name: "毒蠍", place: "赤岩沙谷", sprite: "scorpion", scene: "dunes", hp: 70, damage: 12 },
  { name: "惡鬼", place: "月影遺跡", sprite: "ghost", scene: "ruins", hp: 76, damage: 14 },
  { name: "巨龍", place: "晶火龍穴", sprite: "dragon", scene: "dragon-cave", hp: 84, damage: 17 },
  { name: "魔王", place: "暮紫王座", sprite: "king", scene: "throne", hp: 90, damage: 20 },
];

const GOODS = [
  {
    key: "potion", name: "回血藥水", cost: 24,
    description: `購買後立刻回復 ${RULES.potionHealing} HP。`,
    unavailable: (game) => game.hp >= RULES.maxHP ? "生命值已滿" : "",
    apply(game) {
      const healed = Math.min(RULES.potionHealing, RULES.maxHP - game.hp);
      game.hp += healed;
      return `喝下回血藥水，回復 ${healed} HP。`;
    },
  },
  {
    key: "crystal", name: "攻擊水晶", cost: 42,
    description: `本輪攻擊力提升 ${RULES.crystalBonus} 點，每輪限購一次。`,
    unavailable: (game) => game.upgraded ? "已裝備" : "",
    apply(game) {
      game.upgraded = true;
      game.attack += RULES.crystalBonus;
      return `已裝備攻擊水晶，攻擊力提升至 ${game.attack} 點。`;
    },
  },
  {
    key: "charm", name: "復活符", cost: 36,
    description: `生命值歸零時自動消耗，回復至 ${RULES.reviveHP} HP。最多持有一張。`,
    unavailable: (game) => game.charm ? "已持有" : "",
    apply(game) {
      game.charm = true;
      return "已收好復活符。";
    },
  },
];

const LETTERS = "ABCD";
const $ = (id) => document.getElementById(id);
const asset = (directory, name) => `assets/${directory}/${name}.png`;
const textFor = (id, value) => { $(id).textContent = value; };

let game;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function shuffleChoices(question) {
  const choices = question.choices.map((label, index) => ({
    label,
    correct: LETTERS[index] === question.answer,
  }));
  let order = shuffled(choices);
  while (order.every((choice, index) => choice === choices[index])) {
    order = shuffled(choices);
  }
  return order;
}

function showScreen(screen) {
  for (const name of ["intro", "battle", "shop", "result"]) {
    $(name).hidden = name !== screen;
  }
  if (game) game.screen = screen;
  window.scrollTo(0, 0);
}

function startGame() {
  game = {
    screen: "battle",
    questions: shuffled(QUESTION_BANK),
    questionIndex: 0,
    stageIndex: 0,
    cleared: 0,
    hp: RULES.maxHP,
    enemyHP: 0,
    gold: 0,
    attack: RULES.baseAttack,
    upgraded: false,
    charm: false,
    correct: 0,
    misses: [],
    resolution: null,
  };
  enterStage();
}

function currentStage() {
  return STAGES[game.stageIndex];
}

function stageQuestionBoundary(stageIndex) {
  return Math.ceil(stageIndex * game.questions.length / STAGES.length);
}

function updateHUD(prefix) {
  textFor(`${prefix}-gold`, game.gold);
  textFor(`${prefix}-power`, game.attack);
  textFor(`${prefix}-charm`, game.charm ? "1 張" : "0 張");
  if (prefix === "shop") {
    textFor("shop-hp", `${game.hp} / ${RULES.maxHP}`);
    return;
  }
  $("player-hp").max = RULES.maxHP;
  $("player-hp").value = game.hp;
  $("enemy-hp").max = currentStage().hp;
  $("enemy-hp").value = game.enemyHP;
  textFor("player-hp-text", `${game.hp} / ${RULES.maxHP} HP`);
  textFor("enemy-hp-text", `${game.enemyHP} / ${currentStage().hp} HP`);
}

function enterStage() {
  const stage = currentStage();
  game.enemyHP = stage.hp;
  const stageNumber = game.stageIndex + 1;
  textFor("battle-stage", `第 ${stageNumber} 關 / 共 ${STAGES.length} 關`);
  textFor("battle-heading", stage.place);
  textFor("enemy-name", stage.name);
  $("arena").style.backgroundImage = `url("${asset("backgrounds", stage.scene)}")`;
  $("battle-enemy").src = asset("characters", stage.sprite);
  $("battle-enemy").classList.remove("stunned");
  $("battle-route").replaceChildren(...STAGES.map(({ name }, index) => {
    const element = node("li", "", name);
    if (index === game.stageIndex) element.setAttribute("aria-current", "step");
    return element;
  }));
  updateHUD("battle");
  showScreen("battle");
  showQuestion();
}

function showQuestion({ bringIntoView = false } = {}) {
  const question = game.questions[game.questionIndex];
  const first = stageQuestionBoundary(game.stageIndex);
  const end = stageQuestionBoundary(game.stageIndex + 1);
  textFor("question-progress", `第 ${game.questionIndex + 1} 題 / 共 ${game.questions.length} 題`);
  textFor("question-stage-position", `本關 ${game.questionIndex - first + 1} / ${end - first} 題`);
  textFor("question-heading", question.prompt);
  game.resolution = null;
  $("answer-footer").hidden = true;
  $("answer-feedback").classList.remove("wrong");
  textFor("answer-summary", "");
  textFor("answer-detail", "");

  const options = shuffleChoices(question);
  const buttons = options.map((option, index) => {
    const button = node("button", "choice");
    button.type = "button";
    button.append(node("span", "choice-letter", LETTERS[index]), node("span", "", option.label));
    button.addEventListener("click", () => answerQuestion(question, options, index));
    return button;
  });
  $("choices").replaceChildren(...buttons);
  $("question-heading").focus({ preventScroll: !bringIntoView });
}

function playMotion(element, className) {
  element.classList.remove(className);
  element.getBoundingClientRect();
  element.classList.add(className);
}

function applyAnswer(option) {
  if (option.correct) {
    game.correct++;
    game.gold += RULES.goldPerAnswer;
    const hit = Math.min(game.enemyHP, game.attack);
    game.enemyHP -= hit;
    playMotion($("battle-wizard"), "cast");
    if (hit) playMotion($("battle-enemy"), "hit");
    $("battle-enemy").classList.toggle("stunned", game.enemyHP === 0);
    return hit
      ? `魔法造成 ${hit} 點傷害，獲得 ${RULES.goldPerAnswer} 金幣。`
      : `擊散殘餘魔力，獲得 ${RULES.goldPerAnswer} 金幣。`;
  }

  const damage = currentStage().damage;
  game.hp = Math.max(0, game.hp - damage);
  playMotion($("battle-wizard"), "hit");
  const cause = game.enemyHP === 0 ? "試煉反噬" : "怪物反擊";
  let effect = `${cause}，扣除 ${damage} HP。`;
  if (game.hp === 0 && game.charm) {
    game.charm = false;
    game.hp = Math.min(RULES.reviveHP, RULES.maxHP);
    effect += `復活符生效，生命值回復至 ${game.hp} HP。`;
  }
  return effect;
}

function answerQuestion(question, options, selectedIndex) {
  if (game.screen !== "battle" || game.resolution) return;
  const selected = options[selectedIndex];
  const correctIndex = options.findIndex((option) => option.correct);
  const correctAnswer = options[correctIndex].label;
  const buttons = [...$("choices").children];
  buttons.forEach((button) => { button.disabled = true; });
  buttons[correctIndex].classList.add("correct");
  if (!selected.correct) {
    buttons[selectedIndex].classList.add("incorrect");
    game.misses.push({ question, selected: selected.label, correct: correctAnswer });
  }

  const effect = applyAnswer(selected);
  updateHUD("battle");

  const atStageEnd = game.questionIndex + 1 === stageQuestionBoundary(game.stageIndex + 1);
  if (game.hp === 0) {
    game.resolution = "exhausted";
  } else if (atStageEnd) {
    game.resolution = game.enemyHP === 0 ? "clear" : "time-up";
  } else {
    game.resolution = "continue";
  }

  const feedback = $("answer-feedback");
  feedback.classList.toggle("wrong", !selected.correct);
  $("answer-footer").hidden = false;
  textFor("answer-summary", `${selected.correct ? "答對了！" : "答錯了。"}${effect}`);
  textFor("answer-detail", selected.correct
    ? (game.enemyHP === 0 && !atStageEnd ? "已耗盡怪物生命值，請完成本關剩餘題目。" : "")
    : `正確答案　${LETTERS[correctIndex]}．${correctAnswer}`);
  textFor("next-button", {
    continue: "下一題",
    clear: "前往商店",
    exhausted: "查看成績",
    "time-up": "查看成績",
  }[game.resolution]);
  feedback.focus();
}

function advance() {
  if (game.screen !== "battle" || !game.resolution) return;
  game.questionIndex++;
  switch (game.resolution) {
    case "continue":
      showQuestion({ bringIntoView: true });
      break;
    case "clear":
      game.cleared++;
      game.gold += RULES.stageBonus;
      enterShop();
      break;
    case "exhausted":
      showResult(false, `魔法師的生命值耗盡，試煉止於第 ${game.stageIndex + 1} 關。`);
      break;
    case "time-up":
      showResult(false, `本關題目已答完，${currentStage().name}仍有 ${game.enemyHP} HP。`);
      break;
  }
}

function enterShop() {
  const finalStage = game.stageIndex === STAGES.length - 1;
  if (finalStage) {
    if (parent !== window && location.hash === "#adventure-play") {
      parent.postMessage("adventure:complete", "*");
    } else {
      $("adventure-return").hash = "award/rpg";
    }
  }
  textFor("shop-stage", `第 ${game.stageIndex + 1} 關通過`);
  textFor("shop-lead", `打倒${currentStage().name}，獲得 ${RULES.stageBonus} 金幣通關獎勵。`);
  textFor("shop-message", "");
  textFor("leave-shop", finalStage ? "查看成績" : "前往下一關");
  showScreen("shop");
  renderGoods();
  $("shop-heading").focus({ preventScroll: true });
}

function renderGoods() {
  updateHUD("shop");
  const cards = GOODS.map((item) => {
    const art = node("img");
    art.src = asset("items", item.key);
    art.alt = "";
    const unavailable = item.unavailable(game);
    const affordable = game.gold >= item.cost;
    const purchase = node("button", "button button-dark", unavailable || (affordable
      ? `${item.cost} 金幣購買`
      : `需 ${item.cost} 金幣`));
    purchase.id = `buy-${item.key}`;
    purchase.type = "button";
    purchase.disabled = Boolean(unavailable) || !affordable;
    purchase.setAttribute("aria-label", `${item.name}：${purchase.textContent}`);
    purchase.addEventListener("click", () => buy(item));
    const card = node("article", "shop-card");
    card.append(art, node("h2", "", item.name), node("p", "", item.description), purchase);
    return card;
  });
  $("shop-items").replaceChildren(...cards);
}

function buy(item) {
  if (game.screen !== "shop" || game.gold < item.cost || item.unavailable(game)) return;
  game.gold -= item.cost;
  const message = item.apply(game);
  renderGoods();
  textFor("shop-message", message);
  const purchase = $(`buy-${item.key}`);
  if (!purchase.disabled) purchase.focus({ preventScroll: true });
  else $("leave-shop").focus({ preventScroll: true });
}

function leaveShop() {
  if (game.screen !== "shop") return;
  if (game.stageIndex + 1 === STAGES.length) {
    showResult(true, "五道關卡全部通過。");
    return;
  }
  game.stageIndex++;
  enterStage();
}

function showResult(won, reason) {
  textFor("result-heading", won ? "試煉通關" : "試煉未通過");
  textFor("result-reason", reason);
  textFor("result-score", `${Math.round(100 * game.correct / game.questions.length)} / 100`);
  textFor("result-correct", `${game.correct} / ${game.questions.length}`);
  textFor("result-stages", `${game.cleared} / ${STAGES.length}`);
  textFor("result-hp", `${game.hp} / ${RULES.maxHP}`);
  textFor("result-answered", `已作答 ${game.questionIndex} 題，共 ${game.questions.length} 題。`);
  $("review-empty").hidden = game.misses.length > 0;
  $("review-list").replaceChildren(...game.misses.map(({ question, selected, correct }) => {
    const item = node("li");
    item.append(
      node("p", "review-label", `題庫第 ${question.number} 題`),
      node("p", "", question.prompt),
      node("p", "", `你的選項　${selected}`),
      node("p", "review-correct", `正確答案　${correct}`),
    );
    return item;
  }));
  showScreen("result");
  $("result-heading").focus({ preventScroll: true });
}

function createRoute() {
  $("route").replaceChildren(...STAGES.map((stage, index) => {
    const image = node("img");
    image.src = asset("characters", stage.sprite);
    image.alt = "";
    const labels = node("div");
    labels.append(node("span", "route-marker", `第 ${index + 1} 關`), node("strong", "route-name", stage.name));
    const item = node("li");
    item.append(image, labels);
    return item;
  }));
}

function init() {
  textFor("intro-stages", STAGES.length);
  textFor("intro-questions", QUESTION_BANK.length);
  textFor("intro-hp", RULES.maxHP);
  createRoute();
  const instructions = [
    `魔法師以 ${RULES.maxHP} HP 開始。每題四選一，選項順序會重新排列。`,
    `答對攻擊怪物並獲得 ${RULES.goldPerAnswer} 金幣。答錯會扣血並顯示正確答案。`,
    "答完本關題目且怪物生命值歸零即可過關。提早耗盡怪物生命值時，仍需答完本關題目。",
    "每次通關都能在商店購買回血藥水、攻擊水晶或復活符，也可直接繼續。",
    `總分按 ${QUESTION_BANK.length} 題計算。挑戰結束後可回顧錯題或重新開始。`,
  ];
  $("rules-list").replaceChildren(...instructions.map((line) => node("li", "", line)));
  $("rules-button").addEventListener("click", () => $("rules").showModal());
  $("start-button").addEventListener("click", startGame);
  $("retry-button").addEventListener("click", startGame);
  $("next-button").addEventListener("click", advance);
  $("leave-shop").addEventListener("click", leaveShop);
  $("home-button").addEventListener("click", () => {
    game = undefined;
    showScreen("intro");
    $("start-button").focus({ preventScroll: true });
  });
}

init();
