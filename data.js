// 食物卡路里库 — 学校食堂 + 家常菜 + 煎饼 + 肯德基（精简健康版）
const FOOD_DATA = {
  '食堂主食': [
    { name: '白米饭 (一碗/150g)', kcal: 174 },
    { name: '杂粮饭 (一碗/150g)', kcal: 165 },
    { name: '小米粥 (一碗)', kcal: 110 },
    { name: '玉米 (1 根)', kcal: 110 },
    { name: '红薯 (中等 1 个)', kcal: 130 },
    { name: '全麦馒头 (1 个)', kcal: 140 },
    { name: '燕麦粥 (一碗)', kcal: 150 },
    { name: '荞麦面 (一碗)', kcal: 200 },
    { name: '馒头 (1 个)', kcal: 220 },
  ],
  '食堂肉类': [
    { name: '白水煮蛋 (1 个)', kcal: 78 },
    { name: '茶叶蛋 (1 个)', kcal: 80 },
    { name: '煎蛋 (1 个)', kcal: 90 },
    { name: '鸡胸肉 (100g)', kcal: 133 },
    { name: '鸡腿肉 (100g)', kcal: 180 },
    { name: '卤牛肉 (100g)', kcal: 200 },
    { name: '水煮虾 (100g)', kcal: 95 },
    { name: '清蒸鱼 (100g)', kcal: 110 },
    { name: '红烧肉 (100g)', kcal: 380 },
    { name: '糖醋里脊 (100g)', kcal: 250 },
    { name: '肉末豆腐 (一份)', kcal: 220 },
  ],
  '食堂蔬菜': [
    { name: '清炒西兰花 (一份)', kcal: 80 },
    { name: '蒜蓉菠菜 (一份)', kcal: 70 },
    { name: '凉拌黄瓜 (一份)', kcal: 50 },
    { name: '番茄炒蛋 (一份)', kcal: 150 },
    { name: '清炒小白菜 (一份)', kcal: 60 },
    { name: '炒豆芽 (一份)', kcal: 90 },
    { name: '凉拌生菜 (一份)', kcal: 40 },
    { name: '紫菜蛋花汤 (一份)', kcal: 80 },
    { name: '白菜豆腐汤 (一份)', kcal: 70 },
  ],
  '家常菜': [
    { name: '番茄炒蛋 (一份)', kcal: 150 },
    { name: '青椒肉丝 (一份)', kcal: 200 },
    { name: '宫保鸡丁 (一份)', kcal: 280 },
    { name: '麻婆豆腐 (一份)', kcal: 220 },
    { name: '清炒时蔬 (一份)', kcal: 80 },
    { name: '红烧茄子 (一份)', kcal: 180 },
    { name: '酸辣土豆丝 (一份)', kcal: 150 },
    { name: '清蒸鲈鱼 (一份)', kcal: 180 },
    { name: '白菜炖粉条 (一份)', kcal: 200 },
    { name: '炒合菜 (一份)', kcal: 180 },
  ],
  '煎饼小吃': [
    { name: '鸡蛋灌饼 (1 个)', kcal: 330 },
    { name: '杂粮煎饼 (1 个)', kcal: 280 },
    { name: '手抓饼 (1 个)', kcal: 290 },
    { name: '煎饼果子 (1 套)', kcal: 380 },
    { name: '烤冷面 (1 份)', kcal: 320 },
    { name: '生煎包 (4 个)', kcal: 280 },
    { name: '小笼包 (6 个)', kcal: 260 },
  ],
  '面食汤类': [
    { name: '阳春面 (一碗)', kcal: 280 },
    { name: '兰州拉面 (一碗)', kcal: 450 },
    { name: '担担面 (一碗)', kcal: 480 },
    { name: '西红柿鸡蛋面 (一碗)', kcal: 380 },
    { name: '紫菜蛋花汤 (一碗)', kcal: 80 },
    { name: '酸辣汤 (一碗)', kcal: 120 },
  ],
  '水果加餐': [
    { name: '苹果 (中 1 个)', kcal: 95 },
    { name: '香蕉 (1 根)', kcal: 105 },
    { name: '橙子 (1 个)', kcal: 60 },
    { name: '番茄 (1 个)', kcal: 20 },
    { name: '黄瓜 (1 根)', kcal: 30 },
    { name: '蓝莓 (一盒 125g)', kcal: 70 },
    { name: '无糖酸奶 (1 杯)', kcal: 90 },
    { name: '原味坚果 (一小把 15g)', kcal: 90 },
    { name: '水煮蛋 (1 个)', kcal: 78 },
  ],
  '奶制品': [
    { name: '纯牛奶 (250ml)', kcal: 165 },
    { name: '低脂牛奶 (250ml)', kcal: 120 },
    { name: '无糖酸奶 (100g)', kcal: 60 },
    { name: '脱脂奶粉 (30g)', kcal: 110 },
    { name: '奶茶 (中杯无糖)', kcal: 150 },
  ],
  '肯德基 (偶尔吃)': [
    { name: '原味鸡 (1 块)', kcal: 280 },
    { name: '吮指原味鸡腿 (1 个)', kcal: 240 },
    { name: '香辣鸡翅 (1 个)', kcal: 130 },
    { name: '黄金鸡块 (5 块)', kcal: 270 },
    { name: '土豆泥 (1 份)', kcal: 110 },
    { name: '玉米 (1 根)', kcal: 110 },
    { name: '蔬菜沙拉 (1 份)', kcal: 90 },
    { name: '奥尔良烤翅 (1 个)', kcal: 100 },
    { name: '汉堡 (1 个)', kcal: 460 },
  ],
};

// 每日推荐摄入热量计算 (Mifflin-St Jeor 公式)
// 女: BMR = 10*体重(kg) + 6.25*身高(cm) - 5*年龄 - 161
// 根据训练日类型调整 TDEE 系数与减脂强度
// 入参 weightKg 已经是 kg
// type: 'rest' 非运动日 / 'cardio' 有氧爬坡日 / 'strength' 力量+有氧日
function calcRecommendedKcal(weightKg, heightCm, age, type) {
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  // 不同训练日的活动系数与热量缺口
  const cfg = {
    rest:     { factor: 1.30, deficit: 0.80 },
    cardio:   { factor: 1.55, deficit: 0.82 },
    strength: { factor: 1.70, deficit: 0.85 },
  };
  const c = cfg[type] || cfg.rest;
  return Math.round(bmr * c.factor * c.deficit);
}

// 三档热量配置（用于 UI 展示）
const TRAINING_TYPES = [
  { key: 'rest',     label: '🛋 非运动日',     desc: 'BMR×1.3，缺口 20%', color: '#999' },
  { key: 'cardio',   label: '⛰️ 有氧爬坡日',   desc: 'BMR×1.55，缺口 18%', color: '#ff85a2' },
  { key: 'strength', label: '🏋️ 力量+有氧日', desc: 'BMR×1.7，缺口 15%（保肌肉）', color: '#7c5cff' },
];

// BMI 计算
function calcBMI(weightKg, heightCm) {
  const h = heightCm / 100;
  return (weightKg / (h * h)).toFixed(1);
}

// 月经周期预测
function predictNextPeriod(lastDate, cycleDays) {
  const last = new Date(lastDate);
  const next = new Date(last.getTime() + cycleDays * 24 * 60 * 60 * 1000);
  return next;
}

function getDaysDiff(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

// 判断当前经期阶段
// 假设经期持续 5 天，lastDate 是经期最后一天
function getPeriodPhase(lastDate, cycleDays) {
  // lastDate 是经期结束日，月经期倒推 5 天 = lastDate - 4 到 lastDate
  const last = new Date(lastDate);
  const today = new Date();
  const daysSince = getDaysDiff(last, today);

  if (daysSince < 0) return { name: '黄体期', emoji: '🌖', key: 'luteal' };
  if (daysSince <= 1) return { name: '月经期', emoji: '🌑', key: 'period' };
  if (daysSince <= 9) return { name: '卵泡期', emoji: '🌒', key: 'follicular' };
  if (daysSince <= 13) return { name: '排卵期', emoji: '🌕', key: 'ovulation' };
  return { name: '黄体期', emoji: '🌖', key: 'luteal' };
}
