import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

/**
 * Fetch OpenGraph/meta from a Coupang (or any) product URL.
 * Returns { title, description, images[], price? }
 */
export async function fetchProductMeta(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }});
  if (!r.ok) throw new Error(`Fetch failed: ${r.status}`);
  const html = await r.text();
  const $ = cheerio.load(html);

  const get = (sel, attr) => {
    const el = $(sel).first();
    return attr ? el.attr(attr) : el.text();
  }

  const ogTitle = get('meta[property="og:title"]','content') || get('title');
  const ogDesc = get('meta[property="og:description"]','content') || get('meta[name="description"]','content');
  const images = [];
  $('meta[property="og:image"]').each((i,el)=>{
    const u = $(el).attr('content');
    if (u) images.push(u);
  });
  // Try to detect price in page (best-effort)
  let price = $('meta[itemprop="price"]').attr('content') || $('[class*=price]').first().text();
  price = (price||'').replace(/\s+/g,' ').trim();

  return {
    title: (ogTitle||'').trim(),
    description: (ogDesc||'').trim(),
    images,
    price
  };
}
module.exports = { fetchProductMeta };
