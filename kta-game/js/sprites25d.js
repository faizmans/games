window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const SPRITE_CACHE = {};
  const TEX_CACHE_25D = {};

  function hexToRgb(hex) {
    if (typeof hex === 'number') {
      return { r: (hex >> 16) & 255, g: (hex >> 8) & 255, b: hex & 255 };
    }
    const clean = String(hex || '#E2E8F0').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
    const num = parseInt(full, 16) || 0xE2E8F0;
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeHex(hex, delta) {
    const { r, g, b } = hexToRgb(hex);
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v + delta)));
    return `rgb(${cl(r)}, ${cl(g)}, ${cl(b)})`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  // Soft diagonal specular glass reflection streak inside clipped glass region
  function drawGlassReflection(ctx, x, y, w, h, radius) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0.0, 'rgba(15, 23, 42, 0.94)');
    g.addColorStop(0.5, 'rgba(30, 41, 59, 0.90)');
    g.addColorStop(1.0, 'rgba(9, 13, 22, 0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    // Crisp diagonal specular highlight streaks
    ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h);
    ctx.lineTo(x + w * 0.42, y);
    ctx.lineTo(x + w * 0.58, y);
    ctx.lineTo(x + w * 0.24, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.64, y + h);
    ctx.lineTo(x + w * 0.84, y);
    ctx.lineTo(x + w * 0.92, y);
    ctx.lineTo(x + w * 0.72, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.stroke();
  }

  // =========================================================================
  // 1. HIGH-DETAIL LAYERED 2.5D OFFSCREEN VEHICLE SPRITE GENERATOR
  //    (Beveled metallic chassis, panel lines, hood creases, side mirrors,
  //     tinted glass with specular streaks, roof details & soft drop shadow!)
  // =========================================================================
  function createOffscreenVehicleSprite(type = 'Hatchback', colorHex = 0xF1F5F9, opts = {}) {
    const normType = String(type || 'Hatchback');
    const normCol = typeof colorHex === 'number' ? colorHex.toString(16) : String(colorHex || 'f1f5f9');
    const variant = opts.isPolice ? 'police' : (opts.isTaxi ? 'taxi' : (opts.isMilitary ? 'mil' : 'std'));
    const cacheKey = `veh25d:${normType}:${normCol}:${variant}`;
    if (SPRITE_CACHE[cacheKey]) return SPRITE_CACHE[cacheKey];

    const isBus = normType === 'AMTS Bus' || normType === 'BRTS Bus';
    const isScooter = normType === 'Scooter' || normType === 'Superbike';
    const isRixa = normType === 'Auto-Rickshaw' || normType === 'KTR Turbo Rixa';
    const isPolice = opts.isPolice || normType.includes('Police') || normType.includes('Patrol');

    const W = isBus ? 192 : isScooter ? 112 : 160;
    const H = isBus ? 384 : isScooter ? 192 : 300;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const cx = W * 0.5;

    // 1. Soft Blurred Drop Shadow Underneath Vehicle (real ctx.shadowBlur!)
    const drawShadowedBody = (bx, by, bw, bh, rad, fillStyle) => {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 6;
      roundRectPath(ctx, bx, by, bw, bh, rad);
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.restore();
    };

    if (isRixa) {
      // === AHMEDABAD GREEN-AND-YELLOW AUTO-RICKSHAW (CANVAS ROOF FOLDS + FRONT MUDGUARD) ===
      const bw = 90, bh = 188, bx = cx - bw / 2, by = 64;
      const isTurbo = normType === 'KTR Turbo Rixa';
      const bodyGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
      bodyGrad.addColorStop(0, isTurbo ? '#0E7490' : '#14532D');
      bodyGrad.addColorStop(0.5, isTurbo ? '#06B6D4' : '#16A34A');
      bodyGrad.addColorStop(1, isTurbo ? '#0E7490' : '#14532D');

      // Curved Front Mudguard + Single Front Tire Edge
      ctx.fillStyle = '#111318';
      roundRectPath(ctx, cx - 10, by - 22, 20, 34, 6); ctx.fill();
      const mudGrad = ctx.createLinearGradient(cx - 16, by - 14, cx + 16, by - 14);
      mudGrad.addColorStop(0, '#B45309'); mudGrad.addColorStop(0.5, '#FACC15'); mudGrad.addColorStop(1, '#B45309');
      roundRectPath(ctx, cx - 15, by - 15, 30, 26, 12); ctx.fillStyle = mudGrad; ctx.fill();
      // Chrome Headlight Cowling
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath(); ctx.ellipse(cx, by - 10, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.stroke();

      // Rear Tire Edges Slightly Poking Out
      ctx.fillStyle = '#111318';
      roundRectPath(ctx, bx - 7, by + bh - 46, 12, 34, 4); ctx.fill();
      roundRectPath(ctx, bx + bw - 5, by + bh - 46, 12, 34, 4); ctx.fill();

      // Main Lower Green Beveled Chassis + Soft Drop Shadow
      drawShadowedBody(bx, by, bw, bh, 22, bodyGrad);
      // Yellow Mid-Waist Trim Band
      const yelGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
      yelGrad.addColorStop(0, '#CA8A04'); yelGrad.addColorStop(0.5, '#FACC15'); yelGrad.addColorStop(1, '#CA8A04');
      roundRectPath(ctx, bx + 4, by + 6, bw - 8, bh - 12, 18);
      ctx.fillStyle = yelGrad; ctx.fill();

      // Side-View Mirrors on Chrome Stalks
      ctx.fillStyle = '#1E293B';
      roundRectPath(ctx, bx - 12, by + 26, 14, 8, 3); ctx.fill();
      roundRectPath(ctx, bx + bw - 2, by + 26, 14, 8, 3); ctx.fill();

      // Curved Tinted Windshield with Diagonal Specular Streak
      drawGlassReflection(ctx, bx + 11, by + 18, bw - 22, 34, 12);

      // Authentic Textured Canvas Roof with Ribbed Structural Folds!
      const roofGrad = ctx.createLinearGradient(bx + 8, by + 50, bx + bw - 8, by + 50);
      roofGrad.addColorStop(0, '#18181B');
      roofGrad.addColorStop(0.5, '#2E313B');
      roofGrad.addColorStop(1, '#18181B');
      roundRectPath(ctx, bx + 8, by + 48, bw - 16, bh - 62, 14);
      ctx.fillStyle = roofGrad; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
      for (let ry = by + 72; ry < by + bh - 24; ry += 28) {
        ctx.beginPath(); ctx.moveTo(bx + 12, ry); ctx.lineTo(bx + bw - 12, ry); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.moveTo(bx + 12, ry + 3); ctx.lineTo(bx + bw - 12, ry + 3); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      }
      // Rear Yellow Bumper & Engine Louvers
      ctx.fillStyle = '#18181B';
      for (let ly = by + bh - 12; ly < by + bh - 4; ly += 4) ctx.fillRect(cx - 20, ly, 40, 2);

    } else if (isScooter) {
      // === TWO-WHEELER ACTIVA-STYLE SCOOTER / BIKE (HANDLEBARS + MIRRORS + RIDER) ===
      const bw = 38, bh = 114, bx = cx - bw / 2, by = 40;
      // Front & Rear Rubber Tires
      ctx.fillStyle = '#111318';
      roundRectPath(ctx, cx - 7, by - 14, 14, 28, 5); ctx.fill();
      roundRectPath(ctx, cx - 8, by + bh - 12, 16, 26, 5); ctx.fill();

      const pGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
      pGrad.addColorStop(0, shadeHex(colorHex, -35));
      pGrad.addColorStop(0.5, shadeHex(colorHex, 25));
      pGrad.addColorStop(1, shadeHex(colorHex, -35));
      drawShadowedBody(bx, by, bw, bh, 16, pGrad);

      // Visible Curved Chrome Handlebars + Grips + Twin Side Mirrors
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 28, by + 18); ctx.quadraticCurveTo(cx, by + 10, cx + 28, by + 18); ctx.stroke();
      ctx.fillStyle = '#111318';
      ctx.fillRect(cx - 32, by + 15, 10, 6);
      ctx.fillRect(cx + 22, by + 15, 10, 6);
      ctx.beginPath(); ctx.ellipse(cx - 24, by + 8, 6, 4, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 24, by + 8, 6, 4, 0.3, 0, Math.PI * 2); ctx.fill();
      // Front Headlight Cowl
      ctx.fillStyle = '#FEF9C3';
      roundRectPath(ctx, cx - 9, by + 2, 18, 8, 4); ctx.fill();

      // Quilted Saddle Seat & Pillion Chrome Grab Rail
      ctx.fillStyle = '#1E293B';
      roundRectPath(ctx, cx - 13, by + 42, 26, 56, 10); ctx.fill();
      ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, by + 98, 12, 0, Math.PI); ctx.stroke();

      // Top-Down Rider Shoulders & Glossy Helmet
      ctx.fillStyle = '#334155';
      roundRectPath(ctx, cx - 18, by + 38, 36, 22, 10); ctx.fill();
      const hGrad = ctx.createRadialGradient(cx - 3, by + 43, 2, cx, by + 47, 13);
      hGrad.addColorStop(0, '#F8FAFC'); hGrad.addColorStop(0.7, '#94A3B8'); hGrad.addColorStop(1, '#334155');
      ctx.fillStyle = hGrad;
      ctx.beginPath(); ctx.arc(cx, by + 47, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#090D16';
      ctx.beginPath(); ctx.arc(cx, by + 40, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.fill();

    } else if (isBus) {
      // === AHMEDABAD JANMARG BRTS (BLUE/WHITE/ORANGE) & AMTS (RED/CREAM) CITY BUS ===
      const isBrts = normType === 'BRTS Bus';
      const bw = 112, bh = 312, bx = cx - bw / 2, by = 36;
      const baseC = isBrts ? 0xF8FAFC : 0xDC2626;
      const trimC = isBrts ? '#0284C7' : '#FEF3C7';

      // Side-View Stalk Mirrors
      ctx.fillStyle = '#1E293B';
      roundRectPath(ctx, bx - 14, by + 10, 14, 9, 3); ctx.fill();
      roundRectPath(ctx, bx + bw, by + 10, 14, 9, 3); ctx.fill();

      const bGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
      bGrad.addColorStop(0, shadeHex(baseC, -28));
      bGrad.addColorStop(0.5, shadeHex(baseC, 18));
      bGrad.addColorStop(1, shadeHex(baseC, -28));
      drawShadowedBody(bx, by, bw, bh, 18, bGrad);

      // Colored Side Roof Bevel Trim
      ctx.strokeStyle = trimC; ctx.lineWidth = 6;
      roundRectPath(ctx, bx + 5, by + 5, bw - 10, bh - 10, 14); ctx.stroke();

      // Panoramic Tinted Front Windshield & Rear Glass with Diagonal Specular Streaks
      drawGlassReflection(ctx, bx + 10, by + 10, bw - 20, 32, 8);
      drawGlassReflection(ctx, bx + 14, by + bh - 26, bw - 28, 16, 6);

      // Roof Structural Panel Seams + Sleek AC HVAC Pod + Emergency Escape Hatches
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)'; ctx.lineWidth = 2;
      for (let py = by + 76; py < by + bh - 40; py += 58) {
        ctx.beginPath(); ctx.moveTo(bx + 10, py); ctx.lineTo(bx + bw - 10, py); ctx.stroke();
      }
      const acGrad = ctx.createLinearGradient(cx - 32, by + 110, cx + 32, by + 110);
      acGrad.addColorStop(0, '#CBD5E1'); acGrad.addColorStop(0.5, '#F8FAFC'); acGrad.addColorStop(1, '#94A3B8');
      roundRectPath(ctx, cx - 32, by + 108, 64, 96, 12);
      ctx.fillStyle = acGrad; ctx.fill();
      ctx.strokeStyle = isBrts ? '#EA580C' : '#991B1B'; ctx.lineWidth = 3; ctx.stroke();
      // HVAC Vent Grilles
      ctx.fillStyle = '#334155';
      for (let vy = by + 124; vy < by + 190; vy += 14) ctx.fillRect(cx - 22, vy, 44, 6);
      // Front LED Route Strip
      ctx.fillStyle = '#090D16';
      roundRectPath(ctx, cx - 30, by + 2, 60, 10, 3); ctx.fill();
      ctx.fillStyle = isBrts ? '#38BDF8' : '#FACC15';
      ctx.fillRect(cx - 22, by + 5, 44, 4);

    } else {
      // === WHITE/SILVER HATCHBACK, SEDAN, SPORTS CAR OR GJ-01 GUJARAT POLICE PATROL JEEP ===
      const bw = isPolice ? 98 : 92;
      const bh = isPolice ? 216 : 204;
      const bx = cx - bw / 2;
      const by = (H - bh) * 0.5;
      const bodyHex = isPolice ? (opts.isMilitary ? 0x2F3B27 : 0xF8FAFC) : (colorHex || 0xF1F5F9);

      // Front Chrome Bullbar (Police) or Front Bumper Lip & Grille
      if (isPolice) {
        ctx.fillStyle = '#CBD5E1';
        roundRectPath(ctx, cx - 34, by - 10, 68, 12, 4); ctx.fill();
        // Rear Tailgate Mounted Spare Tire
        ctx.fillStyle = '#111318';
        roundRectPath(ctx, cx - 16, by + bh - 4, 32, 14, 5); ctx.fill();
      } else {
        ctx.fillStyle = '#1E293B';
        roundRectPath(ctx, cx - 28, by - 4, 56, 8, 4); ctx.fill();
      }

      // Metallic Beveled Chassis with Linear Gradient + Soft Drop Shadow
      const bGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
      bGrad.addColorStop(0.0, shadeHex(bodyHex, -36));
      bGrad.addColorStop(0.18, shadeHex(bodyHex, 12));
      bGrad.addColorStop(0.50, shadeHex(bodyHex, 34));
      bGrad.addColorStop(0.82, shadeHex(bodyHex, 12));
      bGrad.addColorStop(1.0, shadeHex(bodyHex, -36));
      drawShadowedBody(bx, by, bw, bh, isPolice ? 14 : 20, bGrad);

      // Subtle Door Panel Seams & Sculpted Hood Creases
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.lineWidth = 1.6;
      // Hood shutline + twin sculpted hood power creases
      ctx.beginPath(); ctx.moveTo(bx + 10, by + 54); ctx.lineTo(bx + bw - 10, by + 54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 22, by + 12); ctx.lineTo(cx - 18, by + 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 22, by + 12); ctx.lineTo(cx + 18, by + 52); ctx.stroke();
      // Left & Right Door Panel Seams
      ctx.beginPath(); ctx.moveTo(bx + 4, by + 106); ctx.lineTo(bx + 16, by + 106); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + bw - 4, by + 106); ctx.lineTo(bx + bw - 16, by + 106); ctx.stroke();

      // Side-View Mirrors with Metallic Caps
      ctx.fillStyle = shadeHex(bodyHex, -10);
      ctx.strokeStyle = 'rgba(15,23,42,0.5)'; ctx.lineWidth = 1.2;
      roundRectPath(ctx, bx - 12, by + 58, 14, 9, 4); ctx.fill(); ctx.stroke();
      roundRectPath(ctx, bx + bw - 2, by + 58, 14, 9, 4); ctx.fill(); ctx.stroke();

      // Tinted Front Windshield, Side Windows & Rear Window with Diagonal Specular Streaks!
      drawGlassReflection(ctx, bx + 12, by + 56, bw - 24, 34, 8);
      drawGlassReflection(ctx, bx + 15, by + bh - 44, bw - 30, 26, 7);
      // Side window bevel strips
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      roundRectPath(ctx, bx + 6, by + 92, 8, bh - 138, 4); ctx.fill();
      roundRectPath(ctx, bx + bw - 14, by + 92, 8, bh - 138, 4); ctx.fill();

      // Roof Panel + Sunroof OR Police Light Bar OR Taxi Sign!
      const roofGrad = ctx.createLinearGradient(bx + 15, by + 92, bx + bw - 15, by + 92);
      roofGrad.addColorStop(0, shadeHex(bodyHex, -14));
      roofGrad.addColorStop(0.5, shadeHex(bodyHex, 24));
      roofGrad.addColorStop(1, shadeHex(bodyHex, -14));
      roundRectPath(ctx, bx + 15, by + 90, bw - 30, bh - 136, 10);
      ctx.fillStyle = roofGrad; ctx.fill();

      if (isPolice) {
        // Gujarat Police GJ-01 Blue/Red Hood Stripes + Rooftop Red/Blue Lightbar!
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(cx - 26, by + 8, 10, 44);
        ctx.fillRect(cx + 16, by + 8, 10, 44);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(cx - 16, by + 8, 5, 44);
        ctx.fillRect(cx + 11, by + 8, 5, 44);
        // Rooftop Light Bar Housing
        ctx.fillStyle = '#111318';
        roundRectPath(ctx, cx - 32, by + 104, 64, 16, 4); ctx.fill();
        ctx.fillStyle = '#EF4444';
        roundRectPath(ctx, cx - 29, by + 106, 26, 12, 3); ctx.fill();
        ctx.fillStyle = '#3B82F6';
        roundRectPath(ctx, cx + 3, by + 106, 26, 12, 3); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - 3, by + 107, 6, 10);
      } else if (opts.isTaxi) {
        ctx.fillStyle = '#FACC15';
        roundRectPath(ctx, cx - 18, by + 108, 36, 14, 4); ctx.fill();
        ctx.strokeStyle = '#09090B'; ctx.lineWidth = 1.5; ctx.stroke();
      } else {
        // Tinted Glass Sunroof with Soft Specular Reflection
        drawGlassReflection(ctx, cx - 22, by + 98, 44, 28, 6);
      }

      // Crisp Front LED Headlight Lenses & Rear Red Taillight Lenses
      ctx.fillStyle = '#FEF9C3';
      roundRectPath(ctx, bx + 10, by + 3, 18, 7, 3); ctx.fill();
      roundRectPath(ctx, bx + bw - 28, by + 3, 18, 7, 3); ctx.fill();
      ctx.fillStyle = '#991B1B';
      roundRectPath(ctx, bx + 10, by + bh - 10, 20, 6, 2); ctx.fill();
      roundRectPath(ctx, bx + bw - 30, by + bh - 10, 20, 6, 2); ctx.fill();
    }

    SPRITE_CACHE[cacheKey] = c;
    return c;
  }

  // =========================================================================
  // 2. SHARED SOFT BLURRED DROP SHADOW & RADIAL GRADIENT HEADLIGHT TEXTURES
  // =========================================================================
  function createSoftDropShadowTexture(key = 'soft_drop_shadow') {
    if (TEX_CACHE_25D[key]) return TEX_CACHE_25D[key];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 38;
    ctx.fillStyle = 'rgba(4, 6, 10, 0.72)';
    ctx.beginPath();
    ctx.ellipse(128, 128, 74, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex._ktrShared = true;
    TEX_CACHE_25D[key] = tex;
    return tex;
  }

  function createHeadlightConeTexture() {
    if (TEX_CACHE_25D.headlightCone) return TEX_CACHE_25D.headlightCone;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    // Warm LED Headlight Dual-Beam Cone via createRadialGradient!
    [92, 164].forEach((bx) => {
      const grd = ctx.createRadialGradient(bx, 236, 4, bx, 120, 128);
      grd.addColorStop(0.0, 'rgba(255, 251, 224, 0.85)');
      grd.addColorStop(0.28, 'rgba(254, 240, 180, 0.44)');
      grd.addColorStop(0.65, 'rgba(253, 224, 130, 0.14)');
      grd.addColorStop(1.0, 'rgba(253, 224, 130, 0.0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.moveTo(bx - 12, 244);
      ctx.lineTo(bx - 88, 10);
      ctx.lineTo(bx + 88, 10);
      ctx.lineTo(bx + 12, 244);
      ctx.closePath();
      ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex._ktrShared = true;
    TEX_CACHE_25D.headlightCone = tex;
    return tex;
  }

  // =========================================================================
  // 3. SHADED CLOTHING TEXTURE GENERATOR FOR ARTICULATED 3D HUMANS
  //    (Casual Shirts with Collar/Buttons, Kurtas with Embroidery, Denim, Police Khakis!)
  // =========================================================================
  function createHumanClothingTexture(style = 'casual', baseHex = '#D95D39', accentHex = '#FACC15') {
    const key = `cloth25d:${style}:${baseHex}:${accentHex}`;
    if (TEX_CACHE_25D[key]) return TEX_CACHE_25D[key];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    // Subtle fabric weave gradient + natural shoulder/rib shading
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, shadeHex(baseHex, 18));
    bg.addColorStop(0.55, shadeHex(baseHex, 0));
    bg.addColorStop(1, shadeHex(baseHex, -24));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Soft side seam shadows so torso feels contoured in 2.5D/3D
    const sideL = ctx.createLinearGradient(0, 0, 36, 0);
    sideL.addColorStop(0, 'rgba(0,0,0,0.28)'); sideL.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sideL; ctx.fillRect(0, 0, 36, 256);
    const sideR = ctx.createLinearGradient(256, 0, 220, 0);
    sideR.addColorStop(0, 'rgba(0,0,0,0.28)'); sideR.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sideR; ctx.fillRect(220, 0, 36, 256);

    if (style === 'police') {
      // Gujarat Police Khaki Shirt: Twin Buttoned Breast Pockets + Pen Flap + Brass Badge + Shoulder Epaulettes!
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(122, 0, 12, 256);
      ctx.fillStyle = '#78350F';
      for (let by = 38; by < 230; by += 42) {
        ctx.beginPath(); ctx.arc(128, by, 4, 0, Math.PI * 2); ctx.fill();
      }
      // Twin Khaki Chest Pockets
      [56, 152].forEach((px) => {
        ctx.fillStyle = shadeHex(baseHex, -12);
        ctx.fillRect(px, 64, 48, 54);
        ctx.strokeStyle = 'rgba(30,20,10,0.45)'; ctx.lineWidth = 2;
        ctx.strokeRect(px, 64, 48, 54);
        ctx.beginPath(); ctx.moveTo(px, 78); ctx.lineTo(px + 24, 88); ctx.lineTo(px + 48, 78); ctx.stroke();
      });
      // Brass Police Nameplate & Star Badge
      ctx.fillStyle = '#111827'; ctx.fillRect(156, 46, 40, 11);
      ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(78, 50, 7, 0, Math.PI * 2); ctx.fill();
      // Shoulder Epaulette Stripes
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(14, 4, 42, 16); ctx.fillRect(200, 4, 42, 16);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(14, 20, 42, 6); ctx.fillRect(200, 20, 42, 6);
    } else if (style === 'kurta') {
      // Authentic Gujarati Festive/Daily Kurta: Mandarin Collar Placket + Embroidered Neck Border!
      ctx.fillStyle = shadeHex(baseHex, -16);
      ctx.fillRect(114, 0, 28, 136);
      ctx.strokeStyle = accentHex; ctx.lineWidth = 4;
      ctx.strokeRect(114, 4, 28, 130);
      ctx.fillStyle = '#FFF8E7';
      for (let by = 28; by <= 116; by += 28) {
        ctx.beginPath(); ctx.arc(128, by, 4, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle lower kurta hem geometric border
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(0, 232, 256, 8);
      ctx.globalAlpha = 1.0;
    } else if (style === 'denim') {
      // Authentic Denim Indigo Grain & Double Contrast Stitching
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
      for (let y = 0; y < 256; y += 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, 256); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Casual Collared Shirt / Streetwear Tee with V-Collar Shading & Pocket
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(128, 42); ctx.lineTo(160, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(128, 42); ctx.lineTo(128, 256); ctx.stroke();
      ctx.fillStyle = shadeHex(baseHex, -10);
      ctx.fillRect(156, 68, 42, 46);
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.5; ctx.strokeRect(156, 68, 42, 46);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex._ktrShared = true;
    TEX_CACHE_25D[key] = tex;
    return tex;
  }

  // =========================================================================
  // 4. LIVE 2.5D CANVAS RENDERERS (FOR RADAR & TOP-DOWN LAYERED VIEW!)
  // =========================================================================
  function drawVehicleSprite25D(ctx, veh, x, y, pxPerMeter, rotRad, t) {
    if (!veh) return;
    const isPol = !!veh.isPolice;
    const sprite = createOffscreenVehicleSprite(veh.type, veh.color, {
      isPolice: isPol,
      isMilitary: !!veh.isMilitary,
      isTaxi: !!(K.Customs && K.Customs.meterActive && veh === K.Player.currentVehicle)
    });
    const isBus = veh.type === 'AMTS Bus' || veh.type === 'BRTS Bus';
    const isScooter = veh.type === 'Scooter' || veh.type === 'Superbike';
    const isRixa = veh.type === 'Auto-Rickshaw' || veh.type === 'KTR Turbo Rixa';
    const wM = isBus ? 2.6 : isScooter ? 1.15 : isRixa ? 1.65 : 2.15;
    const lM = isBus ? 7.2 : isScooter ? 2.15 : isRixa ? 3.05 : 4.25;
    const dw = Math.max(5.5, wM * pxPerMeter * 1.65);
    const dh = Math.max(10.0, lM * pxPerMeter * 1.65);
    const steer = veh.steerAngle || 0;
    const blink = Math.floor((t || performance.now() * 0.001) * 3.5) % 2 === 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotRad);

    // 1. Dynamic Warm LED Headlight Cone via createRadialGradient!
    const hlG = ctx.createRadialGradient(0, -dh * 0.44, 1, 0, -dh * 0.92, dh * 0.72);
    hlG.addColorStop(0, 'rgba(255, 250, 210, 0.55)');
    hlG.addColorStop(1, 'rgba(255, 250, 210, 0.0)');
    ctx.fillStyle = hlG;
    ctx.beginPath();
    ctx.moveTo(-dw * 0.28, -dh * 0.42);
    ctx.lineTo(-dw * 0.72, -dh * 1.15);
    ctx.lineTo(dw * 0.72, -dh * 1.15);
    ctx.lineTo(dw * 0.28, -dh * 0.42);
    ctx.closePath();
    ctx.fill();

    // 2. Visible Front Rubber Tire Edges Poking Out During Steering Turns!
    if (!isScooter && Math.abs(steer) > 0.08) {
      ctx.fillStyle = '#0F1117';
      [-dw * 0.34, dw * 0.34].forEach((tx) => {
        ctx.save();
        ctx.translate(tx, -dh * 0.26);
        ctx.rotate(-steer * 0.85);
        ctx.fillRect(-1.4, -2.6, 2.8, 5.2);
        ctx.restore();
      });
    }

    // 3. Blit Pre-Rendered High-Detail Layered Offscreen Sprite!
    ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh);

    // 4. Dynamic Brightening Red Brake Lights & Blinking Amber Turn Signals!
    const spd = veh.vel ? Math.hypot(veh.vel.x, veh.vel.z) : 0;
    if (spd < 1.2 || veh.isDrifting) {
      ctx.fillStyle = 'rgba(255, 42, 42, 0.95)';
      ctx.fillRect(-dw * 0.28, dh * 0.38, dw * 0.16, 2.2);
      ctx.fillRect(dw * 0.12, dh * 0.38, dw * 0.16, 2.2);
    }
    if (blink && Math.abs(steer) > 0.14) {
      const side = steer > 0 ? -1 : 1;
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath(); ctx.arc(side * dw * 0.30, -dh * 0.38, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(side * dw * 0.30, dh * 0.38, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // 5. Police Flashing Red/Blue Bar Glow
    if (isPol && K.PoliceSystem && K.PoliceSystem.wantedStars > 0) {
      const sPhase = K.PoliceSystem.sirenPhase;
      ctx.fillStyle = sPhase ? 'rgba(239, 68, 68, 0.92)' : 'rgba(59, 130, 246, 0.92)';
      ctx.beginPath(); ctx.arc(sPhase ? -dw * 0.14 : dw * 0.14, 0, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawArticulatedHuman25D(ctx, hum, x, y, scale, rotRad, t) {
    const spd = hum.vel ? Math.hypot(hum.vel.x, hum.vel.z) : 0;
    const stride = spd > 0.2 ? Math.sin(hum.walkCycle || 0) * Math.min(1, spd / 2.2) : 0;
    const startled = (hum.dodgeTimer || 0) > 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotRad);
    // Grounded soft shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.ellipse(0, 0.5 * scale, 4.2 * scale, 3.2 * scale, 0, 0, Math.PI * 2); ctx.fill();
    // Alternating animated feet
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-2.4 * scale, (-1.2 + stride * 2.4) * scale, 1.8 * scale, 2.6 * scale);
    ctx.fillRect(0.6 * scale, (-1.2 - stride * 2.4) * scale, 1.8 * scale, 2.6 * scale);
    // Pumping / startled arms
    ctx.fillStyle = hum.skin || '#d99b66';
    const armY = startled ? -3.6 : -stride * 2.2;
    ctx.fillRect(-4.0 * scale, armY * scale, 1.4 * scale, 3.0 * scale);
    ctx.fillRect(2.6 * scale, (startled ? -3.6 : stride * 2.2) * scale, 1.4 * scale, 3.0 * scale);
    // Angled shoulders / shirt
    ctx.fillStyle = hum.isOfficer ? '#C8A97E' : (hum.shirt || '#E85D04');
    roundRectPath(ctx, -3.2 * scale, -1.8 * scale, 6.4 * scale, 3.6 * scale, 1.8 * scale); ctx.fill();
    // Centered head with hair / police cap
    ctx.fillStyle = hum.isOfficer ? '#78350F' : (hum.hair || '#14151A');
    ctx.beginPath(); ctx.arc(0, 0, 2.1 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Expose globally as requested (`createOffscreenVehicleSprite`) + under K.Sprites25D!
  const Sprites25D = {
    cache: SPRITE_CACHE,
    createOffscreenVehicleSprite,
    createSoftDropShadowTexture,
    createHeadlightConeTexture,
    createHumanClothingTexture,
    drawVehicleSprite25D,
    drawArticulatedHuman25D
  };

  if (typeof window !== 'undefined') {
    window.createOffscreenVehicleSprite = createOffscreenVehicleSprite;
  }
  K.Sprites25D = Sprites25D;
})(window.KALUPUR);
