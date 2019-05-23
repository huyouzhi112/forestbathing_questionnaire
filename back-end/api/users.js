var express = require('express');
var router = express.Router();

var crypto = require('crypto');

// Connect to database
var UserDB = require('../models/user');
var GroupDB = require('../models/group');
var AffiliationDB = require('../models/affiliation');
var cogCenDB = require('../models/cognitivecentivizer');
var expCenDB = require('../models/experientialcentivizer');
var pedExDB = require('../models/pedalexerciser');
var perTVDB = require('../models/personaltv');
var travelVDODB = require('../models/travelvideo');

function findObjectByKey(array, key, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i][key] === value) {
            return array[i];
        }
    }
    return null;
}

// Delete salt and saltedHash after finish signing up
function deleteSaltAndHash(user){
    user.salt='';
    user.saltedHash='';
    return user;
}

// Encrypt a new user's password
function encryptUserPassword(username, password) {
    user = {};
    if (password) {
        var salt = crypto.randomBytes(16).toString('base64');
        var hash = crypto.createHmac('sha512', salt);
        hash.update(password);
        user.salt = salt;
        user.saltedHash = hash.digest('base64');
    } else {
        user.salt = null;
        user.saltedHash = null;
    }
    user.username = username;

    return user;
};

// Routing
// non detailed get of all user
router.get('/', function(req, res) {

    UserDB.find({}, function(err, users) {
        if (err) {
            return res.status(500).send(err);
        }
        // remove sensitive information
        users.forEach((user)=>{
            user = deleteSaltAndHash(user);
            user.age = '';
            user.username = '';
            user.birth_date= '';
        })
        return res.status(200).send(users);
    })
})
router.get('/detailed', function(req, res) {
    UserDB.find({}, function(err, users) {
        if (err) {
            return res.status(500).send(err);
        }
        users.forEach((user)=>{
            user = deleteSaltAndHash(user);
        })
        return res.status(200).send(users);
    })
})
router.route('/:userID/detailed')
    .get(function(req, res) {
        UserDB.findById(req.params.userID, function(err, user) {
            if (err) {
                return res.status(500).send(err);
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send(user);
        })
    })
router.route('/:userID')
    // non detailed get of specific user
    .get(function(req, res) {
        UserDB.findById(req.params.userID, function(err, user) {
            if (err) {
                return res.status(500).send(err);
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send(user);
        })
    })
    .put(function(req, res) {
        UserDB.findByIdAndUpdate(req.params.userID, req.body, function(err, user) {
            if (err) {
                return res.status(500).send(err);
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send(user);
        })
    })
    .delete(function(req, res) {
        UserDB.findByIdAndDelete(req.params.userID, function(err, user) {
            if (err) {
                return res.status(500).send('There was a problem deleting the resident,' + req.params.userID + '.');
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send('Staff: '+ req.params.userID + ' was deleted.');
        })
    })

    /// need to fix req.body.affliation_name underneath
router.post('/signup', function(req, res) {
    console.log(req.body);
    // get from middle ware the usertype
    // req.userData.user_type;


    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    newUser = encryptUserPassword(req.body.username, req.body.password);

    if (req.body.affiliation_name) {
        // must be authenticated admin for affiliation
        // req.body.affiliation_id = [];
        // Find group(s) and add this user to group(s)
        // for (var i = 0; i < req.body.groupName.length; i++) {
            if(req.userData.user_type!=='Admin'/*||req.userData.user_type==='Staff'*/){
                return res.status(401).send('User is not authenticated to sign up');
            } else {
                UserDB.findOne({username: req.body.username}, function(err, admin) {
                    if (err || admin == null) {
                        return res.status(404).send('Admin was not found.');
                    }
                    AffiliationDB.findOne({affiliation_name: req.body.affiliation_name}, function(err, affiliation) {
                        if (err) {
                            return res.status(404).send('Affiliation ' + req.body.affiliation_name + ' was not found.');
                        } else {
                            //req.body.affiliation_id;//groupID.push(group._id);
                            UserDB.create({
                                username: newUser.username,
                                salt: newUser.salt || '',
                                saltedHash: newUser.saltedHash || '',
                                first_name: req.body.first_name,
                                middle_name: req.body.middle_name || '',
                                last_name: req.body.last_name,
                                birth_date:req.body.birth_date,
                                age:req.body.age || -1,
                                gender: req.body.gender || '',
                                email: req.body.email || '',
                                country: req.body.country || '',
                                session_ids: {},
                                status: req.body.status || '',
                                // photo:
                                // audio:
                                group_id: req.body.groupID || '',
                                affiliation_id: affiliation._id || '',
                                user_type: req.body.user_type,
                                subscription_status: true,
                                linked_accounts: []
                            },
                            function (err, user) {
                                if (err) {
                                    console.log(err);
                                    return res.status(500).send('There was a problem adding the user information to the database.');
                                }
                                // for (var i = 0; i < req.body.groupID.length; i++) {
                                //     GroupDB.findOneAndUpdate({_id: req.body.groupID[i]}, { $push: {userIDs: user._id}}, function(err, group) {
                                //         if (err) {
                                //             return res.status(500).send('Cannot add userID: ' + user._id + ' to group: ' + group.groupName);
                                //         }
                                //     });
                                //     UserDB.findOneAndUpdate({_id: user._id}, { $push: {groupIDs: req.body.groupID[i]}}, function(err, userUpdate) {
                                //         if (err) {
                                //             console.log(err);
                                //             return res.status(500).send('Cannot add groupID to userID: ' + user._id);
                                //         }
                                //     });
                                // }
                                // user.groupIDs = req.body.groupID;
                                deleteSaltAndHash(user);
                                return res.status(200).send(user);
                            });
                        }
                    })
                })
            }
        // }       
    } else {
        UserDB.create({
            username: newUser.username,
            salt: newUser.salt || '',
            saltedHash: newUser.saltedHash || '',
            first_name: req.body.first_name,
            middle_name: req.body.middle_name || '',
            last_name: req.body.last_name,
            birth_date:req.body.birth_date,
            age: req.body.age || -1,
            gender: req.body.gender || '',
            email: req.body.email || '',
            country: req.body.country || '',
            session_ids: {},
            status: req.body.status || '',
            // photo:
            // audio:
           // group_id: /*req.body.groupID ||*/ {},
           // affiliation_id: "Regular",//affiliation._id || [],
           
            // Account that doesn't belong to any affiliation
            user_type: "Regular",
            subscription_status:true,
            linked_accounts:[]
        },
        function (err, user) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the user information to the database.');
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send(user);
        });
    }
})

/// sessions

// GET all session data
// POST session for user
// DELETE session for user
// DELETE sessions for affiliation
// DELETE sessions for group
// GET specific session for user
// GET all sessions for user
// GET all sesssions for affiliation
// GET all sessions for group

// GET average session data
// GET with filters
router.get('/sessions', function(req, res) {
    // All sessions
    session_data = {}
    // Find in cognitive centivizer database
    cogCenDB.find({}, function(err, cogCen) {
        if (err) {
            return res.status(500).send('Cannot retrieve sessions of Cognitive Centivizer.');
        }
        session_data['Cognitive Centivizer'] = cogCen;
    })
})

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