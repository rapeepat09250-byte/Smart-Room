(function (global) {
  const SmartRoom = (global.SmartRoom = global.SmartRoom || {});

  function formatTemp(c, unit) {
    if (unit === 'F') return `${((c * 9) / 5 + 32).toFixed(1)}<span class="sensor-unit">°F</span>`;
    return `${c.toFixed(1)}<span class="sensor-unit">°C</span>`;
  }

  function formatTempPlain(c, unit) {
    if (unit === 'F') return `${((c * 9) / 5 + 32).toFixed(1)}°F`;
    return `${c.toFixed(1)}°C`;
  }

  function getTempStatus(tempC, highThreshold) {
    if (tempC >= highThreshold) return { label: 'ร้อนเกินกำหนด', cls: 'danger' };
    if (tempC <= 23) return { label: 'เย็นสบาย', cls: '' };
    return { label: 'ปกติ', cls: '' };
  }

  function getHumStatus(hum, lowThreshold) {
    if (hum <= lowThreshold) return { label: 'ความชื้นต่ำ', cls: 'warn' };
    if (hum >= 78) return { label: 'ความชื้นสูง', cls: 'warn' };
    return { label: 'ความชื้นเหมาะสม', cls: '' };
  }

  function getPmStatus(pm25) {
    if (pm25 <= 15) return { label: 'อากาศดีมาก', cls: '' };
    if (pm25 <= 25) return { label: 'ปกติ', cls: '' };
    if (pm25 <= 37.5) return { label: 'ปานกลาง', cls: 'warn' };
    return { label: 'ฝุ่นสูงเกินเกณฑ์', cls: 'danger' };
  }

  SmartRoom.getPmStatus = getPmStatus;

  function deviceIconName(dev) {
    if (dev.type === 'light') return dev.on ? 'lightbulb' : 'lightbulbOff';
    if (dev.type === 'ac') return 'ac';
    if (dev.type === 'fan') return 'fan';
    if (dev.type === 'cctv') return 'cctv';
    if (dev.type === 'lock') return 'lock';
    if (dev.type === 'purifier') return 'purifier';
    return 'genericPlug';
  }

  function deviceSubtitle(dev, unit) {
    if (!dev.online) return { text: 'อุปกรณ์ขัดข้อง', cls: 'fault' };
    if (dev.type === 'light') return { text: dev.on ? `เปิดอยู่ ${dev.brightness}%` : 'ปิดอยู่', cls: dev.on ? 'on' : '' };
    if (dev.type === 'ac') {
      const tempTxt = unit === 'F' ? `${Math.round((dev.targetTemp * 9) / 5 + 32)}°F` : `${dev.targetTemp}°C`;
      return { text: dev.on ? `อุณหภูมิ ${tempTxt}` : 'ปิดอยู่', cls: dev.on ? 'on' : '' };
    }
    if (dev.type === 'fan') return { text: dev.on ? `เปิด • ระดับ ${dev.speed}` : 'ปิดอยู่', cls: dev.on ? 'on' : '' };
    if (dev.type === 'cctv') return { text: dev.on ? 'ออนไลน์' : 'ปิดกล้อง', cls: dev.on ? 'on' : '' };
    if (dev.type === 'lock') return { text: dev.locked ? 'ล็อกอยู่' : 'ปลดล็อกอยู่', cls: dev.locked ? 'on' : 'fault' };
    if (dev.type === 'purifier') return { text: dev.on ? `เปิด • ${dev.mode}` : 'ปิดอยู่', cls: dev.on ? 'on' : '' };
    return { text: dev.on ? 'เปิดอยู่' : 'ปิดอยู่', cls: dev.on ? 'on' : '' };
  }

  SmartRoom.Views = {
    home(state, ui) {
      const unit = state.sensors.unit;
      const light = state.devices.find((d) => d.id === 'light');
      const lightsOn = light ? light.on : true;
      const activeModeObj = state.modes.find((m) => m.id === state.activeMode);
      const tStat = getTempStatus(state.sensors.temp, state.notifications.rules.highTemp.threshold);
      const hStat = getHumStatus(state.sensors.humidity, state.notifications.rules.lowHumidity.threshold);
      const pmStat = getPmStatus(state.sensors.pm25);
      const unread = state.notifications.unreadCount > 0;
      const homeDevices = state.devices.filter((d) => d.pinned !== false).slice(0, 6);
      const chartKey = ui.homeChartRange || '1h';

      return `
        <header class="screen-header">
          <div class="header-left">
            <div class="header-brand-icon">${SmartRoom.icon('brandHouse')}</div>
            <div class="header-titles">
              <div class="header-title">Smart Room</div>
              <div class="header-subtitle">ควบคุมห้องอัจฉริยะของคุณ</div>
            </div>
          </div>
          <div class="header-actions">
            <button class="icon-action-btn" data-action="go-notifications" title="การแจ้งเตือน" type="button">
              ${SmartRoom.icon('bellOutline')}
              ${unread ? '<span class="unread-dot"></span>' : ''}
            </button>
            <button class="icon-action-btn" data-action="open-settings" title="ตั้งค่าระบบ" type="button">
              ${SmartRoom.icon('gear')}
            </button>
          </div>
        </header>

        <section class="hero-banner ${lightsOn ? '' : 'lights-off'}">
          <img class="hero-bg-img" src="room-hero.jpg" alt="Smart Room" onerror="this.style.display='none'" />
          <div class="hero-overlay">
            <div class="hero-greeting">สวัสดีครับ</div>
            <div class="hero-username">${escapeHtml(state.profile.name)}</div>
            <button class="hero-mode-pill" data-action="open-modes" type="button">
              <span>✨ ${escapeHtml(activeModeObj ? activeModeObj.name : 'โหมดพักผ่อน')}</span>
            </button>
          </div>
        </section>

        <section class="sensor-hero-card">
          <div class="sensor-split">
            <div class="sensor-col" data-action="open-sensor-sim" title="แตะเพื่อจำลองค่าเซนเซอร์">
              <div class="sensor-icon-wrap">${SmartRoom.icon('thermometerPurple')}</div>
              <div class="sensor-readout">
                <div class="sensor-value">${formatTemp(state.sensors.temp, unit)}</div>
                <span class="status-badge ${tStat.cls}"><span class="status-dot"></span>${tStat.label}</span>
              </div>
            </div>
            <div class="sensor-divider"></div>
            <div class="sensor-col" data-action="open-sensor-sim" title="แตะเพื่อจำลองค่าเซนเซอร์">
              <div class="sensor-icon-wrap">${SmartRoom.icon('droplet')}</div>
              <div class="sensor-readout">
                <div class="sensor-value">${Math.round(state.sensors.humidity)}<span class="sensor-unit">%</span></div>
                <span class="status-badge ${hStat.cls}"><span class="status-dot"></span>${hStat.label}</span>
              </div>
            </div>
          </div>

          <div class="pm-live-bar" data-action="open-pm-monitor" title="แตะเพื่อเปิดจอวัดฝุ่น PM2.5 แบบเรียลไทม์">
            <div class="pm-live-left">
              <div class="sensor-icon-wrap" style="width:32px; height:32px;">${SmartRoom.icon('pmSensor')}</div>
              <div>
                <div class="pm-live-title-row">
                  <span>ตัวจับฝุ่น PM2.5</span>
                  <span class="live-pill"><span class="live-pulse-dot"></span>REAL-TIME</span>
                </div>
                <div class="pm-live-sub">
                  ${state.sensors.pmSource === 'live' ? `Live: ${escapeHtml(state.sensors.pmLocation)}` : 'เซนเซอร์ในห้อง'} • PM10: <span id="homePm10Val">${state.sensors.pm10.toFixed(1)}</span>
                </div>
              </div>
            </div>
            <div class="pm-live-right">
              <div class="pm-value-block">
                <div class="pm-value-num"><span id="homePm25Val">${state.sensors.pm25.toFixed(1)}</span> <span class="pm-value-unit">µg/m³</span></div>
                <span id="homePmBadge" class="status-badge ${pmStat.cls}" style="margin-top:3px; padding:2px 8px; font-size:10px;"><span class="status-dot"></span>${pmStat.label}</span>
              </div>
              <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
            </div>
          </div>

          <div class="sensor-footer">
            <button class="refresh-btn" data-action="refresh-sensors" type="button">
              ${SmartRoom.icon('refresh')}
              <span>อัปเดตล่าสุด : ${escapeHtml(state.sensors.lastUpdated)}</span>
            </button>
          </div>
        </section>

        <div class="section-head">
          <div class="section-title"><span class="section-bar"></span>ควบคุมอุปกรณ์</div>
          <button class="pill-action-btn" data-action="open-all-devices" type="button">ดูทั้งหมด ${SmartRoom.icon('chevronRight')}</button>
        </div>

        <section class="device-grid">
          ${homeDevices
            .map((dev) => {
              const sub = deviceSubtitle(dev, unit);
              const isToggleCard = dev.type === 'light' || dev.type === 'fan' || dev.type === 'purifier' || dev.type === 'plug';
              return `
                <div class="device-card ${!dev.online ? 'is-fault' : ''}" data-action="device-card" data-id="${dev.id}">
                  <div class="device-left">
                    <div class="device-icon">${SmartRoom.icon(deviceIconName(dev))}</div>
                    <div class="device-info">
                      <div class="device-name">${escapeHtml(dev.name)}</div>
                      <div class="device-status ${sub.cls}">${escapeHtml(sub.text)}</div>
                    </div>
                  </div>
                  ${
                    isToggleCard
                      ? `<button class="toggle-switch ${dev.on ? 'on' : ''}" data-action="toggle-device" data-id="${dev.id}" aria-label="สลับ ${escapeHtml(dev.name)}" type="button"></button>`
                      : `<span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>`
                  }
                </div>
              `;
            })
            .join('')}

          <div class="device-card highlight-mode full-span" data-action="open-modes">
            <div class="device-left">
              <div class="device-icon">${SmartRoom.icon('modeGrid')}</div>
              <div class="device-info">
                <div class="device-name">การตั้งค่าโหมดห้อง</div>
                <div class="device-status">${escapeHtml(activeModeObj ? activeModeObj.name : 'โหมดพักผ่อน / โหมดทำงาน')}</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </div>
        </section>

        <div class="section-head">
          <div class="section-title"><span class="section-bar"></span>กราฟสภาพแวดล้อม</div>
          <div class="seg-pills">
            <button class="seg-pill ${chartKey === '1h' ? 'active' : ''}" data-action="home-chart-range" data-range="1h" type="button">1 ชม.</button>
            <button class="seg-pill ${chartKey === '12h' ? 'active' : ''}" data-action="home-chart-range" data-range="12h" type="button">12 ชม.</button>
            <button class="seg-pill ${chartKey === '1d' ? 'active' : ''}" data-action="home-chart-range" data-range="1d" type="button">1 วัน</button>
          </div>
        </div>

        <section class="glass-card">
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot temp"></span>อุณหภูมิ</span>
            <span class="legend-item"><span class="legend-dot hum"></span>ความชื้น</span>
          </div>
          <div id="homeEnvChart" class="chart-wrap"></div>
        </section>
      `;
    },

    stats(state, ui) {
      const subTab = ui.statsSubTab || 'stats';
      const rangeKey = ui.statsRange || '7d';
      const unit = state.sensors.unit;
      const series = state.historySeries[rangeKey] || state.historySeries['7d'];
      const avgTemp = series.reduce((a, b) => a + b.temp, 0) / series.length;
      const avgHum = Math.round(series.reduce((a, b) => a + b.hum, 0) / series.length);
      const rangeLabels = { '1d': '24 ชั่วโมงล่าสุด', '7d': '7 วันที่ผ่านมา', '30d': '30 วันที่ผ่านมา' };

      const scheduleMarkup = `
        <section class="glass-card">
          <div class="card-head-row">
            <div class="card-head-title">${SmartRoom.icon('clock')} <span>ตั้งเวลาเปิด-ปิดอุปกรณ์</span></div>
            <button class="pill-action-btn" data-action="open-add-schedule" type="button">+ เพิ่มรายการ</button>
          </div>
          <div class="stack-list">
            ${
              state.schedules.length
                ? state.schedules
                    .map((sch) => {
                      const extraTemp = sch.deviceId === 'ac' && sch.action === 'on' && sch.targetTemp ? ` • ${sch.targetTemp}°C` : '';
                      const dev = state.devices.find((d) => d.id === sch.deviceId);
                      const ic = dev ? deviceIconName(dev) : 'clock';
                      return `
                        <div class="list-item-row clickable" data-action="open-edit-schedule" data-id="${sch.id}">
                          <div class="row-left">
                            <div class="row-icon">${SmartRoom.icon(ic)}</div>
                            <div class="row-text">
                              <div class="row-title">${escapeHtml(sch.title)}</div>
                              <div class="row-sub">${escapeHtml(sch.repeat)} ${escapeHtml(sch.time)} น.${escapeHtml(extraTemp)}</div>
                            </div>
                          </div>
                          <div class="row-right">
                            <button class="toggle-switch ${sch.enabled ? 'on' : ''}" data-action="toggle-schedule" data-id="${sch.id}" type="button"></button>
                            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
                          </div>
                        </div>
                      `;
                    })
                    .join('')
                : '<div class="empty-note">ยังไม่มีรายการตั้งเวลา กด "+ เพิ่มรายการ" เพื่อสร้างใหม่</div>'
            }
          </div>
        </section>
      `;

      const statsChartMarkup = `
        <section class="glass-card">
          <div class="card-head-row">
            <div class="card-head-title">${SmartRoom.icon('navStats')} <span>สถิติย้อนหลัง</span></div>
            <button class="dropdown-pill-btn" data-action="cycle-stats-range" type="button">
              ${escapeHtml(rangeLabels[rangeKey])}
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
          </div>
          <div class="stats-summary-grid">
            <div class="stat-mini-card">
              <div class="row-icon">${SmartRoom.icon('thermometerPurple')}</div>
              <div>
                <div class="stat-mini-label">อุณหภูมิเฉลี่ย</div>
                <div class="stat-mini-val">${formatTempPlain(avgTemp, unit)}</div>
                <div class="stat-delta">▼ -1.2°C</div>
              </div>
            </div>
            <div class="stat-mini-card">
              <div class="row-icon">${SmartRoom.icon('droplet')}</div>
              <div>
                <div class="stat-mini-label">ความชื้นเฉลี่ย</div>
                <div class="stat-mini-val">${avgHum}%</div>
                <div class="stat-delta">▼ -3%</div>
              </div>
            </div>
          </div>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot temp"></span>อุณหภูมิ</span>
            <span class="legend-item"><span class="legend-dot hum"></span>ความชื้น</span>
          </div>
          <div id="statsEnvChart" class="chart-wrap"></div>
        </section>
      `;

      const alertSummaryMarkup = `
        <section class="glass-card">
          <div class="card-head-row">
            <div class="card-head-title">🔔 <span>การแจ้งเตือน</span></div>
            <button class="pill-action-btn" data-action="go-notifications" type="button">ตั้งค่าการแจ้งเตือน ${SmartRoom.icon('chevronRight')}</button>
          </div>
          <div class="stack-list">
            <div class="list-item-row">
              <div class="row-left">
                <div class="row-icon">${SmartRoom.icon('thermometerRed')}</div>
                <div class="row-text">
                  <div class="row-title">แจ้งเตือนอุณหภูมิสูงเกินไป</div>
                  <div class="row-sub">เมื่ออุณหภูมิ ≥ ${state.notifications.rules.highTemp.threshold}°C</div>
                </div>
              </div>
              <button class="toggle-switch ${state.notifications.rules.highTemp.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="highTemp" type="button"></button>
            </div>
            <div class="list-item-row">
              <div class="row-left">
                <div class="row-icon">${SmartRoom.icon('droplet')}</div>
                <div class="row-text">
                  <div class="row-title">แจ้งเตือนความชื้นต่ำ</div>
                  <div class="row-sub">เมื่อความชื้น ≤ ${state.notifications.rules.lowHumidity.threshold}%</div>
                </div>
              </div>
              <button class="toggle-switch ${state.notifications.rules.lowHumidity.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="lowHumidity" type="button"></button>
            </div>
            <div class="list-item-row">
              <div class="row-left">
                <div class="row-icon">${SmartRoom.icon('shieldLock')}</div>
                <div class="row-text">
                  <div class="row-title">แจ้งเตือนความปลอดภัย</div>
                  <div class="row-sub">เมื่อมีการเคลื่อนไหวในห้อง</div>
                </div>
              </div>
              <button class="toggle-switch ${state.notifications.rules.security.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="security" type="button"></button>
            </div>
            <div class="list-item-row">
              <div class="row-left">
                <div class="row-icon">${SmartRoom.icon('batteryAlert')}</div>
                <div class="row-text">
                  <div class="row-title">แจ้งเตือนอุปกรณ์ขัดข้อง</div>
                  <div class="row-sub">เมื่ออุปกรณ์ไม่ตอบสนองเกิน 5 นาที</div>
                </div>
              </div>
              <button class="toggle-switch ${state.notifications.rules.deviceFault.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="deviceFault" type="button"></button>
            </div>
            <div class="list-item-row">
              <div class="row-left">
                <div class="row-icon">${SmartRoom.icon('pmSensor')}</div>
                <div class="row-text">
                  <div class="row-title">แจ้งเตือนฝุ่น PM2.5 สูงเกินไป</div>
                  <div class="row-sub">เมื่อค่าฝุ่น ≥ ${state.notifications.rules.highPm25 ? state.notifications.rules.highPm25.threshold : 38} µg/m³</div>
                </div>
              </div>
              <button class="toggle-switch ${state.notifications.rules.highPm25 && state.notifications.rules.highPm25.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="highPm25" type="button"></button>
            </div>
          </div>
        </section>
      `;

      return `
        <header class="screen-header">
          <div class="header-left">
            <button class="back-btn" data-action="go-back" type="button">${SmartRoom.icon('chevronLeft')}</button>
            <div class="header-titles">
              <div class="header-title">สถิติ &amp; ตั้งเวลา</div>
              <div class="header-subtitle">ดูข้อมูลและตั้งค่าการทำงานของห้อง</div>
            </div>
          </div>
          <div class="header-actions">
            <button class="icon-action-btn" data-action="open-settings" type="button">${SmartRoom.icon('gear')}</button>
          </div>
        </header>

        <div class="top-tabs-row">
          <button class="top-tab-btn ${subTab === 'stats' ? 'active' : ''}" data-action="stats-subtab" data-sub="stats" type="button">
            ${SmartRoom.icon('navStats')} สถิติ
          </button>
          <button class="top-tab-btn ${subTab === 'schedule' ? 'active' : ''}" data-action="stats-subtab" data-sub="schedule" type="button">
            ${SmartRoom.icon('calendar')} ตั้งเวลา
          </button>
          <button class="top-tab-btn" data-action="go-notifications" type="button">
            ${SmartRoom.icon('bellOutline')} การแจ้งเตือน
          </button>
        </div>

        ${subTab === 'schedule' ? scheduleMarkup + statsChartMarkup : statsChartMarkup + scheduleMarkup + alertSummaryMarkup}
      `;
    },

    notifications(state) {
      const n = state.notifications;
      const rules = n.rules;
      const timings = ['แจ้งเตือนทันที', 'หน่วงเวลา 5 นาที', 'สรุปรายชั่วโมง'];

      function timingSelect(ruleKey, current) {
        return `
          <select class="timing-select" data-action="alert-timing" data-rule="${ruleKey}">
            ${timings.map((t) => `<option value="${t}" ${t === current ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        `;
      }

      return `
        <header class="screen-header">
          <div class="header-left">
            <button class="back-btn" data-action="go-back" type="button">${SmartRoom.icon('chevronLeft')}</button>
            <div class="header-brand-icon">${SmartRoom.icon('bellGlow')}</div>
            <div class="header-titles">
              <div class="header-title">การแจ้งเตือน</div>
              <div class="header-subtitle">ตั้งค่าการแจ้งเตือนและดูประวัติการแจ้งเตือน</div>
            </div>
          </div>
          <div class="header-actions">
            <button class="icon-action-btn" data-action="open-settings" type="button">${SmartRoom.icon('gear')}</button>
          </div>
        </header>

        <section class="master-alert-card">
          <div class="master-bell-wrap">
            <div class="master-bell-box">${SmartRoom.icon('bellGlow')}</div>
            <div>
              <div class="row-title" style="font-size:15.5px;">สถานะการแจ้งเตือน</div>
              <div class="status-badge ${n.masterEnabled ? '' : 'warn'}" style="margin-top:6px;">
                <span class="status-dot"></span>
                ${n.masterEnabled ? 'เปิดใช้งานอยู่' : 'ปิดใช้งานชั่วคราว'}
              </div>
            </div>
          </div>
          <button class="toggle-switch ${n.masterEnabled ? 'on' : ''}" data-action="toggle-master-alerts" type="button"></button>
        </section>

        <div class="section-head">
          <div class="section-title"><span class="section-bar"></span>ตั้งค่าการแจ้งเตือน</div>
          <button class="pill-action-btn" data-action="test-alert" type="button">ทดสอบแจ้งเตือน</button>
        </div>

        <section class="stack-list">
          <div class="alert-rule-card">
            <div class="row-left clickable" data-action="edit-threshold" data-rule="highTemp" style="cursor:pointer;">
              <div class="row-icon">${SmartRoom.icon('thermometerRed')}</div>
              <div class="row-text">
                <div class="row-title">แจ้งเตือนอุณหภูมิสูงเกินไป</div>
                <div class="row-sub">เมื่ออุณหภูมิ ≥ ${rules.highTemp.threshold}°C (แตะเพื่อแก้)</div>
              </div>
            </div>
            <div class="alert-rule-controls">
              <button class="toggle-switch ${rules.highTemp.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="highTemp" type="button"></button>
              ${timingSelect('highTemp', rules.highTemp.timing)}
            </div>
          </div>

          <div class="alert-rule-card">
            <div class="row-left clickable" data-action="edit-threshold" data-rule="lowHumidity" style="cursor:pointer;">
              <div class="row-icon">${SmartRoom.icon('droplet')}</div>
              <div class="row-text">
                <div class="row-title">แจ้งเตือนความชื้นต่ำ</div>
                <div class="row-sub">เมื่อความชื้น ≤ ${rules.lowHumidity.threshold}% (แตะเพื่อแก้)</div>
              </div>
            </div>
            <div class="alert-rule-controls">
              <button class="toggle-switch ${rules.lowHumidity.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="lowHumidity" type="button"></button>
              ${timingSelect('lowHumidity', rules.lowHumidity.timing)}
            </div>
          </div>

          <div class="alert-rule-card">
            <div class="row-left">
              <div class="row-icon">${SmartRoom.icon('shieldCheck')}</div>
              <div class="row-text">
                <div class="row-title">แจ้งเตือนความปลอดภัย</div>
                <div class="row-sub">เมื่อมีการเคลื่อนไหวในห้องหรือประตูถูกเปิดผิดปกติ</div>
              </div>
            </div>
            <div class="alert-rule-controls">
              <button class="toggle-switch ${rules.security.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="security" type="button"></button>
              ${timingSelect('security', rules.security.timing)}
            </div>
          </div>

          <div class="alert-rule-card">
            <div class="row-left">
              <div class="row-icon">${SmartRoom.icon('wrench')}</div>
              <div class="row-text">
                <div class="row-title">แจ้งเตือนเมื่ออุปกรณ์ขัดข้อง</div>
                <div class="row-sub">เมื่ออุปกรณ์ไม่ตอบสนองหรือทำงานผิดปกติ</div>
              </div>
            </div>
            <div class="alert-rule-controls">
              <button class="toggle-switch ${rules.deviceFault.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="deviceFault" type="button"></button>
              ${timingSelect('deviceFault', rules.deviceFault.timing)}
            </div>
          </div>

          <div class="alert-rule-card">
            <div class="row-left clickable" data-action="edit-threshold" data-rule="highPm25" style="cursor:pointer;">
              <div class="row-icon">${SmartRoom.icon('pmSensor')}</div>
              <div class="row-text">
                <div class="row-title">แจ้งเตือนฝุ่น PM2.5 สูงเกินไป</div>
                <div class="row-sub">เมื่อ PM2.5 ≥ ${rules.highPm25 ? rules.highPm25.threshold : 38} µg/m³ (แตะเพื่อแก้)</div>
              </div>
            </div>
            <div class="alert-rule-controls">
              <button class="toggle-switch ${rules.highPm25 && rules.highPm25.enabled ? 'on' : ''}" data-action="toggle-alert-rule" data-rule="highPm25" type="button"></button>
              ${timingSelect('highPm25', rules.highPm25 ? rules.highPm25.timing : 'แจ้งเตือนทันที')}
            </div>
          </div>
        </section>

        <div class="section-head">
          <div class="section-title"><span class="section-bar"></span>ประวัติการแจ้งเตือน</div>
          ${n.history.length ? '<button class="dropdown-pill-btn" data-action="clear-alert-history" type="button">ล้างประวัติ</button>' : ''}
        </div>

        <section class="stack-list">
          ${
            n.history.length
              ? n.history
                  .slice(0, 10)
                  .map(
                    (h) => `
                  <div class="list-item-row">
                    <div class="row-text">
                      <div class="row-title" style="font-size:13px;">${h.type === 'danger' ? '⚠️ ' : '🔔 '}${escapeHtml(h.title)}</div>
                      <div class="row-sub">${escapeHtml(h.message)}</div>
                    </div>
                    <span style="font-size:10.5px; color:var(--text-secondary); white-space:nowrap;">${escapeHtml(h.time)}</span>
                  </div>
                `
                  )
                  .join('')
              : '<div class="empty-note">ยังไม่มีประวัติการแจ้งเตือน</div>'
          }
        </section>
      `;
    },

    more(state) {
      const p = state.profile;
      return `
        <header class="screen-header">
          <div class="header-left">
            <button class="back-btn" data-action="go-back" type="button">${SmartRoom.icon('chevronLeft')}</button>
            <div class="header-titles">
              <div class="header-title">เพิ่มเติม</div>
              <div class="header-subtitle">จัดการและตั้งค่าระบบ Smart Room</div>
            </div>
          </div>
          <div class="header-brand-icon">${SmartRoom.icon('brandHouse')}</div>
        </header>

        <section class="profile-card" data-action="open-profile">
          <div class="row-left">
            <div class="avatar-ring">${SmartRoom.icon('userAvatar')}</div>
            <div>
              <div class="row-title" style="font-size:16px;">${escapeHtml(p.englishName || p.name)}</div>
              <div class="role-pill">👑 ${escapeHtml(p.role)}</div>
              <div class="row-sub">Smart Room v${escapeHtml(p.version)}</div>
            </div>
          </div>
          <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
        </section>

        <div class="section-head">
          <div class="section-title"><span class="section-bar"></span>เมนูหลัก</div>
        </div>

        <section class="more-menu-grid">
          <button class="more-tile" data-action="open-device-manager" type="button">
            <div class="more-tile-left">
              <div class="row-icon">${SmartRoom.icon('router')}</div>
              <div>
                <div class="more-tile-title">จัดการอุปกรณ์</div>
                <div class="more-tile-sub">เพิ่ม / ลบ / จัดการอุปกรณ์ในห้องของคุณ</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </button>

          <button class="more-tile" data-action="open-modes" type="button">
            <div class="more-tile-left">
              <div class="row-icon">${SmartRoom.icon('homeNeon')}</div>
              <div>
                <div class="more-tile-title">โหมดห้องอัจฉริยะ</div>
                <div class="more-tile-sub">เลือกโหมดการใช้งาน เช่น พักผ่อน หรือ ทำงาน</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </button>

          <button class="more-tile" data-action="open-security" type="button">
            <div class="more-tile-left">
              <div class="row-icon">${SmartRoom.icon('shieldLock')}</div>
              <div>
                <div class="more-tile-title">ความปลอดภัย</div>
                <div class="more-tile-sub">ตั้งค่าความปลอดภัยและการแจ้งเตือน</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </button>

          <button class="more-tile" data-action="open-settings" type="button">
            <div class="more-tile-left">
              <div class="row-icon">${SmartRoom.icon('gearNeon')}</div>
              <div>
                <div class="more-tile-title">ตั้งค่าระบบ</div>
                <div class="more-tile-sub">ปรับแต่งการทำงานของแอปและอุปกรณ์</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </button>

          <button class="more-tile" data-action="open-guide" type="button">
            <div class="more-tile-left">
              <div class="row-icon">${SmartRoom.icon('book')}</div>
              <div>
                <div class="more-tile-title">วิธีใช้งาน</div>
                <div class="more-tile-sub">คู่มือการใช้งานและคำถามที่พบบ่อย</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </button>

          <button class="more-tile" data-action="open-support" type="button">
            <div class="more-tile-left">
              <div class="row-icon">${SmartRoom.icon('headset')}</div>
              <div>
                <div class="more-tile-title">ช่วยเหลือ</div>
                <div class="more-tile-sub">ติดต่อทีมงานหรือแจ้งปัญหา</div>
              </div>
            </div>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </button>
        </section>

        <div class="section-head">
          <div class="section-title"><span class="section-bar"></span>ข้อมูลเพิ่มเติม</div>
        </div>

        <section class="info-list-card">
          <div class="info-list-item">
            <span class="row-title" style="font-size:13.5px;">📊 เวอร์ชันแอป</span>
            <span style="font-size:12.5px; color:var(--text-secondary);">v${escapeHtml(p.version)}</span>
          </div>
          <div class="info-list-item" data-action="open-about">
            <span class="row-title" style="font-size:13.5px;">ℹ️ เกี่ยวกับแอป</span>
            <span style="font-size:12.5px; color:var(--text-secondary); display:flex; align-items:center; gap:6px;">Smart Room ${SmartRoom.icon('chevronRight')}</span>
          </div>
          <div class="info-list-item" data-action="check-update">
            <span class="row-title" style="font-size:13.5px;">🔄 ตรวจสอบการอัปเดต</span>
            <span style="font-size:12.5px; color:#c084fc; display:flex; align-items:center; gap:6px;">อัปเดตล่าสุด ✓</span>
          </div>
          <div class="info-list-item" data-action="logout">
            <span class="row-title" style="font-size:13.5px;">🚪 ออกจากระบบ</span>
            <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
          </div>
        </section>

        <button class="danger-reset-card" style="width:100%; text-align:left;" data-action="confirm-reset" type="button">
          <div class="row-left">
            <div class="row-icon">${SmartRoom.icon('trash')}</div>
            <div>
              <div class="row-title">ล้างข้อมูลแอป</div>
              <div class="row-sub">ลบข้อมูลทั้งหมดและเริ่มต้นใหม่</div>
            </div>
          </div>
          <span class="chevron-icon">${SmartRoom.icon('chevronRight')}</span>
        </button>
      `;
    }
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  SmartRoom.escapeHtml = escapeHtml;
})(window);
