// ===== 全局状态 =====
const STATE = {
  currentPage: 'overview',
  currentDate: '2026-07-31',
  // 用户信息（体重单位：斤；体脂率：%；目标 98 斤 / 两个半月达成）
  user: { name: '小雯', age: 19, height: 163, weight: 113, target: 98, bodyFat: 25, startDate: '2026-7.31', deadline: '2026-10-15' },
  // 今日训练类型：rest 非运动日 / cardio 有氧爬坡日 / strength 力量+有氧日
  trainingType: 'rest',
  // 经期
  period: { lastDate: '2026-07-27', cycle: 30 },
  // 体重记录（从最新→减脂启动日）
  weights: [
    { date: '2026-07-31', jin: 113.0 },
    { date: '2026-07-30', jin: 113.4 },
    { date: '2026-07-29', jin: 113.6 },
    { date: '2026-07-28', jin: 113.8 },
    { date: '2026-07-27', jin: 114.0 },
  ],
  // 饮水打卡
  water: 0,
  waterCells: [], // 已打卡水杯的索引（0-9）
  // 今日饮食
  meals: { breakfast: [], snack1: [], lunch: [], snack2: [], dinner: [] },
  // 当前添加食物的餐次
  addingMeal: null,
  // 今日���务清单（可编辑）
  todos: [
    { time: '全天', task: '喝够 2000ml 水（17:00 前喝完）', tip: '饭前一杯水，17 点后禁水防水肿', done: false },
    { time: '全天', task: '步数 6000+', tip: '上课 + 课间走动，凑够数', done: false },
    { time: '7:30 或 17:00', task: '运动 30–45 分钟（健身房/帕梅拉）', tip: '早起 7:30 或 傍晚 17:00 二选一', done: false },
    { time: '09:00', task: '早餐：全蛋白', tip: '2 个鸡蛋+1 杯奶+1 根玉米/全麦面包', done: false },
    { time: '11:50–12:30', task: '午餐：蔬菜+蛋白+碳水', tip: '200g 蔬菜+200g 瘦肉+100g 粗碳水', done: false },
    { time: '18:00 前', task: '晚餐：蛋白+蔬菜，7 分饱', tip: '食堂打 1 荤 2 素，少油少盐', done: false },
    { time: '23:00 前', task: '入睡', tip: '睡不够更容易胖', done: false },
  ],
  // 学习任务清单（可编辑 + 持久化）
  studyTodos: [
    { time: '08:00–08:30', task: '背英语单词 50 个', tip: '语言是工具，越早掌握越自由', done: false },
    { time: '14:00–16:00', task: '高数刷题（极限与连续）', tip: '不积跬步无以至千里', done: false },
    { time: '19:30–21:00', task: '英语阅读 2 篇', tip: '读不懂的句子拆三遍，单词本会感谢你', done: false },
    { time: '21:30–22:00', task: '复盘今日所学', tip: '今日事今日毕，明日自会有惊喜', done: false },
  ],
};

// ===== localStorage 持久化 =====
const STORAGE_KEY = 'xiaowen_dashboard_v1';

// 从 localStorage 加载已保存的数据（覆盖默认值）
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      // 只覆盖可变数据，保留默认配置（user/period 等基础信息不覆盖）
      if (data.trainingType) STATE.trainingType = data.trainingType;
      if (data.weights) STATE.weights = data.weights;
      if (data.water !== undefined) STATE.water = data.water;
      if (data.meals) STATE.meals = data.meals;
      if (data.todos) STATE.todos = data.todos;
      if (data.studyTodos) STATE.studyTodos = data.studyTodos;
      if (data.waterCells) STATE.waterCells = data.waterCells; // 记录哪些水杯已打卡
      console.log('[工作台] 已加载本地数据');
    }
  } catch (e) {
    console.warn('[工作台] 加载本地数据失败:', e);
  }
}

// 保存到 localStorage
function saveState() {
  try {
    const data = {
      trainingType: STATE.trainingType,
      weights: STATE.weights,
      water: STATE.water,
      meals: STATE.meals,
      todos: STATE.todos,
      studyTodos: STATE.studyTodos,
      waterCells: Array.from(document.querySelectorAll('.water-cell.done')).map(c => parseInt(c.querySelector('.num').textContent) - 1),
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('[工作台] 保存失败:', e);
  }
}

// 自动保存：监听所有状态变化
function autoSave() {
  saveState();
}

// 页面关闭前保存
window.addEventListener('beforeunload', saveState);

// ===== 页面切换 =====
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const page = item.dataset.page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');
    STATE.currentPage = page;
    document.querySelector('.content').scrollTop = 0;
  });
});

// ===== 饮水打卡 =====
function initWaterGrid() {
  const grid = document.getElementById('waterGrid');
  for (let i = 1; i <= 10; i++) {
    const cell = document.createElement('div');
    cell.className = 'water-cell';
    cell.innerHTML = `<div class="drop">💧</div><div class="num">${i}</div>`;
    cell.addEventListener('click', () => {
      cell.classList.toggle('done');
      updateWaterCount();
    });
    grid.appendChild(cell);
  }
}

function updateWaterCount() {
  STATE.water = document.querySelectorAll('.water-cell.done').length;
  autoSave();
}

// ===== 食物卡路里库渲染 =====
function initFoodLibrary() {
  const tabs = document.getElementById('foodTabs');
  const grid = document.getElementById('foodGrid');
  const categories = Object.keys(FOOD_DATA);
  let activeCat = categories[0];

  categories.forEach(cat => {
    const tab = document.createElement('div');
    tab.className = 'food-tab' + (cat === activeCat ? ' active' : '');
    tab.textContent = cat;
    tab.addEventListener('click', () => {
      activeCat = cat;
      document.querySelectorAll('.food-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderFoods();
    });
    tabs.appendChild(tab);
  });

  const search = document.getElementById('foodSearch');
  search.addEventListener('input', renderFoods);

  function renderFoods() {
    const kw = search.value.trim();
    const items = FOOD_DATA[activeCat].filter(f => !kw || f.name.includes(kw));
    grid.innerHTML = items.map(f => `
      <div class="food-item" data-name="${f.name}" data-kcal="${f.kcal}">
        <span class="fn">${f.name}</span>
        <span class="fk">${f.kcal}kcal</span>
      </div>
    `).join('');
  }
  renderFoods();
}

// ===== 弹窗：选择食物并添加到餐次 =====
function initFoodModal() {
  const modal = document.getElementById('foodModal');
  const modalClose = document.getElementById('modalClose');
  const modalTabs = document.getElementById('modalTabs');
  const modalSearch = document.getElementById('modalSearch');
  const modalFoodList = document.getElementById('modalFoodList');

  const categories = Object.keys(FOOD_DATA);
  let activeCat = categories[0];

  categories.forEach(cat => {
    const tab = document.createElement('div');
    tab.className = 'food-tab' + (cat === activeCat ? ' active' : '');
    tab.textContent = cat;
    tab.addEventListener('click', () => {
      activeCat = cat;
      modalTabs.querySelectorAll('.food-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderModalFoods();
    });
    modalTabs.appendChild(tab);
  });

  modalSearch.addEventListener('input', renderModalFoods);

  function renderModalFoods() {
    const kw = modalSearch.value.trim();
    const items = FOOD_DATA[activeCat].filter(f => !kw || f.name.includes(kw));
    modalFoodList.innerHTML = items.map(f => `
      <div class="food-item" data-name="${f.name}" data-kcal="${f.kcal}">
        <span class="fn">${f.name}</span>
        <span class="fk">${f.kcal}kcal</span>
      </div>
    `).join('');
  }
  renderModalFoods();

  // 点击食物添加到当前餐次
  modalFoodList.addEventListener('click', e => {
    const item = e.target.closest('.food-item');
    if (!item || !STATE.addingMeal) return;
    const food = { name: item.dataset.name, kcal: parseInt(item.dataset.kcal) };
    STATE.meals[STATE.addingMeal].push(food);
    renderMeals();
    autoSave();
    modal.classList.remove('show');
    STATE.addingMeal = null;
  });

  // 打开弹窗
  document.querySelectorAll('.add-btn[data-meal]').forEach(btn => {
    btn.addEventListener('click', () => {
      STATE.addingMeal = btn.dataset.meal;
      modal.classList.add('show');
    });
  });

  modalClose.addEventListener('click', () => {
    modal.classList.remove('show');
    STATE.addingMeal = null;
  });
  modal.addEventListener('click', e => {
    if (e.target === modal) {
      modal.classList.remove('show');
      STATE.addingMeal = null;
    }
  });
}

// ===== 渲染餐次 =====
function renderMeals() {
  const meals = ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner'];
  let totalKcal = 0;
  meals.forEach(meal => {
    const container = document.getElementById('food-' + meal);
    const kcalEl = document.getElementById('kcal-' + meal);
    const items = STATE.meals[meal];
    let mealKcal = 0;
    container.innerHTML = items.map((f, i) => {
      mealKcal += f.kcal;
      return `<div class="food-tag">
        <span class="ft-name">${f.name}</span>
        <span class="ft-kcal">${f.kcal}kcal</span>
        <span class="ft-del" data-meal="${meal}" data-idx="${i}">×</span>
      </div>`;
    }).join('');
    kcalEl.textContent = mealKcal + 'kcal';
    totalKcal += mealKcal;
  });
  document.getElementById('kcalIn').textContent = totalKcal;
  const recommended = parseInt(document.querySelector('.kcal.pink .kv-num').textContent);
  document.getElementById('kcalLeft').textContent = Math.max(0, recommended - totalKcal);
  const pct = Math.min(100, Math.round((totalKcal / recommended) * 100));
  document.getElementById('kcalBar').style.width = pct + '%';
}

// 删除食物
document.addEventListener('click', e => {
  if (e.target.classList.contains('ft-del')) {
    const meal = e.target.dataset.meal;
    const idx = parseInt(e.target.dataset.idx);
    STATE.meals[meal].splice(idx, 1);
    renderMeals();
    autoSave();
  }
});

// ===== 体重图表 =====
function initWeightChart() {
  const canvas = document.getElementById('weightChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  let rect = canvas.getBoundingClientRect();
  if (rect.width === 0) {
    // 还没显示的页面，强制宽度
    rect = { width: 380 };
  }
  canvas.width = rect.width * dpr;
  canvas.height = 240 * dpr;
  canvas.style.height = '240px';
  canvas.style.width = '100%';
  ctx.scale(dpr, dpr);

  const w = rect.width, h = 240;
  const data = STATE.weights.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  if (data.length === 0) return;

  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartW = w - padding.left - padding.right;
  const chartH = h - padding.top - padding.bottom;

  const weights = data.map(d => d.jin);
  const minW = 90;  // 目标附近
  const maxW = Math.max(...weights) + 2;
  const range = maxW - minW || 10;

  const getX = i => padding.left + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
  const getY = v => padding.top + (1 - (v - minW) / range) * chartH;

  // 网格
  ctx.strokeStyle = '#fdeaf0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const y = padding.top + (i / 5) * chartH;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();
  }

  // 目标线
  const targetY = getY(95);
  ctx.strokeStyle = '#ff6090';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(padding.left, targetY);
  ctx.lineTo(w - padding.right, targetY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ff6090';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('目标 95斤', w - padding.right, targetY - 4);

  // Y 轴标签
  ctx.fillStyle = '#999';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 5; i++) {
    const v = maxW - (i / 5) * range;
    const y = padding.top + (i / 5) * chartH;
    ctx.fillText(v.toFixed(0), padding.left - 6, y + 3);
  }

  // 折线
  ctx.strokeStyle = '#ff85a2';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  data.forEach((d, i) => {
    const x = getX(i);
    const y = getY(d.jin);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // 填充
  const lastX = getX(data.length - 1);
  const grad = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
  grad.addColorStop(0, 'rgba(255, 133, 162, 0.3)');
  grad.addColorStop(1, 'rgba(255, 133, 162, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(padding.left, h - padding.bottom);
  data.forEach((d, i) => {
    ctx.lineTo(getX(i), getY(d.jin));
  });
  ctx.lineTo(lastX, h - padding.bottom);
  ctx.closePath();
  ctx.fill();

  // 数据点
  data.forEach((d, i) => {
    const x = getX(i);
    const y = getY(d.jin);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#ff6090';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // X 轴日期
  ctx.fillStyle = '#999';
  ctx.textAlign = 'center';
  data.forEach((d, i) => {
    const x = getX(i);
    const date = d.date.substring(5);
    if (data.length <= 10 || i % 2 === 0) {
      ctx.fillText(date, x, h - padding.bottom + 16);
    }
  });
}

// 渲染体重表格
function renderWeightTable() {
  const tbody = document.querySelector('#weightTable tbody');
  const sorted = [...STATE.weights].sort((a, b) => new Date(b.date) - new Date(a.date));
  tbody.innerHTML = sorted.map((d, i) => {
    const prev = sorted[i + 1];
    let delta = '—', deltaClass = 'delta-flat';
    if (prev) {
      const diff = (d.jin - prev.jin).toFixed(1);
      if (diff < 0) { delta = `⬇ ${Math.abs(diff)} 斤`; deltaClass = 'delta-down'; }
      else if (diff > 0) { delta = `⬆ ${diff} 斤`; deltaClass = 'delta-up'; }
      else { delta = '无变化'; deltaClass = 'delta-flat'; }
    } else {
      delta = '起始';
    }
    const kg = (d.jin / 2).toFixed(1);
    return `<tr>
      <td>${d.date}</td>
      <td><span class="kg">${kg}</span></td>
      <td>${d.jin}</td>
      <td class="${deltaClass}">${delta}</td>
    </tr>`;
  }).join('');
}

// 添加体重
function initWeightAdd() {
  const dateInput = document.getElementById('wDate');
  const valueInput = document.getElementById('wValue');
  const btn = document.getElementById('addWeightBtn');
  dateInput.value = STATE.currentDate;
  btn.addEventListener('click', () => {
    const date = dateInput.value;
    const jin = parseFloat(valueInput.value);
    if (!date || isNaN(jin) || jin <= 0) {
      alert('请填写日期和有效体重');
      return;
    }
    // 替换已存在日期
    const idx = STATE.weights.findIndex(w => w.date === date);
    if (idx >= 0) STATE.weights[idx].jin = jin;
    else STATE.weights.push({ date, jin });
    STATE.weights.sort((a, b) => new Date(a.date) - new Date(b.date));
    valueInput.value = '';
    initWeightChart();
    renderWeightTable();
    updateHeroWeight();
    autoSave();
  });
}

function updateHeroWeight() {
  const latest = [...STATE.weights].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
  if (latest) {
    document.querySelector('.hero-weight-main .big-weight').textContent = latest.jin;
  }
}

// ===== 经期预测 =====
function initPeriodPrediction() {
  const lastDate = new Date(STATE.period.lastDate);
  const today = new Date(STATE.currentDate);
  const daysSince = Math.round((today - lastDate) / (1000 * 60 * 60 * 24));
  const nextDate = new Date(lastDate.getTime() + STATE.period.cycle * 24 * 60 * 60 * 1000);
  const daysToNext = Math.round((nextDate - today) / (1000 * 60 * 60 * 24));

  // 在总览页更新显示
  const phase = getPeriodPhase(STATE.period.lastDate, STATE.period.cycle);
  const pillEl = document.querySelector('.kv .pill.pink');
  if (pillEl) pillEl.textContent = `${phase.emoji}${phase.name}（${phase.key === 'follicular' ? '黄金减脂期' : '正常'}）`;
}

// ===== 激励语切换 =====
function initQuote() {
  const quotes = [
    '你今天做的每一件小事，都在塑造明天的你。',
    '不积跬步无以至千里，不积小流无以成江海。',
    '想吃和想吃瘦的欲望同时存在，能赢的只有那个坚持的。',
    '今天少吃一口，明天腰围少一寸。',
    '把注意力放回自己身上，比谁瘦都比不上比昨天的自己瘦。',
    '自律给你自由，偷懒给你后悔。',
    '坚持 21 天，习惯会替你减肥。',
    '身体不会辜负每一份努力，时间会给出答案。',
    '学如逆水行舟，减脂亦然。',
    '今日不努力，明日泪两行。',
  ];
  const el = document.getElementById('dailyQuote');
  const btn = document.getElementById('newQuoteBtn');
  let i = Math.floor(Math.random() * quotes.length);
  el.textContent = quotes[i];
  btn.addEventListener('click', () => {
    i = (i + 1) % quotes.length;
    el.textContent = quotes[i];
  });
}

// ===== 学习任务清单（可编辑 + 持久化）=====
function renderStudyTodos() {
  const list = document.getElementById('studyList');
  if (!list) return;
  list.innerHTML = STATE.studyTodos.map((t, i) => `
    <li class="todo-editable" data-idx="${i}">
      <label>
        <input type="checkbox" ${t.done ? 'checked' : ''}>
        <span class="box blue"></span>
        <div class="todo-content">
          <div class="t1"><b>${t.time}</b> ${t.task}</div>
          <div class="t2 quote">「${t.tip}」</div>
        </div>
      </label>
      <div class="todo-actions">
        <button class="todo-edit" data-idx="${i}">✏️</button>
        <button class="todo-del" data-idx="${i}">🗑</button>
      </div>
    </li>
  `).join('');

  // 绑定勾选
  list.querySelectorAll('input[type="checkbox"]').forEach((cb, i) => {
    cb.addEventListener('change', () => {
      STATE.studyTodos[i].done = cb.checked;
      autoSave();
    });
  });
  // 绑定删除
  list.querySelectorAll('.todo-del').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.idx);
      STATE.studyTodos.splice(idx, 1);
      renderStudyTodos();
      autoSave();
    });
  });
  // 绑定编辑
  list.querySelectorAll('.todo-edit').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.idx);
      const t = STATE.studyTodos[idx];
      const newTime = prompt('时间（可改）', t.time);
      if (newTime === null) return;
      const newTask = prompt('学习任务', t.task);
      if (newTask === null) return;
      const newTip = prompt('激励语', t.tip);
      if (newTip === null) return;
      STATE.studyTodos[idx] = { time: newTime.trim(), task: newTask.trim(), tip: newTip.trim(), done: t.done };
      renderStudyTodos();
      autoSave();
    });
  });
}

// ===== 学习任务添加 =====
function initStudyAdd() {
  const btn = document.getElementById('addStudyBtn');
  if (!btn) return;
  const timeInput = document.getElementById('newStudyTime');
  const taskInput = document.getElementById('newStudyTask');
  btn.addEventListener('click', () => {
    const time = timeInput.value.trim();
    const task = taskInput.value.trim();
    if (!time || !task) {
      alert('请填写时间和任务');
      return;
    }
    STATE.studyTodos.push({ time, task, tip: '加油，又近一步', done: false });
    timeInput.value = '';
    taskInput.value = '';
    renderStudyTodos();
    autoSave();
  });
}

// ===== 今日任务添加 =====
function initTodoAdd() {
  const btn = document.getElementById('addTodoBtn');
  if (!btn) return;
  const timeInput = document.getElementById('newTodoTime');
  const taskInput = document.getElementById('newTodoTask');
  btn.addEventListener('click', () => {
    const time = timeInput.value.trim() || '全天';
    const task = taskInput.value.trim();
    if (!task) {
      alert('请填写任务内容');
      return;
    }
    STATE.todos.push({ time, task, tip: '点击 ✏️ 可编辑', done: false });
    timeInput.value = '';
    taskInput.value = '';
    renderTodos();
  });
}

// ===== 今日任务清单（可编辑）=====
function renderTodos() {
  const list = document.getElementById('todoList');
  if (!list) return;
  list.innerHTML = STATE.todos.map((t, i) => `
    <li class="todo-editable" data-idx="${i}">
      <label>
        <input type="checkbox" ${t.done ? 'checked' : ''}>
        <span class="box"></span>
        <div class="todo-content">
          <div class="t1"><span class="todo-time">${t.time}</span> ${t.task}</div>
          <div class="t2">${t.tip}</div>
        </div>
      </label>
      <div class="todo-actions">
        <button class="todo-edit" data-idx="${i}">✏️</button>
        <button class="todo-del" data-idx="${i}">🗑</button>
      </div>
    </li>
  `).join('');

  // 绑定勾选
  list.querySelectorAll('input[type="checkbox"]').forEach((cb, i) => {
    cb.addEventListener('change', () => {
      STATE.todos[i].done = cb.checked;
      updateTodoCount();
      autoSave();
    });
  });
  // 绑定删除
  list.querySelectorAll('.todo-del').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.idx);
      STATE.todos.splice(idx, 1);
      renderTodos();
      autoSave();
    });
  });
  // 绑定编辑
  list.querySelectorAll('.todo-edit').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.idx);
      const t = STATE.todos[idx];
      const newTime = prompt('时间（可改）', t.time);
      if (newTime === null) return;
      const newTask = prompt('任务内容', t.task);
      if (newTask === null) return;
      const newTip = prompt('备注提示', t.tip);
      if (newTip === null) return;
      STATE.todos[idx] = { time: newTime, task: newTask, tip: newTip, done: t.done };
      renderTodos();
      autoSave();
    });
  });
  updateTodoCount();
}

function updateTodoCount() {
  const total = STATE.todos.length;
  const done = STATE.todos.filter(t => t.done).length;
  const el = document.getElementById('doneCount');
  if (el) el.textContent = done;
  const pill = document.querySelector('.counter-pill');
  if (pill) pill.innerHTML = `<span id="doneCount">${done}</span>/${total} 完成`;
}

// ===== 训练日类型切换 + 热量重算 =====
function renderTrainingTypes() {
  const container = document.getElementById('trainingTypeSelector');
  if (!container) return;
  container.innerHTML = TRAINING_TYPES.map(t => `
    <div class="training-type-card ${STATE.trainingType === t.key ? 'active' : ''}" data-key="${t.key}">
      <div class="tt-label">${t.label}</div>
      <div class="tt-desc">${t.desc}</div>
      <div class="tt-kcal">${calcRecommendedKcal(STATE.user.weight / 2, STATE.user.height, STATE.user.age, t.key)} 大卡</div>
    </div>
  `).join('');
  container.querySelectorAll('.training-type-card').forEach(card => {
    card.addEventListener('click', () => {
      STATE.trainingType = card.dataset.key;
      renderTrainingTypes();
      updateRecommendedKcal();
      autoSave();
    });
  });
}

function updateRecommendedKcal() {
  const recommended = calcRecommendedKcal(STATE.user.weight / 2, STATE.user.height, STATE.user.age, STATE.trainingType);
  const el = document.querySelector('.kcal.pink .kv-num');
  if (el) el.textContent = recommended;
  const leftEl = document.getElementById('kcalLeft');
  if (leftEl) leftEl.textContent = recommended;
  // 重算进度条
  renderMeals();
}

// ===== 初始化 =====
function init() {
  // 先加载本地保存的数据（必须在任何渲染前执行）
  loadState();

  // 设置今日日期
  document.getElementById('todayDate').textContent = STATE.currentDate;
  document.getElementById('studyDate').textContent = STATE.currentDate;
  document.getElementById('wDate').value = STATE.currentDate;

  // 渲染训练日类型选择器
  renderTrainingTypes();
  // 顶部推荐摄入（按当前训练日类型）
  updateRecommendedKcal();

  renderTodos();
  initWaterGrid();
  // 恢复饮水打卡状态（在 initWaterGrid 之后）
  if (STATE.waterCells && Array.isArray(STATE.waterCells)) {
    document.querySelectorAll('.water-cell').forEach((cell, i) => {
      if (STATE.waterCells.includes(i)) cell.classList.add('done');
    });
    updateWaterCount();
  }
  initFoodLibrary();
  initFoodModal();
  initWeightChart();
  renderWeightTable();
  initWeightAdd();
  initPeriodPrediction();
  initQuote();
  renderStudyTodos();
  initStudyAdd();
  initTodoAdd();
  renderMeals();

  // Hash 路由：#diet 直接打开对应页
  const hash = location.hash.replace('#', '');
  if (hash) {
    const item = document.querySelector(`[data-page="${hash}"]`);
    if (item) item.click();
  }

  // FAB
  document.querySelector('.fab').addEventListener('click', () => {
    alert('点选左侧类目切换页面');
  });
}

init();
