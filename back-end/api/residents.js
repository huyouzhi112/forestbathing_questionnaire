const express = require('express');
const router = express.Router();

// Connect to database
const UserDB = require('../models/user');
const ResidentDB = require('../models/resident');
const AffiliationDB = require('../models/affiliation');
const GroupDB = require('../models/group');
// const ScoresDB = require('../models/score');
const expDB = require('../models/experientialcentivizer');
const pedDB = require('../models/pedalexerciser');
const travDB = require('../models/travelvideo');
const cogDB = require('../models/cognitivecentivizer');
const perTVDB = require('../models/personaltv');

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
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || req.userData.user_type === 'Staff' || req.userData.user_type === 'Caregiver') {
            ResidentDB.find({}, function(err, residents) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(residents);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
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

router.get('/detailed', function(req, res) {
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin') {
        ResidentDB.find({}, function(err, residents) {
            residents.forEach(resident => {
                resident = del
            })
        })
    } else {
        return res.status(401).send('Unauthorized');
    }
})

// Have to check for GET method
router.route('/:residentID')
    .get(function(req, res) {
        // Check authorization
        if (req.userData.user_type === 'Unauthorized') {
            return res.status(401).send('Unauthorized');
        } else {
            if (req.userData.user_type === 'Staff') {
                // Check affiliation whether this staff is in the same affiliation or not
                AffiliationDB.find({ staff_ids: req.user.})
            }
            if (req.userData.user_type === 'Caregiver') {
                // Check affiliation whether this caregiver is linked with this resident or not
            }
                ResidentDB.findOne({_id: req.params.residentID}, function(err, resident) {
                    if (err) {
                        console.log(err);
                        return res.status(404).send('ResidentID: ' + req.params.residentID + ' is not found.');
                    }
                    return res.status(200).send(resident);
                })
        }
    })
    .put(function(req, res) {
        console.log(req.body);
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            ResidentDB.findOneAndUpdate({ _id: req.params.residentID}, req.body, function (err, resident) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(resident._id + ' successfully updated.');
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .delete(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            ResidentDB.findOneAndRemove({ _id: req.params.residentID}, function (err, resident) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(resident._id + ' was deleted.');
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })

router.route('/:residentID/sessions/experiential-centivizer')
    .get(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            expDB.find({user_id: req.params.residentID}, function(err, expSession) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(expSession);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'User' && req.userData.userId != req.params.residentID) {
            return res.status(401).send('Unauthorized');
        } else {
            expDB.create({
                user_id: req.params.residentID,
                activities: req.body.activity,
                datetime: req.body.datetime,
                data: req.body.data
            }, function(err, session) {
                if (err) {
                    console.log(err);
                    return res.status(500).send(err);
                }
                return res.status(201).send('Session successfully created.');
            })
        }
    })

router.route('/:residentID/sessions/pedal-exercise')
    .get(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            pedDB.find({user_id: req.params.residentID}, function(err, expSession) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(expSession);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'User' && req.userData.userId != req.params.residentID) {
            return res.status(401).send('Unauthorized');
        } else {
            pedDB.create({
                user_id: req.params.residentID,
                activities: req.body.activity,
                datetime: req.body.datetime,
                data: req.body.data
            }, function(err, session) {
                if (err) {
                    console.log(err);
                    return res.status(500).send(err);
                }
                return res.status(201).send('Session successfully created.');
            })
        }
    })   

router.route('/:residentID/sessions/travel-video')
    .get(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            travDB.find({user_id: req.params.residentID}, function(err, expSession) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(expSession);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'User' && req.userData.userId != req.params.residentID) {
            return res.status(401).send('Unauthorized');
        } else {
            travDB.create({
                user_id: req.params.residentID,
                activities: req.body.activity,
                datetime: req.body.datetime,
                data: req.body.data
            }, function(err, session) {
                if (err) {
                    console.log(err);
                    return res.status(500).send(err);
                }
                return res.status(201).send('Session successfully created.');
            })
        }
    })

router.route('/:residentID/sessions/cognitive-centivizer')
    .get(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            cogDB.find({user_id: req.params.residentID}, function(err, expSession) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(expSession);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'User' && req.userData.userId != req.params.residentID) {
            return res.status(401).send('Unauthorized');
        } else {
            cogDB.create({
                user_id: req.params.residentID,
                activities: req.body.activity,
                datetime: req.body.datetime,
                data: req.body.data
            }, function(err, session) {
                if (err) {
                    console.log(err);
                    return res.status(500).send(err);
                }
                return res.status(201).send('Session successfully created.');
            })
        }
    })

router.route('/:residentID/sessions/personal-TV')
    .get(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            perTVDB.find({user_id: req.params.residentID}, function(err, expSession) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(expSession);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'User' && req.userData.userId != req.params.residentID) {
            return res.status(401).send('Unauthorized');
        } else {
            perTVDB.create({
                user_id: req.params.residentID,
                activities: req.body.activity,
                datetime: req.body.datetime,
                data: req.body.data
            }, function(err, session) {
                if (err) {
                    console.log(err);
                    return res.status(500).send(err);
                }
                return res.status(201).send('Session successfully created.');
            })
        }
    })

// For getting scores of each residents
router.route('/:residentID/scores')
    .get(function(req, res) {
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userId == req.params.residentID)) {
            pedDB.find({user_id: req.params.residentID}, function(err, expSession) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(expSession);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'User' && req.userData.userId != req.params.residentID) {
            return res.status(401).send('Unauthorized');
        } else {
            pedDB.create({
                user_id: req.params.residentID,
                activities: req.body.activity,
                datetime: req.body.datetime,
                data: req.body.data
            }, function(err, session) {
                if (err) {
                    console.log(err);
                    return res.status(500).send(err);
                }
                return res.status(201).send('Session successfully created.');
            })
        }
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