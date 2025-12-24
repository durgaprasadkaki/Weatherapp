let apiKey = "7c5564b03b00d8ea286c6760292a4842";
const result = document.getElementById("result");
const detailsEl = document.getElementById('details');
const iconEl = document.getElementById('wIcon');
const refreshBtn = document.getElementById('refreshBtn');

let lastLat = null;
let lastLon = null;

// Check if browser supports geolocation
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(success, error);
} else {
    result.innerHTML = "Geolocation is not supported by this browser.";
}

// Function when location is successfully obtained
function success(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    lastLat = lat;
    lastLon = lon;

    result.querySelector('.location').textContent = `Loading… (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
    result.querySelector('.temp').textContent = '--°C';
    result.querySelector('.desc').textContent = '';
    iconEl.hidden = true;

    fetchWeather(lat, lon);
}

function fetchWeather(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`)
        .then(response => {
            console.log('Response status:', response.status);
            return response.json();
        })
        .then(data => {
            console.log('API Response:', data);
            if (data.cod === 200 || data.cod === '200') {
                renderWeather(data);
                return;
            }

            if (data.cod === 401 || data.cod === '401') {
                askForApiKey(lastLat, lastLon, data.message || 'Invalid API key');
                return;
            }

            console.error('API Error Code:', data.cod, data.message);
            result.querySelector('.location').textContent = `Error: ${data.message || 'Weather data not found'}`;
            detailsEl.innerHTML = `<div style="color:#b91c1c">API Code: ${data.cod}</div>`;
        })
        .catch(err => {
            console.error('Fetch error:', err);
            result.querySelector('.location').textContent = `Error fetching weather data`;
            detailsEl.innerHTML = `<div style="color:#b91c1c">${err.message}</div>`;
        });
}

function renderWeather(data) {
    const loc = `${data.name}, ${data.sys.country}`;
    const temp = `${Math.round(data.main.temp)}°C`;
    const desc = data.weather[0].description;
    const iconCode = data.weather[0].icon;

    result.querySelector('.location').textContent = loc;
    result.querySelector('.temp').textContent = temp;
    result.querySelector('.desc').textContent = desc;
    iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    iconEl.alt = desc;
    iconEl.hidden = false;

    detailsEl.innerHTML = `
        <div class="detail-item"><span>Feels</span><strong>${Math.round(data.main.feels_like)}°C</strong></div>
        <div class="detail-item"><span>Humidity</span><strong>${data.main.humidity}%</strong></div>
        <div class="detail-item"><span>Wind</span><strong>${data.wind.speed} m/s</strong></div>
        <div class="detail-item"><span>Pressure</span><strong>${data.main.pressure} hPa</strong></div>
    `;
}

// Function when location access is denied or fails
function error(err) {
    console.error("Geolocation error:", err);
    let errorMessage = "Unable to retrieve your location.";
    
    switch(err.code) {
        case err.PERMISSION_DENIED:
            errorMessage = "Permission denied. Please allow location access in browser settings.";
            break;
        case err.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
        case err.TIMEOUT:
            errorMessage = "Location request timed out. Please try again.";
            break;
    }
    
    result.innerHTML = `<p style="color: red;">${errorMessage}</p>`;
}

// 401 handler: prompt inline (keeps previous behavior but integrates with new UI)
function askForApiKey(lat, lon, reason) {
    result.querySelector('.location').textContent = `${reason} (401)`;
    detailsEl.innerHTML = `
        <div style="grid-column:1/-1;display:flex;gap:8px;align-items:center;">
            <input id="newApiKey" placeholder="Enter API key" style="flex:1;padding:8px;border-radius:8px;border:1px solid #e5e7eb;" />
            <button id="useKeyBtn" style="padding:8px 10px;border-radius:8px;background:#4f46e5;color:#fff;border:none;">Use Key</button>
        </div>
        <div style="grid-column:1/-1;font-size:12px;color:#6b7280;margin-top:6px;">Get a key: https://home.openweathermap.org/users/sign_up</div>
    `;

    document.getElementById('useKeyBtn').addEventListener('click', () => {
        const newKey = document.getElementById('newApiKey').value.trim();
        if (!newKey) return alert('Please enter an API key');
        apiKey = newKey;
        detailsEl.innerHTML = '<div style="grid-column:1/-1">Retrying…</div>';
        fetchWeather(lat, lon);
    });
}

// wire refresh button
refreshBtn.addEventListener('click', () => {
    if (lastLat && lastLon) fetchWeather(lastLat, lastLon);
});
