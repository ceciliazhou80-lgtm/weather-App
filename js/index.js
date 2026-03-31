const API_KEY = '0daef9230e594383f74cb099b802cbb7'; // <-- PASTE YOUR API KEY HERE
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ===== DOM ELEMENTS =====
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const loadingSpinner = document.getElementById('loadingSpinner');
const forecastSection = document.getElementById('forecastSection');
const forecastContainer = document.getElementById('forecastContainer');

// DOM elements for weather display
const cityName = document.getElementById('cityName');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weatherDescription');
const weatherIcon = document.getElementById('weatherIcon');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');

// ===== EVENT LISTENERS =====
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        handleSearch();
    }
});

// Load default city on page load
window.addEventListener('load', () => {
    fetchWeather('London'); // Default city
});

// ===== MAIN FUNCTIONS =====

/**
 * Handle search button click and Enter key press
 */
function handleSearch() {
    const city = cityInput.value.trim();
    
    // Validation: check if input is empty
    if (city === '') {
        showError('Please enter a city name!');
        return;
    }

    fetchWeather(city);
}

/**
 * Fetch weather data from OpenWeatherMap API
 * @param {string} city - The city name to search for
 */
async function fetchWeather(city) {
    try {
        // Clear previous errors
        hideError();
        
        // Show loading spinner
        showLoading();

        // Check if API key is set
       

        // Fetch current weather
        const weatherURL = `${API_BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const weatherResponse = await fetch(weatherURL);

        // Check if response is successful
        if (!weatherResponse.ok) {
            if (weatherResponse.status === 404) {
                throw new Error('City not found. Please check the city name and try again.');
            } else if (weatherResponse.status === 401) {
                throw new Error('Invalid API key. Please add your correct OpenWeatherMap API key.');
            } else {
                throw new Error('Failed to fetch weather data. Please try again later.');
            }
        }

        // Parse JSON response
        const weatherData = await weatherResponse.json();

        // Fetch 5-day forecast
        const forecastURL = `${API_BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`;
        const forecastResponse = await fetch(forecastURL);
        const forecastData = await forecastResponse.json();

        // Hide loading spinner
        hideLoading();

        // Display weather data
        displayWeather(weatherData);
        displayForecast(forecastData.list);

        // Update background based on weather condition
        updateBackgroundByWeather(weatherData.weather[0].main);

        // Clear input field
        cityInput.value = '';

    } catch (error) {
        // Hide loading and show error
        hideLoading();
        showError(error.message);
        console.error('Error fetching weather:', error);
    }
}

/**
 * Display current weather information on the page
 * @param {object} data - Weather data from API
 */
function displayWeather(data) {
    // Extract data from API response
    const city = data.name;
    const country = data.sys.country;
    const temp = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;
    const humidityValue = data.main.humidity;
    const windSpeedValue = data.wind.speed;
    const feelsLikeValue = Math.round(data.main.feels_like);

    // Update DOM with weather data
    cityName.textContent = `${city}, ${country}`;
    temperature.textContent = temp;
    weatherDescription.textContent = description;
    humidity.textContent = `${humidityValue}%`;
    windSpeed.textContent = `${windSpeedValue} m/s`;
    feelsLike.textContent = `${feelsLikeValue}°C`;

    // Set weather icon from OpenWeatherMap
    const iconURL = `https://openweathermap.org/img/wn/${icon}@4x.png`;
    weatherIcon.src = iconURL;
    weatherIcon.alt = description;

    // Show weather card
    weatherCard.classList.remove('hidden');
}

/**
 * Display 5-day weather forecast
 * @param {array} forecastList - Array of forecast data points
 */
function displayForecast(forecastList) {
    // Clear previous forecast
    forecastContainer.innerHTML = '';

    // Get one forecast per day (every 8th item, as API returns 3-hour intervals)
    const dailyForecasts = forecastList.filter((item, index) => index % 8 === 0).slice(0, 5);

    // Create forecast cards
    dailyForecasts.forEach((forecast) => {
        const forecastCard = createForecastCard(forecast);
        forecastContainer.appendChild(forecastCard);
    });

    // Show forecast section
    forecastSection.classList.remove('hidden');
}

/**
 * Create a single forecast card element
 * @param {object} forecast - Forecast data for a specific day
 * @returns {element} - The forecast card element
 */
function createForecastCard(forecast) {
    // Extract forecast data
    const date = new Date(forecast.dt * 1000);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const temp = Math.round(forecast.main.temp);
    const icon = forecast.weather[0].icon;
    const iconURL = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    // Create card element
    const card = document.createElement('div');
    card.className = 'forecast-card';
    card.innerHTML = `
        <div class="forecast-day">${dayName}</div>
        <img src="${iconURL}" alt="Weather" class="forecast-icon">
        <div class="forecast-temp">${temp}°C</div>
    `;

    return card;
}

/**
 * Update page background based on weather condition
 * @param {string} condition - Weather condition from API (e.g., 'Clouds', 'Rain', 'Clear')
 */
function updateBackgroundByWeather(condition) {
    // Remove all weather classes
    document.body.classList.remove('sunny', 'cloudy', 'rainy');

    // Add appropriate class based on condition
    if (condition === 'Clear') {
        document.body.classList.add('sunny');
    } else if (condition.includes('Cloud')) {
        document.body.classList.add('cloudy');
    } else if (condition.includes('Rain') || condition.includes('Drizzle')) {
        document.body.classList.add('rainy');
    }
}

// ===== UTILITY FUNCTIONS =====

/**
 * Show error message to user
 * @param {string} message - Error message text
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    weatherCard.classList.add('hidden');
    forecastSection.classList.add('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.classList.add('hidden');
}

/**
 * Show loading spinner
 */
function showLoading() {
    loadingSpinner.classList.remove('hidden');
    weatherCard.classList.add('hidden');
    forecastSection.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    loadingSpinner.classList.add('hidden');
}
