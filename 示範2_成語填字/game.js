'use strict';

const questions = [
  { idiom: '畫蛇添足', blanks: [1, 2], decoys: '龍點加補',
    meaning: '比喻做了多餘的事，反而把原本做好的事情弄糟。' },
  { idiom: '守株待兔', blanks: [0, 3], decoys: '看望鹿鳥',
    meaning: '比喻只想靠好運得到收穫，不肯主動努力。' },
  { idiom: '井底之蛙', blanks: [0, 3], decoys: '海洞魚蝦',
    meaning: '比喻見識有限、眼界狹窄的人。' },
  { idiom: '亡羊補牢', blanks: [0, 2], decoys: '失破修建',
    meaning: '比喻出了問題後及時補救，仍然來得及。' },
  { idiom: '對牛彈琴', blanks: [1, 3], decoys: '馬羊笛鼓',
    meaning: '比喻對聽不懂的人說道理，白費力氣。' },
  { idiom: '魚目混珠', blanks: [0, 2], decoys: '鳥貝換裝',
    meaning: '比喻拿假的東西冒充真的，讓人難以分辨。' },
  { idiom: '胸有成竹', blanks: [0, 3], decoys: '心手松草',
    meaning: '比喻做事前已經想好全盤做法，心裡有把握。' },
  { idiom: '望梅止渴', blanks: [1, 3], decoys: '桃茶餓喝',
    meaning: '比喻在願望無法實現時，用想像安慰自己。' },
  { idiom: '事半功倍', blanks: [1, 3], decoys: '多全成增',
    meaning: '比喻方法得當，花較少的力氣就能得到較大的成果。' },
  { idiom: '雪中送炭', blanks: [0, 3], decoys: '雨霜柴火',
    meaning: '比喻在別人最需要的時候，給予及時的幫助。' },
];

const roundSize = 5;
const pointsPerBlank = 10;
const sealPath = 'assets/images/seal.png';
const ui = Object.fromEntries([
  'question-heading', 'fill-count', 'practice', 'idiom', 'tiles',
  'feedback', 'answer', 'answer-title', 'meaning', 'next', 'progress',
  'progress-text', 'results', 'score', 'result-summary', 'review', 'restart',
].map(id => [id, document.getElementById(id)]));

let round = [];
let current = 0;
let points = 0;
let filled = new Set();
let tried = new Set();
let selected = null;
let gesture = null;

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

function giveFeedback(message, error = false) {
  ui.feedback.classList.toggle('error', error);
  ui.feedback.textContent = message;
}

function updateProgress(finished = false) {
  const complete = finished ? roundSize : current + Number(filled.size === 2);
  ui['progress-text'].textContent = `已完成 ${complete} / ${roundSize} 題`;
  ui.progress.replaceChildren(...round.map((_, index) => {
    const item = document.createElement('li');
    const done = index < complete;
    item.textContent = index + 1;
    item.classList.toggle('complete', done);
    item.setAttribute('aria-label', `第 ${index + 1} 題，${done ? '已完成' : '待完成'}`);
    if (!finished && index === current) item.setAttribute('aria-current', 'step');
    return item;
  }));
}

function selectTile(tile) {
  if (selected) {
    selected.classList.remove('selected');
    selected.setAttribute('aria-pressed', 'false');
  }
  selected = tile;
  if (selected) {
    selected.classList.add('selected');
    selected.setAttribute('aria-pressed', 'true');
    giveFeedback(`已選「${selected.textContent}」，請點選空格。`);
  }
}

function onActivate(button, activate) {
  let touchPointer = null;
  let lastTap = -Infinity;
  button.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) touchPointer = event.pointerId;
  });
  button.addEventListener('pointercancel', () => { touchPointer = null; });
  button.addEventListener('pointerup', event => {
    if (event.pointerId !== touchPointer) return;
    touchPointer = null;
    if (!button.contains(document.elementFromPoint(event.clientX, event.clientY))) return;
    lastTap = performance.now();
    activate(false);
  });
  button.addEventListener('click', event => {
    if (event.detail > 0 && performance.now() - lastTap < 500) return;
    activate(event.detail === 0);
  });
}

function renderQuestion(focus = false) {
  selectTile(null);
  filled = new Set();
  tried = new Set();
  const question = round[current];
  ui['question-heading'].textContent = `第 ${current + 1} 題`;
  ui['fill-count'].textContent = '已填 0 / 2 格';
  ui.practice.hidden = false;
  ui['fill-count'].hidden = false;
  ui.results.hidden = true;
  ui.answer.hidden = true;
  giveFeedback('');

  ui.idiom.replaceChildren(...[...question.idiom].map((letter, index) => {
    if (!question.blanks.includes(index)) {
      const cell = document.createElement('span');
      cell.className = 'cell given';
      cell.textContent = letter;
      return cell;
    }
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'cell slot';
    slot.dataset.position = index;
    slot.setAttribute('aria-label', `第 ${index + 1} 字，空格`);
    onActivate(slot, withKeyboard => {
      if (gesture) return;
      if (!selected) {
        giveFeedback('請先選一張字卡。');
        return;
      }
      placeTile(selected, slot, withKeyboard);
    });
    return slot;
  }));

  const deck = shuffle([...question.blanks.map(index => question.idiom[index]), ...question.decoys]);
  ui.tiles.replaceChildren(...deck.map(letter => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.textContent = letter;
    tile.setAttribute('aria-pressed', 'false');
    return tile;
  }));

  updateProgress();
  if (focus) ui['question-heading'].focus();
}

function placeTile(tile, slot, withKeyboard = false) {
  const position = Number(slot.dataset.position);
  const question = round[current];
  const letter = tile.textContent;
  const firstTry = !tried.has(position);
  tried.add(position);
  selectTile(null);

  if (question.idiom[position] !== letter) {
    slot.classList.remove('wrong');
    void slot.offsetWidth;
    slot.classList.add('wrong');
    giveFeedback(`「${letter}」放在第 ${position + 1} 格不合適，再試試看！`, true);
    if (withKeyboard) tile.focus();
    return false;
  }

  if (firstTry) points += pointsPerBlank;
  filled.add(position);
  tile.disabled = true;
  tile.classList.add('used');
  tile.setAttribute('aria-hidden', 'true');
  slot.disabled = true;
  slot.classList.remove('wrong');
  slot.classList.add('correct');
  slot.textContent = letter;
  slot.setAttribute('aria-label', `第 ${position + 1} 字「${letter}」，已答對`);
  const stamp = new Image();
  stamp.className = 'stamp';
  stamp.src = sealPath;
  stamp.alt = '';
  slot.append(stamp);
  ui['fill-count'].textContent = `已填 ${filled.size} / 2 格`;

  if (filled.size === 2) {
    ui.tiles.querySelectorAll('.tile').forEach(card => { card.disabled = true; });
    ui['answer-title'].textContent = question.idiom;
    ui.meaning.textContent = question.meaning;
    ui.next.firstChild.textContent = current === roundSize - 1 ? '看成績 ' : '下一題 ';
    ui.answer.hidden = false;
    updateProgress();
    if (current === roundSize - 1) {
      if (parent !== window && location.hash === '#adventure-play') {
        parent.postMessage('adventure:complete', '*');
      } else {
        document.getElementById('adventure-return').hash = 'award/idiom';
      }
    }
    giveFeedback(`完成！「${question.idiom}」。`);
    if (withKeyboard) ui['answer-title'].focus();
    if (ui.next.getBoundingClientRect().bottom > window.innerHeight) {
      ui.answer.scrollIntoView({ block: 'nearest' });
    }
  } else {
    giveFeedback(`答對了！已蓋章。還有一格。`);
    if (withKeyboard) ui.tiles.querySelector('.tile:not(:disabled)').focus();
  }
  return true;
}

function showResults() {
  ui.practice.hidden = true;
  ui['fill-count'].hidden = true;
  ui['question-heading'].textContent = '本輪成績';
  ui.score.textContent = points;
  ui['result-summary'].textContent =
    `完成 ${roundSize} 題，共 ${points / pointsPerBlank} / ${roundSize * 2} 格首次答對。`;
  ui.review.replaceChildren(...round.map(question => {
    const item = document.createElement('li');
    const term = document.createElement('strong');
    const meaning = document.createElement('span');
    term.textContent = question.idiom;
    meaning.textContent = question.meaning;
    item.append(term, meaning);
    return item;
  }));
  ui.results.hidden = false;
  updateProgress(true);
  ui['question-heading'].focus();
}

function startRound(focus = false) {
  round = shuffle(questions).slice(0, roundSize);
  current = 0;
  points = 0;
  renderQuestion(focus);
}

function slotAt(x, y) {
  return document.elementFromPoint(x, y)?.closest('.slot:not(:disabled)') ?? null;
}

function moveGhost(drag, x, y) {
  const offset = drag.pointerType === 'touch' ? 13 : 0;
  drag.ghost.style.transform =
    `translate(${x - drag.width / 2}px, ${y - drag.height / 2 - offset}px)`;
}

function returnCard(drag) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    drag.ghost.remove();
    return;
  }
  const destination = `translate(${drag.home.left}px, ${drag.home.top}px)`;
  const animation = drag.ghost.animate([
    { transform: drag.ghost.style.transform, opacity: 1 },
    { transform: destination, opacity: 0.35 },
  ], { duration: 175, easing: 'ease-out', fill: 'forwards' });
  animation.finished.then(() => drag.ghost.remove(), () => drag.ghost.remove());
}

ui.tiles.addEventListener('pointerdown', event => {
  const tile = event.target.closest('.tile:not(:disabled)');
  if (!tile || !event.isPrimary || event.button !== 0 || gesture) return;
  gesture = {
    tile, id: event.pointerId, pointerType: event.pointerType,
    x: event.clientX, y: event.clientY, over: null, ghost: null,
  };
  tile.setPointerCapture(event.pointerId);
});

document.addEventListener('pointermove', event => {
  if (!gesture || gesture.id !== event.pointerId) return;
  if (!gesture.ghost) {
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return;
    selectTile(null);
    const tile = gesture.tile;
    gesture.home = tile.getBoundingClientRect();
    gesture.width = tile.offsetWidth;
    gesture.height = tile.offsetHeight;
    const ghost = document.createElement('div');
    ghost.className = 'tile drag-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = tile.textContent;
    ghost.style.width = `${gesture.width}px`;
    ghost.style.height = `${gesture.height}px`;
    document.body.append(ghost);
    gesture.ghost = ghost;
    tile.classList.add('dragging');
  }

  moveGhost(gesture, event.clientX, event.clientY);
  const target = slotAt(event.clientX, event.clientY);
  if (target === gesture.over) return;
  gesture.over?.classList.remove('over');
  target?.classList.add('over');
  gesture.over = target;
});

function finishGesture(event) {
  if (!gesture || gesture.id !== event.pointerId) return;
  const drag = gesture;
  gesture = null;
  const released = event.type === 'pointerup';
  if (!drag.ghost) {
    if (released && document.elementFromPoint(event.clientX, event.clientY)?.closest('.tile') === drag.tile) {
      selectTile(drag.tile === selected ? null : drag.tile);
      if (!selected) giveFeedback('已取消選字。');
    }
    return;
  }

  drag.tile.classList.remove('dragging');
  drag.over?.classList.remove('over');
  const target = released ? slotAt(event.clientX, event.clientY) : null;
  if (target && placeTile(drag.tile, target)) {
    drag.ghost.remove();
  } else {
    returnCard(drag);
  }
}

document.addEventListener('pointerup', finishGesture);
document.addEventListener('pointercancel', finishGesture);
document.addEventListener('lostpointercapture', finishGesture);
ui.tiles.addEventListener('click', event => {
  const tile = event.target.closest('.tile:not(:disabled)');
  if (!tile || event.detail !== 0) return;
  if (selected === tile) {
    selectTile(null);
    giveFeedback('已取消選字。');
    return;
  }
  selectTile(tile);
  ui.idiom.querySelector('.slot:not(:disabled)')?.focus();
});

onActivate(ui.next, () => {
  if (ui.answer.hidden || ui.practice.hidden) return;
  current += 1;
  if (current < roundSize) renderQuestion(true);
  else showResults();
});
onActivate(ui.restart, () => {
  if (!ui.results.hidden) startRound(true);
});

startRound();
