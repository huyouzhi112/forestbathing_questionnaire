"use strict";

const express = require("express");
const helmet = require("helmet");
const bodyParser = require("body-parser");
const logger = require("morgan");
const session = require("cookie-session");
const cors = require("cors");
// const https = require('https');
// const fs = require('fs');
const cron = require("node-cron");
const checkAuth = require("./middleware/check-auth");
const path = require("path");
const fs = require("fs");
//swagger specifications
// const swaggerJSDoc = require('swagger-jsdoc');
// const swaggerUi = require('swagger-ui-express');

// const swaggerDefinition = {
//   openapi: '3.0.0',
//   info: {
//     title: 'Documentation of Centivizer Backend Server',
//     version: '1.0.0',
//   },
//   tags: {
//     name: 'Centivizer Backend'
//   },
//   servers: [
//     {
//       url: 'https://api.braintagger.com/',
//       description: 'Production server',
//     },
//   ],
//   components:{
//     securitySchemes:{
//       bearerAuth: {
//         type: "http",
//         scheme: "bearer",
//         in: "header",
//         bearerFormat: "JWT",
//       }
//     }
//   }
// };
// const options = {
//   swaggerDefinition,
//   // Paths to files containing OpenAPI definitions
//   apis: [path.join(__dirname, './api/battleShip/*.js'), 
//         path.join(__dirname, './api/sessions/braintaggerDashboard.js'),
//         path.join(__dirname, './api/sessions/cognitivecentivizer.js'),
//       ]
// };
// const swaggerSpec = swaggerJSDoc(options);

const port = process.env.PORT || 8000;
const dbPort = process.env.DB_PORT || 27017;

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

// require("./sql/database/connection");
// require("./sql/database/relations")();
// require("./sql/database/setupParanoid")()
// require("./redis/connection")

// Declare api constiables
const cognitiveCentivizer = require("./api/braintagger/cognitivecentivizer");

const system = require("./api/system");
const admin = require("./api/admin");
const groups = require("./api/groups");

const staffs = require("./api/staffs");
const resident = require("./api/residents");
const affiliations = require("./api/affiliation");
const potentialFriendsList = require("./api/potentialFriendsList");
const EPAUroutes = require("./api/EPAU");
const ENPAUroutes = require("./api/ENPAU");
const CentivizerPeopleRoutes = require("./api/centivizerpeople");
const friendRoutes = require("./api/friend");
const cognitveResearcherRoutes = require("./api/braintagger/cognitive-research");
const HAMroutes = require("./api/braintagger/users/hamUserRoutes");
const mediaRoutes = require("./api/media");
const temporaryProfileLogin = require("./api/profile");
const { errors } = require("celebrate");
const AffiliationSQL = require("./sql/src/models/long_term_care_models/affiliation");
const GroupSQL = require("./sql/src/models/long_term_care_models/group");
const ResidentSQL = require("./sql/src/models/long_term_care_models/resident");
const StaffSQL = require("./sql/src/models/long_term_care_models/staff");
const AdminSQL = require("./sql/src/models/long_term_care_models/admin");
// const ResearcherSQL = require('./sql/src/models/long_term_care_models/researcher')
const SystemSQl = require("./sql/src/models/long_term_care_models/system");
const EPAUSQL = require("./sql/src/models/external_paying_autonomous_user");
const ENPAUSQL = require("./sql/src/models/external_non_paying_autonomous_user");

const friend_ENPAU_ENPAU = require("./sql/src/models/friends/ENPAU_ENPAU_friend");
const friend_EPAU_ENPAU = require("./sql/src/models/friends/EPAU_ENPAU_friend");
const friend_EPAU_EPAU = require("./sql/src/models/friends/EPAU_EPAU_friend");
const friend_EPAU_resident = require("./sql/src/models/friends/EPAU_resident_friend");
const friend_resident_ENPAU = require("./sql/src/models/friends/resident_ENPAU_friend");
const friend_resident_resident = require("./sql/src/models/friends/resident_resident_friend");

const ENPAU_ENPAU_friend_request = require("./sql/src/models/friend_requests/ENPAU_ENPAU_friend_request");
const EPAU_ENPAU_friend_request = require("./sql/src/models/friend_requests/EPAU_ENPAU_friend_request");
const EPAU_EPAU_friend_request = require("./sql/src/models/friend_requests/EPAU_EPAU_friend_request");
const EPAU_resident_friend_request = require("./sql/src/models/friend_requests/EPAU_resident_friend_request");
const resident_ENPAU_friend_request = require("./sql/src/models/friend_requests/resident_ENPAU_friend_request");
const resident_resident_friend_request = require("./sql/src/models/friend_requests/resident_resident_friend_request");

const photoSQL = require("./sql/src/models/media/photo");
const videoSQL = require("./sql/src/models/media/video");
const photo_tag_relationSQL = require("./sql/src/models/media/photo_tag_relation");
const tagSQL = require("./sql/src/models/media/tag");
const video_tag_relationSQL = require("./sql/src/models/media/video_tag_relation");
// const send_video_relationSQL = require("./sql/src/models/media/send_video_relation")
// const send_photo_relationSQL = require("./sql/src/models/media/send_photo_relation")
const notifications = require("./api/notification");
const search = require("./api/search");

const researcherCognitive = require("./sql/src/models/cognitive_centivizer_research/researcher");
const researcherRoleCognitive = require("./sql/src/models/cognitive_centivizer_research/cognitiveResearcherRole");

// const again = require('./sql/src/models/cognitive_centivizer_research/games/tagme_again')
// const bigger = require('./sql/src/models/cognitive_centivizer_research/games/tagme_bigger')
// const only = require('./sql/src/models/cognitive_centivizer_research/games/tagme_only')
// const same = require('./sql/src/models/cognitive_centivizer_research/games/tagme_same')
// const where = require('./sql/src/models/cognitive_centivizer_research/games/tagme_where')
// const tswitch = require('./sql/src/models/cognitive_centivizer_research/games/tagme_switch')
// const quick = require('./sql/src/models/cognitive_centivizer_research/games/tagme_quick')
const videoStreamingAPI = require("./api/videostreaming");
const physicalUnitsAPI = require("./api/physical_unit");
const game_videos = require("./api/gameVideos");
const toRaceWithMeRoutes = require("./api/sessions/toRaceWithMe");
const signupResidentRoutes = require("./api/signup-resident");
const progressiveWebApp = require("./api/sessions/progressiveWebApp");
const braintaggerResearcher = require("./api/sessions/braintaggerResearcher");
const braintaggerDashboard = require('./api/sessions/braintaggerDashboard');

const battleShip = require("./api/battleShip/index");
// const dbURL = 'mongodb://localhost:' + dbPort + '/centivizer';

// const dbURL = 'mongodb://99.79.49.40:' + dbPort + '/centivizer_newbrunswick';
// const dbURL = 'mongodb://127.0.0.1:53771' + '/centivizer_newbrunswick';

// Creat the server
const app = express();
const router = express.Router();
const global = require("./controllers/globals");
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

// app.use(
//   "/back-end/cognitivefriday-files",
//   express.static(path.join("back-end/cognitivefriday-files"))
// );

// app.use(
//   "/back-end/friday-lab-files",
//   express.static(path.join("back-end/friday-lab-files"))
// );
// app.use(
//   "/back-end/cognitivefmri-files",
//   express.static(path.join("back-end/cognitivefmri-files"))
// );
// app.use(
//   "/back-end/chinarural-files",
//   express.static(path.join("back-end/chinarural-files"))
// );
// app.use("/back-end/forJapan-files", checkAuth);
// // app.use("/back-end/forJapan-files", isResearcher);
// app.use("/back-end/forJapan-files", express.static(path.join("back-end/forJapan-files")));
// app.use("/back-end/japan-files", checkAuth);
// app.use("/back-end/japan-files", isResearcher);
// app.use("/back-end/japan-files", express.static(path.join("back-end/japan-files")));
// app.use("/back-end/psy100-files", checkAuth);
// app.use("/back-end/psy100-files", isResearcher);
// app.use("/back-end/psy100-files", express.static(path.join("back-end/psy100-files")));
app.use("/", express.static(path.join("back-end/get-data")));
//app.use("/cognitive_testing", express.static(path.join("back-end/get-data/cognitive_testing.html")));
// app.use("/back-end/bin/centivizer_newbrunswick", checkAuth);
// app.use("/back-end/bin/centivizer_newbrunswick", isResearcher);
// app.use(
//   "/back-end/bin/centivizer_newbrunswick",
//   express.static(path.join("back-end/bin/centivizer_newbrunswick"))
// );
let urlToPath = {};
function createHTMLRoutes(dirpath) {
  let files = fs.readdirSync(dirpath, {withFileTypes: true});
  for( const file of files) {
    let filepath = path.join(dirpath,file.name).replace(/\\/g, '/');
    if (file.isDirectory()) {
      createHTMLRoutes(filepath);
    } else {
      if (filepath.split('.').pop() == 'html') {
        filepath = filepath.replace("back-end/get-data/", '');
        
        //console.log(filepath.indexOf('battleShip'));
        if (filepath.indexOf('battleShip') > -1) {
          // consol
          //console.log("/battleship/" + file.name.split('.')[0], filepath);
          urlToPath["/battleship/" + file.name.split('.')[0]] = filepath;
          //app.use("/battleship/" + file.name.split('.')[0], express.static(filepath));
        } else {
          //console.log("/" + file.name.split('.')[0], filepath);
          urlToPath["/" + file.name.split('.')[0]] = filepath;
          //app.use("/" + file.name.split('.')[0], express.static(filepath));
        }
        
      }
      
    }
  }
}

// From https://stackoverflow.com/a/64513040
function changeUrl(req, url) {
  const parsedUrl = new URL(url);
  req.url = url;
  req.originalUrl = url;
  //console.log(parsedUrl.pathname)
  //req.path = parsedUrl.pathname;
  req.search = parsedUrl.search;
  req._parsedUrl = parsedUrl;
  const query = {};
  for(const entry of parsedUrl.searchParams) {
      query[entry[0]] = entry[1];
  }
  req.query = query;
}

var request = require('request');
createHTMLRoutes('back-end/get-data');
console.log(urlToPath);
// app.use("/", express.static(path.join("back-end/get-data/2racewithme")));
app.use(function(req, res, next) {
 
  console.log('Middleware says %s %s', req.method, req.url);
  if (req.url in urlToPath) {
    let newURL = req.protocol + '://' + req.get('host') +'/'+ urlToPath[req.url];
    console.log(newURL)
    console.log(req.url, urlToPath[req.url])
    //changeUrl(req, newURL);
    let p = req.pipe(request({ qs: req.query , uri: newURL })).pipe(res);
    // req.url = urlToPath[req.url];
    // const parsedUrl = new URL(newURL);
    // req.originalUrl = urlToPath[req.url];
    // req.url = urlToPath[req.url];
    //console.log(parsedUrl.pathname)
    //req.path = urlToPath[req.url];

    console.log(req.url);
    res.end();
  } else {
    console.log("no short version", req.url);
    next()
  }
  //next();
})
app.use(
  "/affiliation-dashboard",
  express.static(path.join("affiliation-dashboard"))
);
app.use("/family-dashboard", express.static(path.join("family-dashboard")));
app.use(
  "/volunteer-dashboard",
  express.static(path.join("volunteer-dashboard"))
);
app.use("/demo", express.static(path.join("cognitive-centivizer/build")));
app.use("/mie242", express.static(path.join("cognitive-centivizer-mie/build")));
app.use("/coda", express.static(path.join("cognitive-centivizer-coda/build")));
//app.use("/tune", express.static(path.join("cognitive-centivizer-tune/build")));
app.use(
  "/codav2",
  express.static(path.join("cognitive-centivizer-codav2/build"))
);
app.use("/mood", express.static(path.join("cognitive-centivizer-mood/build")));
app.use(
  "/codav2b",
  express.static(path.join("cognitive-centivizer-codav2b/build"))
);
app.use(
  "/codav3",
  express.static(path.join("cognitive-centivizer-codav3/build"))
);
app.use("/LEAP", express.static(path.join("LEAP")));
app.use("/old_demo", express.static(path.join("old_demo")));
//files
// const canAccessFiles = require("./middleware/fileAccess")
// app.use("/images", checkAuth);
// app.use("/images", canAccessFiles.checkImageAccess);
app.use("/images", express.static(path.join("images")));
// app.use("/videos", checkAuth);
// app.use("/videos", canAccessFiles.checkVideoAccess);
app.use("/videos", express.static(path.join("videos")));
app.use("/uploads", express.static(path.join("uploads")));
app.use("/thumbnails", express.static(path.join("thumbnails")));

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

// Set up the route
// app.use('/', router);
// function replaceEPWithResident(req, res, next) {
//   if (req.params.user_type == "EP") {
//     req.params.user_type = global.resident;
//   }
//   next();
// }
// app.use(
//   "/api/cognitive-centivizer" /* , reqLogging ,checkAuth,*/,
//   cognitiveCentivizer
// );
// // app.use('/api/physical-centivizer', reqLogging,checkAuth, physicalCentivizer);
// // app.use('/api/experiential-centivizer', reqLogging,checkAuth, experientialCentivizer);
// // app.use('/api/experiential-centivizer-vr', reqLogging,checkAuth, virtualReality);
// // app.use('/api/travel-video', checkAuth, travelVideo);
// // app.use('/api/personal-tv', checkAuth, personalTv);
// const physicalCentivizer = require("./api/sessions/physicalCentivizer");
// app.use(`/api/physical-centivizer`, physicalCentivizer);
// const email = require("./api/email");
// app.use(`/api/email`, email);
// app.use(`/api/${global.system}`, system);
// app.use(`/api/${global.EPAU}`, EPAUroutes);
// app.use(`/api/${global.ENPAU}`, ENPAUroutes);
// app.use(`/api/${global.centivizerpeople}`, CentivizerPeopleRoutes);
// app.use("/api/friends", friendRoutes);
// app.use("/api/physical-units", physicalUnitsAPI);
// app.use("/api/notifications", notifications);
// app.use("/api/search", checkAuth, search);

// app.use(`/api/${global.admin}`, admin);
// app.use(`/api/${global.staff}`, staffs);
// app.use(`/api/${global.resident}`, resident);
// app.use('/api/battle-ship', battleShip);
// app.use(`/api/${global.hamUser}`, HAMroutes);

// app.use(`/api/signup-resident`, signupResidentRoutes);
// app.use(`/api/${global.group}`, checkAuth, groups);
// app.use(`/api/${global.affiliation}`, checkAuth, affiliations);
// app.use("/api/potentialFriendsList", checkAuth, potentialFriendsList);
// app.use("/api/cognitiveresearcher", checkAuth, cognitveResearcherRoutes);
// app.use("/api/media", mediaRoutes);
// app.use("/api/profile", replaceEPWithResident, temporaryProfileLogin);
// app.use("/api/video-streaming", replaceEPWithResident, videoStreamingAPI);
// app.use("/api/game-videos", game_videos);
// app.use("/api/to-race-with-me", replaceEPWithResident, toRaceWithMeRoutes);
// app.use("/api/progressiveWebApp", progressiveWebApp);
// app.use("/api/braintaggerResearcher", braintaggerResearcher);
// app.use("/api/braintaggerDashboard", braintaggerDashboard);

app.use(errors());
// app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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
// const raceWithMeEmailReport = require("./controllers/2racewithme/emailReport");
// const braintaggerEmailReport = require("./controllers/braintagger/emailReport");
// //cron Scheduler (currently just emails)
// cron.schedule("0 4 * * *", function () {
//   let date = new Date();
//   let timeStamp = date.getTime();
//   timeStamp -= (timeStamp % (24 * 60 * 60 * 1000)) + 1;
//   raceWithMeEmailReport.usage_email(timeStamp);
//   braintaggerEmailReport.usage_email(timeStamp);
// });
// //Send monthly reports to Gabriel (YCC only)
// cron.schedule("0 4 1 * *", function () {
//   let dates = [new Date()];
//   dates[0].setDate(dates[0].getDate() - 2);
//   for(let i = 0; i < dates.length; i++) {
//     let firstDay = new Date(dates[i].getFullYear(), dates[i].getMonth(), 1);
//     let lastDay = new Date(dates[i].getFullYear(), dates[i].getMonth() + 1, 0);
//     let timeStamp0 = firstDay.getTime();
//     let timeStamp1 = lastDay.getTime();
//     raceWithMeEmailReport.custom_csv_email(timeStamp0, timeStamp1);
//   }
// });
// // For testing email reports:
// // if (process.env.ISDEV) {
// //   // let dates = [new Date('2021-08-02'), new Date('2021-09-02'), new Date('2021-10-02'), new Date('2021-11-02')];
// //   let date = new Date('2022-01-25');
// //   let timeStamp = date.getTime();
// //   raceWithMeEmailReport.usage_email(timeStamp);
// // }


module.exports = app;
