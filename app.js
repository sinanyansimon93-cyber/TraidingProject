/* ================================================================
   CRYPTOX — app.js
   Works with your original frontend
   - Login required
   - User name/role from JWT/localStorage
   - Dark/light mode
   - Binance live crypto prices
   - Red/green candlestick chart
   - Buy/Sell connected to ASP.NET backend
   - Portfolio/Futures/Markets/More pages
================================================================ */


/* ================================================================
   API + AUTH
================================================================ */

//const API = '/api';
const API = 'https://localhost:7118/api';

function getToken() {
    return localStorage.getItem('token');
}

function parseJwt(token) {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );

        return JSON.parse(json);
    } catch {
        return {};
    }
}

function getPayload() {
    return parseJwt(getToken() || '');
}

function getUsername() {
    const p = getPayload();

    return (
        localStorage.getItem('username') ||
        p.unique_name ||
        p.name ||
        p.Username ||
        p['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
        'User'
    );
}

function getRole() {
    const p = getPayload();

    return (
        localStorage.getItem('role') ||
        p.role ||
        p.Role ||
        p['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
        'Trader'
    );
}

function getBalance() {
    return Number(localStorage.getItem('balance') || 10000);
}

function requireLogin() {
    if (!getToken()) {
        window.location.href = 'Login.html';
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    localStorage.removeItem('balance');

    window.location.href = 'Login.html';
}

function authHeaders() {
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
    };
}

async function readResponse(response) {
    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

function getErrorMessage(data) {
    if (!data) return 'Request failed';
    if (typeof data === 'string') return data;

    return data.message || data.title || JSON.stringify(data);
}

async function apiGet(url) {
    const response = await fetch(`${API}${url}`, {
        method: 'GET',
        headers: authHeaders()
    });

    if (response.status === 401) {
        logout();
        return;
    }

    const data = await readResponse(response);

    if (!response.ok) {
        throw new Error(getErrorMessage(data));
    }

    return data;
}

async function apiPost(url, body) {
    const response = await fetch(`${API}${url}`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body)
    });

    if (response.status === 401) {
        logout();
        return;
    }

    const data = await readResponse(response);

    if (!response.ok) {
        throw new Error(getErrorMessage(data));
    }

    return data;
}

/* ================================================================
   MARKET DATA
================================================================ */

const DB = {
    crypto: [
        { id: 'BTC', name: 'Bitcoin', pair: 'BTC/USDT', symbol: 'BTCUSDT', price: 0, base: 67000, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#f7931a', icon: '₿', type: 'crypto' },
        { id: 'ETH', name: 'Ethereum', pair: 'ETH/USDT', symbol: 'ETHUSDT', price: 0, base: 3500, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#627eea', icon: 'Ξ', type: 'crypto' },
        { id: 'SOL', name: 'Solana', pair: 'SOL/USDT', symbol: 'SOLUSDT', price: 0, base: 170, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#9945ff', icon: 'S', type: 'crypto' },
        { id: 'BNB', name: 'BNB', pair: 'BNB/USDT', symbol: 'BNBUSDT', price: 0, base: 590, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#f3ba2f', icon: 'B', type: 'crypto' },
        { id: 'XRP', name: 'XRP', pair: 'XRP/USDT', symbol: 'XRPUSDT', price: 0, base: 0.52, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#346aa9', icon: 'X', type: 'crypto' },
        { id: 'ADA', name: 'Cardano', pair: 'ADA/USDT', symbol: 'ADAUSDT', price: 0, base: 0.45, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#0033ad', icon: 'A', type: 'crypto' },
        { id: 'DOGE', name: 'Dogecoin', pair: 'DOGE/USDT', symbol: 'DOGEUSDT', price: 0, base: 0.12, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#c2a633', icon: 'D', type: 'crypto' },
        { id: 'AVAX', name: 'Avalanche', pair: 'AVAX/USDT', symbol: 'AVAXUSDT', price: 0, base: 34, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#e84142', icon: 'V', type: 'crypto' },
        { id: 'LINK', name: 'Chainlink', pair: 'LINK/USDT', symbol: 'LINKUSDT', price: 0, base: 14, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#2a5ada', icon: 'L', type: 'crypto' },
        { id: 'DOT', name: 'Polkadot', pair: 'DOT/USDT', symbol: 'DOTUSDT', price: 0, base: 7, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#e6007a', icon: 'P', type: 'crypto' },
        { id: 'POL', name: 'Polygon', pair: 'POL/USDT', symbol: 'POLUSDT', price: 0, base: 0.89, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#8247e5', icon: 'P', type: 'crypto' },
        { id: 'UNI', name: 'Uniswap', pair: 'UNI/USDT', symbol: 'UNIUSDT', price: 0, base: 9, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#ff007a', icon: 'U', type: 'crypto' },
        { id: 'ATOM', name: 'Cosmos', pair: 'ATOM/USDT', symbol: 'ATOMUSDT', price: 0, base: 8, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#2e3148', icon: 'C', type: 'crypto' },
        { id: 'NEAR', name: 'NEAR Protocol', pair: 'NEAR/USDT', symbol: 'NEARUSDT', price: 0, base: 5, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#00c08b', icon: 'N', type: 'crypto' },
        { id: 'LTC', name: 'Litecoin', pair: 'LTC/USDT', symbol: 'LTCUSDT', price: 0, base: 87, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#bfbbbb', icon: 'Ł', type: 'crypto' },
        { id: 'OP', name: 'Optimism', pair: 'OP/USDT', symbol: 'OPUSDT', price: 0, base: 2.34, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#ff0420', icon: 'O', type: 'crypto' },
        { id: 'ARB', name: 'Arbitrum', pair: 'ARB/USDT', symbol: 'ARBUSDT', price: 0, base: 1.12, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#28a0f0', icon: 'AR', type: 'crypto' },
        { id: 'SUI', name: 'Sui', pair: 'SUI/USDT', symbol: 'SUIUSDT', price: 0, base: 1.87, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#4da2ff', icon: 'Su', type: 'crypto' },
        { id: 'INJ', name: 'Injective', pair: 'INJ/USDT', symbol: 'INJUSDT', price: 0, base: 24, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#00b2ff', icon: 'I', type: 'crypto' },
        { id: 'S', name: 'Sonic', pair: 'S/USDT', symbol: 'SUSDT', price: 0, base: 0.67, chg24: 0, high24: 0, low24: 0, volumeBase: 0, volumeQuote: 0, vol24: '—', color: '#1969ff', icon: 'S', type: 'crypto' }
    ],

    stocks: [
        { id: 'AAPL', name: 'Apple Inc.', pair: 'AAPL/USD', price: 189.34, base: 189.34, chg24: 1.23, chg7: 3.40, mcap: '$2.91T', vol24: '$8.2B', color: '#a2aaad', icon: '🍎', type: 'stock' },
        { id: 'MSFT', name: 'Microsoft', pair: 'MSFT/USD', price: 412.56, base: 412.56, chg24: 0.87, chg7: 2.10, mcap: '$3.07T', vol24: '$6.8B', color: '#00a4ef', icon: 'M', type: 'stock' },
        { id: 'NVDA', name: 'NVIDIA', pair: 'NVDA/USD', price: 875.23, base: 875.23, chg24: 3.45, chg7: 8.70, mcap: '$2.16T', vol24: '$22.4B', color: '#76b900', icon: 'N', type: 'stock' },
        { id: 'GOOGL', name: 'Alphabet', pair: 'GOOGL/USD', price: 178.90, base: 178.90, chg24: -0.54, chg7: 1.20, mcap: '$2.23T', vol24: '$5.1B', color: '#4285f4', icon: 'G', type: 'stock' },
        { id: 'AMZN', name: 'Amazon', pair: 'AMZN/USD', price: 186.45, base: 186.45, chg24: 1.80, chg7: 4.50, mcap: '$1.97T', vol24: '$7.3B', color: '#ff9900', icon: 'A', type: 'stock' },
        { id: 'META', name: 'Meta', pair: 'META/USD', price: 512.34, base: 512.34, chg24: 2.34, chg7: 5.60, mcap: '$1.30T', vol24: '$6.0B', color: '#0866ff', icon: 'M', type: 'stock' },
        { id: 'TSLA', name: 'Tesla', pair: 'TSLA/USD', price: 178.23, base: 178.23, chg24: -2.10, chg7: -4.80, mcap: '$568B', vol24: '$12.1B', color: '#cc0000', icon: 'T', type: 'stock' },
        { id: 'AMD', name: 'AMD', pair: 'AMD/USD', price: 164.42, base: 164.42, chg24: 1.31, chg7: 3.80, mcap: '$265B', vol24: '$4.6B', color: '#ed1c24', icon: 'A', type: 'stock' }
    ],

    get all() {
        return [...this.crypto, ...this.stocks];
    },

    find(idOrSymbol) {
        return this.all.find(a =>
            a.id === idOrSymbol ||
            a.symbol === idOrSymbol ||
            a.pair === idOrSymbol ||
            `${a.id}USDT` === idOrSymbol
        );
    }
};

/* ================================================================
   STATE
================================================================ */

let activePairId = 'BTC';
let activeFormSide = 'buy';
let activeTF = '1h';
let currentPage = 'trade';

let chart;
let candleSeries;
let volumeSeries;
let pnlMiniChart;
let pnlLineSeries;

let tickerSocket = null;
let klineSocket = null;

let marketFilter = 'all';
let pairFilter = 'all';
let tradeFilter = 'all';

let backendOpenTrades = [];
let allTrades = [];

const BINANCE_REST = 'https://api.binance.com/api/v3';
const BINANCE_WS = 'wss://stream.binance.com:9443/stream?streams=';

const TF_MS = {
    '1m': 60000,
    '5m': 300000,
    '15m': 900000,
    '1h': 3600000,
    '4h': 14400000,
    '1d': 86400000,
    '1w': 604800000
};

/* ================================================================
   USER UI + THEME
================================================================ */

function initUserUI() {
    const username = getUsername();
    const role = getRole();
    const balance = getBalance();

    setText('userNameText', username);
    setText('userRoleText', role);
    setText('moreUserName', username);
    setText('moreUserRole', role);
    setText('moreBalance', '$' + fmtNum(balance));
    setText('walletAmount', '$' + fmtNum(balance));
    setText('formAvail', '$' + fmtNum(balance) + ' USDT');
    setText('portWalletBalance', '$' + fmtNum(balance));

    const avatar = document.getElementById('userAvatar');
    if (avatar) avatar.textContent = username.slice(0, 2).toUpperCase();

    const adminBtn = document.getElementById('adminNavBtn');
    if (adminBtn && role === 'Admin') {
        adminBtn.style.display = 'inline-flex';
    }
}

function initTheme() {
    const theme = localStorage.getItem('theme') || 'dark';
    document.body.classList.toggle('light', theme === 'light');
}

function toggleTheme() {
    const isLight = document.body.classList.toggle('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');

    if (chart) {
        chart.applyOptions({
            layout: {
                background: { color: 'transparent' },
                textColor: isLight ? '#111827' : '#8a96ad'
            },
            grid: {
                vertLines: {
                    color: isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.04)'
                },
                horzLines: {
                    color: isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.04)'
                }
            }
        });
    }
}

/* ================================================================
   LIVE CRYPTO PRICES
================================================================ */

function useFallbackCryptoPrices() {
    DB.crypto.forEach(asset => {
        if (!asset.price) asset.price = asset.base;
        asset.high24 = asset.price * 1.015;
        asset.low24 = asset.price * 0.985;
    });

    refreshAllMarketUI();
}

async function loadInitialCryptoPrices() {
    try {
        const response = await fetch(`${BINANCE_REST}/ticker/24hr`);
        if (!response.ok) throw new Error('Binance price error');

        const data = await response.json();
        const map = new Map(data.map(x => [x.symbol, x]));

        DB.crypto.forEach(asset => {
            const ticker = map.get(asset.symbol);
            if (ticker) applyCryptoTicker(asset, ticker);
        });

        refreshAllMarketUI();
        updateActivePairUI(false);
    } catch (error) {
        console.error(error);
        useFallbackCryptoPrices();
    }
}

function applyCryptoTicker(asset, ticker) {
    asset.price = parseFloat(ticker.lastPrice ?? ticker.c ?? asset.price ?? asset.base);
    asset.chg24 = parseFloat(ticker.priceChangePercent ?? ticker.P ?? 0);
    asset.high24 = parseFloat(ticker.highPrice ?? ticker.h ?? asset.price);
    asset.low24 = parseFloat(ticker.lowPrice ?? ticker.l ?? asset.price);
    asset.volumeBase = parseFloat(ticker.volume ?? ticker.v ?? 0);
    asset.volumeQuote = parseFloat(ticker.quoteVolume ?? ticker.q ?? 0);
    asset.vol24 = formatVolume(asset.volumeQuote);
}

function startCryptoTickerSocket() {
    stopCryptoTickerSocket();

    const streams = DB.crypto.map(c => `${c.symbol.toLowerCase()}@ticker`).join('/');
    tickerSocket = new WebSocket(BINANCE_WS + streams);

    tickerSocket.onmessage = event => {
        try {
            const message = JSON.parse(event.data);
            const ticker = message.data;

            if (!ticker || !ticker.s) return;

            const asset = DB.crypto.find(x => x.symbol === ticker.s);
            if (!asset) return;

            const oldPrice = asset.price || asset.base;

            applyCryptoTicker(asset, ticker);
            updateAssetUI(asset, asset.price >= oldPrice);

            if (asset.id === activePairId) {
                updateActivePairUI(asset.price >= oldPrice);
                updateFormTotal();
                renderOrderBook();
            }

            if (currentPage === 'portfolio') {
                renderHoldings();
            }
        } catch (error) {
            console.error(error);
        }
    };

    tickerSocket.onerror = error => console.error(error);

    tickerSocket.onclose = () => {
        setTimeout(startCryptoTickerSocket, 4000);
    };
}

function stopCryptoTickerSocket() {
    if (tickerSocket) {
        tickerSocket.onclose = null;
        tickerSocket.close();
        tickerSocket = null;
    }
}

function startStockDemoPrices() {
    setInterval(() => {
        DB.stocks.forEach(stock => {
            const old = stock.price;
            const drift = (Math.random() - 0.5) * 0.003;

            stock.price = Math.max(stock.price * (1 + drift), 0.01);
            stock.price = roundByPrice(stock.price);
            stock.chg24 = ((stock.price - stock.base) / stock.base) * 100;

            updateAssetUI(stock, stock.price >= old);
        });
    }, 3000);
}

/* ================================================================
   UI MARKET UPDATE
================================================================ */

function refreshAllMarketUI() {
    DB.all.forEach(asset => updateAssetUI(asset, false));
    renderPairList(document.getElementById('pairSearch')?.value || '');

    if (currentPage === 'markets') {
        renderMarkets(marketFilter, document.getElementById('mktSearch')?.value || '');
    }
}

function updateAssetUI(asset, up = true) {
    const row = document.querySelector(`.pair-row[data-id="${asset.id}"]`);

    if (row) {
        const priceEl = row.querySelector('.pair-price');
        const chgEl = row.querySelector('.pair-chg');

        if (priceEl) priceEl.textContent = fmtPrice(asset.price || asset.base);

        if (chgEl) {
            chgEl.textContent = fmtChg(asset.chg24);
            chgEl.className = `pair-chg ${asset.chg24 >= 0 ? 'pos' : 'neg'}`;
        }

        flashEl(row, up);
    }

    const marketPrice = document.querySelector(`[data-mid="${asset.id}"]`);
    if (marketPrice) {
        marketPrice.textContent = fmtPrice(asset.price || asset.base);
        numFlash(marketPrice, up);
    }

    const marketChange = document.querySelector(`[data-chg="${asset.id}"]`);
    if (marketChange) {
        marketChange.textContent = fmtChg(asset.chg24);
        marketChange.className = `change-badge ${asset.chg24 >= 0 ? 'pos' : 'neg'}`;
    }

    const marketVol = document.querySelector(`[data-vol="${asset.id}"]`);
    if (marketVol) {
        marketVol.textContent = asset.vol24 || '—';
    }
}

function updateActivePairUI(up = true) {
    const asset = DB.find(activePairId);
    if (!asset) return;

    const price = asset.price || asset.base;

    setText('chartSym', asset.pair);
    setText('chartLivePrice', fmtPrice(price));
    setText('hdr-price', fmtPrice(price));
    setText('hdr-high', fmtPrice(asset.high24 || price * 1.015));
    setText('hdr-low', fmtPrice(asset.low24 || price * 0.985));
    setText('hdr-vol', formatBaseVolume(asset.volumeBase || 0));
    setText('hdr-volq', formatVolume(asset.volumeQuote || 0));
    setText('formUnit', asset.id);

    const badge = document.getElementById('chartChangeBadge');
    if (badge) {
        badge.textContent = fmtChg(asset.chg24);
        badge.className = `change-badge ${asset.chg24 >= 0 ? 'pos' : 'neg'}`;
    }

    const hdrChange = document.getElementById('hdr-change');
    if (hdrChange) {
        hdrChange.textContent = `${asset.chg24 >= 0 ? '▲ +' : '▼ '}${Math.abs(asset.chg24).toFixed(2)}%`;
        hdrChange.className = `change-badge ${asset.chg24 >= 0 ? 'pos' : 'neg'}`;
    }

    const formPrice = document.getElementById('formPrice');
    if (formPrice && document.activeElement !== formPrice) {
        formPrice.value = formatInputPrice(price);
    }

    const submit = document.getElementById('formSubmitBtn');
    if (submit) {
        submit.textContent = `${activeFormSide === 'buy' ? 'Buy' : 'Sell'} ${asset.id}`;
    }

    const livePrice = document.getElementById('chartLivePrice');
    if (livePrice) numFlash(livePrice, up);
}

/* ================================================================
   CHART
================================================================ */

function initChart() {
    const el = document.getElementById('mainChart');
    if (!el || typeof LightweightCharts === 'undefined') return;

    chart = LightweightCharts.createChart(el, {
        width: el.clientWidth,
        height: el.clientHeight || 340,
        layout: {
            background: { color: 'transparent' },
            textColor: document.body.classList.contains('light') ? '#111827' : '#8a96ad',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 11
        },
        grid: {
            vertLines: {
                color: document.body.classList.contains('light')
                    ? 'rgba(15,23,42,0.08)'
                    : 'rgba(255,255,255,0.04)'
            },
            horzLines: {
                color: document.body.classList.contains('light')
                    ? 'rgba(15,23,42,0.08)'
                    : 'rgba(255,255,255,0.04)'
            }
        },
        timeScale: {
            borderColor: 'rgba(255,255,255,0.06)',
            timeVisible: true,
            secondsVisible: false
        },
        rightPriceScale: {
            borderColor: 'rgba(255,255,255,0.06)'
        }
    });

    candleSeries = chart.addCandlestickSeries({
        upColor: '#0ecb81',
        downColor: '#f6465d',
        borderUpColor: '#0ecb81',
        borderDownColor: '#f6465d',
        wickUpColor: '#0ecb81',
        wickDownColor: '#f6465d'
    });

    volumeSeries = chart.addHistogramSeries({
        priceFormat: { type: 'volume' },
        priceScaleId: ''
    });

    volumeSeries.priceScale().applyOptions({
        scaleMargins: { top: 0.82, bottom: 0 }
    });

    loadChartPair(activePairId);

    new ResizeObserver(() => {
        chart.applyOptions({
            width: el.clientWidth,
            height: el.clientHeight || 340
        });
    }).observe(el);
}

async function loadChartPair(id) {
    const asset = DB.find(id);
    if (!asset || !candleSeries || !volumeSeries) return;

    stopKlineSocket();

    if (asset.type === 'crypto') {
        await loadBinanceCandles(asset);
        startKlineSocket(asset);
    } else {
        const candles = buildFallbackCandles(asset.price || asset.base, 180, TF_MS[activeTF]);
        setChartData(candles);
    }
}

async function loadBinanceCandles(asset) {
    try {
        const url = `${BINANCE_REST}/klines?symbol=${asset.symbol}&interval=${activeTF}&limit=180`;
        const response = await fetch(url);

        if (!response.ok) throw new Error('Candle load failed');

        const data = await response.json();

        const candles = data.map(k => ({
            time: Math.floor(k[0] / 1000),
            open: parseFloat(k[1]),
            high: parseFloat(k[2]),
            low: parseFloat(k[3]),
            close: parseFloat(k[4]),
            volume: parseFloat(k[5])
        }));

        setChartData(candles);
    } catch {
        setChartData(buildFallbackCandles(asset.price || asset.base, 180, TF_MS[activeTF]));
    }
}

function startKlineSocket(asset) {
    const url = `${BINANCE_WS}${asset.symbol.toLowerCase()}@kline_${activeTF}`;

    klineSocket = new WebSocket(url);

    klineSocket.onmessage = event => {
        try {
            const message = JSON.parse(event.data);
            const k = message.data?.k;

            if (!k) return;

            const candle = {
                time: Math.floor(k.t / 1000),
                open: parseFloat(k.o),
                high: parseFloat(k.h),
                low: parseFloat(k.l),
                close: parseFloat(k.c),
                volume: parseFloat(k.v)
            };

            candleSeries.update({
                time: candle.time,
                open: candle.open,
                high: candle.high,
                low: candle.low,
                close: candle.close
            });

            volumeSeries.update({
                time: candle.time,
                value: candle.volume,
                color: candle.close >= candle.open
                    ? 'rgba(14,203,129,0.3)'
                    : 'rgba(246,70,93,0.3)'
            });
        } catch (error) {
            console.error(error);
        }
    };
}

function stopKlineSocket() {
    if (klineSocket) {
        klineSocket.close();
        klineSocket = null;
    }
}

function setChartData(candles) {
    candleSeries.setData(candles.map(c => ({
        time: c.time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close
    })));

    volumeSeries.setData(candles.map(c => ({
        time: c.time,
        value: c.volume,
        color: c.close >= c.open
            ? 'rgba(14,203,129,0.3)'
            : 'rgba(246,70,93,0.3)'
    })));

    chart.timeScale().fitContent();
}

function buildFallbackCandles(basePrice, count, interval) {
    const candles = [];
    let lastClose = basePrice || 100;

    for (let i = count; i > 0; i--) {
        const time = Math.floor((Date.now() - i * interval) / 1000);
        const open = lastClose;
        const close = Math.max(open * (1 + (Math.random() - 0.5) * 0.02), 0.000001);
        const high = Math.max(open, close) * (1 + Math.random() * 0.008);
        const low = Math.min(open, close) * (1 - Math.random() * 0.008);
        const volume = Math.random() * 1000 + 100;

        candles.push({
            time,
            open: roundByPrice(open),
            high: roundByPrice(high),
            low: roundByPrice(low),
            close: roundByPrice(close),
            volume: +volume.toFixed(2)
        });

        lastClose = close;
    }

    return candles;
}

function setTF(btn) {
    document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    activeTF = btn.dataset.tf || '1h';

    loadChartPair(activePairId);
}

/* ================================================================
   PAIRS + MARKETS
================================================================ */

function renderPairList(filter = '') {
    const container = document.getElementById('pairList');
    if (!container) return;

    const q = filter.toLowerCase();
    let assets = [...DB.crypto];

    if (pairFilter === 'top') {
        assets.sort((a, b) => Math.abs(b.chg24 || 0) - Math.abs(a.chg24 || 0));
    }

    if (pairFilter === 'new') {
        assets = assets.slice(-8);
    }

    if (pairFilter === 'fav') {
        assets = assets.filter(a => ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'].includes(a.id));
    }

    const filtered = q
        ? assets.filter(a => a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q))
        : assets;

    container.innerHTML = filtered.map(a => `
        <div class="pair-row ${a.id === activePairId ? 'active' : ''}"
             data-id="${a.id}"
             onclick="selectPair('${a.id}')">
            <div>
                <span class="pair-sym">${a.id}</span>
                <span class="pair-quot">/USDT</span>
            </div>
            <span class="pair-price">${fmtPrice(a.price || a.base)}</span>
            <span class="pair-chg ${a.chg24 >= 0 ? 'pos' : 'neg'}">${fmtChg(a.chg24)}</span>
        </div>
    `).join('');
}

function selectPair(id) {
    activePairId = id;

    document.querySelectorAll('.pair-row').forEach(row => {
        row.classList.toggle('active', row.dataset.id === id);
    });

    updateActivePairUI(false);
    loadChartPair(id);
    renderOrderBook();
    renderRecentTradesMini();
}

function renderMarkets(filter = 'all', query = '') {
    const tbody = document.getElementById('marketsBody');
    if (!tbody) return;

    let assets = filter === 'crypto'
        ? DB.crypto
        : filter === 'stocks'
            ? DB.stocks
            : DB.all;

    if (query) {
        const q = query.toLowerCase();
        assets = assets.filter(a => a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q));
    }

    tbody.innerHTML = assets.map((a, i) => `
        <tr class="mkt-row">
            <td style="color:var(--muted)">${i + 1}</td>
            <td>
                <div class="asset-cell">
                    <div class="asset-icon" style="background:${a.color}22;color:${a.color}">
                        ${String(a.icon).length <= 2 ? a.icon : '●'}
                    </div>
                    <div>
                        <span class="asset-name">${a.id}</span>
                        <span class="asset-tick">${a.name}</span>
                    </div>
                </div>
            </td>
            <td class="mono" data-mid="${a.id}" style="color:var(--txt-1);font-weight:500">
                ${fmtPrice(a.price || a.base)}
            </td>
            <td>
                <span data-chg="${a.id}" class="change-badge ${a.chg24 >= 0 ? 'pos' : 'neg'}">
                    ${fmtChg(a.chg24)}
                </span>
            </td>
            <td class="mono ${a.chg7 >= 0 ? 'pos' : 'neg'}">${fmtChg(a.chg7 || 0)}</td>
            <td class="mono" style="color:var(--txt-2)">${a.mcap || '—'}</td>
            <td data-vol="${a.id}" class="mono" style="color:var(--txt-2)">${a.vol24 || '—'}</td>
            <td>${miniSparkSVG(genSparkData(a.chg24 || 0), a.chg24 >= 0)}</td>
            <td>
                <button class="trade-link-btn" onclick="goTrade('${a.id}')">Trade</button>
            </td>
        </tr>
    `).join('');
}

function goTrade(id) {
    switchPage('trade');

    setTimeout(() => {
        selectPair(id);
    }, 50);
}

function filterMarkets(filter, btn) {
    document.querySelectorAll('.mkt-tab').forEach(b => b.classList.remove('active'));
    btn?.classList.add('active');

    marketFilter = filter;

    renderMarkets(filter, document.getElementById('mktSearch')?.value || '');
}

/* ================================================================
   ORDER BOOK
================================================================ */

function genOrderBook(midPrice, depth = 12) {
    const asks = [];
    const bids = [];

    let askPrice = midPrice;
    let bidPrice = midPrice;

    for (let i = 0; i < depth; i++) {
        askPrice += midPrice * (0.00005 + Math.random() * 0.0002);

        const amount = +(Math.random() * 5 + 0.01).toFixed(4);

        asks.push({
            price: askPrice,
            amount,
            totalUSDT: askPrice * amount
        });
    }

    for (let i = 0; i < depth; i++) {
        bidPrice -= midPrice * (0.00005 + Math.random() * 0.0002);

        const amount = +(Math.random() * 5 + 0.01).toFixed(4);

        bids.push({
            price: bidPrice,
            amount,
            totalUSDT: bidPrice * amount
        });
    }

    const maxTotal = Math.max(
        ...asks.map(x => x.totalUSDT),
        ...bids.map(x => x.totalUSDT),
        1
    );

    return {
        asks,
        bids,
        maxTotal,
        spread: asks[0].price - bids[0].price
    };
}

function renderOrderBook() {
    const asset = DB.find(activePairId);
    if (!asset) return;

    const price = asset.price || asset.base;
    const ob = genOrderBook(price);
    const dec = priceDec(price);

    const asksHTML = ob.asks.slice(0, 8).map(row => {
        const pct = (row.totalUSDT / ob.maxTotal * 100).toFixed(1);

        return `
            <div class="ob-row ask">
                <div class="ob-fill" style="width:${pct}%"></div>
                <span class="price mono">${row.price.toFixed(dec)}</span>
                <span class="mono" style="color:var(--txt-2)">${row.amount}</span>
                <span class="mono" style="color:var(--muted)">$${fmtNum(row.totalUSDT)}</span>
            </div>
        `;
    }).join('');

    const bidsHTML = ob.bids.slice(0, 8).map(row => {
        const pct = (row.totalUSDT / ob.maxTotal * 100).toFixed(1);

        return `
            <div class="ob-row bid">
                <div class="ob-fill" style="width:${pct}%"></div>
                <span class="price mono">${row.price.toFixed(dec)}</span>
                <span class="mono" style="color:var(--txt-2)">${row.amount}</span>
                <span class="mono" style="color:var(--muted)">$${fmtNum(row.totalUSDT)}</span>
            </div>
        `;
    }).join('');

    setHTML('obAsks', asksHTML);
    setHTML('obBids', bidsHTML);

    const midEl = document.getElementById('obMidPrice');
    if (midEl) {
        midEl.textContent = fmtPrice(price).replace('$', '');
        midEl.className = `ob-mid-price ${asset.chg24 >= 0 ? 'pos' : 'neg'}`;
    }

    const spreadPercent = (ob.spread / price) * 100;

    setText(
        'obSpread',
        `Spread $${ob.spread.toFixed(dec)} (${spreadPercent.toFixed(3)}%)`
    );
}

function renderRecentTradesMini() {
    const asset = DB.find(activePairId);
    const el = document.getElementById('recentTradesMini');

    if (!asset || !el) return;

    const price = asset.price || asset.base;
    let time = Date.now();

    const trades = [];

    for (let i = 0; i < 12; i++) {
        const side = Math.random() > 0.5 ? 'buy' : 'sell';

        trades.push({
            side,
            price: roundByPrice(price * (1 + (Math.random() - 0.5) * 0.001)),
            qty: +(Math.random() * 2 + 0.001).toFixed(4),
            time: new Date(time)
        });

        time -= Math.floor(Math.random() * 8000 + 500);
    }

    el.innerHTML = trades.map(t => `
        <div class="rt-row">
            <span class="${t.side === 'buy' ? 'pos' : 'neg'}">${t.price}</span>
            <span style="color:var(--txt-2)">${t.qty}</span>
            <span style="color:var(--muted)">${fmtTime(t.time)}</span>
        </div>
    `).join('');
}

/* ================================================================
   BACKEND TRADES / PORTFOLIO
================================================================ */

async function placeOrder() {
    const asset = DB.find(activePairId);
    const price = Number(document.getElementById('formPrice')?.value || 0);
    const quantity = Number(document.getElementById('formAmount')?.value || 0);

    if (!asset || !price || !quantity) {
        showToast('error', 'Invalid Order', 'Please enter price and amount');
        return;
    }

    const body = {
        symbol: asset.symbol || asset.id,
        type: activeFormSide === 'buy' ? 'Buy' : 'Sell',
        quantity,
        price
    };

    try {
        await apiPost('/Trade/open', body);

        showToast(
            'success',
            'Order Saved',
            `${body.type} ${quantity} ${asset.id} @ $${fmtNum(price)}`
        );

        const amountEl = document.getElementById('formAmount');
        if (amountEl) amountEl.value = '';

        updateFormTotal();

        await loadBackendData();
    } catch (error) {
        showToast('error', 'Order Failed', error.message);
    }
}

async function loadBackendData() {
    await Promise.allSettled([
        loadBackendOpenTrades(),
        loadBackendClosedTrades(),
        loadBackendPortfolio()
    ]);
}

async function loadBackendOpenTrades() {
    try {
        const data = await apiGet('/Trade/open');
        backendOpenTrades = normalizeArray(data);

        renderBackendOpenTrades(backendOpenTrades);
        renderBackendFutures(backendOpenTrades);
        renderPositions();
        renderHoldings();

        setText('portOpenCount', backendOpenTrades.length);
    } catch (error) {
        console.warn('Open trades load failed:', error.message);
    }
}

async function loadBackendClosedTrades() {
    try {
        const data = await apiGet('/Trade/closed');
        const trades = normalizeArray(data);

        allTrades = trades.map(t => {
            const symbol = readProp(t, ['symbol', 'Symbol'], '—');
            const type = readProp(t, ['type', 'Type'], 'Buy');
            const price = Number(readProp(t, ['openPrice', 'OpenPrice', 'price', 'Price'], 0));
            const quantity = Number(readProp(t, ['quantity', 'Quantity'], 0));
            const pnl = readProp(t, ['profitLoss', 'ProfitLoss', 'pnl', 'Pnl'], null);

            return {
                dateStr: String(
                    readProp(t, ['closedAt', 'ClosedAt', 'openedAt', 'OpenedAt', 'createdAt', 'CreatedAt'], nowDateTime())
                ).slice(0, 19).replace('T', ' '),
                pair: formatPair(symbol),
                side: String(type).toLowerCase(),
                price,
                amount: quantity,
                total: price * quantity,
                pnl
            };
        });

        renderHistoryOrders();

        if (currentPage === 'portfolio') {
            renderTradeHistory(tradeFilter);
        }
    } catch (error) {
        console.warn('Closed trades load failed:', error.message);
    }
}

async function loadBackendPortfolio() {
    try {
        const portfolio = await apiGet('/Trade/portfolio');

        if (!portfolio) return;

        const balance = readProp(portfolio, ['balance', 'Balance'], null);
        const totalValue = readProp(portfolio, ['totalValue', 'TotalValue', 'totalPortfolioValue'], null);
        const unrealized = readProp(portfolio, ['unrealizedPnL', 'UnrealizedPnL', 'unrealizedPnl'], null);

        if (balance !== null && balance !== undefined) {
            localStorage.setItem('balance', Number(balance));
        }
        // Always refresh balance display after every portfolio fetch
        initUserUI();

        if (totalValue !== null && totalValue !== undefined) {
            setText('portTotalVal', '$' + fmtNum(totalValue));
        }

        const unrealizedEl = document.getElementById('portUnrealPnl');

        if (unrealizedEl && unrealized !== null && unrealized !== undefined) {
            const n = Number(unrealized);

            unrealizedEl.textContent =
                `${n >= 0 ? '+' : '-'}$${fmtNum(Math.abs(n))}`;

            unrealizedEl.className =
                `port-sum-val ${n >= 0 ? 'pos' : 'neg'}`;
        }
    } catch (error) {
        console.warn('Portfolio load failed:', error.message);
    }
}

function normalizeArray(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.trades)) return data.trades;
    if (Array.isArray(data?.openTrades)) return data.openTrades;

    return [];
}

function renderBackendOpenTrades(trades) {
    const tbody = document.getElementById('openOrdersBody');

    if (!tbody) return;

    if (!trades.length) {
        tbody.innerHTML =
            `<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--muted)">No open orders</td></tr>`;

        setText('openOrderCount', '0');
        return;
    }

    setText('openOrderCount', trades.length);

    tbody.innerHTML = trades.map(t => {
        const id = readProp(t, ['id', 'Id'], '');
        const symbol = readProp(t, ['symbol', 'Symbol'], '—');
        const type = readProp(t, ['type', 'Type'], 'Buy');
        const price = Number(readProp(t, ['openPrice', 'OpenPrice', 'price', 'Price'], 0));
        const quantity = Number(readProp(t, ['quantity', 'Quantity'], 0));
        const openedAt = readProp(t, ['openedAt', 'OpenedAt', 'createdAt', 'CreatedAt'], nowDateTime());

        return `
            <tr>
                <td>${String(openedAt).slice(0, 19).replace('T', ' ')}</td>
                <td style="color:var(--txt-1);font-weight:600">${formatPair(symbol)}</td>
                <td><span class="type-badge">Market</span></td>
                <td class="side-${String(type).toLowerCase()}">${type}</td>
                <td>${fmtNum(price)}</td>
                <td>${quantity} ${formatPair(symbol).split('/')[0]}</td>
                <td>Open</td>
                <td>$${fmtNum(price * quantity)}</td>
                <td>
                    <button class="cancel-btn" onclick="closeBackendTrade('${id}')">✕</button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderBackendFutures(trades) {
    const tbody = document.getElementById('futuresBody');

    if (!tbody) return;

    if (!trades.length) {
        tbody.innerHTML =
            `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:24px">No open futures positions</td></tr>`;

        return;
    }

    tbody.innerHTML = trades.map(t => {
        const id = readProp(t, ['id', 'Id'], '');
        const symbol = readProp(t, ['symbol', 'Symbol'], '—');
        const type = readProp(t, ['type', 'Type'], 'Buy');
        const quantity = Number(readProp(t, ['quantity', 'Quantity'], 0));
        const entry = Number(readProp(t, ['openPrice', 'OpenPrice', 'price', 'Price'], 0));

        const asset = DB.find(symbol) || DB.find(String(symbol).replace('USDT', ''));
        const current = asset?.price || asset?.base || entry;

        const pnl =
            String(type).toLowerCase() === 'buy'
                ? (current - entry) * quantity
                : (entry - current) * quantity;

        return `
            <tr>
                <td>${formatPair(symbol)}</td>
                <td class="side-${String(type).toLowerCase()}">${type}</td>
                <td>$${fmtNum(entry)}</td>
                <td>$${fmtNum(current)}</td>
                <td>${quantity}</td>
                <td class="${pnl >= 0 ? 'pos' : 'neg'}">
                    ${pnl >= 0 ? '+' : '-'}$${fmtNum(Math.abs(pnl))}
                </td>
                <td>
                    <button class="trade-link-btn" onclick="closeBackendTrade('${id}')">Close</button>
                </td>
            </tr>
        `;
    }).join('');
}

async function closeBackendTrade(id) {
    const trade = backendOpenTrades.find(t =>
        String(readProp(t, ['id', 'Id'], '')) === String(id)
    );

    const symbol = trade
        ? readProp(trade, ['symbol', 'Symbol'], activePairId)
        : activePairId;

    const asset = DB.find(symbol) || DB.find(String(symbol).replace('USDT', '')) || DB.find(activePairId);

    const currentPrice =
        asset?.price ||
        asset?.base ||
        Number(document.getElementById('formPrice')?.value || 0);

    try {
        const result = await apiPost(`/Trade/close/${id}`, { currentPrice });

        const pnl = result?.profitLoss ?? result?.ProfitLoss ?? null;
        const pnlStr = pnl !== null
            ? ` | P&L: ${pnl >= 0 ? '+' : ''}$${Math.abs(pnl).toFixed(2)}`
            : '';

        showToast('success', 'Position Closed', `Closed at $${fmtNum(currentPrice)}${pnlStr}`);

        await loadBackendData();
    } catch (error) {
        showToast('error', 'Close Failed', error.message);
    }
}

/* ================================================================
   ORDERS / PORTFOLIO RENDER
================================================================ */

function renderOpenOrders() {
    renderBackendOpenTrades(backendOpenTrades);
}

function renderHistoryOrders() {
    const tbody = document.getElementById('historyOrdersBody');

    if (!tbody) return;

    const history = allTrades.slice(0, 15);

    if (!history.length) {
        tbody.innerHTML =
            `<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--muted)">No order history</td></tr>`;

        return;
    }

    tbody.innerHTML = history.map(t => `
        <tr>
            <td>${t.dateStr}</td>
            <td style="color:var(--txt-1);font-weight:600">${t.pair}</td>
            <td><span class="type-badge">Market</span></td>
            <td class="side-${t.side}">${cap(t.side)}</td>
            <td>${fmtNum(t.price)}</td>
            <td>${t.amount} ${t.pair.split('/')[0]}</td>
            <td>${fmtNum(t.total)}</td>
            <td>$${fmtNum(t.total)}</td>
            <td style="color:var(--green)">Closed</td>
        </tr>
    `).join('');
}

function renderPositions() {
    const tbody = document.getElementById('positionsBody');

    if (!tbody) return;

    if (!backendOpenTrades.length) {
        tbody.innerHTML =
            `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--muted)">No positions</td></tr>`;

        return;
    }

    tbody.innerHTML = backendOpenTrades.map(t => {
        const id = readProp(t, ['id', 'Id'], '');
        const symbol = readProp(t, ['symbol', 'Symbol'], '—');
        const type = readProp(t, ['type', 'Type'], 'Buy');
        const quantity = Number(readProp(t, ['quantity', 'Quantity'], 0));
        const entry = Number(readProp(t, ['openPrice', 'OpenPrice', 'price', 'Price'], 0));

        const asset = DB.find(symbol) || DB.find(String(symbol).replace('USDT', ''));
        const mark = asset?.price || asset?.base || entry;

        const pnl =
            String(type).toLowerCase() === 'buy'
                ? (mark - entry) * quantity
                : (entry - mark) * quantity;

        const roe = entry && quantity
            ? (pnl / (entry * quantity)) * 100
            : 0;

        return `
            <tr>
                <td style="color:var(--txt-1);font-weight:600">${formatPair(symbol)}</td>
                <td class="${String(type).toLowerCase() === 'buy' ? 'side-buy' : 'side-sell'}">${type}</td>
                <td>${fmtNum(entry)}</td>
                <td>${fmtNum(mark)}</td>
                <td>${quantity}</td>
                <td class="${pnl >= 0 ? 'pos' : 'neg'}">
                    ${pnl >= 0 ? '+' : ''}$${Math.abs(pnl).toFixed(2)}
                </td>
                <td class="${roe >= 0 ? 'pos' : 'neg'}">
                    ${roe >= 0 ? '+' : ''}${roe.toFixed(2)}%
                </td>
                <td>
                    <button class="cancel-btn" onclick="closeBackendTrade('${id}')">✕</button>
                </td>
            </tr>
        `;
    }).join('');
}

function switchOrderTab(btn, tab) {
    document.querySelectorAll('.orders-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.orders-tab-content').forEach(c => c.classList.remove('active'));

    btn?.classList.add('active');

    const tabEl = document.getElementById(`tab-${tab}`);
    if (tabEl) tabEl.classList.add('active');

    if (tab === 'open') renderOpenOrders();
    if (tab === 'history') renderHistoryOrders();
    if (tab === 'positions') renderPositions();
}

function renderHoldings() {
    const tbody = document.getElementById('holdingsBody');

    if (!tbody) return 0;

    const grouped = {};

    backendOpenTrades.forEach(t => {
        const symbol = readProp(t, ['symbol', 'Symbol'], '');
        const id = String(symbol).replace('USDT', '');
        const type = String(readProp(t, ['type', 'Type'], 'Buy')).toLowerCase();
        const quantity = Number(readProp(t, ['quantity', 'Quantity'], 0));
        const price = Number(readProp(t, ['openPrice', 'OpenPrice', 'price', 'Price'], 0));

        if (!grouped[id]) {
            grouped[id] = {
                id,
                amount: 0,
                cost: 0
            };
        }

        const sign = type === 'buy' ? 1 : -1;

        grouped[id].amount += quantity * sign;
        grouped[id].cost += price * quantity * sign;
    });

    const holdings = Object.values(grouped).filter(h => h.amount > 0);

    if (!holdings.length) {
        tbody.innerHTML =
            `<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted)">No holdings yet</td></tr>`;

        setText('portTotalVal', '$' + fmtNum(getBalance()));
        return 0;
    }

    let totalValue = 0;

    tbody.innerHTML = holdings.map(h => {
        const asset = DB.find(h.id) || DB.find(`${h.id}USDT`);
        const current = asset?.price || asset?.base || 0;
        const avgBuy = h.amount ? h.cost / h.amount : 0;
        const value = current * h.amount;
        const pnl = (current - avgBuy) * h.amount;
        const pnlPct = avgBuy ? ((current - avgBuy) / avgBuy) * 100 : 0;

        totalValue += value;

        return `
            <tr>
                <td>
                    <div class="port-table" style="display:flex;align-items:center;gap:6px">
                        <div class="asset-icon" style="background:${asset?.color || '#64748b'}22;color:${asset?.color || '#64748b'};width:22px;height:22px;font-size:9px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0">
                            ${asset?.icon || h.id[0]}
                        </div>
                        <span style="color:var(--txt-1);font-weight:700;font-size:13px">${h.id}</span>
                    </div>
                </td>
                <td>${h.amount.toFixed(5)}</td>
                <td>$${fmtNum(avgBuy)}</td>
                <td data-hold="${h.id}">${fmtPrice(current)}</td>
                <td style="color:var(--txt-1)">$${fmtNum(value)}</td>
                <td class="${pnl >= 0 ? 'pos' : 'neg'}">
                    ${pnl >= 0 ? '+' : '-'}$${Math.abs(pnl).toFixed(2)}
                </td>
                <td class="${pnlPct >= 0 ? 'pos' : 'neg'}">
                    ${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%
                </td>
            </tr>
        `;
    }).join('');

    setText('portTotalVal', '$' + fmtNum(totalValue + getBalance()));

    return totalValue;
}

function updatePortfolioPrices() {
    renderHoldings();
}

function renderTradeHistory(filter = 'all') {
    const tbody = document.getElementById('tradeHistoryBody');

    if (!tbody) return;

    const trades = filter === 'all'
        ? allTrades
        : allTrades.filter(t => t.side === filter);

    if (!trades.length) {
        tbody.innerHTML =
            `<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted)">No trade history</td></tr>`;

        return;
    }

    tbody.innerHTML = trades.slice(0, 25).map(t => `
        <tr>
            <td>${t.dateStr}</td>
            <td style="color:var(--txt-1);font-weight:600">${t.pair}</td>
            <td class="side-${t.side}">${cap(t.side)}</td>
            <td>$${fmtNum(t.price)}</td>
            <td>${t.amount}</td>
            <td>$${fmtNum(t.total)}</td>
            <td class="${t.pnl !== null ? (t.pnl >= 0 ? 'pos' : 'neg') : ''}">
                ${t.pnl !== null ? (t.pnl >= 0 ? '+' : '-') + '$' + Math.abs(t.pnl).toFixed(2) : '—'}
            </td>
        </tr>
    `).join('');
}

function filterTrades(filter, btn) {
    document.querySelectorAll('.port-filter').forEach(b => b.classList.remove('active'));
    btn?.classList.add('active');

    tradeFilter = filter;

    renderTradeHistory(filter);
}

function renderAllocDonut() {
    const svg = document.getElementById('allocDonut');
    const legend = document.getElementById('allocLegend');

    if (!svg || !legend) return;

    const allocs = [
        { id: 'Cash', pct: 60, color: '#0ecb81' },
        { id: 'BTC', pct: 20, color: '#f7931a' },
        { id: 'ETH', pct: 10, color: '#627eea' },
        { id: 'Other', pct: 10, color: '#1890ff' }
    ];

    const cx = 60;
    const cy = 60;
    const r = 45;
    const strokeW = 16;
    const circumference = 2 * Math.PI * r;

    let offset = 0;

    const circles = allocs.map(a => {
        const dash = (a.pct / 100) * circumference;
        const gap = circumference - dash;

        const circle = `
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${a.color}"
                stroke-width="${strokeW}" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
                stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>
        `;

        offset += dash;

        return circle;
    });

    svg.innerHTML =
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg-3)" stroke-width="${strokeW}"/>`
        + circles.join('');

    legend.innerHTML = allocs.map(a => `
        <div class="alloc-item">
            <div class="alloc-dot" style="background:${a.color}"></div>
            <span style="color:var(--txt-1);font-weight:600">${a.id}</span>
            <span class="alloc-pct">${a.pct}%</span>
        </div>
    `).join('');
}

function renderPnlMiniChart() {
    const el = document.getElementById('pnlMiniChart');

    if (!el || typeof LightweightCharts === 'undefined') return;

    if (pnlMiniChart) {
        pnlMiniChart.remove();
        pnlMiniChart = null;
    }

    pnlMiniChart = LightweightCharts.createChart(el, {
        width: el.clientWidth,
        height: 160,
        layout: {
            background: { color: 'transparent' },
            textColor: '#8a96ad'
        },
        grid: {
            vertLines: { color: 'rgba(255,255,255,0.03)' },
            horzLines: { color: 'rgba(255,255,255,0.03)' }
        },
        handleScroll: false,
        handleScale: false
    });

    pnlLineSeries = pnlMiniChart.addAreaSeries({
        lineColor: '#0ecb81',
        topColor: 'rgba(14,203,129,0.25)',
        bottomColor: 'rgba(14,203,129,0.01)',
        lineWidth: 2
    });

    const now = Date.now();
    let value = getBalance();
    const data = [];

    for (let i = 13; i >= 0; i--) {
        value += (Math.random() - 0.45) * 250;

        data.push({
            time: Math.floor((now - i * 86400000) / 1000),
            value: +value.toFixed(2)
        });
    }

    pnlLineSeries.setData(data);
    pnlMiniChart.timeScale().fitContent();
}

/* ================================================================
   FORM
================================================================ */

function setFormSide(side) {
    activeFormSide = side;

    const buyBtn = document.getElementById('formBuyBtn');
    const sellBtn = document.getElementById('formSellBtn');
    const submitBtn = document.getElementById('formSubmitBtn');
    const asset = DB.find(activePairId);

    buyBtn?.classList.toggle('active', side === 'buy');
    sellBtn?.classList.toggle('active', side === 'sell');

    if (submitBtn) {
        submitBtn.className = `form-submit ${side}`;
        submitBtn.textContent =
            `${side === 'buy' ? 'Buy' : 'Sell'} ${asset ? asset.id : ''}`;
    }
}

function setFormType(btn) {
    document.querySelectorAll('.form-type').forEach(b => b.classList.remove('active'));
    btn?.classList.add('active');
}

function setPct(pct) {
    const asset = DB.find(activePairId);

    if (!asset) return;

    const price = Number(document.getElementById('formPrice')?.value || asset.price || asset.base);
    const available = getBalance();
    const amount = (available * pct) / price;

    const amountEl = document.getElementById('formAmount');

    if (amountEl) {
        amountEl.value = amount.toFixed(5);
    }

    updateFormTotal();
}

function updateFormTotal() {
    const price = Number(document.getElementById('formPrice')?.value || 0);
    const amount = Number(document.getElementById('formAmount')?.value || 0);
    const total = price * amount;

    setText('formTotal', `$${fmtNum(total)} USDT`);
}

/* ================================================================
   PAGE SWITCHING
================================================================ */

function switchPage(page, btn) {
    currentPage = page;

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    const pageEl = document.getElementById(`page-${page}`);
    if (pageEl) pageEl.classList.add('active');

    document.querySelectorAll('.page-tab').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
    });

    if (btn?.classList?.contains('topnav-item')) {
        document.querySelectorAll('.topnav-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    if (page === 'markets') {
        renderMarkets(marketFilter, document.getElementById('mktSearch')?.value || '');
    }

    if (page === 'portfolio') {
        renderHoldings();
        renderTradeHistory(tradeFilter);
        renderAllocDonut();
        loadBackendData();
        setTimeout(renderPnlMiniChart, 50);
    }

    if (page === 'futures') {
        loadBackendOpenTrades();
    }

    if (page === 'more') {
        initUserUI();
    }
}

/* ================================================================
   TOASTS
================================================================ */

const TOAST_ICONS = {
    success: `<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#0ecb81" stroke-width="1.4"/><path d="M4.5 8l2.5 2.5 4-5" stroke="#0ecb81" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    error: `<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#f6465d" stroke-width="1.4"/><path d="M5 5l6 6M11 5l-6 6" stroke="#f6465d" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    info: `<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#1890ff" stroke-width="1.4"/><path d="M8 7v4M8 5v.5" stroke="#1890ff" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

function showToast(type = 'info', title = '', msg = '', duration = 4000) {
    const container = document.getElementById('toastContainer');

    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast ${type}`;

    el.innerHTML = `
        <div class="toast-icon">${TOAST_ICONS[type] || TOAST_ICONS.info}</div>
        <div>
            <div class="toast-title">${title}</div>
            ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
        </div>
        <div class="toast-bar" style="width:100%"></div>
    `;

    container.appendChild(el);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => el.classList.add('show'));
    });

    const bar = el.querySelector('.toast-bar');

    requestAnimationFrame(() => {
        bar.style.transition = `width ${duration}ms linear`;
        bar.style.width = '0%';
    });

    setTimeout(() => {
        el.classList.remove('show');
        el.classList.add('hide');

        setTimeout(() => el.remove(), 400);
    }, duration);
}

/* ================================================================
   HELPERS
================================================================ */

function fmtPrice(p) {
    p = Number(p || 0);

    if (p >= 1000) {
        return '$' + p.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    if (p >= 1) {
        return '$' + p.toFixed(4);
    }

    return '$' + p.toFixed(6);
}

function fmtNum(n) {
    if (!n && n !== 0) return '—';

    return Number(n).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function fmtChg(c) {
    c = Number(c || 0);

    return (c >= 0 ? '+' : '') + c.toFixed(2) + '%';
}

function fmtTime(d) {
    return d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

function priceDec(p) {
    p = Math.abs(Number(p || 0));

    if (p >= 1000) return 2;
    if (p >= 1) return 4;

    return 6;
}

function roundByPrice(p) {
    return +Number(p || 0).toFixed(priceDec(p));
}

function formatInputPrice(p) {
    return Number(p || 0).toFixed(priceDec(p));
}

function formatVolume(vol) {
    vol = Number(vol || 0);

    if (vol >= 1e12) return '$' + (vol / 1e12).toFixed(2) + 'T';
    if (vol >= 1e9) return '$' + (vol / 1e9).toFixed(2) + 'B';
    if (vol >= 1e6) return '$' + (vol / 1e6).toFixed(2) + 'M';
    if (vol >= 1e3) return '$' + (vol / 1e3).toFixed(2) + 'K';

    return '$' + vol.toFixed(2);
}

function formatBaseVolume(vol) {
    vol = Number(vol || 0);

    if (vol >= 1e9) return (vol / 1e9).toFixed(2) + 'B';
    if (vol >= 1e6) return (vol / 1e6).toFixed(2) + 'M';
    if (vol >= 1e3) return (vol / 1e3).toFixed(2) + 'K';

    return vol.toFixed(2);
}

function flashEl(el, up) {
    if (!el) return;

    el.classList.remove('flash-up', 'flash-down');

    void el.offsetWidth;

    el.classList.add(up ? 'flash-up' : 'flash-down');

    setTimeout(() => {
        el.classList.remove('flash-up', 'flash-down');
    }, 400);
}

function numFlash(el, up) {
    if (!el) return;

    el.classList.remove('num-up', 'num-down');

    void el.offsetWidth;

    el.classList.add(up ? 'num-up' : 'num-down');

    setTimeout(() => {
        el.classList.remove('num-up', 'num-down');
    }, 500);
}

function setText(id, value) {
    const el = document.getElementById(id);

    if (el) el.textContent = value;
}

function setHTML(id, value) {
    const el = document.getElementById(id);

    if (el) el.innerHTML = value;
}

function cap(s) {
    return String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
}

function nowDateTime() {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function readProp(obj, names, fallback = null) {
    for (const name of names) {
        if (obj && obj[name] !== undefined && obj[name] !== null) {
            return obj[name];
        }
    }

    return fallback;
}

function formatPair(symbol) {
    symbol = String(symbol || '');

    if (symbol.includes('/')) return symbol;
    if (symbol.endsWith('USDT')) return symbol.replace('USDT', '/USDT');

    return symbol;
}

function genSparkData(trend) {
    const pts = [];
    let v = 50;

    for (let i = 0; i < 14; i++) {
        v += (Math.random() - (trend >= 0 ? 0.42 : 0.58)) * 8;
        v = Math.max(10, Math.min(90, v));
        pts.push(v);
    }

    return pts;
}

function miniSparkSVG(data, isPos) {
    const w = 70;
    const h = 28;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const pts = data.map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((v - min) / range) * h;

        return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const color = isPos ? '#0ecb81' : '#f6465d';

    return `
        <svg class="spark-svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
            <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
        </svg>
    `;
}

/* ================================================================
   EVENTS + BOOT
================================================================ */

document.getElementById('pairSearch')?.addEventListener('input', e => {
    renderPairList(e.target.value);
});

document.getElementById('mktSearch')?.addEventListener('input', e => {
    renderMarkets(marketFilter, e.target.value);
});

document.querySelectorAll('.pair-tab').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.pair-tab').forEach(b => b.classList.remove('active'));

        btn.classList.add('active');

        pairFilter = btn.dataset.filter || 'all';

        renderPairList(document.getElementById('pairSearch')?.value || '');
    });
});

document.getElementById('formPrice')?.addEventListener('input', updateFormTotal);
document.getElementById('formAmount')?.addEventListener('input', updateFormTotal);

document.getElementById('globalSearch')?.addEventListener('input', e => {
    const q = e.target.value.toLowerCase();

    if (q.length > 0) {
        switchPage('markets');

        const search = document.getElementById('mktSearch');
        if (search) search.value = q;

        renderMarkets('all', q);
    }
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        const search = document.getElementById('globalSearch');

        if (search) search.value = '';
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    requireLogin();
    initTheme();
    initUserUI();

    useFallbackCryptoPrices();

    renderPairList();
    renderOrderBook();
    renderRecentTradesMini();
    renderOpenOrders();
    renderMarkets(marketFilter);
    renderAllocDonut();

    requestAnimationFrame(() => {
        initChart();
    });

    await loadInitialCryptoPrices();

    startCryptoTickerSocket();
    startStockDemoPrices();

    setInterval(renderOrderBook, 2500);
    setInterval(renderRecentTradesMini, 3500);

    selectPair('BTC');

    await loadBackendData();

    setTimeout(() => {
        showToast('success', 'Connected', 'Live Binance crypto feed active', 4000);
    }, 800);
});