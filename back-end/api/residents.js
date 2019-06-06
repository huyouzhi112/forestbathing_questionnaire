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
                    staff.group_ids.forEach((group_id)=>{
                        GroupDB.findById(group_id,function(err,group){
                            if(err){
                                return res.status(500).send(err);
                            }
                            const staffWithinGroup=group.staff_ids.toString().includes(req.userData.userID);//extra error check
                            const residentWithinGroup=group.resident_ids.toString().includes(req.params.residentID);
                            //If true, staff can get all sessions
                            if(staffWithinGroup&&residentWithinGroup){
                                ResidentDB.findById(req.params.userID,function(err,resident){
                                    if(err){
                                        return res.status(500).send(err);
                                    }
                                    return res.status(200).send(resident);
                                })
                            }else{
                                return res.status(401).send('Unauthorized');
                            }
                        })
                    })
                }else{
                    return res.status(401).send('Unauthorized');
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

                //Remove resident from affiliation's list of residents
                AffiliationDB.findByIdAndUpdate(resident.affiliation_id,{ $pull: {resident_ids: resident._id}},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                if(!affiliation){
                    console.log("Affiliation's resident list not updated");
                }else{
                    return res.status(200).send(resident._id + " was deleted and Affiliation's resident list updated successfuly");
                }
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
            
                            //Remove resident from affiliation's list of residents
                            AffiliationDB.findByIdAndUpdate(resident.affiliation_id,{ $pull: {resident_ids: resident._id}},function(err,affiliation){
                            if(err){
                                return res.status(500).send(err);
                            }
                            if(!affiliation){
                                console.log("Affiliation's resident list not updated");
                            }else{
                                return res.status(200).send(resident._id + " was deleted and Affiliation's resident list updated successfuly");
                            }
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

router.post('/signup',checkAuth, function(req, res) {
    console.log(req.body);

    // Add this resident to User Database
    if (!req.body.username) {
        return res.status(400).send('Bad Request: No username');
    }
    if(req.userData.user_type==='System'){
        if (req.body.group_name) {
            req.body.group_ids = [];
            // Find group(s) and add this staff to group(s)
            for (var i = 0; i < req.body.group_name.length; i++) {
                GroupDB.findOne({group_name: req.body.group_name[i]}, function(err, group) {
                    if (err) {
                        return res.status(404).send('Group ' + req.body.group_name + ' was not found.');
                    } else {
                        req.body.group_ids.push(group._id);
                    }
                })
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
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the resident information to the database.');
            }
            for (var i = 0; i < req.body.group_ids.length; i++) {
                GroupDB.findOneAndUpdate({_id: req.body.group_ids[i]}, { $push: {resident_ids: resident._id}}, function(err, group) {
                    if (err) {
                        return res.status(500).send('Cannot add residentID: ' + resident._id + ' to group: ' + group.group_name);
                    }
                });
                ResidentDB.findOneAndUpdate({_id: resident._id}, { $push: {group_ids: req.body.group_ids[i]}}, function(err, residentUpdate) {
                    if (err) {
                        console.log(err);
                        return res.status(500).send('Cannot add group_id to residentID: ' + resident._id);
                    }
                });
            }
            //Update affiliation resident list
            AffiliationDB.findById(req.body.affiliation_id,function(err,affiliation){
                if(err){
                    console.log(err)
                }
                if(!affiliation){
                    console.log("Unable to find affiliation to update");
                }else{
                    affiliation.resident_ids.push(resident._id);
                    affiliation.save(function(err,affiliation){
                        if(err){
                            console.log(err)
                        }if(!affiliation){
                            console.log('Unable to find affiliation to update')
                        }
                    })
                }

            })


            // Response
            // resident.group_ids = req.body.group_ids;
            resident=deleteSaltAndHash(resident);
            return res.status(200).send(resident);
        });
        } else {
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
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the resident information to the database.');
            } else {
                //Update affiliation resident list
                AffiliationDB.findById(req.body.affiliation_id,function(err,affiliation){
                    if(err){
                        console.log(err)
                    }
                    if(!affiliation){
                        console.log("Unable to find affiliation to update");
                    }else{
                        affiliation.resident_ids.push(resident._id);
                        affiliation.save(function(err,affiliation){
                            if(err){
                                console.log(err)
                            }if(!affiliation){
                                console.log('Unable to find affiliation to update')
                            }
                        })
                    }
    
                })
    
                //Response
                resident=deleteSaltAndHash(resident);
                return res.status(200).send(resident);
            }
        });
        }
    }else if(req.userData.user_type==='Admin'){
        //Create resident under affiliation of admin
        AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
            // will use affiliation ObjectId()
            if(err){
                return res.status(500).send(err);
            }else if(!affiliation){
                return res.status(404).send("Could not find an affiliation associated with your (admin) account")
            }else{
                if (req.body.group_name) {
                    req.body.group_ids = [];
                    // Find group(s) and add this staff to group(s)
                    for (var i = 0; i < req.body.group_name.length; i++) {
                        GroupDB.findOne({group_name: req.body.group_name[i]}, function(err, group) {
                            if (err) {
                                return res.status(404).send('Group ' + req.body.group_name + ' was not found.');
                            } else {
                                req.body.group_ids.push(group._id);
                            }
                        })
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
                    affiliation_id: affiliation || null,
                    subscription_status:true,
                    linked_account_ids:[]
                },
                function (err, resident) {
                    if (err) {
                        console.log(err);
                        return res.status(500).send('There was a problem adding the resident information to the database.');
                    }
                    for (var i = 0; i < req.body.group_ids.length; i++) {
                        GroupDB.findOneAndUpdate({_id: req.body.group_ids[i]}, { $push: {resident_ids: resident._id}}, function(err, group) {
                            if (err) {
                                return res.status(500).send('Cannot add residentID: ' + resident._id + ' to group: ' + group.group_name);
                            }
                        });
                        ResidentDB.findOneAndUpdate({_id: resident._id}, { $push: {group_ids: req.body.group_ids[i]}}, function(err, residentUpdate) {
                            if (err) {
                                console.log(err);
                                return res.status(500).send('Cannot add group_id to residentID: ' + resident._id);
                            }
                        });
                    }

                    //Update affiliation resident list
                    affiliation.resident_ids.push(resident._id);
                    affiliation.save(function(err,affiliation){
                        if(err){
                            console.log(err)
                        }if(!affiliation){
                            console.log('Unable to find affiliation to update')
                        }
                    })
                    //Response
                    // resident.group_ids = req.body.group_ids;
                    resident=deleteSaltAndHash(resident);
                    return res.status(200).send(resident);
                });
                } else {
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
                    affiliation_id: affiliation || null,
                    subscription_status:true,
                    linked_account_ids:[]
                },
                function (err, resident) {
                    if (err) {
                        console.log(err);
                        return res.status(500).send('There was a problem adding the resident information to the database.');
                    } else {
                        //Update affiliation resident list
                        affiliation.resident_ids.push(resident._id);
                        affiliation.save(function(err,affiliation){
                            if(err){
                                console.log(err)
                            }if(!affiliation){
                                console.log('Unable to find affiliation to update')
                            }
                        })

                        //Response
                        resident=deleteSaltAndHash(resident);
                        return res.status(200).send(resident);
                    }
                });
                }
            }
        })
    }else{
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