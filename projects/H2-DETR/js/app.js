/*
 * H2-DETR project page interactions:
 *   - filterable benchmark table (paper Tab. 1 / 2 / 3)
 *   - accuracy-efficiency scatter plot (paper Fig. 1 data)
 *   - BibTeX copy button
 * Vanilla ES5-style JavaScript, no dependencies.
 */
(function () {
  'use strict';

  var DATA = window.H2DETR_DATA;
  if (!DATA) {
    return;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VB_W = 880;
  var VB_H = 470;
  var MARGIN = { top: 24, right: 28, bottom: 54, left: 68 };

  var SUP_LABEL = { 'coco': '--', 'o365': 'O365', 'o365+sam2': 'O365+SAM2' };
  var DASH = '\u2013';

  /* ================= Results table ================= */

  var TASKS = {
    detection: {
      heading: 'Object Detection',
      metric: 'Box AP on COCO val2017',
      caption: 'Object detection benchmark results on COCO val2017',
      columns: [
        { key: 'model', label: 'Model', type: 'model' },
        { key: 'sup', label: 'Extra Sup.', type: 'sup' },
        { key: 'epochs', label: '#Epochs', type: 'int' },
        { key: 'params', label: '#Params (M)', type: 'num' },
        { key: 'gflops', label: 'GFLOPs', type: 'num' },
        { key: 'latency', label: 'Latency (ms)', type: 'latency' },
        { key: 'ap', label: 'AP', type: 'ap' },
        { key: 'ap50', label: 'AP<sub>50</sub>', type: 'ap' },
        { key: 'ap75', label: 'AP<sub>75</sub>', type: 'ap' },
        { key: 'aps', label: 'AP<sub>S</sub>', type: 'ap' },
        { key: 'apm', label: 'AP<sub>M</sub>', type: 'ap' },
        { key: 'apl', label: 'AP<sub>L</sub>', type: 'ap' }
      ]
    },
    segmentation: {
      heading: 'Instance Segmentation',
      metric: 'Mask AP on COCO val2017',
      caption: 'Instance segmentation benchmark results on COCO val2017',
      columns: [
        { key: 'model', label: 'Model', type: 'model' },
        { key: 'sup', label: 'Extra Sup.', type: 'sup' },
        { key: 'params', label: '#Params (M)', type: 'num' },
        { key: 'gflops', label: 'GFLOPs', type: 'num' },
        { key: 'latency', label: 'Latency (ms)', type: 'latency' },
        { key: 'ap', label: 'AP', type: 'ap' },
        { key: 'ap50', label: 'AP<sub>50</sub>', type: 'ap' },
        { key: 'ap75', label: 'AP<sub>75</sub>', type: 'ap' },
        { key: 'aps', label: 'AP<sub>S</sub>', type: 'ap' },
        { key: 'apm', label: 'AP<sub>M</sub>', type: 'ap' },
        { key: 'apl', label: 'AP<sub>L</sub>', type: 'ap' }
      ]
    },
    visdrone: {
      heading: 'VisDrone2019-DET',
      metric: 'AP and AP<sub>50</sub> on the val split',
      caption: 'Object detection benchmark results on VisDrone2019-DET val',
      columns: [
        { key: 'model', label: 'Model', type: 'model' },
        { key: 'params', label: '#Params (M)', type: 'num' },
        { key: 'ap', label: 'AP', type: 'ap' },
        { key: 'ap50', label: 'AP<sub>50</sub>', type: 'ap' }
      ]
    }
  };

  var SCALE_LABEL = { all: 'all scales', S: 'S scale', M: 'M scale', L: 'L scale', X: 'X scale' };
  var SUP_FILTER_LABEL = { all: 'all supervision settings', coco: 'COCO only', o365: 'with Objects365' };

  var tableState = { task: 'detection', scale: 'all', sup: 'all' };

  var table = document.getElementById('benchmarkTable');
  var tableShell = document.querySelector('[data-table-shell]');
  var tableFallback = document.querySelector('[data-table-fallback]');
  var headingEl = document.querySelector('[data-table-heading]');
  var summaryEl = document.querySelector('[data-table-summary]');
  var countEl = document.querySelector('[data-table-count]');
  var captionEl = document.querySelector('[data-table-caption]');
  var supControl = document.querySelector('[data-sup-control]');

  function formatValue(value, type) {
    if (value === null || value === undefined) {
      return DASH;
    }
    if (type === 'int') {
      return String(value);
    }
    if (type === 'latency') {
      return value.toFixed(2);
    }
    if (type === 'ap') {
      return value.toFixed(1);
    }
    if (type === 'num') {
      return Number.isInteger(value) ? String(value) : value.toFixed(1);
    }
    return String(value);
  }

  function filterRows() {
    var rows = DATA[tableState.task] || [];
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (tableState.scale !== 'all' && row.scale !== tableState.scale) {
        continue;
      }
      if (tableState.task !== 'visdrone' && tableState.sup !== 'all') {
        if (tableState.sup === 'coco' && row.sup !== 'coco') {
          continue;
        }
        if (tableState.sup === 'o365' && row.sup.indexOf('o365') !== 0) {
          continue;
        }
      }
      out.push(row);
    }
    return out;
  }

  function buildCell(row, column) {
    var td = document.createElement('td');
    if (column.type === 'model') {
      td.textContent = row.model;
      if (row.dagger) {
        var mark = document.createElement('span');
        mark.className = 'dagger';
        mark.textContent = '\u2020';
        mark.title = 'Reproduced by us';
        td.appendChild(mark);
      }
      return td;
    }
    if (column.type === 'sup') {
      td.textContent = SUP_LABEL[row.sup] || row.sup;
      return td;
    }
    td.textContent = formatValue(row[column.key], column.type);
    return td;
  }

  function renderTable() {
    if (!table) {
      return;
    }
    var config = TASKS[tableState.task];
    var rows = filterRows();
    var thead = table.tHead;
    var tbody = table.tBodies[0];

    thead.innerHTML = '';
    tbody.innerHTML = '';

    var headRow = document.createElement('tr');
    for (var c = 0; c < config.columns.length; c++) {
      var th = document.createElement('th');
      th.scope = 'col';
      th.innerHTML = config.columns[c].label;
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);

    if (rows.length === 0) {
      var emptyRow = document.createElement('tr');
      var emptyCell = document.createElement('td');
      emptyCell.className = 'empty-cell';
      emptyCell.colSpan = config.columns.length;
      emptyCell.textContent = 'No results for this filter.';
      emptyRow.appendChild(emptyCell);
      tbody.appendChild(emptyRow);
    } else {
      for (var r = 0; r < rows.length; r++) {
        var tr = document.createElement('tr');
        if (rows[r].ours) {
          tr.className = 'ours';
        }
        for (var k = 0; k < config.columns.length; k++) {
          tr.appendChild(buildCell(rows[r], config.columns[k]));
        }
        tbody.appendChild(tr);
      }
    }

    headingEl.textContent = config.heading;
    var summary = config.metric + ' \u00b7 ' + SCALE_LABEL[tableState.scale];
    if (tableState.task !== 'visdrone') {
      summary += ' \u00b7 ' + SUP_FILTER_LABEL[tableState.sup];
    }
    summaryEl.innerHTML = summary;
    countEl.textContent = rows.length + (rows.length === 1 ? ' row' : ' rows');
    captionEl.textContent = config.caption;
    supControl.hidden = tableState.task === 'visdrone';
  }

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

  /* ================= Frontier chart ================= */

  var AXES = {
    params: { key: 'params', label: 'Parameters (M)', unit: 'M' },
    latency: { key: 'latency', label: 'Latency (ms)', unit: 'ms' },
    gflops: { key: 'gflops', label: 'GFLOPs', unit: 'GFLOPs' }
  };

  var chartState = { axis: 'params', focus: 'all', competitors: true };

  var svg = document.getElementById('frontierChart');
  var tooltip = document.getElementById('chartTooltip');
  var chartWrap = svg ? svg.parentNode : null;

  function chartRows() {
    var rows = DATA.detection || [];
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.ours) {
        out.push(row);
      } else if (chartState.competitors && row.sup === 'o365') {
        out.push(row);
      }
    }
    return out;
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
    var start = Math.floor(min / step) * step;
    var end = Math.ceil(max / step) * step;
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

  function pointClass(row) {
    if (row.ours) {
      return row.sup === 'o365' ? 'point ours' : 'point ours-coco';
    }
    return 'point competitor';
  }

  function showTooltip(row, cx, cy) {
    if (!tooltip || !chartWrap) {
      return;
    }
    tooltip.innerHTML = '';
    var strong = document.createElement('strong');
    strong.textContent = row.model + ' (' + (SUP_LABEL[row.sup] || row.sup) + ')';
    tooltip.appendChild(strong);
    tooltip.appendChild(document.createTextNode(
      'AP ' + row.ap.toFixed(1) + ' \u00b7 ' + row.params + ' M \u00b7 ' + row.gflops + ' GFLOPs \u00b7 ' + row.latency.toFixed(2) + ' ms'
    ));

    var wrapRect = chartWrap.getBoundingClientRect();
    var svgRect = svg.getBoundingClientRect();
    var scaleX = svgRect.width / VB_W;
    var scaleY = svgRect.height / VB_H;
    tooltip.style.left = (svgRect.left - wrapRect.left + cx * scaleX) + 'px';
    tooltip.style.top = (svgRect.top - wrapRect.top + cy * scaleY) + 'px';
    tooltip.hidden = false;
  }

  function hideTooltip() {
    if (tooltip) {
      tooltip.hidden = true;
    }
  }

  function renderChart() {
    if (!svg) {
      return;
    }
    var rows = chartRows();
    var axis = AXES[chartState.axis];

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }
    if (rows.length === 0) {
      return;
    }

    var plotW = VB_W - MARGIN.left - MARGIN.right;
    var plotH = VB_H - MARGIN.top - MARGIN.bottom;

    var xValues = [];
    var yValues = [];
    var i;
    for (i = 0; i < rows.length; i++) {
      xValues.push(rows[i][axis.key]);
      yValues.push(rows[i].ap);
    }

    var xScale = niceScale(Math.min.apply(null, xValues), Math.max.apply(null, xValues), 6);
    var yScale = niceScale(Math.min.apply(null, yValues), Math.max.apply(null, yValues), 6);

    function xPos(value) {
      return MARGIN.left + ((value - xScale.min) / (xScale.max - xScale.min)) * plotW;
    }
    function yPos(value) {
      return MARGIN.top + plotH - ((value - yScale.min) / (yScale.max - yScale.min)) * plotH;
    }

    var gridGroup = svgEl('g');
    var axisGroup = svgEl('g');
    var pointGroup = svgEl('g');
    var labelGroup = svgEl('g');

    var t;
    for (i = 0; i < xScale.ticks.length; i++) {
      t = xScale.ticks[i];
      var gx = xPos(t);
      gridGroup.appendChild(svgEl('line', { x1: gx, y1: MARGIN.top, x2: gx, y2: MARGIN.top + plotH, 'class': 'grid-line' }));
      var xLabel = svgEl('text', { x: gx, y: MARGIN.top + plotH + 20, 'text-anchor': 'middle', 'class': 'tick-label' });
      xLabel.textContent = formatTick(t, xScale.step);
      axisGroup.appendChild(xLabel);
    }

    for (i = 0; i < yScale.ticks.length; i++) {
      t = yScale.ticks[i];
      var gy = yPos(t);
      gridGroup.appendChild(svgEl('line', { x1: MARGIN.left, y1: gy, x2: MARGIN.left + plotW, y2: gy, 'class': 'grid-line' }));
      var yLabel = svgEl('text', { x: MARGIN.left - 10, y: gy + 4, 'text-anchor': 'end', 'class': 'tick-label' });
      yLabel.textContent = formatTick(t, yScale.step);
      axisGroup.appendChild(yLabel);
    }

    axisGroup.appendChild(svgEl('line', { x1: MARGIN.left, y1: MARGIN.top + plotH, x2: MARGIN.left + plotW, y2: MARGIN.top + plotH, 'class': 'axis-line' }));
    axisGroup.appendChild(svgEl('line', { x1: MARGIN.left, y1: MARGIN.top, x2: MARGIN.left, y2: MARGIN.top + plotH, 'class': 'axis-line' }));

    var xTitle = svgEl('text', { x: MARGIN.left + plotW / 2, y: VB_H - 14, 'text-anchor': 'middle', 'class': 'axis-label' });
    xTitle.textContent = axis.label;
    axisGroup.appendChild(xTitle);

    var yTitle = svgEl('text', {
      x: 18,
      y: MARGIN.top + plotH / 2,
      'text-anchor': 'middle',
      'class': 'axis-label',
      transform: 'rotate(-90 18 ' + (MARGIN.top + plotH / 2) + ')'
    });
    yTitle.textContent = 'COCO AP (%)';
    axisGroup.appendChild(yTitle);

    for (i = 0; i < rows.length; i++) {
      var row = rows[i];
      var cx = xPos(row[axis.key]);
      var cy = yPos(row.ap);
      var dimmed = chartState.focus !== 'all' && row.scale !== chartState.focus;
      var classes = pointClass(row) + (dimmed ? ' dim' : '');
      var radius = row.ours ? 6 : 4.5;

      var circle = svgEl('circle', {
        cx: cx,
        cy: cy,
        r: radius,
        'class': classes,
        tabindex: '0',
        role: 'img',
        'aria-label': row.model + ' (' + (SUP_LABEL[row.sup] || row.sup) + '): AP ' + row.ap.toFixed(1) + ', ' + row.params + ' M parameters, ' + row.gflops + ' GFLOPs, ' + row.latency.toFixed(2) + ' ms'
      });
      var title = svgEl('title');
      title.textContent = row.model + ' (' + (SUP_LABEL[row.sup] || row.sup) + ')';
      circle.appendChild(title);

      bindPoint(circle, row, cx, cy);
      pointGroup.appendChild(circle);

      if (row.ours && row.sup === 'o365') {
        var label = svgEl('text', { x: cx + 9, y: cy - 7, 'class': 'point-label' + (dimmed ? ' dim' : '') });
        label.textContent = row.scale;
        labelGroup.appendChild(label);
      }
    }

    svg.appendChild(gridGroup);
    svg.appendChild(axisGroup);
    svg.appendChild(pointGroup);
    svg.appendChild(labelGroup);
  }

  function bindPoint(circle, row, cx, cy) {
    circle.addEventListener('mouseenter', function () {
      showTooltip(row, cx, cy);
    });
    circle.addEventListener('mouseleave', hideTooltip);
    circle.addEventListener('focus', function () {
      showTooltip(row, cx, cy);
    });
    circle.addEventListener('blur', hideTooltip);
  }

  /* ================= Citation copy ================= */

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

  /* ================= Init ================= */

  if (tableShell && tableFallback) {
    tableFallback.hidden = true;
    tableShell.hidden = false;
  }

  bindTabGroup('data-table-task', function (value) {
    tableState.task = value;
    renderTable();
  });
  bindTabGroup('data-table-scale', function (value) {
    tableState.scale = value;
    renderTable();
  });
  bindTabGroup('data-table-sup', function (value) {
    tableState.sup = value;
    renderTable();
  });

  bindTabGroup('data-frontier-axis', function (value) {
    chartState.axis = value;
    renderChart();
  });
  bindTabGroup('data-frontier-scale', function (value) {
    chartState.focus = value;
    renderChart();
  });
  bindTabGroup('data-frontier-competitors', function (value) {
    chartState.competitors = value === 'on';
    renderChart();
  });

  renderTable();
  renderChart();
  bindCopy();
})();
