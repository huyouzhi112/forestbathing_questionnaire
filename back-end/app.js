"use strict";

const express = require('express');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const logger = require('morgan');
const session = require('cookie-session');
const mongoose = require('mongoose');
const cors = require('cors');
// const https = require('https');
// const fs = require('fs');
const checkAuth = require('./middleware/check-auth');
const isResearcher = require('./middleware/isResearcher')
const path = require("path");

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

require("./sql/database/connection")
require("./sql/database/relations")()
require("./sql/database/setupParanoid")()
require("./redis/connection")

// Declare api constiables
const cognitiveCentivizer = require('./api/sessions/cognitivecentivizer');
const experientialCentivizer = require('./api/sessions/experientialcentivizer');
const virtualReality = require('./api/sessions/virtualreality')
const personalTv = require('./api/sessions/personaltv');
const travelVideo = require('./api/sessions/travelvideo');
const physicalCentivizer = require('./api/sessions/physicalcentivizer');

const system = require('./api/system')
const admin = require('./api/admin')
const groups = require('./api/groups');
const familyGroups = require('./api/familyGroup')

const user = require('./api/users');
const staffs = require('./api/staffs');
const resident = require('./api/residents')
const researcher = require('./api/researcher')
const affiliations = require('./api/affiliation');
const potentialFriendsList = require('./api/potentialFriendsList');
const EPAUroutes = require('./api/EPAU')
const ENPAUroutes = require('./api/ENPAU')
const EProutes = require('./api/EP')
const CentivizerPeopleRoutes = require('./api/centivizer_people')
const friendRoutes = require('./api/friend')
const cognitveResearcherRoutes = require('./api/cognitive-research')
const mediaRoutes = require('./api/media')
const temporaryProfileLogin = require('./api/profile')
const errLogging = require('./middleware/errLogging')
const reqLogging = require('./middleware/requestLogging')
const { errors } = require('celebrate');
const AffiliationSQL = require('./sql/src/models/long_term_care_models/affiliation')
const GroupSQL = require('./sql/src/models/long_term_care_models/group')
const ResidentSQL = require('./sql/src/models/long_term_care_models/resident')
const StaffSQL = require('./sql/src/models/long_term_care_models/staff')
const AdminSQL = require('./sql/src/models/long_term_care_models/admin')
const LinkedAccountSQL = require('./sql/src/models/long_term_care_models/linked_accounts')
// const ResearcherSQL = require('./sql/src/models/long_term_care_models/researcher')
const SystemSQl = require('./sql/src/models/long_term_care_models/system')
const EPAUSQL =require('./sql/src/models/external_paying_autonomous_user')
const ENPAUSQL =require('./sql/src/models/external_non_paying_autonomous_user')
const EPSQL =require('./sql/src/models/external_player')
const FamilyGroupSQL =require('./sql/src/models/family_group')
const FamilyGroupRequestSQL =require('./sql/src/models/family_group_request')


const friend_ENPAU_ENPAU = require("./sql/src/models/friends/ENPAU_ENPAU_friend")
const friend_EPAU_ENPAU = require("./sql/src/models/friends/EPAU_ENPAU_friend")
const friend_EPAU_EP = require("./sql/src/models/friends/EPAU_EP_friend")
const friend_EPAU_EPAU = require("./sql/src/models/friends/EPAU_EPAU_friend")
const friend_EPAU_resident = require("./sql/src/models/friends/EPAU_resident_friend")
const friend_EP_ENPAU = require("./sql/src/models/friends/EP_ENPAU_friend")
const friend_EP_EP = require("./sql/src/models/friends/EP_EP_friend")
const friend_resident_ENPAU = require("./sql/src/models/friends/resident_ENPAU_friend")
const friend_resident_EP = require("./sql/src/models/friends/resident_EP_friend")
const friend_resident_resident = require("./sql/src/models/friends/resident_resident_friend")


const ENPAU_ENPAU_friend_request = require("./sql/src/models/friend_requests/ENPAU_ENPAU_friend_request")
const EPAU_ENPAU_friend_request = require("./sql/src/models/friend_requests/EPAU_ENPAU_friend_request")
const EPAU_EP_friend_request = require("./sql/src/models/friend_requests/EPAU_EP_friend_request")
const EPAU_EPAU_friend_request = require("./sql/src/models/friend_requests/EPAU_EPAU_friend_request")
const EPAU_resident_friend_request = require("./sql/src/models/friend_requests/EPAU_resident_friend_request")
const EP_ENPAU_friend_request = require("./sql/src/models/friend_requests/EP_ENPAU_friend_request")
const EP_EP_friend_request = require("./sql/src/models/friend_requests/EP_EP_friend_request")
const resident_ENPAU_friend_request = require("./sql/src/models/friend_requests/resident_ENPAU_friend_request")
const resident_EP_friend_request = require("./sql/src/models/friend_requests/resident_EP_friend_request")
const resident_resident_friend_request = require("./sql/src/models/friend_requests/resident_resident_friend_request")


const photoSQL = require("./sql/src/models/media/photo")
const videoSQL = require("./sql/src/models/media/video")
const photo_tag_relationSQL = require("./sql/src/models/media/photo_tag_relation")
const tagSQL = require("./sql/src/models/media/tag")
const video_tag_relationSQL = require("./sql/src/models/media/video_tag_relation")
// const send_video_relationSQL = require("./sql/src/models/media/send_video_relation")
// const send_photo_relationSQL = require("./sql/src/models/media/send_photo_relation")
const notifications = require("./api/notification");
const search = require('./api/search');

const participants = require('./sql/src/models/cognitive_centivizer_research/participant')
const researcherCognitive = require('./sql/src/models/cognitive_centivizer_research/researcher')
const researcherRoleCognitive = require('./sql/src/models/cognitive_centivizer_research/cognitiveResearcherRole')

// const again = require('./sql/src/models/cognitive_centivizer_research/games/tagme-again')
// const bigger = require('./sql/src/models/cognitive_centivizer_research/games/tagme-bigger')
// const only = require('./sql/src/models/cognitive_centivizer_research/games/tagme-only')
// const same = require('./sql/src/models/cognitive_centivizer_research/games/tagme-same')
// const where = require('./sql/src/models/cognitive_centivizer_research/games/tagme-where')
// const tswitch = require('./sql/src/models/cognitive_centivizer_research/games/tagme-switch')
// const quick = require('./sql/src/models/cognitive_centivizer_research/games/tagme-quick')
const videoStreamingAPI = require('./api/videostreaming')
const physicalUnitsAPI = require("./api/physical_unit")
const game_videos = require('./api/gameVideos');
const toRaceWithMeRoutes = require('./api/sessions/toRaceWithMe');
// const dbURL = 'mongodb://localhost:' + dbPort + '/centivizer';

// const dbURL = 'mongodb://99.79.49.40:' + dbPort + '/centivizer_newbrunswick';
// const dbURL = 'mongodb://127.0.0.1:53771' + '/centivizer_newbrunswick';


// Creat the server
const app = express();
const router = express.Router();
app.set('trust proxy',true);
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
app.use(helmet.frameguard({ action: 'deny' }))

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
app.use(bodyParser.json({limit:'10MB'}));
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/back-end/experiential-files", checkAuth);
app.use("/back-end/experiential-files", isResearcher);
app.use("/back-end/experiential-files", express.static(path.join("back-end/experiential-files")));
app.use("/back-end/peddler-files", checkAuth);
app.use("/back-end/peddler-files", isResearcher);
app.use("/back-end/peddler-files", express.static(path.join("back-end/peddler-files")));
app.use("/back-end/cognitive-files", checkAuth);
app.use("/back-end/cognitive-files", isResearcher);
app.use("/back-end/cognitive-files", express.static(path.join("back-end/cognitive-files")));
app.use("/back-end/cognitivefriday-files", express.static(path.join("back-end/cognitivefriday-files")));

app.use("/back-end/friday-lab-files", express.static(path.join("back-end/friday-lab-files")));
app.use("/back-end/cognitivefmri-files", express.static(path.join("back-end/cognitivefmri-files")));
app.use("/back-end/chinarural-files", express.static(path.join("back-end/chinarural-files")));
// app.use("/back-end/forJapan-files", checkAuth);
// app.use("/back-end/forJapan-files", isResearcher);
app.use("/back-end/forJapan-files", express.static(path.join("back-end/forJapan-files")));
app.use("/back-end/japan-files", checkAuth);
app.use("/back-end/japan-files", isResearcher);
app.use("/back-end/japan-files", express.static(path.join("back-end/japan-files")));
app.use("/back-end/psy100-files", checkAuth);
app.use("/back-end/psy100-files", isResearcher);
app.use("/back-end/psy100-files", express.static(path.join("back-end/psy100-files")));
app.use("/back-end/get-data", express.static(path.join("back-end/get-data")));
app.use("/back-end/bin/centivizer_newbrunswick", checkAuth);
app.use("/back-end/bin/centivizer_newbrunswick", isResearcher);
app.use("/back-end/bin/centivizer_newbrunswick", express.static(path.join("back-end/bin/centivizer_newbrunswick")));
app.use("/affiliation-dashboard", express.static(path.join("affiliation-dashboard")));
app.use("/family-dashboard", express.static(path.join("family-dashboard")));
app.use("/demo", express.static(path.join("cognitive-centivizer/build")));
app.use("/mie244", express.static(path.join("cognitive-centivizer-mie/build")));

//files
// const canAccessFiles = require("./middleware/fileAccess")
// app.use("/images", checkAuth);
// app.use("/images", canAccessFiles.checkImageAccess);
app.use("/images", express.static(path.join("images")));
// app.use("/videos", checkAuth);
// app.use("/videos", canAccessFiles.checkVideoAccess);
app.use("/videos", express.static(path.join("videos")));
app.use("/thumbnails", express.static(path.join("thumbnails")));




// Log on server
app.use(logger('tiny'));

// Cookie-session
app.use(session({
    name: 'session',
    keys: ['key1', 'key2']
}))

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
router.use(function(req, res, next) {
    // do logging
    console.log('Something is happening.');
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
router.get('/', function(req, res) {
    return res.status(200).send('Welcome to Centivizer API!');
});
const global = require('./controllers/globals')
// Set up the route
// app.use('/', router);
app.use('/api/cognitive-centivizer'/* , reqLogging ,checkAuth,*/, cognitiveCentivizer);
app.use('/api/physical-centivizer', reqLogging,checkAuth, physicalCentivizer);
app.use('/api/experiential-centivizer', reqLogging,checkAuth, experientialCentivizer);
app.use('/api/experiential-centivizer-vr', reqLogging,checkAuth, virtualReality);
app.use('/api/travel-video', checkAuth, travelVideo);
app.use('/api/personal-tv', checkAuth, personalTv);

app.use(`/api/${global.system}`, system);
app.use(`/api/${global.EPAU}`, EPAUroutes);
app.use(`/api/${global.ENPAU}`, ENPAUroutes);
app.use(`/api/${global.EP}`, EProutes);
app.use(`/api/${global.centivizer_people}`, CentivizerPeopleRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/physical-units',physicalUnitsAPI);
app.use('/api/notifications', notifications);
app.use('/api/search', checkAuth, search);

app.use(`/api/${global.admin}`, admin);
app.use(`/api/${global.staff}`, staffs);
app.use('/api/researchers', reqLogging,researcher);
app.use(`/api/${global.resident}`, resident);
app.use(`/api/${global.group}`, checkAuth, groups);
app.use('/api/family-groups', checkAuth, familyGroups);
app.use(`/api/${global.affiliation}`, checkAuth, affiliations);
app.use('/api/potentialFriendsList', checkAuth, potentialFriendsList);
app.use('/api/cognitiveresearcher', checkAuth, cognitveResearcherRoutes);
app.use('/api/media',mediaRoutes)
app.use('/api/profile',temporaryProfileLogin)
app.use('/api/video-streaming',videoStreamingAPI)
app.use('/api/game-videos', game_videos);
app.use('/api/to-race-with-me', toRaceWithMeRoutes);

const friendHelper = require('./controllers/friend')
app.use(router.post('/api/bootstrap',async(req,res)=>{
    try{
        const epaus = await EPAUSQL.findAll()
        const residents = await ResidentSQL.findAll()
        const eps = await EPSQL.findAll()
        const promises = []
        for(let i =0;i<epaus.length;i++){
            for(let j =i + 1;j<epaus.length;j++){
                promises.push(friendHelper.addFriend(epaus[i],epaus[j]))
            }
            for(let j =0;j<residents.length;j++){
                promises.push(friendHelper.addFriend(epaus[i],residents[j]))
            }
            for(let j =0;j<eps.length;j++){
                promises.push(friendHelper.addFriend(epaus[i],eps[j]))
            }
        }
        for(let i =0;i<residents.length;i++){
            for(let j =i + 1;j<residents.length;j++){
                promises.push(friendHelper.addFriend(residents[i],residents[j]))
            }

            for(let j =0;j<eps.length;j++){
                promises.push(friendHelper.addFriend(residents[i],eps[j]))
            }
        }
        for(let i =0;i<eps.length;i++){
            for(let j =i + 1;j<eps.length;j++){
                promises.push(friendHelper.addFriend(eps[i],eps[j]))
            }
        }
        await Promise.all(promises)
        return res.status(200).json({
            success:true
        })
    }catch(e){
        console.log(e)
        return res.status(500).json({err:e.message})
    }

    
}))
app.use(router.post('/api/second-bootstrap',async(req,res)=>{
    try{
        const epaus = await EPAUSQL.findAll()
        
        await EPAUSQL.destroy({where:{id:epaus[0].id}})
        return res.status(200).json({
            success:true
        })
    }catch(e){
        console.log(e)
        return res.status(500).json({err:e})
    }

    
}))
app.use(errors());



// app.use('/api/scores', scores);
// app.use('/api/userType', userType);

// Set up static route
// app.use('/web', express.static('./front-end'));
// app.use('/app', express.static('./application'));

// Handler for 404 - Resource Not Found
router.use(function(req, res, next) {
    const err = new Error('Not found');
    err.status = 404;
    next(err);
});

// Handler for 500 - Internal Error
router.use(function(err, req, res, next) {
    return res.status( err.status || 500 ).json( err.message || 'Internal Error' );
});

// Tell server which port to listen on
// app.listen(port, function() {
//     console.log('Magic happens on port ' + port);
// });
module.exports = app;
