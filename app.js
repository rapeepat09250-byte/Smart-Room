(function (global) {
  const SmartRoom = (global.SmartRoom = global.SmartRoom || {});
  const Store = SmartRoom.Store;
  const Views = SmartRoom.Views;
  const Modals = SmartRoom.Modals;

  const ui = {
    route: 'home', // 'home' | 'stats' | 'schedule' | 'notifications' | 'more'
    history: [],
    homeChartRange: '1h',
    statsSubTab: 'stats',
    statsRange: '7d'
  };

  function showToast(title, message, isDanger) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = `toast-item ${isDanger ? 'danger' : ''}`;
    item.innerHTML = `
      <div style="font-size:16px; line-height:1;">${isDanger ? '⚠️' : '✨'}</div>
      <div style="min-width:0; flex:1;">
        <div style="font-size:12.5px; font-weight:700;">${SmartRoom.escapeHtml(title)}</div>
        <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${SmartRoom.escapeHtml(message)}</div>
      </div>
    `;
    stack.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(-8px)';
      item.style.transition = 'all 0.2s ease';
      setTimeout(() => item.remove(), 220);
    }, 3400);
  }

  SmartRoom.showToast = showToast;

  function navigate(targetRoute, subTab) {
    if (ui.route !== targetRoute) {
      ui.history.push(ui.route);
      if (ui.history.length > 20) ui.history.shift();
    }
    ui.route = targetRoute;
    if (targetRoute === 'schedule') {
      ui.statsSubTab = 'schedule';
    } else if (targetRoute === 'stats') {
      ui.statsSubTab = subTab || 'stats';
    }
    if (targetRoute === 'notifications') {
      Store.state.notifications.unreadCount = 0;
      Store.save();
    }
    render();
    const main = document.getElementById('mainContent');
    if (main) main.scrollTop = 0;
  }

  function goBack() {
    const prev = ui.history.pop() || 'home';
    ui.route = prev;
    if (prev === 'stats') ui.statsSubTab = 'stats';
    if (prev === 'schedule') ui.statsSubTab = 'schedule';
    render();
  }

  function updateNavBar() {
    const nav = document.getElementById('bottomNav');
    if (!nav) return;
    const activeTab = ui.route === 'notifications' ? 'stats' : ui.route;
    nav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });
  }

  function updateStatusBar() {
    const bar = document.getElementById('statusBar');
    const timeEl = document.getElementById('statusTime');
    if (bar) bar.classList.toggle('hidden', !Store.state.settings.showMobileStatusBar);
    if (timeEl) {
      const d = new Date();
      timeEl.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
  }

  function renderAuthOverlay() {
    const overlay = document.getElementById('authOverlay');
    if (!overlay) return;
    if (!Store.state.loggedOut) {
      overlay.classList.add('hidden');
      return;
    }
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div style="margin-bottom:14px;">${SmartRoom.icon('brandHouse')}</div>
      <div style="font-size:22px; font-weight:700;">Smart Room</div>
      <div style="font-size:13px; color:var(--text-secondary); margin-top:4px; margin-bottom:22px;">คุณได้ออกจากระบบแล้ว</div>
      <div class="glass-card" style="width:100%; max-width:300px; text-align:left;">
        <div style="font-size:12px; color:var(--text-muted);">บัญชีที่บันทึกล่าสุด</div>
        <div style="font-size:15px; font-weight:700; margin-top:4px;">${SmartRoom.escapeHtml(Store.state.profile.englishName)}</div>
        <div style="font-size:11.5px; color:var(--text-secondary); margin-bottom:14px;">${SmartRoom.escapeHtml(Store.state.profile.role)}</div>
        <button class="btn-primary" id="reLoginBtn" type="button">เข้าสู่ระบบอีกครั้ง</button>
      </div>
    `;
    overlay.querySelector('#reLoginBtn').onclick = () => {
      Store.state.loggedOut = false;
      Store.playTone('on');
      Store.notify();
    };
  }

  function render() {
    const main = document.getElementById('mainContent');
    if (!main) return;
    const state = Store.state;

    updateStatusBar();
    updateNavBar();
    renderAuthOverlay();

    if (ui.route === 'home') {
      main.innerHTML = Views.home(state, ui);
      const chartEl = document.getElementById('homeEnvChart');
      SmartRoom.renderEnvChart(chartEl, state.historySeries[ui.homeChartRange], { unit: state.sensors.unit });
    } else if (ui.route === 'stats' || ui.route === 'schedule') {
      main.innerHTML = Views.stats(state, ui);
      const chartEl = document.getElementById('statsEnvChart');
      SmartRoom.renderEnvChart(chartEl, state.historySeries[ui.statsRange], { unit: state.sensors.unit });
    } else if (ui.route === 'notifications') {
      main.innerHTML = Views.notifications(state, ui);
    } else if (ui.route === 'more') {
      main.innerHTML = Views.more(state, ui);
    }
  }

  function initIcons() {
    document.getElementById('navIconHome').innerHTML = SmartRoom.icon('navHome');
    document.getElementById('navIconStats').innerHTML = SmartRoom.icon('navStats');
    document.getElementById('navIconSchedule').innerHTML = SmartRoom.icon('navSchedule');
    document.getElementById('navIconMore').innerHTML = SmartRoom.icon('navMore');
  }

  function bindEvents() {
    document.getElementById('bottomNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (!btn) return;
      navigate(btn.dataset.tab);
    });

    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'modalOverlay' || e.target.closest('[data-action="close-modal"]')) {
        Modals.close();
      }
    });

    document.getElementById('mainContent').addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'go-back') return goBack();
      if (action === 'go-notifications') return navigate('notifications');
      if (action === 'open-settings') return Modals.openSystemSettings();
      if (action === 'open-modes') return Modals.openModes();
      if (action === 'open-all-devices') return Modals.openAllDevices();
      if (action === 'open-sensor-sim') return Modals.openSensorSimulator();
      if (action === 'open-pm-monitor') return Modals.openPmMonitor();
      if (action === 'open-add-schedule') return Modals.openScheduleEditor(null);
      if (action === 'open-device-manager') return Modals.openDeviceManager();
      if (action === 'open-security') return Modals.openSecurity();
      if (action === 'open-profile') return Modals.openProfile();
      if (action === 'open-guide') return Modals.openGuide();
      if (action === 'open-support') return Modals.openSupport();
      if (action === 'open-about') return Modals.openAbout();
      if (action === 'confirm-reset') return Modals.confirmReset();

      if (action === 'refresh-sensors') {
        target.classList.add('spinning');
        setTimeout(() => target.classList.remove('spinning'), 600);
        Store.refreshSensors(true);
        if (Store.state.sensors.pmSource === 'live') {
          Store.fetchLivePm().then((res) => {
            if (res.ok) {
              showToast('อัปเดตข้อมูลแล้ว', `${Store.state.sensors.pmLocation} • PM2.5 ${res.pm25} µg/m³`);
            }
          });
        } else {
          showToast('อัปเดตข้อมูลแล้ว', `อุณหภูมิ ${Store.state.sensors.temp.toFixed(1)}°C • ความชื้น ${Math.round(Store.state.sensors.humidity)}%`);
        }
        return;
      }

      if (action === 'toggle-device') {
        e.stopPropagation();
        const dev = Store.getDevice(target.dataset.id);
        if (dev) {
          dev.on = !dev.on;
          Store.playTone(dev.on ? 'on' : 'off');
          Store.sendWebhook('device_toggle', dev);
          Store.notify();
        }
        return;
      }

      if (action === 'device-card') {
        Modals.openDeviceControl(target.dataset.id);
        return;
      }

      if (action === 'home-chart-range') {
        ui.homeChartRange = target.dataset.range;
        render();
        return;
      }

      if (action === 'stats-subtab') {
        ui.statsSubTab = target.dataset.sub;
        render();
        return;
      }

      if (action === 'cycle-stats-range') {
        const order = ['7d', '1d', '30d'];
        const nextIdx = (order.indexOf(ui.statsRange) + 1) % order.length;
        ui.statsRange = order[nextIdx];
        render();
        return;
      }

      if (action === 'toggle-schedule') {
        e.stopPropagation();
        const sch = Store.state.schedules.find((s) => s.id === target.dataset.id);
        if (sch) {
          sch.enabled = !sch.enabled;
          Store.playTone(sch.enabled ? 'on' : 'off');
          Store.notify();
        }
        return;
      }

      if (action === 'open-edit-schedule') {
        Modals.openScheduleEditor(target.dataset.id);
        return;
      }

      if (action === 'toggle-master-alerts') {
        Store.state.notifications.masterEnabled = !Store.state.notifications.masterEnabled;
        Store.playTone(Store.state.notifications.masterEnabled ? 'on' : 'off');
        Store.notify();
        return;
      }

      if (action === 'toggle-alert-rule') {
        const rule = Store.state.notifications.rules[target.dataset.rule];
        if (rule) {
          rule.enabled = !rule.enabled;
          Store.playTone(rule.enabled ? 'on' : 'off');
          Store.notify();
        }
        return;
      }

      if (action === 'edit-threshold') {
        Modals.openThresholdEditor(target.dataset.rule);
        return;
      }

      if (action === 'test-alert') {
        if (!Store.state.notifications.masterEnabled) {
          showToast('ปิดการแจ้งเตือนอยู่', 'กรุณาเปิดสถานะการแจ้งเตือนด้านบนก่อน', true);
          return;
        }
        Store.pushNotification('danger', 'ทดสอบการแจ้งเตือน Smart Room', 'ระบบแจ้งเตือนทำงานปกติและพร้อมส่งข้อความทันที');
        return;
      }

      if (action === 'clear-alert-history') {
        Store.state.notifications.history = [];
        Store.state.notifications.unreadCount = 0;
        Store.notify();
        return;
      }

      if (action === 'check-update') {
        showToast('ตรวจสอบการอัปเดตสำเร็จ', 'Smart Room v1.0.0 เป็นเวอร์ชันล่าสุดแล้ว');
        return;
      }

      if (action === 'logout') {
        Store.state.loggedOut = true;
        Store.notify();
        return;
      }
    });

    document.getElementById('mainContent').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-action="alert-timing"]');
      if (!sel) return;
      const rule = Store.state.notifications.rules[sel.dataset.rule];
      if (rule) {
        rule.timing = sel.value;
        Store.notify();
        showToast('บันทึกความถี่แจ้งเตือนแล้ว', sel.value);
      }
    });
  }

  SmartRoom.updatePmLiveDom = function () {
    const s = Store.state.sensors;
    const pmStat = SmartRoom.getPmStatus(s.pm25);
    const valEl = document.getElementById('homePm25Val');
    const pm10El = document.getElementById('homePm10Val');
    const badgeEl = document.getElementById('homePmBadge');
    if (valEl) valEl.textContent = s.pm25.toFixed(1);
    if (pm10El) pm10El.textContent = s.pm10.toFixed(1);
    if (badgeEl) {
      badgeEl.className = `status-badge ${pmStat.cls}`;
      badgeEl.innerHTML = `<span class="status-dot"></span>${pmStat.label}`;
    }
    Modals.updatePmModalLive();
  };

  function startBackgroundLoops() {
    setInterval(() => {
      updateStatusBar();
      Store.checkSchedules();
    }, 10000);

    setInterval(() => {
      if (Store.state.sensors.autoSimulate) {
        Store.refreshSensors(false);
      }
    }, 15000);

    setInterval(() => {
      Store.tickRealtimePm();
    }, 3000);

    setInterval(() => {
      if (Store.state.sensors.pmSource === 'live') {
        Store.fetchLivePm();
      }
    }, 60000);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    bindEvents();
    Store.subscribe(() => render());
    render();
    startBackgroundLoops();
    if (Store.state.sensors.pmSource === 'live') {
      Store.fetchLivePm();
    }
  });
})(window);
