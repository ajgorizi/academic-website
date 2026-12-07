// 45 second audio summaries for the Research and Teaching pages.
// Voice: Kokoro-82M (Apache 2.0). Audio files live in assets/audio/.
(function(){
  var SUMMARIES = {
  "research": {
    "file": "./assets/audio/research-summary.mp3",
    "title": "My research in 45 seconds",
    "seconds": 46,
    "text": "I study how organizations and organizational actors manage their relationships with stakeholders during transformational changes, such as digital transformation and sustainability transitions. My dissertation looks at what follows when firms make commitments to three groups: their managers, local communities, and society. One paper asks how limits on shareholder power shape managers' identification with their firm. Another studies contracts between multinational resource companies and nearby communities. The third asks why firms join the United Nations Global Compact. Other papers look at local newspapers, geopolitical shocks, political risk, and artists who change genre."
  },
  "teaching": {
    "file": "./assets/audio/teaching-summary.mp3",
    "title": "My teaching in 45 seconds",
    "seconds": 45,
    "text": "I see teaching as a dual commitment. I want students to build intellectual curiosity, and the maturity to grow into well-rounded adults. My classes are built around dialogue, not passive listening, with group activities that invite every voice. I bring theory into practice by welcoming industry guest speakers, from trade councils to technology companies. I also use AI to prepare, finding fresh papers and news, designing group scenarios, and creating audio summaries, videos, and infographics for review. Above all, teaching is a reflective practice. I treat feedback as a dialogue, so students feel supported enough to take intellectual risks."
  }
};
  var m = location.pathname.match(/(research|teaching)(\.dc)?\.html$/);
  if (!m) return;
  var key = m[1], cfg = SUMMARIES[key];
  function fmt(t){ t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }

  function build(){
    var box = document.createElement('div'); box.className = 'fx-audio';
    box.innerHTML =
      '<button class="fx-play" type="button" aria-label="Play audio summary">' +
        '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
        '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>' +
      '</button>' +
      '<div class="fx-audio-main">' +
        '<div class="fx-audio-title"></div>' +
        '<div class="fx-audio-bar" role="slider" tabindex="0" aria-label="Audio position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>' +
        '<div class="fx-audio-meta"><span class="fx-time">0:00 / 0:46</span><span class="fx-note">AI voice (Kokoro-82M)</span></div>' +
      '</div>' +
      '<details class="fx-transcript"><summary>Read the transcript</summary><p></p></details>';
    box.querySelector('.fx-audio-title').textContent = cfg.title;
    box.querySelector('.fx-transcript p').textContent = cfg.text;

    var au = new Audio(); au.preload = 'none'; au.src = cfg.file;
    var btn = box.querySelector('.fx-play'), bar = box.querySelector('.fx-audio-bar'),
        fill = bar.querySelector('i'), tm = box.querySelector('.fx-time');

    function paint(){
      var d = au.duration || cfg.seconds, p = Math.min(1, au.currentTime / d);
      fill.style.transform = 'scaleX(' + p + ')';
      bar.setAttribute('aria-valuenow', Math.round(p * 100));
      tm.textContent = fmt(au.currentTime) + ' / ' + fmt(d);
    }
    btn.addEventListener('click', function(){
      if (au.paused){
        document.querySelectorAll('audio').forEach(function(a){ if (a !== au) a.pause(); });
        var p = au.play(); if (p && p.catch) p.catch(function(){ tm.textContent = 'Could not play audio'; });
      } else { au.pause(); }
    });
    au.addEventListener('play', function(){ box.classList.add('is-playing'); btn.setAttribute('aria-label', 'Pause audio summary'); if (window.gtag) gtag('event', 'audio_play', {summary: key}); });
    au.addEventListener('pause', function(){ box.classList.remove('is-playing'); btn.setAttribute('aria-label', 'Play audio summary'); });
    au.addEventListener('ended', function(){ au.currentTime = 0; paint(); });
    au.addEventListener('timeupdate', paint);
    au.addEventListener('loadedmetadata', paint);
    bar.addEventListener('click', function(e){
      var r = bar.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      if (au.duration) au.currentTime = p * au.duration;
    });
    bar.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight') au.currentTime = Math.min(au.duration || 0, au.currentTime + 5);
      if (e.key === 'ArrowLeft') au.currentTime = Math.max(0, au.currentTime - 5);
    });
    return box;
  }

  // The page is drawn by a script after load and can be redrawn, so keep the player
  // in one piece and put it back after the menu whenever it goes missing.
  var box = null;
  function place(){
    var nav = document.querySelector('.nav'); if (!nav) return;
    if (!box) box = build();
    if (box.previousElementSibling !== nav) nav.insertAdjacentElement('afterend', box);
  }
  function start(){
    place();
    new MutationObserver(place).observe(document.body, {childList: true, subtree: true});
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
