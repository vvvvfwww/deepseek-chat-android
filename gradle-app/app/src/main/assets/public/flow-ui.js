(function () {
  'use strict';

  function setEmptyMode() {
    document.body.classList.toggle('flow-empty', !!document.querySelector('.main .welcome'));
    var model = document.querySelector('.composer-tools [title="切换模型配置"]');
    if (model) model.closest('.chip-wrap').hidden = true;
  }

  function addSettingsButton() {
    var bar = document.querySelector('.main > .topbar:not(.select-topbar)');
    if (!bar || bar.querySelector('.ds-flow-settings')) return;
    var newChat = bar.querySelector('button[title="新对话"]');
    var settingsSource = document.querySelector('.sider-footer button');
    if (!newChat || !settingsSource) return;

    var button = document.createElement('button');
    button.className = 'icon-btn ds-flow-settings';
    button.type = 'button';
    button.title = '设置';
    button.setAttribute('aria-label', '设置');
    // Lucide Settings2, matching the other toolbar strokes.
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg>';
    button.addEventListener('click', function () {
      settingsSource.click();
    });
    newChat.before(button);
  }

  function particleOptions() {
    var levels = ['关闭', '轻柔', '清晰'];
    var rates = ['缓慢', '标准', '轻快'];
    var savedLevel = localStorage.getItem('dsh-flow-particles');
    var savedRate = localStorage.getItem('dsh-flow-particle-rate');
    var level = savedLevel === null ? 1 : Number(savedLevel);
    var rate = savedRate === null ? 1 : Number(savedRate);
    if (!Number.isFinite(level)) level = 1;
    if (!Number.isFinite(rate)) rate = 1;
    return { levels: levels, rates: rates, level: level, rate: rate };
  }

  function showParticleSettings() {
    var app = document.querySelector('.settings-transition') || document.querySelector('.app');
    if (!app || app.querySelector('.ds-flow-particle-page')) return;
    var value = particleOptions();
    value.level = Math.max(0, Math.min(2, value.level));
    value.rate = Math.max(0, Math.min(2, value.rate));
    var page = document.createElement('section');
    page.className = 'settings-page ds-flow-particle-page';
    function choices(label, key, values, selected) {
      return '<div class="form-group"><label>' + label + '</label><div class="ds-flow-choice" role="group">' +
        values.map(function (text, i) {
          return '<button type="button" data-pref="' + key + '" data-value="' + i + '"' +
            (i === selected ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + text + '</button>';
        }).join('') + '</div></div>';
    }
    page.innerHTML =
      '<header class="settings-header"><button class="icon-btn" type="button" title="返回" aria-label="返回">' +
      '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4.5 6.5 9l4.5 4.5"/></svg></button>' +
      '<h2>粒子背景</h2></header><div class="settings-body">' +
      '<div class="ds-flow-particle-preview" aria-hidden="true"><canvas></canvas></div>' +
      choices('粒子浓度', 'dsh-flow-particles', value.levels, value.level) +
      choices('流动速度', 'dsh-flow-particle-rate', value.rates, value.rate) +
      '</div>';
    page.querySelector('.settings-header button').addEventListener('click', function () {
      page.remove();
    });
    page.addEventListener('click', function (event) {
      var button = event.target.closest('[data-pref]');
      if (!button) return;
      localStorage.setItem(button.dataset.pref, button.dataset.value);
      button.parentNode.querySelectorAll('button').forEach(function (item) {
        item.setAttribute('aria-pressed', String(item === button));
      });
      updateParticleEntry();
    });
    app.appendChild(page);
  }

  function updateParticleEntry() {
    var entry = document.querySelector('.ds-flow-particle-entry');
    if (!entry) return;
    var settings = particleOptions();
    var level = entry.querySelector('.settings-item-sub');
    var label = settings.levels[settings.level] + ' · ' + settings.rates[settings.rate];
    if (level && level.textContent !== label) level.textContent = label;
  }

  function addParticleSetting() {
    var section = Array.from(document.querySelectorAll('.settings-page .settings-section')).find(function (item) {
      var title = item.querySelector('.settings-section-title');
      return title && /外观与动效|外观与启动/.test(title.textContent.trim());
    });
    var list = section && section.querySelector('.settings-list');
    if (!list) return;
    var appearance = Array.from(list.querySelectorAll(':scope > .settings-item')).find(function (item) {
      var itemTitle = item.querySelector('.settings-item-title');
      return itemTitle && itemTitle.textContent.trim() === '外观';
    });
    if (!appearance) return;
    var entry = list.querySelector(':scope > .ds-flow-particle-entry');
    if (!entry) {
      entry = appearance.cloneNode(true);
      entry.classList.add('ds-flow-particle-entry');
      entry.querySelector('.settings-item-title').textContent = '粒子背景';
      var iconBox = entry.querySelector('.settings-item-icon');
      var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('width', '16');
      icon.setAttribute('height', '16');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('fill', 'none');
      icon.setAttribute('stroke', 'currentColor');
      icon.setAttribute('stroke-width', '1.7');
      icon.setAttribute('stroke-linecap', 'round');
      icon.setAttribute('stroke-linejoin', 'round');
      icon.innerHTML = '<circle cx="12" cy="12" r="1.5"/><circle cx="5" cy="8" r="1"/><circle cx="18" cy="6" r="1"/><circle cx="17" cy="17" r="1.2"/><circle cx="7" cy="18" r=".8"/><path d="M6 9.5 10.7 11M13.3 11l3.8-4M13 13l3.2 3M10.8 13 7.5 17"/>';
      if (iconBox) iconBox.replaceChildren(icon);
      entry.addEventListener('click', showParticleSettings);
      appearance.after(entry);
    }
    entry.style.setProperty('order', '4', 'important');
    updateParticleEntry();
  }

  function alignSettingsSectionTitles() {
    var names = ['模型与对话', '外观与动效', '使用与数据'];
    var page = document.querySelector('.settings-page:not(.ds-flow-particle-page):not(.splash-panel)');
    if (!page) return;
    page.querySelectorAll(':scope > .settings-body > .settings-section > .settings-section-title').forEach(function (title, index) {
      if (names[index] && title.textContent !== names[index]) title.textContent = names[index];
    });
  }

  function sync() {
    setEmptyMode();
    addSettingsButton();
    alignSettingsSectionTitles();
    addParticleSetting();
  }

  var pending = false;
  var observer = new MutationObserver(function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      sync();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
  sync();
})();
