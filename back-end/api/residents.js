var express = require('express');
var router = express.Router();

// Connect to database
var UserDB = require('../models/user');
var ResidentDB = require('../models/resident');
var AffiliationDB = require('../models/affiliation');
var GroupDB = require('../models/group');
var ScoresDB = require('../models/score');
var expDB = require('../models/experientialcentivizer');
var pedDB = require('../models/pedalexerciser');
var travDB = require('../models/travelvideo');

async function getGroupID(groupName) {
    console.log(groupName);
    var groupID = await [];
    groupName.forEach(async group => {
        await GroupDB.findOne({groupName: group})
            .then(groupObj => {
                console.log(groupObj);
                groupID.push(groupObj._id)});
    })
    console.log("Here is groupID from getGroupID: " + groupID);
    return groupID;
}

async function createResident(resident) {
    return await ResidentDB.create({
        username: resident.body.username,
        firstName: resident.body.firstName,
        middleName: resident.body.middleName || '',
        lastName: resident.body.lastName,
        gender: resident.body.gender || '',
        birthDate: new Date(resident.body.birthDate),
        age: resident.body.age || -1,
        staffID: resident.body.staffID || '',
        affiliationID: resident.body.affiliationID || [],
        groupIDs: resident.body.groupID || [],
        description: resident.body.description || ''
    })
}

// Routing
router.route('/') 
    .get(function(req, res) {
        ResidentDB.find({}, function(err, residents) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(residents);
        })
    })
    .post(function(req, res) {
        console.log(req.body);
        if (!req.body.username) {
            return res.status(400).send('Bad request: No username provided.');
        }
        ResidentDB.findOne({username: req.body.username}, function(err, resident) {
            if (err || resident == null) {
                return res.status(404).send('Username: ' + req.body.username + ' is not found.');
            } else {
                return res.status(200).send(resident._id);
            }
            // res.cookie("userID", resident._id);
        })
    })

router.route('/:residentID')
    .get(function(req, res) {
        ResidentDB.findOne({_id: req.params.residentID}, function(err, resident) {
            if (err) {
                console.log(err);
                return res.status(404).send('ResidentID: ' + req.params.residentID + ' is not found.');
            }
            return res.status(200).send(resident);
        })
    })
    .put(function(req, res) {
        console.log(req.body);
        ResidentDB.findOneAndUpdate({_id: req.params.residentID}, req.body, function (err, resident) {
            if (err) {
                return res.status(500).send('There was a problem updating the resident,' + req.params.residentID + '.');
            }
            return res.status(200).send(resident);
        });
    })
    .delete(function(req, res) {
        ResidentDB.findOneAndRemove(req.params.residentID, function (err, resident) {
            if (err) {
                return res.status(500).send('There was a problem deleting the resident,' + req.params.residentID + '.');
            }
            return res.status(200).send('Resident: '+ req.params.residentID + ' was deleted.');
        });
    })

router.route('/:residentID/sessions/experiential-centivizer')
    .get(function(req, res) {
        expDB.find({user_id: req.params.residentID}, function(err, expSession) {
            if (err) {
                return res.status(500).send('There was a problem retrieving the sessions of experiential centivizer.');
            }
            return res.status(200).send(expSession);
        })
    })
    .post(function(req, res) {
        expDB.create({
            user_id: req.params.residentID,
            activities: req.body.activity,
            datetime: req.body.datetime,
            data: req.body.data
        }, function(err, session) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding a new session.');
            }
            return res.status(200).send('Success');
        })
    })

router.route('/:residentID/sessions/pedal-exercise')
    .get(function(req, res) {
        pedDB.find({user_id: req.params.residentID}, function(err, pedSession) {
            if (err) {
                return res.status(500).send('There was a problem retrieving the sessions of experiential centivizer.');
            }
            return res.status(200).send(pedSession);
        })
    })
    .post(function(req, res) {
        pedDB.create({
            user_id: req.params.residentID,
            activities: req.body.activity,
            datetime: req.body.datetime,
            data: req.body.data
        }, function(err, session) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding a new session.');
            }
            return res.status(200).send('Success');
        })
    })    

router.route('/:residentID/sessions/travel-video')
    .get(function(req, res) {
        travDB.find({user_id: req.params.residentID}, function(err, travSession) {
            if (err) {
                return res.status(500).send('There was a problem retrieving the sessions of experiential centivizer.');
            }
            return res.status(200).send(travSession);
        })
    })
    .post(function(req, res) {
        travDB.create({
            user_id: req.params.residentID,
            activities: req.body.activity,
            datetime: req.body.datetime,
            data: req.body.data
        }, function(err, session) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding a new session.');
            }
            return res.status(200).send('Success');
        })
    })


    // For getting scores of each residents
router.route('/:residentID/scores')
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

router.post('/signup', async function(req, res) {
    console.log(req.body);

    // Add this resident to User Database
    if (!req.body.username) {
        return res.status(400).send('Bad Request: No username');
    }

    if (req.body.groupName) {
        req.body.groupID = [];
        // Find group(s) and add this staff to group(s)
        for (var i = 0; i < req.body.groupName.length; i++) {
            GroupDB.findOne({groupName: req.body.groupName[i]}, function(err, group) {
                if (err) {
                    return res.status(404).send('Group ' + req.body.groupName + ' was not found.');
                } else {
                    req.body.groupID.push(group._id);
                }
            })
        }

        ResidentDB.create({
            username: req.body.username,
            firstName: req.body.firstName,
            middleName: req.body.middleName || '',
            lastName: req.body.lastName,
            gender: req.body.gender || '',
            birthDate: new Date(req.body.birthDate),
            age: req.body.age || -1,
            staffID: req.body.staffID || '',
            affiliationID: req.body.affiliationID || [],
            groupIDs: req.body.groupID || [],
            description: req.body.description || ''
        },
        function (err, resident) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the resident information to the database.');
            }
            for (var i = 0; i < req.body.groupID.length; i++) {
                GroupDB.findOneAndUpdate({_id: req.body.groupID[i]}, { $push: {residentIDs: resident._id}}, function(err, group) {
                    if (err) {
                        return res.status(500).send('Cannot add residentID: ' + resident._id + ' to group: ' + group.groupName);
                    }
                });
                ResidentDB.findOneAndUpdate({_id: resident._id}, { $push: {groupIDs: req.body.groupID[i]}}, function(err, residentUpdate) {
                    if (err) {
                        console.log(err);
                        return res.status(500).send('Cannot add groupID to residentID: ' + resident._id);
                    }
                });
            }
            resident.groupIDs = req.body.groupID;
            return res.status(200).send(resident);
        });
    } else {
        ResidentDB.create({
            username: req.body.username,
            firstName: req.body.firstName,
            middleName: req.body.middleName || '',
            lastName: req.body.lastName,
            gender: req.body.gender || '',
            birthDate: new Date(req.body.birthDate),
            age: req.body.age || -1,
            staffID: req.body.staffID || '',
            affiliationID: req.body.affiliationID || [],
            groupIDs: req.body.groupID || [],
            description: req.body.description || ''
        },
        function (err, resident) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the resident information to the database.');
            } else {
                return res.status(200).send(resident);
            }
        });
    }
})    

module.exports = router;