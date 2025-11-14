import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import express from "express";

// api setup
const app = express();
const PORT = 3000;
const API_KEY = env.API_KEY;

// local setup
const cors = require('cors');
app.use(cors());

// Middleware to parse JSON bodies
app.use(express.json());

function getApiUrl(lat, lon) {
    return `https://api.tomorrow.io/v4/timelines?location=${lat}%2C%20${lon}&fields=weatherCode&timesteps=current&apikey=${API_KEY}`
}

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ message: "Express.js running on Cloudflare Workers!" });
});

// Get weather code ID for weather at passed in latitude and longitude
app.get('/weather-code-id', (req, res) => {
    const latitude = req.query.lat;
    const longitude = req.query.lon;
    
    fetch(getApiUrl(latitude, longitude))
        .then((response) => response.json())
        .then((data) => {
            let fetchedWeatherCode = data.data.timelines[0].intervals[0].values.weatherCode;
            const responseData = { "weatherCode": fetchedWeatherCode };
            res.json(responseData);
        })
        .catch(() => {
            res.status(500).json({ error: "Error fetching data from Tomorrow.io API." });
        })
})

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
export default httpServerHandler({ port: PORT });