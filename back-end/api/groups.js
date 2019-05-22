var express = require('express');
var router = express.Router();

var UserDB = require('../models/user');
var GroupDB = require('../models/group')
// var StaffDB = require('../models/staff');
// var ResidentDB = require('../models/resident');

// Connect to database

// Mock data
var groups = {
    groups: [
        {
            _id: '1',
            Name: 'Sunrise',
            StaffIDs: ['1', '2'],
            ResidentIDs: ['1']
        },
        {
            _id: '2',
            Name: 'Sunset',
            StaffIDs: ['2', '3'],
            ResidentIDs: ['2', '3']
        }
    ]
}

// Routing
// PATH /api/groups
router.route('/')
    .get(function(req, res) {
        GroupDB.find({}, function(err, groups) {
            if (err) {
                return res.status(500).send(err);
            }
            return res.status(200).send(groups);
        })
    })
    .post(function(req, res) {
        if (!req.body.groupName) {
            return res.status(400).send('Missing groupName');
        }
        
        GroupDB.create({
            group_name: req.body.groupName,
            description: req.body.description || '',
            user_ids: req.body.user_ids || [],
            //residentIDs: req.body.residentIDs || [],
            affiliation_id: req.body.affiliation_id || []
        },
        function (err, group) {
            if (err) {
                return res.status(500).send(err);
            }
            if (req.body.user_ids) {
                for (var i = 0; i < req.body.user_ids.length; i++) {
                    UserDB.findOneAndUpdate({_id: req.body.user_ids[i]}, { $push: {groupIDs: group._id}}, function (err, user) {
                        if (err) {
                            return res.status(500).send('Cannot assign groupID: ' + group._id + ' to userID: ' + req.body.user_ids[i]);
                        }
                    })
                }
            }
            // if (req.body.residentIDs) {
            //     for (var i = 0; i < req.body.residentIDs.length; i++) {
            //         StaffDB.findOneAndUpdate({_id: req.body.residentIDs[i]}, { $push: {groupIDs: group._id}}, function (err, staff) {
            //             if (err) {
            //                 return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.residentIDs[i]);
            //             }
            //         })
            //     }
            // }
            return res.status(200).send(group);
        })
    })

router.route('/:groupID')
    .get(function(req, res) {
        GroupDB.findOne({_id: req.params.groupID}, function(err, group) {
            if (err) {
                console.log(err);
                return res.status(404).send('GroupID, ' + req.params.groupID + ' is not found.');
            }
            return res.status(200).send(group);
        })
    })
    .put(function(req, res) {
        console.log(req.body);
        GroupDB.findOneAndUpdate({_id: req.params.groupID}, req.body, function (err, group) {
            if (err) {
                return res.status(500).send('There was a problem updating the group,' + req.params.groupID + '.');
            }
            return res.status(200).send(group);
        });
    })
    .delete(function(req, res) {
        GroupDB.findByIdAndRemove(req.params.groupID, function (err, group) {
            if (err) {
                return res.status(500).send('There was a problem deleting the group,' + req.params.groupID + '.');
            }
            return res.status(200).send('Group: '+ req.params.groupID + ' was deleted.');
        });
    })


// What should be in detailed vs non detailed?
/*router.route('/:groupID/detailed')
    .get(function(req, res) {
        GroupDB.findOne({_id: req.params.groupID}, function(err, group) {
            if (err) {
                console.log(err);
                return res.status(404).send('GroupID, ' + req.params.groupID + ' is not found.');
            }

            return res.status(200).send(group);
        })
    })*/
module.exports = router;
