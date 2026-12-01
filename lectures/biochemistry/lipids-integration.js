/* Lipids resources are isolated from the other chapters' animation engines. */
let lipidsResource = 'interactive';
function notifyLipidsActive(active) {
  document.getElementById('lipids-interactive-frame')?.contentWindow?.postMessage({type:'lipids-active',active:active && lipidsResource === 'interactive'},location.origin);
}
function setLipidsResource(resource) {
  lipidsResource = resource === 'notes' ? 'notes' : 'interactive';
  for (const kind of ['interactive','notes']) {
    const frame=document.getElementById(kind === 'notes' ? 'lipids-reading-frame' : 'lipids-interactive-frame');
    const selected=kind === lipidsResource;
    frame.hidden=!selected;
    if (selected && !frame.getAttribute('src')) {
      frame.addEventListener('load',()=>notifyLipidsActive(activeModule === 'lipids'));
      frame.src=frame.dataset.src;
    }
    document.getElementById('lipids-'+kind+'-tab').setAttribute('aria-pressed',String(selected));
  }
  document.getElementById('lipids-full-page').href='lipids/'+lipidsResource+'.html';
  notifyLipidsActive(activeModule === 'lipids');
}
function renderLipidsNotes() {
  document.getElementById('drawer-module-tag').textContent='Chapter 6 · Supplied lecture notes';
  document.getElementById('drawer-module-title').textContent='Lipids: Fuel, Membranes & Messengers';
  const container=document.getElementById('lecture-content-scroll');
  container.innerHTML='<p class="lipid-reading-link"><a href="lipids/notes.html" target="_blank" rel="noopener">Open complete notes and print / save PDF</a></p><iframe id="lipids-drawer-notes" title="Lipids lecture notes alongside the interactive lesson" src="lipids/notes.html"></iframe>';
}
function readLipidsNotes() {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { noteStatus('Read-aloud is unavailable in this browser.');return; }
  const article=document.getElementById('lipids-drawer-notes')?.contentDocument?.getElementById('lecture-article');
  if(!article) { noteStatus('Please wait for the Lipids notes to load.');return; }
  stopNarration();
  const chunks=article.innerText.match(/[^.!?]+[.!?]+\s*|[^.!?]+$/g)||[article.innerText];
  const token=narrationToken;
  function next() {
    if(token!==narrationToken)return;
    if(!chunks.length){stopNarration('Reading complete.');return;}
    activeNarration=new SpeechSynthesisUtterance(chunks.shift());activeNarration.lang='en-US';activeNarration.rate=.92;
    activeNarration.onend=next;activeNarration.onerror=()=>{if(token===narrationToken)stopNarration('Read-aloud stopped.');};
    noteStatus('Reading the supplied Lipids lecture notes.');syncMusic();speechSynthesis.speak(activeNarration);
  }
  next();
}
