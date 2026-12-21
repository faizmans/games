window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Multiplayer = {
    peer: null,
    conn: null,
    rtcPc: null,
    rtcDc: null,
    connected: false,
    isHost: false,
    roomCode: '',
    sendAccum: 0,
    scene: null,

    // Passenger Riding State
    ridingAsPassenger: false,

    // Remote Friend State & 3D Meshes
    remote: {
      name: 'Friend',
      skin: '#d99b66',
      shirt: '#38BDF8',
      pants: '#1E2430',
      pos: new THREE.Vector3(-10, 0, -54),
      targetPos: new THREE.Vector3(-10, 0, -54),
      rotY: 0,
      targetRotY: 0,
      speed: 0,
      vehType: null,
      vehLabel: '',
      vehColor: 0x38BDF8,
      city: 'ahmedabad',
      asPassenger: false,
      rig: null,
      badge: null,
      vehMesh: null,
      builtVehType: null,
      walkCycle: 0
    },

    init(scene) {
      this.scene = scene;
    },

    setStatus(badgeText, badgeClass, desc) {
      const b = document.getElementById('coop-status-badge');
      const d = document.getElementById('coop-status-text');
      const setup = document.getElementById('coop-setup-box');
      const connBox = document.getElementById('coop-connected-box');
      const hudPill = document.getElementById('hud-coop-pill');
      const netLbl = document.getElementById('phone-net-label');
      if (b) { b.textContent = badgeText; b.className = `badge font-mono ${badgeClass}`; }
      if (d) d.textContent = desc;
      if (setup) setup.classList.toggle('d-none', this.connected);
      if (connBox) connBox.classList.toggle('d-none', !this.connected);
      if (hudPill) hudPill.classList.toggle('d-none', !this.connected);
      if (netLbl) netLbl.textContent = this.connected ? 'CO-OP LIVE' : 'KALUPUR 5G';
    },

    generateRoomCode() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let out = 'KLP';
      for (let i = 0; i < 3; i++) out += chars[Math.floor(Math.random() * chars.length)];
      return out;
    },

    hostRoom() {
      if (typeof Peer === 'undefined') {
        K.UI.showToast('PeerJS offline — use the No-Internet Hotspot Manual Link below!');
        return;
      }
      this.disconnect(true);
      this.isHost = true;
      this.roomCode = this.generateRoomCode();
      const peerId = `kalupur-theft-rixa-${this.roomCode.toLowerCase()}`;
      this.setStatus('Hosting...', 'bg-warning text-dark', 'Waiting for friend to enter your Room Code...');

      const disp = document.getElementById('coop-room-display');
      const codeEl = document.getElementById('coop-room-code');
      if (disp) disp.classList.remove('d-none');
      if (codeEl) codeEl.textContent = this.roomCode;

      try {
        this.peer = new Peer(peerId);
        this.peer.on('open', () => {
          K.UI.showToast(`Room ${this.roomCode} ready! Share code with your friend.`);
        });
        this.peer.on('connection', (connection) => {
          this.attachPeerJSConnection(connection);
        });
        this.peer.on('error', (err) => {
          this.setStatus('Error', 'bg-danger', `Signaling error (${err.type}). Try Offline LAN Link below.`);
        });
      } catch (e) {
        this.setStatus('Offline', 'bg-secondary', 'Unable to open WebRTC peer. Try Offline LAN Link.');
      }
    },

    joinRoom(rawCode) {
      if (typeof Peer === 'undefined') {
        K.UI.showToast('PeerJS offline — use the No-Internet Hotspot Manual Link below!');
        return;
      }
      const code = (rawCode || '').trim().toUpperCase();
      if (code.length < 4) {
        K.UI.showToast('Enter a valid Room Code (e.g. KLP42X)');
        return;
      }
      this.disconnect(true);
      this.isHost = false;
      this.roomCode = code;
      const targetId = `kalupur-theft-rixa-${code.toLowerCase()}`;
      this.setStatus('Joining...', 'bg-info text-dark', `Connecting to room ${code}...`);

      try {
        this.peer = new Peer();
        this.peer.on('open', () => {
          const connection = this.peer.connect(targetId, { reliable: false });
          this.attachPeerJSConnection(connection);
        });
        this.peer.on('error', (err) => {
          this.setStatus('Failed', 'bg-danger', `Room ${code} not found (${err.type}).`);
        });
      } catch (e) {
        this.setStatus('Offline', 'bg-secondary', 'Connection failed.');
      }
    },

    attachPeerJSConnection(connection) {
      this.conn = connection;
      connection.on('open', () => {
        this.connected = true;
        this.onConnected();
      });
      connection.on('data', (msg) => this.handleMessage(msg));
      connection.on('close', () => {
        K.UI.showToast('Friend disconnected from Kalupur Co-op.');
        this.disconnect(true);
      });
    },

    // === Offline Hotspot Manual SDP Exchange Fallback (Zero Internet Needed!) ===
    async createOfflineOffer() {
      try {
        this.disconnect(true);
        this.rtcPc = new RTCPeerConnection({ iceServers: [] });
        this.rtcDc = this.rtcPc.createDataChannel('kalupur');
        this.bindRawDataChannel(this.rtcDc);

        const offer = await this.rtcPc.createOffer();
        await this.rtcPc.setLocalDescription(offer);
        await new Promise((res) => {
          if (this.rtcPc.iceGatheringState === 'complete') res();
          else this.rtcPc.onicegatheringstatechange = () => { if (this.rtcPc.iceGatheringState === 'complete') res(); };
          setTimeout(res, 1200);
        });
        const encoded = btoa(JSON.stringify(this.rtcPc.localDescription));
        document.getElementById('lan-sdp-box').value = encoded;
        K.UI.showToast('Offer generated! Send this text to your friend via WhatsApp/Hotspot.');
      } catch (e) {
        K.UI.showToast('Offline WebRTC offer failed.');
      }
    },

    async applyOfflineSDP(encoded) {
      try {
        const desc = JSON.parse(atob((encoded || '').trim()));
        if (desc.type === 'offer') {
          this.disconnect(true);
          this.rtcPc = new RTCPeerConnection({ iceServers: [] });
          this.rtcPc.ondatachannel = (ev) => {
            this.rtcDc = ev.channel;
            this.bindRawDataChannel(this.rtcDc);
          };
          await this.rtcPc.setRemoteDescription(desc);
          const ans = await this.rtcPc.createAnswer();
          await this.rtcPc.setLocalDescription(ans);
          await new Promise((res) => {
            if (this.rtcPc.iceGatheringState === 'complete') res();
            else this.rtcPc.onicegatheringstatechange = () => { if (this.rtcPc.iceGatheringState === 'complete') res(); };
            setTimeout(res, 1200);
          });
          document.getElementById('lan-sdp-box').value = btoa(JSON.stringify(this.rtcPc.localDescription));
          K.UI.showToast('Answer created! Send this reply back to Host to link up!');
        } else if (desc.type === 'answer' && this.rtcPc) {
          await this.rtcPc.setRemoteDescription(desc);
          K.UI.showToast('Answer applied! Linking hotspot channel...');
        }
      } catch (e) {
        K.UI.showToast('Invalid Offer/Answer text. Paste the full code!');
      }
    },

    bindRawDataChannel(dc) {
      dc.onopen = () => { this.connected = true; this.onConnected(); };
      dc.onmessage = (ev) => { try { this.handleMessage(JSON.parse(ev.data)); } catch (_) {} };
      dc.onclose = () => { this.disconnect(true); };
    },

    sendPacket(obj) {
      if (!this.connected) return;
      try {
        if (this.conn && this.conn.open) this.conn.send(obj);
        else if (this.rtcDc && this.rtcDc.readyState === 'open') this.rtcDc.send(JSON.stringify(obj));
      } catch (e) {}
    },

    onConnected() {
      this.setStatus('Connected', 'bg-success', '2-Player Co-op active! Roam, race or ride passenger together.');
      const p = K.UI.profile || {};
      this.sendPacket({
        t: 'hello',
        name: p.name || 'Player 2',
        skin: p.skin || '#d99b66',
        shirt: p.shirt || '#38BDF8',
        pants: p.pants || '#1E2430'
      });
      this.spawnRemoteAvatar();
      K.UI.showToast('CO-OP CONNECTED! Your friend is now in Kalupur!');
    },

    disconnect(silent = false) {
      if (this.ridingAsPassenger) this.exitPassenger();
      this.connected = false;
      try { if (this.conn) this.conn.close(); } catch (_) {}
      try { if (this.peer) this.peer.destroy(); } catch (_) {}
      try { if (this.rtcDc) this.rtcDc.close(); } catch (_) {}
      try { if (this.rtcPc) this.rtcPc.close(); } catch (_) {}
      this.conn = null; this.peer = null; this.rtcDc = null; this.rtcPc = null;
      this.removeRemoteMeshes();
      const disp = document.getElementById('coop-room-display');
      if (disp) disp.classList.add('d-none');
      this.setStatus('Offline', 'bg-secondary', 'Host a 5-letter Room Code or join a friend on Wi-Fi / Mobile Data.');
      if (!silent) K.UI.showToast('Disconnected from Co-op.');
    },

    spawnRemoteAvatar() {
      this.removeRemoteMeshes();
      const r = this.remote;
      r.rig = K.Characters.createRealisticHumanRig({ skin: r.skin, shirt: r.shirt, pants: r.pants });
      const tex = K.Textures.makeCanvasTexture(256, 56, (ctx, W, H) => {
        ctx.fillStyle = 'rgba(8, 28, 42, 0.9)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(10, 8, 236, 40, 12); else ctx.rect(10, 8, 236, 40); ctx.fill();
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 22px Inter, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`★ ${r.name}`, W / 2, H / 2);
      });
      r.badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      r.badge.scale.set(2.0, 0.44, 1);
      r.badge.position.set(0, 2.15, 0);
      r.rig.root.add(r.badge);
      r.rig.root.position.copy(r.pos);
      this.scene.add(r.rig.root);
    },

    removeRemoteMeshes() {
      const r = this.remote;
      if (r.rig) { if (K.Perf) K.Perf.disposeObject(r.rig.root); else this.scene.remove(r.rig.root); r.rig = null; }
      if (r.vehMesh) { if (K.Perf) K.Perf.disposeObject(r.vehMesh); else this.scene.remove(r.vehMesh); r.vehMesh = null; r.builtVehType = null; }
    },

    handleMessage(msg) {
      if (!msg || !msg.t) return;
      const r = this.remote;
      if (msg.t === 'hello') {
        r.name = msg.name || 'Friend';
        r.skin = msg.skin || '#d99b66';
        r.shirt = msg.shirt || '#38BDF8';
        r.pants = msg.pants || '#1E2430';
        const pn = document.getElementById('coop-peer-name');
        if (pn) pn.textContent = `Connected to ${r.name}`;
        this.spawnRemoteAvatar();
      } else if (msg.t === 'state') {
        r.targetPos.set(msg.x, msg.y || 0, msg.z);
        r.targetRotY = msg.ry || 0;
        r.speed = msg.spd || 0;
        r.vehType = msg.vt || null;
        r.vehLabel = msg.vl || '';
        r.vehColor = msg.vc || 0x38BDF8;
        r.city = msg.city || 'ahmedabad';
        r.asPassenger = !!msg.pax;
      } else if (msg.t === 'ping') {
        K.UI.showToast(`${r.name}: ${msg.text}`);
        if (msg.wx !== undefined && msg.wz !== undefined) {
          K.Map.setWaypoint(`${r.name}'s Ping`, msg.wx, msg.wz);
        }
      } else if (msg.t === 'chase5') {
        K.PoliceSystem.reportCrime(5);
        K.UI.showToast(`${r.name} launched a Co-op 5★ KTR Patrol Chase!`);
      }
    },

    // Hop into Friend's Vehicle (Car, Hypercar, Superbike, Rixa, or Express Train) as Passenger!
    togglePassenger() {
      if (!this.connected) {
        K.UI.showToast('Connect to a friend first in AmdavadOS → Co-op!');
        return false;
      }
      if (this.ridingAsPassenger) {
        this.exitPassenger();
        return true;
      }
      if (!this.remote.vehType) {
        K.UI.showToast(`${this.remote.name} needs to be driving a vehicle or train first!`);
        return false;
      }
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      this.ridingAsPassenger = true;
      K.Player.inVehicle = true;
      K.Player.rig.setSeated(true);
      K.UI.showToast(`Riding passenger in ${this.remote.name}'s ${this.remote.vehLabel || this.remote.vehType}! Press E to exit.`);
      return true;
    },

    exitPassenger() {
      if (!this.ridingAsPassenger) return;
      this.ridingAsPassenger = false;
      K.Player.inVehicle = false;
      K.Player.rig.setSeated(false);
      K.Player.position.set(this.remote.pos.x - 2.2, 0, this.remote.pos.z);
      K.Player.rig.root.position.copy(K.Player.position);
      K.UI.showToast(`Exited ${this.remote.name}'s ride.`);
    },

    isSameCity() {
      const localCity = K.World ? K.World.activeCity : 'ahmedabad';
      return (this.remote.city || 'ahmedabad') === localCity;
    },

    canBoardFriendRide() {
      if (!this.connected || this.ridingAsPassenger || !this.remote.vehType || !this.isSameCity()) return false;
      return K.Player.position.distanceTo(this.remote.pos) < 7.5;
    },

    teleportToFriend() {
      if (!this.connected) return;
      const targetCity = this.remote.city || 'ahmedabad';
      const arriveFn = () => {
        K.Player.teleport(this.remote.pos.x + 2.2, this.remote.pos.z + 1.5);
        K.UI.showToast(`Teleported to ${this.remote.name}!`);
      };
      if (K.World && K.World.ensureCity) K.World.ensureCity(targetCity, arriveFn);
      else arriveFn();
    },

    sendRacePing() {
      this.sendPacket({ t: 'ping', text: 'Let’s race from Kalupur Tower!', wx: -14, wz: -54 });
      K.Map.setWaypoint('Co-op Race Start (Kalupur Tower)', -14, -54);
      K.UI.showToast('Sent Race Ping to friend!');
    },

    launchCoopChase() {
      K.PoliceSystem.reportCrime(5);
      this.sendPacket({ t: 'chase5' });
      K.UI.showToast('CO-OP 5★ KTR PATROL CHASE LAUNCHED!');
    },

    update(dt) {
      if (!this.connected) return;

      // Broadcast our state at ~18 Hz
      this.sendAccum += dt;
      if (this.sendAccum >= 0.055) {
        this.sendAccum = 0;
        const pv = K.Player.currentVehicle;
        this.sendPacket({
          t: 'state',
          x: Number(K.Player.position.x.toFixed(2)),
          y: Number(K.Player.position.y.toFixed(2)),
          z: Number(K.Player.position.z.toFixed(2)),
          ry: Number(K.Player.rotationY.toFixed(3)),
          spd: Number(K.Player.speed.toFixed(2)),
          vt: pv ? pv.type : null,
          vl: pv ? pv.label : '',
          vc: pv ? (pv.color || 0xE29B47) : 0,
          city: K.World ? K.World.activeCity : 'ahmedabad',
          pax: this.ridingAsPassenger
        });
      }

      // Smoothly interpolate remote player
      const r = this.remote;
      r.pos.lerp(r.targetPos, Math.min(1, dt * 12));
      let dYaw = r.targetRotY - r.rotY;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      r.rotY += dYaw * Math.min(1, dt * 12);

      // Build or tear down remote vehicle mesh if their vehicle changed
      if (r.vehType !== r.builtVehType) {
        if (r.vehMesh) { if (K.Perf) K.Perf.disposeObject(r.vehMesh); else this.scene.remove(r.vehMesh); r.vehMesh = null; }
        r.builtVehType = r.vehType;
        if (r.vehType) {
          if (r.vehType === 'KTR Turbo Rixa') r.vehMesh = K.Vehicles.buildKtrTurboRixaMesh();
          else if (r.vehType === 'Police Interceptor') r.vehMesh = K.Vehicles.buildPoliceInterceptorMesh();
          else if (r.vehType === 'Express Train') r.vehMesh = K.Vehicles.buildExpressTrainMesh();
          else if (r.vehType === 'Jet Ski') r.vehMesh = K.Vehicles.buildJetSkiMesh(r.vehColor || 0x06B6D4);
          else if (r.vehType === 'Speedboat') r.vehMesh = K.Vehicles.buildSpeedboatMesh(r.vehColor || 0xEF4444);
          else if (r.vehType === 'Riverfront Buggy') r.vehMesh = K.Vehicles.buildRiverfrontBuggyMesh(r.vehColor || 0x10B981);
          else if (r.vehType === 'River Cruise') r.vehMesh = K.Vehicles.buildRiverCruiseMesh();
          else if (r.vehType === 'Dubai Taxi') r.vehMesh = K.Vehicles.buildDubaiTaxiMesh();
          else if (r.vehType === 'Luxury SUV') r.vehMesh = K.Vehicles.buildLuxurySuvMesh(r.vehColor || 0x111318);
          else if (r.vehType === 'Desert Buggy') r.vehMesh = K.Vehicles.buildDesertBuggyMesh(r.vehColor || 0xF97316);
          else if (r.vehType === 'F1 Car') r.vehMesh = K.Vehicles.buildRedBullF1Mesh();
          else if (r.vehType === 'Porsche 911') r.vehMesh = K.Vehicles.buildPorsche911Mesh(r.vehColor);
          else if (r.vehType === 'Lamborghini') r.vehMesh = K.Vehicles.buildLamborghiniMesh(r.vehColor);
          else if (r.vehType === 'Ferrari') r.vehMesh = K.Vehicles.buildFerrariMesh(r.vehColor);
          else if (r.vehType === 'Bugatti') r.vehMesh = K.Vehicles.buildBugattiMesh(r.vehColor);
          else if (r.vehType === 'McLaren') r.vehMesh = K.Vehicles.buildMcLarenMesh(r.vehColor);
          else if (r.vehType === 'Rolls-Royce') r.vehMesh = K.Vehicles.buildRollsRoyceMesh(r.vehColor);
          else if (r.vehType === 'Dubai Sky-Taxi' && K.DubaiLife) r.vehMesh = K.DubaiLife.buildEvtolSkyTaxiMesh();
          else if (r.vehType === 'Dubai Super Patrol') r.vehMesh = K.Vehicles.buildDubaiPoliceMesh();
          else r.vehMesh = K.Vehicles.buildDetailedVehicleMesh(r.vehType, r.vehColor);
          this.scene.add(r.vehMesh);
        }
      }

      const sameCity = this.isSameCity();
      if (!sameCity && this.ridingAsPassenger) this.exitPassenger();
      if (r.vehMesh) {
        r.vehMesh.visible = sameCity;
        r.vehMesh.position.copy(r.pos);
        r.vehMesh.rotation.set(0, r.rotY, 0);
      }

      if (r.rig) {
        r.rig.root.visible = sameCity;
        if (r.asPassenger && K.Player.currentVehicle) {
          // Friend is riding inside OUR car!
          const seat = K.Player.currentVehicle.friendSeats[0] || new THREE.Vector3(0.46, 0.56, -0.05);
          const worldSeat = seat.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), K.Player.rotationY);
          r.rig.root.position.copy(K.Player.position).add(worldSeat);
          r.rig.root.rotation.y = K.Player.rotationY;
          r.rig.setSeated(true);
        } else if (r.vehMesh) {
          r.rig.root.position.set(r.pos.x, r.pos.y + (r.vehType === 'Express Train' ? 2.35 : 0.62), r.pos.z);
          r.rig.root.rotation.y = r.rotY;
          r.rig.setSeated(true);
        } else {
          r.rig.root.position.copy(r.pos);
          r.rig.root.rotation.y = r.rotY;
          r.rig.setSeated(false);
          if (r.speed > 0.25) r.walkCycle += dt * (1.65 + r.speed * 1.45);
          if (K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(r.rig, r.walkCycle, r.speed, performance.now() * 0.001, { blend: r.speed > 0.25 ? 1 : 0 });
          }
        }
      }

      // If WE are riding passenger inside friend's vehicle, track their passenger seat!
      if (this.ridingAsPassenger) {
        if (!r.vehType) {
          this.exitPassenger();
        } else {
          const paxOff = new THREE.Vector3(0.48, r.vehType === 'Express Train' ? 2.35 : 0.6, -0.05)
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), r.rotY);
          K.Player.position.copy(r.pos).add(paxOff);
          K.Player.rotationY = r.rotY;
          K.Player.speed = r.speed;
          K.Player.rig.root.position.copy(K.Player.position);
          K.Player.rig.root.rotation.y = r.rotY;
          K.Player.rig.setSeated(true);
        }
      }
    }
  };

  K.Multiplayer = Multiplayer;
})(window.KALUPUR);
