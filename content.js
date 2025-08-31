/**
 * =========================
 * Game Settings UI Injection & Logic
 * =========================
 */

// Template za custom game settings
const GAME_SETTINGS_TEMPLATE = `
  <div class="styles_game-settings__aqqUO">
    <!-- Timeout input -->
    <div class="styles_game-setting-container__t_SMV styles_game-length-setting-container__VLKOn">
      <label for="timeoutInput" class="styles_game-setting-label__eXPkD" style="margin-left: 30%; margin-right: -40%;">Display time</label>
      <input type="number" class="styles_select__98ckz" id="timeoutInput" name="timeoutInput" min="0" step="0.1" max="99999999" required style="padding-left: 20px; margin-left: 70%">
    </div>

    <!-- Options -->
    <div class="styles_game-setting-container__t_SMV styles_game-length-setting-container__VLKOn" style="padding-left: 10%;">
      <label id="lblOptions" class="styles_game-setting-label__eXPkD styles_label__iuUda" for="options" style="color: white; font-size:18px;">Options</label>
      <div class="checkbox-container" style="display: flex; flex-direction: column; gap: 10px;">
        <div class="checkbox-item" style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" id="flipped" name="flipped" value="180">
          <p class="styles_game-setting-label__eXPkD" style="margin: 0; color: white; font-size: 16px;">Flipped</p>
        </div>
        <div class="checkbox-item" style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" id="mirrored" name="mirrored" value="-1">
          <p class="styles_game-setting-label__eXPkD" style="margin: 0; color: white; font-size: 16px;">Mirrored</p>
        </div>
        <div class="checkbox-item" style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" id="grayscale" name="grayscale" value="100">
          <p class="styles_game-setting-label__eXPkD" style="margin: 0; color: white; font-size: 16px;">Grayscale</p>
        </div>
      </div>
    </div>

    <!-- Blur slider -->
    <div class="styles_game-setting-container__t_SMV styles_game-length-setting-container__VLKOn">
      <input type="range" id="blurSlider" name="blurSlider" min="0" max="100" step="1" value="0" style="width: 75%; margin-top: 50px;">
    </div>

    <!-- Blur value input -->
    <div class="styles_game-setting-container__t_SMV styles_game-length-setting-container__VLKOn">
      <label id="blurValueLabel" class="styles_game-setting-label__eXPkD" style="margin-left: -200%" for="blurValue">Blur percentage</label>
      <input type="number" id="blurValue" name="blurValue" class="styles_select__98ckz" step="1" placeholder="0" max="100" style="width: 40%; margin-right: 90%;">
    </div>
  </div>
`;

/**
 * =========================
 * Global State
 * =========================
 */
let globalTimeoutValue = 0.5;  // default timeout in seconds
let globalBlurValue = 0;

let timeoutInput, blurSlider, blurValue, grayscale, flipped, mirrored;
let gameSettingsDiv, startGameButton;

let timeoutHandle;
let opacityLocked = false;

/**
 * =========================
 * Utility Functions
 * =========================
 */
function getCanvas() {
  return document.querySelector('.psv-canvas-container');
}

function hideCanvas() {
  const canvas = getCanvas();
  if (canvas) canvas.style.opacity = '0';
  opacityLocked = true;
}

function showCanvas() {
  const canvas = getCanvas();
  if (canvas) canvas.style.opacity = '1';
  opacityLocked = false;
}

/**
 * =========================
 * UI Setup
 * =========================
 */
function injectSettingsUI() {
  if (!gameSettingsDiv || document.getElementById("timeoutInput")) return;

  gameSettingsDiv.insertAdjacentHTML('beforeend', GAME_SETTINGS_TEMPLATE);

  // Cache elements
  timeoutInput = document.getElementById("timeoutInput");
  blurSlider = document.getElementById("blurSlider");
  blurValue = document.getElementById("blurValue");
  grayscale = document.getElementById("grayscale");
  flipped = document.getElementById("flipped");
  mirrored = document.getElementById("mirrored");

  // Set defaults
  timeoutInput.value = globalTimeoutValue;
  blurSlider.value = globalBlurValue;
  blurValue.value = globalBlurValue;

  // Event listeners
  timeoutInput.addEventListener("input", () => {
    globalTimeoutValue = isNaN(timeoutInput.valueAsNumber) ? 0.5 : timeoutInput.valueAsNumber;
  });

  blurValue.addEventListener("input", () => {
    const val = Math.max(0, Math.min(100, blurValue.valueAsNumber || 0));
    blurSlider.value = val;
    blurValue.value = val;
    globalBlurValue = val;
  });

  blurSlider.addEventListener("input", () => {
    blurValue.value = blurSlider.value;
    globalBlurValue = parseInt(blurSlider.value, 10);
  });
}

/**
 * =========================
 * Canvas Effects
 * =========================
 */
function applyCanvasEffects() {
  const canvas = getCanvas();
  if (!canvas) return;

  let filter = `blur(${globalBlurValue}px)`;

  if (grayscale?.checked) {
    filter = "grayscale(100%)";
  }

  canvas.style.filter = filter;

  if (flipped?.checked) {
    canvas.style.transform = "rotateX(180deg)";
  } else if (mirrored?.checked) {
    canvas.style.transform = "rotateY(180deg)";
  } else {
    canvas.style.transform = "none";
  }
}

/**
 * =========================
 * Countdown & Timeout Logic
 * =========================
 */
function handleCountdown() {
  const countdown = document.querySelector('.styles_timer-value__ze4qX');
  const preCountdown = document.querySelector('.styles_countdown__ia_bu');
  const nextMapSP = document.querySelector('.styles_map__teojN');
  const nextMapMP = document.querySelector('.styles_map__IIYLW');

  if (nextMapSP || nextMapMP) {
    clearTimeout(timeoutHandle);
    showCanvas();
    return;
  }

  // Before countdown starts
  if (preCountdown && globalTimeoutValue > 0) {
    showCanvas();
    return;
  }

  // Unlimited time (SP mode without countdown)
  if (!countdown && !nextMapSP && !nextMapMP && !preCountdown && globalTimeoutValue > 0 && !opacityLocked) {
    timeoutHandle = setTimeout(hideCanvas, globalTimeoutValue * 1000);
  }

  // With countdown
  if (countdown && countdown.textContent) {
    const [min, sec] = countdown.textContent.split(':').map(Number);
    const importantMoments = [5, 1]; // minutes
    const importantSeconds = [30, 10];

    if (
      importantMoments.includes(min) ||
      importantSeconds.includes(sec)
    ) {
      showCanvas();
      clearTimeout(timeoutHandle);
      timeoutHandle = setTimeout(hideCanvas, globalTimeoutValue * 1000);
    } else if (!opacityLocked) {
      hideCanvas();
    }
  }
}

/**
 * =========================
 * Main Loop
 * =========================
 */
setInterval(() => {
  gameSettingsDiv = document.querySelector('.styles_game-settings__aqqUO');
  startGameButton = document.querySelector('.styles_start-game-button__Ii5GR');

  if (startGameButton && gameSettingsDiv) {
    injectSettingsUI();
  }

  applyCanvasEffects();
  handleCountdown();
}, 100);
