const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const jwt = require("jsonwebtoken");
const checkAuth=require('../middleware/check-auth');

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

const helper = require('../functions/helper');
const login = require('../controllers/login')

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
               res.groupErrorToAdd.push("Unable to push to groupID: "+ group_ids[g]);
           }
           else if(!group){
               res.groupErrorToAdd.push(group_ids[g] + ' not found!')
           }else{
               res.groupSuccessfullyAddedTo.push(group._id/*  + ' updated resident_ids successfully' */);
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
// Routing
router.route('/') 
    //Get all residents in database, non detailed
    .get(checkAuth, async function(req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
            try {
                const resident = await ResidentDB.find().select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident(s)'
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized' 
            });
        }
    })
// Have to check for GET method
router.route('/:residentID')
    .get(checkAuth,async function(req, res) {
        // Check authorization
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher' || (req.userData.user_type==='Resident' && req.userData.userID==req.params.residentID)) {
            try {    
                const resident = await ResidentDB.findOne({_id: req.params.residentID}).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' +  req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }else if(req.userData.user_type==='Admin'){
            try {    
                // Verify if admin and resident belong to same affiliation
                const affiliation = await AffiliationDB.findOne({admin_id: req.userData.userID});
                if(!affiliation){
                    return res.status(404).json({
                        success: false,
                        error:"Could not find affiliation that your admin account is apart of"
                    });
                }
                if(!affiliation.resident_ids.toString().includes(req.params.residentID)){
                    return res.status(401).json({
                        success: false,
                        error:"Unauthorized"
                    });
                }
                const resident = await ResidentDB.findOne({_id: req.params.residentID}).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' +  req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }else if(req.userData.user_type==='Staff'){
            try {    
                const resident = await ResidentDB.findOne({_id: req.params.residentID}).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' +  req.params.residentID
                    });
                }
                const group = await GroupDB.findOne({staff_ids: req.userData.userID, resident_ids: req.params.residentID});
                if (!group) {
                    // Not within same group
                    const staff = await StaffDB.findById(req.userData.userID);
                    // Check if within same affiliation, get less
                    if (staff.affiliation_id.toString() == resident.affiliation_id.toString()) {
                        resident.session_ids={};
                        resident.username='';
                        return res.status(200).json({
                            success: true,
                            resident: resident
                        });
                    } else {
                        return res.status(401).json({
                            success: false,
                            error: 'Unauthorized' 
                        });
                    }
                } else {
                    // Within same group
                    return res.status(200).json({
                        success: true,
                        resident: resident
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }        
        } else if (req.userData.user_type === 'LinkedAccount') {
            try {    
                //Verify if resident is getting himself
                const resident = await ResidentDB.findOne({_id: req.params.residentID}).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' +  req.params.residentID
                    });
                }
                // Verify if the linked account is linked to resident
                console.log(resident.linked_account_ids)
                console.log(req.userData.userID);
                if(resident.linked_account_ids.toString().includes(req.userData.userID)){
                    return res.status(200).json({
                        success: true,
                        resident: resident
                    });
                } else {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized' 
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized' 
            });
        }
    })
    .put(checkAuth,async function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.affiliation_id;
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.session_ids;
        delete req.body.linked_account_ids;
        delete req.body.group_ids;
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Resident' && req.userData.userID == req.params.residentID)) {
            try {    
                const resident = await  ResidentDB.findOneAndUpdate({ _id: req.params.residentID}, req.body, {new: true}).select('-__v -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update resident ID: ' +  req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'Resident ID: '+ resident._id + ' successfully updated.'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try { 
                // Verify if admin and resident belong to same affiliation
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID}); 
                if(!affiliation){
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                } 
                // Verify if admin and resident belong to same affiliation
                if (!affiliation.resident_ids.toString().includes(req.params.residentID)) {
                    return res.status(401).json({
                        success: false,
                        error: "Unauthorized"
                    });
                }
                const resident = await  ResidentDB.findOneAndUpdate({ _id: req.params.residentID}, req.body, {new: true}).select('-__v -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update resident ID: ' +  req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'Resident ID: '+ resident._id + ' successfully updated.'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized' 
            });
        }
    })
    .delete(checkAuth,async function(req, res) {
        if (req.userData.user_type === 'System'){
            // Remove resident
            try {    
                const resident = await ResidentDB.findOneAndRemove({ _id: req.params.residentID});
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to delete resident ID: ' +  req.params.residentID
                    });
                }
                //Remove resident from affiliation's list of residents
                const affiliation = await AffiliationDB.findByIdAndUpdate(resident.affiliation_id,{ $pull: {resident_ids: resident._id}});
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Affiliation's resident list was not updated"
                    });
                }
                // Update group's resident lists
                await GroupDB.update(
                    { _id: { $in: resident.group_ids } },
                    { $pull: {resident_ids: resident._id} },
                    { multi: true }
                )
                await LinkedAccountDB.update(
                    { _id: { $in: resident.linked_account_ids } },
                    { $pull: {linked_account_ids: resident._id} },
                    { multi: true }
                )

                return res.status(200).json({
                    success: true,
                    message: resident._id + " was deleted and Affiliation's resident list updated successfuly"
                });
                // await GroupDB.update({_id:resident.group_ids},{$pull:{resident_ids:resident._id}}, { multi: true })
                // await LinkedAccountDB.update({_id:resident.linked_account_ids},{$pull:{linked_account_ids:resident._id}}, { multi: true })
                // Remove resident from groups and linked account linking
                // let groupAndErrors = [];
                // pullResFromGroups(0, resident._id, resident.group_ids, groupAndErrors, function () {
                //     pullResFromLinkedAccount(0, resident._id, resident.linked_account_ids, groupAndErrors, function () {
                //         return res.status(200).json({
                //             success: true,
                //             message: resident._id + " was deleted and Affiliation's resident list updated successfuly",
                //             groupUpdateMessage: groupAndErrors
                //         });
                //     });
                // })
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if( req.userData.user_type === 'Admin'){
            // Remove resident
            try {    
                // Verify if resident belonds to admin's affiliation
                const affiliation = await AffiliationDB.findOne({admin_id: req.userData.userID});
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error:"Could not find affiliation that your admin account is apart of"
                    });
                }
                if (!affiliation.resident_ids || !affiliation.resident_ids.toString().includes(req.params.residentID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized' 
                    });
                }
                const resident = await ResidentDB.findOneAndRemove({ _id: req.params.residentID});
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to delete resident ID: ' +  req.params.residentID
                    });
                }
                //Remove resident from affiliation's list of residents
                affiliation.resident_ids.forEach((_id, index) => {
                    if(_id == req.params.residentID){
                        affiliation.resident_ids.splice(index, 1);
                    }
                })
                await affiliation.save();
                await GroupDB.update(
                    { _id: { $in: resident.group_ids } },
                    { $pull: {resident_ids: resident._id} },
                    { multi: true }
                )
                await LinkedAccountDB.update(
                    { _id: { $in: resident.linked_account_ids } },
                    { $pull: {linked_account_ids: resident._id} },
                    { multi: true }
                )

                return res.status(200).json({
                    success: true,
                    message: resident._id + " was deleted and Affiliation's resident list updated successfuly"
                });
                //  // await GroupDB.update({_id:resident.group_ids},{$pull:{resident_ids:resident._id}}, { multi: true })
                // // await LinkedAccountDB.update({_id:resident.linked_account_ids},{$pull:{linked_account_ids:resident._id}}, { multi: true })
                // // Remove resident from groups and linked account linking
                // let groupAndErrors = [];
                // pullResFromGroups(0, resident._id, resident.group_ids, groupAndErrors, function () {
                //     pullResFromLinkedAccount(0, resident._id, resident.linked_account_ids, groupAndErrors, function () {
                //         return res.status(200).json({
                //             success: true,
                //             message: "Resident ID:" + resident._id + " was deleted and Affiliation's resident list updated successfuly",
                //             groupUpdateMessage: groupAndErrors
                //         });
                //     })
                // })
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized' 
            });
        }
    })

function hasDuplicates(array) {
    var valuesSoFar = Object.create(null);
    for (var i = 0; i < array.length; ++i) {
        var value = array[i];
        if (value in valuesSoFar) {
            return true;
        }
        valuesSoFar[value] = true;
    }
    return false;
}

router.post('/signup',checkAuth, async function(req, res) {
    if(req.body.group_ids&&hasDuplicates(req.body.group_ids)){
        return res.status(400).json({
            success: false,
            error:'Bad Request, group_ids have duplicates'
        });
    }
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is missing from request'
        });
    }


    // Add this resident to User Database
    if (req.userData.user_type === 'System') {
        try {    
            if(!req.body.affiliation_id){
                return res.status(400).json({
                    success: false,
                    error: "Missing affiliation id in request"
                });
            }
            const affiliation = await AffiliationDB.findById(req.body.affiliation_id);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: "Unable to fetch affiliationID: " + req.body.affiliation_id
                });
            }
            // Verify if groups are under the affiliation 
            let verified= true;
            req.body.group_ids.forEach((group)=>{
                if(!affiliation.group_ids.toString().includes(group)){
                    verified=false;
                }
            })
            if(!verified){
                return res.status(401).json({
                    success:false,
                    error:"Not all group_ids in request are apart of the affiliation your account is in charge of"
                })
            }
            newUser = helper.encryptUserPassword(req.body.password);
            const resident = await ResidentDB.create({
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
                group_ids: req.body.group_ids||[],
                affiliation_id: /* req.body.affiliation_id || */ null,
                subscription_status:true,
                linked_account_ids:[]
            });

            // Update affiliation resident list
            affiliation.resident_ids.push(resident._id);
            await affiliation.save();
            resident.affiliation_id = affiliation._id;

            // If no groups
            if (!req.body.group_ids) {
                await resident.save();
                // resident = deleteSaltAndHash(resident);
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident._id,
                    username: resident.username
                });
            }
            // Update group's resident lists
            await GroupDB.update(
                { _id: { $in: req.body.group_ids} },
                { $push: {resident_ids:resident._id} },
                { multi: true }
            )
        

            await resident.save();
            return res.status(200).json({
                resident: {
                    id: resident._id,
                    username: resident.username
                }
            });
            // let groupAndErrors = {
            //     groupSuccessfullyAddedTo:[],
            //     groupErrorToAdd:[]
            // };
            // // await GroupDB.update({_id:req.body.group_ids},{$push:{resident_ids:resident._id}},{multi:true});
            // await pushResToGroups(0, resident._id, req.body.group_ids, groupAndErrors, async function() {
            //     groupAndErrors.groupSuccessfullyAddedTo.forEach((_id) => {
            //         resident.group_ids.push(_id);
            //     });
            //     await resident.save();
            //     return res.status(500).json({
            //         groupAndErrors: groupAndErrors,
            //         resident: {
            //             id: resident._id,
            //             username: resident.username
            //         }
            //     });
            // })
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Admin') {
        try {
            const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: "Unable to fetch affiliationID associated with your account "
                });
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).json({
                    success: false,
                    error: "Unable to fetch affiliationID assocaited with your account"
                });
            }
            // Verify if groups are under the affiliation 
            let verified= true;
            req.body.group_ids.forEach((group)=>{
                if(!affiliation.group_ids.toString().includes(group)){
                    verified=false;
                }
            })
            if(!verified){
                return res.status(401).json({
                    success:false,
                    error:"Not all group_ids in request are apart of the affiliation your account is in charge of"
                })
            }
            newUser = helper.encryptUserPassword(req.body.password);
            //Create resident under affiliation of admin
            
            const resident = await ResidentDB.create({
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
                group_ids: req.body.group_ids|| [],
                affiliation_id: /* req.body.affiliation_id || */ null,
                subscription_status:true,
                linked_account_ids:[]
            });

            // Update affiliation resident list
            affiliation.resident_ids.push(resident._id);
            await affiliation.save();
            resident.affiliation_id = affiliation._id;

            // If no groups
            if (!req.body.group_ids) {
                await resident.save();
                // resident = deleteSaltAndHash(resident);
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident._id,
                    username: resident.username
                });
            }
            // Update group's resident lists
            await GroupDB.update(
                { _id: { $in: req.body.group_ids} },
                { $push: {resident_ids:resident._id} },
                { multi: true }
            )
            await resident.save();
            return res.status(200).json({
                resident: {
                    id: resident._id,
                    username: resident.username
                }
            });
            // let groupAndErrors = {
            //     groupSuccessfullyAddedTo:[],
            //     groupErrorToAdd:[]
            // };
            // // await GroupDB.update({_id:req.body.group_ids},{$push:{resident_ids:resident._id}},{multi:true});
            // await pushResToGroups(0, resident._id, req.body.group_ids, groupAndErrors, async function() {
            //     groupAndErrors.groupSuccessfullyAddedTo.forEach((_id) => {
            //         resident.group_ids.push(_id);
            //     });
            //     await resident.save();
            //     return res.status(500).json({
            //         groupAndErrors: groupAndErrors,
            //         resident: {
            //             id: resident._id,
            //             username: resident.username
            //         }
            //     });
            // })
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized' 
        });
    }
})    

router.post('/login', function(req, res) {
    login.login(req,res,ResidentDB)
})

module.exports = router;