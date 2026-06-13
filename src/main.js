import './style.css'

document.querySelector('#app').innerHTML = `
<div class="container">

  <h1 style="font-size: 22px; white-space: nowrap; text-align: center; margin-top: 10px;">📿 Bài Tập Hằng Ngày</h1>

  <p id="todayDate"></p>

<div class="card">

<h2>📊 Thống kê công phu</h2>

<p id="cycleInfo"></p>

<p id="cycleDay"></p>

<p id="completedInfo"></p>

<div id="debtInfo"></div>
<div class="card cycle-bar">
  <span>⚙️ Quản lý chu kỳ</span>
  <button id="newCycle">🔄 Bắt đầu lại</button>
</div>
</div>

  <button id="addPractice">
    + Thêm công phu
  </button>

  <div id="practiceList"></div>

</div>
`

const today =
  new Date().toLocaleDateString(
    'vi-VN',
    {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }
  )

const rawLunarParts = new Intl.DateTimeFormat('vi-VN-u-ca-chinese', {
  day: '2-digit',
  month: '2-digit'
}).formatToParts(new Date());

let lunarDay = '01';
let lunarMonth = '01';
rawLunarParts.forEach(part => {
  if (part.type === 'day') lunarDay = part.value;
  if (part.type === 'month') lunarMonth = part.value;
});
const lunarToday = `${lunarDay}/${lunarMonth}/${new Date().getFullYear()}`;
console.log(
  'Lịch âm:',
  lunarToday
)

const todayKey = new Date().toISOString().split('T')[0]
if (!localStorage.getItem('cycleStart')) {
  localStorage.setItem(
    'cycleStart',
    new Date().toISOString()
  )
}

if (localStorage.getItem('lastDay') !== todayKey) {
  let practices = JSON.parse(localStorage.getItem('practices')) || []

  practices.forEach(p => {
    let oldDebt = p.debt || 0;

    let debtYesterday = (p.target + oldDebt) - p.count;
    
    if (debtYesterday < 0) {
      debtYesterday = 0;
    }

    p.debt = debtYesterday;
    
    p.count = 0;
  });

  localStorage.setItem('practices', JSON.stringify(practices))
  localStorage.setItem('lastDay', todayKey)
}
  localStorage.setItem(
    'completedDays',
    '0'
  )

console.log('BOOT OK')

document.getElementById('todayDate').innerHTML =
  '🗓️ Hôm nay ' + today + '<br>' +
  '🌙 Âm lịch ' + lunarToday;

document
  .getElementById('addPractice')
  .addEventListener('click', () => {

    const name = prompt('Tên công phu?')
    if (!name) return

    const target = Number(
      prompt('Mục tiêu bao nhiêu?')
    )

    if (!target) return

    const unit = prompt(
      'Đơn vị? (biến, phút, km, trang...)'
    )

    let practices =
      JSON.parse(
        localStorage.getItem('practices')
      ) || []

practices.push({
  name,
  target,
  unit,
  count: 0,
  debt: 0
})

    localStorage.setItem(
      'practices',
      JSON.stringify(practices)
    )

    renderPractices()
  })

  document
  .getElementById('newCycle')
  .addEventListener('click', () => {

    const ok = confirm(
      'Bạn có chắc muốn bắt đầu chu kỳ mới không?'
    )

    if (!ok) return
    let practices =
  JSON.parse(
    localStorage.getItem('practices')
  ) || []

practices.forEach(p => {
  p.count = 0
  p.debt = 0
})

localStorage.setItem(
  'practices',
  JSON.stringify(practices)
)

    localStorage.setItem(
      'cycleStart',
      new Date().toISOString()
    )

    localStorage.setItem(
      'completedDays',
      '0'
    )

    renderCycleInfo()
    renderPractices()
  })
  
function renderPractices() {

  const practiceList =
    document.getElementById('practiceList')

  let practices =
    JSON.parse(
      localStorage.getItem('practices')
    ) || []

  practiceList.innerHTML = ''

  let doneCount = 0

  practices.forEach((practice) => {

    const percent =
      Math.round(
        (practice.count /
          practice.target) * 100
      )

    const completed =
      practice.count >= practice.target

    if (completed) {
      doneCount++
    }
    console.log(
      'doneCount =',
      doneCount,
      'tong =',
      practices.length
    )

    let cardColor = '#ffffff'

    if (percent >= 100) {
      cardColor = '#d4edda'
    }
    else if (percent >= 50) {
      cardColor = '#fff3cd'
    }
    else {
      cardColor = '#f8d7da'
    }

    practiceList.innerHTML += `
      <div
        class="card"
        style="
          background:${cardColor};
          border:2px solid #ddd;
        "
      >

        <div style="
display:flex;
justify-content:space-between;
align-items:center;
margin-bottom:6px;
">

<button
onclick="minusOne('${practice.name}')"
style="
width:60px;
height:50px;
background:#dc2626;
color:white;
font-size:22px;
font-weight:bold;
border:none;
border-radius:8px;
"
>
-1
</button>

<h2 style="margin:0">${practice.name}</h2>

<button
onclick="plusOne('${practice.name}')"
style="
width:60px;
height:50px;
background:#16a34a;
color:white;
font-size:22px;
font-weight:bold;
border:none;
border-radius:8px;
"
>
+1
</button>

</div>

        <p style="font-size:20px">
          Mục tiêu:
          <b>
            ${practice.target}
            ${practice.unit}
          </b>
        </p>

        <div
style="
display:flex;
justify-content:space-between;
align-items:center;
margin:4px 0;
"
>

<button
onclick="deletePractice('${practice.name}')"
style="
width:70px;
height:36px;
background:#6b7280;
color:white;
border:none;
border-radius:8px;
font-size:16px;
"
>
🗑 Xóa
</button>

<p style="font-size:20px;margin:0">
  Hoàn thành:
  <b>${percent}%</b>
</p>

<div
style="
width:70px;
height:36px;
display:flex;
align-items:center;
justify-content:center;
background:#d9f99d;
font-size:24px;
font-weight:bold;
border-radius:8px;
"
>
${practice.count}
</div>

</div>

        ${
          completed
            ? '<p style="color:green;font-weight:bold">✅ Đã hoàn thành hôm nay</p>'
            : '<p style="color:#b45309;font-weight:bold">⏳ Chưa hoàn thành</p>'
        }

    `
  })
  if (
  practices.length > 0 &&
  doneCount === practices.length
) {
  localStorage.setItem(
    'completedDays',
    '1'
  )
}

  }

window.plusOne = function(name) {
  let practices = JSON.parse(localStorage.getItem('practices')) || []
  const practice = practices.find(p => p.name === name)

  if (!practice) return

  practice.count += 1;

  localStorage.setItem('practices', JSON.stringify(practices))
  renderPractices()
  renderCycleInfo()
}

window.minusOne = function(name) {

  let practices =
    JSON.parse(
      localStorage.getItem('practices')
    ) || []

  const practice =
    practices.find(
      p => p.name === name
    )

  if (!practice) return

  practice.count -= 1

  if (practice.count < 0) {
    practice.count = 0
  }

  localStorage.setItem(
  'practices',
  JSON.stringify(practices)
)

renderPractices()
renderCycleInfo()
}

window.deletePractice = function(name) {

  const ok = confirm(
    'Bạn có chắc muốn xóa "' +
    name +
    '" không?'
  )

  if (!ok) return

  let practices =
    JSON.parse(
      localStorage.getItem('practices')
    ) || []

  practices =
    practices.filter(
      p => p.name !== name
    )

  localStorage.setItem(
    'practices',
    JSON.stringify(practices)
  )

  renderPractices()
}

function renderCycleInfo() {

  const start =
    new Date(
      localStorage.getItem(
        'cycleStart'
      )
    )
  const cycleEnd = new Date(start)
  cycleEnd.setDate(
  cycleEnd.getDate() + 29
)

  const startParts = new Intl.DateTimeFormat('vi-VN-u-ca-chinese', { day: '2-digit', month: '2-digit' }).formatToParts(start);
  let sDay = '01', sMonth = '01';
  startParts.forEach(part => {
    if (part.type === 'day') sDay = part.value;
    if (part.type === 'month') sMonth = part.value;
  });
  const lunarStart = `${sDay}/${sMonth}/${start.getFullYear()}`;

  const endParts = new Intl.DateTimeFormat('vi-VN-u-ca-chinese', { day: '2-digit', month: '2-digit' }).formatToParts(cycleEnd);
  let eDay = '01', eMonth = '01';
  endParts.forEach(part => {
    if (part.type === 'day') eDay = part.value;
    if (part.type === 'month') eMonth = part.value;
  });
  const lunarEnd = `${eDay}/${eMonth}/${cycleEnd.getFullYear()}`;
  
  cycleEnd.setDate(
    cycleEnd.getDate() + 29
  )

  const now = new Date()

  const diff =
  Math.floor(
    (
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ) -
      new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate()
      )
    ) /
    (1000 * 60 * 60 * 24)
  ) + 1

  const startText = lunarStart
const endText = lunarEnd

const shortStart = lunarStart.substring(0, 5);
const shortEnd = lunarEnd.substring(0, 5);

  document.getElementById('cycleInfo').innerHTML =
    '<b>Kỳ công phu:</b> ' + shortStart + '-' + shortEnd;

  document.getElementById(
    'cycleDay'
  ).textContent =
    'Ngày công phu thứ: ' +
    diff +
    '/30'

  document.getElementById(
    'completedInfo'
  ).textContent =
    'Số ngày hoàn thành công phu: ' +
    (
      localStorage.getItem(
        'completedDays'
      ) || 0
    ) +
    '/' +
    diff

  const practices =
    JSON.parse(
      localStorage.getItem(
        'practices'
      )
    ) || []

  let debtHtml =
    '<h3>📌 Công nợ cần bù</h3>'

  let hasDebt = false

practices.forEach(p => {
    let currentDebt = (p.target + (p.debt || 0)) - p.count;

    if (currentDebt < 0) {
      currentDebt = 0;
    }

    if (currentDebt > 0) {
      hasDebt = true;
      debtHtml += '<p>🕯 ' + p.name + ': Nợ ' + currentDebt + ' ' + p.unit + '</p>';
    }
  })

  if (!hasDebt) {

    debtHtml +=
      '<p>✅ Không có công nợ</p>'
  }

  document.getElementById(
    'debtInfo'
  ).innerHTML =
    debtHtml
}

renderPractices()
renderCycleInfo()
