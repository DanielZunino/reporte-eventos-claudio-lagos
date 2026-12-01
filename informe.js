/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#9d191d', az2: '#b34b4f', na: '#3e4e64', na2: '#364558', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#f7eded';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'TRANSPORTES CLAUDIO LAGOS';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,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f0Jl/JaWlmXLlq1fv37t2rUf+9jHfDyYENLR0fHII49gp6cQwnO9v/zlLxdccMHq1avRoIeHh5FiTwhpbW3961//umnTpk2bNt16662+0j0eU6ZM+eY3v7l7925fUJlzPjAw8Nxzz11++eUwNufhgJR/vCwPP/wwTpaQUl533XV+Rjjx+eecc85DDz3U1dWVz+dxbA/nfGRk5Pnnnz/33HMRL8cRsZidf/azn922bZvP9BgeHl6/fv3GjRvXrl27bdu2p556qqmpydcdveiii373u9/19vbiBcd/+/v7f/7zn7/lLW+BMXI2Jru1tbV33nnnrl27LMvCZ+ZyuR07dnziE5/wsYF/VoNGue9Pf/rTKPHtud6mTZvq6+vfgEGjoXziE5/AtYHWVim0hZd40aJFlFK8bR/72MfwObZtf+Mb36i09YULF+JdF0I8+uij2C4FAM3NzatWrbIsy78Z/jsPDw/j793d3Y2NjWjQc+bM4ZzjKT399NMooox1otNPP33Lli3+7ccDxxHh1bjlllsCgQCq8R6+QR/wyVdccUU6nfavg6+2iC90HOfiiy/2b4dhGN/61rf8cK67u3tkZMRzPf88PdczTXPhwoV4dz784Q+jjqg/AcxnL0kpBwcHzzvvPERmVFWNxWJ//OMf8U++pC++56ZNm3AO0+HLKSknYLzBOZ8zZw4myIZh7NixY2Bg4IBTww4HLbnggguYwlKp1LZt2zZu3JjNZnVdv+KKK3CeZH19/Yc//OGbbrqpVCrhbApUycCwDy8lpmJYf8Yr7r85pfTzn//8/HnzTctEYf3h4WEAqEpU1dbWUkq5xymjPhMNxpSnDcMAAcVi0XVdXdeLxWJTU9P3v//9adOmYcP2hg0bnnnmGSHE2WefvXjx4nw+Tyn90pe+tGbNmqeffhrt5mjy2gsuuCCRSBQKhYGBgddee21oaMgwjKVLl86YMaNQKEQikU984hPPPfccCpu/9a1v/cQnPuF5HiX0/z70f++8805N026//fZrr70WE5Lh4eHBwcFUKiWlvPjii++//34U6CiXy88///y6devC4fCll17a0tKCM+++973vnXfeeTjg+eKLL37HO95RLBaDgeDq1atfffVVIcTUqVPPO++8N6Eh4LgfONPk8ccfR5/EOb/vvvvwQTwqUdVDeGjE7yilt91229NPP/3Od74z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1qxZszAgURQFT2ny5MmIZkopu7q6EKfHENm27Weeeeavf/3r/Pnzv/jFL15y8SU4yvaSSy555plnDl+h5kRMCnVd37Jly8svvyylDIfCQor3v//9H/3oR4vFoi/1hyIsn/vc5z75yU9iTZhzzpRR5430GiFEY2MjZTQUCnHO169fj3gCADQ2NvoJjb+KXNfNZDI+enjeeedh7R1LHl/84hd9L+gH66tXr/ZRl6uvvrqxsdF1vXKhXF1bfd+9982aNctxHX8K9+gVJxSJRpILzoWqqqZpVtaEm5qaFi9ejPMIUTf6ne98J5Z1PM9buXIlFoQPIatV2bI1LplGvxiPx/2a/GuvvTaahXMuhMDLIrhA6M3zvJaWljPOOAN9ZGdn5913333VVVddfvnlH//4x3/xi1+g0jNuYrqu//3vf8dAxXGcpUuXImUF/xoMBq+//nrkDGJzDa6iefPm4RaKbmLNmjW333674zqaqrmui2Hb64ZYJzSXAy/HXXfdddZZZ8ViMcd0DMO4++67L7zwwr/+9a/FYlHTtJkzZy5dunTatGkrV6687777XNdVFdUPSREq8jwvnU4TQgQXlND3vve9r7766tDQEFpnZfjoHwMDA36ZeuHChY8++uhPf/rT5ubmj3/84/V19ePCdEzks9lsKBRyHGf69Om/+93vfvCjBwDggzd/8NRFiylQdWwBUDaKbaB/klICCCkFek3TNJ977rkFCxZgLvu1r32tXC7j1OuzzjrrjjvuwEjMMIxHHnkkm82iTP/rXsnbbrvtox/9aGV+0tPTc9NNN+VyOQx2CSHvfe97n3rqqV27ds2YMePWW2+94K0XoG1hrIUKuZ7nSSGBwp133nndddeVy+VoNJrNZteuXWtZ1vPPP/+Xv/wFF8CePXtWrlx5zjnnmKbZ0dHxne9855Zbbunp6QmHw9dee+21116Lb57L5R599FF0Irfffvupp5561113PfXUU3v27InH4+95z3sopVxwTdOwceF4j/N6k45PfvKTCPKjZiHaa2V1tFwuP/nkkzi78vLLL5dS4uze+++/H7f7adOmDQ4OSilxNtTu3btffvllLKlg4cZxnL1799bU1Pi0uF//+tf4JywNFAoF3Bb7+/u3bduGCkYPPfSQDwJ8+9vf9gsrUkouuZTC4baUsqe3K1/IWla5t6+7pqaKUCAU5s+f6zlWIZfxHOvZp/+KcW0wGKyvr1+zZg2WfDGYWb9+/fr163FORalUsm37D3/4Az3I4aNsDz/8MM4NchwHrx5uVr6AxpQpU5LJZG9vL1ImHMfp7e39+9//3t/fL4SwHbNUyjuOk06np02bhjfilltuwY4BPDdfcAMPy7J++tOfRiIRvCZXXXUVFpWw+t3T0/PKK69s374dWS7YfPCxj33MZzE88sgjeE937969cuXKzZs3FwqFbDbLOR8aGpo1axYWkuDwGghOaIOmlF577bU7duzwWQHIcPdcDy9BuVz+6Ec/irfzne98p3+V7777boSEkcthmmblzus4zqpVq26//Xa8N4ODgxgfo2UsXry4s7OzkuGApb6rrrrqhz/8IT74m9/8BgBisRiltK6u7sknn9zHQJAe/vuTh35y0wdvdFzL8+xsNt3YWK9piqYpi059i/BcKYWUYtkzT2OEEI1Gg8HgokWLsMxWyWrwyRU///nPa2pqDmbQ/pTYBx980C8qVUof+ceMGTMA4Mp3XTk0NOTzRvDf3t7eO+74Qjo94nl2Nptta2tDKzn77LOHhobw+mez2cHBQdzKfPoK5/zWW2+Fsc6a6667rqurC98WsSY0cSllNpv93Oc+h2UmXAC33HILrsBKzRrHcYaHh2+66SZ8DpZmDsegT2htu3A4/Itf/GLdunWXXnrpkiVLpkyZglC867obN27cvn37r3/9a2SQ2ra9Zs2qL3/5y7FYzLbtv/zlLwDAqKqr8t7v3Ltnz54bb7xx4cKFgUBgaGho2bJl99xzTyqVkpLU19Xv2bsnncr6n7hmzZp3vetdH/nIRy644IJQKFQoFP7+97/fddddmzZtKuRLuWwhENT/+tcnERbUdT2Xy73rXe/6r//6r6uuuqqlpYWqdPXq1Y/88pcP/exnjfX1995zLyFkx44d6UwaJ5Js3Ljxtttua25ullI+++wzGCChQ129evWVV175//1//9+55547edKUZDIJRCCp7beP/fa3v/vtISBFzMmklPfff38+nz/YJU2n0729vbqu/+7x32bz6Zs/+OFFixZFIpFisfjUU0/96Ec/WrVqlQQei0S7OnuK+QKRsqml5Wc/+xliL6+99tpHP/rRwcFBXderqqpuuOGGj370o4jzXHfddd/73vewaPrzn/987dq1H/jABxYuXIhuHpGrnTt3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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#f7eded', 'ANTES', p.a], [C.na, '#ecedef', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#ecedef'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#f7eded'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#f7eded']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
