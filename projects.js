(() => {
  'use strict';

  const canvasFar = document.getElementById('canvas-far');
  const ctxFar = canvasFar.getContext('2d');
  const canvasNear = document.getElementById('canvas-near');
  const ctxNear = canvasNear.getContext('2d');

  const entryStage = document.getElementById('entry-stage');
  const triggerBtn = document.getElementById('projects-trigger');
  const sourceEmblem = document.getElementById('source-emblem');
  const flyingEmblem = document.getElementById('flying-emblem');
  const phaseIndicator = document.getElementById('phase-indicator');
  const phaseText = document.getElementById('phase-text');
  const projectsView = document.getElementById('projects-view');
  const backBtn = document.getElementById('back-btn');
  const replayBtn = document.getElementById('replay-btn');
  const depthBtn = document.getElementById('depth-btn');
  const hudBits = document.getElementById('hud-bits');

  // 弹窗
  const detailModal = document.getElementById('detail-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalKicker = document.getElementById('modal-kicker');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalTags = document.getElementById('modal-tags');

  const PROJECT_DETAILS = [{"title":"PolyMe RL","kicker":"强化学习","summary":"训练 Qwen 在多跳问答中检索资料、阅读证据，并给出带引用的回答。","desc":"训练 Qwen 在多跳问答中检索资料、阅读证据，并给出带引用的回答。训练环境基于 HotpotQA，使用固定的 66,581 段语料和 BM25 检索，让模型在同一批资料中练习查找和串联证据。","tags":["Qwen","HotpotQA","BM25"],"url":"https://github.com/air-flame985/rl","action":"GitHub ↗"},{"title":"PolyMe Harness","kicker":"开发工具","summary":"在终端运行 AI 智能体，管理工具调用、上下文和子任务。","desc":"在终端运行 AI 智能体，管理工具调用、上下文和子任务。每次会话都有独立工作区，SQLite 记录运行事件。长对话可以压缩上下文，子代理可以分担任务。","tags":["Agent","CLI","SQLite"],"url":"https://github.com/air-flame985/polymeharness","action":"GitHub ↗"},{"title":"Skills 合集","kicker":"技能库","summary":"收录我编写的 Skills 和来自其他作者的作品。","desc":"收录我编写的 Skills 和来自其他作者的作品。在 GitHub 上浏览技能目录，查看各项技能的说明和文件。","tags":["Skills","GitHub"],"url":"https://github.com/air-flame985/skills-own_and_other","action":"GitHub ↗"},{"title":"SVG 素材库","kicker":"设计资源","summary":"169 个矢量素材，涵盖切角边框、电路线条、定位符号和界面纹样。","desc":"169 个矢量素材，涵盖切角边框、电路线条、定位符号和界面纹样。从 9 张原图中整理出 141 个描摹元素、20 个几何重绘元素和 8 张整页描摹。可按名称、分类或来源筛选，切换深浅背景预览，下载 SVG 或复制相对路径。","tags":["SVG","169 个素材","9 类"],"url":"https://air-flame985.github.io/assets/","action":"浏览素材库 ↗"}];

  /**
   * 精致仪式感「原版 SVG 叉 → 向内对撞 → 3D 磨砂双螺旋斜向延申」时间轴（ms）：
   * 0 ~ 460       : 徽章自真实主页位置飞至中心，主页暖金场景冷却褪入灰黑仪式底纹
   * 460 ~ 780     : 外围装饰剥离化尘，保留原版精致雕花「X 叉」在中心清晰悬浮
   * 780 ~ 980     : 「X 叉」外张蓄力（高光提亮 + 极细光学刻度环收束）
   * 980 ~ 1150    : 「X 叉」两头向中心高速对撞合拢，压缩成一道炽白细锐光轴
   * 1150          : 1px 精密光学环脉冲 + 柔光核迸发
   * 1150 ~ 2450   : 直接变成旋转的 3D 磨砂银白/黑曜石双螺旋，沿 -36° 斜向丝滑延申（后小前大）
   * 2150+         : 前景尾端克制解离出 0/1 进制流 + 背景闪烁点阵 + 烟熏磨砂卡片浮现
   */
  const T = {
    FLY_END: 460,
    PEEL_END: 780,
    COCK_START: 760,
    COCK_END: 980,
    SLAM_END: 1150,
    IMPACT: 1150,
    EXTEND_END: 2480,
    UI_REVEAL: 2220
  };

  const config = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    focalLength: 450,
    zFar: 1350,
    zNear: -210,
    zSplitStart: 250,
    phase: 0,
    flowOffset: 0,
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0
  };

  let state = 'idle'; // 'idle' | 'transitioning' | 'projects'
  let animStart = 0;
  let lastTimestamp = performance.now();
  let rafId = 0;
  let uiShown = false;
  let targetEmblemSize = 264;
  let dustSpawned = false;
  let impactSpawned = false;

  // 粒子系统（克制精密，无廉价爆炸杂点）
  const peelDust = [];
  const opticalRings = [];
  const binaryBits = [];
  const MAX_BITS = 480;
  let ambientBits = [];

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t, 0, 1)));

  function buildAmbientBits() {
    const W = config.width;
    const H = config.height;
    const count = clamp(Math.floor((W * H) / 7000), 95, 195);
    ambientBits = [];
    for (let i = 0; i < count; i++) {
      ambientBits.push({
        x: Math.random() * W,
        y: Math.random() * H,
        char: Math.random() > 0.5 ? '1' : '0',
        size: 9.5 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.9,
        baseAlpha: 0.03 + Math.random() * 0.08,
        amp: 0.04 + Math.random() * 0.1,
        nextFlip: performance.now() + 1400 + Math.random() * 5200
      });
    }
  }

  function resizeCanvases() {
    config.width = Math.max(1, window.innerWidth || 1);
    config.height = Math.max(1, window.innerHeight || 1);
    config.dpr = Math.min(window.devicePixelRatio || 1, 2);
    targetEmblemSize = Math.min(264, Math.min(config.width, config.height) * 0.4);

    [canvasFar, canvasNear].forEach((cvs) => {
      cvs.width = Math.floor(config.width * config.dpr);
      cvs.height = Math.floor(config.height * config.dpr);
    });

    buildAmbientBits();
  }

  function spawnPeelDust() {
    const cx = config.width * 0.5;
    const cy = config.height * 0.5;
    const rMax = targetEmblemSize * 0.38;
    peelDust.length = 0;
    for (let i = 0; i < 48; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = targetEmblemSize * 0.14 + Math.random() * rMax * 0.65;
      const spd = 18 + Math.random() * 45;
      peelDust.push({
        x: cx + Math.cos(a) * dist,
        y: cy + Math.sin(a) * dist,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 5,
        size: 0.8 + Math.random() * 1.3,
        life: 1.0,
        decay: 1.15 + Math.random() * 0.6
      });
    }
  }

  // 碰撞瞬间的极细精密光学环（取代廉价粗火花）
  function spawnOpticalPulse() {
    const cx = config.width * 0.5;
    const cy = config.height * 0.5;
    opticalRings.push({
      x: cx,
      y: cy,
      r: 4,
      maxR: Math.min(config.width, config.height) * 0.44,
      life: 1.0,
      speed: 8.5,
      lineW: 1.4
    });
    opticalRings.push({
      x: cx,
      y: cy,
      r: 2,
      maxR: Math.min(config.width, config.height) * 0.22,
      life: 1.0,
      speed: 12,
      lineW: 0.9
    });
  }

  function emitBinaryDigit(x, y, vx, vy, zDepth, strandIndex) {
    if (binaryBits.length >= MAX_BITS) {
      binaryBits.shift();
    }
    const perspectiveScale = config.focalLength / Math.max(105, config.focalLength + zDepth);
    binaryBits.push({
      x,
      y,
      vx,
      vy,
      char: Math.random() > 0.5 ? '1' : '0',
      life: 1.0,
      decay: 0.014 + Math.random() * 0.013,
      baseSize: Math.min(22, Math.max(10, 9.5 * perspectiveScale)),
      strand: strandIndex,
      phase: Math.random() * Math.PI * 2
    });
  }

  function drawFrostedObsidianNode(ctx, x, y, radius, depthNorm, strandIndex, alpha) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius) || radius <= 0.05) {
      return;
    }

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    if (depthNorm > 0.45) {
      ctx.beginPath();
      ctx.arc(x + radius * 0.24, y + radius * 0.32, radius * 1.04, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(5, 6, 8, ${(0.45 * depthNorm).toFixed(3)})`;
      ctx.fill();
    }

    const grad = ctx.createRadialGradient(
      x - radius * 0.34,
      y - radius * 0.34,
      radius * 0.08,
      x,
      y,
      radius
    );

    if (depthNorm < 0.44) {
      grad.addColorStop(0, 'rgba(180, 185, 196, 0.55)');
      grad.addColorStop(0.65, 'rgba(85, 90, 102, 0.36)');
      grad.addColorStop(1, 'rgba(34, 37, 44, 0.15)');
    } else if (strandIndex === 0) {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      grad.addColorStop(0.42, 'rgba(216, 220, 228, 0.88)');
      grad.addColorStop(0.84, 'rgba(128, 134, 146, 0.76)');
      grad.addColorStop(1, 'rgba(42, 46, 54, 0.85)');
    } else {
      grad.addColorStop(0, 'rgba(235, 238, 245, 0.85)');
      grad.addColorStop(0.32, 'rgba(72, 77, 88, 0.92)');
      grad.addColorStop(0.82, 'rgba(24, 26, 32, 0.96)');
      grad.addColorStop(1, 'rgba(180, 186, 198, 0.45)');
    }

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    if (depthNorm > 0.38 && radius > 2.2) {
      ctx.lineWidth = Math.max(0.7, radius * 0.11);
      ctx.strokeStyle = strandIndex === 0
        ? 'rgba(255, 255, 255, 0.78)'
        : 'rgba(226, 228, 233, 0.38)';
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * 碰撞前夕围绕原版 SVG X 叉的极细精密光学收束环 & 撞击核心柔光
   *（绝不画任何粗笨多边形替换原版 SVG！）
   */
  function drawPrecisionReticleAndCore(ctx, elapsed) {
    const cx = config.width * 0.5;
    const cy = config.height * 0.5;

    // 蓄力与合拢期间，外圈细刻度环向内收束
    if (elapsed >= T.FLY_END && elapsed <= T.IMPACT + 280) {
      const appear = smoothstep(T.FLY_END, T.PEEL_END, elapsed);
      const fade = 1 - smoothstep(T.IMPACT, T.IMPACT + 280, elapsed);
      const alpha = appear * fade;

      let rScale = 1.0;
      if (elapsed >= T.COCK_START && elapsed < T.COCK_END) {
        const t = easeOutCubic((elapsed - T.COCK_START) / (T.COCK_END - T.COCK_START));
        rScale = lerp(1.0, 1.18, t);
      } else if (elapsed >= T.COCK_END) {
        const t = clamp((elapsed - T.COCK_END) / (T.SLAM_END - T.COCK_END), 0, 1);
        rScale = lerp(1.18, 0.22, t * t * t);
      }

      const ringR = targetEmblemSize * 0.42 * rScale;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(elapsed * 0.0008);
      ctx.strokeStyle = `rgba(226, 228, 233, ${(0.28 * alpha).toFixed(3)})`;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 对角两段聚焦准星弧
      ctx.strokeStyle = `rgba(255, 246, 226, ${(0.45 * alpha).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.84, -0.45, 0.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.84, Math.PI - 0.45, Math.PI + 0.45);
      ctx.stroke();
      ctx.restore();
    }

    // 碰撞瞬间前后 (980ms ~ 1420ms) 的柔光折射核
    if (elapsed >= T.COCK_END && elapsed <= T.IMPACT + 320) {
      const build = smoothstep(T.COCK_END, T.IMPACT, elapsed);
      const decay = 1 - smoothstep(T.IMPACT, T.IMPACT + 320, elapsed);
      const intensity = elapsed < T.IMPACT ? build : decay;

      const glowR = lerp(40, 130, intensity);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      g.addColorStop(0, `rgba(255, 255, 255, ${(0.72 * intensity).toFixed(3)})`);
      g.addColorStop(0.28, `rgba(226, 230, 238, ${(0.26 * intensity).toFixed(3)})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      // 一道沿 -36° 斜轴贯穿中心的极细光学斩线（衔接双螺旋射出方向）
      if (elapsed >= T.IMPACT - 35) {
        const lineLen = easeOutExpo(clamp((elapsed - (T.IMPACT - 35)) / 240, 0, 1)) * Math.min(config.width, config.height) * 0.48;
        const rad = -36 * (Math.PI / 180);
        const dx = Math.cos(rad) * lineLen;
        const dy = Math.sin(rad) * lineLen;
        const lg = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(0.5, `rgba(255,255,255,${(0.75 * intensity).toFixed(3)})`);
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.4 * intensity + 0.5;
        ctx.beginPath();
        ctx.moveTo(cx - dx, cy - dy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
      }
    }
  }

  function drawAmbientBinaryField(ctx, now, alphaScale) {
    if (alphaScale <= 0.005) return;
    const tSec = now * 0.001;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < ambientBits.length; i++) {
      const b = ambientBits[i];
      if (now >= b.nextFlip) {
        b.char = b.char === '0' ? '1' : '0';
        b.nextFlip = now + 1500 + Math.random() * 5400;
      }
      const wave = 0.5 + 0.5 * Math.sin(tSec * b.speed + b.phase);
      const a = (b.baseAlpha + b.amp * Math.pow(wave, 2.4)) * alphaScale;
      ctx.font = `500 ${b.size.toFixed(1)}px ui-monospace, Consolas, monospace`;
      ctx.fillStyle = `rgba(216, 220, 230, ${a.toFixed(3)})`;
      ctx.fillText(b.char, b.x, b.y);
    }

    ctx.restore();
  }

  function updatePhaseIndicator(elapsed) {
    if (elapsed < T.FLY_END) {
      phaseText.textContent = '01 // EMBLEM LOCK-ON';
    } else if (elapsed < T.COCK_START + 60) {
      phaseText.textContent = '02 // CROSS ISOLATION';
    } else if (elapsed < T.SLAM_END) {
      phaseText.textContent = '03 // INWARD CONVERGENCE';
    } else if (elapsed < T.EXTEND_END) {
      phaseText.textContent = '04 // HELIX PROJECTION & 0/1 DECODE';
    } else {
      phaseIndicator.style.opacity = '0';
      setTimeout(() => {
        if (state === 'projects') phaseIndicator.hidden = true;
      }, 450);
    }
  }

  function animate(now) {
    if (state === 'idle') {
      ctxFar.clearRect(0, 0, canvasFar.width, canvasFar.height);
      ctxNear.clearRect(0, 0, canvasNear.width, canvasNear.height);
      rafId = 0;
      return;
    }

    const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
    lastTimestamp = now;

    const elapsed = state === 'transitioning' ? now - animStart : T.EXTEND_END + 2000;

    if (state === 'transitioning') {
      updatePhaseIndicator(elapsed);

      if (elapsed >= T.FLY_END && !dustSpawned) {
        dustSpawned = true;
        spawnPeelDust();
      }

      if (elapsed >= T.IMPACT && !impactSpawned) {
        impactSpawned = true;
        
      }

      if (elapsed >= T.UI_REVEAL && !uiShown) {
        uiShown = true;
        document.body.classList.add('is-projects-mode');
        projectsView.hidden = false; void projectsView.offsetWidth;
        requestAnimationFrame(() => {
          projectsView.classList.add('is-visible');
        });
      }

      if (elapsed >= T.EXTEND_END + 400) {
        state = 'projects';
      }
    }

    config.smoothMouseX += (config.mouseX - config.smoothMouseX) * 0.07;
    config.smoothMouseY += (config.mouseY - config.smoothMouseY) * 0.07;

    const W = config.width;
    const H = config.height;
    const dpr = config.dpr;

    ctxFar.save();
    ctxFar.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctxFar.clearRect(0, 0, W, H);

    ctxNear.save();
    ctxNear.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctxNear.clearRect(0, 0, W, H);

    // 0. 绘制外饰剥离微尘
    if (peelDust.length > 0) {
      ctxNear.save();
      for (let i = peelDust.length - 1; i >= 0; i--) {
        const p = peelDust[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          peelDust.splice(i, 1);
          continue;
        }
        ctxNear.fillStyle = `rgba(222, 214, 198, ${(p.life * 0.58).toFixed(3)})`;
        ctxNear.beginPath();
        ctxNear.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctxNear.fill();
      }
      ctxNear.restore();
    }

    // 1. 背景底层微闪 0 / 1 点阵
    const ambientAlpha = state === 'projects'
      ? 1
      : smoothstep(T.IMPACT + 280, T.EXTEND_END + 100, elapsed);
    drawAmbientBinaryField(ctxFar, now, ambientAlpha);

    // 2. 碰撞前后的精密光学收束环 & 核心柔光（衬托原版精致 SVG 叉）
    if (state === 'transitioning') {
      
    }

    // 3. 碰撞瞬间 (elapsed >= 900) 直接舒展为旋转 3D 磨砂双螺旋并斜向延申
    if (state === 'projects' || elapsed >= 900) {
      const postImpact = state === 'projects' ? 5000 : Math.max(0, elapsed - (900));
      const extendT = state === 'projects'
        ? 1
        : smoothstep(160,1080,postImpact);

      const burstSpin = state === 'transitioning' ? lerp(4.6, 1.48, extendT) : 1.48;
      const burstFlow = state === 'transitioning' ? lerp(360, 195, extendT) : 195;
      config.phase += burstSpin * dt;
      config.flowOffset += burstFlow * dt;

      const isMobile = W < 640;
      const cx = W * 0.5;
      const cy = H * 0.5;

      const fullStartX = W * (isMobile ? 0.14 : 0.15) - config.smoothMouseX * 38;
      const fullStartY = H * (isMobile ? 0.15 : 0.16) - config.smoothMouseY * 32;
      const fullEndX = W * (isMobile ? 0.85 : 0.83) + config.smoothMouseX * 44;
      const fullEndY = H * (isMobile ? 0.81 : 0.78) + config.smoothMouseY * 36;

      // 从中心合拢后的短脊线流畅伸展成斜向全屏 3D 走廊
      const startX = lerp(cx - 42, fullStartX, extendT);
      const startY = lerp(cy - 30, fullStartY, extendT);
      const endX = lerp(cx + 42, fullEndX, extendT);
      const endY = lerp(cy + 30, fullEndY, extendT);

      const diagDx = endX - startX;
      const diagDy = endY - startY;
      const diagLen = Math.hypot(diagDx, diagDy) || 1;
      const unitDiagX = diagDx / diagLen;
      const unitDiagY = diagDy / diagLen;
      const perpX = -unitDiagY;
      const perpY = unitDiagX;

      const numNodes = isMobile ? 58 : 80;
      const fLen = config.focalLength;

      const activeZFar = lerp(140, config.zFar, extendT);
      const activeZNear = lerp(50, config.zNear, extendT);
      const zSpan = Math.max(1, activeZFar - activeZNear);
      const zSpacing = zSpan / numNodes;
      const zShift = config.flowOffset % zSpacing;

      const baseHelixRadius = lerp(14, isMobile ? 84 : 114, easeOutCubic(clamp(postImpact / 520, 0, 1)));
      const splitEnable = state === 'projects' ? 1 : smoothstep(0.45, 0.88, extendT);

      const drawList = [];
      const strandAProjections = [];
      const strandBProjections = [];

      for (let i = 0; i < numNodes; i++) {
        const z = activeZFar - i * zSpacing - zShift;
        if (z < activeZNear || z > activeZFar) continue;

        const progress = (activeZFar - z) / zSpan;
        const easeProg = Math.pow(progress, 0.92);
        const spineX = startX + diagDx * easeProg;
        const spineY = startY + diagDy * easeProg;

        const worldZ = z + config.flowOffset;
        const theta = worldZ * 0.0155 - config.phase;

        let splitRatio = 0;
        if (z < config.zSplitStart) {
          splitRatio = Math.min(1, (config.zSplitStart - z) / (config.zSplitStart - config.zNear)) * splitEnable;
        }

        const flareExpansion = 1 + Math.pow(splitRatio, 1.85) * 0.38;
        const currentRadius = baseHelixRadius * flareExpansion;

        const radialA = Math.cos(theta) * currentRadius;
        const depthA = Math.sin(theta) * currentRadius * 0.9;
        const radialB = Math.cos(theta + Math.PI) * currentRadius;
        const depthB = Math.sin(theta + Math.PI) * currentRadius * 0.9;

        const tiltShift = (config.smoothMouseX * perpX + config.smoothMouseY * perpY) * 42 * extendT;
        const az = z + depthA + tiltShift * Math.cos(theta);
        const bz = z + depthB + tiltShift * Math.cos(theta + Math.PI);

        const scaleA = fLen / Math.max(95, fLen + az);
        const scaleB = fLen / Math.max(95, fLen + bz);

        
        // Map each arm in the original emblem coordinate system onto its strand.
        const u=i/(numNodes-1), s=targetEmblemSize*2.7549668874/512;
        const arm=u<.5?(u-.5)*2*29:(u-.5)*2*45;
        const x=arm*s,y=arm*s*1.11;
        const bend=smoothstep(110,770,postImpact);
        let sxA = spineX + perpX * radialA * scaleA;
        let syA = spineY + perpY * radialA * scaleA;
        let sxB = spineX + perpX * radialB * scaleB;
        let syB = spineY + perpY * radialB * scaleB;

        
        sxA=lerp(cx+x,sxA,bend); syA=lerp(cy+y,syA,bend);
        sxB=lerp(cx-x,sxB,bend); syB=lerp(cy+y,syB,bend);
        const depthNormA = clamp((config.zFar - az) / (config.zFar - config.zNear), 0, 1);
        const depthNormB = clamp((config.zFar - bz) / (config.zFar - config.zNear), 0, 1);

        const nodeA = {
          type: 'node',
          strand: 0,
          z: az,
          x: sxA,
          y: syA,
          scale: scaleA,
          depthNorm: depthNormA,
          split: splitRatio
        };
        const nodeB = {
          type: 'node',
          strand: 1,
          z: bz,
          x: sxB,
          y: syB,
          scale: scaleB,
          depthNorm: depthNormB,
          split: splitRatio
        };

        strandAProjections.push(nodeA);
        strandBProjections.push(nodeB);
        drawList.push(nodeA, nodeB);

        drawList.push({
          type: 'rung',
          z: (az + bz) * 0.5,
          x1: sxA,
          y1: syA,
          x2: sxB,
          y2: syB,
          depthNorm: (depthNormA + depthNormB) * 0.5,
          split: splitRatio
        });

        if (splitRatio > 0.28) {
          const emitChance = splitRatio * 0.34;
          if (Math.random() < emitChance) {
            const outAx = sxA - spineX;
            const outAy = syA - spineY;
            const lenA = Math.hypot(outAx, outAy) || 1;
            emitBinaryDigit(
              sxA + (Math.random() - 0.5) * 9,
              syA + (Math.random() - 0.5) * 9,
              (outAx / lenA) * 14 + unitDiagX * 46,
              (outAy / lenA) * 14 + unitDiagY * 46,
              az,
              0
            );
          }
          if (Math.random() < emitChance) {
            const outBx = sxB - spineX;
            const outBy = syB - spineY;
            const lenB = Math.hypot(outBx, outBy) || 1;
            emitBinaryDigit(
              sxB + (Math.random() - 0.5) * 9,
              syB + (Math.random() - 0.5) * 9,
              (outBx / lenB) * 14 + unitDiagX * 46,
              (outBy / lenB) * 14 + unitDiagY * 46,
              bz,
              1
            );
          }
        }
      }

      const pushSpines = (arr, strand) => {
        for (let i = 0; i < arr.length - 1; i++) {
          const p1 = arr[i];
          const p2 = arr[i + 1];
          drawList.push({
            type: 'spine',
            strand,
            z: (p1.z + p2.z) * 0.5,
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y,
            scale: (p1.scale + p2.scale) * 0.5,
            depthNorm: (p1.depthNorm + p2.depthNorm) * 0.5,
            split: Math.max(p1.split, p2.split)
          });
        }
      };
      pushSpines(strandAProjections, 0);
      pushSpines(strandBProjections, 1);

      drawList.sort((a, b) => b.z - a.z);

      const layerSplitZ = 360;
      const helixFade = state === 'projects' ? 1 : smoothstep(0, 120, postImpact);

      for (let i = 0; i < drawList.length; i++) {
        const item = drawList[i];
        if(item.type!=='spine' && postImpact<760){
          const reveal=smoothstep(340,760,postImpact);
          if(!reveal)continue;
          item.split=1-(1-item.split)*reveal;
        }
        const ctx = item.z < layerSplitZ ? ctxNear : ctxFar;

        if (item.type === 'rung') {
          const alphaFade = Math.max(0, 1 - item.split * 1.55) * helixFade;
          if (alphaFade <= 0.02) continue;
          const baseAlpha = (0.08 + item.depthNorm * 0.34) * alphaFade;
          ctx.save();
          ctx.strokeStyle = `rgba(226, 228, 233, ${baseAlpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.65, 1.65 * (fLen / Math.max(120, fLen + item.z)));

          if (item.split > 0.05) {
            const gap = Math.min(0.46, item.split * 0.5);
            const mid1X = item.x1 + (item.x2 - item.x1) * (0.5 - gap);
            const mid1Y = item.y1 + (item.y2 - item.y1) * (0.5 - gap);
            const mid2X = item.x1 + (item.x2 - item.x1) * (0.5 + gap);
            const mid2Y = item.y1 + (item.y2 - item.y1) * (0.5 + gap);
            ctx.beginPath();
            ctx.moveTo(item.x1, item.y1);
            ctx.lineTo(mid1X, mid1Y);
            ctx.moveTo(mid2X, mid2Y);
            ctx.lineTo(item.x2, item.y2);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(item.x1, item.y1);
            ctx.lineTo(item.x2, item.y2);
            ctx.stroke();
          }
          ctx.restore();
        } else if (item.type === 'spine') {
          const tipFade = Math.max(0, 1 - Math.pow(item.split, 2.0) * 1.12) * helixFade;
          if (tipFade <= 0.02) continue;
          const ribbonWidth = Math.max(1.0, 4.6 * item.scale);
          const alpha = (0.12 + item.depthNorm * 0.56) * tipFade;

          ctx.save();
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(item.x1, item.y1);
          ctx.lineTo(item.x2, item.y2);
          ctx.strokeStyle = item.strand === 0
            ? `rgba(226, 228, 233, ${(alpha * 0.62).toFixed(3)})`
            : `rgba(92, 98, 110, ${(alpha * 0.72).toFixed(3)})`;
          if(postImpact<660){const t=smoothstep(160,660,postImpact), v=item.strand?92:226;ctx.strokeStyle='rgba('+lerp(238,v,t)+','+lerp(215,item.strand?98:228,t)+','+lerp(178,item.strand?110:233,t)+','+lerp(.65*helixFade,alpha*(item.strand?.72:.62),t)+')';}
          ctx.lineWidth = ribbonWidth;
          ctx.stroke();

          if (item.depthNorm > 0.44) {
            ctx.beginPath();
            ctx.moveTo(item.x1, item.y1);
            ctx.lineTo(item.x2, item.y2);
            ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.68).toFixed(3)})`;
            ctx.lineWidth = ribbonWidth * 0.3;
            ctx.stroke();
          }
          ctx.restore();
        } else if (item.type === 'node') {
          const tipFade = Math.max(0, 1 - Math.pow(item.split, 1.9) * 1.15) * helixFade;
          if (tipFade <= 0.02) continue;
          const radius = Math.max(1.3, 6.8 * item.scale * (1 - item.split * 0.34));
          const alpha = (0.24 + item.depthNorm * 0.76) * tipFade;
          drawFrostedObsidianNode(ctx, item.x, item.y, radius, item.depthNorm, item.strand, alpha);
        }
      }
    }

    // 4. 极细精密光学环脉冲
    if (opticalRings.length > 0) {
      ctxNear.save();
      for (let i = opticalRings.length - 1; i >= 0; i--) {
        const sw = opticalRings[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * sw.speed);
        sw.life -= dt * 1.9;
        if (sw.life <= 0) {
          opticalRings.splice(i, 1);
          continue;
        }
        ctxNear.strokeStyle = `rgba(235, 238, 245, ${(sw.life * 0.55).toFixed(3)})`;
        ctxNear.lineWidth = sw.lineW * sw.life;
        ctxNear.beginPath();
        ctxNear.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctxNear.stroke();
      }
      ctxNear.restore();
    }

    // 5. 前景尾端解离出的 0 / 1 进制流
    ctxNear.save();
    ctxNear.textAlign = 'center';
    ctxNear.textBaseline = 'middle';

    for (let i = binaryBits.length - 1; i >= 0; i--) {
      const b = binaryBits[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 1.008;
      b.vy *= 1.008;
      b.life -= b.decay;

      if (Math.random() < 0.035) {
        b.char = b.char === '0' ? '1' : '0';
      }

      if (b.life <= 0) {
        binaryBits.splice(i, 1);
        continue;
      }

      const pulse = 0.84 + 0.16 * Math.sin(now * 0.016 + b.phase);
      const alpha = Math.min(1, b.life * 1.3) * pulse;
      const fontSize = Math.max(8.5, b.baseSize * (1.2 - b.life * 0.25));

      ctxNear.font = `700 ${fontSize.toFixed(1)}px ui-monospace, "JetBrains Mono", Consolas, monospace`;
      if (b.strand === 0) {
        ctxNear.shadowColor = 'rgba(255, 255, 255, 0.45)';
        ctxNear.shadowBlur = 6;
        ctxNear.fillStyle = `rgba(242, 244, 248, ${alpha.toFixed(3)})`;
      } else {
        ctxNear.shadowColor = 'rgba(0, 0, 0, 0.7)';
        ctxNear.shadowBlur = 4;
        ctxNear.fillStyle = `rgba(156, 162, 174, ${(alpha * 0.88).toFixed(3)})`;
      }
      ctxNear.fillText(b.char, b.x, b.y);
    }

    ctxNear.restore();
    ctxFar.restore();

    if (hudBits && Math.floor(now) % 3 === 0) {
      hudBits.textContent = String(binaryBits.length + ambientBits.length).padStart(4, '0');
    }

    rafId = requestAnimationFrame(animate);
  }

  function startTransition(fromRect) {
    cancelAnimationFrame(rafId);
    state = 'transitioning';
    animStart = performance.now();
    lastTimestamp = animStart;
    uiShown = false;
    dustSpawned = false;
    impactSpawned = false;
    config.phase = 0;
    config.flowOffset = 0;
    peelDust.length = 0;
    opticalRings.length = 0;
    binaryBits.length = 0;

    document.body.classList.remove('is-projects-mode');
    document.body.classList.add('is-cooling');
    projectsView.classList.remove('is-visible');
    projectsView.hidden = true;

    entryStage.classList.add('is-cooling');
    triggerBtn.classList.add('is-launched');

    phaseIndicator.hidden = false;
    phaseIndicator.style.opacity = '1';

    // 让 projects.svg 中 X 交叉点 (237.4, 269.8)/512 准确落到屏幕正中 (W/2, H/2)
    const crossCenterNormX = 237.4 / 512;
    const crossCenterNormY = 269.8 / 512;
    const targetX = config.width * 0.5 - targetEmblemSize * crossCenterNormX;
    const targetY = config.height * 0.5 - targetEmblemSize * crossCenterNormY;

    const startRect = fromRect || {
      left: config.width * 0.392 - 41,
      top: config.height * 0.674,
      width: 82,
      height: 82
    };

    flyingEmblem.innerHTML = sourceEmblem.outerHTML;
    flyingEmblem.style.left = `${targetX}px`;
    flyingEmblem.style.top = `${targetY}px`;
    flyingEmblem.style.width = `${targetEmblemSize}px`;
    flyingEmblem.style.height = `${targetEmblemSize}px`;
    flyingEmblem.hidden = false;

    const svgEl = flyingEmblem.querySelector('svg');
    const ornamentsEl = flyingEmblem.querySelector('.emblem-ornaments');
    const crossEl = flyingEmblem.querySelector('.emblem-cross');

    const dx = startRect.left - targetX;
    const dy = startRect.top - targetY;
    const scale = startRect.width / targetEmblemSize;

    // 阶段 1 (0 ~ 460ms): 自真实主页位置果断跃入中心
    svgEl.style.transformOrigin = 'top left';
    svgEl.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 1 },
      { transform: 'translate(0px, 0px) scale(1)', opacity: 1 }
    ], {
      duration: T.FLY_END,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      fill: 'forwards'
    });

    // 阶段 2 (460 ~ 780ms): 外饰优雅剥离消散
    if (ornamentsEl) {
      ornamentsEl.style.transformOrigin = '46.4% 52.7%';
      ornamentsEl.animate([
        { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
        { opacity: 0, transform: 'scale(1.22)', filter: 'blur(4px)' }
      ], {
        delay: T.FLY_END,
        duration: T.PEEL_END - T.FLY_END,
        easing: 'cubic-bezier(0.32, 0, 0.25, 1)',
        fill: 'forwards'
      });
    }


    crossEl.animate([{opacity:1},{opacity:0}],{delay:900,duration:180,fill:'forwards'}).onfinish=()=>flyingEmblem.hidden=true;
    rafId = requestAnimationFrame(animate);
  }

  function returnToEntry() {
    cancelAnimationFrame(rafId);
    state = 'idle';
    binaryBits.length = 0;
    peelDust.length = 0;
    opticalRings.length = 0;
    document.body.classList.remove('is-projects-mode', 'is-cooling');
    projectsView.classList.remove('is-visible');
    projectsView.hidden = true;
    phaseIndicator.hidden = true;
    flyingEmblem.hidden = true;
    triggerBtn.classList.remove('is-launched');
    entryStage.classList.remove('is-cooling');
    ctxFar.clearRect(0, 0, canvasFar.width, canvasFar.height);
    ctxNear.clearRect(0, 0, canvasNear.width, canvasNear.height);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  triggerBtn.addEventListener('click', () => {
    const rect = sourceEmblem.getBoundingClientRect();
    startTransition(rect);
  });

  backBtn.addEventListener('click',()=>{if(document.referrer===new URL('./',location.href).href||document.referrer===new URL('./index.html',location.href).href) history.back();else location.replace('./')});

  replayBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    startTransition(null);
  });

  depthBtn.addEventListener('click', () => {
    const isBehind = document.body.classList.toggle('near-behind');
    depthBtn.setAttribute('aria-pressed', String(!isBehind));
    depthBtn.textContent = isBehind ? '前景穿插：关' : '前景穿插：开';
  });

  window.addEventListener('mousemove', (e) => {
    config.mouseX = (e.clientX / config.width - 0.5) * 2;
    config.mouseY = (e.clientY / config.height - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      config.mouseX = (e.touches[0].clientX / config.width - 0.5) * 2;
      config.mouseY = (e.touches[0].clientY / config.height - 0.5) * 2;
    }
  }, { passive: true });

  document.querySelectorAll('.card-detail-trigger').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = Number(link.dataset.project) || 0;
      const data = PROJECT_DETAILS[idx];
      if (!data) return;
      modalKicker.textContent = data.kicker;
      modalTitle.textContent=data.title;
      const modalLink = document.getElementById('modal-link');
      modalLink.href = data.url;
      modalLink.textContent = data.action;
      modalDesc.textContent = data.desc;
      modalTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
      detailModal.hidden = false;
    });
  });

  const closeModal = () => {
    detailModal.hidden = true;
  };
  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !detailModal.hidden) closeModal();
  });

  window.addEventListener('resize', resizeCanvases, { passive: true });
  resizeCanvases();
  triggerBtn.click();
})();
