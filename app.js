(() => {
  'use strict';

  const STORAGE_KEY = 'fogway_settings_v1';

  const PRESETS = {
    lightFog: {
      label: 'Light Fog',
      mode: 0, // standard enhance
      dehaze: 42,
      hazeOmega: 0.42,
      maxContrastGain: 3.5,
      flattenBrightness: 10,
      exposure: 0.05,
      gamma: 1.05,
      contrast: 122,
      brightness: 104,
      shadowLift: 18,
      sharpness: 38,
      saturation: 112,
      warmth: 8,
      temporalDenoise: 15,
      spatialDenoise: 12,
      laneEdgeHighlight: 0,
      monochrome: 0,
      cartoonMode: 0,
      cartoonLevels: 6,
      cartoonOutline: 85,
      cartoonSmoothing: 45
    },
    denseFog: {
      label: 'Dense Fog',
      mode: 0,
      dehaze: 80,
      hazeOmega: 0.80,
      maxContrastGain: 5.5,
      flattenBrightness: 24,
      exposure: 0.12,
      gamma: 1.12,
      contrast: 152,
      brightness: 108,
      shadowLift: 28,
      sharpness: 68,
      saturation: 118,
      warmth: 16,
      temporalDenoise: 25,
      spatialDenoise: 20,
      laneEdgeHighlight: 15,
      monochrome: 0,
      cartoonMode: 0,
      cartoonLevels: 6,
      cartoonOutline: 85,
      cartoonSmoothing: 45
    },
    laneAssist: {
      label: 'Lane Assist',
      mode: 1, // lane highlight preset
      dehaze: 55,
      hazeOmega: 0.55,
      maxContrastGain: 4.5,
      flattenBrightness: 18,
      exposure: 0.05,
      gamma: 1.08,
      contrast: 140,
      brightness: 105,
      shadowLift: 22,
      sharpness: 55,
      saturation: 95,
      warmth: 4,
      temporalDenoise: 20,
      spatialDenoise: 18,
      laneEdgeHighlight: 85,
      monochrome: 0,
      cartoonMode: 0,
      cartoonLevels: 6,
      cartoonOutline: 85,
      cartoonSmoothing: 45
    },
    nightBoost: {
      label: 'Night Boost',
      mode: 2, // night boost mode
      dehaze: 15,
      hazeOmega: 0.15,
      maxContrastGain: 2.8,
      flattenBrightness: 30,
      exposure: 0.45,
      gamma: 1.38,
      contrast: 124,
      brightness: 138,
      shadowLift: 68,
      sharpness: 34,
      saturation: 92,
      warmth: -4,
      temporalDenoise: 55,
      spatialDenoise: 42,
      laneEdgeHighlight: 10,
      monochrome: 0,
      cartoonMode: 0,
      cartoonLevels: 6,
      cartoonOutline: 85,
      cartoonSmoothing: 45
    },
    cartoon: {
      label: 'Cartoon',
      mode: 3, // cel-shaded preset
      dehaze: 25,
      hazeOmega: 0.25,
      maxContrastGain: 3.5,
      flattenBrightness: 12,
      exposure: 0.08,
      gamma: 1.05,
      contrast: 130,
      brightness: 110,
      shadowLift: 20,
      sharpness: 60,
      saturation: 145,
      warmth: 0,
      temporalDenoise: 20,
      spatialDenoise: 30,
      laneEdgeHighlight: 0,
      monochrome: 0,
      cartoonMode: 1,
      cartoonLevels: 6,
      cartoonOutline: 92,
      cartoonSmoothing: 65
    },
    off: {
      label: 'Off',
      mode: 0,
      dehaze: 0,
      hazeOmega: 0,
      maxContrastGain: 1.0,
      flattenBrightness: 0,
      exposure: 0,
      gamma: 1.0,
      contrast: 100,
      brightness: 100,
      shadowLift: 0,
      sharpness: 0,
      saturation: 100,
      warmth: 0,
      temporalDenoise: 0,
      spatialDenoise: 0,
      laneEdgeHighlight: 0,
      monochrome: 0,
      cartoonMode: 0,
      cartoonLevels: 6,
      cartoonOutline: 0,
      cartoonSmoothing: 0
    }
  };

  const SLIDER_KEYS = [
    'hazeOmega',
    'maxContrastGain',
    'dehaze',
    'flattenBrightness',
    'sharpness',
    'exposure',
    'gamma',
    'contrast',
    'brightness',
    'shadowLift',
    'saturation',
    'warmth',
    'temporalDenoise',
    'spatialDenoise',
    'laneEdgeHighlight',
    'cartoonLevels',
    'cartoonOutline',
    'cartoonSmoothing'
  ];

  const TOGGLE_KEYS = ['monochrome', 'cartoonMode'];

  // Default persisted state
  const defaultState = {
    preset: 'lightFog',
    params: { ...PRESETS.lightFog },
    compare: false,
    split: 0.5,
    tuneOpen: false
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      const presetKey = PRESETS[parsed.preset] ? parsed.preset : defaultState.preset;
      const basePreset = PRESETS[presetKey];
      const params = {
        mode: basePreset.mode,
        dehaze: clampNum(parsed.params?.dehaze, 0, 100, basePreset.dehaze),
        hazeOmega: clampNum(parsed.params?.hazeOmega, 0, 1, basePreset.hazeOmega),
        maxContrastGain: clampNum(parsed.params?.maxContrastGain, 1, 10, basePreset.maxContrastGain),
        flattenBrightness: clampNum(parsed.params?.flattenBrightness, 0, 100, basePreset.flattenBrightness),
        exposure: clampNum(parsed.params?.exposure, -2, 2, basePreset.exposure),
        gamma: clampNum(parsed.params?.gamma, 0.4, 2.5, basePreset.gamma),
        contrast: clampNum(parsed.params?.contrast, 60, 220, basePreset.contrast),
        brightness: clampNum(parsed.params?.brightness, 60, 220, basePreset.brightness),
        shadowLift: clampNum(parsed.params?.shadowLift, 0, 100, basePreset.shadowLift),
        sharpness: clampNum(parsed.params?.sharpness, 0, 100, basePreset.sharpness),
        saturation: clampNum(parsed.params?.saturation, 0, 200, basePreset.saturation),
        warmth: clampNum(parsed.params?.warmth, -50, 50, basePreset.warmth),
        temporalDenoise: clampNum(parsed.params?.temporalDenoise, 0, 100, basePreset.temporalDenoise),
        spatialDenoise: clampNum(parsed.params?.spatialDenoise, 0, 100, basePreset.spatialDenoise),
        laneEdgeHighlight: clampNum(parsed.params?.laneEdgeHighlight, 0, 100, basePreset.laneEdgeHighlight),
        monochrome: parsed.params?.monochrome ? 1 : 0,
        cartoonMode: parsed.params?.cartoonMode !== undefined ? (parsed.params.cartoonMode ? 1 : 0) : basePreset.cartoonMode,
        cartoonLevels: clampNum(parsed.params?.cartoonLevels, 1, 10, basePreset.cartoonLevels),
        cartoonOutline: clampNum(parsed.params?.cartoonOutline, 0, 100, basePreset.cartoonOutline),
        cartoonSmoothing: clampNum(parsed.params?.cartoonSmoothing, 0, 100, basePreset.cartoonSmoothing)
      };
      return {
        preset: presetKey,
        params,
        compare: Boolean(parsed.compare),
        split: clampNum(parsed.split, 0.02, 0.98, 0.5),
        tuneOpen: Boolean(parsed.tuneOpen)
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          preset: state.preset,
          params: state.params,
          compare: state.compare,
          split: state.split,
          tuneOpen: state.tuneOpen
        })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function clampNum(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  // DOM references
  const canvas = document.getElementById('glCanvas');
  const video = document.getElementById('cameraVideo');
  const photoInput = document.getElementById('photoInput');
  const startScreen = document.getElementById('startScreen');
  const contextWarning = document.getElementById('contextWarning');
  const startCameraBtn = document.getElementById('startCameraBtn');
  const startPhotoBtn = document.getElementById('startPhotoBtn');
  const startDemoBtn = document.getElementById('startDemoBtn');

  const appEl = document.getElementById('app');
  const topBar = document.getElementById('topBar');
  const bottomDock = document.getElementById('bottomDock');
  const sourceBadge = document.getElementById('sourceBadge');
  const sourceLabel = document.getElementById('sourceLabel');
  const wakeBadge = document.getElementById('wakeBadge');
  const switchSourceBtn = document.getElementById('switchSourceBtn');
  const cameraToggleBtn = document.getElementById('cameraToggleBtn');
  const compareBtn = document.getElementById('compareBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const fullscreenIconEnter = document.getElementById('fullscreenIconEnter');
  const fullscreenIconExit = document.getElementById('fullscreenIconExit');
  const tuneToggleBtn = document.getElementById('tuneToggleBtn');
  const tunePanel = document.getElementById('tunePanel');
  const closeTuneBtn = document.getElementById('closeTuneBtn');
  const resetTuneBtn = document.getElementById('resetTuneBtn');
  const cartoonControlsGroup = document.getElementById('cartoonControlsGroup');
  const compareOverlay = document.getElementById('compareOverlay');
  const splitHandle = document.getElementById('splitHandle');
  const toastEl = document.getElementById('toast');
  const presetButtons = Array.from(document.querySelectorAll('.preset-chip'));
  const toggleButtons = Array.from(document.querySelectorAll('.seg-btn'));

  // App runtime state
  const state = loadState();
  let activeSource = 'none'; // 'none' | 'camera' | 'photo' | 'demo'
  let mediaStream = null;
  let loadedImage = null;
  let demoCanvas = null;
  let sourceWidth = 1280;
  let sourceHeight = 720;
  let hudHidden = false;
  let rafId = 0;
  let wakeLock = null;
  let toastTimer = null;
  let isDraggingSplit = false;
  let pointerDownInfo = null;

  // WebGL state
  let gl = null;
  let glProgram = null;
  let glTexture = null;
  let glUniforms = null;
  let temporalProgram = null;
  let temporalUniforms = null;
  let tempFbos = [null, null];
  let tempTexs = [null, null];
  let tempReadIdx = 0;
  let tempFboWidth = 0;
  let tempFboHeight = 0;
  let temporalEnabled = false;
  let resetTemporalHistory = true;
  let use2DFallback = false;
  let ctx2d = null;
  let needsTextureUpload = false;

  // Check HTTPS / localhost warning early
  function checkSecureContext() {
    const isLocalhost =
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1' ||
      location.hostname === '::1';
    if (!window.isSecureContext && !isLocalhost) {
      showWarning(
        'Camera access on phones requires HTTPS (or localhost). Open this page over HTTPS, or use "Test with Photo" below.'
      );
    }
  }

  function showWarning(message) {
    contextWarning.textContent = message;
    contextWarning.classList.remove('hidden');
  }

  function clearWarning() {
    contextWarning.classList.add('hidden');
    contextWarning.textContent = '';
  }

  function showToast(message, duration = 2200) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, duration);
  }

  // ---------- WebGL Processor ----------
  const VERTEX_SHADER = `
    attribute vec2 aPos;
    varying vec2 vScreenUv;
    void main() {
      vScreenUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const TEMPORAL_FRAGMENT_SHADER = `
    precision mediump float;
    varying vec2 vScreenUv;

    uniform sampler2D uRawTex;
    uniform sampler2D uPrevTex;
    uniform vec2 uCoverScale;
    uniform float uTemporalDenoise;
    uniform float uResetHistory;

    vec2 coverUv(vec2 uv) {
      vec2 flipped = vec2(uv.x, 1.0 - uv.y);
      return (flipped - 0.5) * uCoverScale + 0.5;
    }

    void main() {
      vec3 curr = texture2D(uRawTex, clamp(coverUv(vScreenUv), 0.0, 1.0)).rgb;
      if (uTemporalDenoise <= 0.001 || uResetHistory > 0.5) {
        gl_FragColor = vec4(curr, 1.0);
        return;
      }

      vec3 prev = texture2D(uPrevTex, vScreenUv).rgb;
      float diff = length(curr - prev);
      // Motion-adaptive temporal blend to suppress flicker/noise without heavy ghosting
      float motionGuard = smoothstep(0.06, 0.28, diff);
      float keepPrev = mix(0.0, 0.88, uTemporalDenoise) * (1.0 - motionGuard);
      gl_FragColor = vec4(mix(curr, prev, keepPrev), 1.0);
    }
  `;

  const FRAGMENT_SHADER = `
    precision mediump float;
    varying vec2 vScreenUv;

    uniform sampler2D uTex;
    uniform sampler2D uRawTex;
    uniform vec2 uTexelSize;
    uniform vec2 uCoverScale;
    uniform float uUseScreenTex;
    uniform int uMode;
    uniform float uDehaze;
    uniform float uHazeOmega;
    uniform float uMaxContrastGain;
    uniform float uFlattenBrightness;
    uniform float uExposure;
    uniform float uGamma;
    uniform float uContrast;
    uniform float uBrightness;
    uniform float uShadowLift;
    uniform float uSharpness;
    uniform float uSaturation;
    uniform float uWarmth;
    uniform float uSpatialDenoise;
    uniform float uLaneEdgeHighlight;
    uniform float uMonochrome;
    uniform float uCartoonMode;
    uniform float uCartoonLevels;
    uniform float uCartoonOutline;
    uniform float uCartoonSmoothing;
    uniform float uCompare;
    uniform float uSplit;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    vec2 coverUv(vec2 uv) {
      // Flip Y so video/image textures orient right-side up
      vec2 flipped = vec2(uv.x, 1.0 - uv.y);
      return (flipped - 0.5) * uCoverScale + 0.5;
    }

    vec2 sampleUv(vec2 screenUv) {
      return (uUseScreenTex > 0.5) ? screenUv : coverUv(screenUv);
    }

    vec3 bilateralTap(vec2 uv, vec2 offset, float centerLum, float spatialW, float invSigma2, inout float wSum) {
      vec3 s = texture2D(uTex, clamp(uv + offset, 0.0, 1.0)).rgb;
      float dl = luma(s) - centerLum;
      float w = spatialW * exp(-(dl * dl) * invSigma2);
      wSum += w;
      return s * w;
    }

    vec3 bilateralSmooth(vec2 uv, vec2 stepSize, float strength, float sigma) {
      vec3 center = texture2D(uTex, clamp(uv, 0.0, 1.0)).rgb;
      if (strength <= 0.001) return center;
      float centerLum = luma(center);
      float invSigma2 = 1.0 / max(2.0 * sigma * sigma, 0.0005);
      float wSum = 1.0;
      vec3 sum = center;

      sum += bilateralTap(uv, vec2(-stepSize.x, 0.0), centerLum, 0.75, invSigma2, wSum);
      sum += bilateralTap(uv, vec2( stepSize.x, 0.0), centerLum, 0.75, invSigma2, wSum);
      sum += bilateralTap(uv, vec2(0.0, -stepSize.y), centerLum, 0.75, invSigma2, wSum);
      sum += bilateralTap(uv, vec2(0.0,  stepSize.y), centerLum, 0.75, invSigma2, wSum);
      sum += bilateralTap(uv, vec2(-stepSize.x, -stepSize.y), centerLum, 0.45, invSigma2, wSum);
      sum += bilateralTap(uv, vec2( stepSize.x, -stepSize.y), centerLum, 0.45, invSigma2, wSum);
      sum += bilateralTap(uv, vec2(-stepSize.x,  stepSize.y), centerLum, 0.45, invSigma2, wSum);
      sum += bilateralTap(uv, vec2( stepSize.x,  stepSize.y), centerLum, 0.45, invSigma2, wSum);

      return mix(center, sum / wSum, strength);
    }

    vec3 applyEnhancement(vec3 rawInput, vec2 uv, vec2 screenUv) {
      // Optional edge-preserving spatial denoise before contrast/haze stretching
      vec3 baseColor = (uSpatialDenoise > 0.001)
        ? bilateralSmooth(uv, uTexelSize * (1.0 + uSpatialDenoise * 1.2), uSpatialDenoise, mix(0.06, 0.22, uSpatialDenoise))
        : rawInput;

      // 3x3 neighborhood for sharpness and edge/lane detection
      vec2 dx = vec2(uTexelSize.x, 0.0);
      vec2 dy = vec2(0.0, uTexelSize.y);

      vec3 cL = texture2D(uTex, clamp(uv - dx, 0.0, 1.0)).rgb;
      vec3 cR = texture2D(uTex, clamp(uv + dx, 0.0, 1.0)).rgb;
      vec3 cU = texture2D(uTex, clamp(uv - dy, 0.0, 1.0)).rgb;
      vec3 cD = texture2D(uTex, clamp(uv + dy, 0.0, 1.0)).rgb;

      // Wider illumination/veil estimate (8-tap)
      vec2 wdx = dx * 5.0;
      vec2 wdy = dy * 5.0;
      vec3 b1 = texture2D(uTex, clamp(uv + wdx, 0.0, 1.0)).rgb;
      vec3 b2 = texture2D(uTex, clamp(uv - wdx, 0.0, 1.0)).rgb;
      vec3 b3 = texture2D(uTex, clamp(uv + wdy, 0.0, 1.0)).rgb;
      vec3 b4 = texture2D(uTex, clamp(uv - wdy, 0.0, 1.0)).rgb;
      vec3 b5 = texture2D(uTex, clamp(uv + wdx * 0.7 + wdy * 0.7, 0.0, 1.0)).rgb;
      vec3 b6 = texture2D(uTex, clamp(uv - wdx * 0.7 + wdy * 0.7, 0.0, 1.0)).rgb;
      vec3 b7 = texture2D(uTex, clamp(uv + wdx * 0.7 - wdy * 0.7, 0.0, 1.0)).rgb;
      vec3 b8 = texture2D(uTex, clamp(uv - wdx * 0.7 - wdy * 0.7, 0.0, 1.0)).rgb;
      vec3 wideAvg = (b1 + b2 + b3 + b4 + b5 + b6 + b7 + b8) * 0.125;

      vec3 color = baseColor;

      // 1. Haze removal (Dark Channel Prior using Omega & Max Contrast Gain cap)
      if (uHazeOmega > 0.001 || uDehaze > 0.001) {
        float darkChannel = min(min(color.r, color.g), color.b);
        float wideDark = min(min(wideAvg.r, wideAvg.g), wideAvg.b);
        float veil = mix(darkChannel, wideDark, 0.65);
        float omega = clamp(uHazeOmega, 0.0, 1.0);
        float effOmega = clamp(omega + (1.0 - omega) * (uDehaze * 0.65), 0.0, 0.98);
        float tMin = 1.0 / max(uMaxContrastGain, 1.0);
        float t = clamp(1.0 - effOmega * veil, tMin, 1.0);
        vec3 airlight = vec3(0.86, 0.88, 0.90);
        vec3 dehazed = (color - airlight * (1.0 - t)) / t;
        float blend = clamp(max(omega, uDehaze * 0.9), 0.0, 1.0);
        color = mix(color, clamp(dehazed, 0.0, 1.0), blend);
      }

      // 2. Flatten Brightness (local illumination normalization / glare & shadow balancing)
      if (uFlattenBrightness > 0.001) {
        float localLum = max(luma(wideAvg), 0.04);
        float flatRatio = clamp(pow(0.46 / localLum, 0.62), 0.45, 2.6);
        vec3 flattened = clamp(color * flatRatio, 0.0, 1.0);
        color = mix(color, flattened, uFlattenBrightness);
      }

      // 3. Exposure (EV stops) & Gamma
      if (abs(uExposure) > 0.001) {
        color = clamp(color * pow(2.0, uExposure), 0.0, 1.0);
      }
      if (abs(uGamma - 1.0) > 0.001) {
        color = pow(max(color, vec3(0.0001)), vec3(1.0 / max(uGamma, 0.05)));
        color = clamp(color, 0.0, 1.0);
      }

      // 4. Shadow Lift (night-friendly boost in darks without blowing highlights)
      if (uShadowLift > 0.001) {
        float sGamma = mix(1.0, 0.44, uShadowLift);
        vec3 lifted = pow(max(color, vec3(0.0001)), vec3(sGamma));
        float lum = luma(color);
        float shadowMask = 1.0 - smoothstep(0.15, 0.82, lum);
        color = mix(color, lifted, shadowMask * 0.9 + 0.1);
      }

      // 5. Brightness & Contrast
      color *= uBrightness;
      color = (color - 0.5) * uContrast + 0.5;
      color = clamp(color, 0.0, 1.0);

      // 6. Unsharp mask / edge clarity
      if (uSharpness > 0.001) {
        vec3 blur = (cL + cR + cU + cD) * 0.25;
        vec3 detail = baseColor - blur;
        color = clamp(color + detail * (uSharpness * 2.1), 0.0, 1.0);
      }

      // 7. Saturation & Warmth
      float gray = luma(color);
      color = mix(vec3(gray), color, uSaturation);
      color.r += uWarmth * 0.14;
      color.b -= uWarmth * 0.14;
      color = clamp(color, 0.0, 1.0);

      // 8. Night Boost gentle shadow smoothing when preset is active
      if (uMode == 2) {
        vec3 smoothColor = (baseColor + cL + cR + cU + cD) * 0.2;
        float shadowNoiseMask = (1.0 - smoothstep(0.08, 0.35, luma(baseColor))) * 0.42;
        vec3 denoised = mix(color, clamp(pow(max(smoothColor, vec3(0.0001)), vec3(0.68)) * uBrightness, 0.0, 1.0), shadowNoiseMask);
        color = mix(color, denoised, 0.55);
      }

      // 9. Lane / Edge highlight
      if (uLaneEdgeHighlight > 0.001) {
        float yRoad = smoothstep(0.18, 0.56, 1.0 - screenUv.y);
        float edgeX = abs(luma(cR) - luma(cL));
        float edgeY = abs(luma(cD) - luma(cU));
        float edge = clamp((edgeX + edgeY) * 2.8, 0.0, 1.0);

        float bright = luma(baseColor);
        float localMean = luma(wideAvg);
        float ridge = smoothstep(0.045, 0.16, bright - localMean);

        float isYellow = smoothstep(0.06, 0.2, baseColor.r - baseColor.b) * smoothstep(0.04, 0.18, baseColor.g - baseColor.b);
        float isWhite = smoothstep(0.45, 0.8, bright) * (1.0 - smoothstep(0.18, 0.45, length(baseColor - vec3(bright))));
        float laneMask = clamp((ridge * 0.85 + edge * 0.55) * (0.45 + 0.85 * max(isYellow, isWhite)) * yRoad, 0.0, 1.0);

        vec3 calmed = mix(color, color * vec3(0.84, 0.90, 0.96), uLaneEdgeHighlight * 0.65);
        vec3 laneColor = (uMonochrome > 0.5) ? vec3(1.0) : vec3(1.0, 0.78, 0.18);
        color = mix(calmed, laneColor, laneMask * uLaneEdgeHighlight * 0.9);
      }

      // 10. Cartoon Mode (smoothing + tone quantization + ink outline strength)
      if (uCartoonMode > 0.5) {
        vec3 celInput = color;
        if (uCartoonSmoothing > 0.001) {
          vec3 smoothed = bilateralSmooth(
            uv,
            uTexelSize * (1.1 + uCartoonSmoothing * 2.6),
            uCartoonSmoothing,
            mix(0.08, 0.28, uCartoonSmoothing)
          );
          celInput = clamp(color + (smoothed - rawInput), 0.0, 1.0);
        }

        float levels = max(1.0, uCartoonLevels);
        vec3 quant = floor(celInput * levels + 0.5) / levels;

        float lumL = luma(cL);
        float lumR = luma(cR);
        float lumU = luma(cU);
        float lumD = luma(cD);
        float edgeMag = length(vec2(lumR - lumL, lumD - lumU));
        float ink = smoothstep(0.055, 0.19, edgeMag);
        color = mix(quant, vec3(0.04, 0.05, 0.07), ink * clamp(uCartoonOutline, 0.0, 1.0));
      }

      // 11. Monochrome toggle (0 = color, 1 = grayscale)
      if (uMonochrome > 0.5) {
        color = vec3(luma(color));
      }

      return clamp(color, 0.0, 1.0);
    }

    void main() {
      vec2 rawUv = coverUv(vScreenUv);
      vec3 rawOriginal = texture2D(uRawTex, clamp(rawUv, 0.0, 1.0)).rgb;

      if (uCompare > 0.5 && vScreenUv.x < uSplit) {
        gl_FragColor = vec4(rawOriginal, 1.0);
        return;
      }

      vec2 uv = sampleUv(vScreenUv);
      vec3 inputColor = (uUseScreenTex > 0.5)
        ? texture2D(uTex, clamp(uv, 0.0, 1.0)).rgb
        : rawOriginal;

      vec3 enhanced = applyEnhancement(inputColor, uv, vScreenUv);
      gl_FragColor = vec4(enhanced, 1.0);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function initRenderer() {
    gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    }) || canvas.getContext('experimental-webgl');

    if (!gl) {
      use2DFallback = true;
      ctx2d = canvas.getContext('2d');
      return;
    }

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      use2DFallback = true;
      ctx2d = canvas.getContext('2d');
      return;
    }

    glProgram = gl.createProgram();
    gl.attachShader(glProgram, vs);
    gl.attachShader(glProgram, fs);
    gl.linkProgram(glProgram);

    if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(glProgram));
      use2DFallback = true;
      ctx2d = canvas.getContext('2d');
      return;
    }

    gl.useProgram(glProgram);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(glProgram, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    glTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, glTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    glUniforms = {
      uTex: gl.getUniformLocation(glProgram, 'uTex'),
      uRawTex: gl.getUniformLocation(glProgram, 'uRawTex'),
      uTexelSize: gl.getUniformLocation(glProgram, 'uTexelSize'),
      uCoverScale: gl.getUniformLocation(glProgram, 'uCoverScale'),
      uUseScreenTex: gl.getUniformLocation(glProgram, 'uUseScreenTex'),
      uMode: gl.getUniformLocation(glProgram, 'uMode'),
      uDehaze: gl.getUniformLocation(glProgram, 'uDehaze'),
      uHazeOmega: gl.getUniformLocation(glProgram, 'uHazeOmega'),
      uMaxContrastGain: gl.getUniformLocation(glProgram, 'uMaxContrastGain'),
      uFlattenBrightness: gl.getUniformLocation(glProgram, 'uFlattenBrightness'),
      uExposure: gl.getUniformLocation(glProgram, 'uExposure'),
      uGamma: gl.getUniformLocation(glProgram, 'uGamma'),
      uContrast: gl.getUniformLocation(glProgram, 'uContrast'),
      uBrightness: gl.getUniformLocation(glProgram, 'uBrightness'),
      uShadowLift: gl.getUniformLocation(glProgram, 'uShadowLift'),
      uSharpness: gl.getUniformLocation(glProgram, 'uSharpness'),
      uSaturation: gl.getUniformLocation(glProgram, 'uSaturation'),
      uWarmth: gl.getUniformLocation(glProgram, 'uWarmth'),
      uSpatialDenoise: gl.getUniformLocation(glProgram, 'uSpatialDenoise'),
      uLaneEdgeHighlight: gl.getUniformLocation(glProgram, 'uLaneEdgeHighlight'),
      uMonochrome: gl.getUniformLocation(glProgram, 'uMonochrome'),
      uCartoonMode: gl.getUniformLocation(glProgram, 'uCartoonMode'),
      uCartoonLevels: gl.getUniformLocation(glProgram, 'uCartoonLevels'),
      uCartoonOutline: gl.getUniformLocation(glProgram, 'uCartoonOutline'),
      uCartoonSmoothing: gl.getUniformLocation(glProgram, 'uCartoonSmoothing'),
      uCompare: gl.getUniformLocation(glProgram, 'uCompare'),
      uSplit: gl.getUniformLocation(glProgram, 'uSplit')
    };

    gl.uniform1i(glUniforms.uTex, 0);
    gl.uniform1i(glUniforms.uRawTex, 1);

    // Optional Pass 1 program for motion-adaptive Temporal Denoise
    const tfs = compileShader(gl.FRAGMENT_SHADER, TEMPORAL_FRAGMENT_SHADER);
    if (tfs) {
      temporalProgram = gl.createProgram();
      gl.attachShader(temporalProgram, vs);
      gl.attachShader(temporalProgram, tfs);
      gl.linkProgram(temporalProgram);
      if (gl.getProgramParameter(temporalProgram, gl.LINK_STATUS)) {
        const taPos = gl.getAttribLocation(temporalProgram, 'aPos');
        gl.enableVertexAttribArray(taPos);
        gl.vertexAttribPointer(taPos, 2, gl.FLOAT, false, 0, 0);
        temporalUniforms = {
          uRawTex: gl.getUniformLocation(temporalProgram, 'uRawTex'),
          uPrevTex: gl.getUniformLocation(temporalProgram, 'uPrevTex'),
          uCoverScale: gl.getUniformLocation(temporalProgram, 'uCoverScale'),
          uTemporalDenoise: gl.getUniformLocation(temporalProgram, 'uTemporalDenoise'),
          uResetHistory: gl.getUniformLocation(temporalProgram, 'uResetHistory')
        };
        temporalEnabled = true;
      } else {
        console.warn('Temporal program link failed; running single-pass.');
        temporalProgram = null;
        temporalEnabled = false;
      }
    }
  }

  function ensureTemporalBuffers(width, height) {
    if (!gl || !temporalEnabled) return false;
    if (tempFboWidth === width && tempFboHeight === height && tempFbos[0] && tempFbos[1]) {
      return true;
    }

    for (let i = 0; i < 2; i++) {
      if (tempFbos[i]) gl.deleteFramebuffer(tempFbos[i]);
      if (tempTexs[i]) gl.deleteTexture(tempTexs[i]);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        temporalEnabled = false;
        return false;
      }

      tempTexs[i] = tex;
      tempFbos[i] = fbo;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    tempFboWidth = width;
    tempFboHeight = height;
    resetTemporalHistory = true;
    return true;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(window.innerWidth * dpr));
    const height = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (gl && !use2DFallback) {
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  }

  function computeCoverScale(srcW, srcH, dstW, dstH) {
    const srcAspect = srcW / Math.max(1, srcH);
    const dstAspect = dstW / Math.max(1, dstH);
    if (dstAspect > srcAspect) {
      // Viewport wider than source: crop top/bottom
      return [1.0, srcAspect / dstAspect];
    }
    // Viewport taller than source: crop left/right
    return [dstAspect / srcAspect, 1.0];
  }

  function renderFrame() {
    rafId = requestAnimationFrame(renderFrame);
    if (activeSource === 'none') return;

    resizeCanvas();

    let drawable = null;
    if (activeSource === 'camera' && video.readyState >= 2) {
      drawable = video;
      sourceWidth = video.videoWidth || 1280;
      sourceHeight = video.videoHeight || 720;
      needsTextureUpload = true;
    } else if (activeSource === 'photo' && loadedImage) {
      drawable = loadedImage;
    } else if (activeSource === 'demo' && demoCanvas) {
      drawable = demoCanvas;
    }

    if (!drawable) return;

    if (use2DFallback && ctx2d) {
      render2DFallback(drawable);
      return;
    }

    if (!gl || !glProgram) return;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, glTexture);
    if (needsTextureUpload) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawable);
      needsTextureUpload = false;
    }

    const [sx, sy] = computeCoverScale(sourceWidth, sourceHeight, canvas.width, canvas.height);
    const p = state.params;
    const useTemporalPass = ensureTemporalBuffers(canvas.width, canvas.height);

    let enhanceTex = glTexture;
    let useScreenTex = 0.0;
    let texelW = 1.0 / Math.max(1, sourceWidth);
    let texelH = 1.0 / Math.max(1, sourceHeight);

    if (useTemporalPass) {
      const writeIdx = 1 - tempReadIdx;

      gl.bindFramebuffer(gl.FRAMEBUFFER, tempFbos[writeIdx]);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(temporalProgram);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, glTexture);
      gl.uniform1i(temporalUniforms.uRawTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tempTexs[tempReadIdx]);
      gl.uniform1i(temporalUniforms.uPrevTex, 1);

      gl.uniform2f(temporalUniforms.uCoverScale, sx, sy);
      gl.uniform1f(temporalUniforms.uTemporalDenoise, p.temporalDenoise / 100);
      gl.uniform1f(temporalUniforms.uResetHistory, resetTemporalHistory ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      enhanceTex = tempTexs[writeIdx];
      useScreenTex = 1.0;
      texelW = 1.0 / Math.max(1, canvas.width);
      texelH = 1.0 / Math.max(1, canvas.height);
      tempReadIdx = writeIdx;
      resetTemporalHistory = false;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(glProgram);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, enhanceTex);
    gl.uniform1i(glUniforms.uTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, glTexture);
    gl.uniform1i(glUniforms.uRawTex, 1);

    gl.uniform2f(glUniforms.uTexelSize, texelW, texelH);
    gl.uniform2f(glUniforms.uCoverScale, sx, sy);
    gl.uniform1f(glUniforms.uUseScreenTex, useScreenTex);
    gl.uniform1i(glUniforms.uMode, p.mode || 0);
    gl.uniform1f(glUniforms.uDehaze, p.dehaze / 100);
    gl.uniform1f(glUniforms.uHazeOmega, p.hazeOmega);
    gl.uniform1f(glUniforms.uMaxContrastGain, p.maxContrastGain);
    gl.uniform1f(glUniforms.uFlattenBrightness, p.flattenBrightness / 100);
    gl.uniform1f(glUniforms.uExposure, p.exposure);
    gl.uniform1f(glUniforms.uGamma, p.gamma);
    gl.uniform1f(glUniforms.uContrast, p.contrast / 100);
    gl.uniform1f(glUniforms.uBrightness, p.brightness / 100);
    gl.uniform1f(glUniforms.uShadowLift, p.shadowLift / 100);
    gl.uniform1f(glUniforms.uSharpness, p.sharpness / 100);
    gl.uniform1f(glUniforms.uSaturation, p.saturation / 100);
    gl.uniform1f(glUniforms.uWarmth, p.warmth / 50);
    gl.uniform1f(glUniforms.uSpatialDenoise, p.spatialDenoise / 100);
    gl.uniform1f(glUniforms.uLaneEdgeHighlight, p.laneEdgeHighlight / 100);
    gl.uniform1f(glUniforms.uMonochrome, p.monochrome ? 1.0 : 0.0);
    gl.uniform1f(glUniforms.uCartoonMode, p.cartoonMode ? 1.0 : 0.0);
    gl.uniform1f(glUniforms.uCartoonLevels, p.cartoonLevels);
    gl.uniform1f(glUniforms.uCartoonOutline, p.cartoonOutline / 100);
    gl.uniform1f(glUniforms.uCartoonSmoothing, p.cartoonSmoothing / 100);
    gl.uniform1f(glUniforms.uCompare, state.compare ? 1.0 : 0.0);
    gl.uniform1f(glUniforms.uSplit, state.split);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function render2DFallback(drawable) {
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / sourceWidth, ch / sourceHeight);
    const dw = sourceWidth * scale;
    const dh = sourceHeight * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx2d.save();
    ctx2d.filter = 'none';
    ctx2d.drawImage(drawable, dx, dy, dw, dh);
    ctx2d.restore();

    const p = state.params;
    const expMul = Math.pow(2, p.exposure || 0);
    const gammaBoost = p.gamma || 1;
    const brightness = (p.brightness / 100) * expMul * Math.pow(gammaBoost, 0.65) * (1 + p.shadowLift / 220);
    const contrast = (p.contrast / 100) * (1 + Math.max(p.dehaze / 180, (p.hazeOmega || 0) * 0.55));
    const saturate = p.monochrome ? 0 : p.saturation / 100;
    const filterStr = `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${saturate.toFixed(2)})`;

    ctx2d.save();
    if (state.compare) {
      const splitX = Math.round(cw * state.split);
      ctx2d.beginPath();
      ctx2d.rect(splitX, 0, cw - splitX, ch);
      ctx2d.clip();
    }
    ctx2d.filter = filterStr;
    ctx2d.drawImage(drawable, dx, dy, dw, dh);
    ctx2d.restore();
  }

  // ---------- Built-in Procedural Fog Demo Scene ----------
  function createFogDemoCanvas() {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    const ctx = c.getContext('2d');

    // Dusk/foggy sky
    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, '#5d6b78');
    sky.addColorStop(0.55, '#8c99a5');
    sky.addColorStop(1, '#bcc5cc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 390);

    // Distant trees / hillside silhouette behind haze
    ctx.fillStyle = '#4e5964';
    ctx.beginPath();
    ctx.moveTo(0, 365);
    ctx.quadraticCurveTo(180, 290, 390, 345);
    ctx.quadraticCurveTo(640, 275, 920, 340);
    ctx.quadraticCurveTo(1120, 290, 1280, 355);
    ctx.lineTo(1280, 410);
    ctx.lineTo(0, 410);
    ctx.closePath();
    ctx.fill();

    // Road shoulders & grass
    const ground = ctx.createLinearGradient(0, 360, 0, 720);
    ground.addColorStop(0, '#69747d');
    ground.addColorStop(1, '#262d34');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 360, 1280, 360);

    // Asphalt road trapezoid
    const road = ctx.createLinearGradient(0, 360, 0, 720);
    road.addColorStop(0, '#59636c');
    road.addColorStop(1, '#1e242a');
    ctx.fillStyle = road;
    ctx.beginPath();
    ctx.moveTo(585, 362);
    ctx.lineTo(695, 362);
    ctx.lineTo(1190, 720);
    ctx.lineTo(90, 720);
    ctx.closePath();
    ctx.fill();

    // White edge lines
    ctx.strokeStyle = 'rgba(235, 240, 245, 0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(592, 366);
    ctx.lineTo(165, 720);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(688, 366);
    ctx.lineTo(1115, 720);
    ctx.stroke();

    // Yellow dashed center lane line
    ctx.strokeStyle = 'rgba(245, 195, 65, 0.92)';
    const dashes = [
      [640, 372, 640, 392, 3],
      [640, 412, 640, 448, 5],
      [640, 480, 640, 540, 8],
      [640, 588, 640, 688, 12]
    ];
    for (const [x1, y1, x2, y2, w] of dashes) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Subtle guardrail posts on right
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const px = 706 + t * 430;
      const py = 365 + t * 305;
      const h = 14 + t * 46;
      ctx.fillStyle = '#333d47';
      ctx.fillRect(px, py - h, 4 + t * 7, h);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px, py - h + 4, 4 + t * 7, 3 + t * 5);
    }

    // Lead car silhouette with soft red tail lights in the fog
    ctx.fillStyle = '#303942';
    ctx.beginPath();
    ctx.roundRect(598, 378, 84, 42, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(610, 362, 60, 22, 7);
    ctx.fill();

    // Tail lights glow
    for (const lx of [608, 672]) {
      const glow = ctx.createRadialGradient(lx, 398, 2, lx, 398, 34);
      glow.addColorStop(0, 'rgba(255, 52, 42, 0.92)');
      glow.addColorStop(0.35, 'rgba(255, 52, 42, 0.28)');
      glow.addColorStop(1, 'rgba(255, 52, 42, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, 398, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Heavy atmospheric fog veil
    const fog = ctx.createLinearGradient(0, 120, 0, 720);
    fog.addColorStop(0, 'rgba(205, 214, 222, 0.62)');
    fog.addColorStop(0.38, 'rgba(208, 216, 224, 0.72)');
    fog.addColorStop(0.68, 'rgba(195, 204, 212, 0.42)');
    fog.addColorStop(1, 'rgba(180, 190, 200, 0.14)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, 1280, 720);

    return c;
  }

  // ---------- Camera / Photo / Demo Sources ----------
  function stopCameraStream() {
    if (mediaStream) {
      for (const track of mediaStream.getTracks()) {
        track.stop();
      }
      mediaStream = null;
    }
    video.srcObject = null;
  }

  async function startCamera() {
    clearWarning();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showWarning(
        'Camera API is unavailable here. Open over HTTPS or localhost, or use "Test with Photo".'
      );
      return;
    }

    try {
      stopCameraStream();
      const constraints = {
        audio: false,
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };

      mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject = mediaStream;
      await video.play();

      activeSource = 'camera';
      resetTemporalHistory = true;
      enterActiveUI();
      requestWakeLock();
      showToast('Tap the view anytime to hide controls', 2600);
    } catch (err) {
      console.error('Camera start failed:', err);
      if (err && err.name === 'NotAllowedError') {
        showWarning('Camera permission was denied. Allow camera access in your browser settings and tap again.');
      } else if (err && err.name === 'NotFoundError') {
        showWarning('No camera found on this device. Try "Test with Photo" or "Try Fog Demo".');
      } else {
        showWarning('Could not start the camera. Make sure you are on HTTPS or localhost, or use "Test with Photo".');
      }
    }
  }

  function loadPhotoFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        stopCameraStream();
        loadedImage = img;
        sourceWidth = img.naturalWidth || img.width || 1280;
        sourceHeight = img.naturalHeight || img.height || 720;
        activeSource = 'photo';
        needsTextureUpload = true;
        resetTemporalHistory = true;
        enterActiveUI();
        requestWakeLock();
        showToast('Photo loaded locally — no upload');
      };
      img.onerror = () => {
        showToast('Could not read that image file');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function startDemoScene() {
    stopCameraStream();
    if (!demoCanvas) {
      demoCanvas = createFogDemoCanvas();
    }
    sourceWidth = demoCanvas.width;
    sourceHeight = demoCanvas.height;
    activeSource = 'demo';
    needsTextureUpload = true;
    resetTemporalHistory = true;
    enterActiveUI();
    requestWakeLock();
    showToast('Demo fog scene — try presets & compare!');
  }

  function enterActiveUI() {
    startScreen.classList.add('hidden');
    topBar.classList.remove('hidden');
    bottomDock.classList.remove('hidden');
    hudHidden = false;
    topBar.classList.remove('hud-hidden');
    bottomDock.classList.remove('hud-hidden');
    tunePanel.classList.remove('hud-hidden');

    sourceBadge.classList.remove('is-photo', 'is-demo');
    if (activeSource === 'camera') {
      sourceLabel.textContent = 'LIVE';
      cameraToggleBtn.classList.add('hidden');
    } else if (activeSource === 'photo') {
      sourceLabel.textContent = 'PHOTO';
      sourceBadge.classList.add('is-photo');
      cameraToggleBtn.classList.remove('hidden');
    } else if (activeSource === 'demo') {
      sourceLabel.textContent = 'DEMO';
      sourceBadge.classList.add('is-demo');
      cameraToggleBtn.classList.remove('hidden');
    }

    syncUI();
  }

  // ---------- Wake Lock ----------
  async function requestWakeLock() {
    if (!('wakeLock' in navigator) || activeSource === 'none') return;
    try {
      if (wakeLock) return;
      wakeLock = await navigator.wakeLock.request('screen');
      wakeBadge.classList.remove('hidden');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
        wakeBadge.classList.add('hidden');
      });
    } catch {
      wakeBadge.classList.add('hidden');
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && activeSource !== 'none') {
      requestWakeLock();
    }
  });

  // ---------- Fullscreen ----------
  function isFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  async function toggleFullscreen() {
    try {
      if (!isFullscreen()) {
        const el = document.documentElement;
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        } else {
          showToast('Fullscreen not supported on this browser');
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch {
      showToast('Could not toggle fullscreen');
    }
  }

  function updateFullscreenUI() {
    const active = isFullscreen();
    fullscreenBtn.setAttribute('aria-pressed', String(active));
    fullscreenIconEnter.classList.toggle('hidden', active);
    fullscreenIconExit.classList.toggle('hidden', !active);
  }

  document.addEventListener('fullscreenchange', updateFullscreenUI);
  document.addEventListener('webkitfullscreenchange', updateFullscreenUI);

  // ---------- UI Sync ----------
  function formatSliderValue(key, value) {
    if (key === 'contrast' || key === 'brightness' || key === 'saturation') {
      return `${Math.round(value)}%`;
    }
    if (key === 'hazeOmega' || key === 'gamma') {
      return Number(value).toFixed(2);
    }
    if (key === 'maxContrastGain') {
      return `${Number(value).toFixed(1)}x`;
    }
    if (key === 'exposure') {
      const n = Number(value);
      return `${n > 0 ? '+' : ''}${n.toFixed(2)} EV`;
    }
    if (key === 'warmth') {
      const v = Math.round(value);
      return v > 0 ? `+${v}` : `${v}`;
    }
    return `${Math.round(value)}`;
  }

  function formatToggleValue(value) {
    return Number(value) ? 'On (1)' : 'Off (0)';
  }

  function syncUI() {
    for (const btn of presetButtons) {
      btn.classList.toggle('active', btn.dataset.preset === state.preset);
    }

    for (const key of SLIDER_KEYS) {
      const slider = document.getElementById(`slider-${key}`);
      const valEl = document.getElementById(`val-${key}`);
      if (slider) slider.value = String(state.params[key]);
      if (valEl) valEl.textContent = formatSliderValue(key, state.params[key]);
    }

    for (const key of TOGGLE_KEYS) {
      const currentVal = state.params[key] ? 1 : 0;
      const valEl = document.getElementById(`val-${key}`);
      if (valEl) valEl.textContent = formatToggleValue(currentVal);
      for (const btn of toggleButtons) {
        if (btn.dataset.toggleKey === key) {
          btn.classList.toggle('active', Number(btn.dataset.toggleValue) === currentVal);
        }
      }
    }

    if (cartoonControlsGroup) {
      cartoonControlsGroup.classList.toggle('is-dimmed', !state.params.cartoonMode);
    }

    compareBtn.setAttribute('aria-pressed', String(state.compare));
    compareOverlay.classList.toggle('hidden', !state.compare || activeSource === 'none');
    splitHandle.style.left = `${(state.split * 100).toFixed(2)}%`;
    splitHandle.setAttribute('aria-valuenow', String(Math.round(state.split * 100)));

    tuneToggleBtn.setAttribute('aria-expanded', String(state.tuneOpen));
    tunePanel.classList.toggle('hidden', !state.tuneOpen);
    if (appEl) {
      appEl.classList.toggle('tune-open', state.tuneOpen && activeSource !== 'none');
    }
  }

  function selectPreset(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    state.preset = presetKey;
    state.params = { ...preset };
    syncUI();
    saveState();
  }

  // ---------- Event Wiring ----------
  startCameraBtn.addEventListener('click', startCamera);
  startPhotoBtn.addEventListener('click', () => photoInput.click());
  startDemoBtn.addEventListener('click', startDemoScene);
  switchSourceBtn.addEventListener('click', () => photoInput.click());
  cameraToggleBtn.addEventListener('click', startCamera);

  photoInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      loadPhotoFile(file);
    }
    photoInput.value = '';
  });

  for (const btn of presetButtons) {
    btn.addEventListener('click', () => {
      selectPreset(btn.dataset.preset);
    });
  }

  for (const key of SLIDER_KEYS) {
    const slider = document.getElementById(`slider-${key}`);
    if (!slider) continue;
    slider.addEventListener('input', () => {
      state.params[key] = Number(slider.value);
      const valEl = document.getElementById(`val-${key}`);
      if (valEl) valEl.textContent = formatSliderValue(key, state.params[key]);
      saveState();
    });
  }

  for (const btn of toggleButtons) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.toggleKey;
      const val = Number(btn.dataset.toggleValue) ? 1 : 0;
      if (!TOGGLE_KEYS.includes(key)) return;
      state.params[key] = val;
      syncUI();
      saveState();
    });
  }

  resetTuneBtn.addEventListener('click', () => {
    selectPreset(state.preset);
    showToast(`Reset to ${PRESETS[state.preset].label}`);
  });

  if (closeTuneBtn) {
    closeTuneBtn.addEventListener('click', () => {
      state.tuneOpen = false;
      syncUI();
      saveState();
    });
  }

  compareBtn.addEventListener('click', () => {
    state.compare = !state.compare;
    syncUI();
    saveState();
  });

  fullscreenBtn.addEventListener('click', toggleFullscreen);

  tuneToggleBtn.addEventListener('click', () => {
    state.tuneOpen = !state.tuneOpen;
    hudHidden = false;
    topBar.classList.remove('hud-hidden');
    bottomDock.classList.remove('hud-hidden');
    tunePanel.classList.remove('hud-hidden');
    syncUI();
    saveState();
  });

  // Tap-to-hide controls on the stage canvas
  canvas.addEventListener('pointerdown', (e) => {
    pointerDownInfo = { x: e.clientX, y: e.clientY, time: performance.now() };
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!pointerDownInfo || activeSource === 'none') return;
    const dx = e.clientX - pointerDownInfo.x;
    const dy = e.clientY - pointerDownInfo.y;
    const dt = performance.now() - pointerDownInfo.time;
    pointerDownInfo = null;

    // Only treat short, still taps as HUD toggle
    if (Math.hypot(dx, dy) < 12 && dt < 450) {
      hudHidden = !hudHidden;
      topBar.classList.toggle('hud-hidden', hudHidden);
      bottomDock.classList.toggle('hud-hidden', hudHidden);
      tunePanel.classList.toggle('hud-hidden', hudHidden);
    }
  });

  // Draggable compare split line
  function updateSplitFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const ratio = (clientX - rect.left) / Math.max(1, rect.width);
    state.split = clampNum(ratio, 0.04, 0.96, 0.5);
    splitHandle.style.left = `${(state.split * 100).toFixed(2)}%`;
    splitHandle.setAttribute('aria-valuenow', String(Math.round(state.split * 100)));
  }

  splitHandle.addEventListener('pointerdown', (e) => {
    isDraggingSplit = true;
    splitHandle.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
    e.stopPropagation();
  });

  splitHandle.addEventListener('pointermove', (e) => {
    if (!isDraggingSplit) return;
    updateSplitFromClientX(e.clientX);
    e.stopPropagation();
  });

  function endSplitDrag(e) {
    if (!isDraggingSplit) return;
    isDraggingSplit = false;
    try {
      splitHandle.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
    saveState();
  }

  splitHandle.addEventListener('pointerup', endSplitDrag);
  splitHandle.addEventListener('pointercancel', endSplitDrag);

  splitHandle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.08 : 0.03;
    if (e.key === 'ArrowLeft') {
      state.split = clampNum(state.split - step, 0.04, 0.96, 0.5);
      syncUI();
      saveState();
    } else if (e.key === 'ArrowRight') {
      state.split = clampNum(state.split + step, 0.04, 0.96, 0.5);
      syncUI();
      saveState();
    }
  });

  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    stopCameraStream();
    if (wakeLock) {
      wakeLock.release().catch(() => {});
    }
  });

  // Boot
  checkSecureContext();
  initRenderer();
  resizeCanvas();
  syncUI();
  renderFrame();
})();
