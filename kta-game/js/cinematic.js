window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // =========================================================================
  // 1. PROCEDURAL PER-PIXEL ATMOSPHERIC SCATTERING SKY DOME (ZERO PIXELS!)
  // =========================================================================
  const SKY_VERT = `
    varying vec3 vWorldDir;
    void main() {
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const SKY_FRAG = `
    precision highp float;
    uniform vec3 uZenith;
    uniform vec3 uHorizon;
    uniform vec3 uGround;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform float uTime;
    uniform float uNight;
    uniform float uCloudCover;
    varying vec3 vWorldDir;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0, amp = 0.52;
      for (int i = 0; i < 4; i++) {
        v += amp * vnoise(p);
        p = p * 2.03 + vec2(17.1, 31.7);
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 d = normalize(vWorldDir);
      float h = clamp(d.y, -0.3, 1.0);

      // Smooth Rayleigh atmospheric gradient (horizon -> zenith)
      float skyT = pow(max(0.0, h), 0.52);
      vec3 col = mix(uHorizon, uZenith, skyT);
      if (h < 0.0) {
        col = mix(uHorizon, uGround, smoothstep(0.0, -0.22, h));
      }

      // Warm Mie solar scattering halo + crisp solar disc
      vec3 sDir = normalize(uSunDir);
      float sunCos = max(0.0, dot(d, sDir));
      float sunHalo = pow(sunCos, 6.0) * 0.42 + pow(sunCos, 42.0) * 0.65;
      float sunDisc = smoothstep(0.9986, 0.9995, sunCos) * 2.4;
      col += uSunColor * (sunHalo + sunDisc) * (1.0 - uNight * 0.85) * smoothstep(-0.08, 0.08, d.y);

      // Smooth Volumetric-Look FBM Clouds above horizon (zero pixel edges!)
      if (d.y > 0.02) {
        vec2 cuv = d.xz / (d.y + 0.18) * 1.15 + vec2(uTime * 0.008, uTime * 0.004);
        float c1 = fbm(cuv);
        float c2 = fbm(cuv * 2.1 - vec2(uTime * 0.005, 0.0));
        float cloud = smoothstep(0.46 - uCloudCover * 0.16, 0.78, c1 * 0.72 + c2 * 0.28);
        float horizonFade = smoothstep(0.02, 0.22, d.y);
        float sunLit = 0.55 + 0.45 * pow(sunCos, 3.0);
        vec3 cloudBase = mix(uHorizon * 0.82, vec3(1.0, 0.96, 0.90), 0.48 - uNight * 0.35);
        vec3 cloudCol = mix(cloudBase, uSunColor * 1.15, sunLit * (1.0 - uNight * 0.8));
        col = mix(col, cloudCol, cloud * horizonFade * (0.48 + uCloudCover * 0.36));
      }

      // Crisp subtle twinkling stars at night
      if (uNight > 0.25 && d.y > 0.08) {
        vec2 suv = floor(d.xz / (d.y + 0.12) * 130.0);
        float st = hash21(suv);
        if (st > 0.9945) {
          float tw = 0.65 + 0.35 * sin(uTime * 2.4 + st * 90.0);
          col += vec3(0.88, 0.93, 1.0) * tw * uNight * smoothstep(0.08, 0.32, d.y);
        }
      }

      // Anti-banding sub-LSB dither
      float dith = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
      gl_FragColor = vec4(max(col + dith, vec3(0.0)), 1.0);
    }
  `;

  // =========================================================================
  // 2. REAL-TIME PLANAR WET-GROUND REFLECTION SHADER (FRESNEL + PUDDLES!)
  // =========================================================================
  const WET_VERT = `
    uniform mat4 uReflectMatrix;
    varying vec4 vReflectCoord;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      vReflectCoord = uReflectMatrix * wp;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const WET_FRAG = `
    precision highp float;
    uniform sampler2D uReflectTex;
    uniform float uWetness;
    uniform float uTime;
    uniform float uRainRate;
    uniform vec3 uTint;
    varying vec4 vReflectCoord;
    varying vec3 vWorldPos;

    float hash21(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.12);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
        mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    void main() {
      if (uWetness <= 0.01) discard;
      vec2 uv = (vReflectCoord.xy / max(0.0001, vReflectCoord.w)) * 0.5 + 0.5;
      if (uv.x < 0.002 || uv.x > 0.998 || uv.y < 0.002 || uv.y > 0.998) discard;

      // Smooth organic multi-scale road puddle mask (world-space, never pixelated!)
      vec2 wp = vWorldPos.xz;
      float pLarge = vnoise(wp * 0.048);
      float pMed   = vnoise(wp * 0.145 + vec2(7.3, 2.9));
      float pFine  = vnoise(wp * 0.42  - vec2(3.1, 9.4));
      float puddleRaw = pLarge * 0.58 + pMed * 0.30 + pFine * 0.12;

      // In Clear weather: realistic damp roadside puddles & polished bitumen sheen
      // In Monsoon/Storm: expansive shimmering wet-mirror streets!
      float threshold = mix(0.62, 0.24, uWetness);
      float puddleMask = smoothstep(threshold, threshold + 0.22, puddleRaw);
      float baseSheen = uWetness * 0.20;

      // Subtle animated raindrop ripple distortion on wet puddles
      float ripAmt = (0.0014 + uRainRate * 0.0045) * puddleMask;
      vec2 rip = vec2(
        sin(wp.x * 3.8 + uTime * 5.2 + wp.y * 1.9),
        cos(wp.y * 4.1 - uTime * 4.8 + wp.x * 1.6)
      ) * ripAmt;

      vec2 sampleUv = clamp(uv + rip, vec2(0.002), vec2(0.998));
      // Soft 5-tap reflection blur for realistic satin-asphalt vs crisp puddle mirror
      vec2 blurOff = vec2(mix(0.0032, 0.0009, puddleMask));
      vec3 refl = texture2D(uReflectTex, sampleUv).rgb * 0.44
                + texture2D(uReflectTex, clamp(sampleUv + vec2(blurOff.x, 0.0), 0.002, 0.998)).rgb * 0.14
                + texture2D(uReflectTex, clamp(sampleUv - vec2(blurOff.x, 0.0), 0.002, 0.998)).rgb * 0.14
                + texture2D(uReflectTex, clamp(sampleUv + vec2(0.0, blurOff.y), 0.002, 0.998)).rgb * 0.14
                + texture2D(uReflectTex, clamp(sampleUv - vec2(0.0, blurOff.y), 0.002, 0.998)).rgb * 0.14;

      // Real Schlick Fresnel: glancing angles along highway reflect strongly!
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float NdotV = clamp(viewDir.y, 0.0, 1.0);
      float fresnel = 0.06 + 0.94 * pow(1.0 - NdotV, 3.6);

      // Fade cleanly into distance fog so reflections blend seamlessly at horizon
      float camDist = length(cameraPosition - vWorldPos);
      float distFade = 1.0 - smoothstep(110.0, 290.0, camDist);

      float alpha = clamp((puddleMask * (0.28 + uWetness * 0.56) + baseSheen) * fresnel * distFade, 0.0, 0.78);
      if (alpha < 0.012) discard;

      // Slight darkening inside puddles + tinted sky/neon mirror bounce
      vec3 finalCol = refl * uTint;
      gl_FragColor = vec4(finalCol, alpha);
    }
  `;

  // =========================================================================
  // 3. SINGLE-PASS UNIFIED CINEMATIC POST-PROCESSING SHADER
  //    (Smooth FXAA + Depth-of-Field Bokeh + Volumetric Sun God-Rays +
  //     Subtle Optical Bloom + Film-Like ACES Color Grading & Anti-Banding!)
  // =========================================================================
  const POST_VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const POST_FRAG = `
    precision highp float;
    uniform sampler2D tColor;
    uniform sampler2D tDepth;
    uniform vec2 uResolution;
    uniform float uNear;
    uniform float uFar;
    uniform float uHasDepth;
    uniform float uFocusDist;
    uniform float uDofStrength;
    uniform vec2 uSunUV;
    uniform vec3 uSunColor;
    uniform float uSunStrength;
    uniform float uNight;
    uniform float uWarmth;
    uniform float uBloomStrength;
    uniform float uTime;
    varying vec2 vUv;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    float linearizeDepth(float z) {
      float ndc = z * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / max(0.0001, (uFar + uNear - ndc * (uFar - uNear)));
    }

    // Smooth FXAA edge anti-aliasing eliminates diagonal pixel stair-steps!
    vec3 sampleFXAA(vec2 uv, vec2 px) {
      vec3 cM  = texture2D(tColor, uv).rgb;
      vec3 cNW = texture2D(tColor, uv + vec2(-px.x,  px.y)).rgb;
      vec3 cNE = texture2D(tColor, uv + vec2( px.x,  px.y)).rgb;
      vec3 cSW = texture2D(tColor, uv + vec2(-px.x, -px.y)).rgb;
      vec3 cSE = texture2D(tColor, uv + vec2( px.x, -px.y)).rgb;

      float lM  = luma(cM);
      float lNW = luma(cNW), lNE = luma(cNE), lSW = luma(cSW), lSE = luma(cSE);
      float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
      float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
      float contrast = lMax - lMin;
      if (contrast < max(0.045, lMax * 0.12)) return cM;

      vec2 dir = vec2(
        -((lNW + lNE) - (lSW + lSE)),
         ((lNW + lSW) - (lNE + lSE))
      );
      float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
      float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
      dir = clamp(dir * rcpDirMin, vec2(-4.0), vec2(4.0)) * px;

      vec3 rgbA = 0.5 * (
        texture2D(tColor, uv + dir * (1.0 / 3.0 - 0.5)).rgb +
        texture2D(tColor, uv + dir * (2.0 / 3.0 - 0.5)).rgb
      );
      vec3 rgbB = rgbA * 0.5 + 0.25 * (
        texture2D(tColor, uv + dir * -0.5).rgb +
        texture2D(tColor, uv + dir *  0.5).rgb
      );
      float lB = luma(rgbB);
      return (lB < lMin || lB > lMax) ? rgbA : rgbB;
    }

    // True ACES Filmic Tone Mapping Curve (Cinema Highlight Roll-Off)
    vec3 acesFilm(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    float ign(vec2 p) {
      return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
    }

    void main() {
      vec2 px = 1.0 / max(vec2(1.0), uResolution);
      vec3 col = sampleFXAA(vUv, px);

      // 1. SUBTLE HARDWARE DEPTH OF FIELD (8-Tap Poisson Disc Bokeh!)
      float centerDepth = uFar;
      if (uHasDepth > 0.5) {
        centerDepth = linearizeDepth(texture2D(tDepth, vUv).r);
        float farStart = uFocusDist + mix(32.0, 8.0, clamp(uDofStrength - 0.45, 0.0, 1.0));
        float farEnd   = uFocusDist + mix(240.0, 68.0, clamp(uDofStrength - 0.45, 0.0, 1.0));
        float cocFar   = smoothstep(farStart, farEnd, centerDepth);
        float cocNear  = (uDofStrength > 0.6) ? smoothstep(uFocusDist * 0.55, 1.4, centerDepth) * 0.45 : 0.0;
        float coc      = max(cocFar, cocNear) * uDofStrength;

        if (coc > 0.025) {
          float rad = coc * mix(2.2, 4.4, clamp(uDofStrength, 0.0, 1.0));
          vec3 acc = col * 0.24;
          float wSum = 0.24;
          vec2 taps[8];
          taps[0] = vec2( 0.92,  0.38); taps[1] = vec2(-0.92, -0.38);
          taps[2] = vec2(-0.38,  0.92); taps[3] = vec2( 0.38, -0.92);
          taps[4] = vec2( 0.52, -0.52); taps[5] = vec2(-0.52,  0.52);
          taps[6] = vec2( 0.52,  0.52); taps[7] = vec2(-0.52, -0.52);
          for (int i = 0; i < 8; i++) {
            vec2 suv = clamp(vUv + taps[i] * px * rad, vec2(0.002), vec2(0.998));
            float sD = linearizeDepth(texture2D(tDepth, suv).r);
            // Foreground protection: never bleed out-of-focus background over sharp player/car!
            float w = (sD > uFocusDist + 6.0 || cocNear > 0.1) ? 0.095 : 0.015;
            acc += texture2D(tColor, suv).rgb * w;
            wSum += w;
          }
          col = acc / wSum;
        }
      }

      // Convert perceptual sRGB render-target -> true Linear space for physically accurate Bloom, God-Rays & ACES!
      vec3 lin = pow(max(col, vec3(0.0)), vec3(2.2));

      // 2. SUBTLE OPTICAL BLOOM & HEADLIGHT/NEON HALATION
      if (uBloomStrength > 0.01) {
        vec3 bloom = vec3(0.0);
        vec2 bStep = px * 3.8;
        vec3 s0 = texture2D(tColor, clamp(vUv + vec2( bStep.x,  bStep.y), 0.002, 0.998)).rgb;
        vec3 s1 = texture2D(tColor, clamp(vUv + vec2(-bStep.x,  bStep.y), 0.002, 0.998)).rgb;
        vec3 s2 = texture2D(tColor, clamp(vUv + vec2( bStep.x, -bStep.y), 0.002, 0.998)).rgb;
        vec3 s3 = texture2D(tColor, clamp(vUv + vec2(-bStep.x, -bStep.y), 0.002, 0.998)).rgb;
        vec2 bStep2 = px * 8.4;
        vec3 s4 = texture2D(tColor, clamp(vUv + vec2( bStep2.x, 0.0), 0.002, 0.998)).rgb;
        vec3 s5 = texture2D(tColor, clamp(vUv + vec2(-bStep2.x, 0.0), 0.002, 0.998)).rgb;
        vec3 s6 = texture2D(tColor, clamp(vUv + vec2(0.0,  bStep2.y), 0.002, 0.998)).rgb;
        vec3 s7 = texture2D(tColor, clamp(vUv + vec2(0.0, -bStep2.y), 0.002, 0.998)).rgb;
        float thresh = mix(0.74, 0.56, uNight);
        bloom += max(s0 - thresh, 0.0) + max(s1 - thresh, 0.0) + max(s2 - thresh, 0.0) + max(s3 - thresh, 0.0);
        bloom += (max(s4 - thresh, 0.0) + max(s5 - thresh, 0.0) + max(s6 - thresh, 0.0) + max(s7 - thresh, 0.0)) * 0.65;
        lin += pow(bloom * 0.25, vec3(1.6)) * (uBloomStrength * 0.42);
      }

      // 3. VOLUMETRIC SUNLIGHT (SCREEN-SPACE GOD-RAYS & SOLAR SCATTERING!)
      if (uSunStrength > 0.01) {
        vec2 toSun = uSunUV - vUv;
        float sunDist = length(toSun);
        vec2 stepVec = toSun * (1.0 / 10.0) * min(0.78, 0.55 / max(0.25, sunDist));
        float jitter = ign(gl_FragCoord.xy + fract(uTime) * 19.0);
        vec2 rayUv = vUv + stepVec * jitter;
        float raySum = 0.0;
        float decay = 1.0;
        for (int i = 0; i < 10; i++) {
          rayUv += stepVec;
          if (rayUv.x > 0.002 && rayUv.x < 0.998 && rayUv.y > 0.002 && rayUv.y < 0.998) {
            float skyMask = 1.0;
            if (uHasDepth > 0.5) {
              float rDepth = linearizeDepth(texture2D(tDepth, rayUv).r);
              skyMask = smoothstep(uFar * 0.28, uFar * 0.78, rDepth);
            }
            float br = smoothstep(0.50, 0.98, luma(texture2D(tColor, rayUv).rgb));
            raySum += br * skyMask * decay;
          }
          decay *= 0.85;
        }
        float radialFalloff = smoothstep(1.38, 0.0, sunDist);
        vec3 sunLin = pow(max(uSunColor, vec3(0.0)), vec3(2.2));
        lin += sunLin * (raySum * 0.085 * uSunStrength * radialFalloff);
      }

      // 4. FILM-LIKE COLOR GRADING (ACES Filmic + Split-Tone + Subtle Cinema Contrast & Vignette!)
      lin *= mix(1.14, 1.24, uNight);
      vec3 mapped = acesFilm(lin);
      vec3 graded = pow(max(mapped, vec3(0.0)), vec3(1.0 / 2.2));

      // Gentle Cinema Saturation & Warm-Gold Highlights / Cool-Teal Shadows Split-Tone
      float lum = luma(graded);
      graded = mix(vec3(lum), graded, 1.12);
      vec3 shadowTint = mix(vec3(0.95, 0.99, 1.05), vec3(0.89, 0.96, 1.07), uNight);
      vec3 highTint   = mix(vec3(1.04, 1.00, 0.94), vec3(1.02, 0.98, 1.04), uNight * 0.65);
      graded *= mix(shadowTint, highTint, smoothstep(0.16, 0.82, lum));
      graded = mix(graded, graded * vec3(1.04, 0.99, 0.93), uWarmth * 0.28);

      // Subtle cinema S-curve contrast & soft optical lens vignette
      graded = mix(graded, graded * graded * (3.0 - 2.0 * graded), 0.14);
      vec2 vPos = vUv * 2.0 - 1.0;
      float vig = 1.0 - dot(vPos, vPos) * 0.12;
      graded *= clamp(vig, 0.80, 1.0);

      // Anti-banding sub-LSB interleaved gradient dither (zero color steps or pixels!)
      graded += (ign(gl_FragCoord.xy) - 0.5) / 255.0;

      gl_FragColor = vec4(clamp(graded, 0.0, 1.0), 1.0);
    }
  `;

  // =========================================================================
  // MERGE ROAD FOOTPRINTS INTO 1 DRAW-CALL WET PLANAR REFLECTION GEOMETRY!
  // =========================================================================
  function buildMergedWetGeometry(edges, junctions, isAhmedabad) {
    const pos = [];
    const pushQuad = (x1, z1, x2, z2, width, y, jRadA, jRadB) => {
      const dx = x2 - x1, dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      if (len < 1.0) return;
      const fx = dx / len, fz = dz / len;
      const rx = fz * (width * 0.5), rz = -fx * (width * 0.5);
      const aT = jRadA > 0 ? Math.min(len * 0.44, Math.max(0, jRadA - 1.15)) : -0.04;
      const bT = jRadB > 0 ? Math.min(len * 0.44, Math.max(0, jRadB - 1.15)) : -0.04;
      const sx1 = x1 + fx * aT, sz1 = z1 + fz * aT;
      const sx2 = x2 - fx * bT, sz2 = z2 - fz * bT;
      const p0 = [sx1 - rx, y, sz1 - rz];
      const p1 = [sx1 + rx, y, sz1 + rz];
      const p2 = [sx2 + rx, y, sz2 + rz];
      const p3 = [sx2 - rx, y, sz2 - rz];
      pos.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
    };
    const pushDisc = (cx, cz, radius, y, segs = 22) => {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        pos.push(
          cx, y, cz,
          cx + Math.cos(a1) * radius, y, cz + Math.sin(a1) * radius,
          cx + Math.cos(a0) * radius, y, cz + Math.sin(a0) * radius
        );
      }
    };
    const pushRing = (cx, cz, rIn, rOut, y, segs = 36) => {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        pos.push(
          cx + c0 * rIn, y, cz + s0 * rIn,
          cx + c1 * rOut, y, cz + s1 * rOut,
          cx + c0 * rOut, y, cz + s0 * rOut,
          cx + c0 * rIn, y, cz + s0 * rIn,
          cx + c1 * rIn, y, cz + s1 * rIn,
          cx + c1 * rOut, y, cz + s1 * rOut
        );
      }
    };

    const nodes = K.RoadGraph ? K.RoadGraph.nodes : [];
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.isBridge || e.isRoundabout) continue;
      const nA = nodes[e.a], nB = nodes[e.b];
      const inRbA = isAhmedabad && nA && Math.hypot(nA.x + 6, nA.z + 68) < 13.5;
      const inRbB = isAhmedabad && nB && Math.hypot(nB.x + 6, nB.z + 68) < 13.5;
      const rA = inRbA ? 4.8 : (nA ? (nA.junctionRadius || 0) : 0);
      const rB = inRbB ? 4.8 : (nB ? (nB.junctionRadius || 0) : 0);
      pushQuad(e.ax, e.az, e.bx, e.bz, e.width, 0.132, rA, rB);
    }
    for (let i = 0; i < junctions.length; i++) {
      const jn = junctions[i];
      if (isAhmedabad && Math.hypot(jn.x + 6, jn.z + 68) < 13) continue;
      pushDisc(jn.x, jn.z, jn.radius + 0.45, 0.151, 22);
    }
    if (isAhmedabad) {
      pushRing(-6, -68, 5.3, 16.3, 0.151, 36);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return geo;
  }

  const Cinematic = {
    enabled: true,
    renderer: null,
    scene: null,
    camera: null,
    sunLight: null,

    // Procedural Atmospheric Sky Dome
    skyMesh: null,
    skyMat: null,

    // Real-Time Planar Wet-Ground Reflection Pass
    reflectRT: null,
    reflectCam: null,
    reflectMatrix: new THREE.Matrix4(),
    reflectClipPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.10),
    wetMats: {},
    wetMeshes: {},
    reflectTick: 0,
    wetness: 0.34,

    // Single-Pass Post-Processing (FXAA + DoF + Volumetric God-Rays + Bloom + ACES Film Grade)
    sceneRT: null,
    hasDepthTex: false,
    postScene: null,
    postCam: null,
    postMat: null,
    rtW: 0,
    rtH: 0,

    // Scratch vectors (0 per-frame GC!)
    _vDir: new THREE.Vector3(),
    _vTgt: new THREE.Vector3(),
    _vSunWorld: new THREE.Vector3(),
    _vSunNdc: new THREE.Vector3(),

    init(renderer, scene, camera, sunLight) {
      this.renderer = renderer;
      this.scene = scene;
      this.camera = camera;
      this.sunLight = sunLight;
      this.enabled = true;

      // 1. Check hardware DepthTexture support (100% supported on WebGL2 + iOS/Android WebGL1!)
      const gl = renderer.getContext();
      const isWebGL2 = !!(renderer.capabilities && renderer.capabilities.isWebGL2);
      this.hasDepthTex = isWebGL2 || !!(gl && gl.getExtension('WEBGL_depth_texture'));

      // 2. Build Real-Time Planar Reflection RenderTarget (Smooth Bilinear, Zero Pixel Blockiness!)
      const rSize = K.IS_MOBILE ? 512 : 768;
      this.reflectRT = new THREE.WebGLRenderTarget(rSize, rSize, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false
      });
      this.reflectCam = new THREE.PerspectiveCamera(camera.fov, camera.aspect, 0.8, 480);

      // 3. Build Fullscreen Unified Post-Processing Quad
      this.postScene = new THREE.Scene();
      this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.postMat = new THREE.ShaderMaterial({
        vertexShader: POST_VERT,
        fragmentShader: POST_FRAG,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tColor:         { value: null },
          tDepth:         { value: null },
          uResolution:    { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
          uNear:          { value: camera.near },
          uFar:           { value: camera.far },
          uHasDepth:      { value: this.hasDepthTex ? 1.0 : 0.0 },
          uFocusDist:     { value: 9.0 },
          uDofStrength:   { value: 0.42 },
          uSunUV:         { value: new THREE.Vector2(0.5, 0.7) },
          uSunColor:      { value: new THREE.Color(0xFFB870) },
          uSunStrength:   { value: 0.78 },
          uNight:         { value: 0.0 },
          uWarmth:        { value: 0.65 },
          uBloomStrength: { value: 0.52 },
          uTime:          { value: 0.0 }
        }
      });
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat);
      quad.frustumCulled = false;
      this.postScene.add(quad);

      this.resize();
    },

    buildSkyDome(scene) {
      this.skyMat = new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uZenith:     { value: new THREE.Color('#284B7A') },
          uHorizon:    { value: new THREE.Color('#F2A66E') },
          uGround:     { value: new THREE.Color('#2B2623') },
          uSunDir:     { value: new THREE.Vector3(-0.55, 0.42, -0.72).normalize() },
          uSunColor:   { value: new THREE.Color('#FFE0A3') },
          uTime:       { value: 0.0 },
          uNight:      { value: 0.0 },
          uCloudCover: { value: 0.35 }
        }
      });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1320, 32, 20), this.skyMat);
      dome.frustumCulled = false;
      dome.renderOrder = -10;
      scene.add(dome);
      this.skyMesh = dome;
      return dome;
    },

    syncSkyAndGrading(mode, weather, inDubai) {
      if (!mode) return;
      const w = weather || { rainRate: 0, isSandstorm: false };
      const topHex = w.isSandstorm ? '#7C4D1E' : (w.rainRate > 0.8 ? '#0F172A' : (inDubai && !mode.isNight ? '#1E5CA8' : mode.skyTop));
      const botHex = w.isSandstorm ? '#D9A05B' : (w.rainRate > 0.8 ? '#334155' : (inDubai && !mode.isNight ? '#CBE4F9' : mode.skyBot));
      const gndHex = mode.isNight ? '#0B0F1A' : (inDubai ? '#3C362E' : '#2E2A26');

      if (this.skyMat) {
        this.skyMat.uniforms.uZenith.value.set(topHex);
        this.skyMat.uniforms.uHorizon.value.set(botHex);
        this.skyMat.uniforms.uGround.value.set(gndHex);
        if (mode.sunOff) this.skyMat.uniforms.uSunDir.value.copy(mode.sunOff).normalize();
        this.skyMat.uniforms.uSunColor.value.setHex(mode.sunCol || 0xFFE0A3);
        this.skyMat.uniforms.uNight.value = mode.isNight ? 1.0 : 0.0;
        this.skyMat.uniforms.uCloudCover.value = w.rainRate > 0.7 ? 0.92 : (w.rainRate > 0 ? 0.72 : (w.isSandstorm ? 0.85 : 0.34));
      }

      // Dynamic Wet-Ground Planar Reflection Intensity:
      // Clear = subtle damp roadside puddles & urban sheen (0.36); Monsoon = slick (0.82); Heavy Storm = full mirror (1.0)!
      const rain = w.isSandstorm ? 0.0 : (w.rainRate || 0);
      this.wetness = rain > 0.8 ? 1.0 : (rain > 0 ? 0.84 : (mode.isNight ? 0.48 : 0.36));
      const tintHex = mode.isNight ? 0xC8DCFF : (mode.name === 'Golden Hour' ? 0xFFE6CC : 0xEAF2FF);
      Object.values(this.wetMats).forEach((m) => {
        m.uniforms.uWetness.value = this.wetness;
        m.uniforms.uRainRate.value = rain;
        m.uniforms.uTint.value.setHex(tintHex);
      });

      if (this.postMat) {
        this.postMat.uniforms.uSunColor.value.setHex(mode.sunCol || 0xFFE0A3);
        this.postMat.uniforms.uNight.value = mode.isNight ? 1.0 : 0.0;
        this.postMat.uniforms.uWarmth.value = mode.name === 'Golden Hour' ? 0.92 : (inDubai ? 0.55 : 0.42);
        this.postMat.uniforms.uBloomStrength.value = mode.isNight ? 0.78 : (mode.name === 'Golden Hour' ? 0.58 : 0.44);
      }
    },

    buildWetRoadOverlay(city, parentRoot) {
      if (!parentRoot || !K.RoadGraph || !K.RoadGraph.ready) return null;
      if (this.wetMeshes[city] && this.wetMeshes[city].parent) {
        this.wetMeshes[city].parent.remove(this.wetMeshes[city]);
      }
      const geo = buildMergedWetGeometry(K.RoadGraph.edges, K.RoadGraph.junctions, city === 'ahmedabad');
      const mat = new THREE.ShaderMaterial({
        vertexShader: WET_VERT,
        fragmentShader: WET_FRAG,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        uniforms: {
          uReflectTex:    { value: this.reflectRT ? this.reflectRT.texture : null },
          uReflectMatrix: { value: this.reflectMatrix },
          uWetness:       { value: this.wetness },
          uTime:          { value: 0.0 },
          uRainRate:      { value: 0.0 },
          uTint:          { value: new THREE.Color(0xFFE6CC) }
        }
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 2;
      mesh.frustumCulled = false;
      parentRoot.add(mesh);
      this.wetMats[city] = mat;
      this.wetMeshes[city] = mesh;
      return mesh;
    },

    resize() {
      if (!this.renderer || !this.postMat) return;
      const dpr = this.renderer.getPixelRatio ? this.renderer.getPixelRatio() : 1;
      const w = Math.max(2, Math.round(window.innerWidth * dpr));
      const h = Math.max(2, Math.round(window.innerHeight * dpr));
      if (w === this.rtW && h === this.rtH && this.sceneRT) return;
      this.rtW = w;
      this.rtH = h;

      if (this.sceneRT) {
        if (this.sceneRT.depthTexture) this.sceneRT.depthTexture.dispose();
        this.sceneRT.dispose();
      }
      const rtOpts = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false
      };
      this.sceneRT = new THREE.WebGLRenderTarget(w, h, rtOpts);
      if (this.hasDepthTex) {
        const dt = new THREE.DepthTexture(w, h);
        dt.type = (this.renderer.capabilities && this.renderer.capabilities.isWebGL2)
          ? THREE.UnsignedIntType
          : THREE.UnsignedShortType;
        dt.minFilter = THREE.NearestFilter;
        dt.magFilter = THREE.NearestFilter;
        this.sceneRT.depthTexture = dt;
      }
      this.postMat.uniforms.tColor.value = this.sceneRT.texture;
      this.postMat.uniforms.tDepth.value = this.sceneRT.depthTexture || null;
      this.postMat.uniforms.uResolution.value.set(w, h);
    },

    renderPlanarPass(t) {
      if (!this.reflectRT || !this.reflectCam || this.wetness <= 0.01) return;
      const activeCity = (K.World && K.World.activeCity) ? K.World.activeCity : 'ahmedabad';
      const wetMesh = this.wetMeshes[activeCity];
      if (!wetMesh) return;

      // Skip reflection pass when underground in Metro or high in sky (>48m) where roads aren't near
      if ((K.Metro && K.Metro.isPlayerUnderground && K.Metro.isPlayerUnderground()) || this.camera.position.y > 55) {
        wetMesh.visible = false;
        return;
      }
      wetMesh.visible = true;

      // Smooth adaptive mirror refresh: 60Hz on desktop/Retina, 30Hz on mobile Smooth mode (imperceptible, huge GPU savings!)
      this.reflectTick++;
      const skipEveryOther = K.IS_MOBILE && K.Perf && K.Perf.mode === 'cool';
      if (skipEveryOther && (this.reflectTick % 2 === 1)) {
        // Still update time uniform & matrix cleanly
        if (this.wetMats[activeCity]) this.wetMats[activeCity].uniforms.uTime.value = t;
        return;
      }

      const cam = this.camera;
      const rc = this.reflectCam;
      const yPlane = 0.133;

      rc.fov = cam.fov;
      rc.aspect = cam.aspect;
      rc.near = 0.85;
      rc.far = Math.min(cam.far, 420);
      rc.position.set(cam.position.x, 2.0 * yPlane - cam.position.y, cam.position.z);

      cam.getWorldDirection(this._vDir);
      this._vTgt.copy(cam.position).addScaledVector(this._vDir, 24.0);
      this._vTgt.y = 2.0 * yPlane - this._vTgt.y;
      rc.up.set(0, 1, 0);
      rc.lookAt(this._vTgt);
      rc.updateMatrixWorld(true);
      rc.updateProjectionMatrix();

      this.reflectMatrix.multiplyMatrices(rc.projectionMatrix, rc.matrixWorldInverse);
      const wm = this.wetMats[activeCity];
      if (wm) {
        wm.uniforms.uReflectTex.value = this.reflectRT.texture;
        wm.uniforms.uTime.value = t;
      }

      // Render mirrored scene above road plane into reflectRT (with shadows temporarily disabled for blazing speed!)
      const prevShadow = this.renderer.shadowMap.enabled;
      const prevTone = this.renderer.toneMapping;
      wetMesh.visible = false;
      this.renderer.shadowMap.enabled = false;
      this.renderer.toneMapping = THREE.NoToneMapping;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.clippingPlanes = [this.reflectClipPlane];
      this.renderer.setRenderTarget(this.reflectRT);
      this.renderer.clear();
      this.renderer.render(this.scene, rc);
      this.renderer.setRenderTarget(null);
      this.renderer.clippingPlanes = [];
      this.renderer.shadowMap.enabled = prevShadow;
      this.renderer.toneMapping = prevTone;
      wetMesh.visible = true;
    },

    renderFrame(t, focusPos) {
      if (!this.renderer || !this.scene || !this.camera) return;
      if (this.skyMat) this.skyMat.uniforms.uTime.value = t;

      if (!this.enabled || !this.sceneRT || !this.postMat) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.render(this.scene, this.camera);
        return;
      }

      // Keep RT synced with dynamic DPR / window resize
      this.resize();

      // 1. Update Real-Time Wet-Ground Planar Mirror Reflection Pass
      this.renderPlanarPass(t);

      // 2. Project Sun Direction into Screen-Space UV for Volumetric Sunlight God-Rays!
      const u = this.postMat.uniforms;
      u.uTime.value = t;
      u.uNear.value = this.camera.near;
      u.uFar.value = this.camera.far;

      const fDist = focusPos ? this.camera.position.distanceTo(focusPos) : 9.0;
      u.uFocusDist.value = Math.max(2.5, fDist);
      const isPhotoOrBed = !!(
        (K.UI && K.UI.photoMode) ||
        (K.Combat && K.Combat.recoveringOnBed) ||
        (K.UI && K.UI.streetViewMode)
      );
      u.uDofStrength.value = isPhotoOrBed ? 0.72 : 0.34;

      if (this.skyMat) {
        const sDir = this.skyMat.uniforms.uSunDir.value;
        this._vSunWorld.copy(this.camera.position).addScaledVector(sDir, 600.0);
        this._vSunNdc.copy(this._vSunWorld).project(this.camera);
        u.uSunUV.value.set(this._vSunNdc.x * 0.5 + 0.5, this._vSunNdc.y * 0.5 + 0.5);
        this.camera.getWorldDirection(this._vDir);
        const sunFacing = Math.max(0.0, this._vDir.dot(sDir));
        const isNight = this.skyMat.uniforms.uNight.value;
        const rain = (K.Weather && K.Weather.getMode) ? (K.Weather.getMode().rainRate || 0) : 0;
        u.uSunStrength.value = Math.pow(sunFacing, 1.35) * (1.0 - isNight * 0.92) * (1.0 - rain * 0.55) * 0.95;
      }

      // 3. Render Main 3D Scene with full perceptual sRGB shadow precision into Retina Offscreen Target
      const prevTone = this.renderer.toneMapping;
      const prevEnc = this.renderer.outputEncoding;
      this.renderer.toneMapping = THREE.NoToneMapping;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.setRenderTarget(this.sceneRT);
      this.renderer.clear();
      this.renderer.render(this.scene, this.camera);

      // 4. Composite Unified Post-Processing Pass (FXAA + DoF + Volumetric God-Rays + Bloom + ACES Film Grade) to Screen!
      this.renderer.setRenderTarget(null);
      this.renderer.outputEncoding = THREE.LinearEncoding; // Shader outputs exact sRGB + dither!
      this.renderer.render(this.postScene, this.postCam);
      this.renderer.toneMapping = prevTone;
      this.renderer.outputEncoding = prevEnc;
    }
  };

  K.Cinematic = Cinematic;
})(window.KALUPUR);
