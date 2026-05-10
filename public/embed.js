(function(){
  // Simple embeddable widget: drops a small button that opens the auditor landing page in a new tab
  function initEmbed(rootId, opts){
    var root = document.getElementById(rootId);
    if(!root) return;
    var btn = document.createElement('button');
    btn.innerText = opts && opts.buttonText ? opts.buttonText : 'Audit AI Spend';
    btn.style.padding = '10px 14px';
    btn.style.background = '#111827';
    btn.style.color = '#fff';
    btn.style.border = 'none';
    btn.style.borderRadius = '8px';
    btn.style.cursor = 'pointer';
    btn.onclick = function(){
      var url = (opts && opts.target) || window.location.origin + '/';
      window.open(url, '_blank');
    };
    root.appendChild(btn);
  }
  window.AICostAuditor = { init: initEmbed };
})();
