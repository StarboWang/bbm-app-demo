/* ==========================================================================
   STATE.JS
   全局可变状态变量集中声明。
   ========================================================================== */

let alertBannerTimer = null;

const cardStates = {
  main: { playing: false, controlsVisible: false, timer: null },
  sleep: { playing: false, controlsVisible: false, timer: null }
};

let quickActionsVisible = false;
let detailVideoControlsVisible = true;
let detailControlsTimer = null;
let isDetailSleep = false;
let isDetailSoundOn = true;
let detailQualityIdx = 0;
let captureFlashTimeout = null;
let isRecording = false;
let isTalking = false;
let faceZoomOn = false;
let nvModeIdx = 0;
let isSoothePlaying = false;
let currentPlayMode = 'all';
let sootheDetailOpen = false;

let landscapeMode = 'detail'; // 'detail' or 'playback'
let landscapeControlsTimer = null;
let landscapeControlsVisible = true;
let isLandscapeTalking = false;
let isLandscapeRecording = false;
let isLandscapeMuted = false;
let landscapeQualityIdx = 0;

let pbPlaying = false;
let speedIdx = 0;
let playbackControlsVisible = true;
let playbackPaused = false;

let albumEditMode = false;
let albumSelected = [];

let screenFlipped = false;
let currentRotateMode = 'normal';
let currentNvMode = 'auto';
let recInterval = null;
let recSeconds = 0;
let deviceIsOffline = false;

const aiGuardDetectionState = {
  motion: true, cry: true, sound: false, presence: false,
  zone: false, temp: true, humidity: true, face: false
};
