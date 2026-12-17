(function (global) {
  const SmartRoom = (global.SmartRoom = global.SmartRoom || {});
  const STORAGE_KEY = 'smart_room_app_state_v1';

  function createDefaultState() {
    return {
      profile: {
        name: 'ระพีพัฒน์ ยินดี',
        englishName: 'Rapeepat Yindee',
        role: 'ผู้ใช้งานทั่วไป',
        version: '1.0.0'
      },
      loggedOut: false,
      activeMode: 'relax',
      modes: [
        {
          id: 'relax',
          name: 'โหมดพักผ่อน',
          desc: 'ไฟนวล 75% • แอร์ 25°C • พัดลมเบา',
          apply: { lightOn: true, lightBrightness: 75, acOn: true, acTemp: 25, fanOn: false }
        },
        {
          id: 'work',
          name: 'โหมดทำงาน',
          desc: 'ไฟสว่าง 100% • แอร์ 24°C • พัดลมระดับ 1',
          apply: { lightOn: true, lightBrightness: 100, acOn: true, acTemp: 24, fanOn: true, fanSpeed: 1 }
        },
        {
          id: 'sleep',
          name: 'โหมดเข้านอน',
          desc: 'ปิดไฟ • แอร์ 26°C • ล็อกประตูอัตโนมัติ',
          apply: { lightOn: false, acOn: true, acTemp: 26, fanOn: false, lockLocked: true }
        },
        {
          id: 'away',
          name: 'โหมดไม่อยู่บ้าน',
          desc: 'ปิดไฟ/แอร์/พัดลม • เปิดแจ้งเตือนกล้อง & ล็อกประตู',
          apply: { lightOn: false, acOn: false, fanOn: false, lockLocked: true, cctvMotion: true }
        }
      ],
      sensors: {
        temp: 28.5,
        humidity: 67,
        pm25: 18.4,
        pm10: 26.8,
        usAqi: null,
        pmSource: 'live', // 'sim' | 'live'
        pmLocation: 'ขอนแก่น (อ.เมือง)',
        pmLat: 16.4322,
        pmLon: 102.8236,
        pmAutoPurify: true,
        lastUpdated: formatThaiTime(new Date()),
        autoSimulate: true,
        unit: 'C'
      },
      pmLiveSeries: [
        { time: '09:38', pm25: 19.8 },
        { time: '09:39', pm25: 19.2 },
        { time: '09:40', pm25: 18.9 },
        { time: '09:41', pm25: 18.4 }
      ],
      devices: [
        {
          id: 'light',
          name: 'ไฟส่องสว่าง',
          type: 'light',
          on: true,
          brightness: 85,
          color: 'ม่วงนีออน',
          online: true,
          pinned: true
        },
        {
          id: 'ac',
          name: 'แอร์',
          type: 'ac',
          on: true,
          targetTemp: 25,
          mode: 'Cool',
          fanSpeed: 'อัตโนมัติ',
          online: true,
          pinned: true
        },
        {
          id: 'fan',
          name: 'พัดลม',
          type: 'fan',
          on: false,
          speed: 2,
          oscillate: true,
          online: true,
          pinned: true
        },
        {
          id: 'cctv',
          name: 'กล้องวงจรปิด',
          type: 'cctv',
          on: true,
          online: true,
          nightVision: false,
          motionDetect: true,
          pinned: true
        },
        {
          id: 'lock',
          name: 'ประตูอัจฉริยะ',
          type: 'lock',
          locked: true,
          online: true,
          autoLock: true,
          pinned: true
        },
        {
          id: 'purifier',
          name: 'เครื่องฟอกอากาศ',
          type: 'purifier',
          on: true,
          mode: 'Auto',
          online: true,
          pinned: true
        }
      ],
      schedules: [
        {
          id: 'sch-1',
          title: 'เปิดไฟอัตโนมัติ',
          deviceId: 'light',
          action: 'on',
          time: '18:00',
          repeat: 'ทุกวัน',
          enabled: true,
          lastTriggeredDate: ''
        },
        {
          id: 'sch-2',
          title: 'เปิดแอร์',
          deviceId: 'ac',
          action: 'on',
          targetTemp: 25,
          time: '19:00',
          repeat: 'ทุกวัน',
          enabled: true,
          lastTriggeredDate: ''
        },
        {
          id: 'sch-3',
          title: 'ปิดพัดลม',
          deviceId: 'fan',
          action: 'off',
          time: '22:00',
          repeat: 'ทุกวัน',
          enabled: true,
          lastTriggeredDate: ''
        }
      ],
      notifications: {
        masterEnabled: true,
        unreadCount: 1,
        rules: {
          highTemp: {
            enabled: true,
            threshold: 35,
            timing: 'แจ้งเตือนทันที',
            lastFiredAt: 0
          },
          lowHumidity: {
            enabled: true,
            threshold: 40,
            timing: 'แจ้งเตือนทันที',
            lastFiredAt: 0
          },
          security: {
            enabled: true,
            timing: 'แจ้งเตือนทันที',
            lastFiredAt: 0
          },
          deviceFault: {
            enabled: true,
            timing: 'แจ้งเตือนทันที',
            lastFiredAt: 0
          },
          highPm25: {
            enabled: true,
            threshold: 38,
            timing: 'แจ้งเตือนทันที',
            lastFiredAt: 0
          }
        },
        history: [
          {
            id: 'noti-1',
            type: 'info',
            title: 'ระบบ Smart Room พร้อมใช้งาน',
            message: 'เชื่อมต่ออุปกรณ์ในห้องครบ 5 รายการแล้ว',
            time: '09:41 น.',
            read: false
          }
        ]
      },
      security: {
        pinEnabled: false,
        pinCode: '1234',
        motionAlert: true,
        doorLogs: [
          { time: '08:15 น.', event: 'ล็อกประตูอัตโนมัติ (โหมดพักผ่อน)' },
          { time: '07:30 น.', event: 'ปลดล็อกประตูจากแอป' }
        ]
      },
      settings: {
        soundEffects: true,
        showMobileStatusBar: true,
        webhookUrl: '',
        browserNotifications: false
      },
      historySeries: {
        '1h': [
          { label: '08:30', temp: 28.0, hum: 64 },
          { label: '08:45', temp: 29.5, hum: 68 },
          { label: '09:00', temp: 27.9, hum: 63 },
          { label: '09:15', temp: 30.8, hum: 67 },
          { label: '09:30', temp: 28.5, hum: 67 }
        ],
        '12h': [
          { label: '22:00', temp: 26.2, hum: 69 },
          { label: '00:00', temp: 25.5, hum: 71 },
          { label: '03:00', temp: 25.0, hum: 72 },
          { label: '06:00', temp: 26.8, hum: 68 },
          { label: '09:00', temp: 28.5, hum: 67 }
        ],
        '1d': [
          { label: '10:00', temp: 29.8, hum: 61 },
          { label: '14:00', temp: 32.1, hum: 58 },
          { label: '18:00', temp: 29.2, hum: 64 },
          { label: '22:00', temp: 26.4, hum: 69 },
          { label: '09:00', temp: 28.5, hum: 67 }
        ],
        '7d': [
          { label: '5 ธ.ค.', temp: 27.1, hum: 61 },
          { label: '6 ธ.ค.', temp: 29.4, hum: 66 },
          { label: '7 ธ.ค.', temp: 27.5, hum: 62 },
          { label: '8 ธ.ค.', temp: 28.8, hum: 66 },
          { label: '9 ธ.ค.', temp: 29.2, hum: 62 },
          { label: '10 ธ.ค.', temp: 27.4, hum: 61 },
          { label: '11 ธ.ค.', temp: 29.1, hum: 65 }
        ],
        '30d': [
          { label: 'สัปดาห์ 1', temp: 28.6, hum: 65 },
          { label: 'สัปดาห์ 2', temp: 27.9, hum: 63 },
          { label: 'สัปดาห์ 3', temp: 27.2, hum: 62 },
          { label: 'สัปดาห์ 4', temp: 27.4, hum: 63 }
        ]
      }
    };
  }

  function formatThaiTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m} น.`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const defaults = createDefaultState();
      const merged = Object.assign({}, defaults, parsed, {
        profile: Object.assign({}, defaults.profile, parsed.profile || {}),
        sensors: Object.assign({}, defaults.sensors, parsed.sensors || {}),
        notifications: Object.assign({}, defaults.notifications, parsed.notifications || {}, {
          rules: Object.assign({}, defaults.notifications.rules, (parsed.notifications && parsed.notifications.rules) || {})
        }),
        security: Object.assign({}, defaults.security, parsed.security || {}),
        settings: Object.assign({}, defaults.settings, parsed.settings || {}),
        historySeries: Object.assign({}, defaults.historySeries, parsed.historySeries || {})
      });
      if (!Array.isArray(merged.pmLiveSeries) || !merged.pmLiveSeries.length) {
        merged.pmLiveSeries = defaults.pmLiveSeries;
      }
      if (Array.isArray(merged.devices) && !merged.devices.some((d) => d.id === 'purifier')) {
        merged.devices.push(defaults.devices.find((d) => d.id === 'purifier'));
      }
      if (merged.sensors.pmSource === 'sim' && merged.sensors.pmLocation === 'กรุงเทพมหานคร') {
        merged.sensors.pmSource = 'live';
        merged.sensors.pmLocation = 'ขอนแก่น (อ.เมือง)';
        merged.sensors.pmLat = 16.4322;
        merged.sensors.pmLon = 102.8236;
      }
      return merged;
    } catch (e) {
      return createDefaultState();
    }
  }

  const Store = {
    state: loadState(),
    listeners: new Set(),

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {
        // Ignore quota errors in restricted modes
      }
    },

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    },

    notify() {
      this.save();
      this.listeners.forEach((fn) => fn(this.state));
    },

    resetAll() {
      this.state = createDefaultState();
      this.notify();
    },

    getDevice(id) {
      return this.state.devices.find((d) => d.id === id);
    },

    playTone(kind) {
      if (!this.state.settings.soundEffects) return;
      try {
        const Ctx = global.AudioContext || global.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = kind === 'alert' ? 'triangle' : 'sine';
        osc.frequency.value = kind === 'alert' ? 740 : kind === 'off' ? 390 : 560;
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (e) {
        // AudioContext blocked before gesture
      }
    },

    sendWebhook(eventName, payload) {
      const url = (this.state.settings.webhookUrl || '').trim();
      if (!url) return;
      try {
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: eventName, timestamp: new Date().toISOString(), payload })
        }).catch(() => {});
      } catch (e) {}
    },

    pushNotification(type, title, message) {
      const time = formatThaiTime(new Date());
      this.state.notifications.history.unshift({
        id: 'noti-' + Date.now(),
        type,
        title,
        message,
        time,
        read: false
      });
      if (this.state.notifications.history.length > 40) {
        this.state.notifications.history.length = 40;
      }
      this.state.notifications.unreadCount += 1;

      if (SmartRoom.showToast) {
        SmartRoom.showToast(title, message, type === 'danger');
      }

      if (this.state.settings.browserNotifications && 'Notification' in global && Notification.permission === 'granted') {
        try {
          new Notification(title, { body: message });
        } catch (e) {}
      }

      this.playTone('alert');
      this.notify();
    },

    evaluateAlerts() {
      const n = this.state.notifications;
      if (!n.masterEnabled) return;
      const now = Date.now();
      const s = this.state.sensors;

      if (n.rules.highTemp.enabled && s.temp >= n.rules.highTemp.threshold) {
        if (now - (n.rules.highTemp.lastFiredAt || 0) > 25000) {
          n.rules.highTemp.lastFiredAt = now;
          this.pushNotification('danger', 'แจ้งเตือนอุณหภูมิสูงเกินไป', `อุณหภูมิห้องปัจจุบัน ${s.temp.toFixed(1)}°C (≥ ${n.rules.highTemp.threshold}°C)`);
        }
      }

      if (n.rules.lowHumidity.enabled && s.humidity <= n.rules.lowHumidity.threshold) {
        if (now - (n.rules.lowHumidity.lastFiredAt || 0) > 25000) {
          n.rules.lowHumidity.lastFiredAt = now;
          this.pushNotification('danger', 'แจ้งเตือนความชื้นต่ำ', `ความชื้นปัจจุบัน ${Math.round(s.humidity)}% (≤ ${n.rules.lowHumidity.threshold}%)`);
        }
      }

      const faultDevice = this.state.devices.find((d) => !d.online);
      if (n.rules.deviceFault.enabled && faultDevice) {
        if (now - (n.rules.deviceFault.lastFiredAt || 0) > 30000) {
          n.rules.deviceFault.lastFiredAt = now;
          this.pushNotification('danger', 'แจ้งเตือนอุปกรณ์ขัดข้อง', `${faultDevice.name} ไม่ตอบสนอง กรุณาตรวจสอบการเชื่อมต่อ`);
        }
      }

      if (n.rules.highPm25 && n.rules.highPm25.enabled && s.pm25 >= n.rules.highPm25.threshold) {
        if (s.pmAutoPurify) {
          const pur = this.getDevice('purifier');
          if (pur && !pur.on && pur.online) {
            pur.on = true;
            pur.mode = 'Turbo';
          }
        }
        if (now - (n.rules.highPm25.lastFiredAt || 0) > 25000) {
          n.rules.highPm25.lastFiredAt = now;
          this.pushNotification('danger', 'แจ้งเตือนฝุ่น PM2.5 สูงเกินไป', `ค่าฝุ่น PM2.5 ปัจจุบัน ${s.pm25.toFixed(1)} µg/m³ (≥ ${n.rules.highPm25.threshold} µg/m³)`);
        }
      }
    },

    tickRealtimePm() {
      const s = this.state.sensors;
      if (s.pmSource === 'sim') {
        const pur = this.getDevice('purifier');
        let target = 27.5;
        if (pur && pur.on && pur.online) {
          target = pur.mode === 'Turbo' ? 9.5 : pur.mode === 'Sleep' ? 15.0 : 12.5;
        }
        const delta = (target - s.pm25) * 0.14;
        const noise = (Math.random() - 0.5) * 1.1;
        s.pm25 = Number(Math.max(3, Math.min(180, s.pm25 + delta + noise)).toFixed(1));
        s.pm10 = Number(Math.max(s.pm25 + 4, s.pm25 * 1.42 + (Math.random() - 0.5) * 1.8).toFixed(1));
      } else {
        // Live API mode: keep exact API value while recording live heartbeat point
        s.pm25 = Number(s.pm25.toFixed(1));
      }

      const now = new Date();
      const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      this.state.pmLiveSeries.push({ time: stamp, pm25: s.pm25 });
      if (this.state.pmLiveSeries.length > 18) {
        this.state.pmLiveSeries.shift();
      }
      this.evaluateAlerts();
      this.save();
      if (SmartRoom.updatePmLiveDom) SmartRoom.updatePmLiveDom();
    },

    async fetchLivePm(lat, lon, locName) {
      const s = this.state.sensors;
      const targetLat = lat != null ? lat : s.pmLat;
      const targetLon = lon != null ? lon : s.pmLon;
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${encodeURIComponent(targetLat)}&longitude=${encodeURIComponent(targetLon)}&current=pm2_5,pm10,us_aqi&hourly=pm2_5&past_hours=6&forecast_hours=1&timezone=Asia%2FBangkok`;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const cur = data && data.current;
        if (!cur || typeof cur.pm2_5 !== 'number') throw new Error('Invalid payload');
        s.pmSource = 'live';
        s.pmLat = targetLat;
        s.pmLon = targetLon;
        if (locName) s.pmLocation = locName;
        s.pm25 = Number(cur.pm2_5.toFixed(1));
        s.pm10 = typeof cur.pm10 === 'number' ? Number(cur.pm10.toFixed(1)) : Number((s.pm25 * 1.4).toFixed(1));
        s.usAqi = typeof cur.us_aqi === 'number' ? Math.round(cur.us_aqi) : null;
        s.lastUpdated = formatThaiTime(new Date());

        if (data.hourly && Array.isArray(data.hourly.time) && Array.isArray(data.hourly.pm2_5)) {
          const hourlyPts = [];
          for (let i = 0; i < data.hourly.time.length; i++) {
            const v = data.hourly.pm2_5[i];
            if (typeof v === 'number') {
              const tPart = String(data.hourly.time[i]).slice(11, 16);
              hourlyPts.push({ time: tPart, pm25: Number(v.toFixed(1)) });
            }
          }
          if (hourlyPts.length) {
            this.state.pmLiveSeries = hourlyPts.slice(-14);
          }
        }

        const now = new Date();
        const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        this.state.pmLiveSeries.push({ time: stamp, pm25: s.pm25 });
        if (this.state.pmLiveSeries.length > 18) this.state.pmLiveSeries.shift();

        this.evaluateAlerts();
        this.notify();
        return { ok: true, pm25: s.pm25, pm10: s.pm10, usAqi: s.usAqi };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },

    applyMode(modeId) {
      const mode = this.state.modes.find((m) => m.id === modeId);
      if (!mode) return;
      this.state.activeMode = modeId;
      const light = this.getDevice('light');
      const ac = this.getDevice('ac');
      const fan = this.getDevice('fan');
      const lock = this.getDevice('lock');
      const cctv = this.getDevice('cctv');

      if (light && mode.apply.lightOn !== undefined) {
        light.on = mode.apply.lightOn;
        if (mode.apply.lightBrightness !== undefined) light.brightness = mode.apply.lightBrightness;
      }
      if (ac && mode.apply.acOn !== undefined) {
        ac.on = mode.apply.acOn;
        if (mode.apply.acTemp !== undefined) ac.targetTemp = mode.apply.acTemp;
      }
      if (fan && mode.apply.fanOn !== undefined) {
        fan.on = mode.apply.fanOn;
        if (mode.apply.fanSpeed !== undefined) fan.speed = mode.apply.fanSpeed;
      }
      if (lock && mode.apply.lockLocked !== undefined) {
        lock.locked = mode.apply.lockLocked;
        this.state.security.doorLogs.unshift({
          time: formatThaiTime(new Date()),
          event: `${lock.locked ? 'ล็อกประตู' : 'ปลดล็อกประตู'} (${mode.name})`
        });
      }
      if (cctv && mode.apply.cctvMotion !== undefined) {
        cctv.motionDetect = mode.apply.cctvMotion;
      }

      this.playTone('on');
      this.sendWebhook('mode_changed', { modeId, modeName: mode.name });
      this.notify();
    },

    refreshSensors(manual) {
      const ac = this.getDevice('ac');
      const fan = this.getDevice('fan');
      let targetTemp = 29.0;
      if (ac && ac.on && ac.online) {
        targetTemp = ac.targetTemp + (fan && fan.on ? 0.2 : 0.8);
      } else if (fan && fan.on && fan.online) {
        targetTemp = 28.0;
      }

      const delta = (targetTemp - this.state.sensors.temp) * 0.22;
      const jitter = (Math.random() - 0.5) * 0.3;
      this.state.sensors.temp = Number(Math.max(16, Math.min(42, this.state.sensors.temp + delta + jitter)).toFixed(1));

      const humTarget = ac && ac.on ? 62 : 68;
      const humDelta = (humTarget - this.state.sensors.humidity) * 0.18 + (Math.random() - 0.5) * 1.4;
      this.state.sensors.humidity = Math.round(Math.max(25, Math.min(88, this.state.sensors.humidity + humDelta)));
      this.state.sensors.lastUpdated = formatThaiTime(new Date());

      if (manual) {
        const series = this.state.historySeries['1h'];
        const nowLabel = formatThaiTime(new Date()).replace(' น.', '');
        series.push({ label: nowLabel, temp: this.state.sensors.temp, hum: this.state.sensors.humidity });
        if (series.length > 7) series.shift();
        this.playTone('on');
      }

      this.evaluateAlerts();
      this.save();
      if (SmartRoom.updatePmLiveDom) SmartRoom.updatePmLiveDom();
    },

    runScheduleItem(sch, isManualTest) {
      const dev = this.getDevice(sch.deviceId);
      if (!dev) return;
      if (dev.type === 'lock') {
        dev.locked = sch.action === 'on';
      } else {
        dev.on = sch.action === 'on';
      }
      if (dev.type === 'ac' && sch.action === 'on' && sch.targetTemp) {
        dev.targetTemp = sch.targetTemp;
      }
      const actionLabel = sch.action === 'on' ? 'เปิด' : 'ปิด';
      if (this.state.notifications.masterEnabled) {
        this.pushNotification(
          'info',
          isManualTest ? `ทดสอบตั้งเวลา: ${sch.title}` : `ทำงานตามตั้งเวลา: ${sch.title}`,
          `สั่ง${actionLabel} ${dev.name} เรียบร้อยแล้ว`
        );
      } else if (SmartRoom.showToast) {
        SmartRoom.showToast(sch.title, `สั่ง${actionLabel} ${dev.name} เรียบร้อยแล้ว`);
      }
      this.sendWebhook('schedule_triggered', sch);
      this.notify();
    },

    checkSchedules() {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const todayKey = now.toISOString().slice(0, 10);
      let changed = false;

      this.state.schedules.forEach((sch) => {
        if (sch.enabled && sch.time === hhmm && sch.lastTriggeredDate !== todayKey) {
          sch.lastTriggeredDate = todayKey;
          this.runScheduleItem(sch, false);
          changed = true;
        }
      });

      if (changed) this.notify();
    }
  };

  SmartRoom.Store = Store;
  SmartRoom.formatThaiTime = formatThaiTime;
})(window);
