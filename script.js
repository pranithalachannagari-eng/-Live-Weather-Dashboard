
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const weatherResult = document.getElementById("weatherResult");
const forecastContainer = document.getElementById("forecastContainer");

// API URLs
const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

// Weather descriptions
function getWeatherInfo(code) {

    if (code === 0) return ["Clear Sky", "☀️"];
    if (code <= 3) return ["Partly Cloudy", "🌤️"];
    if (code <= 48) return ["Foggy", "🌫️"];
    if (code <= 57) return ["Drizzle", "🌦️"];
    if (code <= 67) return ["Rainy", "🌧️"];
    if (code <= 77) return ["Snowy", "❄️"];
    if (code <= 82) return ["Rain Showers", "🌦️"];
    if (code <= 86) return ["Snow Showers", "🌨️"];
    if (code <= 99) return ["Thunderstorm", "⛈️"];

    return ["Unknown Weather", "🌡️"];
}

// Display friendly status messages
function showStatus(message, isError = false) {

    statusText.textContent = message;
    statusText.className = isError ? "error" : "";

}

// Search city
async function getWeather() {

    const city = cityInput.value.trim();

    // Validate input
    if (!city) {
        showStatus("Please enter a city name.", true);
        cityInput.focus();
        return;
    }

    if (!/^[\p{L}\p{M}\s.'-]+$/u.test(city)) {
        showStatus("Please enter a valid city name.", true);
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    weatherResult.hidden = true;

    showStatus("Searching for weather information...");

    try {

        // Get city coordinates
        const geoUrl =
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const location = geoData.results[0];

        // Get weather data
        const weatherUrl =
            `${WEATHER_API}?latitude=${location.latitude}&longitude=${location.longitude}` +
            `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
            `&forecast_days=6&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Weather service is temporarily unavailable.");
        }

        const weatherData = await weatherResponse.json();

        // Show current weather
        displayCurrentWeather(location, weatherData);

        // Show five-day forecast
        displayForecast(weatherData.daily);

        weatherResult.hidden = false;

        showStatus("Weather updated successfully!");

    } catch (error) {

        showStatus(
            error.message || "Something went wrong. Please try again.",
            true
        );

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Display current weather
function displayCurrentWeather(location, data) {

    const current = data.current;

    const [description, icon] =
        getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        `${location.name}, ${location.country}`;

    document.getElementById("currentDate").textContent =
        new Date(current.time).toLocaleString();

    document.getElementById("weatherIcon").textContent = icon;

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("condition").textContent =
        description;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

}

// Display five-day forecast
function displayForecast(daily) {

    forecastContainer.innerHTML = "";

    // Start from tomorrow to show five upcoming days
    for (let i = 1; i <= 5; i++) {

        const date = new Date(
            `${daily.time[i]}T12:00:00`
        );

        const day = date.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const [description, icon] =
            getWeatherInfo(daily.weather_code[i]);

        const card = document.createElement("div");

        card.className = "forecast-card";

        const dayTitle = document.createElement("h3");
        dayTitle.textContent = day;

        const weatherIcon = document.createElement("div");
        weatherIcon.className = "forecast-icon";
        weatherIcon.textContent = icon;

        const temperature = document.createElement("div");
        temperature.className = "forecast-temp";
        temperature.textContent =
            `${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°`;

        const condition = document.createElement("p");
        condition.textContent = description;

        card.append(
            dayTitle,
            weatherIcon,
            temperature,
            condition
        );

        forecastContainer.appendChild(card);

    }

}

// Search button
searchBtn.addEventListener("click", getWeather);

// Enter key support
cityInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        getWeather();
    }

});
