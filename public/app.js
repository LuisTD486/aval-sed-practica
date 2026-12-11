// AVAL · sitio de práctica. Todo es simulado: no hay pasarela de pago ni se guarda nada.
(function () {
  'use strict';

  const cfg = window.AVAL_CONFIG || {};
  const TEST_CARD = '4242424242424242';
  const APROBADORES = {
    Personas: 'Jefe directo (ficticio)',
    Compras: 'Gerencia de Compras (ficticia)',
    Viajes: 'Jefe directo + Tesorería (ficticios)',
    Gastos: 'Contabilidad (ficticia)',
    Legal: 'Área Jurídica (ficticia)'
  };

  let items = [];
  let filtro = 'todos';
  let solicitud = null;

  const $ = (sel) => document.querySelector(sel);
  const fmtCOP = (n) => '$' + Number(n).toLocaleString('es-CO');
  const fmtHoras = (h) => (h >= 24 && h % 24 === 0 ? (h / 24) + (h === 24 ? ' día' : ' días') : h + ' h');
  const el = (tag, attrs, text) => {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    if (text != null) n.textContent = text;
    return n;
  };

  // ---------- Catálogo (lectura desde Supabase) ----------
  async function cargarCatalogo() {
    const status = $('#catalog-status');
    try {
      const url = cfg.supabaseUrl + '/rest/v1/catalogo_items' +
        '?select=codigo,categoria,nombre,descripcion,costo_cop,tiempo_respuesta_horas,es_ficticio&order=orden.asc';
      const res = await fetch(url, { headers: { apikey: cfg.supabaseKey, Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      items = await res.json();
      status.textContent = '';
      pintarCatalogo();
      llenarSelect();
    } catch (err) {
      console.warn('No se pudo leer el catálogo:', err);
      status.textContent = 'No se pudo cargar el catálogo de práctica en este momento. Intenta recargar la página.';
      $('#select-item').innerHTML = '<option value="">Catálogo no disponible</option>';
    }
  }

  function pintarCatalogo() {
    const grid = $('#catalog-grid');
    grid.replaceChildren();
    const visibles = items.filter((x) =>
      filtro === 'todos' || (filtro === 'gratis' ? x.costo_cop === 0 : x.costo_cop > 0));
    visibles.forEach((x, i) => {
      const card = el('article', { class: 'card', style: 'animation-delay:' + (i * 40) + 'ms' });
      const top = el('div', { class: 'card-top' });
      top.append(el('span', { class: 'card-cat' }, x.categoria), el('span', { class: 'card-code' }, x.codigo));
      const meta = el('div', { class: 'card-meta' });
      const c1 = el('div'); c1.append(el('span', {}, 'Costo (ficticio)'),
        el('strong', { class: x.costo_cop > 0 ? 'paid' : '' }, x.costo_cop > 0 ? fmtCOP(x.costo_cop) : 'Sin costo'));
      const c2 = el('div'); c2.append(el('span', {}, 'Respuesta'), el('strong', {}, fmtHoras(x.tiempo_respuesta_horas)));
      meta.append(c1, c2);
      card.append(top, el('h3', {}, x.nombre), el('p', {}, x.descripcion), meta);
      if (x.costo_cop > 0) card.append(el('span', { class: 'card-flag' }, 'Incluye paso de pago simulado'));
      const btn = el('button', { type: 'button', class: 'btn' }, 'Simular solicitud');
      btn.addEventListener('click', () => {
        $('#select-item').value = x.codigo;
        mostrarPreview();
        $('#demo').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => $('input[name="nombre"]').focus({ preventScroll: true }), 500);
      });
      card.append(btn);
      grid.append(card);
    });
  }

  function llenarSelect() {
    const sel = $('#select-item');
    sel.replaceChildren(el('option', { value: '' }, 'Elige un ítem del catálogo'));
    items.forEach((x) => sel.append(el('option', { value: x.codigo },
      x.nombre + ' — ' + (x.costo_cop > 0 ? fmtCOP(x.costo_cop) : 'sin costo'))));
  }

  function mostrarPreview() {
    const x = items.find((i) => i.codigo === $('#select-item').value);
    const box = $('#item-preview');
    if (!x) { box.hidden = true; return; }
    box.hidden = false;
    box.textContent = 'Aprobador: ' + (APROBADORES[x.categoria] || 'Jefe directo (ficticio)') +
      ' · Respuesta estimada: ' + fmtHoras(x.tiempo_respuesta_horas) +
      ' · ' + (x.costo_cop > 0 ? 'Costo ficticio ' + fmtCOP(x.costo_cop) + ' (pago simulado)' : 'Sin costo');
  }

  document.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => {
    filtro = b.dataset.filter;
    document.querySelectorAll('.chip').forEach((c) => {
      const on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on));
    });
    pintarCatalogo();
  }));

  // ---------- Wizard ----------
  function paso(n) {
    $('#form-solicitud').hidden = n !== 1;
    $('#form-pago').hidden = n !== 2;
    $('#ticket-panel').hidden = n !== 3;
    [1, 2, 3].forEach((i) => {
      const li = $('#ws-' + i);
      li.classList.toggle('on', i === n);
      li.classList.toggle('ok', i < n);
    });
  }

  $('#select-item').addEventListener('change', mostrarPreview);

  $('#form-solicitud').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const datos = Object.fromEntries(new FormData(f));
    const err = $('#form-error');
    if (!datos.nombre.trim() || !datos.area || !datos.item || !datos.justificacion.trim()) {
      err.textContent = 'Completa los cuatro campos para continuar.';
      return;
    }
    err.textContent = '';
    const item = items.find((i) => i.codigo === datos.item);
    solicitud = {
      numero: 'AVAL-PRAC-' + Date.now().toString(36).toUpperCase().slice(-6),
      fecha: new Date(),
      nombre: datos.nombre.trim(),
      area: datos.area,
      justificacion: datos.justificacion.trim(),
      item,
      aprobador: APROBADORES[item.categoria] || 'Jefe directo (ficticio)',
      pago: null
    };
    if (item.costo_cop > 0) {
      $('#pay-amount').textContent = fmtCOP(item.costo_cop) + ' COP';
      paso(2);
    } else {
      generarComprobante();
    }
  });

  const tarjetaInput = $('input[name="tarjeta"]');
  tarjetaInput.addEventListener('input', () => {
    const d = tarjetaInput.value.replace(/\D/g, '').slice(0, 16);
    tarjetaInput.value = d.replace(/(\d{4})(?=\d)/g, '$1 ');
  });

  $('#pay-back').addEventListener('click', () => paso(1));

  $('#form-pago').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const num = f.tarjeta.value.replace(/\D/g, '');
    const err = $('#pay-error');
    if (num !== TEST_CARD) {
      err.textContent = 'Solo se acepta la tarjeta de prueba 4242 4242 4242 4242. No escribas datos de una tarjeta real.';
      f.tarjeta.value = '';
      return;
    }
    if (!f.titular.value.trim() || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.vence.value) || !/^\d{3}$/.test(f.cvv.value)) {
      err.textContent = 'Completa titular, vencimiento (MM/AA) y un CVV de 3 dígitos inventado.';
      return;
    }
    err.textContent = '';
    solicitud.pago = {
      referencia: 'SIM-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      tarjeta: 'Tarjeta de prueba •••• 4242',
      valor: solicitud.item.costo_cop
    };
    f.reset(); // no conservar nada de la "tarjeta"
    generarComprobante();
  });

  function filasComprobante() {
    const s = solicitud;
    const filas = [
      ['N.º de solicitud', s.numero],
      ['Fecha', s.fecha.toLocaleString('es-CO')],
      ['Solicitante', s.nombre + ' · ' + s.area],
      ['Ítem', s.item.codigo + ' · ' + s.item.nombre],
      ['Justificación', s.justificacion],
      ['Aprobador asignado', s.aprobador],
      ['Estado', 'Aprobado (simulación)'],
      ['Tiempo de respuesta', fmtHoras(s.item.tiempo_respuesta_horas)]
    ];
    if (s.pago) {
      filas.push(['Pago', fmtCOP(s.pago.valor) + ' COP · SIMULADO'],
        ['Medio', s.pago.tarjeta], ['Referencia', s.pago.referencia]);
    } else {
      filas.push(['Pago', 'No aplica (ítem sin costo)']);
    }
    return filas;
  }

  function generarComprobante() {
    const dl = $('#ticket-data');
    dl.replaceChildren();
    filasComprobante().forEach(([k, v]) => dl.append(el('dt', {}, k), el('dd', {}, v)));
    paso(3);
  }

  $('#download').addEventListener('click', () => {
    const filas = filasComprobante();
    const nombre = solicitud.numero + '.pdf';
    if (!(window.jspdf && window.jspdf.jsPDF)) {
      const txt = ['AVAL · COMPROBANTE FICTICIO (sitio de práctica SED)', '']
        .concat(filas.map(([k, v]) => k + ': ' + v), ['', 'Documento de práctica sin validez.']).join('\n');
      const a = el('a', { href: URL.createObjectURL(new Blob([txt], { type: 'text/plain' })), download: solicitud.numero + '.txt' });
      document.body.append(a); a.click(); a.remove();
      return;
    }
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a5' });
    const W = doc.internal.pageSize.getWidth();
    doc.setFillColor(0, 0, 0); doc.rect(0, 0, W, 10, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(8);
    doc.text('SITIO DE PRÁCTICA · DATOS FICTICIOS · PAGO SIMULADO', W / 2, 6.5, { align: 'center' });
    doc.setTextColor(225, 41, 34); doc.setFont('helvetica', 'bold'); doc.setFontSize(20);
    doc.text('SED', 12, 24);
    doc.setTextColor(0, 0, 0); doc.setFontSize(13);
    doc.text('AVAL · Comprobante de solicitud', 30, 24);
    doc.setDrawColor(225, 41, 34); doc.setLineWidth(0.8); doc.line(12, 28, W - 12, 28);
    let y = 38;
    doc.setFontSize(9.5);
    filas.forEach(([k, v]) => {
      doc.setFont('helvetica', 'normal'); doc.setTextColor(48, 48, 49); doc.text(k, 12, y);
      doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0);
      const lines = doc.splitTextToSize(String(v), W - 62);
      doc.text(lines, 50, y);
      y += 6.5 * lines.length + 1;
    });
    doc.setTextColor(225, 41, 34); doc.setFontSize(28); doc.setFont('helvetica', 'bold');
    doc.text('FICTICIO', W / 2, y + 14, { align: 'center' });
    doc.setTextColor(48, 48, 49); doc.setFontSize(7.5); doc.setFont('helvetica', 'normal');
    doc.text('Documento de práctica sin validez. Generado en el navegador; no se guardó en ningún sistema.', W / 2, 200, { align: 'center' });
    doc.text('SED International · TD&S · www.sed.international', W / 2, 204, { align: 'center' });
    doc.save(nombre);
  });

  $('#restart').addEventListener('click', () => {
    $('#form-solicitud').reset();
    $('#item-preview').hidden = true;
    solicitud = null;
    paso(1);
  });

  cargarCatalogo();
})();
