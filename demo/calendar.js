// Store civil dates as YYYY-MM-DD. Never pass a date-only string to the UTC parser.
const pad = n => String(n).padStart(2, '0');
const dateKey = d => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
const localDate = key => new Date(key + 'T12:00:00');
const currentDate = () => dateKey(new Date());
const monthOf = key => key.slice(0, 7);
const weekCN = [...'日一二三四五六'];
const monthEN = 'January February March April May June July August September October November December'.toUpperCase().split(' ');

function shiftMonth(month, offset) {
  const d = localDate(month + '-01');
  d.setMonth(d.getMonth() + offset);
  return monthOf(dateKey(d));
}

function monthCells(month, firstDay) {
  const day = localDate(month + '-01');
  const leading = (day.getDay() - firstDay + 7) % 7;
  const last = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
  const count = Math.ceil((last + leading) / 7) * 7;
  day.setDate(1 - leading);
  return Array.from({ length: count }, () => {
    const key = dateKey(day);
    day.setDate(day.getDate() + 1);
    return key;
  });
}

const lunarFormat = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'short', day: 'numeric' });
const lunarDays = '初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十'.split(' ');
const annual = { '01-01': '元旦', '05-01': '劳动节', '06-01': '儿童节', '10-01': '国庆节', '12-25': '圣诞节' };
const lunarFestivals = { 正月初一: '春节', 正月十五: '元宵节', 五月初五: '端午节', 七月初七: '七夕', 八月十五: '中秋节', 九月初九: '重阳节' };

function dayInfo(key) {
  let lunar = '', short = '';
  if (lunarFormat.resolvedOptions().calendar === 'chinese') {
    const parts = lunarFormat.formatToParts(localDate(key));
    const month = parts.find(p => p.type === 'month').value.replace('十一月', '冬月').replace('十二月', '腊月');
    const day = Number(parts.find(p => p.type === 'day').value);
    lunar = month + lunarDays[day - 1];
    short = day === 1 ? month : lunarDays[day - 1];
  }
  const festival = annual[key.slice(5)] || lunarFestivals[lunar];
  return { lunar, short, festival };
}

// One initial spread, with a few entries over the page. The example set is removable.
function exampleBook(month) {
  let serial = 0;
  const examples = [];
  const add = (date, text, ink = 'black', type = 'note', done = false) =>
    examples.push({ id: 'example-' + serial++, date, text, ink, type, done, sample: true });
  const at = (day, ...args) => add(month + '-' + pad(day), ...args);
  const december = month.endsWith('-12');
  const last = localDate(shiftMonth(month, 1) + '-01');
  last.setDate(0);

  at(1, '月初例会', 'blue');
  at(1, '交房租', 'black', 'todo', true);
  at(3, '方案初稿', 'red', 'todo');
  at(4, '下班游泳', 'blue');
  at(5, '山野徒步', 'black');
  at(7, '项目周会', 'blue');
  at(7, '取快递', 'black', 'todo', true);
  at(8, '牙齿复查', 'red');
  at(10, '整理资料', 'black', 'todo');
  at(10, '打羽毛球', 'blue');
  at(12, '小满生日', 'red');
  at(13, '看展', 'blue');
  at(14, '组内分享', 'blue');
  at(16, '设计评审', 'red', 'note');
  at(16, '寄样品', 'black', 'todo');
  at(17, '夜跑5km', 'blue');
  at(19, '约阿南', 'black');
  at(21, '项目周会', 'blue');
  at(21, '报销', 'black', 'todo');
  at(22, '回家吃饭', 'black');
  at(24, '买礼物', 'red', 'todo');
  at(25, '朋友聚餐', 'blue');
  at(27, '扫街拍照', 'black');
  at(28, december ? '年终总结' : '月末总结', 'red', 'todo');
  if (last.getDate() >= 30) at(29, '大扫除', 'blue', 'todo');
  if (last.getDate() >= 29) at(last.getDate(), december ? '跨年夜' : '看演出', 'red');
  const next = shiftMonth(month, 1);
  add(next + '-02', '家庭出游', 'blue');
  add(next + '-05', '新项目启动', 'red');
  return examples;
}
