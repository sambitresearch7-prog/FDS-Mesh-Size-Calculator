/**
 * FDS Mesh Size Calculator — calc.js
 * Methodology: McGrattan et al., NIST SP 1018-1, Section 3.2.2
 * D* = [ Q / (rho * cp * T * sqrt(g)) ] ^ 0.4
 */

(function () {
  'use strict';

  var chartInst = null;

  /* helpers */
  function g(id)   { return document.getElementById(id); }
  function num(id) { return parseFloat(g(id).value); }

  function fmtM(v) {
    if (!isFinite(v) || v <= 0) return '—';
    if (v < 0.001) return (v * 1000).toFixed(2) + ' mm';
    if (v < 0.01)  return v.toFixed(5) + ' m';
    if (v < 0.1)   return v.toFixed(4) + ' m';
    if (v < 1)     return v.toFixed(3) + ' m';
    return v.toFixed(2) + ' m';
  }

  /* main calc */
  function calculate() {
    var Q   = num('inp-Q');
    var dx  = num('inp-dx');
    var rho = num('inp-rho');
    var cp  = num('inp-cp');
    var T   = num('inp-T');
    var gv  = num('inp-g');

    if (!(Q > 0))   { alert('Heat Release Rate must be > 0'); return; }
    if (!(dx > 0))  { alert('Proposed Cell Size must be > 0'); return; }
    if (!(rho > 0)) { alert('Air Density must be > 0'); return; }
    if (!(cp > 0))  { alert('Specific Heat must be > 0'); return; }
    if (!(T > 0))   { alert('Temperature must be > 0 K'); return; }
    if (!(gv > 0))  { alert('Gravity must be > 0'); return; }

    /* D* formula */
    var dstar  = Math.pow(Q / (rho * cp * T * Math.sqrt(gv)), 0.4);
    var ratio  = dstar / dx;
    var coarse = dstar / 4;
    var medium = dstar / 10;
    var fine   = dstar / 16;

    /* populate outputs */
    g('out-dstar').textContent  = fmtM(dstar);
    g('out-coarse').textContent = fmtM(coarse);
    g('out-medium').textContent = fmtM(medium);
    g('out-fine').textContent   = fmtM(fine);
    g('out-dx').textContent     = fmtM(dx);
    g('out-ratio').textContent  = ratio.toFixed(2);

    /* quality */
    var quality, qclass, icon, desc;
    if (ratio < 4) {
      quality = 'Too Coarse'; qclass = 'q-toocoarse'; icon = '🔴';
      desc = 'D*/dx < 4. The mesh is far too coarse to resolve the fire plume. Reduce cell size significantly.';
    } else if (ratio < 10) {
      quality = 'Coarse'; qclass = 'q-coarse'; icon = '🟠';
      desc = 'D*/dx 4–10. Suitable for preliminary scoping and sensitivity runs, not for final engineering assessment.';
    } else if (ratio < 16) {
      quality = 'Medium'; qclass = 'q-medium'; icon = '🟡';
      desc = 'D*/dx 10–16. Acceptable for most engineering assessments. Verify convergence with a finer mesh.';
    } else {
      quality = 'Fine'; qclass = 'q-fine'; icon = '🟢';
      desc = 'D*/dx ≥ 16. Well-resolved simulation. Appropriate for detailed analysis and research-grade results.';
    }

    var banner = g('quality-banner');
    banner.className = 'quality-banner ' + qclass;
    g('quality-icon').textContent  = icon;
    g('quality-title').textContent = quality + ' Resolution';
    g('quality-desc').textContent  = desc;
    g('quality-ratio').textContent = 'D*/dx = ' + ratio.toFixed(1);

    /* ratio bar thumb — map 0-20 to 0-98% */
    var pct = Math.min(Math.max((ratio / 20) * 100, 2), 98);
    g('ratio-thumb').style.left = pct + '%';

    /* show results */
    g('placeholder').classList.add('hidden');
    g('results').classList.remove('hidden');

    /* chart */
    drawChart(Q, rho, cp, T, gv);
  }

  /* chart */
  function drawChart(Q_cur, rho, cp, T, gv) {
    var n    = 120;
    var Qmin = Math.max(10, Q_cur * 0.1);
    var Qmax = Q_cur * 5;
    var pts  = [];
    for (var i = 0; i < n; i++) {
      var q = Qmin + (Qmax - Qmin) * i / (n - 1);
      var d = Math.pow(q / (rho * cp * T * Math.sqrt(gv)), 0.4);
      pts.push({ q: q, c: d/4, m: d/10, f: d/16 });
    }

    var ctx = g('mesh-chart').getContext('2d');
    if (chartInst) { chartInst.destroy(); chartInst = null; }

    chartInst = new Chart(ctx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'Coarse (D*/4)',
            data: pts.map(function(p){ return { x: p.q, y: p.c }; }),
            borderColor: '#dc2626', borderWidth: 2, pointRadius: 0, tension: 0.2
          },
          {
            label: 'Medium (D*/10)',
            data: pts.map(function(p){ return { x: p.q, y: p.m }; }),
            borderColor: '#d97706', borderWidth: 2, pointRadius: 0, tension: 0.2
          },
          {
            label: 'Fine (D*/16)',
            data: pts.map(function(p){ return { x: p.q, y: p.f }; }),
            borderColor: '#16a34a', borderWidth: 2, pointRadius: 0, tension: 0.2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { size: 11 }, usePointStyle: true, pointStyle: 'line', padding: 14 }
          },
          tooltip: {
            callbacks: {
              title: function(items) { return 'Q = ' + items[0].parsed.x.toFixed(0) + ' kW'; },
              label: function(item)  { return ' ' + item.dataset.label + ': ' + item.parsed.y.toFixed(4) + ' m'; }
            }
          }
        },
        scales: {
          x: {
            type: 'linear',
            title: { display: true, text: 'Heat Release Rate Q (kW)', font: { size: 11 }, color: '#64748b' },
            ticks: { maxTicksLimit: 8, font: { size: 10 }, color: '#94a3b8' },
            grid: { color: '#f1f5f9' }
          },
          y: {
            title: { display: true, text: 'Cell Size (m)', font: { size: 11 }, color: '#64748b' },
            ticks: {
              font: { size: 10 }, color: '#94a3b8',
              callback: function(v) { return v.toFixed(3); }
            },
            grid: { color: '#f1f5f9' }
          }
        }
      },
      plugins: [{
        /* inline plugin — draws vertical line at current Q */
        id: 'vline',
        afterDraw: function(chart) {
          var xs = chart.scales.x;
          var ys = chart.scales.y;
          var c  = chart.ctx;
          var xp = xs.getPixelForValue(Q_cur);
          c.save();
          c.beginPath();
          c.moveTo(xp, ys.top);
          c.lineTo(xp, ys.bottom);
          c.strokeStyle = 'rgba(15,32,68,0.5)';
          c.lineWidth   = 1.5;
          c.setLineDash([5, 4]);
          c.stroke();
          c.setLineDash([]);
          c.fillStyle = 'rgba(15,32,68,0.75)';
          c.font      = '10px "DM Mono", monospace';
          c.textAlign = 'center';
          c.fillText('Q = ' + Q_cur.toFixed(0) + ' kW', xp, ys.top - 5);
          c.restore();
        }
      }]
    });
  }

  /* wire up button and Enter key after DOM ready */
  document.addEventListener('DOMContentLoaded', function () {
    g('calc-btn').addEventListener('click', calculate);
    var inputs = document.querySelectorAll('input[type="number"]');
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener('keydown', function(e) {
        if (e.key === 'Enter') calculate();
      });
    }
  });

}());
