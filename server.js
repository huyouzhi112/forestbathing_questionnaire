// require('dotenv').config()

// if (process.env.NODE_ENV !== 'production') {

//   const result = dotenv.config()
  
//   if (result.error) {
//     throw result.error
//   }
  
//   console.log(result.parsed)
// }

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}
  
const express = require('express');

const app = require("./back-end/app");
// const httpApp = require("./back-end/app");
//force https
function forceHttps(req, res, next){
  if(req.secure){
    // OK, continue
    return next();
  };
  res.redirect('https://'+req.hostname+req.url); // handle port numbers if non 443
};
// httpApp.use(forceHttps)
const debug = require("debug");
const http = require("http");
let https = require('https');
let path = require('path');
const fs = require('fs')
const normalizePort = val => {
  var port = parseInt(val, 10);

  if (isNaN(port)) {
    // named pipe
    return val;
  }

  if (port >= 0) {
    // port number
    return port;
  }

  return false;
};

const onError = error => {
  if (error.syscall !== "listen") {
    throw error;
  }
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + port;
  switch (error.code) {
    case "EACCES":
      console.error(bind + " requires elevated privileges");
      process.exit(1);
      break;
    case "EADDRINUSE":
      console.error(bind + " is already in use");
      process.exit(1);
      break;
    default:
      throw error;
  }
};

const onListening = () => {
  const addr = server.address();
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + port;
  console.log("Listening on " + port)
  debug("Listening on " + bind);
};

const port = normalizePort(process.env.PORT || "443");
app.set("port", port);
const httpport = normalizePort(process.env.PORT || "80");

const httpapp= app;
httpapp.set("port",httpport)
//comodo certificate
let options = {
  key: fs.readFileSync('../key/STAR_braintagger.com.key.pem')
, ca: [ fs.readFileSync('../key/STAR_braintagger_com.ca-bundle.pem')]
, cert: fs.readFileSync('../key/STAR_braintagger_com.crt.pem')
, requestCert: false
, rejectUnauthorized: false
,passphrase: 'chignell'
}
const server = https.createServer(options,app);
server.on("error", onError);
server.on("listening", onListening);
server.listen(443);
const httpserver = http.createServer(options,httpapp);
httpserver.on("error", onError);
httpserver.on("listening", onListening);
httpserver.listen(80);
// const httpserver = http.createServer(app);
// httpserver.on("error", onError);
// httpserver.on("listening", onListening);
// httpserver.listen(80);
// // redirect HTTP server
// http.createServer(function (req, res) {
//   res.writeHead(301, { "Location": "https://" + req.headers['host'] + req.url });
//   res.end();
// }).listen(80);