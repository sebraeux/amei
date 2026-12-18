/*
 * AMEI · runtime estático das telas do protótipo.
 * Lê o modelo (<script type="text/x-dc-template">) e a lógica
 * (<script type="text/x-dc" data-dc-script>) de cada página e monta a tela com React,
 * sem depender do canvas do Claude. Gerado por gerar-site-estatico.py.
 */
(function () {
  'use strict';
  var R = window.React, RD = window.ReactDOM, h = R.createElement;

  // ---------- expressões dos {{ }} ----------
  var IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*/, NUM = /^-?\d+(\.\d+)?$/;
  function balanced(t) { var n = 0; for (var i = 0; i < t.length - 1; i++) { if (t[i] === '(') n++; else if (t[i] === ')') { n--; if (n === 0) return false; } } return true; }
  function findEq(t) {
    var n = 0;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (c === '[' || c === '(') n++; else if (c === ']' || c === ')') n--;
      else if (n === 0 && (c === '=' || c === '!') && t[i + 1] === '=') {
        if ((i > 0 && (t[i - 1] === '=' || t[i - 1] === '!')) || !t.slice(0, i).trim()) continue;
        return { index: i, op: t[i + 2] === '=' ? c + '==' : c + '=' };
      }
    }
    return null;
  }
  function lookup(scope, t) {
    var m = t.match(IDENT); if (!m) return undefined;
    var v = scope == null ? undefined : scope[m[0]], i = m[0].length;
    while (i < t.length) {
      if (t[i] === '.') {
        var s = t.slice(i + 1).match(IDENT) || t.slice(i + 1).match(/^\d+/); if (!s) return undefined;
        v = v == null ? undefined : v[s[0]]; i += 1 + s[0].length;
      } else if (t[i] === '[') {
        var d = 1, j = i + 1;
        for (; j < t.length && d > 0; j++) { if (t[j] === '[') d++; else if (t[j] === ']') { d--; if (d === 0) break; } }
        if (d !== 0) return undefined;
        var k = evalExpr(scope, t.slice(i + 1, j)); v = v == null ? undefined : v[k]; i = j + 1;
      } else return undefined;
    }
    return v;
  }
  function evalExpr(scope, src) {
    var t = String(src).trim(); if (!t) return undefined;
    if (t[0] === '(' && t[t.length - 1] === ')' && balanced(t)) return evalExpr(scope, t.slice(1, -1));
    var q = findEq(t);
    if (q) {
      var a = evalExpr(scope, t.slice(0, q.index)), b = evalExpr(scope, t.slice(q.index + q.op.length));
      switch (q.op) { case '===': return a === b; case '!==': return a !== b; case '==': return a == b; default: return a != b; }
    }
    if (t[0] === '!') return !evalExpr(scope, t.slice(1));
    if (t === 'true') return true; if (t === 'false') return false; if (t === 'null') return null; if (t === 'undefined') return undefined;
    if (NUM.test(t)) return Number(t);
    if (t.length >= 2 && (t[0] === '"' || t[0] === "'") && t[t.length - 1] === t[0]) return t.slice(1, -1);
    return lookup(scope, t);
  }
  var HOLE = /\{\{([\s\S]+?)\}\}/g, ONLY = /^\s*\{\{([\s\S]+?)\}\}\s*$/;
  function compileAttr(v) {
    if (v.indexOf('{{') < 0) return function () { return v; };
    var only = v.match(ONLY);
    if (only && v.split(HOLE).length === 3) { var e = only[1]; return function (s) { return evalExpr(s, e); }; }
    var parts = v.split(HOLE);
    return function (s) { return parts.map(function (p, i) { if (!(i & 1)) return p; var r = evalExpr(s, p); return r == null ? '' : r; }).join(''); };
  }

  // ---------- atributos ----------
  var EVENTS = { onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onsubmit: 'onSubmit', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp', onkeypress: 'onKeyPress', onmousedown: 'onMouseDown', onmouseup: 'onMouseUp', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onfocus: 'onFocus', onblur: 'onBlur', ondoubleclick: 'onDoubleClick', oncontextmenu: 'onContextMenu', onmousemove: 'onMouseMove', onmouseover: 'onMouseOver', onmouseout: 'onMouseOut', onpointerdown: 'onPointerDown', onpointerup: 'onPointerUp', onpointermove: 'onPointerMove', onpointerenter: 'onPointerEnter', onpointerleave: 'onPointerLeave', onpointercancel: 'onPointerCancel', onpointerover: 'onPointerOver', onpointerout: 'onPointerOut', ongotpointercapture: 'onGotPointerCapture', onlostpointercapture: 'onLostPointerCapture', ontouchstart: 'onTouchStart', ontouchend: 'onTouchEnd', ontouchmove: 'onTouchMove', ontouchcancel: 'onTouchCancel', ondragstart: 'onDragStart', ondragend: 'onDragEnd', ondragenter: 'onDragEnter', ondragleave: 'onDragLeave', ondragover: 'onDragOver', ondrop: 'onDrop', onanimationstart: 'onAnimationStart', onanimationend: 'onAnimationEnd', onanimationiteration: 'onAnimationIteration', ontransitionend: 'onTransitionEnd', onscroll: 'onScroll', onwheel: 'onWheel', onload: 'onLoad', onerror: 'onError', ontoggle: 'onToggle', onpaste: 'onPaste' };
  var BOOL = {};
  'allowFullScreen async autoFocus autoPlay checked controls default defer disabled formNoValidate hidden itemScope loop multiple muted noModule noValidate open playsInline readOnly required reversed scoped seamless selected'.split(' ').forEach(function (n) { BOOL[n.toLowerCase()] = n; });
  var CAMEL = 'sc-camel-';
  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }
  var XLINK = { 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', 'xml:lang': 'xmlLang' };
  function compileProps(el) {
    var out = [], svg = el.namespaceURI !== 'http://www.w3.org/1999/xhtml';
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i], n = a.name, v = a.value;
      if (/^hint-/.test(n) || n === 'data-dc-tpl') continue;
      if (n.indexOf(CAMEL) === 0) n = camel(n.slice(CAMEL.length));
      if (n === 'class') n = 'className';
      else if (n === 'for') n = 'htmlFor';
      else if (svg && XLINK[n]) n = XLINK[n];
      else if (/^on/i.test(n) && n.length > 2) n = EVENTS[n.toLowerCase()] || ('on' + n[2].toUpperCase() + n.slice(3));
      else if (n === 'checked' && el.localName === 'input' && v.indexOf('{{') < 0) { out.push(['defaultChecked', function () { return true; }]); continue; }
      else if (v === '' && BOOL[n.toLowerCase()]) { out.push([BOOL[n.toLowerCase()], function () { return true; }]); continue; }
      else if ((n === 'value') && v.indexOf('{{') < 0 && /^(input|select|textarea)$/.test(el.localName)) { out.push(['defaultValue', compileAttr(v)]); continue; }
      out.push([n, compileAttr(v)]);
    }
    return out;
  }
  function styleObj(s) {
    var o = {};
    s.split(';').forEach(function (d) { var i = d.indexOf(':'); if (i < 0) return; var k = d.slice(0, i).trim(); if (!k) return; var v = d.slice(i + 1).trim(); if (v === '') return; o[k.indexOf('--') === 0 ? k : camel(k)] = v; });
    return o;
  }

  // ---------- modelo -> funções de render ----------
  var INLINE = {}; 'a abbr b bdi bdo br cite code del dfn em i ins kbd mark q s samp small span strike strong sub sup u var wbr'.split(' ').forEach(function (t) { INLINE[t] = 1; });
  var BLOCK = {}; 'address article aside blockquote dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol option p pre section style summary table tbody td tfoot th thead tr ul'.split(' ').forEach(function (t) { BLOCK[t] = 1; });
  var RAW = { 'sc-raw-select': 'select', 'sc-raw-table': 'table', 'sc-raw-tbody': 'tbody', 'sc-raw-thead': 'thead', 'sc-raw-tfoot': 'tfoot', 'sc-raw-tr': 'tr', 'sc-raw-td': 'td', 'sc-raw-th': 'th', 'sc-raw-caption': 'caption', 'sc-raw-colgroup': 'colgroup', 'sc-raw-col': 'col' };
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };

  function isWs(x) { return typeof x === 'string' && /^[ \t\n\r\f]*$/.test(x); }
  function flat(list, out) { list.forEach(function (x) { if (x == null || typeof x === 'boolean' || x === '') return; if (Array.isArray(x)) flat(x, out); else out.push(x); }); return out; }
  // Mesma regra do canvas para espaços em branco entre elementos
  function tidy(kids) {
    var all = flat(kids, []), real = all.filter(function (x) { return !isWs(x); });
    function inl(x) { return !R.isValidElement(x) || x.type === R.Fragment || typeof x.type !== 'string' || !BLOCK[x.type]; }
    if (real.length < 2) return real.every(inl) ? all.filter(function (x) { return !isWs(x) || x.indexOf('\n') < 0; }) : real;
    if (real.some(inl)) return all;
    var a = all.indexOf(real[0]), b = all.lastIndexOf(real[real.length - 1]);
    return all.filter(function (x, i) { return !isWs(x) || (i > a && i < b && x.indexOf('\n') < 0); });
  }

  function compileNodes(parent) {
    var out = [];
    for (var c = parent.firstChild; c; c = c.nextSibling) { var f = compileNode(c); if (f) out.push(f); }
    return out;
  }
  function run(fns, scope) { return fns.map(function (f, i) { return f(scope, i); }); }
  function compileNode(node) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      if (t.indexOf('{{') < 0) { if (t.trim() || t.indexOf(' ') >= 0) return function () { return t; }; return null; }
      var parts = t.split(HOLE), svg = node.parentNode && node.parentNode.namespaceURI === 'http://www.w3.org/2000/svg';
      return function (s, key) {
        return h(R.Fragment, { key: key }, parts.map(function (p, i) {
          if (!(i & 1)) return p;
          var d = evalExpr(s, p);
          if (d == null || typeof d === 'boolean') return null;
          if (R.isValidElement(d) || Array.isArray(d)) return h(R.Fragment, { key: i }, d);
          return h(svg ? 'tspan' : 'span', { key: i, className: 'sc-interp' }, String(d));
        }));
      };
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    if (tag === 'sc-if') {
      var cond = compileAttr(node.getAttribute('value') || ''), kidsIf = compileNodes(node);
      return function (s, key) { return cond(s) ? h(R.Fragment, { key: key }, run(kidsIf, s)) : null; };
    }
    if (tag === 'sc-for') {
      var list = compileAttr(node.getAttribute('list') || ''), as = node.getAttribute('as') || 'item', kidsFor = compileNodes(node);
      return function (s, key) {
        var l = list(s); if (!Array.isArray(l)) l = [];
        return h(R.Fragment, { key: key }, l.map(function (it, i) {
          var sc = Object.assign({}, s); sc[as] = it; sc.$index = i;
          return h(R.Fragment, { key: i }, run(kidsFor, sc));
        }));
      };
    }
    var real = RAW[tag] || tag, props = compileProps(node);
    var textareaParts = real === 'textarea' && node.textContent.indexOf('{{') >= 0 ? node.textContent.split(HOLE) : null;
    var kids = (VOID[real] || real === 'textarea') ? [] : compileNodes(node);
    var rawText = (real === 'style' || real === 'script') ? node.textContent : null;
    return function (s, key) {
      var p = { key: key };
      for (var i = 0; i < props.length; i++) {
        var n = props[i][0], v = props[i][1](s);
        if (n === 'style' && typeof v === 'string') v = styleObj(v);
        if ((n === 'value' || n === 'checked') && v === undefined) v = n === 'checked' ? false : '';
        if (n === 'ref' && typeof v !== 'function' && (v == null || typeof v !== 'object')) continue;
        if (/^on[A-Z]/.test(n) && typeof v !== 'function') continue;
        p[n] = v;
      }
      if (textareaParts && !('value' in p)) p.defaultValue = textareaParts.map(function (x, i) { return i & 1 ? evalExpr(s, x) : x; }).map(function (x) { return x == null || typeof x === 'boolean' ? '' : String(x); }).join('');
      if (rawText != null) return h(real, p, rawText);
      var ch = tidy(run(kids, s));
      return ch.length ? h.apply(null, [real, p].concat(ch)) : h(real, p);
    };
  }

  // Prepara o texto do modelo como o canvas: preserva camelCase e protege select/table do parser
  var TAGRE = /(<!--[\s\S]*?-->)|(<(script|style|textarea|title)(?=[\s/>])(?:=\s*"[^"]*"|=\s*'[^']*'|=(?!\s*["'])|[^>=])*>)([\s\S]*?<\/\3[^>]*>)|<[a-zA-Z][^\s/>]*(?=[\s/>])(?:=\s*"[^"]*"|=\s*'[^']*'|=(?!\s*["'])|[^>=])*>/gi;
  var ATTRRE = /=\s*"[^"]*"|=\s*'[^']*'|(\s)([a-z]+[A-Z][A-Za-z0-9]*)(?=\s*=)/g;
  function prep(src) {
    var fix = function (t) { return t.replace(ATTRRE, function (m, sp, name) { return name === undefined ? m : sp + CAMEL + name.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }); }); };
    src = src.replace(TAGRE, function (m, com, open, _t, rest) { return com !== undefined ? m : open ? fix(open) + rest : fix(m); });
    ['select', 'table', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th', 'caption'].forEach(function (t) { src = src.replace(new RegExp('(</?)' + t + '(?=[\\s>])', 'gi'), '$1sc-raw-' + t); });
    return src;
  }

  // ---------- lógica ----------
  function makeBase(tpl) {
    return class DCLogic extends R.Component {
      renderVals() { return {}; }
      render() {
        var vals = Object.assign({}, this.props, this.renderVals() || {});
        return h('div', { className: 'sc-host' }, tidy(run(tpl, vals)));
      }
    };
  }

  function boot() {
    var tplEl = document.getElementById('dc-template');
    var logicEl = document.querySelector('script[data-dc-script]');
    var t = document.createElement('template');
    t.innerHTML = prep(tplEl.textContent);
    var tpl = compileNodes(t.content);
    var DCLogic = makeBase(tpl);
    var props = {};
    try {
      var meta = JSON.parse(logicEl.getAttribute('data-props') || '{}');
      Object.keys(meta).forEach(function (k) { if (k[0] !== '$' && meta[k] && 'default' in meta[k]) props[k] = meta[k].default; });
    } catch (e) {}
    var Comp = new Function('DCLogic', 'React', logicEl.textContent + '\n;return Component;')(DCLogic, R);
    var root = document.getElementById('dc-root');
    RD.createRoot(root).render(h(Comp, props));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
