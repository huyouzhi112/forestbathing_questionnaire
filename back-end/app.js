"use strict";

const express = require("express");
const helmet = require("helmet");
const bodyParser = require("body-parser");
const logger = require("morgan");
const session = require("cookie-session");
const cors = require("cors");

const path = require("path");
const fs = require("fs");

// Current AWS URL
// const dbURL = 'mongodb://localhost:' + dbPort + '/centivizer_newbrunswick';
// // Connect to Database
// mongoose.connect(dbURL);
// const db = mongoose.connection;
// db.on('error', console.error.bind(console, 'connection error:'));
// db.once('open', function() {
//     // we're connected!
//     console.log('Connect to DB successfully');
// });

const { errors } = require("celebrate");
// const dbURL = 'mongodb://localhost:' + dbPort + '/centivizer';

// const dbURL = 'mongodb://99.79.49.40:' + dbPort + '/centivizer_newbrunswick';
// const dbURL = 'mongodb://127.0.0.1:53771' + '/centivizer_newbrunswick';

// Creat the server
const app = express();
const router = express.Router();
const { pathToFileURL } = require("url");
const { url } = require("inspector");
app.set("trust proxy", true);
// app.use (function (req, res, next) {
//     console.log('wihiw')
//     if (req.secure) {
//             // request was via https, so do no special handling
//             next();
//     } else {
//             // request was via http, so redirect to https
//             res.redirect('https://' + req.headers.host + req.url);
//     }
// });
// app.use(function(req, res, next) {
//     if(!req.secure) {
//       return res.redirect(['https://', req.get('Host'),":80/", req.url].join(''));
//     }
//     next();
//   });

// Remove powered-by header
app.disable("x-powered-by");

// Set up helmet
app.use(helmet());

// Prevent opening page in frame or iframe to protect from clickjacking
app.use(helmet.frameguard({ action: "deny" }));

//NEED TO UNBLOCK ALL THE DATA SERVERS
// Allow loading resources only from white-listed domains
// app.use(helmet.contentSecurityPolicy({
//     directives: {
//       defaultSrc: ["'self'"],

//       styleSrc: [   "'self'",
//                     'maxcdn.bootstrapcdn.com',
//                     'use.fontawesome.com',
//                     'stackpath.bootstrapcdn.com',
//                 ],

//       scriptSrc: [  "'self'",
//                     'ajax.googleapis.com',
//                     'maxcdn.bootstrapcdn.com',
//                     'cdnjs.cloudflare.com',
//                     'https://braintagger.com/',
//                 ]
//     }
//   }))

// Set up bodyParser
// app.use(`/api/${global.hamUser}/webhook`, bodyParser.raw({ type: 'application/json'}));
app.use(bodyParser.json({ limit: "10MB" }));
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/", express.static(path.join("back-end/get-data")));

// let urlToPath = {};
// function createHTMLRoutes(dirpath) {
//   let files = fs.readdirSync(dirpath, {withFileTypes: true});
//   for( const file of files) {
//     let filepath = path.join(dirpath,file.name).replace(/\\/g, '/');
//     if (file.isDirectory()) {
//       createHTMLRoutes(filepath);
//     } else {
//       if (filepath.split('.').pop() == 'html') {
//         filepath = filepath.replace("back-end/get-data/", '');
        
//         //console.log(filepath.indexOf('battleShip'));
//         if (filepath.indexOf('battleShip') > -1) {
//           // consol
//           //console.log("/battleship/" + file.name.split('.')[0], filepath);
//           urlToPath["/battleship/" + file.name.split('.')[0]] = filepath;
//           //app.use("/battleship/" + file.name.split('.')[0], express.static(filepath));
//         } else {
//           //console.log("/" + file.name.split('.')[0], filepath);
//           urlToPath["/" + file.name.split('.')[0]] = filepath;
//           //app.use("/" + file.name.split('.')[0], express.static(filepath));
//         }
        
//       }
      
//     }
//   }
// }

// // From https://stackoverflow.com/a/64513040
// function changeUrl(req, url) {
//   const parsedUrl = new URL(url);
//   req.url = url;
//   req.originalUrl = url;
//   //console.log(parsedUrl.pathname)
//   //req.path = parsedUrl.pathname;
//   req.search = parsedUrl.search;
//   req._parsedUrl = parsedUrl;
//   const query = {};
//   for(const entry of parsedUrl.searchParams) {
//       query[entry[0]] = entry[1];
//   }
//   req.query = query;
// }

// var request = require('request');
// createHTMLRoutes('back-end/get-data');
// console.log(urlToPath);
// // app.use("/", express.static(path.join("back-end/get-data/2racewithme")));
// app.use(function(req, res, next) {
 
//   console.log('Middleware says %s %s', req.method, req.url);
//   if (req.url in urlToPath) {
//     let newURL = req.protocol + '://' + req.get('host') +'/'+ urlToPath[req.url];
//     console.log(newURL)
//     console.log(req.url, urlToPath[req.url])
//     //changeUrl(req, newURL);
//     let p = req.pipe(request({ qs: req.query , uri: newURL })).pipe(res);
//     // req.url = urlToPath[req.url];
//     // const parsedUrl = new URL(newURL);
//     // req.originalUrl = urlToPath[req.url];
//     // req.url = urlToPath[req.url];
//     //console.log(parsedUrl.pathname)
//     //req.path = urlToPath[req.url];

//     console.log(req.url);
//     res.end();
//   } else {
//     console.log("no short version", req.url);
//     next()
//   }
//   //next();
// })
app.use(
  "/affiliation-dashboard",
  express.static(path.join("affiliation-dashboard"))
);
app.use("/family-dashboard", express.static(path.join("family-dashboard")));
app.use(
  "/volunteer-dashboard",
  express.static(path.join("volunteer-dashboard"))
);

app.use("/uploads", express.static(path.join("uploads")));

// Log on server
app.use(logger("tiny"));

// Cookie-session
app.use(
  session({
    name: "session",
    keys: ["key1", "key2"],
  })
);

// Log any parsing errors
// app.use(async function (error, req, res, next) {
//     if (error) {
//         try {
//             console.log("Pre Service Error ERROR:", error)
//             const log = await LogDB.create({
//               activity: "Pre Service Error Handling" + req.originalUrl + req.method,
//               recievedDateTime: Date.now(),
//                 log: error,
//               ip_address: getIpAddress.getIp(req) || "No where"
//             })
//             // return res.status(500).json({
//             //     sucess:false,
//             //     error:"Unable to parse through request body"
//             // })
//           } catch (err) {
//             const log = await LogDB.create({
//               activity: "Error catching pre service error handling",
//               recievedDateTime: Date.now(),
//               // log: { err: err }
//             })
//             console.log(err)
//           }
//     } else {
//       next();
//     }
//   })
app.use(cors());
//disable for testing locally force http
// // if(process.env.NODE_ENV==='production'){
//     app.use(function(req, res, next){
//         console.log('forcing https!!!!',req.headers['host'] , req.url)
//         if(req.secure){
//           // OK, continue
//           console.log('bhttps://'+req.headers['host']+req.url)
//           return next();
//         }
//         console.log('ahttps://'+req.headers['host']+req.url)

//         res.redirect('https://'+req.headers['host']+req.url); // handle port numbers if non 443
//       });
// }

// Middleware to use for all requests
router.use(function (req, res, next) {
  // do logging
  console.log("Something is happening.");
  next(); // make sure we go to the next routes and don't stop here
});

// CORS Support
// app.use(function(req, res, next) {

// 	res.header('Access-Control-Allow-Origin', '*');
// 	res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
//     res.header('Access-Control-Allow-Headers', 'Content-Type');

//     console.log(res);
// 	next();
// });

// Accesss on http://localhost:8000/

router.get("/", function (req, res) {
  return res.status(200).send("Welcome to Centivizer API!");
});

app.use(errors());

// Handler for 404 - Resource Not Found
router.use(function (req, res, next) {
  const err = new Error("Not found");
  err.status = 404;
  next(err);
});

// Handler for 500 - Internal Error
router.use(function (err, req, res, next) {
  return res.status(err.status || 500).json(err.message || "Internal Error");
});

// Tell server which port to listen on
// app.listen(port, function() {
//     console.log('Magic happens on port ' + port);
// });


module.exports = app;
