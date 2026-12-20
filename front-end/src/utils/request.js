import axios from "axios";

// Base Url Domain For Server (use REACT_APP_API_URL in production)
const request = axios.create({
    baseURL: process.env.REACT_APP_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "https://api.shadialhamdo.com"),
    timeout: 15000
});

export default request;
