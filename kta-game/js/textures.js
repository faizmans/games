window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  function makeCanvasTexture(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createShopBoard(enTitle, guSub, bgHex, accentHex, w, h) {
    const tex = makeCanvasTexture(512, 128, (ctx, W, H) => {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, W, H);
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
    });
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
  }

  function createOldCityBuildingTexture(wallHex, shutterHex, winHex) {
    return makeCanvasTexture(256, 512, (ctx, W, H) => {
      ctx.fillStyle = wallHex;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      for (let y = 0; y < H; y += 32) ctx.fillRect(0, y, W, 3);
      for (let y = 22; y < H - 135; y += 44) {
        for (let x = 18; x < W - 18; x += 42) {
          ctx.fillStyle = Math.random() > 0.38 ? winHex : '#141720';
          ctx.fillRect(x, y, 24, 26);
          ctx.strokeStyle = '#1F2430';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, 24, 26);
        }
      }
      ctx.fillStyle = shutterHex;
      ctx.fillRect(10, H - 118, W - 20, 118);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      for (let sy = H - 110; sy < H; sy += 10) {
        ctx.beginPath();
        ctx.moveTo(10, sy);
        ctx.lineTo(W - 10, sy);
        ctx.stroke();
      }
    });
  }

  function createSandstoneTexture(baseHex) {
    return makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(45, 22, 10, 0.28)';
      ctx.lineWidth = 2;
      for (let y = 0; y < H; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
        const off = (y / 22) % 2 === 0 ? 0 : 22;
        for (let x = off; x < W; x += 44) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 22);
          ctx.stroke();
        }
      }
    });
  }

  function createAsphaltTexture() {
    return makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#20232B';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 1200; i++) {
        const v = 26 + Math.floor(Math.random() * 24);
        ctx.fillStyle = `rgb(${v},${v + 1},${v + 5})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      ctx.fillStyle = '#E29B47';
      for (let y = 12; y < H; y += 48) ctx.fillRect(W / 2 - 3, y, 6, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.fillRect(8, 0, 4, H);
      ctx.fillRect(W - 12, 0, 4, H);
    });
  }

  function createGlowSprite(hexColor) {
    const tex = makeCanvasTexture(64, 64, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2);
      g.addColorStop(0, hexColor);
      g.addColorStop(0.45, hexColor + '77');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    sp.scale.set(4.5, 4.5, 1);
    return sp;
  }

  function createSpeechSprite(text) {
    const tex = makeCanvasTexture(384, 72, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(14, 15, 19, 0.88)';
      ctx.beginPath();
      ctx.roundRect(8, 8, W - 16, H - 16, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 155, 71, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#F3F4F6';
      ctx.font = '500 22px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, W / 2, H / 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(3.2, 0.62, 1);
    return sp;
  }

  K.Textures = {
    makeCanvasTexture,
    createShopBoard,
    createOldCityBuildingTexture,
    createSandstoneTexture,
    createAsphaltTexture,
    createGlowSprite,
    createSpeechSprite
  };
})(window.KALUPUR);
