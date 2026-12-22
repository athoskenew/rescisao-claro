/* Rescisão Clara 2.0.0 — Calculadora de rescisão trabalhista CLT e aviso prévio proporcional. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var parse = function (el) {
    if (!el) return NaN;
    var v = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  };
  var brl = function (n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var tiles = function (arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  };

  function calcINSS(base) {
    var faixas = [
      [1518.00, 0.075],
      [2793.88, 0.09],
      [4190.83, 0.12],
      [8157.41, 0.14]
    ];
    var total = 0, prev = 0;
    for (var i = 0; i < faixas.length; i++) {
      var lim = faixas[i][0], aliq = faixas[i][1];
      if (base > prev) {
        total += (Math.min(base, lim) - prev) * aliq;
        prev = lim;
      }
    }
    return Math.round(total * 100) / 100;
  }

  function calcIRRF(baseTrib, inss) {
    var base = Math.max(0, baseTrib - Math.max(inss, 607.20));
    var aliq = 0, ded = 0;
    if (base > 4664.68) { aliq = 0.275; ded = 896.00; }
    else if (base > 3751.05) { aliq = 0.225; ded = 662.77; }
    else if (base > 2826.65) { aliq = 0.15; ded = 381.44; }
    else if (base > 2259.20) { aliq = 0.075; ded = 169.44; }
    return Math.max(0, Math.round((base * aliq - ded) * 100) / 100);
  }

  var modoEl = $('modo');
  var pRes = $('panel-rescisao');
  var pAvi = $('panel-aviso');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var curMode = 'rescisao';

  function setMode(m) {
    curMode = m === 'aviso' ? 'aviso' : 'rescisao';
    pRes.hidden = curMode !== 'rescisao';
    pAvi.hidden = curMode !== 'aviso';
    calc();
  }

  function calcRescisao() {
    var sal = parse($('r-sal'));
    var diasMes = Math.min(31, Math.max(0, parseInt($('r-dias').value || '0', 10) || 0));
    var meses13 = Math.min(12, Math.max(0, parseInt($('r-m13').value || '0', 10) || 0));
    var mesesFer = Math.min(12, Math.max(0, parseInt($('r-mfer').value || '0', 10) || 0));
    var tipo = $('r-tipo').value || 'sem_justa';
    var fgtsSaldo = Math.max(0, parse($('r-fgts')) || 0);

    if (!(sal > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o salário bruto para estimar suas verbas rescisórias.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'rescisao', r: null });
      return;
    }

    var saldoSal = (sal / 30) * Math.min(30, diasMes);
    var avisoInd = 0;
    if (tipo === 'sem_justa') avisoInd = sal;
    else if (tipo === 'acordo') avisoInd = sal * 0.5;

    var decimo = (sal / 12) * meses13;
    var feriasProp = (sal / 12) * mesesFer;
    var tercoFerias = feriasProp / 3;
    var totalFerias = feriasProp + tercoFerias;

    var inssSal = calcINSS(saldoSal);
    var inss13 = calcINSS(decimo);
    var irrfSal = calcIRRF(saldoSal, inssSal);
    var irrf13 = calcIRRF(decimo, inss13);
    var descontos = inssSal + inss13 + irrfSal + irrf13;

    var brutoTrct = saldoSal + avisoInd + decimo + totalFerias;
    var verbasLiq = Math.max(0, brutoTrct - descontos);

    var multaPct = tipo === 'sem_justa' ? 0.40 : (tipo === 'acordo' ? 0.20 : 0);
    var multaFgts = fgtsSaldo * multaPct;
    var totalGeral = verbasLiq + multaFgts;

    resMain.textContent = brl(totalGeral);
    resSub.textContent = 'TRCT líquido ' + brl(verbasLiq) + (multaFgts > 0 ? (' + multa FGTS ' + brl(multaFgts) + ' (' + Math.round(multaPct * 100) + '%)') : ' (sem multa de FGTS nesta modalidade)') + '.';

    resGrid.innerHTML = tiles([
      ['Saldo + Aviso inden.', brl(saldoSal + avisoInd)],
      ['13º + Férias prop. + 1/3', brl(decimo + totalFerias)],
      ['Descontos (INSS + IRRF)', '- ' + brl(descontos)],
      ['Multa FGTS (' + Math.round(multaPct * 100) + '%)', multaFgts > 0 ? brl(multaFgts) : 'R$ 0,00']
    ]);
    Kit.show({
      mode: 'rescisao',
      peek: brl(totalGeral),
      r: { brutoTrct: brutoTrct, verbasLiq: verbasLiq, descontos: descontos, multaFgts: multaFgts, totalGeral: totalGeral }
    });
  }

  function calcAviso() {
    var sal = parse($('a-sal'));
    var anos = Math.min(20, Math.max(0, parseInt($('a-anos').value || '0', 10) || 0));
    if (!(sal > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o salário bruto e os anos completos na empresa.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'aviso', r: null });
      return;
    }
    var dias = Math.min(90, 30 + anos * 3);
    var extras = dias - 30;
    var valor = (sal / 30) * dias;

    resMain.textContent = dias + ' dias (' + brl(valor) + ')';
    resSub.textContent = '30 dias base + ' + extras + ' dias proporcionais (' + anos + ' anos completos · Lei 12.506/2011).';
    resGrid.innerHTML = tiles([
      ['Dias base CLT', '30 dias'],
      ['Dias adicionais (3/ano)', '+' + extras + ' dias'],
      ['Total de aviso prévio', dias + ' dias (teto 90)'],
      ['Valor bruto equivalente', brl(valor)]
    ]);
    Kit.show({
      mode: 'aviso',
      peek: dias + ' dias',
      r: { dias: dias, valor: valor }
    });
  }

  function calc() {
    if (curMode === 'aviso') calcAviso();
    else calcRescisao();
  }

  function loadExample() {
    if (curMode === 'rescisao') {
      $('r-sal').value = '4000';
      $('r-dias').value = '15';
      $('r-m13').value = '8';
      $('r-mfer').value = '8';
      $('r-tipo').value = 'sem_justa';
      $('r-fgts').value = '8000';
    } else {
      $('a-sal').value = '4000';
      $('a-anos').value = '4';
    }
    calc();
  }

  function clearFields() {
    if (curMode === 'rescisao') {
      $('r-sal').value = '';
      $('r-dias').value = '';
      $('r-m13').value = '';
      $('r-mfer').value = '';
      $('r-fgts').value = '';
    } else {
      $('a-sal').value = '';
      $('a-anos').value = '';
    }
    calc();
  }

  if (modoEl) {
    modoEl.addEventListener('change', function (e) { setMode(e.target.value); });
    modoEl.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || modoEl.value); });
  }
  ['r-sal', 'r-dias', 'r-m13', 'r-mfer', 'r-tipo', 'r-fgts', 'a-sal', 'a-anos'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
    el.addEventListener('ct-change', calc);
  });
  $('btn-ex').addEventListener('click', loadExample);
  $('btn-limpar').addEventListener('click', clearFields);

  setTimeout(loadExample, 0);
})();
