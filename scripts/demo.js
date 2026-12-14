/* ==========================================================================
   DEMO.JS
   产品演示快捷动作和自动演示事件。
   ========================================================================== */

// ========== REAL-TIME TIMESTAMP ==========
function updateTimestamp() {
  const now = new Date();
  const y = now.getFullYear();
  const mo = now.getMonth() + 1;
  const d = now.getDate();
  const h = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const ts = y + '.' + mo + '.' + d + ' ' + h + ':' + mi + ':' + s;
  const el = document.getElementById('detailTime');
  if (el) el.textContent = ts;
  const ls = document.getElementById('landscapeTimestamp');
  if (ls) ls.textContent = ts;
}
setInterval(updateTimestamp, 1000);
updateTimestamp();

// ========== SIMULATE ALERT ==========
setTimeout(() => {
  showAlertBanner('小橘的婴儿床', '检测到哭声');
}, 8000);

// ========== SIMULATE NEW EVENT ON DETAIL PAGE ==========
setTimeout(() => {
  const el = document.getElementById('eventList');
  if (el) {
    const newEvent = document.createElement('div');
    newEvent.className = 'event-card';
    newEvent.innerHTML = '<div class="event-thumb"><div class="event-thumb-inner" style="background-image:url(\'assets/baby-scenes/baby-nursery-room.jpg\')"></div><div class="event-thumb-dur">6s</div></div><div class="event-content"><div class="event-type">移动侦测</div><div class="event-desc">实时检测到移动</div><div class="event-meta"><div class="event-time" id="newEventTime"></div></div></div>';
    el.insertBefore(newEvent, el.firstChild);
    const now = new Date();
    const timeEl = newEvent.querySelector('#newEventTime');
    timeEl.textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }
}, 12000);


// ========== SIDEBAR SHORTCUTS ==========
function simulateAlert() {
  showAlertBanner('小橘的婴儿床', '检测到哭声');
}

function simulateNewEvent() {
  const el = document.getElementById('eventList');
  if (!el) { go('detail', document.querySelector('.sidebar-item')); }
  setTimeout(() => {
    const list = document.getElementById('eventList');
    if (!list) return;
    const types = ['哭声检测','移动侦测','声音检测','宝宝跟随','围栏告警','温度告警','湿度告警','遮脸检测'];
    const descs = ['检测到宝宝哭声','画面检测到移动','环境声音超过阈值','宝宝离开画面','宝宝走出围栏范围','温度超出设定范围','湿度超出设定范围','检测到面部遮挡'];
    const available = types.map((_, i) => i).filter(i => {
      const key = {5: 'temp', 6: 'humidity'}[i];
      return !key || document.querySelector('#page-' + key + '-settings .detection-card .on');
    });
    const idx = available[Math.floor(Math.random() * available.length)];
    const now = new Date();
    const t = String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
    const card = document.createElement('div');
    card.className = 'event-card';
    card.innerHTML = '<div class="event-thumb"><div class="event-thumb-inner" style="background-image:url(\'assets/baby-scenes/baby-monitor.jpg\')"></div><div class="event-thumb-dur">5s</div></div><div class="event-content"><div class="event-type">'+types[idx]+'</div><div class="event-desc">'+descs[idx]+'</div><div class="event-meta"><div class="event-time">'+t+'</div></div></div>';
    list.insertBefore(card, list.firstChild);
  }, 100);
}

function showSDAnomalyFromSidebar() {
  showModal('存储卡异常', '<p>存储卡读取异常，可能影响录像保存，建议前往设置格式化存储卡。</p>', [
    { label: '忽略', class: 'modal-btn-secondary' },
    { label: '查看', class: 'modal-btn-primary', action: () => go('storage-settings', null) }
  ]);
}
