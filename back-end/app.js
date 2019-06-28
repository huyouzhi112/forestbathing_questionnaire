var express = require('express');
var helmet = require('helmet');
var bodyParser = require('body-parser');
var logger = require('morgan');
var session = require('cookie-session');
var mongoose = require('mongoose');
var cors = require('cors');
// const https = require('https');
// const fs = require('fs');
var checkAuth = require('./middleware/check-auth');
var isResearcher = require('./middleware/isResearcher')
const path = require("path");

// Declare api variables
var cognitiveCentivizer = require('./api/sessions/cognitivecentivizer');
var experientialCentivizer = require('./api/sessions/experientialcentivizer');
var personalTv = require('./api/sessions/personaltv');
var travelVideo = require('./api/sessions/travelvideo');
var physicalCentivizer = require('./api/sessions/physicalcentivizer');

var system = require('./api/system')
var admin = require('./api/admin')
var groups = require('./api/groups');

var user = require('./api/users');
// var sessions = require('./back-end/api/sessions');
var staffs = require('./api/staffs');
var resident = require('./api/residents')
// var scores = require('./back-end/api/scores');
var residents = require('./api/residents');
var researcher = require('./api/researcher')
// var userType = require('./back-end/api/userTypes');
var linked_accounts = require('./api/linkedAccount')
var affiliations = require('./api/affiliation');

var applications = require('./api/applications');

// var port = process.env.PORT || 8000;
var dbPort = process.env.DB_PORT || 27017;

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

// Set up the route
// app.use('/', router);
app.use('/api/applications', applications);
app.use('/api/applications/cognitive-centivizer', checkAuth, cognitiveCentivizer);
app.use('/api/applications/physical-centivizer', checkAuth, physicalCentivizer);
app.use('/api/applications/experiential-centivizer', checkAuth, experientialCentivizer);
app.use('/api/applications/travel-video', checkAuth, travelVideo);
app.use('/api/applications/personal-tv', checkAuth, personalTv);

app.use('/api/systems', checkAuth, system);
app.use('/api/admins', admin);
app.use('/api/staffs', staffs);
app.use('/api/researchers', researcher);
app.use('/api/users', user);
app.use('/api/residents', resident);
app.use('/api/linked_accounts', linked_accounts);

app.use('/api/groups', checkAuth, groups);
app.use('/api/affiliations', checkAuth, affiliations);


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
