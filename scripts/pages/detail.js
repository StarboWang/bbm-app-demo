/* ==========================================================================
   PAGES/DETAIL.JS
   直播页、快捷控制、安抚音乐和横屏模式交互。
   ========================================================================== */

// ========== DETAIL PAGE ==========
function bindVideoTapGesture(target, onTap) {
  if (!target) return;
  let startX = 0;
  let startY = 0;
  let moved = false;
  const threshold = 10;

  target.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    moved = false;
  });

  target.addEventListener('pointermove', (e) => {
    if (Math.abs(e.clientX - startX) > threshold || Math.abs(e.clientY - startY) > threshold) {
      moved = true;
    }
  });

  target.addEventListener('pointerup', (e) => {
    if (moved) return;
    if (e.target.closest('.quick-action-item, .live-video-control, .capture-thumb, .sleep-wake-btn, .playback-player-actions, .playback-controls')) return;
    onTap();
  });
}


function resetDetailControlsAutoHide() {
  const controls = document.getElementById('detailVideoControls');
  if (!controls) return;
  detailVideoControlsVisible = true;
  controls.classList.remove('hidden');
  if (detailControlsTimer) clearTimeout(detailControlsTimer);
  detailControlsTimer = setTimeout(() => {
    detailVideoControlsVisible = false;
    controls.classList.add('hidden');
    quickActionsVisible = false;
    document.getElementById('quickActionsOverlay')?.classList.remove('visible');
  }, 3000);
}

function toggleQuickActions() {
  const controls = document.getElementById('detailVideoControls');
  if (controls) {
    detailVideoControlsVisible = !detailVideoControlsVisible;
    controls.classList.toggle('hidden', !detailVideoControlsVisible);
  }
  quickActionsVisible = false;
  document.getElementById('quickActionsOverlay')?.classList.remove('visible');
  if (detailVideoControlsVisible) resetDetailControlsAutoHide();
  else if (detailControlsTimer) clearTimeout(detailControlsTimer);
}

function toggleDetailSleep() {
  isDetailSleep = !isDetailSleep;
  const video = document.getElementById('detailVideo');
  const label = document.getElementById('sleepToggleLabel');
  const quickLabel = document.getElementById('quickSleepToggleLabel');
  const control = document.getElementById('detailSleepControl');
  if (isDetailSleep) {
    video.classList.add('sleeping');
    let overlay = document.getElementById('detailSleepOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sleep-overlay';
      overlay.id = 'detailSleepOverlay';
      overlay.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <span>设备已休眠</span>
        <div class="sleep-wake-btn" onclick="event.stopPropagation();wakeDetail()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>
          唤醒设备
        </div>`;
      video.appendChild(overlay);
    }
    overlay.style.display = 'flex';
    if (label) label.textContent = '唤醒';
    if (quickLabel) quickLabel.textContent = '唤醒';
    if (control) control.classList.add('active');
  } else {
    video.classList.remove('sleeping');
    const overlay = document.getElementById('detailSleepOverlay');
    if (overlay) overlay.style.display = 'none';
    if (label) label.textContent = '休眠';
    if (quickLabel) quickLabel.textContent = '休眠';
    if (control) control.classList.remove('active');
  }
  resetDetailControlsAutoHide();
}

function wakeDetail() {
  isDetailSleep = false;
  const video = document.getElementById('detailVideo');
  const overlay = document.getElementById('detailSleepOverlay');
  const label = document.getElementById('sleepToggleLabel');
  const quickLabel = document.getElementById('quickSleepToggleLabel');
  const control = document.getElementById('detailSleepControl');
  video.classList.remove('sleeping');
  if (overlay) overlay.style.display = 'none';
  if (label) label.textContent = '休眠';
  if (quickLabel) quickLabel.textContent = '休眠';
  if (control) control.classList.remove('active');
  resetDetailControlsAutoHide();
}

function toggleDetailSound() {
  isDetailSoundOn = !isDetailSoundOn;
  const label = document.getElementById('detailSoundLabel');
  const quickLabel = document.getElementById('quickDetailSoundLabel');
  const control = document.getElementById('detailSoundControl');
  const onIcon = control?.querySelector('.sound-on-icon');
  const offIcon = control?.querySelector('.sound-off-icon');
  if (label) label.textContent = isDetailSoundOn ? '开启' : '关闭';
  if (quickLabel) quickLabel.textContent = isDetailSoundOn ? '开启' : '关闭';
  if (control) control.classList.toggle('active', isDetailSoundOn);
  if (onIcon) onIcon.style.display = isDetailSoundOn ? '' : 'none';
  if (offIcon) offIcon.style.display = isDetailSoundOn ? 'none' : '';
  resetDetailControlsAutoHide();
}

function cycleDetailQuality() {
  detailQualityIdx = (detailQualityIdx + 1) % detailQualities.length;
  const label = detailQualities[detailQualityIdx];
  const detailLabel = document.getElementById('detailQualityLabel');
  const quickLabel = document.getElementById('quickDetailQualityLabel');
  if (detailLabel) detailLabel.textContent = label;
  if (quickLabel) quickLabel.textContent = label;
  resetDetailControlsAutoHide();
}

// Capture
function toggleCapture() {
  const btn = document.getElementById('captureBtn');
  btn.classList.add('active');
  setTimeout(() => btn.classList.remove('active'), 400);
  // Show thumbnail
  const thumb = document.getElementById('captureThumb');
  thumb.classList.add('visible');
  setTimeout(() => thumb.classList.remove('visible'), 2000);
}

// Recording
function toggleRecording() {
  isRecording = !isRecording;
  const btn = document.getElementById('recordBtn');
  btn.classList.toggle('active', isRecording);
  btn.querySelector('span').textContent = isRecording ? '录制中' : '录像';
  if (!isRecording) {
    const thumb = document.getElementById('recordingThumb');
    thumb.classList.add('visible');
    setTimeout(() => thumb.classList.remove('visible'), 2000);
  }
}

// Talk
function toggleTalk() {
  isTalking = !isTalking;
  const talkBtn = document.getElementById('talkBtn');
  talkBtn.classList.toggle('talking', isTalking);
  talkBtn.querySelector('span').textContent = isTalking ? '通话中...' : '对讲';
}

// PTZ
function togglePTZ() {
  const panel = document.getElementById('ptzPanel');
  const btn = document.getElementById('ptzToggleBtn');
  const isOpen = panel.classList.toggle('open');
  btn.classList.toggle('active', isOpen);
}

function selectPreset(el) {
  document.querySelectorAll('.preset-item').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  showToast('已切换到预设位置');
}

// More menu
function toggleMoreMenu() {
  const menu = document.getElementById('moreMenu');
  const btn = document.getElementById('moreToggleBtn');
  const isOpen = menu.classList.toggle('open');
  btn.classList.toggle('active', isOpen);
  document.getElementById('ptzPanel').classList.remove('open');
  document.getElementById('ptzToggleBtn').classList.remove('active');
}

function toggleIconExpand(id) {
  const item = document.getElementById(id);
  const wasExpanded = item.classList.contains('expanded');
  document.querySelectorAll('.icon-fn-item.expanded').forEach(i => i.classList.remove('expanded'));
  if (!wasExpanded) item.classList.add('expanded');
}

function toggleFaceZoom(el) {
  faceZoomOn = !faceZoomOn;
  el.classList.toggle('active', faceZoomOn);
  showToast(faceZoomOn ? '人脸放大已开启' : '人脸放大已关闭');
}

function cycleNightVision(el) {
  nvModeIdx = (nvModeIdx + 1) % nvModes.length;
  const badge = document.getElementById('nvBadge');
  if (badge) badge.textContent = nvLabels[nvModes[nvModeIdx]];
}

// Soothe music
function toggleSoothePlay() {
  isSoothePlaying = !isSoothePlaying;
  const btn = document.getElementById('soothePlayBtn');
  btn.classList.toggle('playing', isSoothePlaying);
}

function togglePlayMode() {
  const icon = document.getElementById('soothePlayModeIcon');
  if (currentPlayMode === 'all') {
    currentPlayMode = 'single';
    icon.title = '单曲循环';
    setPlayMode('single');
  } else {
    currentPlayMode = 'all';
    icon.title = '全部循环';
    setPlayMode('all');
  }
}

function toggleSootheDetail() {
  sootheDetailOpen = !sootheDetailOpen;
  document.getElementById('sootheDetailPanel').classList.toggle('open', sootheDetailOpen);
}

function selectTrack(el) {
  el.closest('.soothe-track-list').querySelectorAll('.soothe-track').forEach(t => t.classList.remove('playing'));
  el.classList.add('playing');
  const name = el.querySelector('.soothe-track-name').textContent;
  document.getElementById('sootheNowPlaying').textContent = name;
  document.querySelector('.soothe-now-title').textContent = name;
}

function updateSootheVolume(val) { document.getElementById('sootheVolumeVal').textContent = val + '%'; }

function setPlayMode(mode) {
  currentPlayMode = mode;
  document.getElementById('allLoopBtn').classList.toggle('active', mode === 'all');
  document.getElementById('singleLoopBtn').classList.toggle('active', mode === 'single');
}


// ========== LANDSCAPE FULLSCREEN ==========

function enterLandscapeDetail() {
  landscapeMode = 'detail';
  const fs = document.getElementById('landscapeFullscreen');
  fs.classList.add('visible', 'simulated-landscape');
  document.getElementById('landscapePTZ').style.display = 'block';
  document.getElementById('landscapeTimeline').style.display = 'none';
  startLandscapeTimer();
}

function enterLandscapePlayback() {
  landscapeMode = 'playback';
  const fs = document.getElementById('landscapeFullscreen');
  fs.classList.add('visible', 'simulated-landscape');
  document.getElementById('landscapePTZ').style.display = 'none';
  document.getElementById('landscapeTimeline').style.display = 'block';
  startLandscapeTimer();
}

function exitLandscape() {
  document.getElementById('landscapeFullscreen').classList.remove('visible', 'simulated-landscape');
  if (landscapeControlsTimer) clearTimeout(landscapeControlsTimer);
}

function toggleLandscapeControls() {
  landscapeControlsVisible = !landscapeControlsVisible;
  document.getElementById('landscapeActions').classList.toggle('hidden', !landscapeControlsVisible);
  document.getElementById('landscapeTimeline').classList.toggle('hidden', !landscapeControlsVisible);
  if (landscapeControlsVisible) startLandscapeTimer();
}

function startLandscapeTimer() {
  if (landscapeControlsTimer) clearTimeout(landscapeControlsTimer);
  landscapeControlsVisible = true;
  landscapeControlsTimer = setTimeout(() => {
    landscapeControlsVisible = false;
    document.getElementById('landscapeActions').classList.add('hidden');
    document.getElementById('landscapeTimeline').classList.add('hidden');
  }, 3000);
}

function toggleLandscapeMute() {
  isLandscapeMuted = !isLandscapeMuted;
  document.getElementById('landMuteLabel').textContent = isLandscapeMuted ? '已静音' : '静音';
  document.getElementById('landMuteBtn').classList.toggle('active', isLandscapeMuted);
}

function cycleLandscapeQuality() {
  landscapeQualityIdx = (landscapeQualityIdx + 1) % landscapeQualities.length;
  document.getElementById('landQualityLabel').textContent = landscapeQualities[landscapeQualityIdx];
}

function landscapeCapture() { showToast('已抓拍'); }
function landscapeRecord() {
  isLandscapeRecording = !isLandscapeRecording;
  document.getElementById('landRecordLabel').textContent = isLandscapeRecording ? '录制中' : '录像';
  document.getElementById('landRecordBtn').classList.toggle('active', isLandscapeRecording);
}

function toggleLandscapeTalk() {
  isLandscapeTalking = !isLandscapeTalking;
  document.getElementById('landTalkLabel').textContent = isLandscapeTalking ? '通话中...' : '对讲';
  document.getElementById('landTalkBtn').classList.toggle('active', isLandscapeTalking);
}

// Landscape click to toggle controls
document.getElementById('landscapeVideo').addEventListener('click', function(e) {
  if (e.target.closest('.landscape-back') || e.target.closest('.landscape-action-item') || e.target.closest('.landscape-ptz-btn') || e.target.closest('.landscape-ptz-pad')) return;
  toggleLandscapeControls();
});
