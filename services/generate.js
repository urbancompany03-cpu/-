require('dotenv').config();

function normText(t='') {
  return (t||'').replace(/\s+/g,' ').trim();
}

// --- TITLE ---
function titleFromSnippet(snippet, opts={}) {
  const { tone = 'hiphop', lang='ko' } = opts;
  const base = normText(snippet.title || '');
  const channel = normText(snippet.channelTitle || '');
  const picksHipHopKo = [
    `🔥 ${base} | 드럼 뿌셔지는 비트 설명서`,
    `${base} — 808 터지는 순간들`,
    `이게 바로 바운스다: ${base}`,
    `한 방에 훅! ${base} 요점만`,
    `${channel} 히트 포인트: ${base}`
  ];
  const picksHipHopEn = [
    `🔥 ${base} | 808s & bounce recap`,
    `${base} — the moments everyone replays`,
    `Hook in one shot: ${base}`,
    `${channel} highlights: ${base}`,
    `Why it slaps: ${base}`
  ];
  const picksNeutralKo = [
    `지금 뜨는 이유: ${base}`,
    `${base} 한눈에 정리`,
    `핵심만 뽑았다: ${base}`
  ];
  const picksNeutralEn = [
    `Why it's trending: ${base}`,
    `${base} — quick breakdown`,
    `Key moments of ${base}`
  ];

  let pool = picksHipHopKo;
  if (tone !== 'hiphop') pool = (lang==='ko'?picksNeutralKo:picksNeutralEn);
  else pool = (lang==='ko'?picksHipHopKo:picksHipHopEn);

  return pool[Math.floor(Math.random()*pool.length)];
}

// --- SCRIPT ---
function scriptFromSnippet(snippet, opts={}) {
  const { lang='ko', seconds=30, tone='hiphop' } = opts;
  const title = normText(snippet.title || '이 영상');
  const hookKo = tone==='hiphop'
    ? [
        `3초만에 바운스 체크. ${title} 핵심만 박아드립니다.`,
        `지금 트렌드, 비트는 묵직하게. ${title} 한방 정리.`,
        `귀 쫑긋. 훅 들어옵니다 — ${title} 핵심 포인트.`
      ]
    : [
        `3초 요약 시작합니다. ${title} 핵심만.`,
        `지금 뜨는 이유, ${title} 한 번에 정리.`,
        `놓치면 아쉬워요 — ${title} 포인트만 쏙.`
      ];
  const hookEn = tone==='hiphop'
    ? [
        `3-sec bounce check. ${title}, straight to the hits.`,
        `Trend alert, bass heavy. ${title} in one shot.`,
        `Ears up — ${title} key bars only.`
      ]
    : [
        `3-second summary: ${title}.`,
        `Why it's buzzing: ${title}, quick scan.`,
        `Don't miss this — key takeaways of ${title}.`
      ];

  const bodyKo = tone==='hiphop' ? [
    `첫째, 킥-808 라인이 왜 중독적인지 갈무리.`,
    `둘째, 코멘트에서 가장 많이 박제된 '그 구간' 체크.`,
    `마지막, 바로 써먹는 제목/태그 힌트 한 줄.`
  ].join('\n') : [
    `첫째, 사람들이 반복 재생하는 지점.`,
    `둘째, 댓글에서 드러난 공통 주제.`,
    `마지막, 한 줄 인사이트.`
  ].join('\n');

  const bodyEn = tone==='hiphop' ? [
    `First, why the kick–808 line hits so hard.`,
    `Second, the most replayed 'that part' from comments.`,
    `Finally, one title/tag hint you can use now.`
  ].join('\n') : [
    `First, the most replayed moment.`,
    `Second, the common theme in comments.`,
    `Finally, one practical takeaway.`
  ].join('\n');

  const outroKo = tone==='hiphop'
    ? `요약 끝. 다음 비트도 빠르게 캐치하려면 구독/좋아요.`
    : `끝. 더 빠른 요약이 필요하면 구독/좋아요.`;
  const outroEn = tone==='hiphop'
    ? `That's it. Follow for more bass-heavy breakdowns.`
    : `That's the gist. Follow for faster insights.`;

  const hook = (lang==='ko'?hookKo:hookEn)[Math.floor(Math.random()*3)];
  return [hook, '', (lang==='ko'?bodyKo:bodyEn), '', (lang==='ko'?outroKo:outroEn)].join('\n');
}

// --- TAGS & DESCRIPTION ---
function toHashtags(words=[], opts={}) {
  const { max=12 } = opts;
  // rules: lowercase, spaces->'', keep a-z0-9/korean, remove duplicates, start with #
  const seen = new Set();
  const tags = [];
  for (let w of words) {
    if (!w) continue;
    let t = String(w).toLowerCase()
      .replace(/[#]/g,'')
      .replace(/[^a-z0-9\uac00-\ud7a3\s]/g,'')
      .replace(/\s+/g,'');
    if (!t) continue;
    if (seen.has(t)) continue;
    seen.add(t);
    tags.push('#'+t);
    if (tags.length>=max) break;
  }
  return tags;
}

function generateTagsAndDescription(snippet, opts={}) {
  const { lang='ko', tone='hiphop', region='KR' } = opts;
  const title = normText(snippet.title || '');
  const desc = normText(snippet.description || '');
  const channel = normText(snippet.channelTitle || '');

  const seedWords = [
    title, channel,
    ...(desc.split(/\s+/).slice(0,15))
  ];

  // region presets
  const regionSeeds = {
    KR: ['힙합','랩','국힙','비트','808','트랩','룩북','플레이리스트','브금','드라이브'],
    GLOBAL: ['hiphop','trap','808s','beats','freestyle','instrumental','playlist','chill','lofi','car']
  };
  const reg = (region==='GLOBAL'?'GLOBAL':'KR');
  seedWords.push(...regionSeeds[reg]);

  // tone boost
  if (tone==='hiphop') {
    seedWords.push(...['bounce','drums','bass','flow','hook','verse','cypher','street']);
  }

  const hashtags = toHashtags(seedWords, { max: 14 });

  // description templates
  const dKo = tone==='hiphop'
    ? [
        `🎧 힙합 베이스 기반 셀렉트: ${title}`,
        `• 채널: ${channel}`,
        `• 핵심: 808/그루브/후렴 구간`,
        ``,
        `▼ Hashtags`,
        hashtags.join(' ')
      ].join('\n')
    : [
        `📌 요약: ${title}`,
        `• 채널: ${channel}`,
        ``,
        `#` + hashtags.join(' #')
      ].join('\n');

  const dEn = tone==='hiphop'
    ? [
        `🎧 Hip-hop based selection: ${title}`,
        `• Channel: ${channel}`,
        `• Focus: 808/groove/hook moments`,
        ``,
        `▼ Hashtags`,
        hashtags.join(' ')
      ].join('\n')
    : [
        `📌 Summary: ${title}`,
        `• Channel: ${channel}`,
        ``,
        hashtags.join(' ')
      ].join('\n');

  return {
    description: (lang==='ko'?dKo:dEn),
    tags: hashtags
  };
}

async function generateTitleAndScript({ snippet, options }) {
  const opts = options || {};
  const title = titleFromSnippet(snippet, opts);
  const script = scriptFromSnippet(snippet, opts);
  const { description, tags } = generateTagsAndDescription(snippet, opts);
  return { title, script, description, tags };
}



// --- HOOKS (Thumbnail copy bank) ---
function generateHooks({ lang='ko', tone='hiphop' }={}) {
  const koHip = [
    '지금 바로 듣지 않으면 손해',
    '808 터지는 그 순간!',
    '이 훅, 한 번 들으면 끝',
    '오늘 밤, 이 비트로 정리',
    '여기서 터진다 — 바로 그 구간'
  ];
  const koNeu = [
    '3초만에 핵심 포인트',
    '지금 뜨는 이유 공개',
    '다시보게 되는 그 장면',
    '한 줄로 끝내는 요약',
    '놓치면 아쉬운 포인트'
  ];
  const enHip = [
    'Bass hits in 3s',
    'This hook goes crazy',
    '808s that slap',
    'One replay = hooked',
    'Trend moment right here'
  ];
  const enNeu = [
    '3-sec key moment',
    'Why it’s trending',
    'The replayed part',
    'One-line takeaway',
    'Don’t miss this'
  ];
  const pool = (lang==='ko'
    ? (tone==='hiphop'?koHip:koNeu)
    : (tone==='hiphop'?enHip:enNeu));
  // return 5 short hooks for thumbnails/first 5s copy
  return pool.slice(0,5);
}

// Extend region seeds
const REGION_SEEDS = {
  KR: ['힙합','랩','국힙','비트','808','트랩','룩북','플레이리스트','브금','드라이브'],
  GLOBAL: ['hiphop','trap','808s','beats','freestyle','instrumental','playlist','chill','lofi','car'],
  US: ['hiphop','trap','drill','beats','freestyle','club','westcoast','eastcoast','viral','tiktok'],
  JP: ['j-hiphop','jpop','citypop','lofi','beat','tokyo','trap','anime','cover','remix'],
  BR: ['brasil','funk','trapbr','rap','beats','favela','viral','carro','playlist','baixada']
};

function applyBans(arr=[], banned=[]) {
  if (!banned || !banned.length) return arr;
  const bad = new Set(banned.map(x=>String(x).toLowerCase().trim()));
  return arr.filter(x => !bad.has(String(x).toLowerCase().replace(/^#/,'').trim()));
}

// Override: toHashtags with max length/banned handling
function toHashtags(words=[], opts={}) {
  const { max=12, maxLen=24, banned=[] } = opts;
  const seen = new Set();
  const tags = [];
  for (let w of words) {
    if (!w) continue;
    let t = String(w).toLowerCase()
      .replace(/[#]/g,'')
      .replace(/[^a-z0-9\uac00-\ud7a3\s]/g,'')
      .replace(/\s+/g,'');
    if (!t) continue;
    if (t.length > maxLen) continue;
    if (seen.has(t)) continue;
    if (banned.includes(t)) continue;
    seen.add(t);
    tags.push('#'+t);
    if (tags.length>=max) break;
  }
  return tags;
}

function generateTagsAndDescription(snippet, opts={}) {
  const { lang='ko', tone='hiphop', region='KR', customSeeds='', tagMax=14, tagMaxLen=24, bannedWords='' } = opts;
  const title = normText(snippet.title || '');
  const desc = normText(snippet.description || '');
  const channel = normText(snippet.channelTitle || '');

  const seedWords = [
    title, channel,
    ...(desc.split(/\s+/).slice(0,15))
  ];

  // add region seeds
  const regKey = REGION_SEEDS[region] ? region : (region==='GLOBAL'?'GLOBAL':'KR');
  seedWords.push(...REGION_SEEDS[regKey]);

  // add custom seeds (comma or newline separated)
  const extra = String(customSeeds||'').split(/[\n,]/).map(s=>s.trim()).filter(Boolean);
  seedWords.push(...extra);

  // tone boost
  if (tone==='hiphop') {
    seedWords.push(...['bounce','drums','bass','flow','hook','verse','cypher','street']);
  }

  // banned words
  const banned = String(bannedWords||'').split(/[\n,]/).map(s=>s.lower()?.trim?.()??s.strip?.()??s).map(s=>String(s).lower() if false else s)
  // The above messy line may break in JS context; we'll compute banned cleanly below.
  const bannedArr = String(bannedWords||'').split(/[\n,]/).map(s=>s.trim().toLowerCase()).filter(Boolean);

  const hashtags = toHashtags(seedWords, { max: tagMax, maxLen: tagMaxLen, banned: bannedArr });

  // description templates
  const dKo = tone==='hiphop'
    ? [
        `🎧 힙합 베이스 기반 셀렉트: ${title}`,
        `• 채널: ${channel}`,
        `• 포인트: 808/그루브/후렴 구간`,
        ``,
        `▼ Hashtags`,
        hashtags.join(' ')
      ].join('\n')
    : [
        `📌 요약: ${title}`,
        `• 채널: ${channel}`,
        ``,
        hashtags.join(' ')
      ].join('\n');

  const dEn = tone==='hiphop'
    ? [
        `🎧 Hip-hop based selection: ${title}`,
        `• Channel: ${channel}`,
        `• Focus: 808/groove/hook moments`,
        ``,
        `▼ Hashtags`,
        hashtags.join(' ')
      ].join('\n')
    : [
        `📌 Summary: ${title}`,
        `• Channel: ${channel}`,
        ``,
        hashtags.join(' ')
      ].join('\n');

  return {
    description: (lang==='ko'?dKo:dEn),
    tags: hashtags
  };
}

async function generateTitleAndScript({ snippet, options }) {
  const opts = options || {};
  const title = titleFromSnippet(snippet, opts);
  const script = scriptFromSnippet(snippet, opts);
  const { description, tags } = generateTagsAndDescription(snippet, opts);
  const hooks = generateHooks(opts);
  return { title, script, description, tags, hooks };
}

module.exports = { generateTitleAndScript, generateTagsAndDescription, generateHooks, REGION_SEEDS };
