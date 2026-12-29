(function () {
  var input = document.getElementById('q');
  var panel = document.getElementById('search-panel');
  if (!input || !panel) return;

  var index = null;
  var loading = null;
  var timer = null;

  function load() {
    if (!loading) {
      loading = fetch('assets/search-index.json')
        .then(function (r) { return r.json(); })
        .then(function (d) { index = d; return d; })
        .catch(function () { index = []; return index; });
    }
    return loading;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function snippet(text, term) {
    var i = text.indexOf(term);
    if (i < 0) return text.slice(0, 60) + (text.length > 60 ? '…' : '');
    var start = Math.max(0, i - 22);
    var end = Math.min(text.length, i + term.length + 52);
    return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  }

  function render(results, term) {
    if (!results.length) {
      panel.innerHTML = '<div class="s-empty">没有找到「' + esc(term) + '」，换个词试试（如：五色、手形、禁忌、气机）</div>';
      panel.classList.add('open');
      return;
    }
    var html = '';
    for (var k = 0; k < results.length && k < 10; k++) {
      var it = results[k];
      html += '<a href="' + it.u + '">' +
        '<div class="s-title"><span class="s-chapter">' + esc(it.c) + '</span>' + esc(it.t) + '</div>' +
        '<div class="s-snip">' + esc(snippet(it.x, term)) + '</div></a>';
    }
    panel.innerHTML = html;
    panel.classList.add('open');
  }

  function doSearch() {
    var term = input.value.trim();
    if (!term) { panel.classList.remove('open'); return; }
    load().then(function (list) {
      var lower = term.toLowerCase();
      var results = list.filter(function (it) {
        return (it.t + ' ' + it.c + ' ' + it.x).toLowerCase().indexOf(lower) >= 0;
      });
      render(results, term);
    });
  }

  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(doSearch, 120);
  });

  input.addEventListener('focus', function () {
    if (input.value.trim()) doSearch();
  });

  document.addEventListener('click', function (e) {
    if (!panel.contains(e.target) && e.target !== input) panel.classList.remove('open');
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { panel.classList.remove('open'); input.blur(); }
  });
})();
