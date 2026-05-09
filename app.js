let ws = null;
let chart = null;

let prices = [];
let labels = [];

let tickCounter = 0;
let buyCounter = 0;
let sellCounter = 0;

let reconnectTimeout = null;
let lastSignal = "";

/* =========================
   HELPERS
========================= */

function safe(id){
    return document.getElementById(id);
}

function safeSetText(id, text){
    const el = safe(id);
    if(el){
        el.innerText = text;
    }
}

/* =========================
   CHART
========================= */

function createChart(){
    const ctx = safe('chart');
    
    if(chart){
        chart.destroy();
    }
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Precio',
                data: prices,
                borderWidth: 2,
                borderColor: '#00d4ff',
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                tension: 0.35,
                pointRadius: 0,
                fill: true
            }]
        },
        options: {
            responsive: true,
            animation: false,
            plugins: {
                legend: {
                    labels: {
                        color: 'white'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        display: false,
                        color: 'white'
                    },
                    grid: {
                        display: false
                    }
                },
                y: {
                    ticks: {
                        color: 'white'
                    },
                    grid: {
                        color: 'rgba(255,255,255,0.05)'
                    }
                }
            }
        }
    });
}

createChart();

/* =========================
   HISTORY
========================= */

function addHistory(message){
    const history = safe('history');
    
    if(!history) return;
    
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `${new Date().toLocaleTimeString()} • ${message}`;
    
    history.prepend(item);
    
    while(history.children.length > 60){
        history.removeChild(history.lastChild);
    }
}

/* =========================
   SOUND
========================= */

function playBeep(freq=500){
    try{
        const audioCtx = new(window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = freq;
        oscillator.connect(audioCtx.destination);
        oscillator.start();
        
        setTimeout(() => {
            oscillator.stop();
        }, 120);
    }catch(e){}
}

/* =========================
   SIGNAL UI
========================= */

function updateSignalUI(signal){
    const box = safe('signalBox');
    
    if(!box) return;
    
    if(signal === "BUY"){
        box.className = 'signal-box buy';
        box.innerText = '📈 BUY SIGNAL';
        playBeep(700);
    }
    else if(signal === "SELL"){
        box.className = 'signal-box sell';
        box.innerText = '📉 SELL SIGNAL';
        playBeep(350);
    }
    else{
        box.className = 'signal-box neutral';
        box.innerText = '⏳ NEUTRAL';
    }
}

/* =========================
   EMA
========================= */

function calculateEMA(period){
    if(prices.length < period) return null;
    
    const k = 2 / (period + 1);
    let ema = prices[0];
    
    for(let i = 1; i < prices.length; i++){
        ema = prices[i] * k + ema * (1 - k);
    }
    
    return ema;
}

/* =========================
   RSI
========================= */

function calculateRSI(period = 14){
    if(prices.length < period + 1) return null;
    
    let gains = 0;
    let losses = 0;
    
    for(let i = prices.length - period; i < prices.length; i++){
        const change = prices[i] - prices[i - 1];
        if(change > 0) gains += change;
        else losses += Math.abs(change);
    }
    
    const avgGain = gains / period;
    const avgLoss = losses / period;
    
    if(avgLoss === 0) return 100;
    
    const rs = avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));
    
    return rsi;
}

/* =========================
   MACD
========================= */

function calculateMACD(){
    if(prices.length < 26) return null;
    
    const ema12 = calculateEMAForMACD(12);
    const ema26 = calculateEMAForMACD(26);
    
    if(!ema12 || !ema26) return null;
    
    return ema12 - ema26;
}

function calculateEMAForMACD(period){
    if(prices.length < period) return null;
    
    const k = 2 / (period + 1);
    let ema = prices[0];
    
    for(let i = 1; i < prices.length; i++){
        ema = prices[i] * k + ema * (1 - k);
    }
    
    return ema;
}

/* =========================
   SIGNAL ENGINE
========================= */

function generateSignal(){
    if(prices.length < 26) return;
    
    const ema5 = calculateEMA(5);
    const ema10 = calculateEMA(10);
    const rsi = calculateRSI(14);
    const macd = calculateMACD();
    
    // Actualizar indicadores en UI
    if(ema5) safeSetText('ema5', ema5.toFixed(5));
    if(ema10) safeSetText('ema10', ema10.toFixed(5));
    if(rsi) safeSetText('rsi', rsi.toFixed(2));
    if(macd) safeSetText('macd', macd.toFixed(6));
    
    let confidence = 0;
    
    // EMA
    if(ema5 && ema10){
        if(ema5 > ema10) confidence += 1;
        else if(ema5 < ema10) confidence -= 1;
    }
    
    // RSI
    if(rsi){
        if(rsi < 30) confidence += 1;
        else if(rsi > 70) confidence -= 1;
    }
    
    // MACD
    if(macd){
        if(macd > 0) confidence += 1;
        else if(macd < 0) confidence -= 1;
    }
    
    let signal = "NEUTRAL";
    
    if(confidence >= 2) signal = "BUY";
    else if(confidence <= -2) signal = "SELL";
    
    if(signal === lastSignal) return;
    
    lastSignal = signal;
    
    if(signal === "BUY"){
        buyCounter++;
        safeSetText("buyCount", buyCounter);
    }
    
    if(signal === "SELL"){
        sellCounter++;
        safeSetText("sellCount", sellCounter);
    }
    
    updateSignalUI(signal);
    
    const lastPrice = prices[prices.length - 1];
    const rsiText = rsi ? ` RSI:${rsi.toFixed(2)}` : '';
    
    addHistory(`${signal} • Precio: ${lastPrice.toFixed(5)}${rsiText}`);
}

/* =========================
   TOKEN STORAGE
========================= */

function saveToken(){
    const token = safe('token').value.trim();
    
    if(!token){
        alert("Ingresa un token");
        return;
    }
    
    localStorage.setItem("deriv_token", token);
    addHistory("✅ Token guardado correctamente");
}

function loadToken(){
    const savedToken = localStorage.getItem("deriv_token");
    
    if(savedToken){
        safe('token').value = savedToken;
        addHistory("✅ Token cargado automáticamente");
    }
}

/* =========================
   OPEN DERIV
========================= */

function openDeriv(){
    window.open("https://app.deriv.com", "_blank");
}

/* =========================
   CONNECT DERIV
========================= */

function connectDeriv(){
    try{
        const token = safe('token').value.trim();
        const symbol = safe('symbol').value;
        
        if(ws){
            ws.onclose = null;
            ws.close();
        }
        
        safeSetText("status", "Estado: Conectando...");
        
        ws = new WebSocket("wss://ws.derivws.com/websockets/v3?app_id=63261");
        
        ws.onopen = () => {
            safeSetText("status", "Estado: 🟢 Conectado");
            addHistory("🔌 WebSocket conectado");
            
            if(token){
                ws.send(JSON.stringify({ authorize: token }));
            }
            
            setTimeout(() => {
                if(ws.readyState === 1){
                    ws.send(JSON.stringify({ ticks: symbol, subscribe: 1 }));
                    
                    if(token){
                        ws.send(JSON.stringify({ balance: 1, subscribe: 1 }));
                    }
                }
            }, 500);
        };
        
        ws.onmessage = (msg) => {
            try{
                const data = JSON.parse(msg.data);
                
                if(data.error){
                    safeSetText("status", "❌ Error: " + data.error.message);
                    addHistory("❌ Error: " + data.error.message);
                    return;
                }
                
                if(data.authorize){
                    safeSetText("accountId", data.authorize.loginid || "---");
                    addHistory("✅ Cuenta conectada: " + (data.authorize.loginid || ""));
                }
                
                if(data.balance){
                    safeSetText("balance", data.balance.balance + " USD");
                }
                
                if(data.tick){
                    const price = Number(data.tick.quote);
                    
                    if(isNaN(price)) return;
                    
                    tickCounter++;
                    safeSetText("tickCount", tickCounter);
                    
                    prices.push(price);
                    labels.push("");
                    
                    if(prices.length > 60){
                        prices.shift();
                        labels.shift();
                    }
                    
                    if(chart){
                        chart.update('none');
                    }
                    
                    generateSignal();
                }
                
            }catch(err){
                console.log("Message error:", err);
            }
        };
        
        ws.onerror = () => {
            safeSetText("status", "⚠️ Error de conexión");
            addHistory("⚠️ Error WebSocket");
        };
        
        ws.onclose = () => {
            safeSetText("status", "🔄 Reconectando...");
            addHistory("🔄 Reconectando servidor...");
            
            clearTimeout(reconnectTimeout);
            
            reconnectTimeout = setTimeout(() => {
                connectDeriv();
            }, 3000);
        };
        
    }catch(error){
        console.log(error);
        safeSetText("status", "❌ Error crítico");
    }
}

/* =========================
   DISCONNECT
========================= */

function disconnectDeriv(){
    if(ws){
        ws.onclose = null;
        ws.close();
        safeSetText("status", "Estado: Desconectado");
        addHistory("❌ Conexión cerrada");
    }
}

/* =========================
   AUTO LOAD
========================= */

window.onload = () => {
    loadToken();
    addHistory("🤖 Trading Bot inicializado");
};