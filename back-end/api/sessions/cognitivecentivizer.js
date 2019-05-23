var express = require('express');
var router = express.Router();

var calScore = require('../../functions/scores');

// Connect to database
var SessionDB = require('../models/session');
var ResidentDB = require('../models/resident');
var ScoreDB = require('../models/score');

// Routing
router.route('/')
    .get(function(req, res) {
        SessionDB.find({}, function(err, sessions) {
            if (err) {
                return res.status(500).send('Cannot retrieve Sessions data.');
            }
            return res.status(200).send(sessions);
        })
    })
    .post(function(req, res) {
        console.log(req.body);
        console.log(req.body.age);
        if (!req.body.residentID) {
            return res.status(400).send('Bad Request');
        }
        
        SessionDB.create({
            dateTime: req.body.dateTime,
            residentID: req.body.residentID,
            age: req.body.age,
            // applicationID: req.body.applicationID || '',
            data: req.body.data || []
        },
        function(err, session) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(session._id);
        });

        // if (req.body.username == "Guest") {
            
        // } else {
        //     // Fetch residentID from ResidentDB
        //     ResidentDB.findOne({username: req.body.username}, function(err, resident) {
        //         if (err) {
        //             return res.status(404).send("username: " + req.body.username)
        //         } else {
        //             SessionDB.create({
        //                 dateTime: req.body.dateTime,
        //                 residentID: resident._id,
        //                 // applicationID: req.body.applicationID || '',
        //                 data: req.body.data || []
        //             },
        //             function(err, session) {
        //                 if (err) {
        //                     return res.status(500).send(err);
        //                 }
        //                 return res.status(200).send(session._id);
        //             })
        //         }
        //     })
        // }
    })

router.route('/:residentID')
    .get(function(req, res) {
        SessionDB.find({residentID: req.params.residentID}, function(err, sessions) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(sessions);
        })
    })
    .delete(function(req, res) {
        SessionDB.deleteMany({residentID: req.params.residentID}, function(err, sessions) {
            if (err) {
                return res.status(500).send('There was a problem deleting the sessions of resident, ' + req.params.residentID + '.');
            }
            return res.status(200).send('Sessions of residentID: '+ req.params.residentID + ' were deleted.');
        })
    })

// router.route('/residents/:residentID/sessions')
//     .get(function(req, res) {
//         SessionDB.find({residentID: req.params.residentID}, function(err, sessions) {
//             if (err) {
//                 return res.status(500).send('Cannot retrieve Sessions data.');
//             }
//             return res.status(200).send(sessions);
//         })
//     })
//     .post(function(req, res) {
//         console.log(req.body);
//         if (req.params.residentID == "Guest") {
//             SessionDB.create({
//                 dateTime: req.body.dateTime,
//                 residentID: "Guest",
//                 // applicationID: req.body.applicationID || '',
//                 data: req.body.data || []
//             },
//             function(err, session) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(session._id);
//             });
//         } else {
//             // Fetch residentID from ResidentDB
//             SessionDB.create({
//                 dateTime: req.body.dateTime,
//                 residentID: req.params.residentID,
//                 // applicationID: req.body.applicationID || '',
//                 data: req.body.data || []
//             },
//             function(err, session) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(session._id);
//             })
//         }
//     })

module.exports = router;