// This object maps every number to [description, emoji]
const WMO_CODES = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Foggy", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  61: ["Slight rain", "🌧️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Slight snow", "❄️"],
  73: ["Snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  95: ["Thunderstorm", "⛈️"],
  99: ["Heavy thunderstorm", "⛈️"],
};

function getWeatherInfo(code) {
  // console.log("Input code:", code);

  const keys = Object.keys(WMO_CODES);
  // console.log("Keys:", keys);

  const numKeys = keys.map(Number);
  // console.log("Converted to numbers:", numKeys);

  const sortedKeys = numKeys.sort((a, b) => a - b);
  // console.log("Sorted keys:", sortedKeys);

  for (let i = sortedKeys.length - 1; i >= 0; i--) {
    if (code >= sortedKeys[i]) {
      // console.log("Matched key:", sortedKeys[i]);
      return WMO_CODES[sortedKeys[i]];
    }
  }

  return ["Unknown", "🌡️"];
}
// console.log(getWeatherInfo(98));

function getDayLabel(dateString, index) {
  if (index === 0) return "Today";
  if (index === 1) return "Tmrw";

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[new Date(dateString).getDay()];
}
async function fetchWeather() {
  const cityInput = document.getElementById("city-input").value.trim();
  //   console.log("City:", cityInput);
  // console.log("Type:", typeof cityInput);

  if (!cityInput) return;

  const errorEl = document.getElementById("error-msg");
  const loadEl = document.getElementById("loading");
  const outputEl = document.getElementById("weather-output");

  errorEl.style.display = "none";
  loadEl.style.display = "block";
  outputEl.style.display = "none";

  try {
    // API calling 1  city->longitude and latitude
    const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityInput)}&count=1`;
    const geoResponse = await fetch(geoURL);
    const geoData = await geoResponse.json();

    // Template Literals -variable insertion and mutli line string

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City "${cityInput}" not found`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];
    // console.log(latitude, longitude, name, country);

    // API calling 2 Weather and forecast

    const weatherURL =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${latitude}` +
      `&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto` +
      `&forecast_days=7`;

    // console.log("Weather URL:", weatherURL);

    const weatherResponse = await fetch(weatherURL);
    const weatherData = await weatherResponse.json();

    //  console.log("weather data",weatherData);

    const current = weatherData.current;
    const daily = weatherData.daily;

    const [description, icon] = getWeatherInfo(current.weather_code);

    //  console.log("Weather code:", current.weather_code);
    //  console.log("Description:", description, icon);

    //  DOM manipulation
    document.getElementById("city-name").textContent = name;
    document.getElementById("city-country").textContent = country;
    document.getElementById("weather-icon").textContent = icon;
    document.getElementById("temperature").textContent = Math.round(
      current.temperature_2m,
    );
    document.getElementById("weather-desc").textContent = description;
    document.getElementById("feels-like").textContent =
      Math.round(current.apparent_temperature) + "°";
    document.getElementById("humidity").textContent =
      Math.round(current.relative_humidity_2m) + "%";
    document.getElementById("wind-speed").textContent =
      Math.round(current.wind_speed_10m) + " km/h";
    document.getElementById("uv-index").textContent = Math.round(
      current.uv_index ?? 0,
    );

    //  7 day forecast cards
    const forecastRow = document.getElementById("forecast-row");
    forecastRow.innerHTML = "";
    for (let i = 0; i < 7; i++) {
      const [, dayIcon] = getWeatherInfo(daily.weather_code[i]);
      const hi = Math.round(daily.temperature_2m_max[i]);
      const lo = Math.round(daily.temperature_2m_min[i]);
      const label = getDayLabel(daily.time[i], i);

      const card = document.createElement("div");
      card.className = "fday" + (i === 0 ? " today" : "");
      card.innerHTML = `
            <div class="fday-name">${label}</div>
          <div class="fday-icon">${dayIcon}</div>
          <div class="fday-hi">${hi}°</div>
          <div class="fday-lo">${lo}°</div>
            `;
      forecastRow.appendChild(card);
    }

    // Hide spinner as content is loaded
    loadEl.style.display = "none";
    outputEl.style.display = "";
  } catch (error) {
    // For any error occured
    // console.error("Error fetching weather data:", error);
    errorEl.textContent = error.message;
    errorEl.style.display = "block";
    loadEl.style.display = "none";
    outputEl.style.display = "none";
  }
}

document.getElementById("city-input").addEventListener("keydown", function (e) {
  if (e.key === "Enter") fetchWeather();
});

// function calling
fetchWeather();
