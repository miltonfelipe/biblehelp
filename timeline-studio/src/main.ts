import css from './styles.css?inline';
import { ctx, subscribe } from './state';
import { mountExplorer, mountSettings, updateExplorer, updateSettings } from './ui/explorer';
import { mountBottom, mountInspector, updateBottom, updateInspector } from './ui/panels';
import { SHELL, mountShell, updateShell } from './ui/shell';
import { mountTimeline, updateTimeline } from './ui/timeline';
import { mountCompare, mountTable, updateAbout, updateCompare, updateTable } from './ui/views';

const style = document.createElement('style');
style.textContent = css;
document.head.appendChild(style);

const root = document.getElementById('app')!;
root.innerHTML = SHELL;

mountShell();
mountExplorer();
mountSettings();
mountTimeline();
mountCompare();
mountTable();
mountInspector();
mountBottom();

function render() {
  const x = ctx();
  updateShell(x);
  if (x.s.side === 'explorer') updateExplorer(x);
  if (x.s.side === 'settings') updateSettings(x);
  if (x.s.tab === 'timeline') updateTimeline(x);
  if (x.s.tab === 'compare') updateCompare(x);
  if (x.s.tab === 'table') updateTable(x);
  if (x.s.tab === 'about') updateAbout(x);
  if (x.s.inspector) updateInspector(x);
  if (x.s.bottom) updateBottom(x);
}

subscribe(render);
render();

let resizeTimer = 0;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(render, 120); });
// The chart width follows its pane, which also changes when panels are dragged or toggled.
new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = window.setTimeout(render, 60); }).observe(document.querySelector('.editor')!);
