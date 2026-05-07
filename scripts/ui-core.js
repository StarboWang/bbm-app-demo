/* ==========================================================================
   UI-CORE.JS
   核心 UI、路由、文档面板和通用反馈组件。
   ========================================================================== */

function renderDocList(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  let mainIndex = 0;
  container.innerHTML = items.map((item) => {
    const mermaidMatch = typeof item === 'string' && item.match(/^<mermaid>(.*?)<\/mermaid>$/s);
    if (mermaidMatch) {
      return `<div class="doc-mermaid-wrapper"><pre class="mermaid">${mermaidMatch[1]}</pre></div>`;
    }
    if (Array.isArray(item)) {
      const parentText = item[0];
      const children = item.slice(1);
      const childrenHtml = children.map((child, ci) => {
        const childMermaid = typeof child === 'string' && child.match(/^<mermaid>(.*?)<\/mermaid>$/s);
        if (childMermaid) {
          return `<div class="doc-mermaid-wrapper"><pre class="mermaid">${childMermaid[1]}</pre></div>`;
        }
        return `<div class="doc-list-sub-item">
          <div class="doc-list-sub-marker">${ci + 1}</div>
          <div class="doc-list-sub-text">${child}</div>
        </div>`;
      }).join('');
      mainIndex++;
      return `<div class="doc-list-item">
        <div class="doc-list-marker">${mainIndex}</div>
        <div class="doc-list-text">${parentText}
          <div class="doc-list-group">${childrenHtml}</div>
        </div>
      </div>`;
    }
    mainIndex++;
    return `<div class="doc-list-item">
      <div class="doc-list-marker">${mainIndex}</div>
      <div class="doc-list-text">${item}</div>
    </div>`;
  }).join('');
  if (typeof mermaid !== 'undefined') {
    mermaid.run({ nodes: container.querySelectorAll('.mermaid') }).catch(() => {
      // Mermaid can reject while pages are switched quickly during demos.
    });
  }
}

function updateDocPanel(pageName) {
  const content = prdContentMap[pageName];
  const configCard = document.getElementById('docConfigCard');
  const crossRulesCard = document.getElementById('docCrossRulesCard');
  const placeholder = document.getElementById('docPlaceholder');

  if (!content) {
    document.getElementById('docPanelTitle').textContent = '需求文档整理中';
    document.getElementById('docPanelSummary').textContent = '这个页面的需求说明还没接入。';
    renderDocList('docConfigList', []);
    renderDocList('docCrossRulesList', []);
    if (configCard) configCard.style.display = 'none';
    if (crossRulesCard) crossRulesCard.style.display = 'none';
    if (placeholder) placeholder.classList.add('visible');
    return;
  }

  document.getElementById('docPanelTitle').textContent = content.title;
  document.getElementById('docPanelSummary').textContent = content.positioning || '';
  const configItems = content.configItems || [];
  const crossRules = content.crossRules || [];
  renderDocList('docConfigList', configItems);
  renderDocList('docCrossRulesList', crossRules);
  if (configCard) configCard.style.display = configItems.length ? '' : 'none';
  if (crossRulesCard) crossRulesCard.style.display = crossRules.length ? '' : 'none';
  if (placeholder) placeholder.classList.remove('visible');
}

// ========== PAGE NAVIGATION ==========
function switchPage(name) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + name);
  if (target) { target.classList.add('active'); target.scrollTop = 0; }
  updateDocPanel(name);
}

// ========== TOAST ==========
function showToast(msg) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 300); }, 2000);
}

// ========== MODAL ==========
function showModal(title, bodyHTML, buttons) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  const footer = document.getElementById('modalFooter');
  footer.innerHTML = '';
  buttons.forEach(b => {
    const btn = document.createElement('div');
    btn.className = 'modal-btn ' + (b.class || 'modal-btn-secondary');
    btn.textContent = b.label;
    btn.onclick = () => { if (b.action) b.action(); hideModal(); };
    footer.appendChild(btn);
  });
  document.getElementById('modalOverlay').classList.add('visible');
}
function hideModal() { document.getElementById('modalOverlay').classList.remove('visible'); }

// ========== ALERT BANNER ==========
function showAlertBanner(deviceName, alertType) {
  const banner = document.getElementById('alertBanner');
  document.getElementById('alertBannerTitle').textContent = deviceName;
  document.getElementById('alertBannerDesc').textContent = alertType;
  banner.className = 'alert-banner visible';
  banner.style.display = '';
  if (alertBannerTimer) clearTimeout(alertBannerTimer);
  alertBannerTimer = setTimeout(hideAlertBanner, 3000);
}
function hideAlertBanner() {
  const banner = document.getElementById('alertBanner');
  banner.classList.add('removing');
  setTimeout(() => { banner.className = 'alert-banner'; banner.style.display = 'none'; banner.classList.remove('removing'); }, 300);
  if (alertBannerTimer) clearTimeout(alertBannerTimer);
}
function handleAlertBannerClick() { hideAlertBanner(); switchPage('detail'); }

// ========== TOGGLE SWITCH ==========
function toggleSwitch(el) { el.classList.toggle('on'); }

function toggleCollapsibleSection(toggleEl, sectionId) {
  toggleEl.classList.toggle('on');
  const isOn = toggleEl.classList.contains('on');
  const section = document.getElementById(sectionId);
  if (section) section.classList.toggle('expanded', isOn);
}

// ========== COPY ==========
function copyToClipboard(text) {
  navigator.clipboard?.writeText(text).then(() => showToast('已复制到剪贴板')).catch(() => showToast('已复制: ' + text));
}

// ========== FILTER CHIPS ==========
document.querySelectorAll('.event-filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.event-filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});


// ========== SIDEBAR NAV ==========
function go(pageName, el) {
  document.querySelectorAll('.sidebar-item, .sidebar-sub-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');
  switchPage(pageName);
}
