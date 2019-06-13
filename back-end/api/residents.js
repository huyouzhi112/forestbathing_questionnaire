const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const jwt = require("jsonwebtoken");
const checkAuth=require('../middleware/check-auth')

// Connect to database
const UserDB = require('../models/user_models/user');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation');
const GroupDB = require('../models/group');
const StaffDB = require('../models/user_models/staff')
const LinkedAccountDB =require('../models/user_models/linked_accounts')
// const ScoresDB = require('../models/score');
const expDB = require('../models/experientialcentivizer');
const pedDB = require('../models/pedalexerciser');
const travDB = require('../models/travelvideo');
const cogDB = require('../models/cognitivecentivizer');
const perTVDB = require('../models/personaltv');

// Authentication
var checkPassword = function(username, password){
    var hash = crypto.createHmac('sha512', username.salt);
    hash.update(password);
    var value = hash.digest('base64');
    return (username.saltedHash === value);
};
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
function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}

// Routing
router.route('/') 
    //Get all residents in database, non detailed
    .get(checkAuth,function(req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
            ResidentDB.find({}, function(err, residents) {
                if (err) {
                    return res.status(500).send(err);
                }
                residents.forEach(function(resident){
                   resident = deleteSaltAndHash(resident);
                })
                return res.status(200).send(residents);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    
function StaffWithinSameGroupAsResidentAsyncLoop( i, userID, resident_id, group_ids, callback ) {
    if( i < group_ids.length ) {
        GroupDB.findById(group_ids[i],function(err,group){
            if(err){
                console.log(err); //only log error do not need to return it
                // return res.status(500).send(err);
            }else if(!group){
                console.log('Group not found'); //only log error do not need to return it
            }else{
                // If includesstaff and resident then send
                const includesStaff = group.staff_ids.toString().includes(userID);
                const includesResident = group.resident_ids.toString().includes(resident_id);
                // Base case 1, if the staff and resident are in the same group
                if(includesStaff&&includesResident){
                    return callback(true)
                }
            }
            StaffWithinSameGroupAsResidentAsyncLoop( i+1, userID, resident_id, group_ids, callback  );
        })
    }else{
        // Base case 2, if the staff and resident are not in the same group
        return callback(false);
    }
}
// Have to check for GET method
router.route('/:residentID')
    .get(checkAuth,function(req, res) {
        // Check authorization
        if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
            ResidentDB.findOne({_id: req.params.residentID}, function(err, resident) {
                if (err) {
                    console.log(err);
                    return res.status(404).send('ResidentID: ' + req.params.residentID + ' is not found.');
                }
                if(!resident){
                    return res.status(404).send('Unable to find residentID: ' + req.params.residentID);
                }
                resident=deleteSaltAndHash(resident);
                return res.status(200).send(resident);
            })
        }else if(req.userData.user_type==='Admin'){
            // Verify if admin and resident belong to same affiliation
            AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }else if(!affiliation){
                    return res.status(404).send("Could not find affiliation that your admin account is apart of");
                }else{
                     // Verify if admin and resident belong to same affiliation
                    if(affiliation.resident_ids.toString().includes(req.params.residentID)){
                        ResidentDB.findOne({_id: req.params.residentID}, function(err, resident) {
                            if (err) {
                                console.log(err);
                                return res.status(404).send('ResidentID: ' + req.params.residentID + ' is not found.');
                            }
                            if(!resident){
                                return res.status(404).send('Unable to find residentID: ' + req.params.residentID);
                            }
                            resident=deleteSaltAndHash(resident);
                            return res.status(200).send(resident);
                        })
                    }else{
                        return res.status(401).send('Unauthorized');
                    }
                }
            })
        }else if(req.userData.user_type==='Staff'){
            //Find staff's groups and check if staffWithinGroup and residentWithinGroup, if so, then staff can get all sessions
            StaffDB.findById(req.userData.userID,function(err,staff){
                if(err){
                    return res.status(500).send(err);
                }
                if(!staff){
                    return res.status(404).send("Your account is not found")
                }
                //Staff has multiple groups so search within each group
                if(staff.group_ids.length>0){
                    StaffWithinSameGroupAsResidentAsyncLoop(0,req.userData.userID, req.params.residentID,staff.group_ids,function(inSameGroup){
                        if(inSameGroup){
                            ResidentDB.findById(req.params.residentID,function(err,resident){
                                if(err){
                                    return res.status(500).send(err);
                                }
                                resident.salt='';
                                resident.saltedHash= '';
                                return res.status(200).send(resident);
                            })
    
                        }else{
                            ResidentDB.findById(req.params.residentID,function(err,resident){
                                if(err){
                                    return res.status(500).send(err);
                                }
                                console.log(staff.affiliation_id,resident.affiliation_id)
                                if(staff.affiliation_id.toString()==resident.affiliation_id.toString()){
                                    resident.session_ids={};
                                    resident.username='';
                                    resident.salt='';
                                    resident.saltedHash= '';
                                    return res.status(200).send(resident);
                                }else{
                                    console.log('hi')
                                    return res.status(401).send("Unauthorized");
                                }

                            })
                        }
            
                    })
                    // staff.group_ids.forEach((group_id)=>{
                    //     GroupDB.findById(group_id,function(err,group){
                    //         if(err){
                    //             console.log(err); //only log error do not need to return it
                    //             // return res.status(500).send(err);
                    //         }
                    //         const staffWithinGroup=group.staff_ids.toString().includes(req.userData.userID);//extra error check
                    //         const residentWithinGroup=group.resident_ids.toString().includes(req.params.residentID);
                    //         //If true, staff can get all sessions
                    //         if(staffWithinGroup&&residentWithinGroup){
                    //             ResidentDB.findById(req.params.userID,function(err,resident){
                    //                 if(err){
                    //                     return res.status(500).send(err);
                    //                 }
                    //                 return res.status(200).send(resident);
                    //             })
                    //         }else{
                    //             return res.status(401).send('Unauthorized');
                    //         }
                    //     })
                    // })
                }else{
                    return res.status(401).send('You are not apart of any groups');
                }

                
            })
        }else if(req.userData.user_type==='Resident' && req.userData.userID==req.params.residentID){
        //Verify if resident is getting himself
        ResidentDB.findOne({_id: req.params.residentID}, function(err, resident) {
            if (err) {
                console.log(err);
                return res.status(404).send('ResidentID: ' + req.params.residentID + ' is not found.');
            }
            if(!resident){
                return res.status(404).send('Unable to find residentID: ' + req.params.residentID);
            }
            resident=deleteSaltAndHash(resident);
            return res.status(200).send(resident);
        })
        }else if(req.userData.user_type==='LinkedAccount'){
            ResidentDB.findOne({_id: req.params.residentID}, function(err, resident) {
                if (err) {
                    console.log(err);
                    return res.status(404).send('ResidentID: ' + req.params.residentID + ' is not found.');
                }
                if(!resident){
                    return res.status(404).send('Unable to find residentID: ' + req.params.residentID);
                }
                // Verify if the linked account is linked to resident
                if(resident.linked_account_ids.toString().includes(req.userData.userID)){
                    resident=deleteSaltAndHash(resident);
                    return res.status(200).send(resident);
                }else{
                    return res.status(401).send('Unauthorized');
                }

            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    })
    .put(checkAuth,function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.affiliation_id;
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.session_ids;
        delete req.body.linked_account_ids;
        delete req.body.group_ids;
        if (req.userData.user_type === 'System'){
            ResidentDB.findOneAndUpdate({ _id: req.params.residentID}, req.body, function (err, resident) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!resident){
                    return res.status(404).send('Unable to find residentID:' + req.params.residentID);
                }else{
                    return res.status(200).send(resident._id + ' successfully updated.');
                }
            })
        }else if(req.userData.user_type === 'Admin'){
            // Verify if admin and resident belong to same affiliation
            AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }else if(!affiliation){
                    return res.status(404).send("Could not find affiliation that your admin account is apart of");
                }else{
                      // Verify if admin and resident belong to same affiliation
                        if(affiliation.resident_ids.toString().includes(req.params.residentID)){
                        ResidentDB.findOneAndUpdate({ _id: req.params.residentID}, req.body, function (err, resident) {
                            if (err) {
                                return res.status(500).send(err);
                            }
                            if(!resident){
                                return res.status(404).send('Unable to find residentID:' + req.params.residentID);
                            }else{
                                return res.status(200).send(resident._id + ' successfully updated.');
                            }
                        })
                    }else{
                        return res.status(401).send('Unauthorized');
                    }
                }
            })
        }else if (req.userData.user_type === 'Resident' && req.userData.userID == req.params.residentID) {
            //Verify if the resident is changing himself
            ResidentDB.findOneAndUpdate({ _id: req.params.residentID}, req.body, function (err, resident) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!resident){
                    return res.status(404).send('Unable to find residentID:' + req.params.residentID);
                }else{
                    return res.status(200).send(resident._id + ' successfully updated.');
                }
            })
        }else {
            return res.status(401).send('Unauthorized');
        }
    })
    .delete(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System'){
            // Remove resident
            ResidentDB.findOneAndRemove({ _id: req.params.residentID}, function (err, resident) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!resident){
                    return res.status(404).send("Unable to delete residentID: "+ req.params.residentID);
                }

                let groupAndErrors = [];
                pullResFromGroups(0, resident._id, resident.group_ids, groupAndErrors, function() {
                    pullResFromLinkedAccount(0, resident._id, resident.linked_account_ids, groupAndErrors, function() {

                        //Remove resident from affiliation's list of residents
                        AffiliationDB.findByIdAndUpdate(resident.affiliation_id,{ $pull: {resident_ids: resident._id}},function(err,affiliation){
                            if(err){
                                return res.status(500).send(err);
                            }
                            if(!affiliation){
                                return res.status(404).send("Affiliation's resident list not updated");
                                // console.log("Affiliation's resident list not updated");
                            }else{
                                return res.status(200).json({
                                    message:resident._id + " was deleted and Affiliation's resident list updated successfuly",
                                    groupUpdateMessage: groupAndErrors
                                });
                            }
                        })
                    })
                })
            })


        } else if( req.userData.user_type === 'Admin'){
            // Verify if resident belonds to admin's affiliation
            AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }else if(!affiliation){
                    return res.status(404).send("Could not find affiliation that your admin account is apart of");
                }else{
                    // Verify here
                    if(affiliation.resident_ids&&affiliation.resident_ids.toString().includes(req.params.residentID)){


                        // Remove resident 
                        ResidentDB.findOneAndRemove({ _id: req.params.residentID}, function (err, resident) {
                            if (err) {
                                return res.status(500).send(err);
                            }
                            if(!resident){
                                return res.status(404).send("Unable to delete residentID: "+ req.params.residentID);
                            }
                            let groupAndErrors = [];
                            pullResFromGroups(0, resident._id, resident.group_ids, groupAndErrors, function() {

                                pullResFromLinkedAccount(0, resident._id, resident.linked_account_ids, groupAndErrors, function() {

                                    //Remove resident from affiliation's list of residents
                                    AffiliationDB.findByIdAndUpdate(resident.affiliation_id,{ $pull: {resident_ids: resident._id}},function(err,affiliation){
                                        if(err){
                                            return res.status(500).send(err);
                                        }
                                        if(!affiliation){
                                            return res.status(404).send("Affiliation's resident list not updated");
                                            // console.log("Affiliation's resident list not updated");
                                        }else{
                                            return res.status(200).json({
                                                message:resident._id + " was deleted and Affiliation's resident list updated successfuly",
                                                groupUpdateMessage: groupAndErrors
                                            });
                                        }
                                    })
                                })
                            })
                        })
                    }else{
                        return res.status(401).send('Unauthorized');
                    }
                }
            })
        }else {
            return res.status(401).send('Unauthorized');
        }
    })

// router.route('/:residentID/sessions/experiential-centivizer')
//     .get(function(req, res) {
//         if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userID == req.params.residentID)) {
//             expDB.find({user_id: req.params.residentID}, function(err, expSession) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(expSession);
//             })
//         } else {
//             return res.status(401).send('Unauthorized');
//         }
//     })
//     .post(function(req, res) {
//         if (req.userData.user_type === 'User' && req.userData.userID != req.params.residentID) {
//             return res.status(401).send('Unauthorized');
//         } else {
//             expDB.create({
//                 user_id: req.params.residentID,
//                 activities: req.body.activity,
//                 datetime: req.body.datetime,
//                 data: req.body.data
//             }, function(err, session) {
//                 if (err) {
//                     console.log(err);
//                     return res.status(500).send(err);
//                 }
//                 return res.status(201).send('Session successfully created.');
//             })
//         }
//     })

// router.route('/:residentID/sessions/pedal-exercise')
//     .get(function(req, res) {
//         if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userID == req.params.residentID)) {
//             pedDB.find({user_id: req.params.residentID}, function(err, expSession) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(expSession);
//             })
//         } else {
//             return res.status(401).send('Unauthorized');
//         }
//     })
//     .post(function(req, res) {
//         if (req.userData.user_type === 'User' && req.userData.userID != req.params.residentID) {
//             return res.status(401).send('Unauthorized');
//         } else {
//             pedDB.create({
//                 user_id: req.params.residentID,
//                 activities: req.body.activity,
//                 datetime: req.body.datetime,
//                 data: req.body.data
//             }, function(err, session) {
//                 if (err) {
//                     console.log(err);
//                     return res.status(500).send(err);
//                 }
//                 return res.status(201).send('Session successfully created.');
//             })
//         }
//     })   

// router.route('/:residentID/sessions/travel-video')
//     .get(function(req, res) {
//         if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userID == req.params.residentID)) {
//             travDB.find({user_id: req.params.residentID}, function(err, expSession) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(expSession);
//             })
//         } else {
//             return res.status(401).send('Unauthorized');
//         }
//     })
//     .post(function(req, res) {
//         if (req.userData.user_type === 'User' && req.userData.userID != req.params.residentID) {
//             return res.status(401).send('Unauthorized');
//         } else {
//             travDB.create({
//                 user_id: req.params.residentID,
//                 activities: req.body.activity,
//                 datetime: req.body.datetime,
//                 data: req.body.data
//             }, function(err, session) {
//                 if (err) {
//                     console.log(err);
//                     return res.status(500).send(err);
//                 }
//                 return res.status(201).send('Session successfully created.');
//             })
//         }
//     })

// router.route('/:residentID/sessions/cognitive-centivizer')
//     .get(function(req, res) {
//         if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userID == req.params.residentID)) {
//             cogDB.find({user_id: req.params.residentID}, function(err, expSession) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(expSession);
//             })
//         } else {
//             return res.status(401).send('Unauthorized');
//         }
//     })
//     .post(function(req, res) {
//         if (req.userData.user_type === 'User' && req.userData.userID != req.params.residentID) {
//             return res.status(401).send('Unauthorized');
//         } else {
//             cogDB.create({
//                 user_id: req.params.residentID,
//                 activities: req.body.activity,
//                 datetime: req.body.datetime,
//                 data: req.body.data
//             }, function(err, session) {
//                 if (err) {
//                     console.log(err);
//                     return res.status(500).send(err);
//                 }
//                 return res.status(201).send('Session successfully created.');
//             })
//         }
//     })

// router.route('/:residentID/sessions/personal-TV')
//     .get(function(req, res) {
//         if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userID == req.params.residentID)) {
//             perTVDB.find({user_id: req.params.residentID}, function(err, expSession) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(expSession);
//             })
//         } else {
//             return res.status(401).send('Unauthorized');
//         }
//     })
//     .post(function(req, res) {
//         if (req.userData.user_type === 'User' && req.userData.userID != req.params.residentID) {
//             return res.status(401).send('Unauthorized');
//         } else {
//             perTVDB.create({
//                 user_id: req.params.residentID,
//                 activities: req.body.activity,
//                 datetime: req.body.datetime,
//                 data: req.body.data
//             }, function(err, session) {
//                 if (err) {
//                     console.log(err);
//                     return res.status(500).send(err);
//                 }
//                 return res.status(201).send('Session successfully created.');
//             })
//         }
//     })

// For getting scores of each residents
// router.route('/:residentID/scores')
//     .get(function(req, res) {
//         if (req.userData.user_type === 'System' || req.userData.user_type === 'Admin' || (req.userData.user_type === 'User' && req.userData.userID == req.params.residentID)) {
//             pedDB.find({user_id: req.params.residentID}, function(err, expSession) {
//                 if (err) {
//                     return res.status(500).send(err);
//                 }
//                 return res.status(200).send(expSession);
//             })
//         } else {
//             return res.status(401).send('Unauthorized');
//         }
//     })
//     .post(function(req, res) {
//         if (req.userData.user_type === 'User' && req.userData.userID != req.params.residentID) {
//             return res.status(401).send('Unauthorized');
//         } else {
//             pedDB.create({
//                 user_id: req.params.residentID,
//                 activities: req.body.activity,
//                 datetime: req.body.datetime,
//                 data: req.body.data
//             }, function(err, session) {
//                 if (err) {
//                     console.log(err);
//                     return res.status(500).send(err);
//                 }
//                 return res.status(201).send('Session successfully created.');
//             })
//         }
//     })
function pushResToGroups(g, resident_id, group_ids, res, callback) {
    console.log(group_ids.length);
    console.log(g < group_ids.length)
    if(g < group_ids.length) {
        GroupDB.findByIdAndUpdate(group_ids[g], { $push: {resident_ids: resident_id}}, function (err, group) {
           if (err) {
               res.push(err);
           }
           else if(!group){
               res.push(group_ids[g] + ' not found!')
           }else{
               res.push(group._id + ' updated resident_ids successfully');
           }
           pushResToGroups(g+1, resident_id, group_ids, res, callback );
       })
   } else {
       callback();
   }
}
function pullResFromGroups(g, resident_id, group_ids, res, callback) {
    // while(g < db_object.length) {
    //     while(j < object_ids.length){
    //         db_object[i].findByIdAndUpdate(object_ids[j], {$push: {group_ids: added_id}}, function(err, obj) {
    //             if (err) {
    //                 res.push(err);
    //             } else if (!obj) {
    //                 res.push(object_ids[j] + ' not found!');
    //             } else {
    //                 res.push(obj._id + ' updated successfully.');
    //             }
    //         })
    //         j++;
    //     }
    //     i++;
    // }
    // callback(res);
    console.log(group_ids.length);
    console.log(g < group_ids.length)
    if(g < group_ids.length) {
        GroupDB.findByIdAndUpdate(group_ids[g], { $pull: {resident_ids: resident_id}}, function (err, group) {
           if (err) {
               res.push(err);
           }
           else if(!group){
               res.push(group_ids[g] + ' not found!')
           }else{
               res.push(group._id + ' updated resident_ids successfully');
           }
           pullResFromGroups(g+1, resident_id, group_ids, res, callback );
       })
   } else {
       callback();
   }
}
function pullResFromLinkedAccount(g, account_id, linked_account_ids, res, callback) {
    if(g < linked_account_ids.length) {
        LinkedAccountDB.findByIdAndUpdate(linked_account_ids[g], { $pull: {linked_account_ids: account_id}}, function (err, account) {
           if (err) {
               res.push(err);
           }
           else if(!account){
               res.push(linked_account_ids[g] + ' not found!')
           }else{
               res.push(account._id + ' updated linked accounts successfully');
           }
           pullResFromLinkedAccount(g+1, account_id, linked_account_ids, res, callback );
       })
   } else {
       callback();
   }
  }
// function findAsyncLoop(s, r, staff_ids, resident_ids, push_group_id,res, callback ) {
//     if( s < staff_ids.length ) {
//          StaffDB.findOneAndUpdate({_id: staff_ids[s]}, { $push: {group_ids: push_group_id}}, function (err, user) {
//             if (err) {
//                 res.push(err);
//             }
//             else if(!user){
//                 res.push(staff_ids[s] + ' not found!')
//             }else{
//                 res.push(user._id + 'updated groups successfully');
//             }
//             findAsyncLoop( s+1, r,staff_ids, resident_ids, push_group_id,res, callback );
//         })
//     } else if( r < resident_ids.length ) {
//         ResidentDB.findOneAndUpdate({_id: resident_ids[r]}, { $push: {group_ids: push_group_id}}, function (err, user) {
//             if (err) {
//                 res.push(err);
//             }
//             else if(!user){
//                 res.push(resident_ids[r] + ' not found!')
//             }else{
//                 res.push(user._id + 'updated groups successfully');
//             }
//             findAsyncLoop( s, r+1,staff_ids, resident_ids, push_group_id,res, callback );
//         })
//     } else {
//         callback();
//     }
// }

router.post('/signup',checkAuth, function(req, res) {
    console.log(req.body);

    // Add this resident to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    } 
    if (req.userData.user_type==='System'){
        if(!affiliation_id){
            return res.status(404).send("Missing affiliation id in request")
        }
        newUser = encryptUserPassword(req.body.username, req.body.password);
        
        ResidentDB.create({
            username: req.body.username,
            salt: newUser.salt || '',
            saltedHash: newUser.saltedHash || '',
            first_name: req.body.first_name,
            middle_name: req.body.middle_name || '',
            last_name: req.body.last_name,
            birth_date: new Date(req.body.birth_date),
            age:req.body.age || -1,
            gender: req.body.gender || '',
            email: req.body.email || '',
            country: req.body.country || '',
            session_ids:[],
            status:req.body.status||'',
            photo:[], //leave empty for now
            audio:[], // leave empty for now
            group_ids:req.body.group_ids||[],
            affiliation_id: req.body.affiliation_id || null,
            subscription_status:true,
            linked_account_ids:[]
        },
        function (err, resident) {
            let res_body = {
                resident:[],
                group:[],
                affiliation:[],
                Error:{
                    resident:[]
                }
            };
            if (err) {
                console.log(err);
                res_body['Error']['resident'] = err;
                return res.status(500).json(res_body);
            }
            if (!req.body.group_ids) {
                //Update affiliation resident list
                AffiliationDB.findByIdAndUpdate(req.body.affiliation_id, {$push: {resident_ids: resident._id}}, function(err, affiliation) {
                    if(err){
                        res_body['affiliation'] = err;
                        // return res.status(500).json(res_body);
                        // console.log(err)
                    }if(!affiliation){
                        res_body['affiliation'] = 'Unable to find affiliation to update';
                        // console.log('Unable to find affiliation to update')

                    }
                    resident=deleteSaltAndHash(resident);
                    res_body['resident'] = resident;
                    // return res.status(200).send(resident);
                    return res.status(200).json(res_body);
                })
                resident = deleteSaltAndHash(resident);
                res_body['resident'] = resident;
                return res.status(200).json(res_body);
            }
            // If req.body.group_ids is only 1 length long, then it is a string
            if (typeof req.body.group_ids === "string") {
                GroupDB.findByIdAndUpdate(req.body.group_ids, { $push: {resident_ids: resident._id}}, function (err, group) {
                    if (err) {
                        res_body['group'] = err;
                        // return res.status(500).json(res_body);
                        // console.log('Error updating resident to the group.');
                    }
                    //Update affiliation resident list
                    AffiliationDB.findByIdAndUpdate(req.body.affiliation_id, {$push: {resident_ids: resident._id}}, function(err, affiliation) {
                        if(err){
                            res_body['affiliation'] = err;
                            // return res.status(500).json(res_body);
                            // console.log(err)
                        }if(!affiliation){
                            res_body['affiliation'] = 'Unable to find affiliation to update';
                            // console.log('Unable to find affiliation to update')

                        }
                        resident=deleteSaltAndHash(resident);
                        res_body['resident'] = resident;
                        // return res.status(200).send(resident);
                        return res.status(200).json(res_body);
                    })
                   
                })
            } else {
                let groupAndErrors = [];
                pushResToGroups(0, resident._id, req.body.group_ids, groupAndErrors, function() {
                    console.log(groupAndErrors);
                    res_body['groups'] = groupAndErrors;
                    //Update affiliation resident list
                    AffiliationDB.findByIdAndUpdate(req.body.affiliation_id, {$push: {resident_ids: resident._id}}, function(err, affiliation) {
                        if(err){
                            res_body['Error']['affiliation'] = err;
                            // console.log(err)
                        }if(!affiliation){
                            res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                            // console.log('Unable to find affiliation to update')
                        }
                        resident=deleteSaltAndHash(resident);
                        res_body['resident'] = resident;

                        return res.status(200).json(res_body);
                    })
                })
            }
        });
    } else if (req.userData.user_type==='Admin'){
        //Create resident under affiliation of admin
        AffiliationDB.findOne({admin_id: req.userData.userID}, function(err, affiliation){
            let res_body = {};
            // will use affiliation ObjectId()
            if(err){
                res_body['Error']['affiliation'] = err;
                return res.status(500).json(res_body);
            }else if(!affiliation){
                res_body['Error']['affiliation'] = 'Could not find an affiliation associated with your (admin) account';
                return res.status(404).json(res_body);
            }else{
                newUser = encryptUserPassword(req.body.username, req.body.password);
        
                ResidentDB.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age:req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids:[],
                    status:req.body.status||'',
                    photo:[], //leave empty for now
                    audio:[], // leave empty for now
                    group_ids:req.body.group_ids||[],
                    affiliation_id: affiliation._id || null,
                    subscription_status:true,
                    linked_account_ids:[]
                },
                function (err, resident) {
                    if (err) {
                        res_body['Error']['resident'] = err;
                        // console.log(err);
                        return res.status(500).json(res_body);
                    }
                    if (!req.body.group_ids) {
                        //Update affiliation resident list
                        affiliation.resident_ids.push(resident._id);
                        affiliation.save(function(err, affiliation){
                            if(err){
                                res_body['Error']['affiliation'] = err;
                                // console.log(err)
                            }if(!affiliation){
                                res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                                // console.log('Unable to find affiliation to update')
                            }
                            res_body['resident'] = deleteSaltAndHash(resident);
                            return res.status(200).json(res_body);
                        })
                        resident = deleteSaltAndHash(resident);
                        res_body['resident'] = resident;
                        return res.status(200).json(res_body);
                    }
                    // If req.body.group_ids is only 1 length long, then it is a string
                    if (typeof req.body.group_ids === "string") {
                        GroupDB.findByIdAndUpdate(req.body.group_ids, { $push: {resident_ids: resident._id}}, function (err, group) {
                            if (err) {
                                res_body['Error']['group'] = err;
                                // console.log('Error updating resident to the group.');
                            }
                            //Update affiliation resident list
                            affiliation.resident_ids.push(resident._id);
                            affiliation.save(function(err, affiliation){
                                if(err){
                                    res_body['Error']['affiliation'] = err;
                                    // console.log(err)
                                }if(!affiliation){
                                    res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                                    // console.log('Unable to find affiliation to update')
                                }
                                res_body['resident'] = deleteSaltAndHash(resident);
                                return res.status(200).json(res_body);
                            })
                        })
                    } else {
                        let groupAndErrors = [];
                        pushResToGroups(0, resident._id, req.body.group_ids, groupAndErrors, function() {
                            console.log(groupAndErrors);
                            //Update affiliation resident list
                            affiliation.resident_ids.push(resident._id);
                            affiliation.save(function(err,affiliation){
                                if(err){
                                    // console.log(err)
                                    res_body['Error']['affiliation'] = err;
                                }if(!affiliation){
                                    res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                                    // console.log('Unable to find affiliation to update')
                                }
                                resident=deleteSaltAndHash(resident);
                                return res.status(200).send(resident);
                            })
                        })
                    }
                });
            }
        })
    } else {
        return res.status(401).send('Unauthorized');
    }
})    

router.post('/login', function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    ResidentDB.findOne({username:req.body.username},function(err, user){
        // There should only be one system
        if (err) {
            return res.status(500).send(err);
        } else if (user === null) {
            return res.status(404).send(req.body.username + ' is not found.');
        } else {
            if (!checkPassword(user, req.body.password)) {
                return res.status(401).send('Password is incorrect.');
            } else {
                console.log(user)
                // Setup cookie and session for this user
                const token = jwt.sign(
                    { /*email:user.username,*/ userId:user._id,user_type:ResidentDB.modelName},
                    "secret_this_should_be_longer",
                    { expiresIn: "100h" }
                  );
                  
                 return res.status(200).json({
                    token: token,
                    expiresIn: 3600,
                    userId: user._id
                  });
                // res.cookie("username", user.username);
                // res.cookie("userID", user._id);
                
            }
        }
    })
})
module.exports = router;