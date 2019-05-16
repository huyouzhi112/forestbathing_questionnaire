var express = require('express');
var router = express.Router();

var calScores = require('../functions/scores');

// Connect to database
var ScoresDB = require('../models/score');
var ResidentDB = require('../models/resident');

// Routing
router.route('/')
    .get(function(req, res) {
        // Get all scores
        ScoresDB.find({}, function(err, scores) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(scores);
        })
    })
    .post(function(req, res) {
        console.log(req.body);
        console.log(req.body.age);
        if (!req.body) {
            return res.status(400).send('Bad Request: No request body.');
        }
        if (req.body.level == 'easy') {
            ScoresDB.create({
                sessionID: req.body.sessionID,
                residentID: req.body.residentID,
                age: req.body.age,
                dateTime: req.body.dateTime,
                cognitiveSpeed: calScores.cognitiveSpeed(req.body.interaction)
            }, function (err, score) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(score);
            });
        }
        if (req.body.level == 'medium') {
            ScoresDB.create({
                sessionID: req.body.sessionID,
                residentID: req.body.residentID,
                age: req.body.age,
                dateTime: req.body.dateTime,
                responseInhibition: calScores.responseInhibition(req.body.interaction)
            }, function (err, score) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(score);
            });
        }
        if (req.body.level == 'hard') {
            ScoresDB.create({
                sessionID: req.body.sessionID,
                residentID: req.body.residentID,
                age: req.body.age,
                dateTime: req.body.dateTime,
                workingMemory: calScores.workingMemory(req.body.interaction)
            }, function (err, score) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(score);
            });
        }

        // if (req.body.username != "Guest") {
        //     ResidentDB.findOne({username: req.body.username}, function(err, resident) {
        //         if (err) {
        //             return res.status(404).send("username: " + req.body.username)
        //         }
        //         if (req.body.level == 'easy') {
        //             ScoresDB.create({
        //                 sessionID: req.body.sessionID,
        //                 residentID: resident._id,
        //                 dateTime: req.body.dateTime,
        //                 cognitiveSpeed: calScores.cognitiveSpeed(req.body.interaction)
        //             }, function (err, score) {
        //                 if (err) {
        //                     return res.status(500).send(err);
        //                 }
        //                 return res.status(200).send(score);
        //             });
        //         }
        //         if (req.body.level == 'medium') {
        //             ScoresDB.create({
        //                 sessionID: req.body.sessionID,
        //                 residentID: resident._id,
        //                 dateTime: req.body.dateTime,
        //                 responseInhibition: calScores.responseInhibition(req.body.interaction)
        //             }, function (err, score) {
        //                 if (err) {
        //                     return res.status(500).send(err);
        //                 }
        //                 return res.status(200).send(score);
        //             });
        //         }
        //         if (req.body.level == 'hard') {
        //             ScoresDB.create({
        //                 sessionID: req.body.sessionID,
        //                 residentID: resident._id,
        //                 dateTime: req.body.dateTime,
        //                 workingMemory: calScores.workingMemory(req.body.interaction)
        //             }, function (err, score) {
        //                 if (err) {
        //                     return res.status(500).send(err);
        //                 }
        //                 return res.status(200).send(score);
        //             });
        //         }
        //     })
        // } else {
            
        // }
    })

router.route('/:residentID')
    .get(function(req, res) {
        // Find the scores of specific userID
        ScoresDB.find({residentID: req.params.residentID}, function(err, scores) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(scores);
        })
    })
    .delete(function(req, res) {
        ScoresDB.deleteMany({residentID: req.params.residentID}, function (err, score) {
            if (err) {
                return res.status(500).send('There was a problem deleting the scores of residentID: ' + req.params.residentID + '.');
            }
            return res.status(200).send('Scores of residentID: '+ req.params.residentID + ' were deleted.');
        });
    })

// router.route('/residents/:residentID/scores')
//     .get(function(req, res) {
//         // Find the scores of specific userID
//         ScoresDB.find({residentID: req.params.residentID}, function(err, scores) {
//             if (err) {
//                 return res.status(500).send(err);
//             }
//             return res.status(200).send(scores);
//         })
//     })
//     .post(function(req, res) {
//         console.log(req.body);
//         if (req.body.level == 'easy') {
//             ScoresDB.create({
//                 sessionID: req.body.sessionID,
//                 residentID: req.params.residentID,
//                 dateTime: req.body.dateTime,
//                 cognitiveSpeed: calScores.cognitiveSpeed(req.body.interaction)
//             }, function (err, score) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(score);
//             });
//         }
//         if (req.body.level == 'medium') {
//             ScoresDB.create({
//                 sessionID: req.body.sessionID,
//                 residentID: req.params.residentID,
//                 dateTime: req.body.dateTime,
//                 responseInhibition: calScores.responseInhibition(req.body.interaction)
//             }, function (err, score) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(score);
//             });
//         }
//         if (req.body.level == 'hard') {
//             ScoresDB.create({
//                 sessionID: req.body.sessionID,
//                 residentID: req.params.residentID,
//                 dateTime: req.body.dateTime,
//                 workingMemory: calScores.workingMemory(req.body.interaction)
//             }, function (err, score) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(score);
//             });
//         }
//     })
//     .delete(function(req, res) {
//         ScoresDB.deleteMany({residentID: req.params.residentID}, function (err, score) {
//             if (err) {
//                 return res.status(500).send('There was a problem deleting the scores of residentID: ' + req.params.residentID + '.');
//             }
//             return res.status(200).send('Scores of residentID: '+ req.params.residentID + ' were deleted.');
//         });
//     })


router.get('/residents/:residentID/scores/:from-:to', function(req, res) {
    ScoresDB.find({residentID: req.params.residentID}, function(err, scores) {
        if (err) {
            return res.status(500).send(err);
        }
    })
})

router.route('/:groupID')
    .get(function(req, res) {
        ScoresDB.find({residentID: req.params.groupID}, function(err, scores) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(scores);
        })
    })
    .delete(function(req, res) {
        console.log(req.body);
        return res.status(200).send('Success');
    })

module.exports = router;
