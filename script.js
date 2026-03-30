/* =============================================
   گپ شپ — اردو چیٹ ایپ
   script.js — تمام منطق
   ============================================= */

// =============================================
// ڈیٹا بیس (مقامی)
// =============================================
const DB = {
  users: {
    ali:   { naam: 'علی حسن',    pass: '1234', avatar: '🦁', halat: 'السلام علیکم! میں گپ شپ استعمال کر رہا ہوں', online: true },
    sara:  { naam: 'سارہ خان',   pass: '1234', avatar: '🦋', halat: 'دستیاب ہوں', online: true },
    ahmed: { naam: 'احمد رضا',   pass: '1234', avatar: '🐼', halat: 'مصروف ہوں', online: false },
    bilal: { naam: 'بلال احمد',  pass: '1234', avatar: '🦅', halat: 'دفتر میں ہوں', online: true },
    'ai-bot': { naam: 'ذہین معاون 🤖', pass: '', avatar: '🤖', halat: 'ہمیشہ حاضر خدمت!', online: true, isAI: true }
  },
  paigham: {}
};

// ابتدائی ڈیمو پیغامات
DB.paigham['ali_sara'] = [
  { id:1, bhejne_wala:'sara',  matn:'السلام علیکم علی بھائی! کیسے ہیں آپ؟ 😊',              waqt:'09:00', parha:true },
  { id:2, bhejne_wala:'ali',   matn:'وعلیکم السلام! الحمدللہ بہت اچھا ہوں، آپ سنائیں؟',     waqt:'09:02', parha:true },
  { id:3, bhejne_wala:'sara',  matn:'بالکل ٹھیک ہوں! آج کا دن بہت اچھا گزرا۔',            waqt:'09:05', parha:true },
  { id:4, bhejne_wala:'ali',   matn:'اللہ کا شکر ہے! آپ سے بات کر کے خوشی ہوئی 😄',       waqt:'09:07', parha:false },
];
DB.paigham['ali_ai-bot'] = [
  { id:1, bhejne_wala:'ai-bot', matn:'السلام علیکم! میں آپ کا ذہین معاون ہوں۔ مجھ سے کچھ بھی پوچھیں! 🤖✨', waqt:'09:00', parha:true },
];
DB.paigham['sara_ai-bot'] = [
  { id:1, bhejne_wala:'ai-bot', matn:'سلام سارہ! آپ کی مدد کے لیے حاضر ہوں 🤖',             waqt:'08:00', parha:true },
];
DB.paigham['ali_bilal'] = [
  { id:1, bhejne_wala:'bilal', matn:'یار علی، کیا تم کل آ سکتے ہو؟',  waqt:'08:30', parha:true },
  { id:2, bhejne_wala:'ali',   matn:'ان شاء اللہ! کس وقت؟',             waqt:'08:32', parha:true },
];

// =============================================
// حالت (State)
// =============================================
let currentUser      = null;
let currentChat      = null;
let muntakhabAvatar  = '😊';
let muntakhabNewUser = null;
let idCounter        = 200;

const EMOJIS = [
  '😀','😂','😍','🥰','😎','🤔','😴','🥳','😭','😅',
  '🙌','👍','❤️','🔥','✨','🎉','💯','🙏','💪','🤝',
  '👏','😊','🌹','⭐','🎭','🦁','🦋','🌙','☀️','🌊',
  '🎯','🚀','💬','🤖','🦅','🐼','🌺','💎','🎵','🤲'
];

// نقلی جوابات
const JAWABAAT = [
  'جی ہاں، بالکل! 😊',
  'اچھا، سمجھ گیا!',
  'ماشاء اللہ، بہت اچھا!',
  'جزاک اللہ خیر!',
  'واقعی؟ یہ تو بڑی خوشی کی بات ہے!',
  'ٹھیک ہے، بعد میں بات کرتے ہیں!',
  '👍 سمجھ لیا!',
  'ضرور! کوئی مشکل نہیں۔',
  'سبحان اللہ! بہت اچھا لگا سن کر۔',
  'آمین! اللہ کرے ایسا ہی ہو۔',
];

// =============================================
// AUTH — داخلہ اور اخراج
// =============================================

/** Login / Signup tabs بدلیں */
function tabBadlo(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) => {
    t.classList.toggle('faail', (tab === 'login' && i === 0) || (tab === 'signup' && i === 1));
  });
  document.getElementById('login-form').style.display  = tab === 'login'  ? 'flex' : 'none';
  document.getElementById('signup-form').style.display = tab === 'signup' ? 'flex' : 'none';
  ghaltiChupao();
}

/** Avatar منتخب کریں */
function avatarChuno(el) {
  document.querySelectorAll('.avatar-btn').forEach(a => a.classList.remove('muntakhab'));
  el.classList.add('muntakhab');
  muntakhabAvatar = el.dataset.emoji;
}

/** خامی پیغام دکھائیں */
function ghaltiDikhao(msg) {
  const el = document.getElementById('auth-ghalti');
  el.textContent = msg;
  el.style.display = 'block';
}

/** خامی پیغام چھپائیں */
function ghaltiChupao() {
  document.getElementById('auth-ghalti').style.display = 'none';
}

/** لاگ ان */
function loginKaro() {
  const user = document.getElementById('login-user').value.trim().toLowerCase();
  const pass = document.getElementById('login-pass').value;

  if (!user || !pass) { ghaltiDikhao('صارف نام اور پاس ورڈ ضروری ہیں!'); return; }

  const u = DB.users[user];
  if (!u || u.pass !== pass) { ghaltiDikhao('غلط صارف نام یا پاس ورڈ!'); return; }

  appShuru(user);
}

/** نیا کھاتہ */
function signupKaro() {
  const naam = document.getElementById('signup-naam').value.trim();
  const user = document.getElementById('signup-user').value.trim().toLowerCase();
  const pass = document.getElementById('signup-pass').value;

  if (!naam || !user || !pass)    { ghaltiDikhao('تمام خانے بھرنا ضروری ہے!'); return; }
  if (user.length < 3)            { ghaltiDikhao('صارف نام کم از کم ۳ حروف کا ہونا چاہیے!'); return; }
  if (DB.users[user])             { ghaltiDikhao('یہ صارف نام پہلے سے موجود ہے!'); return; }
  if (pass.length < 4)            { ghaltiDikhao('پاس ورڈ کم از کم ۴ حروف کا ہونا چاہیے!'); return; }

  DB.users[user] = {
    naam, pass, avatar: muntakhabAvatar,
    halat: 'گپ شپ استعمال کر رہا/رہی ہوں', online: true
  };

  appShuru(user);
  notifDikhao('✅ خوش آمدید ' + naam + '!');
}

/** ایپ شروع کریں */
function appShuru(username) {
  currentUser = username;

  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';

  const u = DB.users[username];
  document.getElementById('apna-avatar').childNodes[0].textContent = u.avatar;
  document.getElementById('apna-naam').textContent = u.naam;

  chatListBanao();
  emojiPickerBanao();
  notifDikhao('👋 ' + u.naam + '، خوش آمدید!');
}

/** لاگ آؤٹ */
function logoutKaro() {
  currentUser = null;
  currentChat = null;

  document.getElementById('app').style.display         = 'none';
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('khush-amdeed').style.display = 'flex';
  document.getElementById('chat-window').style.display  = 'none';
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';

  profileMenuChupao();
}

// =============================================
// CHAT LIST — گفتگو فہرست
// =============================================

/** دو صارفین کا منفرد key بنائیں */
function chatKey(u1, u2) {
  return [u1, u2].sort().join('_');
}

/** موجودہ صارف کی تمام گفتگوئیں */
function userKiChats(username) {
  const chats = [];
  for (const [key, msgs] of Object.entries(DB.paigham)) {
    const parts = key.split('_');
    if (!parts.includes(username)) continue;

    const doosra = parts.find(p => p !== username);
    if (!doosra || !DB.users[doosra]) continue;

    const akhri    = msgs[msgs.length - 1];
    const napardha = msgs.filter(m => m.bhejne_wala !== username && !m.parha).length;
    chats.push({ key, doosra, akhri, napardha });
  }
  return chats.sort((a, b) => (b.akhri?.id || 0) - (a.akhri?.id || 0));
}

/** گفتگو فہرست رینڈر کریں */
function chatListBanao(filter = '') {
  const container = document.getElementById('chat-list');
  const chats     = userKiChats(currentUser);
  const filtered  = filter
    ? chats.filter(c => DB.users[c.doosra]?.naam.includes(filter))
    : chats;

  if (!filtered.length) {
    container.innerHTML = `
      <div class="khaali-halat">
        <div class="khaali-icon">💬</div>
        <div style="font-size:14px;color:var(--text-sewum)">کوئی گفتگو نہیں</div>
        <div style="font-size:13px;color:var(--text-sewum)">نئی گفتگو شروع کریں!</div>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(chat => {
    const u      = DB.users[chat.doosra];
    if (!u) return '';
    const isAI   = chat.doosra === 'ai-bot';
    const active = currentChat === chat.key;
    const waqt   = chat.akhri?.waqt || '';
    const preview = chat.akhri
      ? (chat.akhri.bhejne_wala === currentUser ? '✓ ' : '') + chat.akhri.matn
      : 'گفتگو شروع کریں';

    return `
      <div class="chat-item ${active ? 'faail' : ''}" onclick="chatKholo('${chat.key}','${chat.doosra}')">
        <div class="avatar ${isAI ? 'ai-style' : ''}">
          ${u.avatar}
          ${u.online ? '<div class="online-nishaan"></div>' : ''}
        </div>
        <div class="chat-info">
          <div class="chat-upar">
            <span class="chat-naam">${u.naam}</span>
            <span class="chat-waqt ${chat.napardha ? 'napardha' : ''}">${waqt}</span>
          </div>
          <div class="chat-nichay">
            <span class="chat-preview">${preview.substring(0, 42)}${preview.length > 42 ? '...' : ''}</span>
            ${chat.napardha ? `<span class="napardha-badge">${chat.napardha}</span>` : ''}
          </div>
          ${isAI ? '<div class="ai-nishaan">🤖 ذہین معاون</div>' : ''}
        </div>
      </div>`;
  }).join('');
}

/** تلاش فلٹر */
function chatFilter(val) { chatListBanao(val); }

/** سائیڈ بار ٹیب بدلیں */
function tabChango(tab, btn) {
  document.querySelectorAll('.sidebar-tab').forEach(t => t.classList.remove('faail'));
  btn.classList.add('faail');

  if      (tab === 'contacts') rabteeDikhao();
  else if (tab === 'groups')   groupsDikhao();
  else                         chatListBanao();
}

/** رابطے دکھائیں */
function rabteeDikhao() {
  const c     = document.getElementById('chat-list');
  const users = Object.entries(DB.users).filter(([u]) => u !== currentUser && u !== 'ai-bot');

  c.innerHTML = users.map(([username, u]) => `
    <div class="chat-item" onclick="chatBanaoYaKholo('${username}')">
      <div class="avatar">${u.avatar}${u.online ? '<div class="online-nishaan"></div>' : ''}</div>
      <div class="chat-info">
        <div class="chat-upar"><span class="chat-naam">${u.naam}</span></div>
        <div class="chat-nichay"><span class="chat-preview">${u.halat}</span></div>
      </div>
    </div>`).join('');
}

/** گروپس دکھائیں */
function groupsDikhao() {
  document.getElementById('chat-list').innerHTML = `
    <div class="chat-item" onclick="chatBanaoYaKholo('ai-bot')">
      <div class="avatar ai-style">🤖<div class="online-nishaan"></div></div>
      <div class="chat-info">
        <div class="chat-upar"><span class="chat-naam">ذہین معاون</span></div>
        <div class="chat-nichay"><span class="chat-preview">AI سے مدد لیں! سوال کریں...</span></div>
      </div>
    </div>`;
}

// =============================================
// CHAT — گفتگو کھولنا
// =============================================

/** گفتگو کھولیں */
function chatKholo(key, doosra) {
  currentChat = key;
  const u = DB.users[doosra];
  if (!u) return;

  document.getElementById('khush-amdeed').style.display = 'none';
  const cw = document.getElementById('chat-window');
  cw.style.display       = 'flex';
  cw.style.flexDirection = 'column';
  cw.style.height        = '100%';

  const avatarEl = document.getElementById('chat-avatar');
  avatarEl.textContent = u.avatar;
  avatarEl.className   = 'avatar' + (doosra === 'ai-bot' ? ' ai-style' : '');

  document.getElementById('chat-naam').textContent  = u.naam;
  document.getElementById('chat-halat').innerHTML   = u.online
    ? '<span>🟢</span> آن لائن'
    : '<span>⚫</span> آف لائن';

  // پڑھے ہوئے نشان لگائیں
  if (DB.paigham[key]) {
    DB.paigham[key].forEach(m => { if (m.bhejne_wala !== currentUser) m.parha = true; });
  }

  paighamRender();
  chatListBanao();

  // موبائل: سائیڈ بار بند
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.add('chupaao');
  }

  document.getElementById('paigham-input').focus();
}

/** گفتگو بنائیں یا کھولیں */
function chatBanaoYaKholo(doosra) {
  const key = chatKey(currentUser, doosra);
  if (!DB.paigham[key]) DB.paigham[key] = [];
  tabChango('chats', document.querySelector('.sidebar-tab'));
  chatKholo(key, doosra);
}

/** موبائل: واپس جائیں */
function mobileChatBand() {
  document.getElementById('sidebar').classList.remove('chupaao');
}

// =============================================
// MESSAGES — پیغامات
// =============================================

/** پیغامات رینڈر کریں */
function paighamRender() {
  const container = document.getElementById('paigham-container');
  if (!currentChat || !DB.paigham[currentChat]) { container.innerHTML = ''; return; }

  const msgs = DB.paigham[currentChat];
  let html = `<div class="tarikh-divider"><span>آج</span></div>`;

  msgs.forEach(msg => {
    const bheja      = msg.bhejne_wala === currentUser;
    const sender     = DB.users[msg.bhejne_wala];
    const tick       = bheja ? (msg.parha ? '✓✓' : '✓') : '';
    const tickClass  = bheja && msg.parha ? 'tick parha' : 'tick';

    html += `
      <div class="paigham-wrap ${bheja ? 'bheja' : 'mila'}">
        <div class="paigham-bubble">
          ${!bheja ? `<div class="paigham-bhejne-wala">${sender?.naam || msg.bhejne_wala}</div>` : ''}
          <div class="paigham-matn">${htmlEscape(msg.matn)}</div>
          <div class="paigham-meta">
            <span class="paigham-waqt">${msg.waqt}</span>
            ${bheja ? `<span class="${tickClass}">${tick}</span>` : ''}
          </div>
        </div>
      </div>`;
  });

  container.innerHTML = html;
  container.scrollTop = container.scrollHeight;
}

/** پیغام بھیجیں */
function paighamBhejo() {
  const input = document.getElementById('paigham-input');
  const matn  = input.value.trim();
  if (!matn || !currentChat) return;

  input.value      = '';
  input.style.height = 'auto';

  const now  = new Date();
  const waqt = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

  const msg = { id: ++idCounter, bhejne_wala: currentUser, matn, waqt, parha: false };

  if (!DB.paigham[currentChat]) DB.paigham[currentChat] = [];
  DB.paigham[currentChat].push(msg);

  paighamRender();
  chatListBanao();

  const parts  = currentChat.split('_');
  const doosra = parts.find(p => p !== currentUser);

  if (doosra === 'ai-bot') {
    AIJawab(matn);
  } else {
    setTimeout(() => { msg.parha = true; paighamRender(); }, 2500);
    naqliJawab(doosra, matn);
  }
}

/** نقلی جواب (دوسرے صارفین کی طرف سے) */
function naqliJawab(username, _trigger) {
  const u = DB.users[username];
  if (!u || !u.online) return;

  typingDikhao(u.naam);

  const delay = 1800 + Math.random() * 2200;

  setTimeout(() => {
    typingChupao();

    const now  = new Date();
    const waqt = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const jawab = JAWABAAT[Math.floor(Math.random() * JAWABAAT.length)];

    const msg = { id: ++idCounter, bhejne_wala: username, matn: jawab, waqt, parha: false };
    DB.paigham[currentChat].push(msg);

    if (currentChat === chatKey(currentUser, username)) {
      msg.parha = true;
      paighamRender();
    }

    chatListBanao();
    notifDikhao('💬 ' + u.naam + ': ' + jawab.substring(0, 30));
  }, delay);
}

/** AI معاون سے جواب */
async function AIJawab(userMatn) {
  typingDikhao('ذہین معاون');

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        system: 'آپ ایک دوستانہ اردو چیٹ بوٹ ہیں۔ صرف اردو میں مختصر، پرجوش جوابات دیں۔ زیادہ سے زیادہ ۳ جملے۔ ایموجی استعمال کریں۔ خوش مزاج رہیں۔',
        messages: [{ role: 'user', content: userMatn }]
      })
    });

    const data   = await res.json();
    const aiMatn = data.content?.[0]?.text || 'معذرت، ابھی جواب نہیں دے سکا! 😊';

    typingChupao();

    const now  = new Date();
    const waqt = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

    DB.paigham[currentChat].push({ id: ++idCounter, bhejne_wala: 'ai-bot', matn: aiMatn, waqt, parha: true });
    paighamRender();
    chatListBanao();

  } catch (e) {
    typingChupao();
    const fallbacks = [
      'معذرت! ابھی کچھ مسئلہ ہے۔ 🙏',
      'انٹرنیٹ کنیکشن چیک کریں! 📡',
      'بعد میں کوشش کریں۔ 😅'
    ];
    const matn = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    const now  = new Date();
    const waqt = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

    DB.paigham[currentChat].push({ id: ++idCounter, bhejne_wala: 'ai-bot', matn, waqt, parha: true });
    paighamRender();
    chatListBanao();
  }
}

// =============================================
// MODAL — نئی گفتگو
// =============================================

/** نئی گفتگو کا ماڈل کھولیں */
function nayChatModal() {
  profileMenuChupao();
  const grid   = document.getElementById('users-fehrist');
  const others = Object.entries(DB.users).filter(([u]) => u !== currentUser);

  grid.innerHTML = others.map(([username, u]) => {
    const key           = chatKey(currentUser, username);
    const hasChatAlready = !!(DB.paigham[key]?.length);
    return `
      <div class="user-item" onclick="newUserChuno('${username}', this)">
        <div class="avatar ${username === 'ai-bot' ? 'ai-style' : ''}">${u.avatar}</div>
        <div class="user-malumat">
          <div class="user-naam">${u.naam}</div>
          <div class="user-halat">
            ${u.online ? '🟢 آن لائن' : '⚫ آف لائن'}
            ${hasChatAlready ? '• گفتگو موجود ہے' : ''}
          </div>
        </div>
        <span style="font-size:20px">${hasChatAlready ? '💬' : '✉️'}</span>
      </div>`;
  }).join('');

  muntakhabNewUser = null;
  document.getElementById('nay-chat-modal').classList.add('zahir');
}

/** نیا صارف منتخب کریں */
function newUserChuno(username, el) {
  document.querySelectorAll('.user-item').forEach(i => i.classList.remove('muntakhab'));
  el.classList.add('muntakhab');
  muntakhabNewUser = username;
}

/** گفتگو شروع کریں */
function chatShuru() {
  if (!muntakhabNewUser) { notifDikhao('❗ پہلے کوئی صارف منتخب کریں!', true); return; }
  modalBand();
  chatBanaoYaKholo(muntakhabNewUser);
}

/** ماڈل بند کریں */
function modalBand() {
  document.getElementById('nay-chat-modal').classList.remove('zahir');
}

// =============================================
// UI HELPERS — مددگار افعال
// =============================================

/** ٹائپنگ اشارہ دکھائیں */
function typingDikhao(naam) {
  document.getElementById('typing-indicator').style.display = 'flex';
  document.getElementById('typing-naam').textContent = naam + ' لکھ رہا/رہی ہے...';
  document.getElementById('paigham-container').scrollTop = 99999;
}

/** ٹائپنگ اشارہ چھپائیں */
function typingChupao() {
  document.getElementById('typing-indicator').style.display = 'none';
}

/** پروفائل مینو toggle */
function profileMenuToggle() {
  document.getElementById('profile-menu').classList.toggle('zahir');
}

/** پروفائل مینو چھپائیں */
function profileMenuChupao() {
  document.getElementById('profile-menu').classList.remove('zahir');
}

/** Emoji picker بنائیں */
function emojiPickerBanao() {
  document.getElementById('emoji-picker').innerHTML = EMOJIS.map(
    e => `<span class="emoji-item" onclick="emojiLagao('${e}')">${e}</span>`
  ).join('');
}

/** Emoji picker toggle */
function emojiToggle() {
  document.getElementById('emoji-picker').classList.toggle('zahir');
}

/** Emoji لگائیں */
function emojiLagao(emoji) {
  const input  = document.getElementById('paigham-input');
  input.value += emoji;
  input.focus();
}

/** کیبورڈ shortcut (Enter = بھیجیں) */
function inputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    paighamBhejo();
    document.getElementById('emoji-picker').classList.remove('zahir');
  }
}

/** Textarea خودکار اونچائی */
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 130) + 'px';
}

/** اطلاع دکھائیں */
function notifDikhao(msg, isGhalti = false) {
  const c = document.getElementById('notif-container');
  const n = document.createElement('div');
  n.className = 'notif' + (isGhalti ? ' ghalti' : '');
  n.textContent = msg;
  c.appendChild(n);
  setTimeout(() => n.remove(), 4500);
}

/** HTML محفوظ بنائیں */
function htmlEscape(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

// =============================================
// EVENT LISTENERS — واقعاتی سامعین
// =============================================

document.addEventListener('click', e => {
  // پروفائل مینو بند
  if (!e.target.closest('#profile-menu') && !e.target.closest('.apna-profile')) {
    profileMenuChupao();
  }
  // Emoji picker بند
  if (!e.target.closest('#emoji-picker') && !e.target.closest('.emoji-btn-main')) {
    document.getElementById('emoji-picker').classList.remove('zahir');
  }
  // ماڈل overlay کلک
  if (e.target === document.getElementById('nay-chat-modal')) {
    modalBand();
  }
});

// موبائل: سائیڈ بار واپس
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    document.getElementById('sidebar').classList.remove('chupaao');
  }
});

// Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    modalBand();
    profileMenuChupao();
  }
});
