// ---- 더미 데이터 (나중에 Supabase 데이터로 교체) ----
let plants = [
  { id: 1, name: '몬스테라', nutrient: '그린업 액상비료', cycleDays: 14, lastFed: daysAgo(16) },
  { id: 2, name: '스투키', nutrient: '그린업 액상비료', cycleDays: 30, lastFed: daysAgo(5) },
];

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

// ---- 화면 전환 ----
const loginScreen = document.getElementById('login-screen');
const plantsScreen = document.getElementById('plants-screen');

document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  // TODO: Supabase 연결 시 여기서 실제 로그인 처리
  loginScreen.classList.add('hidden');
  plantsScreen.classList.remove('hidden');
  renderPlants();
});

document.getElementById('logout-btn').addEventListener('click', () => {
  plantsScreen.classList.add('hidden');
  loginScreen.classList.remove('hidden');
});

// ---- 식물 추가 폼 토글 ----
const addForm = document.getElementById('add-plant-form');
document.getElementById('add-plant-btn').addEventListener('click', () => {
  addForm.classList.remove('hidden');
});
document.getElementById('cancel-plant-btn').addEventListener('click', () => {
  addForm.classList.add('hidden');
});

document.getElementById('save-plant-btn').addEventListener('click', () => {
  const name = document.getElementById('plant-name').value.trim();
  const nutrient = document.getElementById('plant-nutrient').value.trim();
  const cycle = Number(document.getElementById('plant-cycle').value) || 14;

  if (!name) { alert('식물 이름을 입력해주세요'); return; }

  plants.push({
    id: Date.now(),
    name,
    nutrient,
    cycleDays: cycle,
    lastFed: new Date().toISOString().slice(0, 10)
  });

  document.getElementById('plant-name').value = '';
  document.getElementById('plant-nutrient').value = '';
  document.getElementById('plant-cycle').value = 14;
  addForm.classList.add('hidden');

  renderPlants();
});

// ---- 급여일 계산 ----
function daysUntilNext(plant) {
  const last = new Date(plant.lastFed);
  const next = new Date(last);
  next.setDate(last.getDate() + plant.cycleDays);
  const today = new Date();
  return Math.ceil((next - today) / (1000 * 60 * 60 * 24));
}

// ---- "오늘 줬어요" 처리 ----
function markFedToday(id) {
  const plant = plants.find(p => p.id === id);
  plant.lastFed = new Date().toISOString().slice(0, 10);
  renderPlants();
}

// ---- 목록 렌더링 ----
function renderPlants() {
  const list = document.getElementById('plant-list');
  list.innerHTML = '';

  // 식물이 하나도 없을 때
  if (plants.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p>첫 식물을 등록해보세요.</p>
        <p>급여일을 놓치지 않게 알려드릴게요 🌱</p>
      </div>
    `;
    return;
  }

  plants.forEach(plant => {
    const daysLeft = daysUntilNext(plant);
    const isDue = daysLeft <= 0;

    const card = document.createElement('div');
    card.className = 'plant-card' + (isDue ? ' due' : '');
    card.innerHTML = `
      <h3>${plant.name}</h3>
      <p class="meta">영양제: ${plant.nutrient || '-'}</p>
      <p class="meta">마지막 급여: ${plant.lastFed}</p>
      <p class="status">${isDue ? `⚠️ 오늘 줄 차례예요 (${Math.abs(daysLeft)}일 지남)` : `다음 급여까지 ${daysLeft}일`}</p>
      <button class="btn-fed" onclick="markFedToday(${plant.id})">오늘 줬어요 ✓</button>
      ${isDue ? '<p class="discount-banner">지금 재구매하면 20% 할인 · 코드 PLANT20</p>' : ''}
    `;
    list.appendChild(card);
  });
}