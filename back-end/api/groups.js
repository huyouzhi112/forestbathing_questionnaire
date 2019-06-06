var express = require('express');
var router = express.Router();

var GroupDB = require('../models/group')
var StaffDB = require('../models/user_models/staff');
var ResidentDB = require('../models/user_models/resident');
var AffiliationDB = require('../models/affiliation')
const checkAuth = require('../middleware/check-auth')

// Connect to database

// Routing
// PATH /api/groups
router.post('/funstuff/fun',function(req,res){
    // console.log(req.body.staff_ids[1]);
    // for (var i = 0; i < req.body.staff_ids.length; i++) {
    //     StaffDB.findOne({_id: req.body.staff_ids[i]}, function (err, user) {
    //         if (err) {
    //             return res.status(500).send(err);
    //         }
    //         if(!user){
    //             return res.status(404).send(req.body.staff_ids[i] + ' not found!')
    //         }
    //         console.log(user);
    //     })
    // }
    // return res.status(200).send('All found')
    StaffDB.find({'_id':{$in:req.body.staff_ids}},function(err,staffs){
        if(err){
            return res.status(500).json({
                'err':err,
                'Staffs':staffs
            });
        }
        return res.status(200).send(staffs);
    })
})

router.route('/')
    // Get all groups
    .get(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            GroupDB.find({}, function(err, groups) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(groups);
            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    })
    // Create a group in an affiliation
    .post(checkAuth,function(req, res) {
        
        if (!req.body.group_name) {
            return res.status(400).send('Missing group_name');
        }

        if(req.userData.user_type==='System'){
            //Create Group
            GroupDB.create({
                group_name: req.body.group_name,
                description: req.body.description || '',
                staff_ids:req.body.staff_ids||[],
                resident_ids:req.body.resident_ids||[],
                affiliation_id: req.body.affiliation_id || null
            },
            function (err, group) {
                if (err) {
                    console.log(err)
                    return res.status(500).send(err);
                }
                //Update staff's groups array
                if (req.body.staff_ids) {
                    for (var i = 0; i < req.body.staff_ids.length; i++) {
                        StaffDB.findOneAndUpdate({_id: req.body.staff_ids[i]}, { $push: {group_ids: group._id}}, function (err, user) {
                            if (err) {
                                return res.status(500).send('Cannot assign groupID: ' + group._id + ' to userID: ' + req.body.user_ids[i]);
                            }
                        })
                    }
                }
                //Update resident's groups array
                if (req.body.resident_ids) {
                    for (var i = 0; i < req.body.resident_ids.length; i++) {
                        StaffDB.findOneAndUpdate({_id: req.body.resident_ids[i]}, { $push: {group_ids: group._id}}, function (err, staff) {
                            if (err) {
                                return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                            }
                        })
                    }
                }
                if(req.body.affiliation){
                    //Update affliation
                    AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$push:{group_ids:group._id}},function(err,affiliation){
                        if (err) {
                            return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                        }
                    })
                }

                return res.status(200).send(group);
            })
        }else if(req.userData.user_type==='Admin'){
            AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                // Verify if Admin is admin of affiliation to post group in 
                // if(!affiliation){
                //     return res.status(404).send('unable to find affiliation');
                // }

                else if(affiliation._id===req.body.affiliation_id){
                    GroupDB.create({
                        group_name: req.body.group_name,
                        description: req.body.description || '',
                        staff_ids:req.body.staff_ids,
                        resident_ids:req.body.resident_ids,
                        affiliation_id: req.body.affiliation_id || null
                    },
                    function (err, group) {
                        if (err) {
                            return res.status(500).send(err);
                        }
                        //Update Staff group array
                            if (req.body.staff_ids) {
                                for (var i = 0; i < req.body.staff_ids.length; i++) {
                                    StaffDB.findOneAndUpdate({_id: req.body.staff_ids[i]}, { $push: {group_ids: group._id}}, function (err, staff) {
                                        if (err) {
                                            return res.status(500).send('Cannot assign groupID: ' + group._id + ' to userID: ' + req.body.user_ids[i]);
                                        }
                                    })
                                }
                            }
                        // Update Resident group array
                            if (req.body.resident_ids) {
                                for (var i = 0; i < req.body.resident_ids.length; i++) {
                                    ResidentDB.findOneAndUpdate({_id: req.body.resident_ids[i]}, { $push: {group_ids: group._id}}, function (err, resident) {
                                        if (err) {
                                            return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                                        }
                                    })
                                }
                            }
                        //Update affliation
                        AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$push:{group_ids:group._id}},function(err,affiliation){
                            if (err) {
                                return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                            }
                        })
                        return res.status(200).send(group);
                    })
                }else{
                    // Creating without affiliation is not allowed
                    return res.status(500).send('Bad Request without AffiliationID')
                }
            })
        }else{
            return res.status(401).send('Unauthorized');
        }

    })

router.route('/:groupID')
    //Get group
    .get(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            GroupDB.findOne({_id: req.params.groupID}, function(err, group) {
                if (err) {
                    console.log(err);
                    return res.status(404).send('GroupID, ' + req.params.groupID + ' is not found.');
                }
                return res.status(200).send(group);
            })
        }else if(req.userData.user_type==='Admin'){
            AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                //Verify if the Admin's affiliation is same as requested affiliation
                if(affiliation.group_ids.includes(req.params.groupID)){
                    GroupDB.findById(req.params.groupID,
                    function (err, group) {
                        if (err) {
                            return res.status(500).send(err);
                        }
                        return res.status(200).send(group);
                    })
                }else{
                    return res.status(404).send('Unable to find matching group');
                }
            })
        }else if(req.userData.user_type==='Staff'){
            GroupDB.findById(req.params.groupID,
                function (err, group) {
                    if (err) {
                        return res.status(500).send(err);
                    }
                    //Verify if the group's staff includes the Staff
                    if(group.staff_ids.includes(req.userData.userID)){
                        return res.status(200).send(group);
                    }else{
                        return res.status(401).send('Unauthorized');
                    }
            })
        }else{
            return res.status(401).send('Unauthorized');
        }

    })
    .put(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            GroupDB.findOneAndUpdate({_id: req.params.groupID}, req.body, function (err, group) {
                if (err) {
                    return res.status(500).send('There was a problem updating the group,' + req.params.groupID + '.');
                }
                return res.status(200).send(group);
            });
        }else if(req.userData.user_type==='Admin'){
            AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                //Verify if Admin's affiliation includes the Group that is requested for
                if(affiliation.group_ids.includes(req.params.groupID)){
                    GroupDB.findOneAndUpdate({_id: req.params.groupID}, req.body, function (err, group) {
                        if (err) {
                            return res.status(500).send('There was a problem updating the group,' + req.params.groupID + '.');
                        }
                        return res.status(200).send(group);
                    });
                }else{
                    return res.status(401).send('Unauthorized');
                }
            })
        }else{
            return res.status(401).send('Unauthorized');
        }

    })
    .delete(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            // Delete Group
            GroupDB.findByIdAndRemove(req.params.groupID, function (err, group) {
                if (err) {
                    return res.status(500).send('There was a problem deleting the group,' + req.params.groupID + '.');
                }
                // Update staff's group array
                if (group.staff_ids) {
                    for (var i = 0; i < group.staff_ids.length; i++) {
                        StaffDB.findOneAndUpdate({_id: group.staff_ids[i]}, { $pull: {group_ids: group._id}}, function (err, staff) {
                            if (err) {
                                return res.status(500).send('Cannot delete groupID: ' + group._id + ' from staffID: ' + staff._id);
                            }
                        })
                    }
                }
                // Update resident's group array
                if (group.resident_ids) {
                    for (var i = 0; i < group.resident_ids.length; i++) {
                        ResidentDB.findOneAndUpdate({_id: group.resident_ids[i]}, { $pull: {group_ids: group._id}}, function (err, resident) {
                            if (err) {
                                return res.status(500).send('Cannot delete groupID: ' + group._id + ' from  residentID: ' + resident._id);
                            }
                        })
                    }
                }
                //Update affliation
                AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$pull:{group_ids:group._id}},function(err,affiliation){
                    if (err) {
                        return res.status(500).send('Cannot delete groupID: ' + group._id + ' to affiliationID: ' +affiliation._id);
                    }
                })
                return res.status(200).send('Group: '+ req.params.groupID + ' was deleted.');
            });
        }else if(req.userData.user_type==='Admin'){
            AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                // Verify if the Admin's affiliation contains the group
                if(affiliation.group_ids.includes(req.params.groupID)){
                    // Delete Group
                    GroupDB.findByIdAndRemove(req.params.groupID, function (err, group) {
                        if (err) {
                            return res.status(500).send('There was a problem deleting the group,' + req.params.groupID + '.');
                        }
                        // Update staff's group array
                        if (group.staff_ids) {
                            for (var i = 0; i < group.staff_ids.length; i++) {
                                StaffDB.findOneAndUpdate({_id: group.staff_ids[i]}, { $pull: {group_ids: group._id}}, function (err, staff) {
                                    if (err) {
                                        return res.status(500).send('Cannot delete groupID: ' + group._id + ' from staffID: ' + staff._id);
                                    }
                                })
                            }
                        }
                        // Update resident's group array
                        if (group.resident_ids) {
                            for (var i = 0; i < group.resident_ids.length; i++) {
                                ResidentDB.findOneAndUpdate({_id: group.resident_ids[i]}, { $pull: {group_ids: group._id}}, function (err, resident) {
                                    if (err) {
                                        return res.status(500).send('Cannot delete groupID: ' + group._id + ' from  residentID: ' + resident._id);
                                    }
                                })
                            }
                        }
                        //Update affliation
                        AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$pull:{group_ids:group._id}},function(err,affiliation){
                            if (err) {
                                return res.status(500).send('Cannot delete groupID: ' + group._id + ' to affiliationID: ' +affiliation._id);
                            }
                        })
                        return res.status(200).send('Group: '+ req.params.groupID + ' was deleted.');
                    });
                }
            })
        }else{
            return res.status(401).send('Unauthorized');
        }

    })

module.exports = router;
