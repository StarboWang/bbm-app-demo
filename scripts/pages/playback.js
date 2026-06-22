/* ==========================================================================
   PAGES/PLAYBACK.JS
   回放页、时间轴和回放控制交互。
   ========================================================================== */

// ========== PLAYBACK ==========
function switchPlaybackView(type, el) {
  document.querySelectorAll('.storage-opt').forEach(o => o.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('sdPlaybackView').style.display = type === 'sd' ? 'block' : 'none';
  document.getElementById('cloudPlaybackView').style.display = type === 'cloud' ? 'block' : 'none';
  playbackControlsVisible = true;
  syncPlaybackChrome();
}

function togglePlaybackPlayPause() {
  pbPlaying = !pbPlaying;
  const iconMarkup = pbPlaying
    ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16">'
    : '<polygon points="8 5 19 12 8 19 8 5"/>';
  document.querySelectorAll('#pbPlayIcon, #pbPlayIconCloud').forEach(el => {
    if (el) el.innerHTML = iconMarkup;
  });
}

function cyclePlaybackSpeed() {
  speedIdx = (speedIdx + 1) % speeds.length;
  document.querySelectorAll('#pbSpeedBtn, #pbSpeedBtnCloud').forEach(el => {
    if (el) el.textContent = speeds[speedIdx];
  });
}

function syncPlaybackChrome() {
  const activeView = document.getElementById('sdPlaybackView').style.display !== 'none'
    ? document.getElementById('sdPlaybackView')
    : document.getElementById('cloudPlaybackView');
  if (!activeView) return;
  const controls = activeView.querySelector('.playback-controls');
  const actions = activeView.querySelector('.playback-player-actions');
  if (controls) controls.classList.toggle('hidden', !playbackControlsVisible);
  if (actions) actions.classList.toggle('hidden', !playbackControlsVisible);
}

function togglePlaybackControls() {
  playbackControlsVisible = !playbackControlsVisible;
  syncPlaybackChrome();
}

function updateTimelineHint() {
  showToast('请用双指捏合缩放时间轴');
}

function selectDate(el) {
  document.querySelectorAll('.date-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
}

function showDeleteFragmentModal(source) {
  const title = source === 'sd' ? '删除 SD 卡录像' : '删除云端录像';
  const timeRange = '14:23 - 14:35';
  const body = source === 'sd'
    ? '确认删除该段 SD 卡录像吗？时间段：' + timeRange + '。删除后将从设备存储卡中移除，且无法恢复。'
    : '确认删除该段云端录像吗？时间段：' + timeRange + '。删除后将从云端存储中移除，且无法恢复。';
  showModal(title, '<p>' + body + '</p><p style="font-size:12px;color:var(--text-tertiary);margin-top:8px">删除视频后将同步删除关联的智能看护事件记录。</p>', [
    { label: '取消', class: 'modal-btn-secondary' },
    { label: '确认删除', class: 'modal-btn-danger', action: () => { pausePlayback(); showToast('已删除'); } }
  ]);
}

// ========== PLAYBACK DOWNLOAD / SHARE ==========
let dlState = { timer: null, progress: 0, attempt: 0, thenShare: false, failAt: 55 };

function showDownloadOverlay(thenShare) {
  dlState.thenShare = !!thenShare;
  dlState.progress = 0;
  dlState.attempt = 0;
  updateDownloadProgress(0);
  setDownloadState('downloading');
  document.getElementById('downloadOverlay').classList.add('visible');
  runDownloadProgress();
}

function runDownloadProgress() {
  clearInterval(dlState.timer);
  const willFail = dlState.attempt === 0;
  const target = willFail ? dlState.failAt : 100;
  dlState.timer = setInterval(() => {
    dlState.progress = Math.min(target, dlState.progress + 2);
    updateDownloadProgress(dlState.progress);
    if (dlState.progress >= target) {
      clearInterval(dlState.timer);
      dlState.timer = null;
      setTimeout(() => setDownloadState(willFail ? 'failed' : 'success'), 250);
      if (!willFail) setTimeout(finishDownload, 850);
    }
  }, 60);
}

function retryDownload() {
  dlState.attempt += 1;
  dlState.progress = 0;
  updateDownloadProgress(0);
  setDownloadState('downloading');
  runDownloadProgress();
}

function updateDownloadProgress(pct) {
  const fill = document.getElementById('dlProgressBar');
  const text = document.getElementById('dlProgressPct');
  if (fill) fill.style.width = pct + '%';
  if (text) text.textContent = Math.round(pct) + '%';
}

function setDownloadState(state) {
  const overlay = document.getElementById('downloadOverlay');
  if (!overlay) return;
  overlay.classList.remove('state-downloading', 'state-failed', 'state-success');
  overlay.classList.add('state-' + state);
}

function finishDownload() {
  closeDownloadOverlay();
  if (dlState.thenShare) triggerSystemShare();
  else showToast('已保存到相册');
}

function closeDownloadOverlay() {
  if (dlState.timer) { clearInterval(dlState.timer); dlState.timer = null; }
  document.getElementById('downloadOverlay').classList.remove('visible');
}

function triggerSystemShare() {
  if (navigator.share) {
    navigator.share({ title: 'BBM 看护回放', text: '分享一段回放视频' }).catch(() => showToast('已取消分享'));
  } else {
    showToast('已调起系统分享');
  }
}
