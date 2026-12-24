(() => {
  const root = document.documentElement
  const groups = {
    tone: ['界面配色', { ink:'水墨', sea:'松绿', blue:'海蓝', rose:'豆沙' }],
    spacing: ['阅读间距', { compact:'紧凑', normal:'标准', airy:'宽松' }],
    motion: ['界面动效', { full:'完整', light:'轻量', off:'关闭' }]
  }
  const colors = { ink:'#73737a', sea:'#337c75', blue:'#486fa7', rose:'#a65970' }
  const prefs = { tone:'ink', spacing:'normal', motion:'full' }
  function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem('ds-reading') || '{}')
    for (const key in groups) if (Object.keys(groups[key][1]).includes(saved[key])) prefs[key] = saved[key]
  } catch {}
  Object.assign(root.dataset, prefs)
  }
  restore()
  window.addEventListener('preferences-restored', restore)
  const find = selector => document.querySelector(selector)
  function element(tag, text, parent) {
    const node = document.createElement(tag)
    node.textContent = text
    if (parent) parent.appendChild(node)
    return node
  }
  function current() {
    const state = window.__dsStore?.getState()
    return state?.conversations.find(c => c.id === state.activeId)
  }
  function panel(title) {
    const overlay = element('div', '', document.body)
    overlay.className = 'reading-panel'
    const sheet = element('section', '', overlay)
    sheet.className = 'reading-sheet'
    sheet.setAttribute('role', 'dialog')
    sheet.setAttribute('aria-label', title)
    const head = element('header', '', sheet)
    const label = element('strong', title, head)
    const exit = element('button', '×', label)
    exit.setAttribute('aria-label', '关闭')
    const previous = window.__dshSubBack
    function close() {
      overlay.remove()
      window.__dshSubBack = previous
      document.removeEventListener('keydown', key)
      return true
    }
    function key(e) { if (e.key === 'Escape') close() }
    window.__dshSubBack = close
    document.addEventListener('keydown', key)
    exit.onclick = close
    overlay.onclick = e => { if (e.target === overlay) close() }
    return { sheet, head, close }
  }
  function personalize() {
    const { sheet } = panel('阅读与个性化')
    for (const [key, [title, choices]] of Object.entries(groups)) {
      element('h3', title, sheet)
      const row = element('div', '', sheet)
      row.className = 'reading-options'
      for (const [value, name] of Object.entries(choices)) {
        const btn = element('button', name, row)
        if (key === 'tone') {
          const dot = element('i', '')
          dot.style.background = colors[value]
          btn.prepend(dot)
        }
        btn.setAttribute('aria-pressed', prefs[key] === value)
        btn.onclick = () => {
          root.dataset[key] = prefs[key] = value
          for (const other of row.children) other.setAttribute('aria-pressed', other === btn)
          try { localStorage.setItem('ds-reading', JSON.stringify(prefs)) } catch {}
        }
      }
    }
  }
  async function jump(id, message) {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
    let count = -1
    while (current()?.id === id) {
      const target = find('[data-mid="' + CSS.escape(message.id) + '"]')
      if (target) {
        const animate = prefs.motion === 'full' && !matchMedia('(prefers-reduced-motion: reduce)').matches
        const near = Math.abs(target.getBoundingClientRect().top) < innerHeight * 1.5
        target.scrollIntoView({ block:'center', behavior:animate && near ? 'smooth' : 'instant' })
        if (animate && target.animate) target.animate([{opacity:.5},{opacity:1}], {duration:500})
        return
      }
      const more = find('.load-earlier-btn')
      const size = document.querySelectorAll('.message[data-mid]').length
      if (!more || size === count) return
      count = size
      more.click()
      await frame()
      await frame()
    }
  }
  function questions() {
    const chat = current()
    if (!chat) return
    const { head, sheet, close } = panel('提问目录')
    const input = element('input', '', head)
    input.placeholder = '搜索本次对话的提问'
    input.type = 'search'
    const list = element('div', '', sheet)
    const items = chat.messages.filter(m => m.role === 'user')
    input.oninput = () => {
      list.textContent = ''
      const query = input.value.trim().toLowerCase()
      items.forEach((m, i) => {
        const text = String(m.content || '附件').trim()
        if (!text.toLowerCase().includes(query)) return
        const button = element('button', '', list)
        button.className = 'question'
        element('small', String(i+1).padStart(2,'0'), button)
        element('span', text.slice(0,160), button)
        button.onclick = () => { close(); jump(chat.id, m) }
      })
      if (!list.childElementCount) element('p', '没有匹配的提问', list)
    }
    input.oninput()
  }
  function sync() {
    const entry = find('.settings-item [data-entry="appearance"]')?.closest('.settings-item')
    if (entry && !find('.reading-settings')) {
      const button = entry.cloneNode(true)
      button.querySelector('[data-entry]').removeAttribute('data-entry')
      button.classList.add('reading-settings')
      button.querySelector('.settings-item-title').textContent = '阅读与个性化'
      button.querySelector('.settings-item-sub').textContent = '配色、间距、动效'
      button.onclick = personalize
      button.querySelector('.settings-item-icon').innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 5h18M3 12h12M3 19h16"/></svg>'
      const particles = entry.parentElement.querySelector('.ds-flow-particle-entry')
      if (particles) particles.after(button)
      else entry.after(button)
      const body = entry.closest('.settings-body')
      const order = ['模型接入','对话参数','联网搜索','外观','粒子背景','阅读与个性化','使用设置','用量统计','数据管理']
      body?.querySelectorAll('.settings-item').forEach(item => {
        const title = item.querySelector('.settings-item-title')?.textContent.trim()
        const rank = order.indexOf(title)
        if (rank < 0) return
        item.style.order = rank
        if (title === '数据管理') item.querySelector('.settings-item-sub').textContent = '导入、导出与清理对话'
      })
    }
    const bar = find('.topbar:not(.select-topbar)')
    if (!bar) return
    const existing = bar.querySelector('.reading-index')
    const chat = current()
    if (!chat || chat.messages.length < 3 || !chat.messages.some(m => m.role === 'user')) {
      existing?.remove()
    } else if (!existing) {
      const button = element('button', '')
      button.className = 'reading-index'
      button.title = '提问目录'
      button.setAttribute('aria-label',button.title)
      button.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h.1M4 12h.1M4 18h.1M9 6h11M9 12h11M9 18h11"/></svg>'
      button.onclick = questions
      bar.querySelector('.topbar-title')?.after(button)
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    let pending = false
    new MutationObserver(() => {
      if (pending) return
      pending = true
      requestAnimationFrame(() => { pending = false; sync() })
    }).observe(document.body,{ childList:true, subtree:true })
    sync()
  })
})()
