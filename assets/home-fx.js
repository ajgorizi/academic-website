// Extra motion for the home page only: animated name, rotating research topics,
// count-up numbers and gentle photo parallax. Calm on purpose.
// The page is drawn by a script and can be redrawn, so everything here is
// idempotent: ensure() puts back whatever is missing.
(function(){
  if (!/(\/|index\.html|index\.dc\.html)$/.test(location.pathname) || /\/hello\//.test(location.pathname)) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var topics = ['digital transformation', 'sustainability', 'how industries change', 'organizations and institutions', 'what firms promise, and what follows'];
  var idx = 0, ticking = false, counted = false;

  var co = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if (!e.isIntersecting) return;
      co.unobserve(e.target); counted = true;
      e.target.classList.add('in');
      e.target.querySelectorAll('b[data-n]').forEach(function(b){
        var end = +b.dataset.n, suf = b.dataset.s || '', start = end > 1000 ? end - 30 : 0, t0 = null;
        if (reduce){ b.textContent = end + suf; return; }
        (function step(t){ if (!t0) t0 = t; var k = Math.min((t - t0) / 1500, 1), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))); b.textContent = v + (k === 1 ? suf : ''); if (k < 1) requestAnimationFrame(step); })(performance.now());
      });
    });
  }, {threshold: .5});

  function ensure(){
    var h1 = document.querySelector('h1');
    if (!h1) return;
    var hero = h1.closest('section'); if (!hero) return;

    if (!h1.classList.contains('fx-name')) h1.classList.add('fx-name');

    if (!document.querySelector('.fx-roles')){
      var p = document.createElement('p'); p.className = 'fx-roles';
      p.innerHTML = '<span class="fx-roles-lead">I study</span> <span class="fx-rot in"></span>';
      p.querySelector('.fx-rot').textContent = topics[idx % topics.length];
      h1.insertAdjacentElement('afterend', p);
    }

    var stats = document.querySelector('.fx-stats');
    if (!stats){
      stats = document.createElement('div'); stats.className = 'fx-stats';
      stats.innerHTML =
        '<div><b data-n="30" data-s="+">0</b><span>conference presentations</span></div>' +
        '<div><b data-n="7">0</b><span>publications</span></div>' +
        '<div><b data-n="274">0</b><span>Google Scholar citations</span><em>as of Dec 2026</em></div>' +
        '<div><b data-n="4">0</b><span>h-index</span><em>Google Scholar</em></div>' +
        '<div><b>PhD</b><span>in progress</span></div>';
      if (counted){ stats.classList.add('in'); stats.querySelectorAll('b[data-n]').forEach(function(b){ b.textContent = b.dataset.n + (b.dataset.s || ''); }); }
      else co.observe(stats);
    }
    if (stats.previousElementSibling !== hero) hero.insertAdjacentElement('afterend', stats);

    var listen = document.querySelector('.fx-listen');
    if (!listen){
      listen = document.createElement('div'); listen.className = 'fx-listen';
      listen.innerHTML = '<span>Short on time?</span><a href="./research.dc.html">&#9654; Hear my research in 45 seconds</a><a href="./teaching.dc.html">&#9654; Hear my teaching in 45 seconds</a>';
    }
    if (listen.previousElementSibling !== stats) stats.insertAdjacentElement('afterend', listen);

    if (!reduce && matchMedia('(pointer:fine)').matches){
      document.querySelectorAll('.responsive-grid img:not([data-tilt])').forEach(function(im){
        im.setAttribute('data-tilt', '1');
        im.addEventListener('pointermove', function(e){
          var r = im.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          im.style.transform = 'perspective(800px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 6) + 'deg) scale(1.02)';
        });
        im.addEventListener('pointerleave', function(){ im.style.transform = ''; });
      });
    }
  }

  function parallax(){
    document.querySelectorAll('.responsive-grid img').forEach(function(im){
      var r = im.getBoundingClientRect(), c = r.top + r.height / 2 - innerHeight / 2;
      im.style.translate = '0 ' + Math.max(-28, Math.min(28, c * -0.06)).toFixed(1) + 'px';
    });
    ticking = false;
  }

  function start(){
    ensure();
    new MutationObserver(ensure).observe(document.body, {childList: true, subtree: true});
    if (!reduce){
      setInterval(function(){
        var rot = document.querySelector('.fx-rot'); if (!rot) return;
        rot.classList.remove('in');
        setTimeout(function(){ idx++; var r2 = document.querySelector('.fx-rot'); if (!r2) return; r2.textContent = topics[idx % topics.length]; r2.classList.add('in'); }, 350);
      }, 3200);
      addEventListener('scroll', function(){ if (!ticking){ ticking = true; requestAnimationFrame(parallax); } }, {passive: true});
      parallax();
    }
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
