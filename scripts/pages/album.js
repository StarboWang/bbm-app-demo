/* ==========================================================================
   PAGES/ALBUM.JS
   相册、全屏预览和事件底部浮层交互。
   ========================================================================== */

// ========== ALBUM ==========

function toggleAlbumEdit() {
  albumEditMode = !albumEditMode;
  if (albumEditMode) {
    document.getElementById('albumEditBtn').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  } else {
    albumSelected = [];
    document.querySelectorAll('.album-item.selected').forEach(i => i.classList.remove('selected'));
    document.getElementById('albumSelectBar').classList.remove('visible');
    document.getElementById('albumEditBtn').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
  }
}

// Long press for multi-select
function applyBabySceneThumbnails() {
  const sceneImages = [
    'assets/baby-scenes/sleeping-baby-crib.jpg',
    'assets/baby-scenes/baby-monitor.jpg',
    'assets/baby-scenes/baby-nursery-room.jpg',
    'assets/baby-scenes/baby-crib.jpg',
    'assets/baby-scenes/nursery-room.jpg',
    'assets/baby-scenes/baby-in-crib.jpg'
  ];
  document.querySelectorAll('.album-item-inner').forEach((item, idx) => {
    const src = sceneImages[idx % sceneImages.length];
    item.style.backgroundImage = 'url("' + src + '")';
    const svg = item.querySelector('svg');
    if (svg) svg.style.display = 'none';
  });
  const captureThumbs = [
    document.querySelector('#captureThumb .capture-thumb-inner'),
    document.querySelector('#recordingThumb .capture-thumb-inner')
  ];
  captureThumbs.forEach((item, idx) => {
    if (!item) return;
    item.style.backgroundImage = 'url("' + sceneImages[idx] + '")';
    const svg = item.querySelector('svg');
    if (svg) svg.style.opacity = '0.25';
  });
  const rotatePreview = document.getElementById('rotatePreview');
  if (rotatePreview) {
    rotatePreview.style.backgroundImage = 'url("assets/baby-scenes/sleeping-baby-crib.jpg")';
    rotatePreview.style.backgroundSize = 'cover';
    rotatePreview.style.backgroundPosition = 'center center';
    rotatePreview.style.backgroundRepeat = 'no-repeat';
    const photo = rotatePreview.querySelector('.scene-photo');
    if (photo) photo.style.display = 'none';
  }
  document.querySelectorAll('.nv-compare-preview').forEach((item, idx) => {
    item.style.backgroundImage = 'url("' + sceneImages[idx % sceneImages.length] + '")';
  });
  const nvColorImg = document.getElementById('nvColorImg');
  const nvGrayImg = document.getElementById('nvGrayImg');
  if (nvColorImg) nvColorImg.style.backgroundImage = 'url("assets/baby-scenes/sleeping-baby-crib.jpg")';
  if (nvGrayImg) {
    nvGrayImg.style.backgroundImage = 'url("assets/baby-scenes/baby-in-crib.jpg")';
    nvGrayImg.classList.add('grayscale');
  }
  const fsMedia = document.querySelector('.fs-preview-media');
  if (fsMedia) {
    fsMedia.style.backgroundImage = 'url("assets/baby-scenes/sleeping-baby-crib.jpg")';
    const svg = fsMedia.querySelector('svg');
    if (svg) svg.style.display = 'none';
  }
  const eventSheetImage = document.querySelector('.event-sheet-image');
  if (eventSheetImage) {
    eventSheetImage.style.backgroundImage = 'url("assets/baby-scenes/baby-nursery-room.jpg")';
    const svg = eventSheetImage.querySelector('svg');
    if (svg) svg.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  applyBabySceneThumbnails();
  let pressTimer = null;
  document.querySelectorAll('.album-item').forEach(item => {
    item.addEventListener('mousedown', function(e) {
      if (!albumEditMode) return;
      pressTimer = setTimeout(() => {
        item.classList.toggle('selected');
        updateAlbumSelectBar();
      }, 500);
    });
    item.addEventListener('mouseup', () => { if (pressTimer) clearTimeout(pressTimer); });
    item.addEventListener('mouseleave', () => { if (pressTimer) clearTimeout(pressTimer); });
    // Touch
    item.addEventListener('touchstart', function() {
      if (!albumEditMode) return;
      pressTimer = setTimeout(() => {
        item.classList.toggle('selected');
        updateAlbumSelectBar();
      }, 500);
    });
    item.addEventListener('touchend', () => { if (pressTimer) clearTimeout(pressTimer); });
  });
});

function updateAlbumSelectBar() {
  const selected = document.querySelectorAll('.album-item.selected');
  const bar = document.getElementById('albumSelectBar');
  const count = document.getElementById('albumSelectCount');
  const shareBtn = document.getElementById('albumShareBtn');
  if (selected.length > 0) {
    bar.classList.add('visible');
    count.textContent = '已选 ' + selected.length + ' 项';
    shareBtn.style.display = selected.length === 1 ? 'block' : 'none';
  } else {
    bar.classList.remove('visible');
  }
}

function deleteAlbumSelected() {
  showModal('确认删除', '<p>确认删除已选中的文件吗？此操作不可恢复。</p>', [
    { label: '取消', class: 'modal-btn-secondary' },
    { label: '确认删除', class: 'modal-btn-danger', action: () => {
      document.querySelectorAll('.album-item.selected').forEach(i => i.remove());
      albumSelected = [];
      document.getElementById('albumSelectBar').classList.remove('visible');
      showToast('已删除');
    }}
  ]);
}

function openAlbumPreview(idx) {
  if (albumEditMode) {
    document.querySelectorAll('.album-item')[idx]?.classList.toggle('selected');
    updateAlbumSelectBar();
    return;
  }
  const items = document.querySelectorAll('.album-item');
  const item = items[idx];
  const name = item?.dataset.name || 'image_20260410_224713';
  const isVideo = item?.dataset.type === 'video';
  const media = document.getElementById('albumFsMedia');
  document.getElementById('albumFsFilename').textContent = name;
  if (media) {
    media.innerHTML = isVideo
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/></svg>';
  }
  document.getElementById('albumFsPreview').classList.add('visible');
}

function closeAlbumPreview() {
  document.getElementById('albumFsPreview').classList.remove('visible');
}

// ========== FULLSCREEN PREVIEW (for captures) ==========
function openFsPreview(name, time) {
  document.getElementById('fsPreviewName').textContent = name;
  document.getElementById('fsPreviewTime').textContent = time;
  const media = document.querySelector('.fs-preview-media');
  if (media) {
    const src = name.indexOf('video_') === 0
      ? 'assets/baby-scenes/baby-monitor.jpg'
      : 'assets/baby-scenes/sleeping-baby-crib.jpg';
    media.style.backgroundImage = 'url("' + src + '")';
    const svg = media.querySelector('svg');
    if (svg) svg.style.display = 'none';
  }
  document.getElementById('fullscreenPreview').classList.add('visible');
}
function closeFsPreview() {
  document.getElementById('fullscreenPreview').classList.remove('visible');
}

// ========== EVENT BOTTOM SHEET ==========
function openEventBottomSheet(type, desc, time) {
  document.getElementById('sheetEventType').textContent = type;
  document.getElementById('sheetEventDesc').textContent = desc;
  document.getElementById('sheetEventTime').textContent = time;
  const sheetImage = document.querySelector('.event-sheet-image');
  if (sheetImage) {
    sheetImage.style.backgroundImage = 'url("assets/baby-scenes/baby-nursery-room.jpg")';
    const svg = sheetImage.querySelector('svg');
    if (svg) svg.style.display = 'none';
  }
  document.getElementById('eventSheetBackdrop').classList.add('visible');
  document.getElementById('eventBottomSheet').classList.add('visible');
}
function closeEventBottomSheet() {
  document.getElementById('eventSheetBackdrop').classList.remove('visible');
  document.getElementById('eventBottomSheet').classList.remove('visible');
}

// ========== PLAYBACK PAUSE ==========
function pausePlayback() {
  playbackPaused = true;
  pbPlaying = false;
  const icon = document.getElementById('pbPlayIcon') || document.getElementById('pbPlayIconCloud');
  if (icon) {
    icon.innerHTML = '<polygon points="8 5 19 12 8 19 8 5"/>';
  }
}
