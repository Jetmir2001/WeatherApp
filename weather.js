 const apiKey = "2eb6640e4ce118bea00bc2f52e6c01db";

// elements
const searchBtn = document.getElementById("searchBtn");
const input = document.getElementById("searchInput");
const statusEl = document.getElementById("status");
const favBtn = document.getElementById("favBtn");

let currentCity = "";

// =====================
// EVENTS
// =====================

searchBtn.onclick = () => {
  const city = input.value.trim();
  if (city) getWeather(city);
};

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

favBtn.onclick = saveFavorite;

// =====================
// WEATHER FETCH
// =====================

async function getWeather(city) {
  currentCity = city;
  showLoading();

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!res.ok) throw new Error();

    const data = await res.json();

    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );

    const forecastData = await forecastRes.json();

    updateUI(data);
    updateForecast(forecastData);
    changeBackground(data.weather[0].main);

    statusEl.textContent = "";

  } catch {
    showError("City not found ❌");
  }
}

// =====================
// GEOLOCATION
// =====================

function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude, longitude } = pos.coords;

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
    );

    const data = await res.json();
    getWeather(data.name);
  });
}

// =====================
// UPDATE UI
// =====================

function updateUI(data) {
  document.getElementById("city").textContent = data.name;
  document.getElementById("temp").textContent = Math.round(data.main.temp) + "°C";
  document.getElementById("desc").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = data.main.humidity + "%";
  document.getElementById("wind").textContent = data.wind.speed + " km/h";

  document.getElementById("weatherIcon").src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

// =====================
// FORECAST
// =====================

function updateForecast(data) {
  const el = document.getElementById("forecast");
  el.innerHTML = "";

  const daily = data.list.filter(i => i.dt_txt.includes("12:00:00"));

  daily.slice(0, 5).forEach(day => {
    const date = new Date(day.dt_txt);
    const name = date.toLocaleDateString("en-US", { weekday: "short" });

    el.innerHTML += `
      <div class="forecast-card">
        <h3>${name}</h3>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
        <p>${Math.round(day.main.temp)}°C</p>
      </div>
    `;
  });
}

// =====================
// BACKGROUND
// =====================

function changeBackground(cond) {
  const b = document.body;

  if (cond === "Clear") b.style.background = "linear-gradient(135deg,#fceabb,#f8b500)";
  else if (cond === "Clouds") b.style.background = "linear-gradient(135deg,#bdc3c7,#2c3e50)";
  else if (cond === "Rain") b.style.background = "linear-gradient(135deg,#4b79a1,#283e51)";
  else b.style.background = "linear-gradient(135deg,#141e30,#243b55)";
}

// =====================
// FAVORITES
// =====================

function saveFavorite() {
  let favs = JSON.parse(localStorage.getItem("favorites")) || [];

  if (!favs.includes(currentCity)) {
    favs.push(currentCity);
    localStorage.setItem("favorites", JSON.stringify(favs));
    loadFavorites();
  }
}

function loadFavorites() {
  const list = document.getElementById("favoritesList");
  list.innerHTML = "";

  const favs = JSON.parse(localStorage.getItem("favorites")) || [];

  favs.forEach(city => {
    const div = document.createElement("div");
    div.className = "favorite-item";
    div.textContent = city;

    div.onclick = () => getWeather(city);

    list.appendChild(div);
  });
}

// =====================
// STATUS
// =====================

function showLoading() {
  statusEl.textContent = "Loading...";
}

function showError(msg) {
  statusEl.textContent = msg;
}

// =====================
// INIT
// =====================

loadFavorites();
getLocationWeather();