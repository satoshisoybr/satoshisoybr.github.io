'use strict';

// Capture the report already rendered by the application. No extra data request
// and no automatic printing: the document reflects the user's current choices.
(() => {
  function cleanClone(source) {
    const copy = source.cloneNode(true);
    const originals = source.querySelectorAll('input, select, textarea');
    const controls = copy.querySelectorAll('input, select, textarea');
    controls.forEach((control, index) => {
      const original = originals[index];
      const value = original.tagName === 'SELECT'
        ? original.selectedOptions[0]?.textContent
        : original.value;
      const span = document.createElement('span');
      span.className = 'report-input-value';
      span.textContent = value || 'Não informado';
      control.replaceWith(span);
    });
    copy.querySelectorAll('button, .prompt-actions, nav').forEach(el => el.remove());
    copy.querySelectorAll('details').forEach(el => { el.open = true; });
    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    copy.removeAttribute('id');
    copy.querySelectorAll('a[download]').forEach(el => el.remove());
    return copy;
  }

  function openReport() {
    const editionValue = document.getElementById('edition')?.textContent?.trim();
    if (!editionValue || editionValue.includes('Carregando')) {
      let status = document.getElementById('report-load-status');
      if (!status) {
        status = document.createElement('p');
        status.id = 'report-load-status';
        status.setAttribute('role', 'status');
        document.getElementById('view-full-report').after(status);
      }
      status.textContent = 'Os dados ainda não estão disponíveis. Aguarde o carregamento ou recarregue o painel.';
      return;
    }
    document.getElementById('report-load-status')?.remove();
    const existing = document.getElementById('full-report-view');
    if (existing) existing.remove();
    const overlay = document.createElement('div');
    overlay.id = 'full-report-view';
    overlay.className = 'full-report-view';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Prévia do relatório completo');
    const toolbar = document.createElement('div');
    toolbar.className = 'full-report-toolbar';
    const heading = document.createElement('strong');
    heading.textContent = 'Relatório completo · prévia';
    const print = document.createElement('button');
    print.type = 'button';
    print.textContent = 'Imprimir ou salvar em PDF';
    print.addEventListener('click', () => window.print());
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Voltar ao painel';
    const closeReport = () => { overlay.remove(); document.body.classList.remove('full-report-open'); document.getElementById('view-full-report')?.focus(); };
    close.addEventListener('click', closeReport);
    overlay.addEventListener('keydown', event => { if (event.key === 'Escape') closeReport(); });
    toolbar.append(heading, print, close);
    const paper = document.createElement('article');
    paper.className = 'full-report-paper';
    const header = document.createElement('header');
    header.className = 'full-report-header';
    const title = document.createElement('h1');
    title.textContent = 'SATOSHISOYBR · Relatório completo';
    const stamp = document.createElement('p');
    const edition = editionValue;
    const selected = document.querySelector('[data-port].active')?.textContent || 'N/D';
    stamp.textContent = `Edição: ${edition} · Praça dos gráficos: ${selected} · Gerado em ${new Date().toLocaleString('pt-BR', {timeZone:'America/Sao_Paulo'})} (Brasília)`;
    const cutoff = document.createElement('p');
    cutoff.textContent = document.getElementById('cutoff')?.textContent || 'Horário de consolidação indisponível.';
    const note = document.createElement('p');
    note.textContent = 'Retrato dos dados e cenários exibidos no painel. Consulte as datas e limitações de cada fonte; ausência de dado não significa zero.';
    header.append(title, stamp, cutoff, note);
    paper.append(header);
    const main = document.querySelector('main');
    // Include the simulation added to the panel if present; skip site navigation
    // and the instructions for a separate ChatGPT-generated report.
    Array.from(main.children).forEach(section => {
      if (section.matches('.intro, #seu-relatorio, #codigo')) return;
      if (section.matches('section, #availability')) paper.append(cleanClone(section));
    });
    overlay.append(toolbar, paper);
    document.body.append(overlay);
    document.body.classList.add('full-report-open');
    overlay.scrollTop = 0;
    close.focus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('view-full-report')?.addEventListener('click', openReport);
  });
})();
