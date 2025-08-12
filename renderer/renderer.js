const $ = (sel) => document.querySelector(sel);

const envEl = $('#envStatus');
const resEl = $('#results');
const favEl = $('#favorites');
const btnSearch = $('#btnSearch');
const btnExport = $('#btnExport');
const btnGen = $('#btnGen');
const genLang = $('#genLang');
const genTone = $('#genTone');
const genRegion = $('#genRegion');
const descOut = $('#descOut');
const tagsOut = $('#tagsOut');
const customSeeds = $('#customSeeds');
const tagMax = $('#tagMax');
const tagMaxLen = $('#tagMaxLen');
const bannedWords = $('#bannedWords');
const hooksOut = $('#hooksOut');

const genLang = $('#genLang');
const genTone = $('#genTone');
const genRegion = $('#genRegion');
const descOut = $('#descOut');
const tagsOut = $('#tagsOut');
const titleOut = $('#titleOut');
const scriptOut = $('#scriptOut');
const descOutOld = null;
const tagsOut = $('#tagsOut');
const descOut = $('#descOut');

let lastResults = [];
let selectedSnippet = null;

async function init() {
  const env = await window.api.getEnv();
  envEl.textContent = `YouTube API: ${env.YT_API_KEY}, OpenAI: ${env.OPENAI_API_KEY}`;
  await refreshFavs();
}
init();

async function refreshFavs() {
  const favs = await window.api.listFavorites();
  favEl.innerHTML = '';
  favs.forEach(f => {
    const div = document.createElement('div');
    div.className = 'fav';
    div.innerHTML = `
      <div>
        <div><strong>${f.type === 'channel' ? '채널' : f.type}</strong> — ${f.title || f.id}</div>
        <div class="meta">${f.id}</div>
      </div>
      <div>
        <button data-act="search" data-id="${f.id}">검색</button>
        <button data-act="remove" data-id="${f.id}">삭제</button>
      </div>
    `;
    favEl.appendChild(div);
  });

  favEl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = e.target.getAttribute('data-id');
      const act = e.target.getAttribute('data-act');
      if (act === 'remove') {
        await window.api.removeFavorite({ type: 'channel', id });
        await refreshFavs();
      } else if (act === 'search') {
        $('#channelId').value = id;
        search();
      }
    });
  });
}

function renderResults(items) {
  resEl.innerHTML = '';
  const container = document.createElement('div');
  container.className = 'grid';
  items.forEach(it => {
    const vid = it.id.videoId;
    const sn = it.snippet;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${sn.thumbnails?.default?.url}" width="120" height="90" />
      <div>
        <div><strong>${sn.title}</strong></div>
        <div class="meta">${sn.channelTitle} · ${sn.publishedAt?.slice(0,10)}</div>
        <div>
          <span class="badge">CC ${$('#ccOnly').checked ? 'on' : 'off'}</span>
          <button data-vid="${vid}" data-act="pick">선택</button>
          <button data-ch="${sn.channelId}" data-chtitle="${sn.channelTitle}" data-act="fav">채널즐겨찾기</button>
          <a class="badge" href="https://www.youtube.com/watch?v=${vid}" target="_blank">YouTube</a>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
  resEl.appendChild(container);

  resEl.querySelectorAll('button').forEach(btn => {
    const act = btn.getAttribute('data-act');
    if (act === 'pick') {
      btn.addEventListener('click', () => {
        const vid = btn.getAttribute('data-vid');
        const it = lastResults.find(i => i.id.videoId === vid);
        selectedSnippet = it.snippet;
        btnGen.disabled = false;
      });
    }
    if (act === 'fav') {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-ch');
        const title = btn.getAttribute('data-chtitle');
        await window.api.addFavorite({ type: 'channel', id, title });
        await refreshFavs();
      });
    }
  });
}

async function search() {
  const query = $('#query').value.trim();
  const ccOnly = $('#ccOnly').checked;
  const order = $('#order').value;
  const channelId = $('#channelId').value.trim() || undefined;
  const publishedAfter = $('#publishedAfter').value ? new Date($('#publishedAfter').value).toISOString() : undefined;

  const res = await window.api.searchYouTube({ query, ccOnly, order, publishedAfter, channelId, maxResults: 25 });
  if (res.error) { alert(res.error); return; }
  lastResults = res.items || [];
  renderResults(lastResults);
}

btnSearch.addEventListener('click', search);

btnExport.addEventListener('click', async () => {
  const rows = (lastResults || []).map(it => ({
    id: it.id.videoId,
    title: it.snippet.title,
    channel: it.snippet.channelTitle,
    publishedAt: it.snippet.publishedAt
  }));
  // Simple CSV in renderer
  const header = 'id,title,channel,publishedAt\n';
  const data = rows.map(r => [r.id, JSON.stringify(r.title), JSON.stringify(r.channel), r.publishedAt].join(',')).join('\n');
  const blob = new Blob([header + data], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tubescout-export.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

btnGen.addEventListener('click', async () => {
  if (!selectedSnippet) { alert('먼저 결과에서 하나를 선택하세요.'); return; }
  const lang = $('#genLang').value || 'ko';
  const res = await window.api.generateTitleScript({ snippet: selectedSnippet, options: { lang } });
  if (res.error) { alert(res.error); return; }
  titleOut.value = res.title;
  scriptOut.value = res.script;
  tagsOut.value = res.hashtags.join(' ');
  descOut.value = res.description;
});

$('#presetKR').addEventListener('click', () => {
  $('#query').value = '';
  $('#ccOnly').checked = true;
  $('#order').value = 'viewCount';
  $('#publishedAfter').value = new Date(Date.now() - 7*24*60*60*1000).toISOString().split('T')[0];
  search();
});
$('#presetGlobal').addEventListener('click', () => {
  $('#query').value = '';
  $('#ccOnly').checked = true;
  $('#order').value = 'viewCount';
  $('#publishedAfter').value = new Date(Date.now() - 7*24*60*60*1000).toISOString().split('T')[0];
  search();
});


// ===== Coupang → Shorts workflow =====
const cpUrl = $('#cpUrl');
const btnCpFetch = $('#btnCpFetch');
const btnCpRelated = $('#btnCpRelated');
const cpMetaDiv = $('#cpMeta');
const cpRelatedDiv = $('#cpRelated');
const cpCcOnly = $('#cpCcOnly');
const btnCpShotlist = $('#btnCpShotlist');
const cpShotlist = $('#cpShotlist');

let lastProductTitle = '';
let lastProductDesc = '';

btnCpFetch.addEventListener('click', async () => {
  const url = cpUrl.value.trim();
  if (!url) return alert('쿠팡 상품 링크를 입력하세요.');
  const meta = await window.api.fetchCoupang(url);
  if (meta.error) { cpMetaDiv.textContent = '에러: ' + meta.error; return; }
  lastProductTitle = meta.title || '';
  lastProductDesc = meta.description || '';
  cpMetaDiv.innerHTML = `
    <div><strong>제목</strong>: ${meta.title||'-'}</div>
    <div><strong>가격</strong>: ${meta.price||'-'}</div>
    <div><strong>설명</strong>: ${(meta.description||'').slice(0,200)}...</div>
  `;
  btnCpRelated.disabled = !lastProductTitle;
  btnCpShotlist.disabled = !lastProductTitle;
});

btnCpRelated.addEventListener('click', async () => {
  if (!lastProductTitle) return;
  const res = await window.api.searchRelated({ productTitle: lastProductTitle, ccOnly: cpCcOnly.checked, order: 'viewCount', maxResults: 15 });
  if (res.error) { cpRelatedDiv.textContent = '에러: ' + res.error; return; }
  const items = res.items || [];
  const wrap = document.createElement('div');
  wrap.className = 'grid';
  items.forEach(it => {
    const vid = it.id.videoId;
    const sn = it.snippet;
    const ccBadge = cpCcOnly.checked ? '<span class="badge">CC</span>' : '';
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${sn.thumbnails?.default?.url}" width="120" height="90" />
      <div>
        <div><strong>${sn.title}</strong> ${ccBadge}</div>
        <div class="meta">${sn.channelTitle} · ${sn.publishedAt?.slice(0,10)}</div>
        <div>
          <a class="badge" href="https://www.youtube.com/watch?v=${vid}" target="_blank">열기</a>
        </div>
      </div>
    `;
    wrap.appendChild(card);
  });
  cpRelatedDiv.innerHTML = '<h3>관련 영상 (링크만 제공 · 다운로드 미지원)</h3>';
  cpRelatedDiv.appendChild(wrap);
});

btnCpShotlist.addEventListener('click', async () => {
  const title = lastProductTitle || '제품';
  const res = await window.api.generateTitleScript({
    snippet: { title, description: lastProductDesc, channelTitle: 'Product' },
    options: { lang: 'ko', tone: 'hiphop', region: 'KR' }
  });
  const hooks = (res && res.hooks) ? res.hooks : [];
  const hook = hooks[0] || '지금 바로 체크!';
  const plan = [
    `[0–2s] 훅: ${hook}`,
    `[3–7s] USP #1: 핵심 기능 시각 강조 (텍스트 오버레이)`,
    `[8–12s] USP #2: 실제 사용 장면 or 상세샷`,
    `[13–16s] 사회적 증거: 별점/후기 요약(텍스트)`,
    `[17–19s] 가격/혜택: 쿠폰/할인 여부 텍스트`,
    `[20–22s] CTA: 더보기에서 링크 / 쿠팡파트너스 고지`,
    `[23–25s] 로고/채널 구독 유도, 끝 컷`
  ].join('\\n');
  cpShotlist.value = plan;
});