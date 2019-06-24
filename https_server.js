var express = require('express');
var helmet = require('helmet');
var bodyParser = require('body-parser');
var logger = require('morgan');
var session = require('cookie-session');
var mongoose = require('mongoose');
var cors = require('cors');
// const https = require('https');
// const fs = require('fs');
var checkAuth = require('./back-end/middleware/check-auth');
var isResearcher = require('./back-end/middleware/isResearcher')
const path = require("path");

// Declare api variables
var cognitiveCentivizer= require('./back-end/api/sessions/cognitivecentivizer');
var experientialCentivizer= require('./back-end/api/sessions/experientialcentivizer');
var personalTv= require('./back-end/api/sessions/personaltv');
var travelVideo= require('./back-end/api/sessions/travelvideo');
var physicalCentivizer= require('./back-end/api/sessions/physicalcentivizer');

var system = require('./back-end/api/system')
var admin = require('./back-end/api/admin')
var groups = require('./back-end/api/groups');

var user = require('./back-end/api/users');
// var sessions = require('./back-end/api/sessions');
var staffs = require('./back-end/api/staffs');
var resident = require('./back-end/api/residents')
// var scores = require('./back-end/api/scores');
var residents = require('./back-end/api/residents');
var researcher = require('./back-end/api/researcher')
// var userType = require('./back-end/api/userTypes');
var linked_accounts = require('./back-end/api/linkedAccount')
var affiliations = require('./back-end/api/affiliation');
const https = require('https');
const fs = require('fs');
var port = process.env.PORT || 8000;
var dbPort = process.env.PORT || 27017;

// Current AWS URL
var dbURL = 'mongodb://localhost:' + dbPort + '/centivizer';

// Connect to Database
mongoose.connect(dbURL);
var db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', function() {
    // we're connected!
    console.log('Connect to DB successfully');
});

// Creat the server
var app = express();
var router = express.Router();
app.use(helmet());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use("/experiential-files", checkAuth);
app.use("/experiential-files", isResearcher);
app.use("/experiential-files", express.static(path.join("back-end/experiential-files")));
app.use("/peddler-files", checkAuth);
app.use("/peddler-files", isResearcher);
app.use("/peddler-files", express.static(path.join("back-end/peddler-files")));

// Log on server
app.use(logger('tiny'));

// Cookie-session
app.use(session({
    name: 'session',
    keys: ['key1', 'key2']
}))

app.use(cors());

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

// Middleware to check authorization
// router.use(function(req, res, next) {
//     // if (!res.session.username) {
//     //     return res.redirect()
//     // }
// })

// Set up the route
app.use('/', router);
// app.use('/api', api);
app.use('/api/cognitive-centivizer', checkAuth, cognitiveCentivizer);
app.use('/api/physical-centivizer', checkAuth, physicalCentivizer);
app.use('/api/experiential_centivizer', checkAuth, experientialCentivizer);
app.use('/api/travel-video', checkAuth, travelVideo);
app.use('/api/personal-tv', checkAuth, personalTv);

app.use('/api/systems', system);
app.use('/api/admins', admin);
app.use('/api/groups', groups);
app.use('/api/researchers', researcher);
app.use('/api/users', user);
app.use('/api/residents', resident);
app.use('/api/linked_accounts', linked_accounts);
app.use('/api/affiliations', checkAuth, affiliations);

app.use('/api/staffs', staffs);
// app.use('/api/scores', scores);
app.use('/api/residents', residents);
// app.use('/api/userType', userType);

// Set up static route
app.use('/web', express.static('./front-end'));
app.use('/app', express.static('./application'));

// Handler for 404 - Resource Not Found
// router.use(function(req, res, next) {
//     return res.status(404).send('We think you are lost!')
// })

// Handler for 500 - Internal Error
router.use(function(err, req, res, next) {
    console.error(err.stack);
    return res.status(500).send('Internal Error');
})

https.createServer({
    key: fs.readFileSync('./key.pem'),
    cert: fs.readFileSync('./cert.pem'),
    passphrase: 'centivizer'
}, app)
.listen(port);