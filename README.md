# 🤖 Trading Bot - Señales Automáticas en Tiempo Real

**Sistema profesional de análisis técnico y generación de señales de trading usando Deriv API**

![Trading Bot](https://img.shields.io/badge/Status-Active-brightgreen) ![Deriv API](https://img.shields.io/badge/Deriv-WebSocket-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)

---

## 📊 Características

✅ **3 Indicadores Técnicos Profesionales**
- **EMA (Exponential Moving Average)**: Cruzamiento 5/10
- **RSI (Relative Strength Index)**: Sobrecompra/Sobreventa
- **MACD**: Seguimiento de tendencias

✅ **Sistema de Confianza Multi-Indicador**
- BUY cuando 2+ indicadores están alcistas
- SELL cuando 2+ indicadores están bajistas
- NEUTRAL sin confirmación clara

✅ **Interfaz Moderna**
- Diseño gradiente oscuro profesional
- Animaciones fluidas y responsive
- Tema completamente oscuro

✅ **Conectividad en Tiempo Real**
- WebSocket directo a Deriv
- Auto-reconexión cada 3 segundos
- Múltiples símbolos soportados
- Balance actualizado en vivo

✅ **Notificaciones Multimedia**
- 🔔 Alertas de audio (BUY/SELL)
- 📊 Indicadores en tiempo real
- 📜 Historial detallado de señales
- 📈 Estadísticas de operaciones

---

## 🚀 Inicio Rápido

### 1️⃣ Obtén tu Token de Deriv

1. Ve a [app.deriv.com](https://app.deriv.com)
2. Inicia sesión
3. Configuración → Tokens de API
4. Crea un nuevo token con permisos:
   - ✅ `ticks` (precios)
   - ✅ `balance` (saldo)
5. Copia el token

### 2️⃣ Abre Trading Bot

1. Abre `index.html` en tu navegador
2. Pega tu token en el campo **Token Deriv**
3. Haz clic en **💾 Guardar**
4. Selecciona el símbolo (ej: Volatility 10)
5. Haz clic en **🔌 Conectar**

### 3️⃣ ¡Monitorea las Señales!

- 📈 **Señal BUY**: Sonido agudo + caja verde
- 📉 **Señal SELL**: Sonido grave + caja roja
- ⏳ **NEUTRAL**: Sin señal clara
- 📊 Ver indicadores en tiempo real
- 📜 Revisar historial completo

---

## 📈 Cómo Funciona

### Sistema de Confianza

```
EMA(5) > EMA(10)?        → +1 punto (alcista)
RSI < 30?                → +1 punto (sobrevendido)
MACD > 0?                → +1 punto (positivo)
                         ─────────────────────
Confianza ≥ +2           → 📈 SIGNAL BUY
Confianza ≤ -2           → 📉 SIGNAL SELL
-2 < Confianza < +2      → ⏳ NEUTRAL
```

### Indicadores Técnicos

| Indicador | Período | Uso |
|-----------|---------|-----|
| **EMA(5)** | 5 velas | Tendencia corto plazo |
| **EMA(10)** | 10 velas | Tendencia promedio |
| **RSI(14)** | 14 velas | Sobrecompra/Sobreventa |
| **MACD** | 12/26 | Confirmación tendencia |

---

## 📁 Estructura del Proyecto

```
Juan/
├── index.html      # Interfaz web
├── styles.css      # Estilos y animaciones
├── app.js         # Motor de trading
└── README.md      # Este archivo
```

---

## ⚙️ Configuración

### Cambiar Símbolos

En `index.html`, modifica el selector:

```html
<option value="1">Volatility 10 Index</option>
<option value="1000">EUR/USD</option>
<option value="frxaudusd">AUD/USD</option>
```

### Ajustar Parámetros

En `app.js`:

```javascript
// Cambiar período de RSI
function calculateRSI(period = 14)  // Cambiar a 21, 7, etc.

// Cambiar confianza requerida
if(confidence >= 2)  // Cambiar a 1 (más sensible) o 3 (menos)

// Máximo de precios almacenados
if(prices.length > 60)  // Cambiar a 100, 200, etc.
```

---

## 🐛 Troubleshooting

### ❌ "Connection refused"
- ✅ Verifica que tu token sea válido
- ✅ Intenta reconectar después de 5 segundos
- ✅ Recarga la página

### ❌ "No signals generated"
- ✅ Necesitas al menos 26 velas (espera 1-2 minutos)
- ✅ Verifica que el símbolo sea correcto
- ✅ Revisa la consola del navegador

### ❌ "Balance no actualiza"
- ✅ Tu token necesita permiso `balance`
- ✅ Crea un nuevo token con permisos completos

### ❌ "Sin alertas de audio"
- ✅ Verifica que el navegador permita audio
- ✅ Usa HTTPS (algunos navegadores lo requieren)
- ✅ Revisa el volumen del dispositivo

---

## ⚠️ DISCLAIMER IMPORTANTE

**🚨 ADVERTENCIA DE RIESGO:**

1. ⚡ **No es asesoramiento financiero** - Usa bajo tu propio riesgo
2. 📊 **Backtesting recomendado** - Prueba antes de operar con dinero real
3. 👁️ **Monitoreo necesario** - No dejes la bot sin supervisión
4. 🛑 **Risk Management obligatorio** - Siempre usa stop-loss
5. 🔍 **Validación múltiple** - Nunca confíes 100% en una sola señal
6. 💰 **Empeza con dinero demo** - No uses dinero real inicialmente

**El trading tiene riesgo. Puedes perder tu inversión.**

---

## 📊 Ejemplo de Operaciones

```
18:30:45 • BUY • Precio: 1.08942 RSI:28.50
18:31:12 • NEUTRAL • Precio: 1.08945 RSI:35.20
18:32:03 • SELL • Precio: 1.08890 RSI:72.10
18:33:15 • BUY • Precio: 1.08920 RSI:29.80
```

---

## 🔧 Personalización Avanzada

### Agregar Nuevo Indicador

En `app.js`:

```javascript
function calculateCustomIndicator(){
    // Tu lógica aquí
    return value;
}

function generateSignal(){
    // Incluir en confianza
    if(custom > threshold) confidence += 1;
}
```

### Cambiar Sonidos

En `app.js`:

```javascript
playBeep(700);   // BUY - Cambiar frecuencia (Hz)
playBeep(350);   // SELL - Cambiar frecuencia
```

---

## 📱 Compatibilidad

✅ **Navegadores Soportados:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Opera 76+

✅ **Dispositivos:**
- Desktop (Windows, Mac, Linux)
- Tablet
- Mobile (con pantalla grande)

---

## 🎓 Referencias

- [Deriv API Documentation](https://api.deriv.com)
- [Technical Analysis Basics](https://www.investopedia.com)
- [Chart.js Documentation](https://www.chartjs.org)
- [EMA, RSI, MACD Explained](https://www.investopedia.com)

---

## 📜 Licencia

MIT License - Libre para usar, modificar y distribuir

---

## 📞 Soporte

- 🐛 Reportar bugs: [Issues](https://github.com/davidrazavasquez2214-ops/Juan/issues)
- 💡 Sugerencias: [Discussions](https://github.com/davidrazavasquez2214-ops/Juan/discussions)

---

**Hecho con ❤️ por davidrazavasquez2214-ops**

**Última actualización:** 2026-05-09