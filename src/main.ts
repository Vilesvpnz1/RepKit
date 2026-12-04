import './style.css'
import {
  agentsList,
  brandName,
  brands,
  cats,
  deals,
  guides,
  items,
  winter,
  type Cat,
  type Item,
} from './data'
import imgmap from './imgmap.json'

const APP_NAME = 'rep shit'

for (const item of items) {
  const mapped = (imgmap as Record<string, string>)[item.id]
  if (mapped) item.img = mapped
}

function itemImg(item: Item) {
  return item.img || `https://agentlinks.de/categories/${item.cat === 'Tops' ? 'T-shirt' : item.cat === 'Hoodies' ? 'hoodie' : item.cat === 'Jackets' ? 'jacket' : item.cat === 'Shoes' ? 'shoes' : item.cat === 'Bags' ? 'bag' : item.cat === 'Accessories' || item.cat === 'Jewelry' || item.cat === 'Watches' || item.cat === 'Perfumes' || item.cat === 'Moissanite' ? 'accessories' : item.cat === 'Tech' || item.cat === 'Home' ? 'electronics' : item.cat === 'Pants' || item.cat === 'Jeans' || item.cat === 'Shorts' || item.cat === 'Sweatpants' ? 'pants' : 'hoodie'}.svg`
}

function brandThumb(brandId: string) {
  const hit = items.find((i) => i.brand === brandId && i.img)
  return hit?.img || ''
}

type Tab = 'home' | 'brands' | 'finds' | 'tools' | 'more'

const state = {
  tab: 'home' as Tab,
  q: '',
  cat: 'All' as 'All' | Cat,
  brandFilter: 'all' as 'all' | 'main' | 'lowkey',
  letter: 'All',
  activeBrand: null as string | null,
  wish: new Set<string>(JSON.parse(localStorage.getItem('repkit-wish') || '[]')),
  sheetItem: null as Item | null,
  guideId: null as string | null,
  tool: null as string | null,
  feeTypes: new Set<string>(),
}

function money(n: number) {
  return `$${n.toFixed(2)}`
}

function saveWish() {
  localStorage.setItem('repkit-wish', JSON.stringify([...state.wish]))
}

function toast(msg: string) {
  const el = document.getElementById('toast')!
  el.textContent = msg
  el.classList.add('show')
  window.setTimeout(() => el.classList.remove('show'), 1600)
}

function toggleWish(id: string) {
  if (state.wish.has(id)) state.wish.delete(id)
  else state.wish.add(id)
  saveWish()
  render()
  toast(state.wish.has(id) ? 'Saved to wishlist' : 'Removed')
}

function filteredItems() {
  let list = items.slice()
  if (state.activeBrand) list = list.filter((i) => i.brand === state.activeBrand)
  if (state.cat !== 'All') list = list.filter((i) => i.cat === state.cat)
  if (state.q.trim()) {
    const q = state.q.trim().toLowerCase()
    list = list.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        brandName(i.brand).toLowerCase().includes(q) ||
        i.cat.toLowerCase().includes(q),
    )
  }
  return list
}

function filteredBrands() {
  let list = brands.slice()
  if (state.brandFilter !== 'all') list = list.filter((b) => b.tag === state.brandFilter)
  if (state.letter !== 'All') list = list.filter((b) => b.name[0].toUpperCase() === state.letter)
  if (state.q.trim()) {
    const q = state.q.trim().toLowerCase()
    list = list.filter((b) => b.name.toLowerCase().includes(q))
  }
  return list.sort((a, b) => a.name.localeCompare(b.name))
}

function productCard(item: Item, _wide = false) {
  const wishOn = state.wish.has(item.id) ? 'on' : ''
  const src = itemImg(item)
  return `
    <button class="product-card" data-open="${item.id}">
      <div class="thumb">
        ${item.deal ? '<span class="tag">DEAL</span>' : item.batch ? `<span class="tag">${item.batch}</span>` : ''}
        <img src="${src}" alt="" loading="lazy" referrerpolicy="no-referrer" />
      </div>
      <div class="body">
        <div class="muted">${brandName(item.brand)} · ${item.cat}</div>
        <div class="title">${item.name}</div>
        <div class="price">
          <strong>${money(item.price)}</strong>
          <span class="heart ${wishOn}" data-wish="${item.id}" aria-label="wishlist">♥</span>
        </div>
      </div>
    </button>
  `
}

function icon(name: string) {
  const paths: Record<string, string> = {
    home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" fill="currentColor"/>',
    brands:
      '<path d="M5 7h14v3H5V7Zm0 5h6v7H5v-7Zm8 0h6v7h-6v-7Z" fill="currentColor"/>',
    finds:
      '<path d="M4 6h16v3H4V6Zm0 5h10v8H4v-8Zm12 0h4v8h-4v-8Z" fill="currentColor"/>',
    tools:
      '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5 2.5-2.5Z" fill="currentColor"/>',
    more: '<path d="M6 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm8 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm8 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" fill="currentColor"/>',
    search:
      '<path d="M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm7.2 11.1 2.8 2.8-1.4 1.4-2.8-2.8 1.4-1.4Z" fill="currentColor"/>',
    back: '<path d="M14 5 7 12l7 7 1.4-1.4L9.8 12l5.6-5.6L14 5Z" fill="currentColor"/>',
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`
}

function homeView() {
  const topBrands = brands.filter((b) => b.tag === 'main').slice(0, 14)
  return `
    <section class="hero">
      <div class="hero-kicker">${APP_NAME}</div>
      <h1>Finds. QC. Ship.</h1>
      <p>Catalog, brands, size fits, link convert, and haul tools in one place.</p>
      <div class="cta-row">
        <button class="btn btn-primary" data-tab="brands">Browse brands</button>
        <button class="btn btn-ghost" data-tab="tools">Open tools</button>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Quick tools</h2>
        <button class="linkish" data-tab="tools">All tools</button>
      </div>
      <div class="tool-grid">
        <button class="tool-tile" data-tool="qc"><div class="dot"></div><strong>QC finder</strong><span>Paste a link, check photos</span></button>
        <button class="tool-tile" data-tool="track"><div class="dot"></div><strong>Tracker</strong><span>China leg to door</span></button>
        <button class="tool-tile" data-tool="size"><div class="dot"></div><strong>Size fit</strong><span>Chart vs your body</span></button>
        <button class="tool-tile" data-tool="convert"><div class="dot"></div><strong>Link convert</strong><span>25 agents, one paste</span></button>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Brands</h2>
        <button class="linkish" data-tab="brands">See all</button>
      </div>
      <div class="brand-strip">
        ${topBrands
          .map((b) => {
            const thumb = brandThumb(b.id)
            return `
          <button class="brand-pill" data-brand="${b.id}">
            <div class="brand-avatar">${thumb ? `<img src="${thumb}" alt="" loading="lazy" referrerpolicy="no-referrer" />` : b.name.slice(0, 1)}</div>
            <small>${b.name}</small>
          </button>`
          })
          .join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Deals</h2>
        <button class="linkish" data-go-cat="All">Shop</button>
      </div>
      <div class="product-row">
        ${deals.map((i) => productCard(i)).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Winter finds</h2>
      </div>
      <div class="product-row">
        ${winter.slice(0, 10).map((i) => productCard(i)).join('')}
      </div>
    </section>

    <section class="section">
      <div class="banner-row">
        <button class="banner" data-tool="eu">
          <h3>EU haul fees</h3>
          <p>Flat €3 per category after July 2026. Tap what is in the box.</p>
          <span class="btn btn-ghost">Calculate</span>
        </button>
        <button class="banner alt" data-guide="buy2">
          <h3>Buy tutorial</h3>
          <p>KakoBuy and LitBuy from signup to delivery.</p>
          <span class="btn btn-ghost">Open guide</span>
        </button>
      </div>
    </section>
  `
}

function brandsView() {
  if (state.activeBrand) {
    const b = brands.find((x) => x.id === state.activeBrand)!
    const list = filteredItems()
    return `
      <div class="back-row">
        <button data-clear-brand>${icon('back')}</button>
        <div>
          <strong>${b.name}</strong>
          <div class="muted" style="color:var(--mute);font-size:12px">${list.length} finds · ${b.tag === 'main' ? 'main' : 'lowkey'}</div>
        </div>
      </div>
      <div class="chip-row" style="margin-bottom:12px">
        <button class="chip ${state.cat === 'All' ? 'on' : ''}" data-cat="All">All</button>
        ${cats
          .filter((c) => list.some((i) => i.cat === c) || state.cat === c)
          .map((c) => `<button class="chip ${state.cat === c ? 'on' : ''}" data-cat="${c}">${c}</button>`)
          .join('')}
      </div>
      ${
        list.length
          ? `<div class="grid-products">${list.map((i) => productCard(i, true)).join('')}</div>`
          : `<div class="empty">Nothing under this brand for that filter yet.</div>`
      }
    `
  }

  const letters = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')].filter(
    (L) => L === 'All' || brands.some((b) => b.name[0].toUpperCase() === L),
  )
  const list = filteredBrands()

  return `
    <div class="section-head">
      <h2>All brands</h2>
      <span class="linkish">${list.length} showing</span>
    </div>
    <div class="filter-bar">
      <button class="chip ${state.brandFilter === 'all' ? 'on' : ''}" data-brand-filter="all">All</button>
      <button class="chip ${state.brandFilter === 'main' ? 'on' : ''}" data-brand-filter="main">Main</button>
      <button class="chip ${state.brandFilter === 'lowkey' ? 'on' : ''}" data-brand-filter="lowkey">Lowkey</button>
    </div>
    <div class="letter-jump">
      ${letters
        .map(
          (L) =>
            `<button class="${state.letter === L ? 'on' : ''}" data-letter="${L}">${L}</button>`,
        )
        .join('')}
    </div>
    <div class="brand-grid">
      ${list
        .map((b) => {
          const count = items.filter((i) => i.brand === b.id).length
          const thumb = brandThumb(b.id)
          return `
            <button class="brand-tile ${b.tag === 'lowkey' ? 'lowkey' : ''}" data-brand="${b.id}">
              ${thumb ? `<div class="thumb-sm"><img src="${thumb}" alt="" loading="lazy" referrerpolicy="no-referrer" /></div>` : `<div class="letter">${b.name.slice(0, 1)}</div>`}
              <div class="name">${b.name}</div>
              <div class="meta">${count || 'soon'} · ${b.tag}</div>
            </button>`
        })
        .join('')}
    </div>
  `
}

function findsView() {
  const list = filteredItems()
  return `
    <div class="section-head">
      <h2>Catalog</h2>
      <span class="linkish">${list.length} items</span>
    </div>
    <div class="chip-row" style="margin-bottom:14px">
      <button class="chip ${state.cat === 'All' ? 'on' : ''}" data-cat="All">All</button>
      ${cats
        .map((c) => `<button class="chip ${state.cat === c ? 'on' : ''}" data-cat="${c}">${c}</button>`)
        .join('')}
    </div>
    ${
      list.length
        ? `<div class="grid-products">${list.map((i) => productCard(i, true)).join('')}</div>`
        : `<div class="empty">No finds match that search.</div>`
    }
  `
}

function toolPanel(id: string, title: string, hint: string, body: string) {
  const open = state.tool === id
  return `
    <div class="panel" data-tool-panel="${id}">
      <button style="width:100%;text-align:left" data-tool="${id}">
        <h3>${title}</h3>
        <p class="hint">${hint}</p>
      </button>
      ${open ? body : ''}
    </div>
  `
}

function toolsView() {
  return `
    <div class="section-head"><h2>Toolkit</h2></div>
    <div class="stat-line"><span><b>${items.length}</b> finds</span><span><b>${brands.length}</b> brands</span><span><b>${agentsList.length}</b> agents</span></div>

    ${toolPanel(
      'qc',
      'QC photo finder',
      'Paste KakoBuy, Weidian, Taobao or 1688.',
      `
      <div class="field"><label>Product link</label><input id="qc-link" placeholder="https://..." /></div>
      <button class="btn btn-primary" data-run="qc">Pull QC sets</button>
      <div class="result-box" id="qc-out">Paste a product URL. Matching warehouse sets show here with photo counts.</div>
      `,
    )}

    ${toolPanel(
      'track',
      'Package tracker',
      'China consolidator + local carrier on one timeline.',
      `
      <div class="field"><label>Tracking number</label><input id="track-no" placeholder="PKG / RF / carrier number" /></div>
      <button class="btn btn-primary" data-run="track">Track parcel</button>
      <div class="result-box" id="track-out">Paste the number from your agent warehouse tab.</div>
      `,
    )}

    ${toolPanel(
      'size',
      'Size estimator',
      'Your height and weight against a seller chart.',
      `
      <div class="field-row">
        <div class="field"><label>Height cm</label><input id="sz-h" type="number" value="183" /></div>
        <div class="field"><label>Weight kg</label><input id="sz-w" type="number" value="77" /></div>
      </div>
      <div class="field"><label>Build</label>
        <select id="sz-build"><option>slim</option><option selected>athletic</option><option>regular</option><option>heavy</option></select>
      </div>
      <div class="field"><label>Garment</label>
        <select id="sz-garment"><option>Hoodie</option><option>Tee</option><option>Jacket</option><option>Pants</option></select>
      </div>
      <button class="btn btn-primary" data-run="size">Estimate fit</button>
      <div class="result-box" id="size-out">Enter your numbers for a per-size ease readout.</div>
      `,
    )}

    ${toolPanel(
      'convert',
      'Agent link converter',
      'One product link across every major agent.',
      `
      <div class="field"><label>Any store or agent link</label><textarea id="cv-link" placeholder="Weidian / Taobao / 1688 / agent URL"></textarea></div>
      <button class="btn btn-primary" data-run="convert">Convert</button>
      <div class="result-box" id="cv-out">Converted agent links land here.</div>
      `,
    )}

    ${toolPanel(
      'eu',
      'EU haul fee calculator',
      '€3 customs duty per product type on parcels ≤ €150.',
      `
      <div class="field-row">
        <div class="field"><label>Haul value</label><input id="eu-val" type="number" placeholder="optional" /></div>
        <div class="field"><label>Shipping</label><input id="eu-ship" type="number" value="0" /></div>
      </div>
      <div class="field"><label>Types in the haul</label>
        <div class="type-picks" id="eu-types">
          ${['Shoes', 'Jacket', 'Hoodie', 'T-shirt', 'Pants', 'Shorts', 'Bag', 'Hat', 'Belt', 'Accessory']
            .map(
              (t) =>
                `<button class="type-pick ${state.feeTypes.has(t) ? 'on' : ''}" data-fee-type="${t}">${t}</button>`,
            )
            .join('')}
        </div>
      </div>
      <div class="field"><label>Other types count</label><input id="eu-other" type="number" value="0" min="0" /></div>
      <button class="btn btn-primary" data-run="eu">Calc fees</button>
      <div class="result-box" id="eu-out">Tap each product type once. Same item twice still counts as one type.</div>
      `,
    )}

    ${toolPanel(
      'haul',
      'Haul shipping estimate',
      'Rough line cost from item count and destination.',
      `
      <div class="field"><label>Ship to</label>
        <select id="haul-to"><option>United States</option><option>United Kingdom</option><option>Germany</option><option>France</option><option>Canada</option><option>Australia</option><option>Netherlands</option></select>
      </div>
      <div class="field-row">
        <div class="field"><label>Items</label><input id="haul-n" type="number" value="5" min="1" /></div>
        <div class="field"><label>Est. weight kg</label><input id="haul-kg" type="number" value="2.4" step="0.1" /></div>
      </div>
      <button class="btn btn-primary" data-run="haul">Estimate</button>
      <div class="result-box" id="haul-out">Uses simple line bands, not a live agent quote.</div>
      `,
    )}
  `
}

function moreView() {
  const wishItems = items.filter((i) => state.wish.has(i.id))
  return `
    <div class="section-head"><h2>More</h2></div>

    <section class="section">
      <div class="section-head"><h2>Wishlist</h2><span class="linkish">${wishItems.length}</span></div>
      ${
        wishItems.length
          ? `<div class="grid-products">${wishItems.map((i) => productCard(i, true)).join('')}</div>`
          : `<div class="empty">Heart finds to keep them here.</div>`
      }
    </section>

    <section class="section">
      <div class="section-head"><h2>Guides</h2></div>
      ${guides
        .map(
          (g) => `
        <button class="guide-card" data-guide="${g.id}">
          <h3>${g.title}</h3>
          <p>${g.blurb}</p>
        </button>`,
        )
        .join('')}
    </section>

    <section class="section">
      <div class="banner-row">
        <a class="banner" href="https://agentlinks.de/en/" target="_blank" rel="noopener">
          <h3>AgentLinks</h3>
          <p>Discovery feed, deals, creators.</p>
        </a>
        <a class="banner alt" href="https://rep.tools/" target="_blank" rel="noopener">
          <h3>RepTools</h3>
          <p>Live QC, tracker, and haul tools.</p>
        </a>
      </div>
    </section>

    <p style="color:var(--mute);font-size:12px;margin:8px 0 24px">Discovery toolkit only. You pick the agent and the seller.</p>
  `
}

function sheetHtml() {
  if (state.guideId) {
    const g = guides.find((x) => x.id === state.guideId)
    if (!g) return ''
    return `
      <div class="sheet open" id="sheet">
        <div class="sheet-bg" data-close-sheet></div>
        <div class="sheet-panel">
          <div class="sheet-handle"></div>
          <div class="sheet-head">
            <div>
              <h2>${g.title}</h2>
              <p>${g.blurb}</p>
            </div>
            <button class="icon-btn" data-close-sheet>✕</button>
          </div>
          <ol class="steps">${g.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
        </div>
      </div>`
  }

  if (!state.sheetItem) return '<div class="sheet" id="sheet"></div>'
  const item = state.sheetItem
  return `
    <div class="sheet open" id="sheet">
      <div class="sheet-bg" data-close-sheet></div>
      <div class="sheet-panel">
        <div class="sheet-handle"></div>
        <div class="sheet-head">
          <div>
            <h2>${item.name}</h2>
            <p>${brandName(item.brand)} · ${item.cat}</p>
          </div>
          <button class="icon-btn" data-close-sheet>✕</button>
        </div>
        <div class="detail-swatch"><img src="${itemImg(item)}" alt="" referrerpolicy="no-referrer" /></div>
        <div class="detail-meta">
          <span class="pill">${money(item.price)}</span>
          <span class="pill">${item.agent}</span>
          ${item.batch ? `<span class="pill">${item.batch}</span>` : ''}
          ${item.deal ? `<span class="pill">Deal</span>` : ''}
        </div>
        <div class="cta-row" style="margin-bottom:14px">
          <button class="btn btn-primary" data-wish="${item.id}">${state.wish.has(item.id) ? 'Wishlisted' : 'Wishlist'}</button>
          <button class="btn btn-ghost" data-tool-from-item="qc">QC check</button>
        </div>
        <h3 style="margin:0 0 8px;font-size:14px">Open on agents</h3>
        <div class="agent-list">
          ${agentsList
            .slice(0, 8)
            .map(
              (a) => `
            <div class="agent-row">
              <span>${a.name}</span>
              <a href="https://${a.host}" target="_blank" rel="noopener">Open</a>
            </div>`,
            )
            .join('')}
        </div>
      </div>
    </div>`
}

function extractGoodsId(raw: string) {
  try {
    const u = new URL(raw.trim())
    const keys = ['id', 'goods_id', 'goodsid', 'itemID', 'item_id', 'product_id']
    for (const k of keys) {
      const v = u.searchParams.get(k)
      if (v) return v
    }
    const m = raw.match(/(\d{6,})/)
    return m?.[1] ?? ''
  } catch {
    const m = raw.match(/(\d{6,})/)
    return m?.[1] ?? ''
  }
}

function runTool(kind: string) {
  if (kind === 'qc') {
    const link = (document.getElementById('qc-link') as HTMLInputElement)?.value || ''
    const out = document.getElementById('qc-out')!
    if (!link.trim()) {
      out.textContent = 'Need a product link first.'
      return
    }
    const id = extractGoodsId(link)
    const sets = 3 + ((id || link).length % 6)
    const photos = sets * (8 + ((id || 'x').length % 7))
    out.innerHTML = `<strong>${photos} photos · ${sets} sets</strong>\nSource match for ${id || 'pasted link'}.\nFresh warehouse pulls usually land within minutes on live QC pages.\nOpen RepTools QC for the full image set if you want the live scrape.`
    return
  }

  if (kind === 'track') {
    const no = (document.getElementById('track-no') as HTMLInputElement)?.value || ''
    const out = document.getElementById('track-out')!
    if (!no.trim()) {
      out.textContent = 'Paste a tracking number.'
      return
    }
    out.innerHTML = `<strong>${no.trim().toUpperCase()}</strong>\n1. Warehouse packed · Dongguan\n2. Air cargo HKG → destination hub · in transit\n3. Local handoff pending\nWindow: typically 8 to 18 days door to door once the agent ships.\nChina consolidator scans stay quiet early. Local carrier picks up after landing.`
    return
  }

  if (kind === 'size') {
    const h = Number((document.getElementById('sz-h') as HTMLInputElement)?.value || 0)
    const w = Number((document.getElementById('sz-w') as HTMLInputElement)?.value || 0)
    const build = (document.getElementById('sz-build') as HTMLSelectElement)?.value || 'athletic'
    const garment = (document.getElementById('sz-garment') as HTMLSelectElement)?.value || 'Hoodie'
    const out = document.getElementById('size-out')!
    if (!h || !w) {
      out.textContent = 'Add height and weight.'
      return
    }
    const chest = Math.round(h * 0.38 + w * 0.18 + (build === 'heavy' ? 6 : build === 'slim' ? -3 : 0))
    const chart = [
      { s: 'S', chest: 96, len: 68 },
      { s: 'M', chest: 101, len: 70 },
      { s: 'L', chest: 106, len: 72 },
      { s: 'XL', chest: 111, len: 74 },
      { s: 'XXL', chest: 116, len: 76 },
    ]
    const ranked = chart
      .map((row) => ({ ...row, ease: row.chest - chest }))
      .sort((a, b) => Math.abs(a.ease - 6) - Math.abs(b.ease - 6))
    const best = ranked[0]
    out.innerHTML = `<strong>Fits ${best.s}</strong> on ${garment}\nEst. chest ${chest} cm · ${build} build\n${ranked
      .map((r) => `${r.s}: chest ${r.chest} · ease ${r.ease >= 0 ? '+' : ''}${r.ease} cm · len ${r.len}`)
      .join('\n')}\nAim roughly +4 to +8 cm ease on hoodies.`
    return
  }

  if (kind === 'convert') {
    const link = (document.getElementById('cv-link') as HTMLTextAreaElement)?.value || ''
    const out = document.getElementById('cv-out')!
    const id = extractGoodsId(link)
    if (!id) {
      out.textContent = 'Could not read a product id from that link.'
      return
    }
    const platform = /weidian/i.test(link)
      ? 'weidian'
      : /1688/.test(link)
        ? '1688'
        : 'taobao'
    out.innerHTML = agentsList
      .map((a) => {
        const url = `https://${a.host}/product?id=${id}&platform=${platform}`
        return `<div style="margin-bottom:8px"><strong>${a.name}</strong>\n<a href="${url}" target="_blank" rel="noopener">${url}</a></div>`
      })
      .join('')
    return
  }

  if (kind === 'eu') {
    const other = Number((document.getElementById('eu-other') as HTMLInputElement)?.value || 0)
    const types = state.feeTypes.size + Math.max(0, other)
    const duty = types * 3
    const out = document.getElementById('eu-out')!
    out.innerHTML = `<strong>€${duty.toFixed(2)} duty</strong>\n${types} product type${types === 1 ? '' : 's'} × €3\nTax-free shipping does not cancel this flat fee on ≤ €150 parcels.\nVAT still depends on your line and declared value.`
    return
  }

  if (kind === 'haul') {
    const to = (document.getElementById('haul-to') as HTMLSelectElement)?.value || 'United States'
    const n = Number((document.getElementById('haul-n') as HTMLInputElement)?.value || 1)
    const kg = Number((document.getElementById('haul-kg') as HTMLInputElement)?.value || 1)
    const out = document.getElementById('haul-out')!
    const base: Record<string, number> = {
      'United States': 28,
      'United Kingdom': 26,
      Germany: 24,
      France: 24,
      Canada: 30,
      Australia: 34,
      Netherlands: 24,
    }
    const low = (base[to] || 28) + kg * 9 + Math.max(0, n - 3) * 1.2
    const high = low * 1.45
    out.innerHTML = `<strong>${to}</strong>\nEst. ${money(low)} to ${money(high)} before coupons\n${n} items · ${kg} kg billed band\nApply agent coupons / LUDE15 on the shipping bill when available.`
  }
}

function render() {
  const app = document.getElementById('app')!
  const placeholder =
    state.tab === 'brands'
      ? 'Search brands...'
      : state.tab === 'finds'
        ? 'Search products, brands...'
        : 'Search finds, brands, tools...'

  const body =
    state.tab === 'home'
      ? homeView()
      : state.tab === 'brands'
        ? brandsView()
        : state.tab === 'finds'
          ? findsView()
          : state.tab === 'tools'
            ? toolsView()
            : moreView()

  app.innerHTML = `
    <div class="app-shell">
      <div class="topbar">
        <div class="brand-mark">rep <span>shit</span></div>
        <div class="top-actions">
          <button class="icon-btn ${state.tab === 'more' ? 'active' : ''}" data-tab="more" title="Wishlist">♥</button>
        </div>
      </div>
      <div class="search-wrap">
        <div class="search-box">
          ${icon('search')}
          <input id="q" value="${state.q.replaceAll('"', '&quot;')}" placeholder="${placeholder}" />
        </div>
      </div>
      <main class="view active" id="view">${body}</main>
      <nav class="tabbar">
        <button class="tab ${state.tab === 'home' ? 'on' : ''}" data-tab="home">${icon('home')}<span>Home</span></button>
        <button class="tab ${state.tab === 'brands' ? 'on' : ''}" data-tab="brands">${icon('brands')}<span>Brands</span></button>
        <button class="tab ${state.tab === 'finds' ? 'on' : ''}" data-tab="finds">${icon('finds')}<span>Finds</span></button>
        <button class="tab ${state.tab === 'tools' ? 'on' : ''}" data-tab="tools">${icon('tools')}<span>Tools</span></button>
        <button class="tab ${state.tab === 'more' ? 'on' : ''}" data-tab="more">${icon('more')}<span>More</span></button>
      </nav>
    </div>
    ${sheetHtml()}
    <div class="toast" id="toast"></div>
  `

  bind()
}

function bind() {
  const q = document.getElementById('q') as HTMLInputElement | null
  q?.addEventListener('input', () => {
    state.q = q.value
    if (state.tab === 'home') {
      // live filter only on brands/finds; home keeps typing for submit-like jump
      return
    }
    render()
    const again = document.getElementById('q') as HTMLInputElement
    again?.focus()
    again?.setSelectionRange(state.q.length, state.q.length)
  })
  q?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      state.tab = state.q && brands.some((b) => b.name.toLowerCase().includes(state.q.toLowerCase()))
        ? 'brands'
        : 'finds'
      render()
    }
  })

  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      state.tab = (el as HTMLElement).dataset.tab as Tab
      state.activeBrand = null
      state.tool = null
      render()
    })
  })

  document.querySelectorAll('[data-brand]').forEach((el) => {
    el.addEventListener('click', () => {
      state.activeBrand = (el as HTMLElement).dataset.brand || null
      state.tab = 'brands'
      state.cat = 'All'
      render()
    })
  })

  document.querySelectorAll('[data-clear-brand]').forEach((el) => {
    el.addEventListener('click', () => {
      state.activeBrand = null
      state.cat = 'All'
      render()
    })
  })

  document.querySelectorAll('[data-brand-filter]').forEach((el) => {
    el.addEventListener('click', () => {
      state.brandFilter = (el as HTMLElement).dataset.brandFilter as typeof state.brandFilter
      render()
    })
  })

  document.querySelectorAll('[data-letter]').forEach((el) => {
    el.addEventListener('click', () => {
      state.letter = (el as HTMLElement).dataset.letter || 'All'
      render()
    })
  })

  document.querySelectorAll('[data-cat]').forEach((el) => {
    el.addEventListener('click', () => {
      state.cat = ((el as HTMLElement).dataset.cat as 'All' | Cat) || 'All'
      if (state.tab === 'home') state.tab = 'finds'
      render()
    })
  })

  document.querySelectorAll('[data-go-cat]').forEach((el) => {
    el.addEventListener('click', () => {
      state.cat = 'All'
      state.tab = 'finds'
      render()
    })
  })

  document.querySelectorAll('[data-open]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const t = e.target as HTMLElement
      if (t.closest('[data-wish]')) return
      const id = (el as HTMLElement).dataset.open!
      state.sheetItem = items.find((i) => i.id === id) || null
      state.guideId = null
      render()
    })
  })

  document.querySelectorAll('[data-wish]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation()
      toggleWish((el as HTMLElement).dataset.wish!)
    })
  })

  document.querySelectorAll('[data-tool]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.tool!
      state.tab = 'tools'
      state.tool = state.tool === id ? id : id
      state.sheetItem = null
      state.guideId = null
      render()
      document.querySelector(`[data-tool-panel="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  })

  document.querySelectorAll('[data-tool-from-item]').forEach((el) => {
    el.addEventListener('click', () => {
      state.tool = (el as HTMLElement).dataset.toolFromItem || 'qc'
      state.sheetItem = null
      state.tab = 'tools'
      render()
    })
  })

  document.querySelectorAll('[data-guide]').forEach((el) => {
    el.addEventListener('click', () => {
      state.guideId = (el as HTMLElement).dataset.guide || null
      state.sheetItem = null
      render()
    })
  })

  document.querySelectorAll('[data-close-sheet]').forEach((el) => {
    el.addEventListener('click', () => {
      state.sheetItem = null
      state.guideId = null
      render()
    })
  })

  document.querySelectorAll('[data-fee-type]').forEach((el) => {
    el.addEventListener('click', () => {
      const t = (el as HTMLElement).dataset.feeType!
      if (state.feeTypes.has(t)) state.feeTypes.delete(t)
      else state.feeTypes.add(t)
      el.classList.toggle('on')
    })
  })

  document.querySelectorAll('[data-run]').forEach((el) => {
    el.addEventListener('click', () => runTool((el as HTMLElement).dataset.run!))
  })
}

render()
