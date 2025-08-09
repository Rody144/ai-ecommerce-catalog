# AI E‑commerce Catalog (Demo)

This is a tiny vanilla‑JS web app that shows a product catalog (12 items) and adds **Smart Natural‑Language Search (Option A)**.

> Example query: `show me running shoes under $100 with good reviews`

## Features
- Product grid with name, price, category, rating, description
- Basic filters: category, min/max price, min rating
- **NLP‑lite search:** parses phrases like *under $100*, *between 50 and 100*, *around 50*, *at least 4 stars*, and category keywords. It scores and ranks matches across title + description.

## How to Run
You need a local static server (because `fetch('products.json')` doesn’t work from `file://`). Any of the below works:

### Option 1: Python (built‑in)
```bash
cd ai-ecommerce-catalog
python3 -m http.server 8080
# then open http://localhost:8080
```

### Option 2: Node
```bash
# using npx
npx serve . -l 8080
# or with http-server
npx http-server -p 8080
```

## Tools / Libraries
- Vanilla HTML/CSS/JS only. No frameworks.

## Notable Assumptions
- “Good reviews” maps to **min rating 4.0**.
- Query parsing is simple and deterministic (regex + keyword scoring).
- Catalog is static JSON for the test. In production this would query a backend or vector store.

## Bonus: Blockchain Integration (ideas)
- **Token‑gated pricing:** users holding a loyalty token get an **on‑chain verified** discount tier; the UI calls a contract to check token balance then applies the price.
- **On‑chain preferences:** opt‑in cart + category preferences signed and stored on a lightweight chain; recommendations can be explained and portable across stores.
- **Loyalty smart contracts:** purchases mint non‑transferable points; redeeming invokes a contract that verifies eligibility and issues time‑limited discount NFTs.

## Video Walkthrough (script)
1. Open the app; show the 12 products.
2. Type: `running shoes under $100 with good reviews` → results ranked, filtered.
3. Show filter bar: choose **Electronics**, set **min rating 4.2** → filtered grid updates.
4. Try: `between 30 and 60 bluetooth speaker` → one or more items match.
5. Clear search; show full catalog again.

## Project Structure
```
ai-ecommerce-catalog/
├── index.html
├── styles.css
├── app.js
└── products.json
```
