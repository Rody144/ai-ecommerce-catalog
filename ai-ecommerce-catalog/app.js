async function loadProducts(){
  const res = await fetch('products.json');
  return await res.json();
}

const byId = id => document.getElementById(id);
const grid = byId('grid');
const resultsMeta = byId('resultsMeta');

let PRODUCTS = [];
let CATEGORIES = new Set();

function render(products){
  grid.innerHTML = '';
  products.forEach(p => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `
      <div class="name">${p.name}</div>
      <div class="price">$${p.price.toFixed(2)}</div>
      <div class="rating">⭐ ${p.rating.toFixed(1)} • ${p.category}</div>
      <div class="desc">${p.description}</div>
    `;
    grid.appendChild(el);
  });
  resultsMeta.textContent = `${products.length} product(s)`;
}

function populateCategories(){
  const sel = byId('categoryFilter');
  const cats = Array.from(CATEGORIES).sort();
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    sel.appendChild(opt);
  });
}

// --- NLP-lite parser ---
function parseQuery(q){
  q = q.toLowerCase();
  const params = {
    priceMax: null,
    priceMin: null,
    minRating: null,
    categories: [],
    keywords: []
  };

  // price patterns
  const UNDER = /(under|less than|below|<=?)\s*\$?\s*(\d+(\.\d+)?)/;
  const OVER  = /(over|more than|above|>=?)\s*\$?\s*(\d+(\.\d+)?)/;
  const BETWEEN = /(between)\s*\$?\s*(\d+(\.\d+)?)\s*(and|to|-)\s*\$?\s*(\d+(\.\d+)?)/;
  const AROUND = /(around|about|~)\s*\$?\s*(\d+(\.\d+)?)/;

  const mBetween = q.match(BETWEEN);
  if(mBetween){
    params.priceMin = parseFloat(mBetween[2]);
    params.priceMax = parseFloat(mBetween[6]);
  }
  const mUnder = q.match(UNDER);
  if(mUnder){ params.priceMax = Math.min(params.priceMax ?? Infinity, parseFloat(mUnder[2])); }
  const mOver = q.match(OVER);
  if(mOver){ params.priceMin = Math.max(params.priceMin ?? 0, parseFloat(mOver[2])); }
  const mAround = q.match(AROUND);
  if(mAround){
    const v = parseFloat(mAround[2]);
    params.priceMin = Math.max(params.priceMin ?? 0, v*0.8);
    params.priceMax = Math.min(params.priceMax ?? Infinity, v*1.2);
  }

  // rating
  const RATING = /(at least|min|>=?)\s*(\d+(\.\d+)?)\s*(stars?|rating)?|(good reviews|highly rated|4\+ stars)/;
  const r = q.match(RATING);
  if(r){
    if(r[2]) params.minRating = parseFloat(r[2]);
    else params.minRating = 4.0;
  }

  // categories from known list
  const knownCats = Array.from(CATEGORIES).map(c => c.toLowerCase());
  knownCats.forEach(c => {
    if(q.includes(c)) params.categories.push(c);
  });

  // keywords (remaining words stripped of stop words and numbers)
  const STOP = new Set('the a an and or with for to under over above between around about show me find search good reviews best cheap budget premium'.split(' '));
  params.keywords = q.split(/[^a-z0-9]+/).filter(w => w && !STOP.has(w) && isNaN(Number(w)));

  return params;
}

// scoring function
function scoreProduct(p, params){
  let score = 0;

  const text = `${p.name} ${p.description} ${p.category}`.toLowerCase();

  // keywords
  params.keywords.forEach(k => { if(text.includes(k)) score += 2; });

  // categories
  if(params.categories.length){
    const hit = params.categories.some(c => p.category.toLowerCase() === c);
    if(hit) score += 4;
    else score -= 2;
  }

  // price/rating filters (hard filters)
  if(params.priceMin != null && p.price < params.priceMin) return -Infinity;
  if(params.priceMax != null && p.price > params.priceMax) return -Infinity;
  if(params.minRating != null && p.rating < params.minRating) return -Infinity;

  // soft preference nudges
  if((params.priceMax != null) && p.price <= params.priceMax) score += 1;
  if((params.priceMin != null) && p.price >= params.priceMin) score += 1;
  if((params.minRating != null)) score += (p.rating - (params.minRating ?? 0)) * 0.2;

  return score;
}

function applyUIFilters(list){
  const cat = byId('categoryFilter').value;
  const minP = parseFloat(byId('minPrice').value);
  const maxP = parseFloat(byId('maxPrice').value);
  const minR = parseFloat(byId('minRating').value);

  return list.filter(p => {
    if(cat && p.category !== cat) return false;
    if(!isNaN(minP) && p.price < minP) return false;
    if(!isNaN(maxP) && p.price > maxP) return false;
    if(!isNaN(minR) && p.rating < minR) return false;
    return true;
  });
}

function runNLSearch(){
  const q = byId('nlq').value.trim();
  if(!q){
    const filtered = applyUIFilters(PRODUCTS);
    render(filtered);
    return;
  }
  const params = parseQuery(q);
  let ranked = PRODUCTS
    .map(p => ({p, s: scoreProduct(p, params)}))
    .filter(x => x.s !== -Infinity)
    .sort((a,b)=> b.s - a.s)
    .map(x => x.p);
  ranked = applyUIFilters(ranked);
  render(ranked);
}

async function init(){
  PRODUCTS = await loadProducts();
  PRODUCTS.forEach(p => CATEGORIES.add(p.category));
  populateCategories();
  render(PRODUCTS);

  byId('searchBtn').addEventListener('click', runNLSearch);
  byId('clearBtn').addEventListener('click', ()=>{
    byId('nlq').value='';
    render(applyUIFilters(PRODUCTS));
  });
  byId('applyFilters').addEventListener('click', ()=>{
    const q = byId('nlq').value.trim();
    if(q) runNLSearch();
    else render(applyUIFilters(PRODUCTS));
  });

  // Enter key
  byId('nlq').addEventListener('keydown', (e)=>{
    if(e.key === 'Enter') runNLSearch();
  });
}

init();
