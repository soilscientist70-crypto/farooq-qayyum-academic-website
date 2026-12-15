// Keep the supplied lecture and existing molecular models independently usable.
let nucleicResource = 'lecture';
const previousNucleicView = showAnimationView;
function setNucleicResource(resource) {
  nucleicResource = resource;
  stopNarration();
  showAnimationView();
}
showAnimationView = function (topic) {
  previousNucleicView(topic);
  let panel = document.getElementById('nucleic-resource-panel');
  if (!panel) {
    panel = document.createElement('section');
    panel.id = 'nucleic-resource-panel';
    panel.setAttribute('aria-label', 'Nucleic acids resources');
    panel.style.cssText = 'position:absolute;inset:0;z-index:44;background:#05080d;display:none;flex-direction:column';
    panel.innerHTML = '<nav class="lipids-resource-tabs" aria-label="Nucleic acids resources"><button type="button" data-nucleic="lecture" onclick="setNucleicResource(\'lecture\')">Interactive lecture &amp; quiz</button><button type="button" data-nucleic="models" onclick="setNucleicResource(\'models\')">Existing 2D / 3D models</button><a href="nucleic-acids/interactive.html" target="_blank" rel="noopener">Open lecture full page ↗</a></nav><iframe title="DNA, RNA and Nucleic Acids: interactive lecture and quiz" style="width:100%;flex:1;border:0;min-height:0"></iframe>';
    document.getElementById('stage-area').append(panel);
  }
  if (activeModule !== 'dna') { panel.style.display = 'none'; return; }
  const lecture = nucleicResource === 'lecture';
  panel.style.display = 'flex';
  panel.style.bottom = lecture ? '0' : 'auto';
  const frame = panel.querySelector('iframe');
  frame.style.display = lecture ? 'block' : 'none';
  if (lecture && !frame.getAttribute('src')) frame.src = 'nucleic-acids/interactive.html';
  panel.querySelectorAll('[data-nucleic]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.nucleic === nucleicResource)));
  document.getElementById('animation-view-options').classList.toggle('hidden', lecture);
};