// SBTI-Investing — Main Entry

let strategies = []

// ========== Data Loading ==========

async function loadData() {
  const res = await fetch(new URL('../data/strategies.json', import.meta.url).href)
  strategies = await res.json()
  initApp()
}

// ========== App Init ==========

function initApp() {
  const input = document.getElementById('input-code')
  const suggestions = document.getElementById('suggestions')
  const btnSearch = document.getElementById('btn-search')
  const btnBack = document.getElementById('btn-back')
  const btnReset = document.getElementById('btn-reset')
  const errorMsg = document.getElementById('error-msg')
  const quickList = document.getElementById('quick-list')

  // Quick tags
  const quickCodes = ['CTRL', 'BOSS', 'GOGO', 'DEAD', 'ZZZZ', 'MALO', 'FU?K', 'DRUNK']
  quickCodes.forEach(code => {
    const s = strategies.find(t => t.code === code)
    if (!s) return
    const tag = document.createElement('button')
    tag.className = 'quick-tag'
    tag.textContent = code
    tag.addEventListener('click', () => {
      input.value = code
      hideSuggestions()
      doSearch(code)
    })
    quickList.appendChild(tag)
  })

  // Input autocomplete
  input.addEventListener('input', () => {
    errorMsg.classList.add('hidden')
    const val = input.value.trim()
    if (!val) { hideSuggestions(); return }
    showSuggestions(val)
  })

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      hideSuggestions()
      doSearch(input.value.trim())
    }
    if (e.key === 'Escape') hideSuggestions()
  })

  // Click outside to close suggestions
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) hideSuggestions()
  })

  // Search button
  btnSearch.addEventListener('click', () => {
    hideSuggestions()
    doSearch(input.value.trim())
  })

  // Back / Reset
  btnBack.addEventListener('click', showHome)
  btnReset.addEventListener('click', () => {
    input.value = ''
    showHome()
  })
}

// ========== Suggestions ==========

function showSuggestions(query) {
  const container = document.getElementById('suggestions')
  const lower = query.toLowerCase()
  const matches = strategies.filter(s =>
    s.code.toLowerCase().includes(lower) || s.cn.includes(query)
  ).slice(0, 6)

  container.innerHTML = ''

  if (matches.length === 0) {
    container.innerHTML = '<div class="sug-empty">未找到匹配的类型</div>'
  } else {
    matches.forEach(s => {
      const item = document.createElement('div')
      item.className = 'suggestion-item'
      item.innerHTML = `<span class="sug-code">${highlight(s.code, query)}</span><span class="sug-cn">${s.cn}</span>`
      item.addEventListener('click', () => {
        document.getElementById('input-code').value = s.code
        hideSuggestions()
        doSearch(s.code)
      })
      container.appendChild(item)
    })
  }

  container.classList.remove('hidden')
}

function highlight(code, query) {
  const lower = code.toLowerCase()
  const qLower = query.toLowerCase()
  const idx = lower.indexOf(qLower)
  if (idx === -1) return code
  return code.slice(0, idx) + '<strong style="color:#6366F1">' + code.slice(idx, idx + query.length) + '</strong>' + code.slice(idx + query.length)
}

function hideSuggestions() {
  document.getElementById('suggestions').classList.add('hidden')
}

// ========== Search ==========

function doSearch(query) {
  const errorMsg = document.getElementById('error-msg')
  errorMsg.classList.add('hidden')

  if (!query) {
    showError('请输入你的SBTI代码')
    return
  }

  const result = strategies.find(s => s.code.toLowerCase() === query.toLowerCase())
  if (!result) {
    showError('未找到该类型，请检查输入')
    return
  }

  renderResult(result)
  showPage('page-result')
}

function showError(msg) {
  const el = document.getElementById('error-msg')
  el.textContent = msg
  el.classList.remove('hidden')
}

// ========== Page Switch ==========

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'))
  document.getElementById(id).classList.add('active')
  window.scrollTo(0, 0)
}

function showHome() {
  showPage('page-home')
  document.getElementById('error-msg').classList.add('hidden')
}

// ========== Render Result ==========

function renderResult(s) {
  const container = document.getElementById('result-content')
  const color = s.color

  container.innerHTML = `
    <!-- Type Header - Gradient Poster -->
    <div class="type-hero" style="background:linear-gradient(135deg, ${color}, ${adjustColor(color, -30)})">
      <div class="type-hero-badge">${s.cn}</div>
      <div class="type-hero-code">${s.code}</div>
      <div class="type-hero-intro">${s.intro || ''}</div>
      <div class="type-hero-tags">
        ${s.tags.map(t => `<span class="type-hero-tag">${t}</span>`).join('')}
      </div>
    </div>

    <!-- Analysis -->
    <div class="section-card">
      <div class="section-title">🧠 你的投资性格</div>
      <p class="analysis-desc">${s.analysis.description}</p>
      <div class="analysis-compact">
        <div class="analysis-compact-col">
          <span class="analysis-compact-label">💪 优势</span>
          ${s.analysis.strengths.map(x => `<span class="analysis-compact-tag tag-good">${x}</span>`).join('')}
        </div>
        <div class="analysis-compact-col">
          <span class="analysis-compact-label">⚠️ 风险</span>
          ${s.analysis.risks.map(x => `<span class="analysis-compact-tag tag-warn">${x}</span>`).join('')}
        </div>
      </div>
    </div>

    <!-- Strategy -->
    <div class="section-card">
      <div class="section-title">📈 投资策略</div>

      <div class="risk-box">
        <span class="risk-icon">${s.riskIcon}</span>
        <div>
          <div class="risk-label">风险等级</div>
          <div class="risk-value">${s.riskLevel}</div>
        </div>
      </div>

      <p class="strategy-desc">${s.strategy.description}</p>

      <h4 style="font-size:14px;font-weight:700;margin-bottom:12px;">建议资产配置</h4>
      ${s.strategy.allocation.map(a => `
        <div class="alloc-item">
          <div class="alloc-header">
            <span class="alloc-type">${a.type}</span>
            <span class="alloc-pct" style="color:${a.color}">${a.percentage}%</span>
          </div>
          <div class="alloc-bar">
            <div class="alloc-fill" style="width:${a.percentage}%;background:${a.color}"></div>
          </div>
        </div>
      `).join('')}
    </div>
  `
}

function adjustColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.min(255, Math.max(0, (num >> 16) + amount))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amount))
  const b = Math.min(255, Math.max(0, (num & 0xFF) + amount))
  return '#' + (r << 16 | g << 8 | b).toString(16).padStart(6, '0')
}

// ========== Start ==========
loadData()
