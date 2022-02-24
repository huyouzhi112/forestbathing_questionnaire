module.exports = global.config = {
  BACKEND_URL: process.env.NODE_ENV == "development" ? "http://localhost:8001/api/" : "https://braintagger.com:3001/api/",
  IsDev: process.env.NODE_ENV == "development",
};