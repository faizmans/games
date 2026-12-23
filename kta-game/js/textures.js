window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const TEX_CACHE = {};

  function makeCanvasTexture(w, h, drawFn, cacheKey) {
    if (cacheKey && TEX_CACHE[cacheKey]) return TEX_CACHE[cacheKey];
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const isPOT = (w & (w - 1)) === 0 && (h & (h - 1)) === 0;
    if (!isPOT) {
      // Prevent iOS Safari / WebGL1 NPOT mipmap resize warnings & blurry comic speech bubbles!
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    } else {
      tex.anisotropy = K.IS_MOBILE ? 4 : 8;
    }
    if (cacheKey) { tex._ktrShared = true; TEX_CACHE[cacheKey] = tex; }
    return tex;
  }

  function createShopBoard(enTitle, guSub, bgHex, accentHex, w, h) {
    const key = `board:${enTitle}|${guSub}|${bgHex}|${accentHex}`;
    const tex = makeCanvasTexture(512, 128, (ctx, W, H) => {
      const grd = ctx.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, bgHex);
      grd.addColorStop(1, '#090B10');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      // Subtle glossy header sheen
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(8, 8, W - 16, H * 0.42);

      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, W - 12, H - 12);

      ctx.fillStyle = accentHex;
      ctx.font = 'bold 34px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(enTitle, W / 2, guSub ? H * 0.38 : H * 0.52);

      if (guSub) {
        ctx.fillStyle = '#E5E7EB';
        ctx.font = '600 22px Inter, sans-serif';
        ctx.fillText(guSub, W / 2, H * 0.74);
      }
    }, key);
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
  }

  // Photorealistic Old City Ahmedabad Architectural Facade (Plaster grain, cornices, recessed sky-lit glass & shutters)
  function createOldCityBuildingTexture(wallHex, shutterHex, winHex) {
    const key = `bldg_v33:${wallHex}|${shutterHex}|${winHex}`;
    return makeCanvasTexture(512, 512, (ctx, W, H) => {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, wallHex);
      bg.addColorStop(0.75, wallHex);
      bg.addColorStop(1, '#262320');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = (i % 3 === 0) ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.045)';
        ctx.fillRect((i * 79) % W, (i * 113) % H, 6, 3);
      }
      for (let sx = 18; sx < W; sx += 58) {
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(sx, 0, 14, H - 120);
      }

      for (let y = 0; y < H - 120; y += 78) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(0, y, W, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(0, y + 4, W, 7);
      }

      for (let y = 18; y < H - 135; y += 78) {
        for (let x = 24; x < W - 36; x += 82) {
          ctx.fillStyle = 'rgba(0,0,0,0.46)';
          ctx.fillRect(x - 4, y - 3, 56, 48);

          const lit = ((x * 3 + y * 5) % 11) > 4;
          const wg = ctx.createLinearGradient(x, y, x, y + 42);
          if (lit) {
            wg.addColorStop(0, winHex);
            wg.addColorStop(0.65, '#D97706');
            wg.addColorStop(1, '#78350F');
          } else {
            wg.addColorStop(0, '#27364F');
            wg.addColorStop(0.5, '#151E2E');
            wg.addColorStop(1, '#090D16');
          }
          ctx.fillStyle = wg;
          ctx.fillRect(x, y, 48, 42);

          ctx.fillStyle = lit ? 'rgba(120, 53, 15, 0.22)' : 'rgba(255, 255, 255, 0.06)';
          for (let by = y + 4; by < y + 18; by += 4) ctx.fillRect(x + 2, by, 44, 1.5);

          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.beginPath();
          ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 28, y + 3);
          ctx.lineTo(x + 3, y + 26); ctx.closePath(); ctx.fill();

          ctx.strokeStyle = '#18181B'; ctx.lineWidth = 3;
          ctx.strokeRect(x, y, 48, 42);
          ctx.beginPath();
          ctx.moveTo(x + 24, y); ctx.lineTo(x + 24, y + 42);
          ctx.moveTo(x, y + 21); ctx.lineTo(x + 48, y + 21);
          ctx.stroke();

          ctx.fillStyle = 'rgba(235, 224, 208, 0.45)';
          ctx.fillRect(x - 6, y + 43, 60, 5);
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(x - 5, y + 48, 58, 4);
        }
      }

      ctx.fillStyle = '#292524';
      ctx.fillRect(0, H - 124, W, 124);
      [18, 266].forEach((sx) => {
        const sw = 228;
        const sg = ctx.createLinearGradient(0, H - 114, 0, H);
        sg.addColorStop(0, shutterHex);
        sg.addColorStop(1, '#111318');
        ctx.fillStyle = sg;
        ctx.fillRect(sx, H - 114, sw, 108);
        for (let sy = H - 108; sy < H - 8; sy += 8) {
          ctx.fillStyle = 'rgba(0,0,0,0.36)'; ctx.fillRect(sx, sy, sw, 3);
          ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fillRect(sx, sy + 3, sw, 1);
        }
        ctx.fillStyle = '#09090B'; ctx.fillRect(sx, H - 14, sw, 8);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(sx + 48, H - 20, 26, 5);
        ctx.fillRect(sx + sw - 74, H - 20, 26, 5);
        ctx.strokeStyle = '#09090B'; ctx.lineWidth = 4;
        ctx.strokeRect(sx, H - 114, sw, 108);
      });
    }, key);
  }

  // Weathered Heritage Sandstone / Red-Brick Masonry Texture
  function createSandstoneTexture(baseHex) {
    const key = `stone:${baseHex}`;
    return makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, W, H);

      // Subtle mineral stone variation per block
      for (let row = 0; row < 12; row++) {
        const y = row * 22;
        const off = row % 2 === 0 ? 0 : 22;
        for (let x = -22 + off; x < W; x += 44) {
          const shade = (((row * 17 + x) % 7) - 3) * 0.025;
          ctx.fillStyle = shade > 0 ? `rgba(255,245,230,${shade})` : `rgba(20,10,5,${-shade})`;
          ctx.fillRect(x + 1, y + 1, 42, 20);
        }
      }

      // Crisp recessed mortar joints + highlight bevel
      for (let y = 0; y < H; y += 22) {
        ctx.fillStyle = 'rgba(35, 18, 8, 0.34)'; ctx.fillRect(0, y, W, 2);
        ctx.fillStyle = 'rgba(255, 240, 215, 0.10)'; ctx.fillRect(0, y + 2, W, 1);
        const off = (y / 22) % 2 === 0 ? 0 : 22;
        for (let x = off; x < W; x += 44) {
          ctx.fillStyle = 'rgba(35, 18, 8, 0.30)'; ctx.fillRect(x, y, 2, 22);
        }
      }
    }, key);
  }

  // Realistic AAA Multi-Tier Indian Urban Asphalt (Arterial 4-Lane, City 2-Lane, Bazaar Lane, Roundabout)
  function createAsphaltTexture(style = 'city') {
    const cacheKey = `asphalt_v17_${style}`;
    const baseTex = makeCanvasTexture(512, 512, (ctx, W, H) => {
      // Rich dark charcoal weathered bitumen base
      ctx.fillStyle = style === 'lane' ? '#25262B' : '#1B1E25';
      ctx.fillRect(0, 0, W, H);

      // Subtle roadside gutter dust / sandy edge gradient (authentic Ahmedabad street edges!)
      const gutL = ctx.createLinearGradient(0, 0, 52, 0);
      gutL.addColorStop(0, 'rgba(138, 122, 102, 0.24)');
      gutL.addColorStop(1, 'rgba(138, 122, 102, 0)');
      ctx.fillStyle = gutL; ctx.fillRect(0, 0, 52, H);
      const gutR = ctx.createLinearGradient(W, 0, W - 52, 0);
      gutR.addColorStop(0, 'rgba(138, 122, 102, 0.24)');
      gutR.addColorStop(1, 'rgba(138, 122, 102, 0)');
      ctx.fillStyle = gutR; ctx.fillRect(W - 52, 0, 52, H);

      // Polished dark rubber tire-wear tracks per lane
      ctx.fillStyle = 'rgba(8, 10, 14, 0.34)';
      if (style === 'arterial') {
        [68, 118, 174, 214, W - 214, W - 174, W - 118, W - 68].forEach((tx) => {
          ctx.fillRect(tx - 11, 0, 22, H);
        });
      } else {
        [98, 162, W - 162, W - 98].forEach((tx) => {
          ctx.fillRect(tx - 16, 0, 32, H);
        });
      }

      // Coarse stone aggregate micro-grain + subtle mineral flecks
      for (let i = 0; i < 6200; i++) {
        const v = 22 + ((i * 23) % 34);
        ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
        ctx.fillRect((i * 137) % W, (i * 263) % H, 2, 2);
      }
      // Subtle sunlit quartz aggregate highlights
      ctx.fillStyle = 'rgba(203, 213, 225, 0.08)';
      for (let i = 0; i < 900; i++) {
        ctx.fillRect((i * 199) % W, (i * 311) % H, 2, 2);
      }

      // Subtle repaired bitumen tar crack lines & patched asphalt rectangles
      ctx.fillStyle = 'rgba(12, 14, 18, 0.22)';
      ctx.fillRect(72, 118, 96, 68);
      ctx.fillRect(W - 188, 320, 104, 74);
      ctx.strokeStyle = 'rgba(7, 8, 11, 0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(48, 86); ctx.lineTo(94, 134); ctx.lineTo(82, 198); ctx.lineTo(118, 250);
      ctx.moveTo(W - 76, 260); ctx.lineTo(W - 122, 312); ctx.lineTo(W - 102, 376);
      ctx.stroke();

      // Authentic Thermoplastic Painted Lane Markings!
      if (style === 'arterial') {
        // Double solid amber-gold centerline (4-lane Indian highway / boulevard standard)
        ctx.fillStyle = 'rgba(234, 179, 8, 0.88)';
        ctx.fillRect(W / 2 - 11, 0, 7, H);
        ctx.fillRect(W / 2 + 4, 0, 7, H);
        // Dashed crisp white inner lane dividers
        ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
        for (let y = 18; y < H; y += 96) {
          ctx.fillRect(W * 0.26 - 3, y, 6, 48);
          ctx.fillRect(W * 0.74 - 3, y, 6, 48);
        }
        // Solid crisp white outer shoulder stripes
        ctx.fillStyle = 'rgba(241, 245, 249, 0.74)';
        ctx.fillRect(16, 0, 7, H);
        ctx.fillRect(W - 23, 0, 7, H);
      } else if (style === 'city') {
        // Dashed amber-gold center divider
        ctx.fillStyle = 'rgba(234, 179, 8, 0.84)';
        for (let y = 20; y < H; y += 96) ctx.fillRect(W / 2 - 5, y, 10, 48);
        // Solid white shoulder lines
        ctx.fillStyle = 'rgba(241, 245, 249, 0.62)';
        ctx.fillRect(18, 0, 6, H);
        ctx.fillRect(W - 24, 0, 6, H);
      } else if (style === 'roundabout') {
        // Dashed circular lane divider
        ctx.fillStyle = 'rgba(241, 245, 249, 0.64)';
        for (let y = 16; y < H; y += 72) ctx.fillRect(W / 2 - 4, y, 8, 36);
        ctx.fillStyle = 'rgba(234, 179, 8, 0.68)';
        ctx.fillRect(14, 0, 6, H);
        ctx.fillRect(W - 20, 0, 6, H);
      } else {
        // Narrow Old City Bazaar Lane (subtle worn paver edge borders, faint center dash)
        ctx.fillStyle = 'rgba(226, 155, 71, 0.42)';
        for (let y = 28; y < H; y += 110) ctx.fillRect(W / 2 - 3, y, 6, 42);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.42)';
        ctx.fillRect(14, 0, 5, H);
        ctx.fillRect(W - 19, 0, 5, H);
      }
    }, cacheKey);

    const clone = baseTex.clone();
    clone.needsUpdate = true;
    return clone;
  }

  // Seamless Dark Asphalt Intersection Apron Texture (zero jarring center stripes crossing junctions!)
  function createJunctionTexture() {
    return makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#1B1E25';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 2600; i++) {
        const v = 22 + ((i * 19) % 30);
        ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
        ctx.fillRect((i * 89) % W, (i * 173) % H, 2, 2);
      }
      // Subtle curved turning tire scuffs across the junction
      ctx.strokeStyle = 'rgba(8, 10, 14, 0.30)';
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(W, H, 130, Math.PI, Math.PI * 1.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(W, 0, 130, Math.PI / 2, Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, H, 130, Math.PI * 1.5, Math.PI * 2); ctx.stroke();
    }, 'junction_tarmac_v17');
  }

  // Concrete Paving Slab Sidewalk Texture
  function createSidewalkTexture() {
    const base = makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#62666F';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect((i * 67) % W, (i * 113) % H, 3, 3);
      }
      ctx.strokeStyle = 'rgba(20, 22, 28, 0.42)';
      ctx.lineWidth = 2;
      for (let y = 0; y < H; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        const off = (y / 32) % 2 === 0 ? 0 : 16;
        for (let x = off; x < W; x += 32) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
        }
      }
    }, 'sidewalk_paver_v17');
    const c = base.clone();
    c.needsUpdate = true;
    return c;
  }

  // Authentic Ahmedabad Municipal Corporation (AMC) Alternating Black & White Painted Kerbstones!
  function createKerbTexture() {
    const base = makeCanvasTexture(64, 256, (ctx, W, H) => {
      for (let y = 0; y < H; y += 64) {
        const isWhite = (y / 64) % 2 === 0;
        ctx.fillStyle = isWhite ? '#D6DCE5' : '#1E222B';
        ctx.fillRect(0, y, W, 64);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, y, W, 3);
      }
      // Subtle street weathering near curb base
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect((i * 17) % W, (i * 43) % H, 3, 2);
      }
    }, 'amc_kerb_v17');
    const c = base.clone();
    c.needsUpdate = true;
    return c;
  }

  // Painted Thermoplastic Road Directional Lane Arrow Texture
  function createRoadArrowTexture(kind = 'straight') {
    return makeCanvasTexture(128, 256, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      // Stem
      ctx.fillRect(W / 2 - 12, 86, 24, 146);
      // Arrowhead
      ctx.beginPath();
      ctx.moveTo(W / 2, 18);
      ctx.lineTo(W / 2 + 40, 96);
      ctx.lineTo(W / 2 - 40, 96);
      ctx.closePath();
      ctx.fill();
      if (kind === 'turn') {
        ctx.fillRect(W / 2, 142, 42, 22);
        ctx.beginPath();
        ctx.moveTo(W - 8, 153);
        ctx.lineTo(W - 38, 124);
        ctx.lineTo(W - 38, 182);
        ctx.closePath();
        ctx.fill();
      }
    }, `road_arrow_${kind}_v17`);
  }

  // Authentic GJ-01 Ahmedabad Vehicle License Plate
  function createLicensePlate(plateText = 'GJ-01 ZR 2026', isCommercial = false) {
    const key = `plate:${plateText}|${isCommercial}`;
    const tex = makeCanvasTexture(128, 36, (ctx, W, H) => {
      ctx.fillStyle = isCommercial ? '#FACC15' : '#F8FAFC';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(0, 0, 16, H);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('IND', 8, 22);
      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, W - 4, H - 4);
      ctx.fillStyle = '#090A0F';
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(plateText, W * 0.56, H * 0.54);
    }, key);
    return new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.13),
      new THREE.MeshBasicMaterial({ map: tex })
    );
  }

  function createGlowSprite(hexColor) {
    const key = `glow:${hexColor}`;
    const tex = makeCanvasTexture(64, 64, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2);
      g.addColorStop(0, hexColor);
      g.addColorStop(0.45, hexColor + '77');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }, key);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    sp.scale.set(4.5, 4.5, 1);
    return sp;
  }

  function createSpeechSprite(text, opts = {}) {
    const speaker = (opts && opts.speaker) ? String(opts.speaker).toUpperCase() : '';
    const fillHex = (opts && opts.bg) ? opts.bg : '#FFF7E4';
    const accentHex = (opts && opts.accent) ? opts.accent : '#E85D04';
    const inkHex = '#09090B';
    const raw = String(text || '').trim();
    const isTag = !speaker && raw.length <= 32 && raw.includes('·');

    const tex = makeCanvasTexture(448, isTag ? 80 : 124, (ctx, W, H) => {
      const padX = 12, padTop = speaker ? 22 : 10;
      const tailH = isTag ? 0 : 18;
      const boxH = H - padTop - tailH - 8;
      const boxW = W - padX * 2 - 6;
      const rad = 16;

      const drawBubblePath = (ox, oy) => {
        const x = padX + ox, y = padTop + oy, w = boxW, h = boxH;
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        if (!isTag) {
          ctx.lineTo(x + w * 0.54, y + h);
          ctx.lineTo(x + w * 0.48, y + h + tailH);
          ctx.lineTo(x + w * 0.43, y + h);
        }
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
      };

      // Hard Offset Comic Ink Drop Shadow
      drawBubblePath(5, 5);
      ctx.fillStyle = inkHex;
      ctx.fill();

      // Main Cream / Yellow Comic Bubble Fill + Bold Ink Outline
      drawBubblePath(0, 0);
      ctx.fillStyle = isTag ? '#111217' : fillHex;
      ctx.fill();
      ctx.lineWidth = isTag ? 3.5 : 4.5;
      ctx.strokeStyle = isTag ? accentHex : inkHex;
      ctx.stroke();

      // Optional Comic Speaker Stamp Pill perched on top-left edge
      if (speaker) {
        ctx.font = '800 15px "JetBrains Mono", monospace';
        const tw = Math.min(180, ctx.measureText(speaker).width + 20);
        ctx.fillStyle = inkHex;
        ctx.fillRect(padX + 18, 4, tw, 24);
        ctx.fillStyle = accentHex;
        ctx.fillRect(padX + 15, 2, tw, 24);
        ctx.strokeStyle = inkHex; ctx.lineWidth = 2.5;
        ctx.strokeRect(padX + 15, 2, tw, 24);
        ctx.fillStyle = (accentHex === '#FACC15' || accentHex === '#4ADE80' || accentHex === '#38BDF8') ? '#09090B' : '#FFFFFF';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(speaker, padX + 25, 14);
      }

      // Word-wrap up to 2 crisp comic lines
      ctx.fillStyle = isTag ? '#FFF7E4' : '#09090B';
      ctx.font = isTag ? '700 20px "Space Grotesk", sans-serif' : '700 22px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxW = boxW - 28;
      if (isTag || ctx.measureText(raw).width <= maxW) {
        ctx.fillText(raw, padX + boxW / 2, padTop + boxH / 2 + 1, maxW);
      } else {
        const words = raw.split(/\s+/);
        let l1 = '', l2 = '';
        for (let i = 0; i < words.length; i++) {
          const test = l1 ? `${l1} ${words[i]}` : words[i];
          if (ctx.measureText(test).width <= maxW && !l2) l1 = test;
          else l2 = l2 ? `${l2} ${words[i]}` : words[i];
        }
        if (l2.length > 36) l2 = l2.slice(0, 34) + '…';
        ctx.fillText(l1, padX + boxW / 2, padTop + boxH * 0.34, maxW);
        ctx.fillText(l2, padX + boxW / 2, padTop + boxH * 0.70, maxW);
      }
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(isTag ? 2.75 : 3.45, isTag ? 0.50 : 0.96, 1);
    return sp;
  }

  // Official ZYRAC Brand Palette & Pixel-Exact 3-Band Geometric Z Logo (from favicon-192.png)
  const ZYRAC_BRAND = {
    orange: '#E85D04',
    orangeBright: '#FF7B29',
    orangeHex: 0xE85D04,
    black: '#111113',
    blackHex: 0x111113,
    white: '#FFFFFF',
    whiteHex: 0xFFFFFF
  };

  function drawZyracLogo(ctx, cx, cy, size, opts = {}) {
    const mode = opts.mode || 'card'; // 'card' (white tile + black/orange Z), 'light' (black/orange Z), 'dark' (white/orange Z)
    ctx.save();
    ctx.translate(cx, cy);
    const half = size * 0.5;

    if (mode === 'card' || mode === 'darkCard') {
      const r = size * 0.18;
      ctx.fillStyle = mode === 'darkCard' ? '#111113' : '#FFFFFF';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-half, -half, size, size, r);
      else ctx.rect(-half, -half, size, size);
      ctx.fill();
      if (opts.border !== false) {
        ctx.strokeStyle = '#E85D04';
        ctx.lineWidth = Math.max(2, size * 0.055);
        ctx.stroke();
      }
    }

    const s = (mode === 'card' || mode === 'darkCard') ? size * 0.84 : size;
    const ox = -s * 0.5;
    const oy = -s * 0.5;
    const barColor = (mode === 'dark' || mode === 'darkCard') ? '#FFFFFF' : '#111113';

    // 1. Top Slanted Bar (exact vertices from favicon-192.png)
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.moveTo(ox + s * 0.161, oy + s * 0.120);
    ctx.lineTo(ox + s * 0.854, oy + s * 0.120);
    ctx.lineTo(ox + s * 0.766, oy + s * 0.354);
    ctx.lineTo(ox + s * 0.161, oy + s * 0.354);
    ctx.closePath();
    ctx.fill();

    // 2. Middle Vivid ZYRAC Orange Zigzag Bar (#E85D04)
    ctx.fillStyle = '#E85D04';
    ctx.beginPath();
    ctx.moveTo(ox + s * 0.161, oy + s * 0.411);
    ctx.lineTo(ox + s * 0.812, oy + s * 0.411);
    ctx.lineTo(ox + s * 0.732, oy + s * 0.526);
    ctx.lineTo(ox + s * 0.854, oy + s * 0.526);
    ctx.lineTo(ox + s * 0.854, oy + s * 0.604);
    ctx.lineTo(ox + s * 0.255, oy + s * 0.604);
    ctx.lineTo(ox + s * 0.339, oy + s * 0.484);
    ctx.lineTo(ox + s * 0.161, oy + s * 0.484);
    ctx.closePath();
    ctx.fill();

    // 3. Bottom Slanted Bar
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.moveTo(ox + s * 0.250, oy + s * 0.661);
    ctx.lineTo(ox + s * 0.854, oy + s * 0.661);
    ctx.lineTo(ox + s * 0.854, oy + s * 0.875);
    ctx.lineTo(ox + s * 0.161, oy + s * 0.875);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function createZyracBrandedBoard(title, sub, w, h, opts = {}) {
    const cacheKey = `zyrac_board:${title}|${sub}|${opts.invert ? 1 : 0}`;
    const tex = makeCanvasTexture(640, 144, (ctx, W, H) => {
      const darkBg = !opts.invert;
      const grd = ctx.createLinearGradient(0, 0, W, H);
      if (darkBg) {
        grd.addColorStop(0, '#111113');
        grd.addColorStop(1, '#1C1917');
      } else {
        grd.addColorStop(0, '#FFFFFF');
        grd.addColorStop(1, '#FFF7ED');
      }
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#E85D04';
      ctx.fillRect(0, 0, 14, H);
      ctx.strokeStyle = '#E85D04';
      ctx.lineWidth = 5;
      ctx.strokeRect(4, 4, W - 8, H - 8);

      drawZyracLogo(ctx, 74, H * 0.5, 92, { mode: darkBg ? 'card' : 'light', border: false });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = darkBg ? '#FFFFFF' : '#111113';
      ctx.font = '700 36px "Space Grotesk", sans-serif';
      ctx.fillText(title, 138, H * 0.37);

      ctx.fillStyle = '#E85D04';
      ctx.font = '700 21px "JetBrains Mono", monospace';
      ctx.fillText(sub, 138, H * 0.72);
    }, cacheKey);
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
  }

  K.ZYRAC_BRAND = ZYRAC_BRAND;
  // Sleek Emirati Superhighway Asphalt (Jet-Black Tarmac, UAE Red/White Curbs, Golden Double Median, Multi-Lane Dashes & Cat's-Eye Studs!)
  function createDubaiAsphaltTexture(style = 'city') {
    const cacheKey = `dxb_asphalt_v56_${style}`;
    const baseTex = makeCanvasTexture(512, 512, (ctx, W, H) => {
      ctx.fillStyle = style === 'arterial' ? '#13161E' : '#181C25';
      ctx.fillRect(0, 0, W, H);

      // Subtle micro-aggregate asphalt grain (clean UAE superhighway sheen)
      for (let i = 0; i < 3600; i++) {
        const x = (i * 97) % W, y = (i * 151) % H;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(x, y, 2, 2);
      }

      // Authentic UAE Red-and-White Painted Road Curbs along both outer edges!
      for (let y = 0; y < H; y += 64) {
        ctx.fillStyle = (Math.floor(y / 64) % 2 === 0) ? '#DC2626' : '#F8FAFC';
        ctx.fillRect(0, y, 10, 64);
        ctx.fillRect(W - 10, y, 10, 64);
      }
      // Crisp bright white outer shoulder edge lines
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(16, 0, 5, H);
      ctx.fillRect(W - 21, 0, 5, H);

      // Double UAE Amber-Gold Center Divider Lines + Glowing Cat's-Eye Reflector Studs!
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(W / 2 - 9, 0, 5, H);
      ctx.fillRect(W / 2 + 4, 0, 5, H);
      for (let y = 24; y < H; y += 64) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(W / 2 - 2, y, 4, 8);
      }

      // Crisp Multi-Lane White Dashed Markings (6-lane arterial vs 4-lane boulevard)
      ctx.fillStyle = 'rgba(248, 250, 252, 0.90)';
      const laneXs = style === 'arterial' ? [102, 178, W - 178, W - 102] : [136, W - 136];
      laneXs.forEach((lx) => {
        for (let y = 14; y < H; y += 72) {
          ctx.fillRect(lx - 3, y, 6, 36);
        }
      });
    }, cacheKey);
    const clone = baseTex.clone();
    clone.wrapS = clone.wrapT = THREE.RepeatWrapping;
    clone.needsUpdate = true;
    return clone;
  }

  function createDubaiJunctionTexture() {
    return makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#151922'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect((i * 73) % W, (i * 119) % H, 3, 3);
      }
      // Crisp yellow box-junction border accent & white crosswalk ticks
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, W - 96, H - 96);
      ctx.fillStyle = 'rgba(248, 250, 252, 0.65)';
      for (let s = 68; s < W - 68; s += 20) {
        ctx.fillRect(s, 14, 10, 22);
        ctx.fillRect(s, H - 36, 10, 22);
        ctx.fillRect(14, s, 22, 10);
        ctx.fillRect(W - 36, s, 22, 10);
      }
    }, 'dxb_junction_v56');
  }

  K.Textures = {
    makeCanvasTexture,
    drawZyracLogo,
    createZyracBrandedBoard,
    createShopBoard,
    createOldCityBuildingTexture,
    createSandstoneTexture,
    createAsphaltTexture,
    createDubaiAsphaltTexture,
    createJunctionTexture,
    createDubaiJunctionTexture,
    createSidewalkTexture,
    createKerbTexture,
    createRoadArrowTexture,
    createLicensePlate,
    createGlowSprite,
    createSpeechSprite
  };
})(window.KALUPUR);
