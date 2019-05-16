var express = require('express');
var router = express.Router();

var crypto = require('crypto');

// Connect to database
var StaffDB = require('../models/staff');
var GroupDB = require('../models/group');

function findObjectByKey(array, key, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i][key] === value) {
            return array[i];
        }
    }
    return null;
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
router.get('/', function(req, res) {
    StaffDB.find({}, function(err, staffs) {
        if (err) {
            return res.status(500).send(err);
        }
        return res.status(200).send(staffs);
    })
})

router.route('/:staffID')
    .get(function(req, res) {
        StaffDB.findById(req.params.staffID, function(err, staff) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(staff);
        })
    })
    .put(function(req, res) {
        StaffDB.findByIdAndUpdate(req.params.staffID, req.body, function(err, staff) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(staff);
        })
    })
    .delete(function(req, res) {
        StaffDB.findByIdAndDelete(req.params.staffID, function(err, staff) {
            if (err) {
                return res.status(500).send('There was a problem deleting the resident,' + req.params.staffID + '.');
            }
            return res.status(200).send('Staff: '+ req.params.staffID + ' was deleted.');
        })
    })

router.post('/signup', function(req, res) {
    console.log(req.body);

    // Add this staff to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    newUser = encryptUserPassword(req.body.username, req.body.password);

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

        StaffDB.create({
            username: newUser.username,
            salt: newUser.salt,
            saltedHash: newUser.saltedHash,
            firstName: req.body.firstName,
            middleName: req.body.middleName || '',
            lastName: req.body.lastName,
            gender: req.body.gender || '',
            email: req.body.email || '',
            position: req.body.position || '',
            affiliationID: req.body.affiliationID || [],
            groupIDs: req.body.groupID || []
        },
        function (err, staff) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the staff information to the database.');
            }
            for (var i = 0; i < req.body.groupID.length; i++) {
                GroupDB.findOneAndUpdate({_id: req.body.groupID[i]}, { $push: {staffIDs: staff._id}}, function(err, group) {
                    if (err) {
                        return res.status(500).send('Cannot add staffID: ' + staff._id + ' to group: ' + group.groupName);
                    }
                });
                StaffDB.findOneAndUpdate({_id: staff._id}, { $push: {groupIDs: req.body.groupID[i]}}, function(err, staffUpdate) {
                    if (err) {
                        console.log(err);
                        return res.status(500).send('Cannot add groupID to staffID: ' + staff._id);
                    }
                });
            }
            staff.groupIDs = req.body.groupID;
            return res.status(200).send(staff);
        });
    } else {
        StaffDB.create({
            username: newUser.username,
            salt: newUser.salt,
            saltedHash: newUser.saltedHash,
            firstName: req.body.firstName,
            middleName: req.body.middleName || '',
            lastName: req.body.lastName,
            gender: req.body.gender || '',
            email: req.body.email || '',
            position: req.body.position || '',
            affiliationID: req.body.affiliationID || [],
            groupIDs: req.body.groupID || []
        },
        function (err, staff) {
            if (err) {
                return res.status(500).send('There was a problem adding the staff information to the database.');
            }
            return res.status(200).send(staff);
        });
    }
})

module.exports = router;