/* ==========================================================================
   PAGES/HOME.JS
   首页 / 设备卡片 / 离线演示交互。
   ========================================================================== */

// ========== HOME PAGE ==========
// Card controls visibility
function startCardLoad(cardId) {
  const centerPlay = document.getElementById(cardId + 'CenterPlay');
  const loading = document.getElementById(cardId + 'Loading');
  const controls = document.getElementById(cardId + 'Controls');
  const enterBtn = document.getElementById(cardId + 'EnterBtn');
  const battery = document.getElementById(cardId + 'Battery');
  if (centerPlay) centerPlay.style.display = 'none';
  if (loading) loading.classList.add('visible');
  if (enterBtn) enterBtn.classList.add('hidden');
  setTimeout(() => {
    if (loading) loading.classList.remove('visible');
    if (controls) controls.style.display = 'flex';
    if (enterBtn) enterBtn.classList.remove('hidden');
    if (battery) battery.style.display = 'flex';
    cardStates[cardId].playing = true;
    cardStates[cardId].controlsVisible = true;
    startControlsTimer(cardId);
  }, 3000);
}

function toggleCardControls(cardId) {
  const state = cardStates[cardId];
  if (!state.playing) { startCardLoad(cardId); return; }
  state.controlsVisible = !state.controlsVisible;
  const controls = document.getElementById(cardId + 'Controls');
  const enterBtn = document.getElementById(cardId + 'EnterBtn');
  if (controls) controls.classList.toggle('hidden', !state.controlsVisible);
  if (controls) controls.style.display = state.controlsVisible ? 'flex' : 'none';
  if (enterBtn) enterBtn.classList.toggle('hidden', !state.controlsVisible);
  if (state.controlsVisible) startControlsTimer(cardId);
}

function toggleCardPlayPause(cardId) {
  const state = cardStates[cardId];
  state.playing = !state.playing;
  const btn = document.getElementById(cardId + 'PlayPause');
  const battery = document.getElementById(cardId + 'Battery');
  if (btn) {
    btn.innerHTML = state.playing
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5"/></svg>';
  }
  if (battery) battery.style.display = state.playing ? 'flex' : 'none';
}

function startControlsTimer(cardId) {
  const state = cardStates[cardId];
  if (state.controlsTimer) clearTimeout(state.controlsTimer);
  state.controlsTimer = setTimeout(() => {
    state.controlsVisible = false;
    const controls = document.getElementById(cardId + 'Controls');
    const enterBtn = document.getElementById(cardId + 'EnterBtn');
    const battery = document.getElementById(cardId + 'Battery');
    if (controls) { controls.style.display = 'none'; controls.classList.add('hidden'); }
    if (enterBtn) enterBtn.classList.add('hidden');
    if (battery) battery.style.display = 'none';
  }, 3000);
}

function wakeDevice() {
  const sleepLoading = document.getElementById('sleepLoading');
  const sleepCenter = document.getElementById('sleepCenter');
  const sleepControls = document.getElementById('sleepControls');
  const sleepBattery = document.getElementById('sleepBattery');
  if (sleepCenter) sleepCenter.style.display = 'none';
  if (sleepControls) sleepControls.style.display = 'none';
  if (sleepLoading) sleepLoading.classList.add('visible');
  setTimeout(() => {
    if (sleepLoading) sleepLoading.classList.remove('visible');
    const bg = document.getElementById('sleepBg');
    if (bg) bg.style.backgroundImage = 'url("assets/baby-scenes/sleeping-baby-crib.jpg")';
    if (sleepControls) {
      sleepControls.style.display = 'flex';
      sleepControls.innerHTML = `
        <div class="preview-ctrl-btn" onclick="event.stopPropagation()" title="声音"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg></div>
        <div class="preview-ctrl-btn" id="sleepPlayPause" onclick="event.stopPropagation();toggleCardPlayPause('sleep')"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg></div>
        <div class="preview-ctrl-btn" onclick="event.stopPropagation();enterLandscapeDetail()" title="全屏"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg></div>`;
    }
    if (sleepBattery) sleepBattery.style.display = 'flex';
    const topBar = document.getElementById('sleepTopBar');
    if (topBar) {
      topBar.innerHTML = `<div class="preview-status"><div class="dot"></div></div>
        <div class="preview-enter-btn" id="sleepEnterBtn" onclick="event.stopPropagation();switchPage('detail')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg></div>`;
    }
    cardStates.sleep.playing = true;
    cardStates.sleep.controlsVisible = true;
  }, 3000);
}


// ========== OFFLINE DEVICE DEMO ==========
function toggleDeviceOffline() {
  deviceIsOffline = !deviceIsOffline;
  const video = document.getElementById('detailVideo');
  const overlay = document.getElementById('detailOfflineOverlay');
  if (video) video.classList.toggle('offline', deviceIsOffline);
  if (overlay) overlay.classList.toggle('visible', deviceIsOffline);

  // Detail page buttons
  const offlineElements = [
    'captureBtn', 'recordBtn', 'talkBtn', 'ptzToggleBtn', 'moreToggleBtn',
    'detailSleepControl', 'detailSoundControl', 'qualityControl', 'fullscreenBtn',
    'faceZoomOption', 'nightVisionOption', 'sootheMusicWrapper',
    'quickSleepBtn', 'quickSoundBtn', 'quickQualityBtn', 'quickFullscreenBtn',
    // Settings page - function settings all disabled
    'settingsAiGuardItem', 'settingsFeatureItem',
    'displaySettingsItem', 'pipSettingsItem', 'ptzCalibrationItem', 'indicatorLightItem', 'cameraVolumeCard',
    'storageSettingsItem', 'batterySettingsItem',
    'firmwareItem', 'shareItem', 'rebootItem'
  ];
  offlineElements.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('disabled-offline', deviceIsOffline);
  });

  // Playback offline mask
  const playbackMask = document.getElementById('playbackOfflineMask');
  if (playbackMask) playbackMask.classList.toggle('visible', deviceIsOffline);

  // Event list click behavior: offline → preview image only
  const eventCards = document.querySelectorAll('#eventList .event-card, .playback-event-card');
  eventCards.forEach(card => {
    if (deviceIsOffline) {
      card.dataset._origOnclick = card.getAttribute('onclick') || '';
      const type = card.querySelector('.event-type')?.textContent || '事件';
      const desc = card.querySelector('.event-desc')?.textContent || '';
      const time = card.querySelector('.event-time')?.textContent || '';
      card.setAttribute('onclick', "openEventBottomSheet('" + type + "', '" + desc + "', '" + time + "')");
    } else if (card.dataset._origOnclick) {
      card.setAttribute('onclick', card.dataset._origOnclick);
      delete card.dataset._origOnclick;
    }
  });

  // "查看全部" offline → cloud storage
  const viewAll = document.querySelector('.events-view-all');
  if (viewAll) {
    if (deviceIsOffline) {
      viewAll.dataset._origOnclick = viewAll.getAttribute('onclick') || '';
      viewAll.setAttribute('onclick', "switchPage('cloud-storage')");
    } else if (viewAll.dataset._origOnclick) {
      viewAll.setAttribute('onclick', viewAll.dataset._origOnclick);
      delete viewAll.dataset._origOnclick;
    }
  }

  showToast(deviceIsOffline ? '设备已切换为离线状态' : '设备已恢复在线');
}
