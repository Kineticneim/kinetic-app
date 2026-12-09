const SB_URL = 'https://supabase.co';
const SB_KEY = 'sb_publishable_Kh9L_wrnaWe818Xtoh_Riw_Kh4-VcO_';
const uid = u?.id || 999000111;

async function sbReq(path, method = 'GET', body = null) {
  try {
    const h = { 'apikey': SB_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };
    const opt = { method, headers: h };
    if (body) opt.body = JSON.stringify(body);
    const res = await fetch(SB_URL + '/rest/v1/' + path, opt);
    return res.ok ? await res.json() : [];
  } catch (e) {
    return [];
  }
}


const opt = { method, headers: h };
  if (body) opt.body = JSON.stringify(body);
  const res = await fetch(SB_URL + '/rest/v1/' + path, opt);
  return res.ok ? await res.json() : null;
}

let cloudTimer = null;
function syncCloud() {
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(async () => {
    try {
      const payload = {
        tg_id: uid,
        first_name: uName,
        photo_url: uAva,
        rub: Math.floor(st.rub || 0),
        spk: Math.floor(st.spk || 0),
        is_vip: !!st.isVip,
        daily_day: st.dailyDay || 1,
        last_claim: st.lastClaim || '',
        state_json: {
          st,
          saved: typeof statusState !== 'undefined' ? statusState.saved : [],
          safe: typeof statusState !== 'undefined' ? statusState.safe : []
        },
        updated_at: new Date().toISOString()
      };
      await sbReq('users?on_conflict=tg_id', 'POST', payload);
    } catch (e) {}
  }, 1200);
}

async function initCloud() {
  try {
    const rows = await sbReq(`users?tg_id=eq.${uid}&select=*`);
    if (rows && rows.length > 0) {
      const r = rows[0];
      if (r.state_json && r.state_json.st) {
        Object.assign(st, r.state_json.st);
        st.rub = Number(r.rub ?? st.rub);
        st.spk = Number(r.spk ?? st.spk);
        st.isVip = !!(r.is_vip || st.isVip);
        if (typeof statusState !== 'undefined') {
          statusState.saved = r.state_json.saved || statusState.saved;
          statusState.safe = r.state_json.safe || statusState.safe;
        }
        saveAll();
        updBal();
        if (typeof draw === 'function') draw();
      }
    } else {
      syncCloud();
    }
  } catch (e) {}
}

function openDaily() {
  vib('medium');
  const rewards = new Array(100000, 150000, 250000, 400000, 600000, 800000, 1000000);
  const day = st.dailyDay || 1;
  const today = new Date().toDateString();
  const claimed = st.lastClaim === today;
  const grid = rewards.map((val, i) => {
    const d = i + 1;
    const done = d < day || (d === day && claimed);
    const cur = d === day && !claimed;
    return `<div class="mrow" style="border-color:${cur ? '#F59E0B' : '#262938'};opacity:${done ? '.55' : '1'}">
      <div><b>День ${d}</b><div class="cdesc">+${fmtPrice(val)}</div></div>
      ${done ? '<span class="epill" style="color:#10B981;border-color:#10B981">ПОЛУЧЕНО ✓</span>' : cur ? `<button class="mbtn gold" onclick="claimDaily(${val})">ЗАБРАТЬ (2 РЕКЛ.)</button>` : '<span class="cdesc">Скоро</span>'}
    </div>`;
  }).join('');
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0">🎁 ВХОД 7 ДНЕЙ</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="sub">Заходи каждый день и забирай награду до 1 000 000 ₽</div>
    ${grid}
  `;
}

function claimDaily(val) {
  vib('heavy');
  st.rub += val;
  st.lastClaim = new Date().toDateString();
  st.dailyDay = (st.dailyDay || 1) >= 7 ? 1 : (st.dailyDay || 1) + 1;
  updBal();
  syncCloud();
  toast(`+${fmtPrice(val)} начислено!`);
  openDaily();
}
function openVipShop() {
  vib('medium');
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0">👑 VIP-МАГАЗИН</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="row-card" style="border-color:#F59E0B;margin-bottom:12px;cursor:default">
      <div class="row-ico" style="background:rgba(245,158,11,.15);border-color:#F59E0B">👑</div>
      <div class="row-body">
        <div class="ctitle" style="color:#F59E0B">KINETIC VIP (30 ДНЕЙ)</div>
        <div class="cdesc">Удача 10X во всех спинах • Слоты 3/3/2 • Золотая корона • Безлимит фото в НЕЙРО • 6-й слот пета</div>
      </div>
    </div>
    <button class="mbtn gold" style="width:100%;padding:13px;font-size:11px;margin-bottom:14px" onclick="buyStarsItem('vip', 149)">ПОДКЛЮЧИТЬ VIP — 149 STARS ⭐</button>
    <div class="sub">Пополнение баланса через Telegram Stars:</div>
    <div class="mrow" onclick="buyStarsItem('rub500k', 50)"><div><b>+500 000 ₽</b><div class="cdesc">Мгновенное зачисление</div></div><button class="mbtn">50 ⭐</button></div>
    <div class="mrow" onclick="buyStarsItem('rub3m', 199)"><div><b>+3 000 000 ₽</b><div class="cdesc">Выгода +50%</div></div><button class="mbtn">199 ⭐</button></div>
    <div class="mrow" onclick="buyStarsItem('spk500', 99)"><div><b>+500 SPARK ⚡</b><div class="cdesc">Для режима KINETIC LOVE ❤️</div></div><button class="mbtn">99 ⭐</button></div>
  `;
}

function buyStarsItem(code, stars) {
  vib('heavy');
  toast(`Оплата ${stars} Stars подключается через бота...`);
}

function openTasks() {
  vib('medium');
  const refLink = `https://t.me{uid}`;
  const shareUrl = `https://t.me{encodeURIComponent(refLink)}&text=${encodeURIComponent('Залетай в KINETIC — выбей тачку мечты и прокачай пару в LOVE ❤️')}`;
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0">🎯 ЗАДАНИЯ И ДРУЗЬЯ</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="mrow" style="border-color:#7C3AED">
      <div><b>👥 Пригласи друга (+250 000 ₽)</b><div class="cdesc">Твоя ссылка: ref_${uid}</div></div>
      <button class="mbtn" onclick="tg?.openTelegramLink('${shareUrl}')">ЗВАТЬ</button>
    </div>
    <div class="mrow" onclick="openDaily()">
      <div><b>🎁 Ежедневный календарь (7 дней)</b><div class="cdesc">Награды до 1 000 000 ₽</div></div>
      <button class="mbtn gold">ОТКРЫТЬ</button>
    </div>
    <div class="mrow" onclick="if(!st.subBotDone){st.subBotDone=true;st.rub+=150000;updBal();syncCloud();toast('+150 000 ₽ за подписку!')}else{toast('Уже выполнено')}">
      <div><b>📢 Канал разработчиков KINETIC</b><div class="cdesc">Награда: +150 000 ₽</div></div>
      <button class="mbtn">${st.subBotDone ? '✓' : 'ЗАБРАТЬ'}</button>
    </div>
  `;
}

async function openLeaderboard() {
  vib('medium');
  document.getElementById('app').innerHTML = `<div class="title">🏆 ТОП БОГАЧЕЙ</div><div class="sub">Загрузка игроков из облака...</div>`;
  const rows = await sbReq('users?select=tg_id,first_name,photo_url,rub,is_vip,state_json&order=rub.desc&limit=25');
  window._topUsers = rows || [];
  const list = window._topUsers.map((r, idx) => `
    <div class="mrow" onclick="viewOtherProfile(${idx})">
      <div style="display:flex;align-items:center;gap:10px">
        <b style="color:${idx < 3 ? '#F59E0B' : '#8E92A4'};width:20px">#${idx + 1}</b>
        <img src="${r.photo_url || uAva}" style="width:34px;height:34px;border-radius:50%;object-fit:cover">
        <div>
          <b>${r.first_name || 'Игрок'} ${r.is_vip ? '👑' : ''}</b>
          <div class="cdesc" style="color:#F59E0B">${fmtPrice(Number(r.rub || 0))}</div>
        </div>
      </div>
      <span class="epill">ГАРАЖ ›</span>
    </div>
  `).join('');
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0">🏆 ТОП БОГАЧЕЙ</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="sub">Нажми на игрока, чтобы посмотреть его гараж и столик</div>
    ${list || '<div class="cdesc">Пока пусто</div>'}
  `;
}

function viewOtherProfile(idx) {
  vib('light');
  const r = window._topUsers[idx];
  if (!r) return;
  const ost = (r.state_json && r.state_json.st) || {};
  const c = cars[ost.car || 0] || cars[0];
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0">ГАРАЖ ИГРОКА</div>
      <button class="mclose" onclick="openLeaderboard()">‹ Топ</button>
    </div>
    <div class="row-card" style="margin-bottom:12px;cursor:default">
      <div class="ava" style="width:46px;height:46px"><img src="${r.photo_url || uAva}"></div>
      <div class="row-body">
        <div class="ctitle">${r.first_name || 'Игрок'} ${r.is_vip ? '👑' : ''}</div>
        <div class="cdesc">${ost.equippedAura || 'Аура: Базовая'} • ${fmtPrice(Number(r.rub || 0))}</div>
      </div>
    </div>
    <div style="background:linear-gradient(180deg,#131626,#0B0C10);border:1px solid #3B82F6;border-radius:18px;padding:14px">
      <div style="font-size:10px;color:#8E92A4;margin-bottom:10px">🏛️ ${ost.equippedHouse || 'Чёрный гараж у бассейна'}</div>
      <div style="background:${c.hex};padding:16px 10px;border-radius:14px;text-align:center;border:1px solid rgba(255,255,255,.2)">
        <div style="font-size:26px">🚙</div>
        <div class="ctitle" style="margin-top:4px">${ost.equippedCar || 'LAND CRUISER 200'}</div>
        <div style="display:inline-block;background:#fff;color:#000;font-family:'Unbounded';font-weight:800;font-size:10px;border-radius:4px;margin-top:6px;padding:2px 8px">${ost.equippedPlate || 'А777АА 777'}</div>
      </div>
      <div class="mrow" style="margin-top:10px;margin-bottom:0;cursor:default">
        <div class="cdesc">💳 ${ost.equippedCard || 'Black Titanium'} • 📱 ${ost.equippedSim || '777-77-77'} • ⌚ ${ost.equippedWatch || 'Rolex Daytona'}</div>
      </div>
    </div>
  `;
}

initCloud();
