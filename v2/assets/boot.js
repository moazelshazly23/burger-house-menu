(function(){
  var IMG=window.IMG||{};
  function swapImg(){
    var list=document.querySelectorAll('img[src^="img/"]');
    for(var i=0;i<list.length;i++){var im=list[i];var n=im.getAttribute('src').split('/').pop();if(IMG[n])im.src=IMG[n];}
    var ic=document.querySelector('link[rel="icon"]');
    if(ic&&IMG['logo.webp'])ic.href=IMG['logo.webp'];
  }
  function fixCss(){
    for(var i=0;i<document.styleSheets.length;i++){
      try{walk(document.styleSheets[i].cssRules);}catch(e){}
    }
    function walk(rules){
      for(var j=0;j<rules.length;j++){
        var r=rules[j];
        if(r.style){
          var bi=r.style.backgroundImage;
          if(bi&&bi.indexOf('img/')>-1){
            var out=bi.replace(/url\(["']?[^"')]*img\/([^"')]+)["']?\)/g,function(m,n){return IMG[n]?'url("'+IMG[n]+'")':m;});
            if(out!==bi)r.style.setProperty('background-image',out);
          }
        }
        if(r.cssRules)walk(r.cssRules);
      }
    }
  }
  function run(){fixCss();swapImg();}
  run();
  new MutationObserver(swapImg).observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('load',run);
})();
