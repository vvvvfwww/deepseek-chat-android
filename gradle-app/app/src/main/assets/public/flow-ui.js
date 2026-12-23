(function () {
  'use strict';

  function setEmptyMode() {
    if (!document.getElementById('boot')) document.body.classList.add('flow-empty');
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
    var icon = settingsSource.querySelector('svg');
    if (icon) button.appendChild(icon.cloneNode(true));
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
    var app = document.querySelector('.app');
    if (!app || app.querySelector('.ds-flow-particle-page')) return;
    var value = particleOptions();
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
      '<div class="ds-flow-particle-preview" aria-hidden="true"></div>' +
      choices('粒子浓度', 'dsh-flow-particles', value.levels, value.level) +
      choices('流动速度', 'dsh-flow-particle-rate', value.rates, value.rate) +
      '<p class="settings-note">回复旁的粒子标记会随浓度设置一起开关。</p></div>';
    var preview = page.querySelector('.ds-flow-particle-preview');
    for (var i = 0; i < 46; i++) {
      var dot = document.createElement('i');
      dot.style.left = (((i * 37) % 97) + 1) + '%';
      dot.style.top = (((i * 53) % 83) + 8) + '%';
      dot.style.opacity = String(0.18 + (i % 6) * 0.1);
      dot.style.animationDelay = '-' + (i % 13) * 0.19 + 's';
      preview.appendChild(dot);
    }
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
    if (level) level.textContent = settings.levels[settings.level] + ' · ' + settings.rates[settings.rate];
  }

  function addParticleSetting() {
    var sections = document.querySelectorAll('.settings-page .settings-section');
    for (var i = 0; i < sections.length; i++) {
      var title = sections[i].querySelector('.settings-section-title');
      if (!title || title.textContent.trim() !== '外观与启动') continue;
      var list = sections[i].querySelector('.settings-list');
      var appearance = list && Array.from(list.querySelectorAll('.settings-item'))
        .find(function (item) {
          var itemTitle = item.querySelector('.settings-item-title');
          return itemTitle && itemTitle.textContent.trim() === '外观';
        });
      if (!list || !appearance) continue;
      var entry = list.querySelector('.ds-flow-particle-entry');
      if (!entry) {
        entry = appearance.cloneNode(true);
        entry.classList.add('ds-flow-particle-entry');
        entry.querySelector('.settings-item-title').textContent = '粒子背景';
        var iconBox = entry.querySelector('.settings-item-icon');
        var sparkle = document.querySelector('.composer-tools [title="思考模式"] svg');
        if (iconBox && sparkle) iconBox.replaceChildren(sparkle.cloneNode(true));
        entry.addEventListener('click', showParticleSettings);
        appearance.after(entry);
      }
      updateParticleEntry();
      return;
    }
  }

  function sync() {
    setEmptyMode();
    addSettingsButton();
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
