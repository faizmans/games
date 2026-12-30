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
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      const maxAniso = (K.Perf && K.Perf.renderer && K.Perf.renderer.capabilities && K.Perf.renderer.capabilities.getMaxAnisotropy)
        ? K.Perf.renderer.capabilities.getMaxAnisotropy()
        : (K.IS_MOBILE ? 8 : 16);
      tex.anisotropy = Math.min(maxAniso, K.IS_MOBILE ? 8 : 16);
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
  // Brick-and-Wood Authentic Ahmedabad Pol Haveli Facade Texture
  function createPolHaveliTexture(brickHex = '#7C4330', woodHex = '#4A2811') {
    const key = `pol_haveli_v70:${brickHex}|${woodHex}`;
    return makeCanvasTexture(512, 512, (ctx, W, H) => {
      ctx.fillStyle = brickHex; ctx.fillRect(0, 0, W, H);
      // Exposed heritage terracotta brick courses
      for (let y = 0; y < H - 110; y += 16) {
        const off = (Math.floor(y / 16) % 2) * 18;
        ctx.fillStyle = 'rgba(28, 12, 6, 0.28)'; ctx.fillRect(0, y, W, 2);
        for (let x = off; x < W; x += 36) ctx.fillRect(x, y, 2, 16);
      }
      // Horizontal carved teak timber tie-beams & cornice bands
      for (let y = 78; y < H - 100; y += 84) {
        ctx.fillStyle = woodHex; ctx.fillRect(0, y, W, 14);
        ctx.fillStyle = 'rgba(255, 224, 178, 0.16)'; ctx.fillRect(0, y, W, 2);
      }
      // Traditional arched Pol shuttered windows with warm amber indoor glow
      for (let y = 16; y < H - 125; y += 84) {
        for (let x = 28; x < W - 44; x += 92) {
          ctx.fillStyle = woodHex; ctx.fillRect(x - 6, y - 4, 56, 56);
          const lit = ((x * 5 + y * 3) % 7) > 2;
          ctx.fillStyle = lit ? '#F59E0B' : '#1E293B';
          ctx.fillRect(x + 2, y + 4, 40, 42);
          ctx.fillStyle = woodHex;
          ctx.fillRect(x + 20, y + 4, 4, 42);
          ctx.fillRect(x + 2, y + 23, 40, 4);
        }
      }
      // Ground-floor wooden Pol otla & carved doorway shutters
      ctx.fillStyle = '#2A1D17'; ctx.fillRect(0, H - 110, W, 110);
      for (let x = 22; x < W - 40; x += 118) {
        ctx.fillStyle = woodHex; ctx.fillRect(x, H - 98, 92, 92);
        ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2; ctx.strokeRect(x + 4, H - 94, 84, 84);
      }
    }, key);
  }

  function createOldCityBuildingTexture(wallHex, shutterHex, winHex) {
    const key = `bldg_v33:${wallHex}|${shutterHex}|${winHex}`;
    return makeCanvasTexture(512, 512, (ctx, W, H) => {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, wallHex);
      bg.addColorStop(0.75, wallHex);
      bg.addColorStop(1, '#262320');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Smooth weathered stucco plaster washes (zero blocky pixel rectangles!)
      for (let i = 0; i < 220; i++) {
        const px = (i * 83) % W, py = (i * 137) % H, r = 10 + (i % 24);
        const rg = ctx.createRadialGradient(px, py, 1, px, py, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,248,238,0.032)' : 'rgba(18,14,10,0.042)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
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

  // Realistic AAA Multi-Tier Ahmedabad Urban Asphalt (Janmarg BRTS Red Corridor, Arterial, City, Brick Pol Lane!)
  function createAsphaltTexture(style = 'city') {
    const cacheKey = `asphalt_v70_${style}`;
    const baseTex = makeCanvasTexture(512, 512, (ctx, W, H) => {
      if (style === 'pol_lane') {
        // Authentic Narrow Old-City Ahmedabad Stone/Brick Paved Pol Lane with Side Drainage Gutters!
        ctx.fillStyle = '#4B433C';
        ctx.fillRect(0, 0, W, H);
        for (let row = 0; row < 16; row++) {
          const y = row * 32;
          const off = (row % 2) * 32;
          for (let x = -32 + off; x < W; x += 64) {
            const shade = ((row * 13 + x) % 5) - 2;
            ctx.fillStyle = shade > 0 ? '#5A5047' : shade < 0 ? '#3E3832' : '#4E463F';
            ctx.fillRect(x + 2, y + 2, 60, 28);
          }
        }
        // Dark weathered roadside stone gutter channels
        ctx.fillStyle = 'rgba(20, 18, 16, 0.45)';
        ctx.fillRect(0, 0, 26, H);
        ctx.fillRect(W - 26, 0, 26, H);
        return;
      }

      // Rich dark charcoal weathered bitumen base
      ctx.fillStyle = style === 'lane' ? '#25262B' : '#1B1E25';
      ctx.fillRect(0, 0, W, H);

      // Authentic Ahmedabad Janmarg BRTS Central Red-Asphalt Bus Corridor!
      if (style === 'brts') {
        const brtsX = Math.round(W * 0.34);
        const brtsW = Math.round(W * 0.32);
        ctx.fillStyle = '#7E2525';
        ctx.fillRect(brtsX, 0, brtsW, H);
        // Subtle bus tire wear tracks inside red BRTS corridor
        ctx.fillStyle = 'rgba(42, 10, 10, 0.34)';
        ctx.fillRect(brtsX + 26, 0, 24, H);
        ctx.fillRect(brtsX + brtsW - 50, 0, 24, H);
        // Crisp white solid BRTS corridor separator lines
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(brtsX - 5, 0, 6, H);
        ctx.fillRect(brtsX + brtsW - 1, 0, 6, H);
        // Dashed yellow central BRTS lane divider
        ctx.fillStyle = '#FACC15';
        for (let dy = 12; dy < H; dy += 64) ctx.fillRect(W / 2 - 2, dy, 4, 34);
        // Painted "BRTS" & "JANMARG" road stencils inside red lane!
        ctx.save();
        ctx.fillStyle = 'rgba(255, 248, 235, 0.78)';
        ctx.font = 'bold 30px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('BRTS', W / 2, H * 0.28);
        ctx.font = 'bold 20px "JetBrains Mono", monospace';
        ctx.fillText('JANMARG', W / 2, H * 0.74);
        ctx.restore();
      }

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
      if (style === 'brts') {
        [52, 104, W - 104, W - 52].forEach((tx) => ctx.fillRect(tx - 10, 0, 20, H));
      } else if (style === 'arterial') {
        [68, 118, 174, 214, W - 214, W - 174, W - 118, W - 68].forEach((tx) => {
          ctx.fillRect(tx - 11, 0, 22, H);
        });
      } else {
        [98, 162, W - 162, W - 98].forEach((tx) => {
          ctx.fillRect(tx - 16, 0, 32, H);
        });
      }

      // Smooth blended bitumen aggregate & organic tonal variation (zero pixelated squares!)
      for (let i = 0; i < 180; i++) {
        const px = (i * 97) % W, py = (i * 173) % H, r = 14 + (i % 28);
        const rg = ctx.createRadialGradient(px, py, 2, px, py, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.055)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 3800; i++) {
        const v = 24 + ((i * 23) % 28);
        ctx.fillStyle = `rgba(${v},${v + 1},${v + 3},0.48)`;
        ctx.fillRect((i * 137) % W, (i * 263) % H, 1.2, 1.2);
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

      // Ultra-smooth satin Emirati tarmac gradient & micro-aggregate
      for (let i = 0; i < 140; i++) {
        const px = (i * 89) % W, py = (i * 163) % H, r = 16 + (i % 30);
        const rg = ctx.createRadialGradient(px, py, 2, px, py, r);
        rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.048)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 2400; i++) {
        const x = (i * 97) % W, y = (i * 151) % H;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.024)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(x, y, 1.1, 1.1);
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

  // =========================================================================
  // AAA SMOOTH PROCEDURAL PBR ROUGHNESS & BUMP MAPS (ZERO PIXELATION!)
  // =========================================================================
  function makeDataMap(w, h, drawFn, cacheKey) {
    if (cacheKey && TEX_CACHE[cacheKey]) return TEX_CACHE[cacheKey];
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.LinearEncoding;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    const maxAniso = (K.Perf && K.Perf.renderer && K.Perf.renderer.capabilities && K.Perf.renderer.capabilities.getMaxAnisotropy)
      ? K.Perf.renderer.capabilities.getMaxAnisotropy() : (K.IS_MOBILE ? 8 : 16);
    tex.anisotropy = Math.min(maxAniso, K.IS_MOBILE ? 8 : 16);
    if (cacheKey) { tex._ktrShared = true; TEX_CACHE[cacheKey] = tex; }
    return tex;
  }

  function createAsphaltPBRMaps(style = 'city') {
    const rKey = `pbr_asp_r_${style}`;
    const bKey = `pbr_asp_b_${style}`;
    const roughnessMap = makeDataMap(512, 512, (ctx, W, H) => {
      // Base matte bitumen roughness ~0.78 (gray 198)
      ctx.fillStyle = 'rgb(198,198,198)';
      ctx.fillRect(0, 0, W, H);
      // Polished tire tracks (smoother roughness ~0.46)
      const tracks = style === 'arterial' ? [82, 174, W - 174, W - 82] : [115, 172, W - 172, W - 115];
      tracks.forEach((tx) => {
        const g = ctx.createLinearGradient(tx - 24, 0, tx + 24, 0);
        g.addColorStop(0, 'rgba(115,115,115,0)');
        g.addColorStop(0.5, 'rgba(110,110,110,0.72)');
        g.addColorStop(1, 'rgba(115,115,115,0)');
        ctx.fillStyle = g; ctx.fillRect(tx - 24, 0, 48, H);
      });
      // Smooth organic damp puddle pockets (glossy dark roughness ~0.12)
      for (let i = 0; i < 18; i++) {
        const px = ((i * 113 + 47) % (W - 60)) + 30;
        const py = ((i * 179 + 31) % (H - 60)) + 30;
        const r = 28 + (i % 4) * 18;
        const pg = ctx.createRadialGradient(px, py, 3, px, py, r);
        pg.addColorStop(0, 'rgba(24,24,24,0.88)');
        pg.addColorStop(0.55, 'rgba(55,55,55,0.52)');
        pg.addColorStop(1, 'rgba(198,198,198,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }, rKey);

    const bumpMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(128,128,128)';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 240; i++) {
        const px = (i * 73) % W, py = (i * 131) % H, r = 6 + (i % 14);
        const bg = ctx.createRadialGradient(px, py, 1, px, py, r);
        bg.addColorStop(0, i % 2 === 0 ? 'rgba(165,165,165,0.22)' : 'rgba(90,90,90,0.22)');
        bg.addColorStop(1, 'rgba(128,128,128,0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }, bKey);

    return { roughnessMap, bumpMap };
  }

  function createBuildingPBRMaps() {
    const roughnessMap = makeDataMap(512, 512, (ctx, W, H) => {
      // Matte lime-plaster wall = roughness 0.88 (224)
      ctx.fillStyle = 'rgb(224,224,224)';
      ctx.fillRect(0, 0, W, H);
      // Mirror-smooth recessed glass windows = roughness 0.10 (26) matching createOldCityBuildingTexture!
      for (let y = 18; y < H - 135; y += 78) {
        for (let x = 24; x < W - 36; x += 82) {
          ctx.fillStyle = 'rgb(24,24,24)';
          ctx.fillRect(x, y, 48, 42);
        }
      }
      // Ground-floor corrugated metal shop shutters = satin roughness 0.44 (112)
      ctx.fillStyle = 'rgb(112,112,112)';
      ctx.fillRect(14, H - 114, W - 28, 102);
    }, 'pbr_oldcity_bldg_r');

    const bumpMap = makeDataMap(512, 512, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(142,142,142)';
      ctx.fillRect(0, 0, W, H);
      // Raised floor cornices
      for (let y = 0; y < H - 120; y += 78) {
        ctx.fillStyle = 'rgb(218,218,218)'; ctx.fillRect(0, y, W, 6);
        ctx.fillStyle = 'rgb(88,88,88)'; ctx.fillRect(0, y + 6, W, 5);
      }
      // Recessed window frames
      for (let y = 18; y < H - 135; y += 78) {
        for (let x = 24; x < W - 36; x += 82) {
          ctx.fillStyle = 'rgb(52,52,52)'; ctx.fillRect(x - 3, y - 2, 54, 46);
          ctx.fillStyle = 'rgb(96,96,96)'; ctx.fillRect(x, y, 48, 42);
        }
      }
      // Corrugated shutter ribs
      for (let y = H - 112; y < H - 14; y += 6) {
        ctx.fillStyle = 'rgb(185,185,185)'; ctx.fillRect(16, y, W - 32, 3);
      }
    }, 'pbr_oldcity_bldg_b');
    return { roughnessMap, bumpMap };
  }

  function createSandstonePBRMaps() {
    const roughnessMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(212,212,212)';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) {
        const px = (i * 59) % W, py = (i * 101) % H, r = 10 + (i % 16);
        const g = ctx.createRadialGradient(px, py, 2, px, py, r);
        g.addColorStop(0, i % 2 === 0 ? 'rgba(170,170,170,0.4)' : 'rgba(242,242,242,0.4)');
        g.addColorStop(1, 'rgba(212,212,212,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }, 'pbr_sandstone_r');
    const bumpMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(168,168,168)';
      ctx.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 22) {
        ctx.fillStyle = 'rgb(64,64,64)'; ctx.fillRect(0, y, W, 2);
        const off = (y / 22) % 2 === 0 ? 0 : 22;
        for (let x = off; x < W; x += 44) ctx.fillRect(x, y, 2, 22);
      }
    }, 'pbr_sandstone_b');
    return { roughnessMap, bumpMap };
  }

  function createSidewalkPBRMaps() {
    const roughnessMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(208,208,208)'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) {
        const px = (i * 67 + 20) % W, py = (i * 97 + 15) % H, r = 20 + (i % 3) * 14;
        const g = ctx.createRadialGradient(px, py, 2, px, py, r);
        g.addColorStop(0, 'rgba(85,85,85,0.65)'); g.addColorStop(1, 'rgba(208,208,208,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }, 'pbr_sidewalk_r');
    const bumpMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(162,162,162)'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgb(68,68,68)'; ctx.lineWidth = 2;
      for (let y = 0; y < H; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        const off = (y / 32) % 2 === 0 ? 0 : 16;
        for (let x = off; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke(); }
      }
    }, 'pbr_sidewalk_b');
    return { roughnessMap, bumpMap };
  }

  function createGroundPBRMaps(baseHex, accentHex, cacheId) {
    const map = makeCanvasTexture(512, 512, (ctx, W, H) => {
      ctx.fillStyle = baseHex; ctx.fillRect(0, 0, W, H);
      // Smooth overlapping radial mineral washes — zero blocky squares!
      for (let i = 0; i < 260; i++) {
        const px = (i * 91) % W, py = (i * 149) % H, r = 18 + (i % 34);
        const rg = ctx.createRadialGradient(px, py, 2, px, py, r);
        rg.addColorStop(0, i % 2 === 0 ? accentHex : 'rgba(0,0,0,0.065)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle smooth stone paving expansion joints
      ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 1.5;
      for (let p = 0; p < W; p += 64) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(W, p); ctx.stroke();
      }
    }, `pbr_gnd_c_${cacheId}`);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;

    const roughnessMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(218,218,218)'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 45; i++) {
        const px = (i * 61) % W, py = (i * 107) % H, r = 16 + (i % 24);
        const g = ctx.createRadialGradient(px, py, 2, px, py, r);
        g.addColorStop(0, i % 3 === 0 ? 'rgba(128,128,128,0.55)' : 'rgba(244,244,244,0.35)');
        g.addColorStop(1, 'rgba(218,218,218,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }, `pbr_gnd_r_${cacheId}`);

    const bumpMap = makeDataMap(256, 256, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(134,134,134)'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 160; i++) {
        const px = (i * 53) % W, py = (i * 89) % H, r = 8 + (i % 14);
        const g = ctx.createRadialGradient(px, py, 1, px, py, r);
        g.addColorStop(0, i % 2 === 0 ? 'rgba(164,164,164,0.28)' : 'rgba(104,104,104,0.28)');
        g.addColorStop(1, 'rgba(134,134,134,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }, `pbr_gnd_b_${cacheId}`);

    return { map, roughnessMap, bumpMap };
  }

  function createDubaiSkyscraperPBR(tintHex) {
    const map = makeCanvasTexture(512, 512, (ctx, W, H) => {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, tintHex);
      bg.addColorStop(0.55, '#1B2D45');
      bg.addColorStop(1, '#0F1826');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Crisp 512x512 architectural glass curtain wall with soft sky gradient reflections & warm luxury interiors!
      for (let y = 10; y < H; y += 26) {
        for (let x = 8; x < W - 8; x += 24) {
          const seed = (x * 13 + y * 29) % 19;
          const wg = ctx.createLinearGradient(x, y, x, y + 18);
          if (seed > 13) {
            wg.addColorStop(0, '#FEF3C7'); wg.addColorStop(0.6, '#D97706'); wg.addColorStop(1, '#78350F');
          } else if (seed > 8) {
            wg.addColorStop(0, '#BAE6FD'); wg.addColorStop(0.5, '#38BDF8'); wg.addColorStop(1, '#0C4A6E');
          } else {
            wg.addColorStop(0, '#475569'); wg.addColorStop(0.5, '#1E293B'); wg.addColorStop(1, '#0F172A');
          }
          ctx.fillStyle = wg;
          ctx.fillRect(x, y, 18, 18);
        }
        // Brushed metallic floor spandrel
        ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
        ctx.fillRect(0, y - 4, W, 3);
      }
    }, `pbr_dxb_sky_c_${tintHex}`);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;

    const roughnessMap = makeDataMap(512, 512, (ctx, W, H) => {
      // Brushed aluminum mullions = 0.36 (92)
      ctx.fillStyle = 'rgb(96,96,96)'; ctx.fillRect(0, 0, W, H);
      // Mirror-smooth curtain wall glass panes = 0.07 (18)!
      ctx.fillStyle = 'rgb(18,18,18)';
      for (let y = 10; y < H; y += 26) {
        for (let x = 8; x < W - 8; x += 24) ctx.fillRect(x, y, 18, 18);
      }
    }, 'pbr_dxb_sky_r');

    const bumpMap = makeDataMap(512, 512, (ctx, W, H) => {
      ctx.fillStyle = 'rgb(192,192,192)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgb(92,92,92)';
      for (let y = 10; y < H; y += 26) {
        for (let x = 8; x < W - 8; x += 24) ctx.fillRect(x, y, 18, 18);
      }
    }, 'pbr_dxb_sky_b');
    return { map, roughnessMap, bumpMap };
  }

  K.Textures = {
    makeCanvasTexture,
    drawZyracLogo,
    createZyracBrandedBoard,
    createShopBoard,
    createOldCityBuildingTexture,
    createPolHaveliTexture,
    createSandstoneTexture,
    createAsphaltTexture,
    createDubaiAsphaltTexture,
    createJunctionTexture,
    createDubaiJunctionTexture,
    createAsphaltPBRMaps,
    createBuildingPBRMaps,
    createSandstonePBRMaps,
    createSidewalkPBRMaps,
    createGroundPBRMaps,
    createDubaiSkyscraperPBR,
    createSidewalkTexture,
    createKerbTexture,
    createRoadArrowTexture,
    createLicensePlate,
    createGlowSprite,
    createSpeechSprite
  };
})(window.KALUPUR);
