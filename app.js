(function(){
  "use strict";

  // mobile nav
  var toggle = document.querySelector('[data-nav-toggle]');
  var navlinks = document.querySelector('[data-navlinks]');
  toggle.addEventListener('click', function(){
    navlinks.classList.toggle('open');
  });
  document.querySelectorAll('[data-nav-link]').forEach(function(link){
    link.addEventListener('click', function(){ navlinks.classList.remove('open'); });
  });

  // active nav link + trace nodes setup
  var sections = Array.from(document.querySelectorAll('section[id], header[id]'));
  var navLinkMap = {};
  document.querySelectorAll('[data-nav-link]').forEach(function(l){
    navLinkMap[l.getAttribute('href').slice(1)] = l;
  });

  var traceNodesWrap = document.querySelector('[data-trace-nodes]');
  var nodeMap = {};
  sections.filter(function(s){ return s.id !== 'top'; }).forEach(function(s){
    var node = document.createElement('div');
    node.className = 'trace-node';
    traceNodesWrap.appendChild(node);
    nodeMap[s.id] = node;
  });

  function positionNodes(){
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    sections.forEach(function(s){
      if(s.id === 'top' || !nodeMap[s.id]) return;
      var pct = (s.offsetTop / docH) * 100;
      nodeMap[s.id].style.top = Math.min(pct, 97) + '%';
    });
  }

  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      var id = entry.target.id;
      if(entry.isIntersecting){
        Object.values(navLinkMap).forEach(function(l){ l.classList.remove('active'); });
        if(navLinkMap[id]) navLinkMap[id].classList.add('active');
        Object.values(nodeMap).forEach(function(n){ n.classList.remove('active'); });
        if(nodeMap[id]) nodeMap[id].classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(function(s){ observer.observe(s); });

  // reveal on scroll
  var revealObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){ entry.target.classList.add('in'); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(function(el){ revealObserver.observe(el); });

  // trace fill on scroll
  var fill = document.querySelector('[data-trace-fill]');
  function updateTrace(){
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    fill.style.height = Math.min(pct, 100) + '%';
  }
  window.addEventListener('scroll', updateTrace, { passive: true });
  window.addEventListener('resize', function(){ positionNodes(); updateTrace(); });
  positionNodes();
  updateTrace();

  // copy to clipboard
  var toast = document.querySelector('[data-toast]');
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var text = btn.getAttribute('data-copy');
      navigator.clipboard && navigator.clipboard.writeText(text).then(function(){
        toast.classList.add('show');
        setTimeout(function(){ toast.classList.remove('show'); }, 1600);
      });
    });
  });
})();
