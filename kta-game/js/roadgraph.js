window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  function segIntersect2D(ax, az, bx, bz, cx, cz, dx, dz) {
    const denom = (ax - bx) * (cz - dz) - (az - bz) * (cx - dx);
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((ax - cx) * (cz - dz) - (az - cz) * (cx - dx)) / denom;
    const u = -((ax - bx) * (az - cz) - (az - bz) * (ax - cx)) / denom;
    if (t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98) {
      return { t, u, x: ax + t * (bx - ax), z: az + t * (bz - az) };
    }
    return null;
  }

  function pointToSegDist2D(px, pz, ax, az, bx, bz) {
    const abx = bx - ax, abz = bz - az;
    const l2 = abx * abx + abz * abz || 1e-6;
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / l2));
    const cx = ax + t * abx, cz = az + t * abz;
    return { dist: Math.hypot(px - cx, pz - cz), t, x: cx, z: cz };
  }

  const RoadGraph = {
    banks: {},
    activeCity: 'ahmedabad',
    driveSide: 'LHD',
    nodes: [],
    edges: [],
    junctions: [],
    ready: false,

    switchCity(city) {
      const b = this.banks[city];
      if (!b) {
        if (city === 'dubai') this.init(K.DUBAI_ROADS, 'dubai', 'RHD');
        else this.init(K.KALUPUR_ROADS, 'ahmedabad', 'LHD');
        return;
      }
      this.activeCity = city;
      this.driveSide = b.driveSide;
      this.nodes = b.nodes;
      this.edges = b.edges;
      this.junctions = b.junctions;
      this.ready = true;
    },

    init(roadsOverride, city = 'ahmedabad', driveSide = 'LHD') {
      this.activeCity = city;
      this.driveSide = driveSide;
      this.nodes = [];
      this.edges = [];
      this.junctions = [];
      const roads = roadsOverride || K.KALUPUR_ROADS || [];

      // 1. Collect raw road polyline segments
      const rawSegs = [];
      for (let ri = 0; ri < roads.length; ri++) {
        const rd = roads[ri];
        for (let i = 0; i < rd.pts.length - 1; i++) {
          const a = rd.pts[i], b = rd.pts[i + 1];
          rawSegs.push({
            ri,
            name: rd.name,
            style: rd.style || 'city',
            width: rd.width || 10,
            isBridge: !!rd.isBridge,
            isRoundabout: !!rd.isRoundabout,
            brts: !!rd.brts,
            divider: !!rd.divider,
            ax: a[0], az: a[1],
            bx: b[0], bz: b[1],
            splits: []
          });
        }
      }

      // 2. Detect X-intersections across different roads & record parametric splits
      for (let i = 0; i < rawSegs.length; i++) {
        for (let j = i + 1; j < rawSegs.length; j++) {
          if (rawSegs[i].ri === rawSegs[j].ri) continue;
          const hit = segIntersect2D(
            rawSegs[i].ax, rawSegs[i].az, rawSegs[i].bx, rawSegs[i].bz,
            rawSegs[j].ax, rawSegs[j].az, rawSegs[j].bx, rawSegs[j].bz
          );
          if (hit) {
            rawSegs[i].splits.push(hit.t);
            rawSegs[j].splits.push(hit.u);
          }
        }
      }

      // 3. Detect T-junctions where an endpoint of one road meets the interior of another road
      const endpoints = [];
      for (let i = 0; i < rawSegs.length; i++) {
        endpoints.push([rawSegs[i].ax, rawSegs[i].az], [rawSegs[i].bx, rawSegs[i].bz]);
      }
      for (let i = 0; i < rawSegs.length; i++) {
        const s = rawSegs[i];
        for (let k = 0; k < endpoints.length; k++) {
          const ep = endpoints[k];
          const res = pointToSegDist2D(ep[0], ep[1], s.ax, s.az, s.bx, s.bz);
          if (res.dist < 5.2 && res.t > 0.03 && res.t < 0.97) {
            s.splits.push(res.t);
          }
        }
      }

      // 4. Create snapped shared intersection nodes & directed-traversable road edges
      const getOrAddNode = (x, z) => {
        for (let i = 0; i < this.nodes.length; i++) {
          if (Math.hypot(this.nodes[i].x - x, this.nodes[i].z - z) < 4.2) {
            return i;
          }
        }
        const id = this.nodes.length;
        this.nodes.push({ id, x, z, adj: [], maxWidth: 0 });
        return id;
      };

      for (let i = 0; i < rawSegs.length; i++) {
        const s = rawSegs[i];
        const ts = [0, 1].concat(s.splits).sort((a, b) => a - b);
        const cleanTs = [ts[0]];
        for (let k = 1; k < ts.length; k++) {
          if (ts[k] - cleanTs[cleanTs.length - 1] > 0.02) cleanTs.push(ts[k]);
        }
        cleanTs[cleanTs.length - 1] = 1.0;

        for (let k = 0; k < cleanTs.length - 1; k++) {
          const t0 = cleanTs[k], t1 = cleanTs[k + 1];
          const x0 = s.ax + (s.bx - s.ax) * t0, z0 = s.az + (s.bz - s.az) * t0;
          const x1 = s.ax + (s.bx - s.ax) * t1, z1 = s.az + (s.bz - s.az) * t1;
          const n0 = getOrAddNode(x0, z0);
          const n1 = getOrAddNode(x1, z1);
          if (n0 === n1) continue;
          const exists = this.edges.some((e) => (e.a === n0 && e.b === n1) || (e.a === n1 && e.b === n0));
          if (exists) continue;

          const na = this.nodes[n0], nb = this.nodes[n1];
          const dx = nb.x - na.x, dz = nb.z - na.z;
          const len = Math.hypot(dx, dz) || 0.001;
          const eid = this.edges.length;
          const edge = {
            id: eid,
            a: n0,
            b: n1,
            ax: na.x, az: na.z,
            bx: nb.x, bz: nb.z,
            dx: dx / len, dz: dz / len,
            len,
            width: s.width,
            halfWidth: s.width * 0.5,
            name: s.name,
            style: s.style,
            isBridge: s.isBridge,
            isRoundabout: s.isRoundabout,
            brts: !!s.brts,
            divider: s.divider
          };
          this.edges.push(edge);
          na.adj.push({ to: n1, edgeId: eid });
          nb.adj.push({ to: n0, edgeId: eid });
          na.maxWidth = Math.max(na.maxWidth, s.width);
          nb.maxWidth = Math.max(nb.maxWidth, s.width);
        }
      }

      // 4B. Automatic Connected-Component Stitcher: guarantees 100% of road nodes form ONE connected graph
      // so Police Cruisers & Ambulances NEVER stall on isolated sub-graphs!
      if (this.nodes.length > 1) {
        for (let iter = 0; iter < 18; iter++) {
          const visited = new Uint8Array(this.nodes.length);
          const comps = [];
          for (let s = 0; s < this.nodes.length; s++) {
            if (visited[s]) continue;
            const comp = [];
            const q = [s];
            visited[s] = 1;
            while (q.length > 0) {
              const u = q.shift();
              comp.push(u);
              const adj = this.nodes[u].adj;
              for (let k = 0; k < adj.length; k++) {
                if (!visited[adj[k].to]) { visited[adj[k].to] = 1; q.push(adj[k].to); }
              }
            }
            comps.push(comp);
          }
          if (comps.length <= 1) break;
          comps.sort((a, b) => b.length - a.length);
          const mainSet = comps[0];
          const sub = comps[1];
          let bestA = mainSet[0], bestB = sub[0], bestD = Infinity;
          for (let a = 0; a < mainSet.length; a++) {
            const na = this.nodes[mainSet[a]];
            for (let b = 0; b < sub.length; b++) {
              const nb = this.nodes[sub[b]];
              const d = Math.hypot(na.x - nb.x, na.z - nb.z);
              if (d < bestD) { bestD = d; bestA = mainSet[a]; bestB = sub[b]; }
            }
          }
          const na = this.nodes[bestA], nb = this.nodes[bestB];
          const dx = nb.x - na.x, dz = nb.z - na.z;
          const len = Math.hypot(dx, dz) || 0.001;
          const eid = this.edges.length;
          const w = Math.max(10, Math.min(na.maxWidth || 10, nb.maxWidth || 10));
          this.edges.push({
            id: eid, a: bestA, b: bestB,
            ax: na.x, az: na.z, bx: nb.x, bz: nb.z,
            dx: dx / len, dz: dz / len, len,
            width: w, halfWidth: w * 0.5,
            name: 'Connector Link', style: 'city',
            isBridge: false, isRoundabout: false, divider: false
          });
          na.adj.push({ to: bestB, edgeId: eid });
          nb.adj.push({ to: bestA, edgeId: eid });
          na.maxWidth = Math.max(na.maxWidth, w);
          nb.maxWidth = Math.max(nb.maxWidth, w);
        }
      }

      // 5. Build Exact Junction Apron Discs ONLY at True Intersections (degree>=3) & Real Curve Bends (>12 deg)!
      // Straight colinear road vertices (dot < -0.97) get ZERO circular blob so highways stay 100% seamless & clean!
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        n.junctionRadius = 0;
        n.isTrueIntersection = false;
        if (n.adj.length >= 3) {
          const r = Math.max(5.6, n.maxWidth * 0.56);
          n.junctionRadius = r;
          n.isTrueIntersection = true;
          this.junctions.push({ nodeId: n.id, x: n.x, z: n.z, radius: r, degree: n.adj.length, isCrosswalk: true });
        } else if (n.adj.length === 2) {
          const e0 = this.edges[n.adj[0].edgeId];
          const e1 = this.edges[n.adj[1].edgeId];
          if (e0 && e1) {
            const v0x = (e0.a === n.id ? e0.dx : -e0.dx), v0z = (e0.a === n.id ? e0.dz : -e0.dz);
            const v1x = (e1.a === n.id ? e1.dx : -e1.dx), v1z = (e1.a === n.id ? e1.dz : -e1.dz);
            const dot = v0x * v1x + v0z * v1z; // -1.0 = perfectly straight colinear
            if (dot > -0.97) {
              // Real corner bend (>14 deg): smooth plain asphalt bend cap (NO crosswalk box!)
              const r = Math.max(4.6, n.maxWidth * 0.51);
              n.junctionRadius = r;
              this.junctions.push({ nodeId: n.id, x: n.x, z: n.z, radius: r, degree: 2, isCrosswalk: false });
            }
          }
        }
      }
      this.banks[city] = {
        nodes: this.nodes,
        edges: this.edges,
        junctions: this.junctions,
        driveSide: this.driveSide
      };
      this.ready = true;
    },

    // Returns Indian Left-Hand Drive (LHD) lane coordinate along directed edge (fromNode -> toNode)
    getLanePoint(fromId, toId, edgeId, t, laneScale = 0.24) {
      const from = this.nodes[fromId];
      const to = this.nodes[toId];
      const edge = this.edges[edgeId];
      if (!from || !to || !edge) return { x: 0, z: 0, fx: 0, fz: 1 };
      const dx = to.x - from.x, dz = to.z - from.z;
      const len = Math.hypot(dx, dz) || 1;
      const fx = dx / len, fz = dz / len;
      // Three.js right-handed lane normal: LHD (Ahmedabad) = +1 (left), RHD (Dubai) = -1 (right)!
      const sideSign = this.driveSide === 'RHD' ? -1 : 1;
      const lx = fz * sideSign, lz = -fx * sideSign;
      // Keep roundabout vehicles centered cleanly inside the circular ring
      const offset = edge.isRoundabout ? 0.0 : Math.min(3.4, Math.max(1.3, edge.width * laneScale));
      return {
        x: from.x + dx * t + lx * offset,
        z: from.z + dz * t + lz * offset,
        fx,
        fz
      };
    },

    // Project any world coordinate (x, z) onto the nearest drivable road edge!
    projectToRoad(x, z, preferredEdgeId = -1) {
      let best = null;
      let bestScore = Infinity;

      for (let i = 0; i < this.edges.length; i++) {
        const e = this.edges[i];
        const proj = pointToSegDist2D(x, z, e.ax, e.az, e.bx, e.bz);
        // Tiny hysteresis preference for the vehicle's current edge so it doesn't jitter at intersections
        const score = proj.dist - (i === preferredEdgeId ? 0.45 : 0);
        if (score < bestScore) {
          bestScore = score;
          best = {
            edge: e,
            edgeId: i,
            x: proj.x,
            z: proj.z,
            t: proj.t,
            dist: proj.dist,
            halfWidth: e.halfWidth
          };
        }
      }
      if (!best) return null;

      // Also check if inside a circular road junction apron (wider turning tolerance at corners)
      let jRad = 0;
      for (let j = 0; j < this.junctions.length; j++) {
        const jn = this.junctions[j];
        const dj = Math.hypot(x - jn.x, z - jn.z);
        if (dj <= jn.radius + 0.4) {
          jRad = Math.max(jRad, jn.radius);
        }
      }
      best.inDrivableArea = (best.dist <= best.halfWidth - 0.5) || jRad > 0;
      best.junctionRadius = jRad;
      return best;
    },

    // Find closest graph node to world (x, z) (optionally restricted to wide roads for buses)
    findNearestNode(x, z, minWidth = 0) {
      let bestId = 0, bestD = Infinity;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (minWidth > 0 && n.maxWidth < minWidth) continue;
        const d = Math.hypot(n.x - x, n.z - z);
        if (d < bestD) { bestD = d; bestId = i; }
      }
      return bestId;
    },

    // Fast A* Shortest Path strictly along actual Ahmedabad Road Edges!
    findPath(startX, startZ, goalX, goalZ, minWidth = 0) {
      if (!this.ready || this.nodes.length === 0) return [];
      const startNode = this.findNearestNode(startX, startZ, minWidth);
      const goalNode = this.findNearestNode(goalX, goalZ, minWidth);
      if (startNode === goalNode) return [goalNode];
      const runAStar = (wLimit) => {
        const nCount = this.nodes.length;
        const gScore = new Float32Array(nCount).fill(Infinity);
        const fScore = new Float32Array(nCount).fill(Infinity);
        const cameFrom = new Int16Array(nCount).fill(-1);
        const closed = new Uint8Array(nCount);
        const open = [startNode];
        gScore[startNode] = 0;
        const gx = this.nodes[goalNode].x, gz = this.nodes[goalNode].z;
        fScore[startNode] = Math.hypot(this.nodes[startNode].x - gx, this.nodes[startNode].z - gz);
        while (open.length > 0) {
          let bestIdx = 0;
          for (let i = 1; i < open.length; i++) {
            if (fScore[open[i]] < fScore[open[bestIdx]]) bestIdx = i;
          }
          const cur = open.splice(bestIdx, 1)[0];
          if (cur === goalNode) {
            const path = [];
            let u = cur;
            while (u !== -1) { path.push(u); u = cameFrom[u]; }
            path.reverse();
            return path;
          }
          closed[cur] = 1;
          const adj = this.nodes[cur].adj;
          for (let i = 0; i < adj.length; i++) {
            const nb = adj[i];
            if (closed[nb.to]) continue;
            const e = this.edges[nb.edgeId];
            if (wLimit > 0 && e.width < wLimit) continue;
            const tentG = gScore[cur] + e.len;
            if (tentG < gScore[nb.to]) {
              cameFrom[nb.to] = cur;
              gScore[nb.to] = tentG;
              fScore[nb.to] = tentG + Math.hypot(this.nodes[nb.to].x - gx, this.nodes[nb.to].z - gz);
              if (!open.includes(nb.to)) open.push(nb.to);
            }
          }
        }
        return null;
      };
      return runAStar(minWidth) || (minWidth > 0 ? runAStar(0) : null) || [goalNode];
    },

    _unusedFindPathTail() {

    },

    getEdgeBetween(aId, bId) {
      const na = this.nodes[aId];
      if (!na) return null;
      for (let i = 0; i < na.adj.length; i++) {
        if (na.adj[i].to === bId) return this.edges[na.adj[i].edgeId];
      }
      return null;
    },

    // HARD ROAD-CORRIDOR CONTAINMENT FOR AI TRAFFIC & AI POLICE ONLY!
    // (Player-driven vehicles NEVER call this so the player can freely drive anywhere!)
    constrainToRoad(v, dt) {
      if (!this.ready || v.isTrain || v.isWatercraft || v.isHelicopter || v.isFloating) return;
      // Don't clamp airborne vehicles knocked upward by superhero/anime powers until they land
      if (v.vy && Math.abs(v.vy) > 2.2) return;

      const proj = this.projectToRoad(v.position.x, v.position.z, v.currentEdgeId ?? -1);
      if (!proj) return;

      const vehHalfW = v.type === 'AMTS Bus' ? 1.25 : (v.type === 'Scooter' ? 0.55 : 1.05);
      // Allow comfortable turning room inside circular intersection junctions
      if (proj.junctionRadius > 0) {
        return;
      }

      const maxLateral = Math.max(1.4, proj.halfWidth - vehHalfW - 0.18);
      if (proj.dist > maxLateral) {
        const dx = v.position.x - proj.x;
        const dz = v.position.z - proj.z;
        const d = proj.dist || 0.001;
        const nx = dx / d, nz = dz / d;

        // Smoothly pull back if slightly over curb; hard clamp if far off-road!
        const excess = d - maxLateral;
        const pull = excess > 1.2 ? excess : Math.min(excess, Math.max(excess * 0.65, 14 * dt));
        v.position.x -= nx * pull;
        v.position.z -= nz * pull;

        // Cancel outward velocity pointing off the road curb so AI slides cleanly along the road!
        if (v.vel) {
          const vOut = v.vel.x * nx + v.vel.z * nz;
          if (vOut > 0) {
            v.vel.x -= nx * vOut * 1.15;
            v.vel.z -= nz * vOut * 1.15;
          }
        }
      }
    },

    // Pick a clean, obstacle-free road spawn for KTR Patrol Cruisers or Traffic Vehicles
    getBestSpawnOnRoad(refPos, minDist = 42, maxDist = 135, minWidth = 9.5) {
      let best = null, bestScore = -1;
      for (let i = 0; i < this.edges.length; i++) {
        const e = this.edges[i];
        if (e.width < minWidth || e.isRoundabout || e.len < 16) continue;
        const mx = (e.ax + e.bx) * 0.5, mz = (e.az + e.bz) * 0.5;
        const d = Math.hypot(mx - refPos.x, mz - refPos.z);
        if (d < minDist || d > maxDist) continue;
        const lp = this.getLanePoint(e.a, e.b, e.id, 0.5, 0.24);
        if (!K.Physics.isSpotClear(lp.x, lp.z, 2.2, 0, true)) continue;
        if (this.activeCity === 'dubai' && K.Dubai && K.Dubai.isInGulfWater && K.Dubai.isInGulfWater(lp.x, lp.z)) continue;
        if (K.Flood && K.Flood.getWaveHeight) {
          const gSp = K.Riverfront ? K.Riverfront.getGroundInfo(lp.x, lp.z, 1.0).y : 0.125;
          if (K.Flood.getWaveHeight(lp.x, lp.z) > gSp + 0.55) continue;
        }
        const ideal = (minDist + maxDist) * 0.45;
        const score = 200 - Math.abs(d - ideal) + Math.random() * 14;
        if (score > bestScore) {
          bestScore = score;
          best = {
            x: lp.x,
            z: lp.z,
            rotY: Math.atan2(lp.fx, lp.fz),
            fromNode: e.a,
            toNode: e.b,
            edgeId: e.id
          };
        }
      }
      if (!best && this.edges.length > 0) {
        const e = this.edges[0];
        const lp = this.getLanePoint(e.a, e.b, e.id, 0.5, 0.24);
        return { x: lp.x, z: lp.z, rotY: Math.atan2(lp.fx, lp.fz), fromNode: e.a, toNode: e.b, edgeId: e.id };
      }
      return best;
    },

    // Pick an authentic road segment perpendicular spot for KTR Rixa Patrol Spike Strips & Barricades!
    getRoadblockSpot(playerPos, existingRoadblocks = []) {
      let best = null, bestScore = -1;
      for (let i = 0; i < this.edges.length; i++) {
        const e = this.edges[i];
        if (e.width < 10.5 || e.isBridge || e.isRoundabout || e.len < 24) continue;
        const mx = (e.ax + e.bx) * 0.5, mz = (e.az + e.bz) * 0.5;
        const d = Math.hypot(mx - playerPos.x, mz - playerPos.z);
        if (d < 34 || d > 155) continue;
        const dup = existingRoadblocks.some((rb) => Math.hypot(rb.x - mx, rb.z - mz) < 28);
        if (dup) continue;
        const score = 200 - Math.abs(d - 68);
        if (score > bestScore) {
          bestScore = score;
          best = { x: mx, z: mz, rotY: Math.atan2(e.dx, e.dz), width: e.width };
        }
      }
      return best || { x: 174, z: 48, rotY: 0, width: 14 };
    }
  };

  K.RoadGraph = RoadGraph;
})(window.KALUPUR);
