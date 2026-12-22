/* Figura interativa do Rescisão Clara — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 136') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var brl = function (n) { return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  function drawRescisao(r) {
    var s = R(0, 40, 480, 56, 'fs', 14);
    if (!r || !r.totalGeral) {
      s += R(6, 46, 320, 44, 'f1', 10) + R(330, 46, 144, 44, 'f2', 10);
      s += X(166, 28, 'Verbas rescisórias líquidas', '', 'middle') + X(402, 28, 'Multa FGTS', '', 'middle');
      return fig(s, '480 136');
    }
    var W = 468;
    var pVerb = Math.max(0.1, Math.min(1, r.verbasLiq / r.totalGeral));
    var w1 = W * pVerb;
    var w2 = Math.max(0, W - w1);
    s += R(6, 46, Math.max(4, w1 - (w2 > 2 ? 2 : 0)), 44, 'f1', 10);
    s += X(Math.max(85, 6 + w1 / 2), 28, 'TRCT ' + brl(r.verbasLiq), 'd', 'middle');
    if (w2 > 4) {
      s += R(6 + w1, 46, w2, 44, 'f2', 10);
      s += X(Math.min(410, 6 + w1 + w2 / 2), 28, 'FGTS ' + brl(r.multaFgts), '', 'middle');
    }
    s += X(240, 122, 'Bruto TRCT ' + brl(r.brutoTrct) + ' · Desc. ' + brl(r.descontos) + ' · Total c/ multa ' + brl(r.totalGeral), '', 'middle');
    fig(s, '480 136');
  }

  function drawAviso(r) {
    var s = R(0, 40, 480, 56, 'fs', 14);
    if (!r || !r.dias) {
      s += R(6, 46, 160, 44, 'f1', 10) + R(170, 46, 96, 44, 'f2', 10);
      s += X(86, 28, 'Base (30 dias)', '', 'middle') + X(218, 28, '+3d/ano', '', 'middle');
      return fig(s, '480 136');
    }
    var W = 468;
    var wBase = (30 / 90) * W;
    var wExtra = ((r.dias - 30) / 90) * W;
    s += R(6, 46, wBase - (wExtra > 0 ? 2 : 0), 44, 'f1', 10);
    s += X(6 + wBase / 2, 28, '30 dias base', 'd', 'middle');
    if (wExtra > 2) {
      s += R(6 + wBase, 46, wExtra, 44, 'f2', 10);
      s += X(Math.min(430, 6 + wBase + wExtra / 2), 28, '+' + (r.dias - 30) + 'd', '', 'middle');
    }
    s += X(240, 122, r.dias + ' dias de aviso prévio (teto legal: 90 dias) · Valor ' + brl(r.valor), '', 'middle');
    fig(s, '480 136');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'aviso') drawAviso(d.r);
    else drawRescisao(d.r);
  });
})();
