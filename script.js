const apiKey = "de298c66c3661a19c623e6e4f304ebfd";

document.addEventListener("DOMContentLoaded", () => {
    const video = document.querySelector("video");
    if (video) video.playbackRate = 0.5;
});

// Autocomplete city suggestions
document.getElementById("txtCity").addEventListener("input", async function () {
    const query = this.value.trim();
    const suggestionBox = document.getElementById("suggestions");

    if (query.length < 2) {
        suggestionBox.innerHTML = "";
        return;
    }

    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${apiKey}`;
    try {
        const response = await fetch(url);
        const data = await response.json();

        suggestionBox.innerHTML = data
            .map(city => `<div onclick="selectCity('${city.name},${city.country}')">${city.name}, ${city.country}</div>`)
            .join("");
    } catch (error) {
        console.error("Autocomplete error:" + error);
    }
});

// Trigger search on pressing Enter key
document.getElementById("txtCity").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault(); // Prevent form submission or page reload
        getData(); // Call your existing function
    }
});


function selectCity(city) {
    document.getElementById("txtCity").value = city;
    document.getElementById("suggestions").innerHTML = "";
}

// Return emoji based on weather
function getWeatherEmoji(desc) {
    desc = desc.toLowerCase();
    if (desc.includes("clear")) return "☀️";
    if (desc.includes("cloud")) return "☁️";
    if (desc.includes("rain")) return "🌧️";
    if (desc.includes("drizzle")) return "🌦️";
    if (desc.includes("thunder")) return "⛈️";
    if (desc.includes("snow")) return "❄️";
    if (desc.includes("mist") || desc.includes("fog")) return "🌫️";
    if (desc.includes("wind")) return "🌬️";
    if (desc.includes("haze")) return "🌁";
    return "🌤️";
}

async function getData() {
    const city = document.getElementById("txtCity").value.trim();
    const resultDiv = document.getElementById("result");

    if (!city) {
        resultDiv.innerHTML = `<div class="card"><p>Please Enter the name of a City</p></div>`;
        return;
    }

    resultDiv.innerHTML = `<div class="spinner"></div>`;

    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const [weatherResponse, forecastResponse] = await Promise.all([
            fetch(weatherURL),
            fetch(forecastURL)
        ]);

        const weatherData = await weatherResponse.json();
        const forecastData = await forecastResponse.json();

        if (weatherData.cod !== 200) {
            resultDiv.innerHTML = `<div class="card"><p>City not found!</p></div>`;
            return;
        }

        const temp = weatherData.main.temp;
        const humidity = weatherData.main.humidity;
        const wind = weatherData.wind.speed;
        const weatherDesc = weatherData.weather[0].description;
        const emoji = getWeatherEmoji(weatherDesc);

        // 3-day forecast starting from *tomorrow*
        const today = new Date().toDateString();
        const seenDays = new Set();
        let forecastHTML = "";

        for (let i = 0; i < forecastData.list.length && seenDays.size < 3; i++) {
            const f = forecastData.list[i];
            const day = new Date(f.dt_txt).toDateString();

            // Skip today's date
            if (day === today) continue;

            if (!seenDays.has(day)) {
                seenDays.add(day);
                const date = new Date(f.dt_txt).toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short"
                });
                const fEmoji = getWeatherEmoji(f.weather[0].description);
                forecastHTML += `
              <div class="forecast-card">
                <h4>${date}</h4>
                <div class="emoji">${fEmoji}</div>
                <p>🌡️ ${f.main.temp.toFixed(1)}°C</p>
                <p>💧 ${f.main.humidity}%</p>
                <p>🌬️ ${f.wind.speed} m/s</p>
              </div>`;
            }
        }

        resultDiv.innerHTML = `
          <div class="card">
            <div class="emoji">${emoji}</div>
            <h2>${city}</h2>
            <p>🌡️ Temperature: ${temp}°C</p>
            <p>💧 Humidity: ${humidity}%</p>
            <p>🌬️ Wind Speed: ${wind} m/s</p>
            <p>🌥️ Condition: ${weatherDesc}</p>
          </div>
          <div class="forecast">${forecastHTML}</div>`;
    } catch (error) {
        console.error("Error fetching weather:", error);
        resultDiv.innerHTML = `<div class="card"><p>Failed to fetch data.</p></div>`;
    }
}