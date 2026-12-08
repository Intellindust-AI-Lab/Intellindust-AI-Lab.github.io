/*
 * H2-DETR project page interactions:
 *   - hero title: continuous gradient across the letters (measured at runtime)
 *   - sticky navigation active-section tracking & placeholder button feedback
 *   - figure lightbox preview
 *   - linked dual detection scatter charts (Parameters / Latency vs. Box AP / Small-Object AP_S)
 *   - interactive family legend filtering & full switchable benchmark table
 *   - VisDrone (AP / AP_50) and Instance Segmentation (Mask AP / Mask AP_S) interactive charts
 *   - controlled ablation study tabs
 *   - BibTeX copy button
 * Vanilla JavaScript, no dependencies, no build step.
 */
(function () {
  'use strict';

  var DATA = window.H2DETR_DATA;
  if (!DATA) {
    return;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SCALE_ORDER = ['S', 'M', 'L', 'X'];
  var SUP_LABEL = { coco: 'COCO only', o365: 'Objects365', 'o365+sam2': 'Objects365 + SAM2' };

  var FAMILY_ORDER = ['H2-DETR', 'ECDet', 'D-FINE', 'DEIM', 'DEIMv2', 'RT-DETR', 'RF-DETR', 'LW-DETR', 'YOLO26', 'ECInSeg', 'FBRT-YOLO'];
  var FAMILY = {
    'H2-DETR': { label: 'H2-DETR (ours)', color: '#C92A2A', light: '#C92A2A', ours: true },
    'ECDet': { label: 'ECDet', color: '#4477AA' },
    'D-FINE': { label: 'D-FINE', color: '#117733' },
    'DEIM': { label: 'DEIM', color: '#AA4499' },
    'DEIMv2': { label: 'DEIMv2', color: '#999933' },
    'RT-DETR': { label: 'RT-DETR (v2 / v4)', color: '#44AA99' },
    'RF-DETR': { label: 'RF-DETR', color: '#332288' },
    'LW-DETR': { label: 'LW-DETR', color: '#DDCC77' },
    'YOLO26': { label: 'YOLO26', color: '#E69F00' },
    'ECInSeg': { label: 'ECInSeg', color: '#4477AA' },
    'FBRT-YOLO': { label: 'FBRT-YOLO', color: '#E69F00' }
  };

  var VIEW_NOTE = {
    o365: 'Objects365 pretraining: every detector reported in Tab. 2 of the paper.',
    coco: 'COCO only: the DETR-family detectors of Tab. S5 of the paper; YOLO baselines are omitted.'
  };

  var state = {
    pretrain: 'o365',
    metric: 'ap',
    focus: 'all',
    pareto: false,
    display: 'charts',
    familyFilter: null,
    pinnedKey: null,
    visdroneMetric: 'ap',
    ablationTab: 'backbone'
  };

  /* ================= helpers ================= */

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    if (attrs) {
      for (var key in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, key)) {
          el.setAttribute(key, String(attrs[key]));
        }
      }
    }
    return el;
  }

  function clear(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function niceScale(min, max, targetTicks) {
    var span = max - min;
    if (!(span > 0)) {
      span = Math.abs(max) || 1;
    }
    var rawStep = span / targetTicks;
    var magnitude = Math.pow(10, Math.floor(Math.log(rawStep) / Math.LN10));
    var residual = rawStep / magnitude;
    var step;
    if (residual >= 7.5) {
      step = 10 * magnitude;
    } else if (residual >= 3) {
      step = 5 * magnitude;
    } else if (residual >= 1.5) {
      step = 2 * magnitude;
    } else {
      step = magnitude;
    }
    var start = Math.floor(min / step + 1e-9) * step;
    var end = Math.ceil(max / step - 1e-9) * step;
    var ticks = [];
    var count = Math.round((end - start) / step);
    for (var i = 0; i <= count; i++) {
      ticks.push(Math.round((start + i * step) / step) * step);
    }
    return { min: start, max: end, ticks: ticks, step: step };
  }

  function formatTick(value, step) {
    if (step >= 1) {
      return String(Math.round(value));
    }
    return value.toFixed(1);
  }

  function rowKey(row) {
    return row.model + '|' + row.scale + '|' + (row.sup || '');
  }

  var SERIES_COLOR = { 'RT-DETRv4': '#88CCEE' };

  function familyOf(row) {
    return FAMILY[row.family] || { label: row.family, color: '#8a94a3' };
  }

  function seriesName(row) {
    return /-(S|M|L|X)$/.test(row.model) ? row.model.slice(0, -2) : row.model;
  }

  function seriesColor(row) {
    var family = familyOf(row);
    if (family.ours) {
      return family.color;
    }
    return SERIES_COLOR[seriesName(row)] || family.color;
  }

  /* ================= hero title gradient ================= */

  function paintTitle() {
    var wrap = document.querySelector('.title-letters');
    if (!wrap) {
      return;
    }
    var letters = wrap.querySelectorAll('.tl');
    var total = wrap.offsetWidth;
    if (!letters.length || !total) {
      return;
    }
    for (var i = 0; i < letters.length; i++) {
      letters[i].style.backgroundSize = total + 'px 100%';
      letters[i].style.backgroundPosition = (-letters[i].offsetLeft) + 'px 0';
    }
  }

  /* ================= scatter charts ================= */

  function createChart(config) {
    var svg = document.getElementById(config.id);
    if (!svg) {
      return null;
    }
    var body = svg.parentNode;
    return {
      id: config.id,
      svg: svg,
      body: body,
      tooltip: body.querySelector('[data-tooltip]'),
      xKey: config.xKey,
      yKey: config.yKey,
      xLabel: config.xLabel,
      yLabel: config.yLabel,
      metric: config.metric || 'AP',
      width: config.width,
      height: config.height,
      margin: config.margin,
      rows: config.rows,
      showPareto: config.showPareto || false,
      seriesBySup: !!config.seriesBySup,
      labelOurs: config.labelOurs || 'all',
      focus: config.focus || null,
      familyFilter: config.familyFilter || null,
      linkedGroup: config.linkedGroup || null,
      pinned: null,
      markers: {},
      positions: {}
    };
  }

  function paretoFront(rows, xKey, yKey) {
    var sorted = rows.slice().sort(function (a, b) {
      return a[xKey] - b[xKey] || b[yKey] - a[yKey];
    });
    var front = [];
    var best = -Infinity;
    for (var i = 0; i < sorted.length; i++) {
      if (sorted[i][yKey] > best) {
        front.push(sorted[i]);
        best = sorted[i][yKey];
      }
    }
    return front;
  }

  function seriesGroups(chart, rows) {
    var map = {};
    var order = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var name = seriesName(row);
      var key = chart.seriesBySup ? name + '|' + row.sup : name;
      if (!map[key]) {
        map[key] = { key: key, name: name, family: row.family, sup: row.sup, rows: [] };
        order.push(key);
      }
      map[key].rows.push(row);
    }
    return order.map(function (k) {
      return map[k];
    });
  }

  function tooltipLines(row, metric) {
    var metricVal = typeof metric === 'function' ? metric() : metric;
    return [
      { strong: row.model },
      { text: seriesName(row) + ' \u00b7 ' + (SUP_LABEL[row.sup] || row.sup || '') },
      { text: metricVal + ' ' + row.ap.toFixed(1) + (row.aps !== undefined ? ' \u00b7 AP_S ' + row.aps.toFixed(1) : '') },
      { text: row.params + ' M \u00b7 ' + row.gflops + ' GFLOPs \u00b7 ' + row.latency.toFixed(2) + ' ms' }
    ];
  }

  function fillTooltip(chart, row) {
    var tooltip = chart.tooltip;
    if (!tooltip) {
      return;
    }
    clear(tooltip);
    var lines = tooltipLines(row, chart.metric);
    for (var i = 0; i < lines.length; i++) {
      var el = document.createElement(lines[i].strong ? 'strong' : 'span');
      el.textContent = lines[i].strong || lines[i].text;
      tooltip.appendChild(el);
    }
  }

  function placeTooltip(chart, cx, cy) {
    var tooltip = chart.tooltip;
    if (!tooltip) {
      return;
    }
    var bodyRect = chart.body.getBoundingClientRect();
    var svgRect = chart.svg.getBoundingClientRect();
    var scaleX = svgRect.width / chart.width;
    var scaleY = svgRect.height / chart.height;
    tooltip.style.left = (svgRect.left - bodyRect.left + cx * scaleX) + 'px';
    tooltip.style.top = (svgRect.top - bodyRect.top + cy * scaleY) + 'px';
  }

  function showTooltip(chart, key, pinned) {
    var pos = chart.positions[key];
    if (!pos || !chart.tooltip) {
      return;
    }
    fillTooltip(chart, pos.row);
    placeTooltip(chart, pos.cx, pos.cy);
    chart.tooltip.hidden = false;
    chart.tooltip.classList.toggle('pinned', !!pinned);
  }

  function hideTooltip(chart) {
    if (!chart.tooltip) {
      return;
    }
    chart.tooltip.hidden = true;
    chart.tooltip.classList.remove('pinned');
  }

  function refreshPinned(chart) {
    for (var key in chart.markers) {
      if (Object.prototype.hasOwnProperty.call(chart.markers, key)) {
        chart.markers[key].classList.toggle('pinned', key === chart.pinned);
      }
    }
    if (chart.pinned) {
      showTooltip(chart, chart.pinned, true);
    } else {
      hideTooltip(chart);
    }
  }

  function renderPinnedBar() {
    var bar = document.querySelector('[data-pinned-bar]');
    if (!bar) {
      return;
    }
    if (!state.pinnedKey) {
      bar.hidden = true;
      clear(bar);
      return;
    }
    var rows = detectionRows();
    var target = null;
    var h2SameScale = null;
    for (var i = 0; i < rows.length; i++) {
      if (rowKey(rows[i]) === state.pinnedKey) {
        target = rows[i];
      }
    }
    if (!target) {
      bar.hidden = true;
      clear(bar);
      return;
    }
    for (var j = 0; j < rows.length; j++) {
      if (rows[j].family === 'H2-DETR' && rows[j].scale === target.scale) {
        h2SameScale = rows[j];
        break;
      }
    }

    clear(bar);
    var info = document.createElement('div');
    info.className = 'pinned-metrics';

    var titleSpan = document.createElement('span');
    var strong = document.createElement('strong');
    strong.textContent = 'Pinned: ' + target.model;
    titleSpan.appendChild(strong);
    titleSpan.appendChild(document.createTextNode(' (' + SUP_LABEL[target.sup] + ')'));
    info.appendChild(titleSpan);

    var specSpan = document.createElement('span');
    specSpan.textContent = target.params + ' M params \u00b7 ' + target.gflops + ' GFLOPs \u00b7 ' + target.latency.toFixed(2) + ' ms';
    info.appendChild(specSpan);

    var apSpan = document.createElement('span');
    apSpan.textContent = 'Box AP: ' + target.ap.toFixed(1) + '% \u00b7 AP_S: ' + target.aps.toFixed(1) + '%';
    info.appendChild(apSpan);

    if (h2SameScale && target.model !== h2SameScale.model) {
      var diffAp = h2SameScale.ap - target.ap;
      var diffAps = h2SameScale.aps - target.aps;
      var speedRatio = target.latency / h2SameScale.latency;
      var paramRatio = target.params / h2SameScale.params;
      var cmpSpan = document.createElement('span');
      cmpSpan.className = 'pinned-delta';
      cmpSpan.textContent = 'vs. ' + h2SameScale.model + ': ' +
        (diffAp >= 0 ? '+' : '') + diffAp.toFixed(1) + ' AP, ' +
        (diffAps >= 0 ? '+' : '') + diffAps.toFixed(1) + ' AP_S' +
        (paramRatio >= 1.15 ? ', ' + paramRatio.toFixed(2) + '\u00d7 fewer params' : '') +
        (speedRatio >= 1.1 ? ', ' + speedRatio.toFixed(2) + '\u00d7 faster' : '');
      info.appendChild(cmpSpan);
    }

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'pinned-clear';
    clearBtn.textContent = 'Unpin (Esc)';
    clearBtn.addEventListener('click', function () {
      unpinAll();
    });

    bar.appendChild(info);
    bar.appendChild(clearBtn);
    bar.hidden = false;
  }

  function togglePin(chart, key) {
    var next = (chart.pinned === key) ? null : key;
    if (chart.linkedGroup === 'detection') {
      state.pinnedKey = next;
      for (var i = 0; i < charts.length; i++) {
        if (charts[i].linkedGroup === 'detection') {
          charts[i].pinned = next;
          refreshPinned(charts[i]);
        }
      }
      renderPinnedBar();
    } else {
      chart.pinned = next;
      refreshPinned(chart);
    }
  }

  function unpinAll() {
    state.pinnedKey = null;
    for (var i = 0; i < charts.length; i++) {
      if (charts[i].pinned) {
        charts[i].pinned = null;
        refreshPinned(charts[i]);
      }
    }
    renderPinnedBar();
  }

  function bindMarker(chart, el, key) {
    el.addEventListener('mouseenter', function () {
      if (!chart.pinned) {
        showTooltip(chart, key, false);
      }
    });
    el.addEventListener('mouseleave', function () {
      if (chart.pinned) {
        showTooltip(chart, chart.pinned, true);
      } else {
        hideTooltip(chart);
      }
    });
    el.addEventListener('focus', function () {
      if (!chart.pinned) {
        showTooltip(chart, key, false);
      }
    });
    el.addEventListener('blur', function () {
      if (chart.pinned) {
        showTooltip(chart, chart.pinned, true);
      } else {
        hideTooltip(chart);
      }
    });
    el.addEventListener('click', function (event) {
      event.stopPropagation();
      togglePin(chart, key);
    });
    el.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        togglePin(chart, key);
      }
    });
  }

  function renderScatter(chart) {
    var svg = chart.svg;
    clear(svg);
    chart.markers = {};
    chart.positions = {};

    var rows = chart.rows();
    if (!rows || rows.length === 0) {
      return;
    }

    var m = chart.margin;
    var plotW = chart.width - m.left - m.right;
    var plotH = chart.height - m.top - m.bottom;
    var focus = chart.focus ? chart.focus() : 'all';
    var famFilter = chart.familyFilter ? chart.familyFilter() : null;
    var yKey = typeof chart.yKey === 'function' ? chart.yKey() : chart.yKey;
    var yLabel = typeof chart.yLabel === 'function' ? chart.yLabel() : chart.yLabel;

    var xValues = [];
    var yValues = [];
    var i;
    for (i = 0; i < rows.length; i++) {
      xValues.push(rows[i][chart.xKey]);
      yValues.push(rows[i][yKey]);
    }
    var xScale = niceScale(Math.min.apply(null, xValues), Math.max.apply(null, xValues), 6);
    var yScale = niceScale(Math.min.apply(null, yValues), Math.max.apply(null, yValues), 6);

    function xPos(value) {
      return m.left + ((value - xScale.min) / (xScale.max - xScale.min)) * plotW;
    }
    function yPos(value) {
      return m.top + plotH - ((value - yScale.min) / (yScale.max - yScale.min)) * plotH;
    }

    var grid = svgEl('g');
    var axes = svgEl('g');
    var lines = svgEl('g');
    var markers = svgEl('g');
    var labels = svgEl('g');
    var t;

    for (i = 0; i < xScale.ticks.length; i++) {
      t = xScale.ticks[i];
      var gx = xPos(t);
      grid.appendChild(svgEl('line', { x1: gx, y1: m.top, x2: gx, y2: m.top + plotH, 'class': 'grid-line' }));
      var xTick = svgEl('text', { x: gx, y: m.top + plotH + 17, 'text-anchor': 'middle', 'class': 'tick-label' });
      xTick.textContent = formatTick(t, xScale.step);
      axes.appendChild(xTick);
    }

    for (i = 0; i < yScale.ticks.length; i++) {
      t = yScale.ticks[i];
      var gy = yPos(t);
      grid.appendChild(svgEl('line', { x1: m.left, y1: gy, x2: m.left + plotW, y2: gy, 'class': 'grid-line' }));
      var yTick = svgEl('text', { x: m.left - 8, y: gy + 4, 'text-anchor': 'end', 'class': 'tick-label' });
      yTick.textContent = formatTick(t, yScale.step);
      axes.appendChild(yTick);
    }

    axes.appendChild(svgEl('line', { x1: m.left, y1: m.top + plotH, x2: m.left + plotW, y2: m.top + plotH, 'class': 'axis-line' }));
    axes.appendChild(svgEl('line', { x1: m.left, y1: m.top, x2: m.left, y2: m.top + plotH, 'class': 'axis-line' }));

    var xTitle = svgEl('text', { x: m.left + plotW / 2, y: chart.height - 8, 'text-anchor': 'middle', 'class': 'axis-label' });
    xTitle.textContent = chart.xLabel;
    axes.appendChild(xTitle);

    var yCentre = m.top + plotH / 2;
    var yTitle = svgEl('text', {
      x: 14,
      y: yCentre,
      'text-anchor': 'middle',
      'class': 'axis-label',
      transform: 'rotate(-90 14 ' + yCentre + ')'
    });
    yTitle.textContent = yLabel;
    axes.appendChild(yTitle);

    // Pareto frontier (optionally restricted to the focused scale)
    if (typeof chart.showPareto === 'function' && chart.showPareto()) {
      var pool = rows;
      if (focus !== 'all') {
        pool = rows.filter(function (row) {
          return row.scale === focus;
        });
      }
      var front = paretoFront(pool, chart.xKey, yKey);
      if (front.length > 1) {
        var d = 'M' + xPos(front[0][chart.xKey]).toFixed(2) + ',' + yPos(front[0][yKey]).toFixed(2);
        for (i = 1; i < front.length; i++) {
          var fx = xPos(front[i][chart.xKey]).toFixed(2);
          var fy = yPos(front[i][yKey]).toFixed(2);
          var prevY = yPos(front[i - 1][yKey]).toFixed(2);
          d += ' L' + fx + ',' + prevY + ' L' + fx + ',' + fy;
        }
        lines.appendChild(svgEl('path', { d: d, 'class': 'pareto-line' }));
      }
    }

    // one polyline per method family (solid for H2-DETR, dashed for the others)
    var groups = seriesGroups(chart, rows);
    for (i = 0; i < groups.length; i++) {
      var group = groups[i];
      var ordered = group.rows.slice().sort(function (a, b) {
        var byScale = SCALE_ORDER.indexOf(a.scale) - SCALE_ORDER.indexOf(b.scale);
        return byScale !== 0 ? byScale : a[chart.xKey] - b[chart.xKey];
      });
      if (ordered.length < 2) {
        continue;
      }
      var family = familyOf(ordered[0]);
      var sName = seriesName(ordered[0]);
      var lineDimmed = (focus !== 'all') || (famFilter && sName !== famFilter && !family.ours);
      var pts = ordered.map(function (row) {
        return xPos(row[chart.xKey]).toFixed(2) + ',' + yPos(row[yKey]).toFixed(2);
      });
      var isCocoOursInSeg = family.ours && group.sup === 'coco' && chart.seriesBySup;
      var lineClass = 'series-line' + (family.ours ? ' ours' : '') + (isCocoOursInSeg ? ' ours-dashed' : '') + (lineDimmed ? ' dim' : '');
      var poly = svgEl('polyline', { points: pts.join(' '), stroke: seriesColor(ordered[0]), 'class': lineClass });
      if (isCocoOursInSeg) {
        poly.setAttribute('stroke-dasharray', '6 3');
      }
      lines.appendChild(poly);

      if (family.ours && (chart.labelOurs === 'all' || group.sup !== 'coco')) {
        var topRow = ordered[0];
        for (var k = 1; k < ordered.length; k++) {
          if (ordered[k][yKey] > topRow[yKey]) {
            topRow = ordered[k];
          }
        }
        var seriesLabel = svgEl('text', {
          x: xPos(topRow[chart.xKey]).toFixed(2),
          y: Math.max(yPos(topRow[yKey]) - 18, 12).toFixed(2),
          'text-anchor': 'middle',
          'class': 'series-label' + (focus !== 'all' && topRow.scale !== focus ? ' dim' : '')
        });
        seriesLabel.textContent = seriesName(topRow);
        labels.appendChild(seriesLabel);
      }
    }

    for (i = 0; i < rows.length; i++) {
      var row = rows[i];
      var fam = familyOf(row);
      var rSeries = seriesName(row);
      var cx = xPos(row[chart.xKey]);
      var cy = yPos(row[yKey]);
      var dimmed = (focus !== 'all' && row.scale !== focus) || (famFilter && rSeries !== famFilter && !fam.ours);
      var radius = fam.ours ? 6.4 : 5.2;
      var key = rowKey(row);

      var el = svgEl('circle', {
        cx: cx.toFixed(2),
        cy: cy.toFixed(2),
        r: radius,
        'class': 'marker' + (fam.ours ? ' ours' : '') + (dimmed ? ' dim' : ''),
        fill: seriesColor(row),
        tabindex: '0',
        role: 'button',
        'aria-label': tooltipLines(row, chart.metric).map(function (line) {
          return line.strong || line.text;
        }).join(', ')
      });
      var title = svgEl('title');
      title.textContent = row.model;
      el.appendChild(title);

      bindMarker(chart, el, key);
      markers.appendChild(el);
      chart.markers[key] = el;
      chart.positions[key] = { row: row, cx: cx, cy: cy };

      if (fam.ours && (chart.labelOurs === 'all' || row.sup !== 'coco')) {
        var label = svgEl('text', { x: (cx + 9).toFixed(2), y: (cy - 8).toFixed(2), 'class': 'marker-label' + (dimmed ? ' dim' : '') });
        label.textContent = row.scale;
        labels.appendChild(label);
      }
    }

    svg.appendChild(grid);
    svg.appendChild(axes);
    svg.appendChild(lines);
    svg.appendChild(markers);
    svg.appendChild(labels);

    if (chart.pinned && chart.positions[chart.pinned]) {
      refreshPinned(chart);
    } else {
      chart.pinned = null;
      hideTooltip(chart);
    }
  }

  /* ================= legend ================= */

  function legendGlyph(row) {
    var family = familyOf(row);
    var color = seriesColor(row);
    var glyph = svgEl('svg', { viewBox: '0 0 26 16', 'aria-hidden': 'true', focusable: 'false' });
    var line = svgEl('line', { x1: 1, y1: 8, x2: 25, y2: 8, stroke: color, 'stroke-width': family.ours ? 2 : 1.4 });
    if (!family.ours || row.sup === 'coco') {
      line.setAttribute('stroke-dasharray', '4 3');
    }
    glyph.appendChild(line);
    glyph.appendChild(svgEl('circle', {
      cx: 13,
      cy: 8,
      r: family.ours ? 4.6 : 4.2,
      fill: color,
      stroke: family.ours ? '#ffffff' : 'rgba(22,32,46,0.55)',
      'stroke-width': family.ours ? 1.3 : 1
    }));
    return glyph;
  }

  function renderLegend(container, entries, options) {
    if (!container) {
      return;
    }
    clear(container);
    var interactive = options && options.interactive;
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var li = document.createElement('li');
      if (interactive) {
        var btn = document.createElement('button');
        btn.type = 'button';
        var sName = seriesName(entry.row);
        var isActive = state.familyFilter === sName;
        var isDimmed = state.familyFilter && !isActive && !familyOf(entry.row).ours;
        btn.className = 'legend-btn' + (isActive ? ' active' : '') + (isDimmed ? ' dimmed' : '');
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.appendChild(legendGlyph(entry.row));
        btn.appendChild(document.createTextNode(entry.text));
        (function (seriesKey) {
          btn.addEventListener('click', function () {
            state.familyFilter = (state.familyFilter === seriesKey) ? null : seriesKey;
            renderDetection();
          });
        })(sName);
        li.appendChild(btn);
      } else {
        li.appendChild(legendGlyph(entry.row));
        li.appendChild(document.createTextNode(entry.text));
      }
      container.appendChild(li);
    }
    if (options && options.pareto) {
      var paretoItem = document.createElement('li');
      var swatch = document.createElement('span');
      swatch.className = 'legend-line';
      paretoItem.appendChild(swatch);
      paretoItem.appendChild(document.createTextNode('Pareto frontier'));
      container.appendChild(paretoItem);
    }
  }

  function legendEntries(rows, bySup) {
    var seen = {};
    var entries = [];
    var sorted = rows.slice().sort(function (a, b) {
      var byFamily = FAMILY_ORDER.indexOf(a.family) - FAMILY_ORDER.indexOf(b.family);
      if (byFamily !== 0) {
        return byFamily;
      }
      var byName = seriesName(a).localeCompare(seriesName(b));
      return byName !== 0 ? byName : String(a.sup).localeCompare(String(b.sup));
    });
    for (var i = 0; i < sorted.length; i++) {
      var row = sorted[i];
      var name = seriesName(row);
      var key = bySup ? name + '|' + row.sup : name;
      if (seen[key]) {
        continue;
      }
      seen[key] = true;
      var family = familyOf(row);
      var text = name;
      if (family.ours) {
        text = row.sup === 'coco' ? name + ' (COCO only)' : name + ' (ours)';
      }
      entries.push({ row: row, text: text });
    }
    return entries;
  }

  /* ================= VisDrone dot plot ================= */

  function renderVisDrone() {
    var svg = document.getElementById('chartVisDrone');
    if (!svg) {
      return;
    }
    clear(svg);
    var rows = DATA.visdrone || [];
    if (rows.length === 0) {
      return;
    }

    var metricKey = state.visdroneMetric === 'ap50' ? 'ap50' : 'ap';
    var metricLabel = state.visdroneMetric === 'ap50' ? 'AP_50 (%)' : 'Box AP (%)';
    var subEl = document.querySelector('[data-visdrone-subtitle]');
    if (subEl) {
      subEl.textContent = metricLabel;
    }

    var W = 480;
    var H = 300;
    var m = { top: 44, right: 24, bottom: 44, left: 52 };
    var plotW = W - m.left - m.right;
    var plotH = H - m.top - m.bottom;

    var apValues = rows.map(function (row) {
      return row[metricKey];
    });
    var yScale = niceScale(Math.min.apply(null, apValues) - 0.5, Math.max.apply(null, apValues) + 0.5, 5);

    function yPos(value) {
      return m.top + plotH - ((value - yScale.min) / (yScale.max - yScale.min)) * plotH;
    }

    var grid = svgEl('g');
    var axes = svgEl('g');
    var lines = svgEl('g');
    var markers = svgEl('g');
    var labels = svgEl('g');
    var i;

    for (i = 0; i < yScale.ticks.length; i++) {
      var gy = yPos(yScale.ticks[i]);
      grid.appendChild(svgEl('line', { x1: m.left, y1: gy, x2: m.left + plotW, y2: gy, 'class': 'grid-line' }));
      var tick = svgEl('text', { x: m.left - 8, y: gy + 4, 'text-anchor': 'end', 'class': 'tick-label' });
      tick.textContent = formatTick(yScale.ticks[i], yScale.step);
      axes.appendChild(tick);
    }
    axes.appendChild(svgEl('line', { x1: m.left, y1: m.top + plotH, x2: m.left + plotW, y2: m.top + plotH, 'class': 'axis-line' }));

    var yCentre = m.top + plotH / 2;
    var yTitle = svgEl('text', { x: 14, y: yCentre, 'text-anchor': 'middle', 'class': 'axis-label', transform: 'rotate(-90 14 ' + yCentre + ')' });
    yTitle.textContent = state.visdroneMetric === 'ap50' ? 'AP50 (%)' : 'AP (%)';
    axes.appendChild(yTitle);

    var scales = ['S', 'M'];
    var xs = scales.map(function (scale, index) {
      return m.left + plotW * (index === 0 ? 0.26 : 0.74);
    });

    function find(family, scale) {
      for (var k = 0; k < rows.length; k++) {
        if (rows[k].family === family && rows[k].scale === scale) {
          return rows[k];
        }
      }
      return null;
    }

    var families = ['ECDet', 'H2-DETR'];
    for (i = 0; i < families.length; i++) {
      var name = families[i];
      var family = FAMILY[name];
      var points = [];
      for (var s = 0; s < scales.length; s++) {
        var row = find(name, scales[s]);
        if (row) {
          points.push({ row: row, x: xs[s], y: yPos(row[metricKey]) });
        }
      }
      if (points.length > 1) {
        lines.appendChild(svgEl('polyline', {
          points: points.map(function (p) {
            return p.x.toFixed(2) + ',' + p.y.toFixed(2);
          }).join(' '),
          stroke: family.color,
          'class': 'series-line' + (family.ours ? ' ours' : '')
        }));
      }
      for (var p = 0; p < points.length; p++) {
        var point = points[p];
        markers.appendChild(svgEl('circle', {
          cx: point.x.toFixed(2),
          cy: point.y.toFixed(2),
          r: family.ours ? 6.4 : 5.2,
          fill: family.color,
          'class': 'marker' + (family.ours ? ' ours' : '')
        }));
        var value = svgEl('text', {
          x: (point.x + (family.ours ? 11 : -11)).toFixed(2),
          y: (point.y + 4).toFixed(2),
          'text-anchor': family.ours ? 'start' : 'end',
          'class': 'bar-value'
        });
        value.textContent = point.row[metricKey].toFixed(1);
        labels.appendChild(value);
      }
    }

    // Plot FBRT-YOLO reference point at M scale
    var fbrt = find('FBRT-YOLO', 'M');
    if (fbrt) {
      var fx = xs[1] - 42;
      var fy = yPos(fbrt[metricKey]);
      markers.appendChild(svgEl('circle', {
        cx: fx.toFixed(2),
        cy: fy.toFixed(2),
        r: 5.0,
        fill: FAMILY['FBRT-YOLO'].color,
        'class': 'marker'
      }));
      var fLabel = svgEl('text', {
        x: (fx - 9).toFixed(2),
        y: (fy + 4).toFixed(2),
        'text-anchor': 'end',
        'class': 'tick-label'
      });
      fLabel.textContent = 'FBRT-YOLO (' + fbrt[metricKey].toFixed(1) + ')';
      labels.appendChild(fLabel);
    }

    for (i = 0; i < scales.length; i++) {
      var ec = find('ECDet', scales[i]);
      var h2 = find('H2-DETR', scales[i]);
      if (ec && h2) {
        var top = Math.min(yPos(ec[metricKey]), yPos(h2[metricKey]));
        var delta = svgEl('text', { x: xs[i].toFixed(2), y: (top - 22).toFixed(2), 'text-anchor': 'middle', 'class': 'bar-delta' });
        delta.textContent = '\u0394 +' + (h2[metricKey] - ec[metricKey]).toFixed(1);
        labels.appendChild(delta);
      }
      var groupLabel = svgEl('text', { x: xs[i].toFixed(2), y: m.top + plotH + 20, 'text-anchor': 'middle', 'class': 'tick-label' });
      groupLabel.textContent = scales[i] + ' scale';
      axes.appendChild(groupLabel);
    }

    svg.appendChild(grid);
    svg.appendChild(axes);
    svg.appendChild(lines);
    svg.appendChild(markers);
    svg.appendChild(labels);

    var ecRow = find('ECDet', 'S');
    var h2Row = find('H2-DETR', 'S');
    var legItems = [
      { row: ecRow, text: 'ECDet\u2020' },
      { row: h2Row, text: 'H2-DETR' }
    ];
    if (fbrt) {
      legItems.push({ row: fbrt, text: 'FBRT-YOLO' });
    }
    renderLegend(document.querySelector('[data-visdrone-legend]'), legItems);
  }

  /* ================= Benchmark Table & Ablations ================= */

  function renderDetectionTable() {
    var tbody = document.querySelector('[data-detection-tbody]');
    var titleEl = document.querySelector('[data-table-title]');
    if (!tbody) {
      return;
    }
    clear(tbody);
    if (titleEl) {
      titleEl.textContent = state.pretrain === 'o365'
        ? 'COCO val2017 Benchmark Table (With Objects365 Pretraining — Tab. 2)'
        : 'COCO val2017 Benchmark Table (COCO-Only Training — Tab. S5)';
    }

    var allRows = detectionRows();
    var filtered = allRows.filter(function (row) {
      if (state.focus !== 'all' && row.scale !== state.focus) {
        return false;
      }
      if (state.familyFilter && seriesName(row) !== state.familyFilter && row.family !== 'H2-DETR') {
        return false;
      }
      return true;
    });

    var ecBaselineByScale = {};
    for (var i = 0; i < allRows.length; i++) {
      if (allRows[i].family === 'ECDet') {
        ecBaselineByScale[allRows[i].scale] = allRows[i];
      }
    }

    var prevScale = null;
    for (var r = 0; r < filtered.length; r++) {
      var row = filtered[r];
      var tr = document.createElement('tr');
      var classes = [];
      if (prevScale && prevScale !== row.scale) {
        classes.push('scale-divider');
      }
      prevScale = row.scale;
      if (row.family === 'H2-DETR') {
        classes.push('row-ours');
      } else if (row.family === 'ECDet') {
        classes.push('row-baseline');
      }
      tr.className = classes.join(' ');

      var ec = ecBaselineByScale[row.scale];
      var deltaAp = ec ? (row.ap - ec.ap) : null;
      var deltaAps = ec ? (row.aps - ec.aps) : null;

      var cells = [
        { text: row.scale, cls: '' },
        { text: row.model + (row.family === 'H2-DETR' ? ' (Ours)' : ''), cls: '' },
        { text: String(row.params), cls: 'num' },
        { text: String(row.gflops), cls: 'num' },
        { text: row.latency.toFixed(2), cls: 'num' },
        { text: row.ap.toFixed(1), cls: 'num' },
        {
          text: deltaAp === null ? '\u2014' : (row.family === 'ECDet' ? 'baseline' : (deltaAp >= 0 ? '+' : '') + deltaAp.toFixed(1)),
          cls: 'num ' + (row.family === 'ECDet' ? '' : (deltaAp > 0 ? 'delta-pos' : (deltaAp < 0 ? 'delta-neg' : '')))
        },
        { text: row.aps.toFixed(1), cls: 'num' },
        {
          text: deltaAps === null ? '\u2014' : (row.family === 'ECDet' ? 'baseline' : (deltaAps >= 0 ? '+' : '') + deltaAps.toFixed(1)),
          cls: 'num ' + (row.family === 'ECDet' ? '' : (deltaAps > 0 ? 'delta-pos' : (deltaAps < 0 ? 'delta-neg' : '')))
        }
      ];

      for (var c = 0; c < cells.length; c++) {
        var td = document.createElement('td');
        if (cells[c].cls) {
          td.className = cells[c].cls;
        }
        td.textContent = cells[c].text;
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
  }

  function updateDisplayVisibility() {
    var chartsWrap = document.querySelector('[data-charts]');
    var tableWrap = document.querySelector('[data-detection-table-wrap]');
    if (chartsWrap) {
      chartsWrap.hidden = state.display === 'table';
    }
    if (tableWrap) {
      tableWrap.hidden = state.display === 'charts';
    }
  }

  function renderAblation() {
    var container = document.querySelector('[data-ablation-content]');
    if (!container || !DATA.ablations) {
      return;
    }
    clear(container);

    var scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    var table = document.createElement('table');
    table.className = 'bench-table';
    var thead = document.createElement('thead');
    var tbody = document.createElement('tbody');
    var takeaway = document.createElement('p');
    takeaway.className = 'ablation-takeaway';

    if (state.ablationTab === 'backbone') {
      var bRows = DATA.ablations.backbone || [];
      thead.innerHTML = '<tr><th>Backbone Variant</th><th>Feature Hierarchy</th><th>Attention Mechanism</th><th class="num">Params (M)</th><th class="num">Latency (ms)</th><th class="num">Box AP (%)</th><th class="num">&Delta;AP</th><th class="num">AP<sub>S</sub> (%)</th><th class="num">&Delta;AP<sub>S</sub></th></tr>';
      for (var i = 0; i < bRows.length; i++) {
        var r = bRows[i];
        var tr = document.createElement('tr');
        tr.className = r.ours ? 'row-ours' : (r.baseline ? 'row-baseline' : '');
        tr.innerHTML =
          '<td>' + r.variant + '</td>' +
          '<td>' + r.hierarchy + '</td>' +
          '<td>' + r.attention + '</td>' +
          '<td class="num">' + r.params.toFixed(1) + '</td>' +
          '<td class="num">' + r.latency.toFixed(2) + '</td>' +
          '<td class="num">' + r.ap.toFixed(1) + '</td>' +
          '<td class="num ' + (r.deltaAp > 0 ? 'delta-pos' : (r.deltaAp < 0 ? 'delta-neg' : '')) + '">' + (r.baseline ? 'baseline' : (r.deltaAp >= 0 ? '+' : '') + r.deltaAp.toFixed(1)) + '</td>' +
          '<td class="num">' + r.aps.toFixed(1) + '</td>' +
          '<td class="num ' + (r.deltaAps > 0 ? 'delta-pos' : (r.deltaAps < 0 ? 'delta-neg' : '')) + '">' + (r.baseline ? 'baseline' : (r.deltaAps >= 0 ? '+' : '') + r.deltaAps.toFixed(1)) + '</td>';
        tbody.appendChild(tr);
      }
      takeaway.innerHTML = '<strong>Takeaway:</strong> Introducing a 3-stage hierarchy with global attention everywhere (Variant A) boosts AP<sub>S</sub> by +4.0 points but more than doubles latency (18.70 ms). Replacing stride-8 global attention with RepVGG convolutions (Variant B — H2-DETR) retains +2.5 AP<sub>S</sub> and +1.6 AP while running slightly faster than the single-scale baseline (7.79 ms vs. 7.98 ms). Window attention (Swin) hurts distillation compatibility (&minus;2.0 AP).';
    } else if (state.ablationTab === 'distillation') {
      var dRows = DATA.ablations.distillation || [];
      thead.innerHTML = '<tr><th>Distilled Student Stages</th><th class="num">S<sub>1</sub> (stride 8)</th><th class="num">S<sub>2</sub> (stride 16)</th><th class="num">S<sub>3</sub> (stride 32)</th><th class="num">Box AP (%)</th><th class="num">AP<sub>S</sub> (%)</th><th class="num">AP<sub>M</sub> (%)</th><th class="num">AP<sub>L</sub> (%)</th></tr>';
      for (var j = 0; j < dRows.length; j++) {
        var dr = dRows[j];
        var dtr = document.createElement('tr');
        dtr.className = dr.ours ? 'row-ours' : (dr.baseline ? 'row-baseline' : '');
        dtr.innerHTML =
          '<td>' + dr.stages + '</td>' +
          '<td class="num">' + (dr.s1 ? '\u2713' : '\u2014') + '</td>' +
          '<td class="num">' + (dr.s2 ? '\u2713' : '\u2014') + '</td>' +
          '<td class="num">' + (dr.s3 ? '\u2713' : '\u2014') + '</td>' +
          '<td class="num">' + dr.ap.toFixed(1) + '</td>' +
          '<td class="num">' + dr.aps.toFixed(1) + '</td>' +
          '<td class="num">' + dr.apm.toFixed(1) + '</td>' +
          '<td class="num">' + dr.apl.toFixed(1) + '</td>';
        tbody.appendChild(dtr);
      }
      takeaway.innerHTML = '<strong>Takeaway:</strong> Jointly aligning all three student stages (S<sub>1</sub> + S<sub>2</sub> + S<sub>3</sub>) to the frozen DINOv3 teacher improves overall AP by <strong>+4.9 points</strong> over training without distillation, and adds <strong>+1.1 AP<sub>S</sub></strong> specifically from supervising the high-resolution stride-8 convolutional stage S<sub>1</sub>.';
    } else {
      var sRows = DATA.ablations.downsample || [];
      thead.innerHTML = '<tr><th>Inter-Stage Downsampling Operator</th><th class="num">Params (M)</th><th class="num">Latency (ms)</th><th class="num">Box AP (%)</th><th class="num">&Delta;AP</th></tr>';
      for (var k = 0; k < sRows.length; k++) {
        var sr = sRows[k];
        var str = document.createElement('tr');
        str.className = sr.ours ? 'row-ours' : '';
        str.innerHTML =
          '<td>' + sr.operator + '</td>' +
          '<td class="num">' + sr.params.toFixed(1) + '</td>' +
          '<td class="num">' + sr.latency.toFixed(2) + '</td>' +
          '<td class="num">' + sr.ap.toFixed(1) + '</td>' +
          '<td class="num ' + (sr.ours ? 'delta-pos' : '') + '">' + (sr.ours ? '+0.8' : 'baseline') + '</td>';
        tbody.appendChild(str);
      }
      takeaway.innerHTML = '<strong>Takeaway:</strong> Using a learnable stride-2 convolution between backbone stages outperforms bilinear interpolation by <strong>+0.8 AP</strong> with negligible latency difference (7.71 ms vs. 7.53 ms).';
    }

    table.appendChild(thead);
    table.appendChild(tbody);
    scroll.appendChild(table);
    container.appendChild(scroll);
    container.appendChild(takeaway);
  }

  /* ================= chart registry ================= */

  function detectionRows() {
    var source = state.pretrain === 'o365' ? DATA.detectionO365 : DATA.detectionCoco;
    var sup = state.pretrain === 'o365' ? 'o365' : 'coco';
    return (source || []).map(function (row) {
      return {
        model: row.model,
        family: row.family,
        scale: row.scale,
        sup: sup,
        params: row.params,
        gflops: row.gflops,
        latency: row.latency,
        ap: row.ap,
        aps: row.aps
      };
    });
  }

  var charts = [];

  function buildCharts() {
    var shared = {
      rows: detectionRows,
      focus: function () {
        return state.focus;
      },
      familyFilter: function () {
        return state.familyFilter;
      },
      showPareto: function () {
        return state.pareto;
      },
      yKey: function () {
        return state.metric === 'aps' ? 'aps' : 'ap';
      },
      yLabel: function () {
        return state.metric === 'aps' ? 'COCO Small-Object AP_S (%)' : 'COCO Box AP (%)';
      },
      labelOurs: 'all',
      linkedGroup: 'detection'
    };

    var configs = [
      { id: 'chartParams', xKey: 'params', xLabel: 'Parameters (M)', width: 1000, height: 400, margin: { top: 22, right: 24, bottom: 44, left: 56 }, metric: 'Box AP' },
      { id: 'chartLatency', xKey: 'latency', xLabel: 'Latency (ms)', width: 1000, height: 400, margin: { top: 22, right: 24, bottom: 44, left: 56 }, metric: 'Box AP' }
    ];

    for (var i = 0; i < configs.length; i++) {
      var config = configs[i];
      config.rows = shared.rows;
      config.focus = shared.focus;
      config.familyFilter = shared.familyFilter;
      config.showPareto = shared.showPareto;
      config.yKey = shared.yKey;
      config.yLabel = shared.yLabel;
      config.labelOurs = shared.labelOurs;
      config.linkedGroup = shared.linkedGroup;
      var chart = createChart(config);
      if (chart) {
        charts.push(chart);
      }
    }

    var seg = createChart({
      id: 'chartSeg',
      xKey: 'latency',
      yKey: 'ap',
      xLabel: 'Latency (ms)',
      yLabel: 'Mask AP (%)',
      width: 480,
      height: 300,
      margin: { top: 16, right: 16, bottom: 42, left: 52 },
      rows: function () {
        return DATA.segmentation || [];
      },
      showPareto: false,
      seriesBySup: true,
      labelOurs: 'o365',
      metric: 'mask AP'
    });
    if (seg) {
      charts.push(seg);
    }
  }

  function renderDetection() {
    var metricTitle = state.metric === 'aps' ? 'Small-Object AP_S' : 'Box AP';
    var titleParams = document.querySelector('[data-chart-title-params]');
    var titleLatency = document.querySelector('[data-chart-title-latency]');
    if (titleParams) {
      titleParams.textContent = 'Parameters vs. ' + metricTitle;
    }
    if (titleLatency) {
      titleLatency.textContent = 'Latency vs. ' + metricTitle;
    }

    for (var i = 0; i < charts.length; i++) {
      if (charts[i].id !== 'chartSeg') {
        renderScatter(charts[i]);
      }
    }
    var note = document.querySelector('[data-view-note]');
    if (note) {
      note.textContent = VIEW_NOTE[state.pretrain];
    }
    renderLegend(
      document.querySelector('[data-legend]'),
      legendEntries(detectionRows(), false),
      { interactive: true }
    );
    renderDetectionTable();
    renderPinnedBar();
    updateDisplayVisibility();
  }

  function renderSegmentation() {
    for (var i = 0; i < charts.length; i++) {
      if (charts[i].id === 'chartSeg') {
        renderScatter(charts[i]);
      }
    }
    renderLegend(document.querySelector('[data-seg-legend]'), legendEntries(DATA.segmentation || [], true));
  }

  /* ================= controls ================= */

  function bindTabGroup(attribute, onSelect) {
    var buttons = document.querySelectorAll('[' + attribute + ']');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (event) {
        var target = event.currentTarget;
        var value = target.getAttribute(attribute);
        for (var j = 0; j < buttons.length; j++) {
          buttons[j].setAttribute('aria-pressed', buttons[j] === target ? 'true' : 'false');
        }
        onSelect(value);
      });
    }
  }

  /* ================= citation copy ================= */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      if (typeof document.execCommand !== 'function') {
        reject(new Error('copy is not supported'));
        return;
      }
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'absolute';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (error) {
        document.body.removeChild(area);
        reject(error);
        return;
      }
      document.body.removeChild(area);
      if (copied) {
        resolve();
      } else {
        reject(new Error('copy failed'));
      }
    });
  }

  function selectElement(element) {
    if (!window.getSelection || !document.createRange) {
      return;
    }
    var range = document.createRange();
    range.selectNodeContents(element);
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function bindCopy() {
    var button = document.getElementById('copyBtn');
    var bibtex = document.getElementById('bibtex');
    if (!button || !bibtex) {
      return;
    }
    var label = button.querySelector('[data-copy-label]');
    button.addEventListener('click', function () {
      copyText(bibtex.textContent).then(function () {
        button.classList.add('copied');
        if (label) {
          label.textContent = 'Copied!';
        }
        setTimeout(function () {
          button.classList.remove('copied');
          if (label) {
            label.textContent = 'Copy';
          }
        }, 2000);
      }).catch(function () {
        selectElement(bibtex);
        if (label) {
          label.textContent = 'Press Ctrl+C';
        }
      });
    });
  }

  /* ================= Lightbox, Topbar & Placeholder Toast ================= */

  function bindPlaceholders() {
    var buttons = document.querySelectorAll('[data-placeholder]');
    var toast = document.getElementById('placeholderToast');
    var timer = null;
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (event) {
        event.preventDefault();
        var kind = event.currentTarget.getAttribute('data-placeholder');
        if (!toast) {
          return;
        }
        toast.textContent = kind === 'paper'
          ? 'The arXiv preprint link will be posted here upon release.'
          : 'Official PyTorch / TensorRT code and pretrained H2-DETR-S/M/L/X weights will be released upon publication.';
        toast.hidden = false;
        if (timer) {
          clearTimeout(timer);
        }
        timer = setTimeout(function () {
          toast.hidden = true;
        }, 4000);
      });
    }
  }

  function bindLightbox() {
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightboxImg');
    var lightboxCaption = document.getElementById('lightboxCaption');
    var closeBtn = document.getElementById('lightboxClose');
    if (!lightbox || !lightboxImg) {
      return;
    }

    function openLightbox(img) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
      var fig = img.closest('figure');
      var cap = fig ? fig.querySelector('figcaption') : null;
      if (lightboxCaption) {
        lightboxCaption.textContent = cap ? cap.textContent.trim() : (img.alt || '');
      }
      lightbox.hidden = false;
    }

    function closeLightbox() {
      lightbox.hidden = true;
      lightboxImg.src = '';
    }

    var imgs = document.querySelectorAll('[data-zoomable]');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].addEventListener('click', function (event) {
        openLightbox(event.currentTarget);
      });
    }

    var triggers = document.querySelectorAll('[data-zoom-btn]');
    for (var j = 0; j < triggers.length; j++) {
      triggers[j].addEventListener('click', function (event) {
        var frame = event.currentTarget.closest('.figure-frame');
        var img = frame ? frame.querySelector('img') : null;
        if (img) {
          openLightbox(img);
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  function bindScrollSpy() {
    var links = document.querySelectorAll('[data-nav-link]');
    if (!links.length || typeof IntersectionObserver !== 'function') {
      return;
    }
    var map = {};
    var sections = [];
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('data-nav-link');
      var sec = document.getElementById(id);
      if (sec) {
        map[id] = links[i];
        sections.push(sec);
      }
    }
    var observer = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          var activeId = entries[j].target.id;
          for (var key in map) {
            if (Object.prototype.hasOwnProperty.call(map, key)) {
              map[key].classList.toggle('active', key === activeId);
            }
          }
        }
      }
    }, { rootMargin: '-20% 0px -65% 0px' });

    for (var k = 0; k < sections.length; k++) {
      observer.observe(sections[k]);
    }
  }

  /* ================= init ================= */

  function reveal(selector, fallbackSelector) {
    var target = document.querySelector(selector);
    var fallback = document.querySelector(fallbackSelector);
    if (target) {
      target.hidden = false;
    }
    if (fallback) {
      fallback.hidden = true;
    }
  }

  buildCharts();

  if (charts.length > 0) {
    reveal('[data-charts]', '[data-charts-fallback]');
    reveal('[data-mini]', '[data-mini-fallback]');
  }

  bindTabGroup('data-pretrain', function (value) {
    state.pretrain = value;
    state.familyFilter = null;
    state.pinnedKey = null;
    renderDetection();
  });
  bindTabGroup('data-metric', function (value) {
    state.metric = value;
    renderDetection();
  });
  bindTabGroup('data-focus', function (value) {
    state.focus = value;
    renderDetection();
  });
  bindTabGroup('data-display', function (value) {
    state.display = value;
    updateDisplayVisibility();
  });
  bindTabGroup('data-visdrone-metric', function (value) {
    state.visdroneMetric = value;
    renderVisDrone();
  });
  bindTabGroup('data-ablation-tab', function (value) {
    state.ablationTab = value;
    renderAblation();
  });

  for (var c = 0; c < charts.length; c++) {
    charts[c].svg.addEventListener('click', function (event) {
      var chart = null;
      for (var k = 0; k < charts.length; k++) {
        if (charts[k].svg === event.currentTarget) {
          chart = charts[k];
        }
      }
      if (chart && chart.pinned) {
        if (chart.linkedGroup === 'detection') {
          unpinAll();
        } else {
          chart.pinned = null;
          refreshPinned(chart);
        }
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      unpinAll();
    }
  });

  paintTitle();
  window.addEventListener('resize', paintTitle);
  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(paintTitle);
  }

  renderDetection();
  renderSegmentation();
  renderVisDrone();
  renderAblation();
  bindCopy();
  bindPlaceholders();
  bindLightbox();
  bindScrollSpy();
})();
