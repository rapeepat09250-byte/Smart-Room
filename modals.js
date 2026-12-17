(function (global) {
  const SmartRoom = (global.SmartRoom = global.SmartRoom || {});

  function esc(s) {
    return SmartRoom.escapeHtml(s);
  }

  SmartRoom.Modals = {
    open(title, bodyHtml, onMount) {
      const overlay = document.getElementById('modalOverlay');
      const sheet = document.getElementById('modalSheet');
      sheet.innerHTML = `
        <div class="modal-header">
          <div class="modal-title">${esc(title)}</div>
          <button class="modal-close" data-action="close-modal" type="button" aria-label="ปิด">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      `;
      overlay.classList.remove('hidden');
      if (typeof onMount === 'function') onMount(sheet);
    },

    close() {
      const overlay = document.getElementById('modalOverlay');
      if (overlay) overlay.classList.add('hidden');
    },

    openDeviceControl(devId) {
      const Store = SmartRoom.Store;
      const dev = Store.getDevice(devId);
      if (!dev) return;

      if (dev.type === 'light') {
        this.open(dev.name, `
          <div class="glass-card">
            <div class="card-head-row">
              <span class="row-title">สถานะไฟ</span>
              <button id="mLightToggle" class="toggle-switch ${dev.on ? 'on' : ''}" type="button"></button>
            </div>
            <div class="field-group">
              <label class="field-label">ความสว่าง: <strong id="mBrightVal">${dev.brightness}%</strong></label>
              <input id="mBrightRange" class="range-slider" type="range" min="10" max="100" value="${dev.brightness}" />
            </div>
            <div class="field-group" style="margin-bottom:0;">
              <label class="field-label">โทนสีไฟ</label>
              <div class="chip-grid" id="mLightColors">
                ${['ม่วงนีออน', 'ขาวนวล', 'ส้มอบอุ่น', 'ฟ้าน้ำแข็ง']
                  .map((c) => `<button class="choice-chip ${dev.color === c ? 'active' : ''}" data-color="${c}" type="button">${c}</button>`)
                  .join('')}
              </div>
            </div>
          </div>
          <button class="btn-primary" data-action="close-modal" type="button">ตกลง</button>
        `, (sheet) => {
          sheet.querySelector('#mLightToggle').onclick = () => {
            dev.on = !dev.on;
            Store.playTone(dev.on ? 'on' : 'off');
            Store.sendWebhook('device_toggle', dev);
            Store.notify();
            this.openDeviceControl(devId);
          };
          const range = sheet.querySelector('#mBrightRange');
          range.oninput = () => {
            dev.brightness = Number(range.value);
            dev.on = true;
            sheet.querySelector('#mBrightVal').textContent = dev.brightness + '%';
            Store.notify();
          };
          sheet.querySelectorAll('#mLightColors .choice-chip').forEach((btn) => {
            btn.onclick = () => {
              dev.color = btn.dataset.color;
              dev.on = true;
              Store.notify();
              this.openDeviceControl(devId);
            };
          });
        });
        return;
      }

      if (dev.type === 'ac') {
        const unit = Store.state.sensors.unit;
        const displayTemp = unit === 'F' ? Math.round((dev.targetTemp * 9) / 5 + 32) + '°F' : dev.targetTemp + '°C';
        this.open(dev.name, `
          <div class="ac-dial-box">
            <div style="font-size:12px; color:var(--text-secondary);">อุณหภูมิเป้าหมาย</div>
            <div class="ac-temp-big" id="mAcTemp">${displayTemp}</div>
            <div class="ac-step-row">
              <button class="round-step-btn" id="mAcDown" type="button">−</button>
              <button class="toggle-switch ${dev.on ? 'on' : ''}" id="mAcPower" type="button"></button>
              <button class="round-step-btn" id="mAcUp" type="button">+</button>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">โหมดการทำงาน</label>
            <div class="chip-grid" id="mAcModes">
              ${['Cool', 'Dry', 'Fan', 'Auto']
                .map((m) => `<button class="choice-chip ${dev.mode === m ? 'active' : ''}" data-mode="${m}" type="button">${m}</button>`)
                .join('')}
            </div>
          </div>
          <div class="field-group">
            <label class="field-label">แรงลม</label>
            <div class="chip-grid" id="mAcFan">
              ${['อัตโนมัติ', 'เบา', 'กลาง', 'แรง']
                .map((f) => `<button class="choice-chip ${dev.fanSpeed === f ? 'active' : ''}" data-fan="${f}" type="button">${f}</button>`)
                .join('')}
            </div>
          </div>
          <button class="btn-primary" data-action="close-modal" type="button">เสร็จสิ้น</button>
        `, (sheet) => {
          sheet.querySelector('#mAcPower').onclick = () => {
            dev.on = !dev.on;
            Store.playTone(dev.on ? 'on' : 'off');
            Store.sendWebhook('ac_power', dev);
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelector('#mAcDown').onclick = () => {
            dev.targetTemp = Math.max(16, dev.targetTemp - 1);
            dev.on = true;
            Store.playTone('on');
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelector('#mAcUp').onclick = () => {
            dev.targetTemp = Math.min(30, dev.targetTemp + 1);
            dev.on = true;
            Store.playTone('on');
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelectorAll('#mAcModes .choice-chip').forEach((btn) => {
            btn.onclick = () => {
              dev.mode = btn.dataset.mode;
              Store.notify();
              this.openDeviceControl(devId);
            };
          });
          sheet.querySelectorAll('#mAcFan .choice-chip').forEach((btn) => {
            btn.onclick = () => {
              dev.fanSpeed = btn.dataset.fan;
              Store.notify();
              this.openDeviceControl(devId);
            };
          });
        });
        return;
      }

      if (dev.type === 'fan') {
        this.open(dev.name, `
          <div class="glass-card">
            <div class="card-head-row">
              <span class="row-title">สถานะพัดลม</span>
              <button id="mFanToggle" class="toggle-switch ${dev.on ? 'on' : ''}" type="button"></button>
            </div>
            <div class="field-group">
              <label class="field-label">ระดับความแรงลม</label>
              <div class="chip-grid" id="mFanSpeeds">
                ${[1, 2, 3]
                  .map((s) => `<button class="choice-chip ${dev.speed === s ? 'active' : ''}" data-speed="${s}" type="button">ระดับ ${s}</button>`)
                  .join('')}
              </div>
            </div>
            <div class="card-head-row" style="margin-bottom:0;">
              <span class="row-title" style="font-size:13px;">ส่ายอัตโนมัติ</span>
              <button id="mFanOsc" class="toggle-switch ${dev.oscillate ? 'on' : ''}" type="button"></button>
            </div>
          </div>
          <button class="btn-primary" data-action="close-modal" type="button">ตกลง</button>
        `, (sheet) => {
          sheet.querySelector('#mFanToggle').onclick = () => {
            dev.on = !dev.on;
            Store.playTone(dev.on ? 'on' : 'off');
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelectorAll('#mFanSpeeds .choice-chip').forEach((btn) => {
            btn.onclick = () => {
              dev.speed = Number(btn.dataset.speed);
              dev.on = true;
              Store.notify();
              this.openDeviceControl(devId);
            };
          });
          sheet.querySelector('#mFanOsc').onclick = () => {
            dev.oscillate = !dev.oscillate;
            Store.notify();
            this.openDeviceControl(devId);
          };
        });
        return;
      }

      if (dev.type === 'cctv') {
        const nowStr = SmartRoom.formatThaiTime(new Date());
        this.open(dev.name, `
          <div class="cctv-viewport ${dev.nightVision ? 'night-vision' : ''}" id="mCctvView">
            <img src="room-hero.jpg" alt="CCTV Feed" />
            <div class="cctv-scanlines"></div>
            <div class="cctv-hud">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="cctv-rec"><span class="rec-dot"></span> ${dev.on ? 'LIVE • CAM-01' : 'OFFLINE'}</span>
                <span style="background:rgba(0,0,0,0.55); padding:2px 6px; border-radius:4px;">${dev.nightVision ? 'IR NIGHT' : 'HD 1080P'}</span>
              </div>
              <div style="display:flex; justify-content:space-between; background:rgba(0,0,0,0.5); padding:3px 7px; border-radius:6px;">
                <span>SMART ROOM CAM</span>
                <span>${esc(nowStr)}</span>
              </div>
            </div>
          </div>
          <div class="glass-card">
            <div class="card-head-row">
              <span class="row-title">เปิดกล้องวงจรปิด</span>
              <button id="mCctvPower" class="toggle-switch ${dev.on ? 'on' : ''}" type="button"></button>
            </div>
            <div class="card-head-row">
              <span class="row-title">โหมดกลางคืน (Night Vision)</span>
              <button id="mCctvNight" class="toggle-switch ${dev.nightVision ? 'on' : ''}" type="button"></button>
            </div>
            <div class="card-head-row" style="margin-bottom:0;">
              <span class="row-title">ตรวจจับการเคลื่อนไหว</span>
              <button id="mCctvMotion" class="toggle-switch ${dev.motionDetect ? 'on' : ''}" type="button"></button>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn-secondary" id="mCctvTestMotion" type="button">จำลองตรวจจับการเคลื่อนไหว</button>
            <button class="btn-primary" data-action="close-modal" type="button">ปิดหน้าต่าง</button>
          </div>
        `, (sheet) => {
          sheet.querySelector('#mCctvPower').onclick = () => {
            dev.on = !dev.on;
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelector('#mCctvNight').onclick = () => {
            dev.nightVision = !dev.nightVision;
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelector('#mCctvMotion').onclick = () => {
            dev.motionDetect = !dev.motionDetect;
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelector('#mCctvTestMotion').onclick = () => {
            if (Store.state.notifications.masterEnabled && Store.state.notifications.rules.security.enabled) {
              Store.pushNotification('danger', 'แจ้งเตือนความปลอดภัย', 'กล้องวงจรปิดตรวจพบการเคลื่อนไหวภายในห้อง');
            } else {
              SmartRoom.showToast('ตรวจจับการเคลื่อนไหว', 'บันทึกเหตุการณ์ลงในประวัติแล้ว');
            }
          };
        });
        return;
      }

      if (dev.type === 'lock') {
        const sec = Store.state.security;
        this.open(dev.name, `
          <div class="ac-dial-box" style="padding:14px;">
            <div style="font-size:36px;">${dev.locked ? '🔒' : '🔓'}</div>
            <div style="font-size:18px; font-weight:700; margin-top:4px;">${dev.locked ? 'ประตูล็อกอยู่' : 'ประตูถูกปลดล็อก'}</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:2px;">
              ${sec.pinEnabled ? 'ต้องใช้รหัส PIN เพื่อปลดล็อก' : 'ปลดล็อกด่วนได้ทันที'}
            </div>
            <div style="width:100%; margin-top:12px;">
              ${dev.locked && sec.pinEnabled ? '<input id="mLockPin" class="text-input" type="password" maxlength="6" placeholder="กรอกรหัส PIN (ค่าเริ่มต้น 1234)" style="text-align:center; margin-bottom:8px;" />' : ''}
              <button class="btn-primary" id="mLockBtn" type="button">${dev.locked ? 'ปลดล็อกประตู' : 'ล็อกประตูทันที'}</button>
            </div>
          </div>
          <div class="glass-card">
            <div class="row-title" style="margin-bottom:8px;">ประวัติการเข้า-ออก</div>
            <div class="stack-list">
              ${sec.doorLogs
                .slice(0, 4)
                .map((l) => `<div class="list-item-row"><span style="font-size:12px;">${esc(l.event)}</span><span style="font-size:11px; color:var(--text-muted);">${esc(l.time)}</span></div>`)
                .join('')}
            </div>
          </div>
        `, (sheet) => {
          sheet.querySelector('#mLockBtn').onclick = () => {
            if (dev.locked && sec.pinEnabled) {
              const pinInput = sheet.querySelector('#mLockPin').value.trim();
              if (pinInput !== sec.pinCode) {
                SmartRoom.showToast('รหัส PIN ไม่ถูกต้อง', 'กรุณาลองใหม่อีกครั้ง', true);
                return;
              }
            }
            dev.locked = !dev.locked;
            const ev = dev.locked ? 'ล็อกประตูจากแอป' : 'ปลดล็อกประตูจากแอป';
            sec.doorLogs.unshift({ time: SmartRoom.formatThaiTime(new Date()), event: ev });
            if (!dev.locked && Store.state.notifications.masterEnabled && Store.state.notifications.rules.security.enabled) {
              Store.pushNotification('info', 'อัปเดตประตูอัจฉริยะ', 'ประตูห้องถูกปลดล็อกเมื่อสักครู่');
            }
            Store.playTone(dev.locked ? 'on' : 'off');
            Store.sendWebhook('door_lock', { locked: dev.locked });
            Store.notify();
            this.openDeviceControl(devId);
          };
        });
        return;
      }

      if (dev.type === 'purifier') {
        this.open(dev.name, `
          <div class="glass-card">
            <div class="card-head-row">
              <span class="row-title">สถานะเครื่องฟอกอากาศ</span>
              <button id="mPurToggle" class="toggle-switch ${dev.on ? 'on' : ''}" type="button"></button>
            </div>
            <div class="field-group" style="margin-bottom:0;">
              <label class="field-label">โหมดการฟอกอากาศ</label>
              <div class="chip-grid" id="mPurModes">
                ${['Auto', 'Sleep', 'Turbo']
                  .map((m) => `<button class="choice-chip ${dev.mode === m ? 'active' : ''}" data-pmode="${m}" type="button">${m}</button>`)
                  .join('')}
              </div>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn-secondary" id="mPurGoPm" type="button">ดูค่าฝุ่น PM2.5</button>
            <button class="btn-primary" data-action="close-modal" type="button">ตกลง</button>
          </div>
        `, (sheet) => {
          sheet.querySelector('#mPurToggle').onclick = () => {
            dev.on = !dev.on;
            Store.playTone(dev.on ? 'on' : 'off');
            Store.sendWebhook('purifier_toggle', dev);
            Store.notify();
            this.openDeviceControl(devId);
          };
          sheet.querySelectorAll('#mPurModes .choice-chip').forEach((btn) => {
            btn.onclick = () => {
              dev.mode = btn.dataset.pmode;
              dev.on = true;
              Store.playTone('on');
              Store.notify();
              this.openDeviceControl(devId);
            };
          });
          sheet.querySelector('#mPurGoPm').onclick = () => this.openPmMonitor();
        });
        return;
      }

      // Generic custom device
      this.open(dev.name, `
        <div class="glass-card">
          <div class="card-head-row" style="margin-bottom:0;">
            <span class="row-title">สถานะการทำงาน</span>
            <button id="mGenToggle" class="toggle-switch ${dev.on ? 'on' : ''}" type="button"></button>
          </div>
        </div>
        <button class="btn-primary" data-action="close-modal" type="button">ตกลง</button>
      `, (sheet) => {
        sheet.querySelector('#mGenToggle').onclick = () => {
          dev.on = !dev.on;
          Store.playTone(dev.on ? 'on' : 'off');
          Store.notify();
          this.openDeviceControl(devId);
        };
      });
    },

    openAllDevices() {
      const Store = SmartRoom.Store;
      const unit = Store.state.sensors.unit;
      this.open('อุปกรณ์ทั้งหมดในห้อง', `
        <div class="stack-list">
          ${Store.state.devices
            .map((dev) => {
              const isToggle = dev.type !== 'lock';
              const active = dev.type === 'lock' ? dev.locked : dev.on;
              const statusTxt = !dev.online
                ? 'อุปกรณ์ขัดข้อง'
                : dev.type === 'ac' && dev.on
                  ? `เปิดอยู่ • ${unit === 'F' ? Math.round((dev.targetTemp * 9) / 5 + 32) + '°F' : dev.targetTemp + '°C'}`
                  : dev.type === 'lock'
                    ? dev.locked
                      ? 'ล็อกอยู่'
                      : 'ปลดล็อกอยู่'
                    : dev.on
                      ? 'เปิดอยู่'
                      : 'ปิดอยู่';
              return `
                <div class="list-item-row clickable" data-dev="${dev.id}">
                  <div class="row-left">
                    <div class="row-text">
                      <div class="row-title">${esc(dev.name)}</div>
                      <div class="row-sub">${esc(statusTxt)}</div>
                    </div>
                  </div>
                  <div class="row-right">
                    ${isToggle ? `<button class="toggle-switch ${active ? 'on' : ''}" data-tog="${dev.id}" type="button"></button>` : ''}
                    <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
        <div style="margin-top:12px;">
          <button class="btn-secondary" id="mGoManageDev" type="button">+ เพิ่มหรือจัดการอุปกรณ์</button>
        </div>
      `, (sheet) => {
        sheet.querySelectorAll('[data-tog]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const d = Store.getDevice(btn.dataset.tog);
            if (d) {
              d.on = !d.on;
              Store.playTone(d.on ? 'on' : 'off');
              Store.notify();
              this.openAllDevices();
            }
          };
        });
        sheet.querySelectorAll('[data-dev]').forEach((row) => {
          row.onclick = () => this.openDeviceControl(row.dataset.dev);
        });
        sheet.querySelector('#mGoManageDev').onclick = () => this.openDeviceManager();
      });
    },

    openModes() {
      const Store = SmartRoom.Store;
      this.open('เลือกโหมดห้องอัจฉริยะ', `
        <div class="stack-list">
          ${Store.state.modes
            .map((m) => {
              const isActive = Store.state.activeMode === m.id;
              return `
                <div class="list-item-row clickable ${isActive ? 'highlight-mode' : ''}" data-mode="${m.id}" style="${isActive ? 'border-color:#c084fc; background:rgba(109,40,217,0.35);' : ''}">
                  <div class="row-text">
                    <div class="row-title">${isActive ? '✨ ' : ''}${esc(m.name)}</div>
                    <div class="row-sub">${esc(m.desc)}</div>
                  </div>
                  <span class="pill-action-btn">${isActive ? 'กำลังใช้งาน' : 'เลือกใช้'}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      `, (sheet) => {
        sheet.querySelectorAll('[data-mode]').forEach((el) => {
          el.onclick = () => {
            Store.applyMode(el.dataset.mode);
            const m = Store.state.modes.find((x) => x.id === el.dataset.mode);
            SmartRoom.showToast('เปลี่ยนโหมดห้องแล้ว', `เปิดใช้งาน ${m ? m.name : ''} เรียบร้อย`);
            this.close();
          };
        });
      });
    },

    openPmMonitor() {
      const Store = SmartRoom.Store;
      const s = Store.state.sensors;
      const pur = Store.getDevice('purifier');
      const pmStat = SmartRoom.getPmStatus(s.pm25);
      const pct = Math.min(98, Math.max(2, (s.pm25 / 100) * 100));
      const cities = [
        { name: 'ขอนแก่น (อ.เมือง)', lat: 16.4322, lon: 102.8236 },
        { name: 'ม.ขอนแก่น (KKU)', lat: 16.4720, lon: 102.8257 },
        { name: 'อ.บ้านไผ่ (ขอนแก่น)', lat: 16.0598, lon: 102.7289 },
        { name: 'อ.ชุมแพ (ขอนแก่น)', lat: 16.5444, lon: 102.0992 },
        { name: 'อ.น้ำพอง (ขอนแก่น)', lat: 16.6524, lon: 102.8529 },
        { name: 'กรุงเทพมหานคร', lat: 13.7563, lon: 100.5018 },
        { name: 'เชียงใหม่', lat: 18.7883, lon: 98.9853 },
        { name: 'ชลบุรี', lat: 13.3611, lon: 100.9847 },
        { name: 'ภูเก็ต', lat: 7.8804, lon: 98.3923 },
        { name: 'นครราชสีมา', lat: 14.9799, lon: 102.0978 }
      ];

      this.open('ตัวจับฝุ่น PM2.5 แบบเรียลไทม์', `
        <div class="ac-dial-box" style="padding:14px;">
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="live-pill"><span class="live-pulse-dot"></span>REAL-TIME</span>
            <span style="font-size:11.5px; color:var(--text-secondary);">
              ${s.pmSource === 'live' ? `Live: ${esc(s.pmLocation)}` : 'เซนเซอร์ภายในห้อง'}
            </span>
          </div>
          <div style="display:flex; align-items:baseline; gap:6px; margin-top:6px;">
            <span class="ac-temp-big" id="mPm25Big" style="font-size:40px;">${s.pm25.toFixed(1)}</span>
            <span style="font-size:14px; color:#bae6fd; font-weight:600;">µg/m³</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px; margin-top:4px; flex-wrap:wrap; justify-content:center;">
            <span id="mPmBadge" class="status-badge ${pmStat.cls}" style="margin-top:0;"><span class="status-dot"></span>${pmStat.label}</span>
            <span style="font-size:11.5px; color:var(--text-secondary);">PM10: <strong id="mPm10Val">${s.pm10.toFixed(1)}</strong> µg/m³</span>
            ${s.usAqi != null ? `<span style="font-size:11.5px; color:#c084fc;">AQI: <strong>${s.usAqi}</strong></span>` : ''}
          </div>
          <div class="aqi-bar-track">
            <div class="aqi-bar-marker" id="mPmMarker" style="left:${pct.toFixed(1)}%;"></div>
          </div>
          <div style="width:100%; display:flex; justify-content:space-between; font-size:9.5px; color:var(--text-muted);">
            <span>0 ดีมาก</span><span>25 ปกติ</span><span>50 ปานกลาง</span><span>100+ อันตราย</span>
          </div>
          <div id="mPmChart" class="pm-chart-box"></div>
        </div>

        <div class="glass-card">
          <div class="card-head-row">
            <span class="row-title" style="font-size:13px;">แหล่งข้อมูลค่าฝุ่น</span>
            <div class="seg-pills">
              <button class="seg-pill ${s.pmSource === 'sim' ? 'active' : ''}" id="pmSrcSim" type="button">จำลองห้อง</button>
              <button class="seg-pill ${s.pmSource === 'live' ? 'active' : ''}" id="pmSrcLive" type="button">Live API จริง</button>
            </div>
          </div>
          ${
            s.pmSource === 'live'
              ? `
            <div class="field-group" style="margin-bottom:8px;">
              <label class="field-label">เลือกจังหวัด (ดึงค่าอากาศจริงจาก Open-Meteo)</label>
              <div style="display:flex; gap:8px;">
                <select id="pmCitySelect" class="select-input">
                  ${cities
                    .map((c) => `<option value="${c.lat},${c.lon},${c.name}" ${s.pmLocation === c.name ? 'selected' : ''}>${c.name}</option>`)
                    .join('')}
                </select>
                <button class="pill-action-btn" id="pmRefreshLive" type="button" style="white-space:nowrap;">อัปเดต</button>
              </div>
            </div>
            <button class="btn-secondary" id="pmUseGps" type="button" style="padding:8px;">📍 ใช้ตำแหน่ง GPS ปัจจุบัน</button>
          `
              : `
            <div class="field-group" style="margin-bottom:0;">
              <label class="field-label">ทดสอบจำลองระดับฝุ่น PM2.5: <strong id="mPmSliderLabel">${s.pm25.toFixed(1)} µg/m³</strong></label>
              <input id="mPmSlider" class="range-slider" type="range" min="3" max="150" step="0.5" value="${s.pm25}" />
            </div>
          `
          }
        </div>

        <div class="glass-card" style="margin-bottom:10px;">
          <div class="card-head-row">
            <span class="row-title" style="font-size:13px;">เครื่องฟอกอากาศ (${pur && pur.on ? 'กำลังทำงาน' : 'ปิดอยู่'})</span>
            <button id="mPmPurifierBtn" class="toggle-switch ${pur && pur.on ? 'on' : ''}" type="button"></button>
          </div>
          <div class="card-head-row" style="margin-bottom:0;">
            <span class="row-title" style="font-size:13px;">เปิดฟอกอากาศอัตโนมัติเมื่อฝุ่นเกินเกณฑ์</span>
            <button id="mPmAutoPurify" class="toggle-switch ${s.pmAutoPurify ? 'on' : ''}" type="button"></button>
          </div>
        </div>
      `, (sheet) => {
        SmartRoom.renderPmSparkline(sheet.querySelector('#mPmChart'), Store.state.pmLiveSeries);

        sheet.querySelector('#pmSrcSim').onclick = () => {
          s.pmSource = 'sim';
          Store.notify();
          this.openPmMonitor();
        };

        sheet.querySelector('#pmSrcLive').onclick = async () => {
          SmartRoom.showToast('กำลังเชื่อมต่อข้อมูลอากาศจริง...', s.pmLocation);
          const res = await Store.fetchLivePm(s.pmLat, s.pmLon, s.pmLocation);
          if (!res.ok) {
            SmartRoom.showToast('เชื่อมต่อ Live API ไม่สำเร็จ', 'ใช้โหมดจำลองในห้องแทน', true);
            s.pmSource = 'sim';
            Store.notify();
          } else {
            SmartRoom.showToast('อัปเดตค่าฝุ่นจริงแล้ว', `${s.pmLocation}: ${res.pm25} µg/m³`);
          }
          this.openPmMonitor();
        };

        const citySel = sheet.querySelector('#pmCitySelect');
        if (citySel) {
          const syncCity = async () => {
            const [lat, lon, name] = citySel.value.split(',');
            const res = await Store.fetchLivePm(Number(lat), Number(lon), name);
            if (res.ok) {
              SmartRoom.showToast('อัปเดตค่าฝุ่นจริงแล้ว', `${name}: ${res.pm25} µg/m³`);
              this.openPmMonitor();
            } else {
              SmartRoom.showToast('ดึงข้อมูลไม่สำเร็จ', 'กรุณาตรวจสอบอินเทอร์เน็ต', true);
            }
          };
          citySel.onchange = syncCity;
          sheet.querySelector('#pmRefreshLive').onclick = syncCity;
        }

        const gpsBtn = sheet.querySelector('#pmUseGps');
        if (gpsBtn) {
          gpsBtn.onclick = () => {
            if (!navigator.geolocation) {
              SmartRoom.showToast('ไม่รองรับ GPS', 'เบราว์เซอร์ไม่รองรับการระบุตำแหน่ง', true);
              return;
            }
            navigator.geolocation.getCurrentPosition(
              async (pos) => {
                const res = await Store.fetchLivePm(pos.coords.latitude, pos.coords.longitude, 'ตำแหน่งปัจจุบัน');
                if (res.ok) {
                  SmartRoom.showToast('ดึงค่าฝุ่นตาม GPS แล้ว', `PM2.5: ${res.pm25} µg/m³`);
                  this.openPmMonitor();
                }
              },
              () => SmartRoom.showToast('ไม่สามารถเข้าถึงตำแหน่ง', 'กรุณาอนุญาตการเข้าถึงตำแหน่งในเบราว์เซอร์', true)
            );
          };
        }

        const slider = sheet.querySelector('#mPmSlider');
        if (slider) {
          slider.oninput = () => {
            s.pm25 = Number(slider.value);
            s.pm10 = Number((s.pm25 * 1.42).toFixed(1));
            sheet.querySelector('#mPmSliderLabel').textContent = s.pm25.toFixed(1) + ' µg/m³';
            Store.evaluateAlerts();
            Store.notify();
            this.updatePmModalLive();
          };
        }

        sheet.querySelector('#mPmPurifierBtn').onclick = () => {
          if (pur) {
            pur.on = !pur.on;
            Store.playTone(pur.on ? 'on' : 'off');
            Store.notify();
            this.openPmMonitor();
          }
        };

        sheet.querySelector('#mPmAutoPurify').onclick = () => {
          s.pmAutoPurify = !s.pmAutoPurify;
          Store.notify();
          this.openPmMonitor();
        };
      });
    },

    updatePmModalLive() {
      const big = document.getElementById('mPm25Big');
      if (!big) return;
      const s = SmartRoom.Store.state.sensors;
      const pmStat = SmartRoom.getPmStatus(s.pm25);
      big.textContent = s.pm25.toFixed(1);
      const pm10El = document.getElementById('mPm10Val');
      if (pm10El) pm10El.textContent = s.pm10.toFixed(1);
      const badge = document.getElementById('mPmBadge');
      if (badge) {
        badge.className = `status-badge ${pmStat.cls}`;
        badge.innerHTML = `<span class="status-dot"></span>${pmStat.label}`;
      }
      const marker = document.getElementById('mPmMarker');
      if (marker) {
        const pct = Math.min(98, Math.max(2, (s.pm25 / 100) * 100));
        marker.style.left = pct.toFixed(1) + '%';
      }
      const chartEl = document.getElementById('mPmChart');
      if (chartEl) SmartRoom.renderPmSparkline(chartEl, SmartRoom.Store.state.pmLiveSeries);
    },

    openSensorSimulator() {
      const Store = SmartRoom.Store;
      const s = Store.state.sensors;
      this.open('จำลองและปรับค่าสภาพแวดล้อม', `
        <div class="glass-card">
          <div class="field-group">
            <label class="field-label">อุณหภูมิห้อง: <strong id="mSimTempVal">${s.temp.toFixed(1)}°C</strong></label>
            <input id="mSimTemp" class="range-slider" type="range" min="16" max="42" step="0.5" value="${s.temp}" />
          </div>
          <div class="field-group">
            <label class="field-label">ความชื้นสัมพัทธ์: <strong id="mSimHumVal">${Math.round(s.humidity)}%</strong></label>
            <input id="mSimHum" class="range-slider" type="range" min="20" max="90" step="1" value="${Math.round(s.humidity)}" />
          </div>
          <div class="card-head-row" style="margin-bottom:0;">
            <span class="row-title" style="font-size:13px;">จำลองเปลี่ยนแปลงอัตโนมัติตามแอร์</span>
            <button id="mSimAuto" class="toggle-switch ${s.autoSimulate ? 'on' : ''}" type="button"></button>
          </div>
        </div>
        <button class="btn-primary" data-action="close-modal" type="button">บันทึกและดูผล</button>
      `, (sheet) => {
        const tInput = sheet.querySelector('#mSimTemp');
        const hInput = sheet.querySelector('#mSimHum');
        tInput.oninput = () => {
          s.temp = Number(tInput.value);
          s.lastUpdated = SmartRoom.formatThaiTime(new Date());
          sheet.querySelector('#mSimTempVal').textContent = s.temp.toFixed(1) + '°C';
          Store.evaluateAlerts();
          Store.notify();
        };
        hInput.oninput = () => {
          s.humidity = Number(hInput.value);
          s.lastUpdated = SmartRoom.formatThaiTime(new Date());
          sheet.querySelector('#mSimHumVal').textContent = Math.round(s.humidity) + '%';
          Store.evaluateAlerts();
          Store.notify();
        };
        sheet.querySelector('#mSimAuto').onclick = () => {
          s.autoSimulate = !s.autoSimulate;
          Store.notify();
          this.openSensorSimulator();
        };
      });
    },

    openScheduleEditor(editId) {
      const Store = SmartRoom.Store;
      const existing = editId ? Store.state.schedules.find((x) => x.id === editId) : null;
      const titleVal = existing ? existing.title : '';
      const devVal = existing ? existing.deviceId : 'light';
      const actionVal = existing ? existing.action : 'on';
      const timeVal = existing ? existing.time : '20:00';
      const repeatVal = existing ? existing.repeat : 'ทุกวัน';
      const tempVal = existing && existing.targetTemp ? existing.targetTemp : 25;

      this.open(existing ? 'แก้ไขรายการตั้งเวลา' : 'เพิ่มรายการตั้งเวลา', `
        <div class="field-group">
          <label class="field-label">ชื่อรายการ</label>
          <input id="schTitle" class="text-input" value="${esc(titleVal)}" placeholder="เช่น เปิดไฟก่อนกลับห้อง" />
        </div>
        <div class="field-group">
          <label class="field-label">อุปกรณ์</label>
          <select id="schDevice" class="select-input">
            ${Store.state.devices.map((d) => `<option value="${d.id}" ${d.id === devVal ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}
          </select>
        </div>
        <div class="btn-row" style="margin-top:0; margin-bottom:12px;">
          <div>
            <label class="field-label">การทำงาน</label>
            <select id="schAction" class="select-input">
              <option value="on" ${actionVal === 'on' ? 'selected' : ''}>เปิด / ล็อก</option>
              <option value="off" ${actionVal === 'off' ? 'selected' : ''}>ปิด / ปลดล็อก</option>
            </select>
          </div>
          <div>
            <label class="field-label">เวลา</label>
            <input id="schTime" class="text-input" type="time" value="${esc(timeVal)}" />
          </div>
        </div>
        <div class="btn-row" style="margin-top:0; margin-bottom:14px;">
          <div>
            <label class="field-label">ทำซ้ำ</label>
            <select id="schRepeat" class="select-input">
              ${['ทุกวัน', 'วันจันทร์-ศุกร์', 'เสาร์-อาทิตย์', 'ครั้งเดียว']
                .map((r) => `<option value="${r}" ${r === repeatVal ? 'selected' : ''}>${r}</option>`)
                .join('')}
            </select>
          </div>
          <div>
            <label class="field-label">อุณหภูมิแอร์ (°C)</label>
            <input id="schTemp" class="text-input" type="number" min="16" max="30" value="${tempVal}" />
          </div>
        </div>
        <button class="btn-primary" id="schSave" type="button">บันทึกรายการ</button>
        ${
          existing
            ? `
          <div class="btn-row">
            <button class="btn-secondary" id="schTestRun" type="button">ทดสอบทำงานทันที</button>
            <button class="btn-danger" id="schDelete" type="button">ลบรายการ</button>
          </div>
        `
            : ''
        }
      `, (sheet) => {
        sheet.querySelector('#schSave').onclick = () => {
          const deviceId = sheet.querySelector('#schDevice').value;
          const action = sheet.querySelector('#schAction').value;
          const dev = Store.getDevice(deviceId);
          const autoTitle = `${action === 'on' ? 'เปิด' : 'ปิด'}${dev ? dev.name : 'อุปกรณ์'}`;
          const payload = {
            id: existing ? existing.id : 'sch-' + Date.now(),
            title: sheet.querySelector('#schTitle').value.trim() || autoTitle,
            deviceId,
            action,
            time: sheet.querySelector('#schTime').value || '18:00',
            repeat: sheet.querySelector('#schRepeat').value,
            targetTemp: Number(sheet.querySelector('#schTemp').value) || 25,
            enabled: existing ? existing.enabled : true,
            lastTriggeredDate: ''
          };
          if (existing) {
            Object.assign(existing, payload);
          } else {
            Store.state.schedules.push(payload);
          }
          Store.playTone('on');
          Store.notify();
          SmartRoom.showToast('บันทึกการตั้งเวลาแล้ว', `${payload.title} เวลา ${payload.time} น.`);
          this.close();
        };

        if (existing) {
          sheet.querySelector('#schTestRun').onclick = () => {
            Store.runScheduleItem(existing, true);
            this.close();
          };
          sheet.querySelector('#schDelete').onclick = () => {
            Store.state.schedules = Store.state.schedules.filter((x) => x.id !== existing.id);
            Store.notify();
            this.close();
          };
        }
      });
    },

    openThresholdEditor(ruleKey) {
      const Store = SmartRoom.Store;
      const rule = Store.state.notifications.rules[ruleKey];
      const isTemp = ruleKey === 'highTemp';
      const isPm = ruleKey === 'highPm25';
      const title = isTemp ? 'ตั้งค่าเกณฑ์อุณหภูมิสูง' : isPm ? 'ตั้งค่าเกณฑ์ฝุ่น PM2.5 สูง' : 'ตั้งค่าเกณฑ์ความชื้นต่ำ';
      const label = isTemp
        ? 'แจ้งเตือนเมื่ออุณหภูมิ ≥ (°C)'
        : isPm
          ? 'แจ้งเตือนเมื่อฝุ่น PM2.5 ≥ (µg/m³)'
          : 'แจ้งเตือนเมื่อความชื้น ≤ (%)';
      const minV = isTemp ? 25 : isPm ? 15 : 15;
      const maxV = isTemp ? 45 : isPm ? 150 : 70;
      this.open(title, `
        <div class="field-group">
          <label class="field-label">${label}</label>
          <input id="thVal" class="text-input" type="number" min="${minV}" max="${maxV}" value="${rule.threshold}" />
        </div>
        <button class="btn-primary" id="thSave" type="button">บันทึกเกณฑ์</button>
      `, (sheet) => {
        sheet.querySelector('#thSave').onclick = () => {
          rule.threshold = Number(sheet.querySelector('#thVal').value) || rule.threshold;
          rule.lastFiredAt = 0;
          Store.evaluateAlerts();
          Store.notify();
          this.close();
        };
      });
    },

    openDeviceManager() {
      const Store = SmartRoom.Store;
      this.open('จัดการอุปกรณ์', `
        <div class="glass-card">
          <div class="row-title" style="margin-bottom:8px;">เพิ่มอุปกรณ์ใหม่</div>
          <div class="field-group">
            <input id="newDevName" class="text-input" placeholder="ชื่ออุปกรณ์ เช่น ปลั๊กอัจฉริยะ, ทีวี" />
          </div>
          <button class="btn-primary" id="addDevBtn" type="button">+ เพิ่มอุปกรณ์</button>
        </div>
        <div class="stack-list">
          ${Store.state.devices
            .map(
              (d) => `
            <div class="list-item-row">
              <div class="row-text">
                <div class="row-title">${esc(d.name)}</div>
                <div class="row-sub">${d.online ? '🟢 ออนไลน์ปกติ' : '🔴 จำลองขัดข้อง'}</div>
              </div>
              <div class="row-right">
                <button class="dropdown-pill-btn" data-fault="${d.id}" type="button">${d.online ? 'จำลองขัดข้อง' : 'ซ่อมออนไลน์'}</button>
                ${d.type === 'plug' ? `<button class="dropdown-pill-btn" style="border-color:rgba(244,63,94,0.5); color:#fecdd3;" data-del="${d.id}" type="button">ลบ</button>` : ''}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `, (sheet) => {
        sheet.querySelector('#addDevBtn').onclick = () => {
          const name = sheet.querySelector('#newDevName').value.trim();
          if (!name) return;
          Store.state.devices.push({
            id: 'dev-' + Date.now(),
            name,
            type: 'plug',
            on: false,
            online: true,
            pinned: true
          });
          Store.playTone('on');
          Store.notify();
          this.openDeviceManager();
        };
        sheet.querySelectorAll('[data-fault]').forEach((btn) => {
          btn.onclick = () => {
            const dev = Store.getDevice(btn.dataset.fault);
            if (dev) {
              dev.online = !dev.online;
              Store.evaluateAlerts();
              Store.notify();
              this.openDeviceManager();
            }
          };
        });
        sheet.querySelectorAll('[data-del]').forEach((btn) => {
          btn.onclick = () => {
            Store.state.devices = Store.state.devices.filter((d) => d.id !== btn.dataset.del);
            Store.notify();
            this.openDeviceManager();
          };
        });
      });
    },

    openSecurity() {
      const Store = SmartRoom.Store;
      const sec = Store.state.security;
      this.open('ตั้งค่าความปลอดภัย', `
        <div class="glass-card">
          <div class="card-head-row">
            <span class="row-title">ล็อกประตูด้วยรหัส PIN</span>
            <button id="secPinToggle" class="toggle-switch ${sec.pinEnabled ? 'on' : ''}" type="button"></button>
          </div>
          <div class="field-group">
            <label class="field-label">รหัส PIN (4-6 หลัก)</label>
            <input id="secPinCode" class="text-input" maxlength="6" value="${esc(sec.pinCode)}" />
          </div>
          <div class="card-head-row" style="margin-bottom:0;">
            <span class="row-title">แจ้งเตือนการเคลื่อนไหว</span>
            <button id="secMotion" class="toggle-switch ${sec.motionAlert ? 'on' : ''}" type="button"></button>
          </div>
        </div>
        <button class="btn-primary" id="secSave" type="button">บันทึกความปลอดภัย</button>
      `, (sheet) => {
        sheet.querySelector('#secPinToggle').onclick = () => {
          sec.pinEnabled = !sec.pinEnabled;
          Store.notify();
          this.openSecurity();
        };
        sheet.querySelector('#secMotion').onclick = () => {
          sec.motionAlert = !sec.motionAlert;
          Store.state.notifications.rules.security.enabled = sec.motionAlert;
          Store.notify();
          this.openSecurity();
        };
        sheet.querySelector('#secSave').onclick = () => {
          const pin = sheet.querySelector('#secPinCode').value.trim();
          if (pin.length >= 4) sec.pinCode = pin;
          Store.notify();
          SmartRoom.showToast('บันทึกความปลอดภัยแล้ว', 'อัปเดตการตั้งค่าเรียบร้อย');
          this.close();
        };
      });
    },

    openSystemSettings() {
      const Store = SmartRoom.Store;
      const set = Store.state.settings;
      const s = Store.state.sensors;
      this.open('ตั้งค่าระบบ', `
        <div class="glass-card">
          <div class="card-head-row">
            <span class="row-title">หน่วยอุณหภูมิ</span>
            <div class="seg-pills">
              <button class="seg-pill ${s.unit === 'C' ? 'active' : ''}" id="unitC" type="button">°C</button>
              <button class="seg-pill ${s.unit === 'F' ? 'active' : ''}" id="unitF" type="button">°F</button>
            </div>
          </div>
          <div class="card-head-row">
            <span class="row-title">เสียงเอฟเฟกต์เมื่อกดปุ่ม</span>
            <button id="setSound" class="toggle-switch ${set.soundEffects ? 'on' : ''}" type="button"></button>
          </div>
          <div class="card-head-row">
            <span class="row-title">แถบสถานะมือถือด้านบน</span>
            <button id="setBar" class="toggle-switch ${set.showMobileStatusBar ? 'on' : ''}" type="button"></button>
          </div>
          <div class="card-head-row" style="margin-bottom:0;">
            <span class="row-title">แจ้งเตือนผ่านเบราว์เซอร์</span>
            <button id="setBrowserNoti" class="toggle-switch ${set.browserNotifications ? 'on' : ''}" type="button"></button>
          </div>
        </div>
        <div class="glass-card">
          <div class="field-group" style="margin-bottom:6px;">
            <label class="field-label">IoT Webhook URL (ไม่บังคับ — สำหรับเชื่อมต่อ ESP32 / Home Assistant)</label>
            <input id="setWebhook" class="text-input" value="${esc(set.webhookUrl)}" placeholder="https://example.com/smart-room-webhook" />
          </div>
        </div>
        <div class="btn-row">
          <button class="btn-secondary" id="openSimFromSet" type="button">จำลองเซนเซอร์</button>
          <button class="btn-primary" id="saveSysSet" type="button">บันทึก</button>
        </div>
      `, (sheet) => {
        sheet.querySelector('#unitC').onclick = () => { s.unit = 'C'; Store.notify(); this.openSystemSettings(); };
        sheet.querySelector('#unitF').onclick = () => { s.unit = 'F'; Store.notify(); this.openSystemSettings(); };
        sheet.querySelector('#setSound').onclick = () => { set.soundEffects = !set.soundEffects; Store.notify(); this.openSystemSettings(); };
        sheet.querySelector('#setBar').onclick = () => { set.showMobileStatusBar = !set.showMobileStatusBar; Store.notify(); this.openSystemSettings(); };
        sheet.querySelector('#setBrowserNoti').onclick = () => {
          if (!set.browserNotifications && 'Notification' in global) {
            Notification.requestPermission().then((perm) => {
              set.browserNotifications = perm === 'granted';
              Store.notify();
              this.openSystemSettings();
            });
          } else {
            set.browserNotifications = false;
            Store.notify();
            this.openSystemSettings();
          }
        };
        sheet.querySelector('#openSimFromSet').onclick = () => this.openSensorSimulator();
        sheet.querySelector('#saveSysSet').onclick = () => {
          set.webhookUrl = sheet.querySelector('#setWebhook').value.trim();
          Store.notify();
          SmartRoom.showToast('บันทึกการตั้งค่าแล้ว', 'ปรับแต่งระบบเรียบร้อย');
          this.close();
        };
      });
    },

    openProfile() {
      const Store = SmartRoom.Store;
      const p = Store.state.profile;
      this.open('ข้อมูลผู้ใช้งาน', `
        <div class="field-group">
          <label class="field-label">ชื่อทักทายหน้าแรก (ภาษาไทย)</label>
          <input id="profThai" class="text-input" value="${esc(p.name)}" />
        </div>
        <div class="field-group">
          <label class="field-label">ชื่อแสดงผล (Profile)</label>
          <input id="profEng" class="text-input" value="${esc(p.englishName)}" />
        </div>
        <div class="field-group">
          <label class="field-label">สิทธิ์การใช้งาน</label>
          <select id="profRole" class="select-input">
            ${['ผู้ใช้งานทั่วไป', 'เจ้าของห้อง (Admin)', 'ผู้ดูแลระบบ']
              .map((r) => `<option value="${r}" ${r === p.role ? 'selected' : ''}>${r}</option>`)
              .join('')}
          </select>
        </div>
        <button class="btn-primary" id="profSave" type="button">บันทึกโปรไฟล์</button>
      `, (sheet) => {
        sheet.querySelector('#profSave').onclick = () => {
          p.name = sheet.querySelector('#profThai').value.trim() || p.name;
          p.englishName = sheet.querySelector('#profEng').value.trim() || p.englishName;
          p.role = sheet.querySelector('#profRole').value;
          Store.notify();
          SmartRoom.showToast('อัปเดตโปรไฟล์แล้ว', p.englishName);
          this.close();
        };
      });
    },

    openGuide() {
      this.open('วิธีใช้งาน Smart Room', `
        <div class="stack-list">
          <div class="glass-card" style="margin-bottom:0;">
            <div class="row-title">1. ควบคุมอุปกรณ์หน้าหลัก</div>
            <div class="row-sub" style="margin-top:4px;">แตะสวิตช์เพื่อเปิด-ปิดไฟหรือพัดลมทันที หรือแตะที่การ์ด แอร์, กล้อง, ประตู เพื่อปรับค่าละเอียด</div>
          </div>
          <div class="glass-card" style="margin-bottom:0;">
            <div class="row-title">2. จำลองและทดสอบเซนเซอร์</div>
            <div class="row-sub" style="margin-top:4px;">แตะที่ตัวเลขอุณหภูมิหรือความชื้นบนหน้าหลัก เพื่อทดลองปรับค่าและดูระบบแจ้งเตือนอัตโนมัติ</div>
          </div>
          <div class="glass-card" style="margin-bottom:0;">
            <div class="row-title">3. ตั้งเวลาทำงานอัตโนมัติ</div>
            <div class="row-sub" style="margin-top:4px;">ไปที่แท็บ "ตั้งเวลา" กด "+ เพิ่มรายการ" และกด "ทดสอบทำงานทันที" เพื่อทดสอบคำสั่งได้เลย</div>
          </div>
        </div>
      `);
    },

    openSupport() {
      this.open('ช่วยเหลือและแจ้งปัญหา', `
        <div class="field-group">
          <label class="field-label">หัวข้อปัญหา</label>
          <input id="supTopic" class="text-input" placeholder="เช่น อุปกรณ์ไม่ตอบสนอง / เชื่อมต่อ Wi-Fi" />
        </div>
        <div class="field-group">
          <label class="field-label">รายละเอียด</label>
          <textarea id="supDetail" class="text-input" rows="3" placeholder="อธิบายอาการที่พบ..."></textarea>
        </div>
        <button class="btn-primary" id="supSend" type="button">ส่งรายงานปัญหา</button>
      `, (sheet) => {
        sheet.querySelector('#supSend').onclick = () => {
          const topic = sheet.querySelector('#supTopic').value.trim() || 'แจ้งปัญหาทั่วไป';
          SmartRoom.Store.pushNotification('info', 'ส่งคำร้องช่วยเหลือแล้ว', `ทีมงานได้รับเรื่อง "${topic}" เรียบร้อย`);
          this.close();
        };
      });
    },

    openAbout() {
      this.open('เกี่ยวกับ Smart Room', `
        <div class="glass-card" style="text-align:center;">
          <div style="display:flex; justify-content:center; margin-bottom:8px;">${SmartRoom.icon('brandHouse')}</div>
          <div class="row-title" style="font-size:16px;">Smart Room v1.0.0</div>
          <div class="row-sub" style="margin-top:6px;">ระบบควบคุมห้องอัจฉริยะครบวงจร รองรับการควบคุมอุปกรณ์ สถิติย้อนหลัง การตั้งเวลาอัตโนมัติ และการแจ้งเตือนแบบเรียลไทม์</div>
        </div>
        <button class="btn-primary" data-action="close-modal" type="button">ปิด</button>
      `);
    },

    confirmReset() {
      this.open('ล้างข้อมูลแอปทั้งหมด?', `
        <div class="glass-card">
          <div class="row-sub" style="font-size:13px; color:#fecdd3;">การดำเนินการนี้จะลบอุปกรณ์ที่เพิ่มเอง รายการตั้งเวลา และประวัติการแจ้งเตือนทั้งหมด กลับไปเป็นค่าเริ่มต้น</div>
        </div>
        <div class="btn-row">
          <button class="btn-secondary" data-action="close-modal" type="button">ยกเลิก</button>
          <button class="btn-danger" id="confirmResetBtn" type="button">ยืนยันล้างข้อมูล</button>
        </div>
      `, (sheet) => {
        sheet.querySelector('#confirmResetBtn').onclick = () => {
          SmartRoom.Store.resetAll();
          this.close();
          SmartRoom.showToast('ล้างข้อมูลเรียบร้อย', 'รีเซ็ตระบบกลับเป็นค่าเริ่มต้นแล้ว');
        };
      });
    }
  };
})(window);
