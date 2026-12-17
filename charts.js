(function (global) {
  const SmartRoom = (global.SmartRoom = global.SmartRoom || {});

  function catmullRomPath(points) {
    if (!points.length) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  SmartRoom.renderEnvChart = function (containerEl, series, options) {
    if (!containerEl || !series || !series.length) return;
    const opts = options || {};
    const unit = opts.unit || 'C';
    const uid = 'ch_' + Math.random().toString(36).slice(2, 7);
    const W = 340;
    const H = 122;
    const padL = 36;
    const padR = 12;
    const padT = 12;
    const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minTemp = 20;
    const maxTemp = 40;
    const minHum = 35;
    const maxHum = 85;

    const xFor = (idx) => {
      if (series.length === 1) return padL + plotW / 2;
      return padL + (idx / (series.length - 1)) * plotW;
    };

    const yForTemp = (t) => {
      const clamped = Math.max(minTemp, Math.min(maxTemp, t));
      return padT + plotH - ((clamped - minTemp) / (maxTemp - minTemp)) * plotH;
    };

    const yForHum = (h) => {
      const clamped = Math.max(minHum, Math.min(maxHum, h));
      return padT + plotH - ((clamped - minHum) / (maxHum - minHum)) * plotH;
    };

    const tempPts = series.map((d, i) => ({ x: xFor(i), y: yForTemp(d.temp), raw: d }));
    const humPts = series.map((d, i) => ({ x: xFor(i), y: yForHum(d.hum), raw: d }));

    const tempPath = catmullRomPath(tempPts);
    const humPath = catmullRomPath(humPts);

    const gridYs = [20, 30, 40].map((v) => ({
      val: unit === 'F' ? `${Math.round((v * 9) / 5 + 32)}°F` : `${v}°C`,
      y: yForTemp(v)
    }));

    const formatTemp = (c) => (unit === 'F' ? `${((c * 9) / 5 + 32).toFixed(1)}°F` : `${c.toFixed(1)}°C`);

    containerEl.innerHTML = `
      <div class="chart-tooltip" id="tip_${uid}"></div>
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          <filter id="glowTemp_${uid}" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glowHum_${uid}" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="tempGrad_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c084fc" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#c084fc" stop-opacity="0" />
          </linearGradient>
        </defs>

        ${gridYs
          .map(
            (g) => `
          <line x1="${padL}" y1="${g.y.toFixed(1)}" x2="${W - padR}" y2="${g.y.toFixed(1)}" stroke="rgba(192,132,252,0.16)" stroke-width="1" />
          <text x="${padL - 6}" y="${(g.y + 3.5).toFixed(1)}" text-anchor="end" fill="#a594d4" font-size="9.5">${g.val}</text>
        `
          )
          .join('')}

        ${tempPts
          .map(
            (p) => `
          <line x1="${p.x.toFixed(1)}" y1="${padT}" x2="${p.x.toFixed(1)}" y2="${H - padB}" stroke="rgba(192,132,252,0.12)" stroke-width="1" />
          <text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#b7a7e2" font-size="9.5">${p.raw.label}</text>
        `
          )
          .join('')}

        <path d="${tempPath} L ${tempPts[tempPts.length - 1].x.toFixed(1)} ${H - padB} L ${tempPts[0].x.toFixed(1)} ${H - padB} Z" fill="url(#tempGrad_${uid})" />
        <path d="${humPath}" fill="none" stroke="#38bdf8" stroke-width="2.2" filter="url(#glowHum_${uid})" stroke-linecap="round" />
        <path d="${tempPath}" fill="none" stroke="#c084fc" stroke-width="2.5" filter="url(#glowTemp_${uid})" stroke-linecap="round" />

        ${tempPts
          .map(
            (p, idx) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#f3e8ff" stroke="#a855f7" stroke-width="1.5" />
          <circle cx="${humPts[idx].x.toFixed(1)}" cy="${humPts[idx].y.toFixed(1)}" r="2.9" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" />
          <rect class="chart-hit" data-idx="${idx}" x="${(p.x - 18).toFixed(1)}" y="${padT}" width="36" height="${plotH}" fill="transparent" style="cursor:pointer" />
        `
          )
          .join('')}
      </svg>
    `;

    const tip = containerEl.querySelector(`#tip_${uid}`);
    const hits = containerEl.querySelectorAll('.chart-hit');
    hits.forEach((hit) => {
      const show = () => {
        const d = series[Number(hit.dataset.idx)];
        if (!d || !tip) return;
        tip.textContent = `${d.label} • อุณหภูมิ ${formatTemp(d.temp)} • ความชื้น ${Math.round(d.hum)}%`;
        tip.classList.add('visible');
      };
      hit.addEventListener('mouseenter', show);
      hit.addEventListener('click', show);
      hit.addEventListener('mouseleave', () => tip && tip.classList.remove('visible'));
    });
  };

  SmartRoom.renderPmSparkline = function (containerEl, points) {
    if (!containerEl || !points || !points.length) return;
    const W = 320;
    const H = 92;
    const padL = 30;
    const padR = 10;
    const padT = 10;
    const padB = 18;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(50, ...points.map((p) => p.pm25 + 8));
    const minVal = 0;

    const coords = points.map((p, i) => ({
      x: points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW,
      y: padT + plotH - ((p.pm25 - minVal) / (maxVal - minVal)) * plotH,
      raw: p
    }));

    const linePath = catmullRomPath(coords);
    const last = coords[coords.length - 1];
    const uid = 'pm_' + Math.random().toString(36).slice(2, 7);

    containerEl.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          <linearGradient id="pmGrad_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#22d3ee" stop-opacity="0" />
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="rgba(192,132,252,0.14)" stroke-width="1" />
        <line x1="${padL}" y1="${padT + plotH / 2}" x2="${W - padR}" y2="${padT + plotH / 2}" stroke="rgba(192,132,252,0.14)" stroke-width="1" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(192,132,252,0.14)" stroke-width="1" />
        <text x="${padL - 4}" y="${padT + 4}" text-anchor="end" fill="#9b8ec7" font-size="9">${Math.round(maxVal)}</text>
        <text x="${padL - 4}" y="${padT + plotH / 2 + 3}" text-anchor="end" fill="#9b8ec7" font-size="9">${Math.round(maxVal / 2)}</text>
        <text x="${padL - 4}" y="${padT + plotH + 3}" text-anchor="end" fill="#9b8ec7" font-size="9">0</text>
        <path d="${linePath} L ${last.x.toFixed(1)} ${padT + plotH} L ${coords[0].x.toFixed(1)} ${padT + plotH} Z" fill="url(#pmGrad_${uid})" />
        <path d="${linePath}" fill="none" stroke="#22d3ee" stroke-width="2.3" stroke-linecap="round" />
        <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="4" fill="#67e8f9" stroke="#0e0524" stroke-width="1.5" />
        <text x="${coords[0].x.toFixed(1)}" y="${H - 3}" text-anchor="start" fill="#9b8ec7" font-size="8.5">${coords[0].raw.time}</text>
        <text x="${last.x.toFixed(1)}" y="${H - 3}" text-anchor="end" fill="#67e8f9" font-size="8.5">${last.raw.time}</text>
      </svg>
    `;
  };
})(window);
