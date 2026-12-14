/* ==========================================================================
   PAGES/SETTINGS.JS
   设置类页面、检测开关、设备管理弹窗和初始化逻辑。
   ========================================================================== */

function togglePresenceWithMutex(el, statusDescId, bodyId) {
  const willTurnOn = !el.classList.contains('on');
  if (willTurnOn) {
    // 检查围栏/禁区是否已开启
    const zoneToggle = document.querySelector('#page-zone-settings .toggle-switch');
    if (zoneToggle && zoneToggle.classList.contains('on')) {
      showModal('围栏/禁区将失效', '<p>开启宝宝追踪后，摄像头会跟随宝宝移动，您已设置的安全围栏和禁区将不再生效。确认开启？</p>', [
        { label: '取消', class: 'modal-btn-secondary', action: () => hideModal() },
        { label: '确认开启', class: 'modal-btn-primary', action: () => {
          hideModal();
          // 关闭围栏/禁区
          if (zoneToggle) {
            zoneToggle.classList.remove('on');
            const zoneDesc = document.getElementById('zoneStatusDesc');
            if (zoneDesc) zoneDesc.textContent = '关';
            const zoneBody = document.getElementById('zoneSettingsBody');
            if (zoneBody) { zoneBody.classList.remove('visible'); zoneBody.classList.add('disabled'); }
          }
          el.classList.add('on');
          const desc = document.getElementById(statusDescId);
          if (desc) desc.textContent = '开';
          const body = document.getElementById(bodyId);
          if (body) { body.classList.add('visible'); body.classList.remove('disabled'); }
          showToast('宝宝追踪已开启，围栏/禁区已关闭');
        }}
      ]);
      return;
    }
  }
  el.classList.toggle('on');
  const isOn = el.classList.contains('on');
  const desc = document.getElementById(statusDescId);
  const body = document.getElementById(bodyId);
  if (desc) desc.textContent = isOn ? '开' : '关';
  if (body) { body.classList.toggle('visible', isOn); body.classList.toggle('disabled', !isOn); }
}
function toggleZoneWithMutex(el, statusDescId, bodyId) {
  const willTurnOn = !el.classList.contains('on');
  if (willTurnOn) {
    // 检查宝宝追踪是否已开启
    const presenceToggle = document.querySelector('#page-presence-settings .toggle-switch');
    if (presenceToggle && presenceToggle.classList.contains('on')) {
      showModal('宝宝追踪将失效', '<p>设置围栏/禁区后，摄像头将固定监控指定区域，宝宝追踪功能将不再生效。确认设置？</p>', [
        { label: '取消', class: 'modal-btn-secondary', action: () => hideModal() },
        { label: '确认设置', class: 'modal-btn-primary', action: () => {
          hideModal();
          // 关闭宝宝追踪
          if (presenceToggle) {
            presenceToggle.classList.remove('on');
            const presenceDesc = document.getElementById('presenceStatusDesc');
            if (presenceDesc) presenceDesc.textContent = '关';
            const presenceBody = document.getElementById('presenceSettingsBody');
            if (presenceBody) { presenceBody.classList.remove('visible'); presenceBody.classList.add('disabled'); }
          }
          el.classList.add('on');
          const desc = document.getElementById(statusDescId);
          if (desc) desc.textContent = '开 · 1 围栏';
          const body = document.getElementById(bodyId);
          if (body) { body.classList.add('visible'); body.classList.remove('disabled'); }
          showToast('安全区域已开启，宝宝追踪已关闭');
        }}
      ]);
      return;
    }
  }
  el.classList.toggle('on');
  const isOn = el.classList.contains('on');
  const desc = document.getElementById(statusDescId);
  const body = document.getElementById(bodyId);
  if (desc) desc.textContent = isOn ? '开 · 1 围栏' : '关';
  if (body) { body.classList.toggle('visible', isOn); body.classList.toggle('disabled', !isOn); }
}
function toggleAIDetection(el, statusDescId, bodyId) {
  el.classList.toggle('on');
  const isOn = el.classList.contains('on');
  const desc = document.getElementById(statusDescId);
  const body = document.getElementById(bodyId);
  if (desc) desc.textContent = isOn ? '开' : '关';
  if (body) {
    body.classList.toggle('visible', isOn);
    body.classList.toggle('disabled', !isOn);
  }
}
function updateDndStatus() {
  const desc = document.getElementById('dndStatusDesc');
  const toggle = document.querySelector('#page-dnd-settings .toggle-switch');
  if (!desc || !toggle || !toggle.classList.contains('on')) return;
  const start = document.getElementById('dndStart')?.value || '22:00';
  const end = document.getElementById('dndEnd')?.value || '07:00';
  desc.textContent = `${start} 至 ${end}`;
}
function toggleDnd(el) {
  el.classList.toggle('on');
  const isOn = el.classList.contains('on');
  const panel = document.getElementById('dndTimeSettings');
  const desc = document.getElementById('dndStatusDesc');
  if (panel) panel.classList.toggle('visible', isOn);
  if (desc) desc.textContent = isOn ? `${document.getElementById('dndStart')?.value || '22:00'} 至 ${document.getElementById('dndEnd')?.value || '07:00'}` : '关';
}
function selectCryTrack(el) {
  document.querySelectorAll('.cry-music-item').forEach(i => i.classList.remove('selected'));
  el.classList.add('selected');
}
function deleteCryCustomAudio() {
  const el = document.getElementById('cryCustomAudio');
  if (el) el.style.display = 'none';
}
function toggleCryRecording() { showToast('录音功能仅在真机上可用'); }
function handleZoneClick(event) { /* zone canvas click placeholder */ }
function selectZone(type) { showToast('已选中' + (type === 'fence' ? '围栏' : '禁区')); }
function addZone(type) { showToast('已添加' + (type === 'fence' ? '围栏' : '禁区')); }
function deleteSelectedZone() { showToast('已删除选中区域'); }


// ========== NOTIFICATION FREQUENCY ==========
function setNotificationFreq(value) {
  document.querySelectorAll('.freq-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.value === value);
  });
}

// ========== SETTINGS ==========
function selectRecMode(el) {
  el.parentElement.querySelectorAll('.rec-mode-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

function selectRecModeVertical(el, mode) {
  document.querySelectorAll('.rec-mode-check-event, .rec-mode-check-always').forEach(c => {
    c.style.display = 'none';
  });
  const check = el.querySelector('.settings-item-check');
  if (check) check.style.display = 'flex';
}

function selectBatteryMode(el, mode) {
  const powerItem = document.getElementById('powerSaveModeItem');
  const isPowerMode = mode === 'power';
  if (isPowerMode && powerItem && powerItem.classList.contains('battery-mode-disabled')) return;
  document.querySelectorAll('.battery-mode-check').forEach(c => c.style.display = 'none');
  document.querySelectorAll('#page-power-save-settings .settings-item').forEach(item => item.classList.remove('battery-mode-selected'));
  el.classList.add('battery-mode-selected');
  const check = el.querySelector('.settings-item-check');
  if (check) check.style.display = 'flex';
  const modeText = document.getElementById('batteryModeBadge');
  if (modeText) modeText.textContent = isPowerMode ? '当前模式：省电' : '当前模式：正常';
}

function toggleAutoBatteryMode(el) {
  if (el.classList.contains('battery-mode-disabled')) return;
  toggleSwitch(el.querySelector('.toggle-switch'));
}

function setBatteryState(isCharging) {
  const text = document.getElementById('batteryStatusText');
  const badge = document.getElementById('batteryPowerStateBadge');
  const powerItem = document.getElementById('powerSaveModeItem');
  if (text) text.textContent = isCharging ? '正在充电 · 接通电源后将恢复正常模式' : '电池供电中 · 可切换到省电模式';
  if (badge) {
    badge.textContent = isCharging ? '充电中' : '电池供电';
    badge.classList.toggle('active', isCharging);
  }
  if (powerItem) powerItem.classList.toggle('battery-mode-disabled', isCharging);
  if (isCharging) {
    const normalItem = document.querySelector('#page-power-save-settings .settings-item');
    if (normalItem) selectBatteryMode(normalItem, 'normal');
  }
}

const batteryModeItems = document.querySelectorAll('#page-power-save-settings .settings-item');
if (batteryModeItems[0]) selectBatteryMode(batteryModeItems[0], 'normal');
setBatteryState(true);
// Init: show check for event recording
function selectCryMusic(el) {
  el.parentElement.querySelectorAll('.cry-music-item').forEach(i => i.classList.remove('selected'));
  el.classList.add('selected');
}

function selectFlip(el) {
  el.parentElement.querySelectorAll('.sensitivity-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
}

function setRotateMode(mode) {
  currentRotateMode = mode;
  screenFlipped = (mode === 'flipped');

  // Update check marks
  document.querySelectorAll('[id^="rotateCheck"]').forEach(c => c.style.display = 'none');
  const checkId = 'rotateCheck' + mode.charAt(0).toUpperCase() + mode.slice(1);
  const check = document.getElementById(checkId);
  if (check) check.style.display = 'block';

  // Update preview
  const preview = document.getElementById('rotatePreview');
  if (preview) preview.classList.toggle('flipped', screenFlipped);
}

function setNvMode(mode) {
  currentNvMode = mode;
  document.querySelectorAll('[id^="nvCheck"]').forEach(c => c.style.display = 'none');
  const checkId = 'nvCheck' + mode.charAt(0).toUpperCase() + mode.slice(1);
  const check = document.getElementById(checkId);
  if (check) check.style.display = 'block';
}
setNvMode('auto');

function toggleAIGuardSection(id) {
  const el = document.getElementById(id);
  const wasOpen = el.classList.contains('open');
  // Close all first
  document.querySelectorAll('.settings-expand.open').forEach(e => e.classList.remove('open'));
  // Rotate all arrows back
  document.querySelectorAll('.settings-item-arrow').forEach(a => a.style.transform = '');
  if (!wasOpen) {
    el.classList.add('open');
    const arrow = document.getElementById(id + 'Arrow');
    if (arrow) arrow.style.transform = 'rotate(180deg)';
  }
}

function toggleSootheDetail() {
  const wrapper = document.querySelector('.soothe-music-wrapper');
  if (wrapper) wrapper.classList.toggle('expanded');
}

function selectTrack(el) {
  document.querySelectorAll('.soothe-track').forEach(t => t.classList.remove('playing'));
  el.classList.add('playing');
  const name = el.querySelector('.soothe-track-name').textContent;
  const nowPlaying = document.getElementById('sootheNowPlaying');
  if (nowPlaying) nowPlaying.textContent = name;
}


// Custom recording
function toggleCustomRecording() {
  const rec = document.getElementById('customRecording');
  rec.style.display = 'flex';
  recSeconds = 0;
  document.getElementById('recTimer').textContent = '00:00';
  recInterval = setInterval(() => {
    recSeconds++;
    const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
    const s = String(recSeconds % 60).padStart(2, '0');
    document.getElementById('recTimer').textContent = m + ':' + s;
    if (recSeconds >= 30) stopCustomRecording();
  }, 1000);
}

function stopCustomRecording() {
  if (recInterval) clearInterval(recInterval);
  recInterval = null;
  document.getElementById('customRecording').style.display = 'none';
  showToast('录制完成，已自动播放确认');
}

// ========== MODALS ==========
function showDeviceNameModal() {
  showModal('修改设备名称',
    '<input id="deviceNameInput" type="text" value="小橘的婴儿床" maxlength="30" style="width:100%;padding:12px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);font-size:14px;outline:none">',
    [
      { label: '取消', class: 'modal-btn-secondary' },
      { label: '保存', class: 'modal-btn-primary', action: () => {
        const name = document.getElementById('deviceNameInput').value.trim();
        if (!name) { showToast('设备名称不能为空'); return; }
        document.getElementById('settingsDeviceName').textContent = name;
        showToast('设备名称已更新');
      }}
    ]);
}

function showFormatSDModal() {
  showModal('格式化存储卡', '<p>确认格式化存储卡吗？格式化将清空所有数据，请提前备份重要录像。</p>', [
    { label: '取消', class: 'modal-btn-secondary' },
    { label: '确认格式化', class: 'modal-btn-danger', action: () => showToast('存储卡格式化完成') }
  ]);
}

function showDeleteDeviceModal() {
  const bodyHTML = '<p style="font-size:14px;color:var(--text-secondary);line-height:1.6">' +
    '确认删除该设备吗？删除后，该设备将从当前账号下移除，需重新绑定后才可继续使用。</p>';
  showModal('删除设备', bodyHTML, [
    { label: '取消', class: 'modal-btn-secondary' },
    { label: '确认删除', class: 'modal-btn-danger', action: () => { showToast('设备已删除'); switchPage('home'); } }
  ]);
}

function showRebootDeviceModal() {
  showModal('重启设备', '<p>确认重启该设备吗？重启期间设备将短暂离线，直播画面中断，约 30 秒后自动恢复。</p>', [
    { label: '取消', class: 'modal-btn-secondary' },
    { label: '确认重启', class: 'modal-btn-primary', action: () => showToast('设备重启中，请稍候...') }
  ]);
}

function showPTZCalibrationModal() {
  showModal('云台校准', '<p>确认校准云台吗？云台校准将修复摄像机在长期转动中造成的云台角度少量偏移的问题。确认后，摄像机将旋转一周进行云台校准，并自动回到默认初始位置。</p>', [
    { label: '取消', class: 'modal-btn-secondary' },
    { label: '确认校准', class: 'modal-btn-primary', action: () => showToast('云台校准进行中...') }
  ]);
}


// ========== AI GUARD DETECTION/NOTIFICATION LINKAGE ==========
function toggleAIGuardDetection(key) {
  aiGuardDetectionState[key] = !aiGuardDetectionState[key];
  const group = document.getElementById('aiGuard' + key.charAt(0).toUpperCase() + key.slice(1));
  if (!group) return;
  const toggle = group.querySelector('.settings-item > .settings-item-switch .toggle-switch');
  if (toggle) toggle.classList.toggle('on', aiGuardDetectionState[key]);
  // Update notification row
  const notifRow = document.getElementById('notif-' + key);
  if (notifRow) {
    notifRow.classList.toggle('disabled', !aiGuardDetectionState[key]);
  }
}

function updateNotifState(key, el) {
  if (el) el.classList.toggle('on');
}

// ========== MOTION SENSITIVITY ==========
function selectMotionSensitivity(el, level) {
  document.querySelectorAll('.motion-check-high, .motion-check-med, .motion-check-low').forEach(c => {
    c.style.display = 'none';
  });
  const check = el.querySelector('.settings-item-check');
  if (check) { check.style.display = 'flex'; }
  // Update desc on AI guard page with new format
  const desc = document.getElementById('motionStatusDesc');
  if (desc) desc.textContent = '开 · ' + level + '灵敏度';
}
// Init: show check for "中" (default) and hide others
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.motion-check-med').forEach(c => c.style.display = 'flex');
  document.querySelectorAll('.motion-check-high, .motion-check-low').forEach(c => c.style.display = 'none');
  document.querySelectorAll('.rec-mode-check-event').forEach(c => c.style.display = 'flex');
  document.querySelectorAll('.rec-mode-check-always').forEach(c => c.style.display = 'none');
  bindVideoTapGesture(document.getElementById('detailVideo'), toggleQuickActions);
  resetDetailControlsAutoHide();
  bindVideoTapGesture(document.querySelector('#sdPlaybackView .playback-player'), togglePlaybackControls);
  bindVideoTapGesture(document.querySelector('#cloudPlaybackView .playback-player'), togglePlaybackControls);
  updateDocPanel('home');
});

function updatePowerSaveThreshold(value) {
  const valueEl = document.getElementById('powerSaveThresholdValue');
  const descEl = document.getElementById('powerSaveThresholdDesc');
  if (valueEl) valueEl.textContent = value + '%';
  if (descEl) descEl.textContent = `当前电量低于 ${value}% 时自动进入省电模式`;
}

// ========== CRY SENSITIVITY ==========
function updateCrySensitivity() {
  const levels = ['', '低', '中', '高'];
  const val = document.getElementById('crySensitivity').value;
  const desc = document.getElementById('cryStatusDesc');
  if (desc && val) desc.textContent = '开 · ' + levels[val] + '灵敏度';
}

// ========== SOUND SENSITIVITY ==========
function updateSoundSensitivity() {
  const labels = ['', '低灵敏度', '中灵敏度', '高灵敏度'];
  const val = document.getElementById('soundSensitivity').value;
  const descEl = document.getElementById('soundSensitivityDesc');
  if (descEl && val) descEl.textContent = '当前：' + labels[val];
  const guardDesc = document.getElementById('soundStatusDesc');
  if (guardDesc && val) guardDesc.textContent = '开 · ' + labels[val];
}

function toggleEnvironmentNotice(row) {
  if (row.getAttribute('aria-disabled') === 'true') return;
  const enabled = !row.querySelector('.toggle-switch').classList.contains('on');
  document.querySelectorAll(`[data-alert="${row.dataset.alert}"] .toggle-switch`)
    .forEach(el => el.classList.toggle('on', enabled));
}

function updateEnvironment(key) {
  const page = document.getElementById('page-' + key + '-settings');
  const [low, high] = page.querySelectorAll('input');
  const enabled = page.querySelector('.detection-card .on');
  document.querySelectorAll(`[data-alert="${key}"]`).forEach(row => {
    row.setAttribute('aria-disabled', String(!enabled));
    row.style.opacity = enabled ? '' : '0.5';
    row.style.cursor = enabled ? '' : 'not-allowed';
    if (!enabled) row.querySelector('.toggle-switch').classList.remove('on');
  });
  const unit = page.querySelector('.range-unit').textContent;
  const value = parseFloat(page.querySelector('.current-value-number').textContent);
  const valid = low.checkValidity() && high.checkValidity() && low.valueAsNumber < high.valueAsNumber;
  const outside = value < low.valueAsNumber || value > high.valueAsNumber;
  const status = page.querySelector('.current-value-status');
  status.textContent = !valid ? '请检查范围' : outside ? '超出范围' : '正常';
  status.style.color = valid && !outside ? 'var(--accent-sage)' : '#bd4939';
  document.getElementById(key + 'StatusDesc').textContent = !enabled ? '关' :
    valid ? `开 · ${low.value}-${high.value}${unit}` : '开 · 请检查范围';
}

for (const key of ['temp', 'humidity']) {
  document.querySelectorAll(`#page-${key}-settings input`).forEach(input =>
    input.addEventListener('input', () => updateEnvironment(key)));
}
