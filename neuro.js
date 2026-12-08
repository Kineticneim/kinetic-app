const GROQ_KEY = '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';

async function askAI(prompt, sys = 'Ты дерзкий, точный ИИ-аналитик приложения KINETIC. Отвечай кратко, по делу, без воды, на русском языке.') {
  try {
    const res = await fetch('https://groq.com', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + GROQ_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: sys }, { role: 'user', content: prompt }],
        temperature: 0.85,
        max_tokens: 450
      })
    });
    const d = await res.json();
    return d?.choices?.[0]?.message?.content || 'Не удалось получить ответ от ИИ. Попробуй ещё раз.';
  } catch (e) {
    return 'Ошибка сети при обращении к ИИ. Проверь интернет.';
  }
}

function saveAICard(cat, title, text) {
  vib('heavy');
  if (!Array.isArray(st.aiCards)) st.aiCards = [];
  st.aiCards.unshift({ cat, title, text, date: new Date().toLocaleDateString('ru-RU') });
  if (st.aiCards.length > 30) st.aiCards.pop();
  saveAll();
  toast('Карточка сохранена в Профиль! 💎');
}

function shareAICard(title, text) {
  vib('medium');
  const short = text.replace(/[#*]/g, '').slice(0, 180);
  const msg = `⚡ KINETIC — ${title}:\n${short}...\n\nПроверь себя тут 👇`;
  const url = `https://t.me{encodeURIComponent('https://t.me')}&text=${encodeURIComponent(msg)}`;
  tg?.openTelegramLink(url);
}

const quizData = {
  persona: {
    t: '🧬 АРХЕТИП ЛИЧНОСТИ', scan: true,
    q: [
      ['Что для тебя важнее прямо сейчас?', new Array('Свобода и свои правила', 'Большие деньги и статус', 'Близкие люди и спокойствие', 'Риск, драйв и победы')],
      ['Как действуешь в сложной ситуации?', new Array('Холодный расчёт без эмоций', 'Бью первым и рискую', 'Ищу нестандартный обход', 'Советуюсь с теми, кому доверяю')],
      ['Твой главный враг на пути к цели?', new Array('Лень и прокрастинация', 'Нехватка связей и бюджета', 'Желание получить всё сразу', 'Сомнения в себе')],
      ['Какой актив выберешь через 3 года?', new Array('Свой цифровой бизнес', 'Недвижимость и капитал', 'Медийность и влияние', 'Автопарк и закрытый клуб')]
    ],
    prompt: ans => `Игрок ${uName} прошёл тест личности и сканер отпечатка. Его ответы: ${ans.join('; ')}. Сформируй стильную карточку архетипа: 1) Название архетипа (2-3 слова капсом), 2) Главная суперсила, 3) Скрытая уязвимость, 4) Жёсткий совет на ближайший месяц. Максимум 90 слов.`
  },
  dopamine: {
    t: '🔋 ДОФАМИН.EXE',
    q: [
      ['Сколько часов в день залипаешь в телефон?', new Array('Меньше 2 часов', '3–5 часов', '6–8 часов', 'Больше 8 часов')],
      ['Как просыпаешься по утрам?', new Array('Сразу бодрый и в дело', 'Нужно 30 минут раскачаться', 'Тяжело, сразу тянусь к телефону', 'Разбитый, будто не спал')],
      ['Что с мотивацией последние 7 дней?', new Array('Горю идеями и делаю', 'Делаю через силу', 'Начинаю и бросаю', 'Полный ноль, ничего не хочется')]
    ],
    prompt: ans => `Игрок ${uName} прошёл тест Дофамин.exe: ${ans.join('; ')}. Напиши: 1) Точный процент заряда дофамина (например: ЗАРЯД: 34%), 2) Короткий диагноз состояния, 3) 3 конкретных шага на 24 часа для перезагрузки мозга. Максимум 85 слов.`
  },
  growth: {
    t: '🚀 ТОЧКА РОСТА',
    q: [
      ['Что у тебя получается лучше всего?', new Array('Общаться и договариваться', 'Придумывать идеи и визуал', 'Считать деньги и анализировать', 'Разбираться в играх, софте и ИИ')],
      ['Сколько времени готов уделять в день?', new Array('1–2 часа после дел', '3–5 часов плотно', 'Весь день, если вижу цель', 'Пока только изучаю с нуля')],
      ['Какой формат дохода ближе?', new Array('Процент со сделок и трафика', 'Свой проект / приложение', 'Контент и блогинг', 'Услуги и фриланс с телефона')]
    ],
    prompt: ans => `Игрок ${uName} ищет точку роста: ${ans.join('; ')}. Подбери: 1) Конкретную прибыльную цифровую нишу без вложений, 2) Почему она ему подходит, 3) Первый шаг, который можно сделать уже сегодня с телефона. Максимум 90 слов.`
  },
  car: {
    t: '🏎️ БУДУЩИЙ АВТОПАРК',
    q: [
      ['Твой стиль езды и характера?', new Array('Дерзкий, быстрый, первый везде', 'Тяжёлый люкс и статус без суеты', 'Технологии будущего и киберпанк', 'Классика, которая не стареет')],
      ['Где будешь ездить чаще всего?', new Array('Ночной мегаполис и трассы', 'Деловой центр и закрытые ЖК', 'Горы, путешествия и свобода', 'Везде, где нужно заявить о себе')]
    ],
    prompt: ans => `Подбери для ${uName} (выбор: ${ans.join('; ')}) конкретную реальную машину будущего, её цвет/тюнинг и объясни в 3 коротких пунктах, почему она идеально подходит под его характер. Максимум 80 слов.`
  },
  loc: {
    t: '🌆 ЛОКАЦИЯ БУДУЩЕГО',
    q: [
      ['Какой вайб жизни притягивает?', new Array('Небоскрёбы, неон и ритм 24/7', 'Свой дом у воды, тишина и стиль', 'Свобода перемещений по миру', 'Уютная база и свой ремонт мечты')],
      ['Что главное в твоём идеальном дне?', new Array('Крупные сделки и рост капитала', 'Спокойствие рядом с близким человеком', 'Творчество, контент и драйв', 'Полный контроль над своим временем')]
    ],
    prompt: ans => `Опиши для ${uName} (выбор: ${ans.join('; ')}) его идеальную локацию через 3 года: 1) Город и уровень жилья, 2) Атмосфера и окружение, 3) Сценарий идеального дня. Максимум 85 слов.`
  },
  ceil: {
    t: '💰 ФИНАНСОВЫЙ ПОТОЛОК',
    q: [
      ['Как относишься к риску ради капитала?', new Array('Готов рисковать по-крупному', 'Рискую только с холодным расчётом', 'Предпочитаю стабильный рост', 'Только начинаю строить фундамент')],
      ['Главный фокус на ближайший год?', new Array('Масштабировать трафик и проекты', 'Накопить первый твёрдый капитал', 'Освоить нейросети и монетизацию', 'Выйти на стабильный пассив')]
    ],
    prompt: ans => `Сделай финансовый прогноз для ${uName} (выбор: ${ans.join('; ')}): 1) Реалистичный потолок дохода через 2-3 года, 2) Главный денежный актив, который принесёт этот результат, 3) Главное правило, чтобы не слить капитал. Максимум 85 слов.`
  },
  totem: {
    t: '🐺 ТОТЕМ И ЭНЕРГИЯ',
    q: [
      ['Твоя реакция на давление со стороны?', new Array('Становлюсь только злее и сильнее', 'Ухожу в тень и бью неожиданно', 'Сохраняю ледяное спокойствие', 'Перевожу всё в игру и побеждаю')],
      ['Что заряжает тебя сильнее всего?', new Array('Победа и признание', 'Ночь, музыка и одиночество', 'Верность близких людей', 'Новые вершины и адреналин')]
    ],
    prompt: ans => `Определи тотемное животное для ${uName} (выбор: ${ans.join('; ')}): 1) Тотем (название капсом), 2) Его скрытая сила в характере, 3) Главная заповедь этого тотема. Максимум 80 слов.`
  }
};
let curQuiz = null;
function openQuiz(key) {
  vib('medium');
  const d = quizData[key];
  if (!d) return;
  curQuiz = { key, step: 0, ans: [] };
  renderQuizStep();
}

function renderQuizStep() {
  const d = quizData[curQuiz.key];
  if (curQuiz.step >= d.q.length) {
    if (d.scan) return renderFingerprintScan();
    return finishQuiz();
  }
  const [qText, opts] = d.q[curQuiz.step];
  const btns = opts.map((o, i) => `
    <div class="mrow" onclick="pickQuizOpt(${i})">
      <b style="font-size:12.5px">${o}</b>
      <span class="row-arr">›</span>
    </div>
  `).join('');
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0;font-size:15px">${d.t}</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="sub">Вопрос ${curQuiz.step + 1} из ${d.q.length}</div>
    <div class="row-card" style="margin-bottom:14px;cursor:default"><b style="font-size:14px;line-height:1.4">${qText}</b></div>
    ${btns}
  `;
}

function pickQuizOpt(idx) {
  vib('light');
  const d = quizData[curQuiz.key];
  curQuiz.ans.push(d.q[curQuiz.step][1][idx]);
  curQuiz.step++;
  renderQuizStep();
}

let scanTimer = null;
function renderFingerprintScan() {
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0;font-size:15px">🧬 СКАНЕР ОТПЕЧАТКА</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="sub">Приложи палец и удерживай 3 секунды для нейро-анализа</div>
    <div style="text-align:center;padding:30px 10px">
      <div id="fp-btn" ontouchstart="startScan(event)" ontouchend="stopScan()" onmousedown="startScan(event)" onmouseup="stopScan()"
        style="width:120px;height:120px;margin:0 auto;border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.35),#161822);border:2px solid #7C3AED;display:flex;align-items:center;justify-content:center;font-size:48px;box-shadow:0 0 25px rgba(124,58,237,.5);cursor:pointer;transition:.2s">
        🫆
      </div>
      <div id="fp-txt" class="ctitle" style="margin-top:18px;color:#A855F7">УДЕРЖИВАЙ ПАЛЕЦ (3.0 сек)</div>
    </div>
  `;
}

function startScan(e) {
  if (e) e.preventDefault();
  let t = 30;
  const btn = document.getElementById('fp-btn');
  const txt = document.getElementById('fp-txt');
  btn.style.transform = 'scale(0.93)';
  btn.style.borderColor = '#22D3EE';
  clearInterval(scanTimer);
  scanTimer = setInterval(() => {
    t--;
    if (t % 5 === 0) vib('medium');
    txt.textContent = `СКАНИРОВАНИЕ... ${(t / 10).toFixed(1)} сек`;
    if (t <= 0) {
      clearInterval(scanTimer);
      vib('heavy');
      finishQuiz();
    }
  }, 100);
}

function stopScan() {
  clearInterval(scanTimer);
  const btn = document.getElementById('fp-btn');
  const txt = document.getElementById('fp-txt');
  if (btn && txt) {
    btn.style.transform = 'scale(1)';
    btn.style.borderColor = '#7C3AED';
    txt.textContent = 'ОТПУСТИЛ РАНО! УДЕРЖИВАЙ 3 СЕК';
  }
}

async function finishQuiz() {
  const d = quizData[curQuiz.key];
  document.getElementById('app').innerHTML = `<div class="title">${d.t}</div><div class="sub">⚡ Нейросеть KINETIC формирует карточку...</div>`;
  const res = await askAI(d.prompt(curQuiz.ans));
  const safeRes = res.replace(/`/g, "'").replace(/"/g, '&quot;');
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <div class="title" style="margin:0;font-size:15px">${d.t}</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div style="background:linear-gradient(145deg,#191C2B,#0E1018);border:1px solid #7C3AED;border-radius:18px;padding:16px;margin-bottom:12px;box-shadow:0 0 20px rgba(124,58,237,.25)">
      <div style="font-size:10px;color:#A855F7;font-weight:700;margin-bottom:8px">⚡ КАРТОЧКА ИГРОКА ${uName.toUpperCase()}</div>
      <div style="font-size:13px;line-height:1.5;white-space:pre-line">${res}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <button class="mbtn gold" style="padding:12px" onclick="saveAICard('${curQuiz.key}', '${d.t}', \`${safeRes}\`)">💾 В ПРОФИЛЬ</button>
      <button class="mbtn" style="padding:12px" onclick="shareAICard('${d.t}', \`${safeRes}\`)">📤 ПОДЕЛИТЬСЯ</button>
    </div>
  `;
}

let neuroHist = [];
function openNeuroTool(mode) {
  vib('medium');
  const titles = {
    chat: ['🤖 ИИ-ЧАТ + ФОТО', 'Задай любой вопрос или прикрепи фото задачи'],
    voice: ['🎙️ ГОЛОС В ТЕКСТ', 'Вставь расшифровку ГС — выжму суть и ответ'],
    writer: ['✍️ МАСТЕР ТЕКСТОВ', 'Напиши тему или черновик — дам 3 стиля'],
    summary: ['📑 НЕЙРО-КОНСПЕКТ', 'Вставь длинный текст — сделаю 5 главных мыслей']
  };
  const [title, sub] = titles[mode] || titles.chat;
  const today = new Date().toDateString();
  if (st.photoDate !== today) { st.photoDate = today; st.photosLeft = 3; }
  const phInfo = st.isVip ? 'Безлимит VIP 👑' : `Фото сегодня: ${st.photosLeft}/3`;
  const msgs = neuroHist.slice(-6).map(m => `
    <div style="background:${m.r === 'u' ? '#1E2235' : '#12141E'};border:1px solid ${m.r === 'u' ? '#3B82F6' : '#262938'};padding:10px 12px;border-radius:14px;margin-bottom:8px;font-size:12.5px;line-height:1.45;white-space:pre-line">
      <b style="font-size:10px;color:${m.r === 'u' ? '#60A5FA' : '#A855F7'}">${m.r === 'u' ? uName : '⚡ KINETIC AI'}</b><br>${m.t}
    </div>
  `).join('');
  document.getElementById('app').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <div class="title" style="margin:0;font-size:15px">${title}</div>
      <button class="mclose" onclick="draw()">✕</button>
    </div>
    <div class="sub">${sub} • <b>${phInfo}</b></div>
    <div id="n-box" style="max-height:46vh;overflow-y:auto;margin-bottom:10px">${msgs || '<div class="cdesc">Напиши сообщение ниже...</div>'}</div>
    <textarea id="n-inp" rows="2" placeholder="Введи запрос или текст..." style="width:100%;background:#0B0C10;border:1px solid #262938;border-radius:12px;padding:10px;color:#fff;font-family:'Manrope';font-size:13px;margin-bottom:8px"></textarea>
    <div style="display:flex;gap:8px">
      ${mode === 'chat' ? `<label class="mbtn" style="padding:11px 12px;display:flex;align-items:center">📷 Фото<input type="file" accept="image/*" style="display:none" onchange="handleNeuroPhoto(this)"></label>` : ''}
      <button class="mbtn gold" style="flex:1;padding:11px" onclick="sendNeuro('${mode}')">ОТПРАВИТЬ ⚡</button>
    </div>
  `;
}

async function sendNeuro(mode) {
  const inp = document.getElementById('n-inp');
  const txt = (inp?.value || '').trim();
  if (!txt) return toast('Введи текст!');
  vib('light');
  const prefixes = {
    chat: '',
    voice: 'Выжми суть из этого голосового сообщения в 3 коротких пунктах и напиши готовый вариант ответа:\n',
    writer: 'Напиши 3 варианта этого текста/сообщения (1. Дерзкий, 2. Деловой, 3. Дружеский):\n',
    summary: 'Сделай чёткий конспект из 5 главных мыслей по этому тексту:\n'
  };
  neuroHist.push({ r: 'u', t: txt });
  openNeuroTool(mode);
  const ans = await askAI((prefixes[mode] || '') + txt);
  neuroHist.push({ r: 'ai', t: ans });
  openNeuroTool(mode);
}

async function handleNeuroPhoto(input) {
  const file = input.files?.[0];
  if (!file) return;
  if (!st.isVip && (st.photosLeft || 0) <= 0) {
    return openModal(`<div class="mhead"><span class="mtitle">📷 ЛИМИТ ФОТО</span><button class="mclose" onclick="closeModal()">✕</button></div><div class="cdesc" style="margin-bottom:12px">Бесплатные 3 фото на сегодня закончились. Открой ещё +3 фото за 2 рекламы!</div><button class="mbtn gold" style="width:100%;padding:12px" onclick="st.photosLeft=3;saveAll();closeModal();openNeuroTool('chat');toast('+3 фото разблокировано!')">+3 ФОТО (2 РЕКЛАМЫ)</button>`);
  }
  if (!st.isVip) { st.photosLeft--; saveAll(); }
  vib('medium');
  neuroHist.push({ r: 'u', t: '📷 [Отправлено фото задачи]' });
  openNeuroTool('chat');
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const res = await fetch('https://groq.com', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + GROQ_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.2-11b-vision-preview',
          messages: [{ role: 'user', content: [{ type: 'text', text: 'Реши задачу или объясни что на фото на русском языке, кратко и по шагам.' }, { type: 'image_url', image_url: { url: reader.result } }] }],
          max_tokens: 500
        })
      });
      const d = await res.json();
      neuroHist.push({ r: 'ai', t: d?.choices?.[0]?.message?.content || 'Не удалось распознать фото. Попробуй сделать кадр чётче.' });
    } catch (e) {
      neuroHist.push({ r: 'ai', t: 'Ошибка загрузки фото.' });
    }
    openNeuroTool('chat');
  };
  reader.readAsDataURL(file);
}
