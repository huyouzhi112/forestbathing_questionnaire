var express = require('express');
var router = express.Router();

var crypto = require('crypto');
const jwt = require("jsonwebtoken");

const checkAuth = require('../middleware/check-auth');

// Connect to database
var GroupDB = require('../models/group');
var StaffDB = require('../models/user_models/staff');
var AdminDB = require('../models/user_models/admin');
var AffiliationDB= require('../models/affiliation')
function findObjectByKey(array, key, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i][key] === value) {
            return array[i];
        }
    }
    return null;
}
// Authentication
var checkPassword = function(username, password){
    var hash = crypto.createHmac('sha512', username.salt);
    hash.update(password);
    var value = hash.digest('base64');
    return (username.saltedHash === value);
};

function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    // delete user.salt;
    // delete user.saltedHash;
    // console.log(user);
    return user;
}

function deleteSensitiveInformation(user){
    user.age = '';
    user.username = '';
    user.birth_date= '';
    user.gender='';
    user.email='';
    user.country='';
    user.photo='';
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

function pullStaffFromGroups(g, id, group_ids, res, callback) {
    if(g < group_ids.length) {
        GroupDB.findByIdAndUpdate(group_ids[g], { $pull: {staff_ids: id}}, function (err, group) {
           if (err) {
               res.push(err);
           } else if (!group) {
               res.push(group_ids[g] + ' not found!')
           } else {
               res.push('Staff ID: ' + id + ' deleted from Group ID: ' + group_ids[g] + ' successfully.');
           }
           pullStaffFromGroups(g+1, id, group_ids, res, callback);
       })
   } else {
       callback();
   }
 }

// Routing
    // non detailed get of all user
    // router.get('/', function(req, res) {
    //   if(req.userData.user_type!=='System'){
    //       return res.status(401).send("Unauthorized");
    //   }
    //     StaffDB.find({}, function(err, staffs) {
    //         if (err) {
    //             return res.status(500).send(err);
    //         }
    //         // remove sensitive information
    //         staffs.forEach((staff)=>{
    //             _staff = deleteSaltAndHash(staff);
    //             // console.log(_staff);
    //             staff = deleteSensitiveInformation(_staff);
    //         })
    //         return res.status(200).send(staffs);
    //     })
    // })

router.get('/', checkAuth,function(req, res) {
    if(req.userData.user_type !== 'System'){
        res.status(401).json({ error: 'Unauthorized' });
    } else {
        StaffDB.find().select('-_id -salt -saltedHash')
        .then(staffs => {
            if (!staffs) {
                res.status(404).json({ error: 'Staff(s) not found.' });
            }
            res.status(200).json({
                staff: staffs
            })
        })
        .catch(err => {
            res.status(500).json({ error: err });
        });
    }
})

    // router.get('/detailed', function(req, res) {
    //   if(req.userData.user_type!=='System' || req.userData.user_type!=='Admin'){
    //       return res.status(401).send("Unauthorized");
    //   }
    //     StaffDB.find({}, function(err, staffs) {
    //         if (err) {
    //             return res.status(500).send(err);
    //         }
    //         staffs.forEach((staff)=>{
    //             staff = deleteSaltAndHash(staff);
    //         })
    //         return res.status(200).send(staffs);
    //     })
    // })
// router.route('/:staffID/detailed')
//     .get(function(req, res) {
//       if(req.userData.user_type!=='System' || req.userData.user_type!=='Admin' || req.userData.user_id===req.params.staffID){
//           return res.status(401).send("Unauthorized");
//       }
//         StaffDB.findById(req.params.staffID, function(err, staff) {
//             if (err) {
//                 return res.status(500).send(err);
//             }
//             staff = deleteSaltAndHash(staff);
//             return res.status(200).send(staff);
//         })
//     })
router.route('/:staffID')
    .get(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Staff' && req.userData.userID === req.params.staffID)) {
            StaffDB.findById(req.params.staffID).select('-_id -salt -saltedHash -username')
            .then(staff => {
                if (!staff) {
                    res.status(404).json({ error: 'Unable to find Staff ID: ' + req.params.staffID });
                }
                res.status(200).json({
                    staff: staff
                });
            })
            .catch(err => {
                res.status(500).json({ error: err });
            });
        } else if (req.userData.user_type === 'Admin') {
            // Check whether the admin is in the affiliation
            AffiliationDB.findOne({admin_id: req.userData.userID})
            .then(affiliation => {
                if (!affiliation) {
                    res.status(401).json({ error: 'Unauthorized' });
                }
                // Get the staff
                if (affiliation.staff_ids.toString().includes(req.params.staffID)) {
                    StaffDB.findById(req.params.staffID).select('-_id -salt -saltedHash')
                    .then(staff => {
                        res.status(200).json({
                            staff: staff
                        });
                    })
                    .catch(err => {
                        res.status(500).json({ error: err });
                    });
                } else {
                    res.status(401).json({ error: 'Unauthorized' });
                }
            })
            .catch(err => {
                res.status(500).json({ error: err });
            });
        } else if (req.userData.user_type === 'Staff') {
            StaffDB.findById(req.params.staffID).select('-_id -salt -saltedHash -username').exec(function(err,staff){
                if(err){
                    return res.status(500).send(err);
                }else if(!staff){
                    return res.status(404).send("Unable to fetch the staff");
                }else{
                    if(req.userData.userID==req.params.staffID){
                        return res.status(200).send(staff);
                    }else{
                        AffiliationDB.findById(staff.affiliation_id,function(err,affiliation){
                            if(err){
                                return res.status(500).send(err);
                            }
                            if(!affiliation){
                                return res.status(404).send("Unable to fetch affiliation that the staff is apart of");
                            }
                            if(affiliation.staff_ids.toString().includes(req.userData.userID)){
                                delete staff.username;
                                delete staff.salt;
                                delete staff.saltedHash;
                                return res.status(200).send(staff);
                            }else{
                                return res.status(401).send("You are not apart of the same affiliation as this staff account")
                            }
                        })
                    }
                }
            })
        }
        else {
            res.status(401).json({ error: 'Unauthorized' });
        }
    })
    .put(checkAuth,function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.affiliation_id;
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.group_ids;

        if (req.userData.user_type === 'System' || (req.userData.user_type ==='Staff' && req.userData.userID===req.params.staffID)) {
            StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}).select('-_id -salt -saltedHash')
            .then(staff => {
                res.status(200).json({
                    message: 'Staff ID: ' + req.params.staffID + ' updated successfully.',
                    staff: staff
                });
            })
            .catch(err => {
                res.status(500).json({ error: err });
            });
        } else if (req.userData.user_type === 'Admin') {
            // Check whether the admin is in the affiliation
            AffiliationDB.findOne({admin_id: req.userData.userID})
            .then(affiliation => {
                if (!affiliation) {
                    res.status(401).json({ error: 'Unauthorized' });
                }
                // Get the staff
                if (affiliation.staff_ids.toString().includes(req.params.staffID)) {
                    StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}).select('-_id -salt -saltedHash')
                    .then(staff => {
                        res.status(200).json({
                            message: 'Staff ID: ' + req.params.staffID + ' updated successfully.',
                            staff: staff
                        });
                    })
                    .catch(err => {
                        res.status(500).json({ error: err });
                    });
                } else {
                    res.status(401).json({ error: 'Unauthorized' });
                }
            })
            .catch(err => {
                res.status(500).json({ error: err });
            });
        } else {
            res.status(401).json({ error: 'Unauthorized' });
        }
    })
    .delete(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System') {
            StaffDB.findByIdAndDelete(req.params.staffID).exec()
            .then(staff => {
                if (!staff) {
                    res.status(404).json({ error: 'Staff ID: ' + req.params.staffID + ' not found.' });
                } else {
                    let res_groups = [];
                    if (staff.group_ids.length > 0) {
                        // Delelte this staff from the group
                        pullStaffFromGroups(0, staff._id, staff.group_ids, res_groups, function() {
                            AffiliationDB.findByIdAndUpdate(staff.affiliation_id, {$pull: {staff_ids: staff._id}}).exec()
                            .then(affiliation => {
                                res.status(200).json({
                                    message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.',
                                    groups: res_groups,
                                    affiliation: 'Staff ID: ' + staff._id + ' deleted from Group ID: ' + affiliation._id + ' successfully.'
                                });
                            })
                            .catch(err => {
                                res.status(500).json({ error: err });
                            });
                        });
                    }
                }
            })
            .catch(err => {
                res.status(500).json({ error: err });
            });
        } else if ( req.userData.user_type === 'Admin'){
            AffiliationDB.findOne({admin_id: req.userData.userID}).exec()
            .then(affiliation => {
                if (!affiliation) {
                    res.status(401).json({ error: 'Unauthorized' });
                }
                if (affiliation.staff_ids.toString().includes(req.params.staffID)) {
                    StaffDB.findByIdAndRemove(req.params.staffID).exec()
                    .then(staff => {
                        if (!staff) {
                            res.status(404).json({ error: 'Staff ID: ' + req.params.staffID + ' not found.' });
                        } else {
                            let res_groups = [];
                            // if (staff.group_ids.length > 0) {
                                // Delelte this staff from the group
                                pullStaffFromGroups(0, staff._id, staff.group_ids, res_groups, function() {
                                    AffiliationDB.findByIdAndUpdate(staff.affiliation_id, {$pull: {staff_ids: staff._id}}).exec()
                                    .then(affiliation => {
                                        res.status(200).json({
                                            message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.',
                                            groups: res_groups,
                                            affiliation: 'Staff ID: ' + staff._id + ' deleted from Group ID: ' + affiliation._id + ' successfully.'
                                        });
                                    })
                                    .catch(err => {
                                        res.status(500).json({ error: err });
                                    });
                                });
                            // } else {
                            //     AffiliationDB.findByIdAndUpdate(staff.affiliation_id, {$pull: {staff_ids: staff._id}}).exec()
                            //     .then(affiliation => {
                            //         res.status(200).json({
                            //             message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.',
                            //             groups: res_groups,
                            //             affiliation: 'Staff ID: ' + staff._id + ' deleted from Group ID: ' + affiliation._id + ' successfully.'
                            //         });
                            //     })
                            //     .catch(err => {
                            //         res.status(500).json({ error: err });
                            //     });
                            // }
                        }
                    })
                    .catch(err => {
                        res.status(500).json({ error: err });
                    });
                } else {
                    res.status(401).json({ error: 'Unauthorized' });
                }
            })
            .catch(err => {
                res.status(500).json({ error: err });
            });
        } else {
            res.status(401).json({ error: 'Unauthorized' });
        }
    })
    // non detailed get of specific user
    // .get(function(req, res) {
    //     if(req.userData.user_type==='System'){
    //         StaffDB.findById(req.params.staffID, function(err, staff) {
    //             if (err) {
    //                 return res.status(500).send(err);
    //             }
    //             staff = deleteSaltAndHash(staff);
    //             staff = deleteSensitiveInformation(staff);
    //             return res.status(200).send(staff);
    //         })
    //     } else if (req.userData.user_type==='Admin'){
    //         AffiliationDB.findOne({admin_id: req.userData.userID},function(err, affiliation){
    //             if (err) {
    //                 return res.status(500).send(err);
    //             }
    //             if (!affiliation) {
    //                 return res.status(404).send('Unable to find affiliationed linked with your admin account');
    //             }
    //             if (affiliation.staff_ids.toString().includes(req.params.staffID)) {
    //                 StaffDB.findById(req.params.staffID,function(err,staff){
    //                     if(err){
    //                         return res.status(500).send('Unable to fetch staff');
    //                     }
    //                     staff=deleteSaltAndHash(staff);
    //                     return res.status(200).send(staff);
    //                 })
    //             }else{
    //                 return res.status(401).send('Unauthorized');
    //             }
    //         })
    //     } else if (req.userData.user_type==='Staff' && req.userData.userID===req.params.staffID){
    //         StaffDB.findById(req.params.staffID, function(err, staff) {
    //             if (err) {
    //                 return res.status(500).send(err);
    //             }
    //             staff = deleteSaltAndHash(staff);
    //             staff = deleteSensitiveInformation(staff);
    //             return res.status(200).send(staff);
    //         })
    //     }else{
    //         return res.status(401).send('Unauthorized');
    //     }

    // })
    // .put(function(req, res) {
    //     // Prevent req.body to change senstive information
    //     delete req.body.affiliation_id;
    //     delete req.body.username;
    //     delete req.body.password;
    //     delete req.body.subscription_status;
    //     delete req.body.group_ids;
    //   if(req.userData.user_type==='System'){
    //     StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}, function(err, staff) {
    //         if (err) {
    //             return res.status(500).send(err);
    //         }
    //         staff = deleteSaltAndHash(staff);
    //         return res.status(200).send(staff);
    //     })
    //   }else if(req.userData.user_type==='Admin'){
    //         AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
    //             if(err){
    //                 return res.status(500).send(err);
    //             }
    //             if(!affiliation){
    //                 return res.status(404).send('Unable to find affiliationed linked with your admin account');
    //             }
    //             if(affiliation.staff_ids.toString().includes(req.params.staffID)){
    //                 StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}, function(err, staff) {
    //                     if (err) {
    //                         return res.status(500).send(err);
    //                     }
    //                     staff = deleteSaltAndHash(staff);
    //                     return res.status(200).send(staff);
    //                 })
    //             }else{
    //                 return res.status(401).send('Unauthorized');
    //             }
    //         })
    //   }else if(req.userData.user_type==='Staff' &&req.userData.userID===req.params.staffID){
    //     StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}, function(err, staff) {
    //         if (err) {
    //             return res.status(500).send(err);
    //         }
    //         staff = deleteSaltAndHash(staff);
    //         return res.status(200).send(staff);
    //     })
    //   }else{
    //     return res.status(401).send("Unauthorized");
    //   }
       
    // })
    // .delete(function(req, res) {
    //   if(req.userData.user_type==='System'){
    //     StaffDB.findByIdAndDelete(req.params.staffID, function(err, staff) {
    //         if (err) {
    //             return res.status(500).send('There was a problem deleting the staff,' + req.params.staffID + '.');
    //         }
    //         staff = deleteSaltAndHash(staff);
    //         // Update affiliation list of staff
    //         AffiliationDB.findById(staff.affiliation_id,function(err,affiliation){
    //             if(err){
    //                 return res.status(500).send(err);
    //             }
    //             affiliation.staff_ids.find(function(eachStaff,index){
    //                 if(eachStaff==req.params.staffID){
    //                     affiliation.staff_ids.splice(index,1);
    //                 }
    //             })
    //             affiliation.save(function(err,updAff){
    //                 if(err){
    //                     return res.status(500).send(err);
    //                 }
    //                 return res.status(200).send('Staff: '+ req.params.staffID + ' was deleted.');
    //             })
    //         })
    //     })
    //   }else if( req.userData.user_type==='Admin'){
    //     AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
    //         if(err){
    //             return res.status(500).send(err);
    //         }
    //         if(!affiliation){
    //             return res.status(404).send('Unable to find affiliationed linked with your admin account');
    //         }
    //         if(affiliation.staff_ids.toString().includes(req.params.staffID)){
    //             StaffDB.findByIdAndDelete(req.params.staffID, function(err, staff) {
    //                 if (err) {
    //                     return res.status(500).send('There was a problem deleting the staff,' + req.params.staffID + '.');
    //                 }
    //                 // Update affilliation list of staff
    //                 affiliation.staff_ids.find(function(eachStaff,index){
    //                     if(eachStaff==req.params.staffID){
    //                         affiliation.staff_ids.splice(index,1);
    //                     }
    //                 })
    //                 affiliation.save(function(err,updAff){
    //                     if(err){
    //                         return res.status(500).send(err);
    //                     }
    //                     return res.status(200).send('Staff: '+ req.params.staffID + ' was deleted.');
    //                 })
    //             })
    //         }else{
    //             return res.status(401).send('Unauthorized');
    //         }
    //     })
    //   }else{
    //     return res.status(401).send("Unauthorized");
    //   }
        
    // })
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

router.post('/signup',checkAuth, function(req, res) {
    console.log(req.body);

    // Add this staff to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    } 
    if (req.userData.user_type==='System'){
        if(!affiliation_id){
            return res.status(404).send("Missing affiliation id in request")
        }
        newUser = encryptUserPassword(req.body.username, req.body.password);
        
        StaffDB.create({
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
            photo:[], //leave empty for now
            group_ids:req.body.group_ids||[],
            affiliation_id: req.body.affiliation_id || null,
            subscription_status: true
        },
        function (err, staff) {
            let res_body = {
                staff:[],
                group:[],
                affiliation:[],
                Error:{
                    staff:[]
                }
            };
            if (err) {
                console.log(err);
                res_body['Error']['staff'] = err;
                return res.status(500).json(res_body);
            }
            if (!req.body.group_ids) {
                //Update affiliation staff list
                AffiliationDB.findByIdAndUpdate(req.body.affiliation_id, {$push: {staff_ids: staff._id}}, function(err, affiliation) {
                    if(err){
                        res_body['affiliation'] = err;
                        // return res.status(500).json(res_body);
                        // console.log(err)
                    }if(!affiliation){
                        res_body['affiliation'] = 'Unable to find affiliation to update';
                        // console.log('Unable to find affiliation to update')

                    }
                    staff=deleteSaltAndHash(staff);
                    res_body['staff'] = staff;
                    // return res.status(200).send(staff);
                    return res.status(200).json(res_body);
                })
                staff = deleteSaltAndHash(staff);
                res_body['staff'] = staff;
                return res.status(200).json(res_body);
            }
            // If req.body.group_ids is only 1 length long, then it is a string
            if (typeof req.body.group_ids === "string") {
                GroupDB.findByIdAndUpdate(req.body.group_ids, { $push: {staff_ids: staff._id}}, function (err, group) {
                    if (err) {
                        res_body['group'] = err;
                        // return res.status(500).json(res_body);
                        // console.log('Error updating staff to the group.');
                    }
                    //Update affiliation staff list
                    AffiliationDB.findByIdAndUpdate(req.body.affiliation_id, {$push: {staff_ids: staff._id}}, function(err, affiliation) {
                        if(err){
                            res_body['affiliation'] = err;
                            // return res.status(500).json(res_body);
                            // console.log(err)
                        }if(!affiliation){
                            res_body['affiliation'] = 'Unable to find affiliation to update';
                            // console.log('Unable to find affiliation to update')

                        }
                        staff=deleteSaltAndHash(staff);
                        res_body['staff'] = staff;
                        // return res.status(200).send(staff);
                        return res.status(200).json(res_body);
                    })
                    
                })
            } else {
                let groupAndErrors = [];
                pushResToGroups(0, staff._id, req.body.group_ids, groupAndErrors, function() {
                    console.log(groupAndErrors);
                    res_body['groups'] = groupAndErrors;
                    //Update affiliation staff list
                    AffiliationDB.findByIdAndUpdate(req.body.affiliation_id, {$push: {staff_ids: staff._id}}, function(err, affiliation) {
                        if(err){
                            res_body['Error']['affiliation'] = err;
                            // console.log(err)
                        }if(!affiliation){
                            res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                            // console.log('Unable to find affiliation to update')
                        }
                        staff=deleteSaltAndHash(staff);
                        res_body['staff'] = staff;

                        return res.status(200).json(res_body);
                    })
                })
            }
        });
    } else if (req.userData.user_type==='Admin'){
        //Create staff under affiliation of admin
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
        
                StaffDB.create({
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
                    photo:[], //leave empty for now
                    group_ids:req.body.group_ids||[],
                    affiliation_id: affiliation._id || null,
                    subscription_status:true
                },
                function (err, staff) {
                    let res_body = {
                        staff:[],
                        group:[],
                        affiliation:[],
                        Error:{
                            staff:[]
                        }
                    };
                    if (err) {
                        res_body['Error']['staff'] = err;
                        // console.log(err);
                        return res.status(500).json(res_body);
                    }
                    if (!req.body.group_ids) {
                        //Update affiliation staff list
                        affiliation.staff_ids.push(staff._id);
                        affiliation.save(function(err, affiliation){
                            if(err){
                                res_body['Error']['affiliation'] = err;
                                // console.log(err)
                            }if(!affiliation){
                                res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                                // console.log('Unable to find affiliation to update')
                            }
                            res_body['staff'] = deleteSaltAndHash(staff);
                            return res.status(200).json(res_body);
                        })
                        staff = deleteSaltAndHash(staff);
                        res_body['staff'] = staff;
                        return res.status(200).json(res_body);
                    }
                    // If req.body.group_ids is only 1 length long, then it is a string
                    if (typeof req.body.group_ids === "string") {
                        GroupDB.findByIdAndUpdate(req.body.group_ids, { $push: {staff_ids: staff._id}}, function (err, group) {
                            if (err) {
                                res_body['Error']['group'] = err;
                                // console.log('Error updating staff to the group.');
                            }
                            //Update affiliation staff list
                            affiliation.staff_ids.push(staff._id);
                            affiliation.save(function(err, affiliation){
                                if(err){
                                    res_body['Error']['affiliation'] = err;
                                    // console.log(err)
                                }if(!affiliation){
                                    res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                                    // console.log('Unable to find affiliation to update')
                                }
                                res_body['staff'] = deleteSaltAndHash(staff);
                                return res.status(200).json(res_body);
                            })
                        })
                    } else {
                        let groupAndErrors = [];
                        pushResToGroups(0, staff._id, req.body.group_ids, groupAndErrors, function() {
                            console.log(groupAndErrors);
                            //Update affiliation staff list
                            affiliation.staff_ids.push(staff._id);
                            affiliation.save(function(err,affiliation){
                                if(err){
                                    // console.log(err)
                                    res_body['Error']['affiliation'] = err;
                                }if(!affiliation){
                                    res_body['Error']['affiliation'] = 'Unable to find affiliation to update';
                                    // console.log('Unable to find affiliation to update')
                                }
                                staff=deleteSaltAndHash(staff);
                                return res.status(200).send(staff);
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

// router.post('/signup', function(req, res) {
//     if(req.userData.user_type==='Admin'){
//         AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
//             if(err){
//                 return res.status(500).send(err);
//             }else if(!affiliation){
//                 return res.status(404).send('Unable to fetch affiliation linked to your admin account');
//             }

//             // Add this staff to User Database
//             if (!req.body.username || !req.body.password) {
//                 return res.status(400).send('Bad Request');
//             }

//             newUser = encryptUserPassword(req.body.username, req.body.password);

//             if (req.body.group_name) {
//                 req.body.group_ids = [];
//                 // Find group(s) and add this staff to group(s)
//                 for (var i = 0; i < req.body.group_name.length; i++) {
//                     GroupDB.findOne({group_name: req.body.group_name[i]}, function(err, group) {
//                         if (err) {
//                             console.log('Group ' + req.body.group_name + ' was not found.');
//                             // return res.status(404).send('Group ' + req.body.group_name + ' was not found.');
//                         }
//                         // Verify that the group's affiliation in under this admin
//                         if(affiliation._id===group.affiliation_id) {
//                             req.body.group_ids.push(group._id);
//                         }else{
//                             return res.status(401).send('Unauthorized to edit this group');
//                         }
//                     })
//                 }

//                 StaffDB.create({
//                     username: newUser.username,
//                     salt: newUser.salt,
//                     saltedHash: newUser.saltedHash,
//                     first_name: req.body.first_name,
//                     middle_name: req.body.middle_name || '',
//                     last_name: req.body.last_name,
//                     birth_date:req.body.birth_date||'',
//                     age:req.body.age || -1,
//                     gender: req.body.gender || '',
//                     email: req.body.email || '',
//                     country:req.body.country || '',
//                     photo:req.body.photo || '',
//                     group_id: req.body.group_ids|| [],
//                     affiliation_id: affiliation._id || null,
//                     subscription_status:true
//                 },
//                 function (err, staff) {
//                     if (err) {
//                         console.log(err);
//                         return res.status(500).send('There was a problem adding the staff information to the database.');
//                     }
//                     // Update group staff_ids list
//                     for (var i = 0; i < req.body.group_ids.length; i++) {
//                         GroupDB.findOneAndUpdate({_id: req.body.group_ids[i]}, { $push: {staff_ids: staff._id}}, function(err, group) {
//                             if (err) {
//                                 console.log('Cannot add staffID: ' + staff._id + ' to group: ' + group.group_name);
//                                 // return res.status(500).send('Cannot add staffID: ' + staff._id + ' to group: ' + group.group_name);
//                             }
//                             // Verify that the group's affiliation in under this admin
//                             if(admin.affiliation_id===group.affiliation_id) {
//                                 req.body.group_ids.push(group._id);
//                             }else{
//                                 return res.status(401).send('Unauthorized to edit this group');
//                             }
//                         });

//                         /*StaffDB.findOneAndUpdate({_id: staff._id}, { $push: {group_ids: req.body.group_ids[i]}}, function(err, staffUpdate) {
//                             if (err) {
//                                 console.log(err);
//                                 return res.status(500).send('Cannot add groupID to staffID: ' + staff._id);
//                             }
//                         });*/
//                     }
//                     // Update Afffiliation Staff ids list
//                     affiliation.staff_ids.push(staff._id);
//                     staff.group_ids = req.body.group_ids;
//                     affiliation.save(function(err,updatedAffiliation){
//                         if(err){
//                             console.log(err)
//                             return res.status(500).send('Unable to update affiliation staff list');
//                         }
//                         return res.status(200).send(staff);
//                     })
//                 });
//             } else {
//                 StaffDB.create({
//                     username: newUser.username,
//                     salt: newUser.salt,
//                     saltedHash: newUser.saltedHash,
//                     first_name: req.body.first_name,
//                     middle_name: req.body.middle_name || '',
//                     last_name: req.body.last_name,
//                     birth_date:req.body.birth_date||'',
//                     age:req.body.age || -1,
//                     gender: req.body.gender || '',
//                     email: req.body.email || '',
//                     country:req.body.country || '',
//                     photo:req.body.photo || '',
//                     group_ids:[],
//                     affiliation_id: affiliation._id || null,
//                     subscription_status:true
//                 },
//                 function (err, staff) {
//                     if (err) {
//                         return res.status(500).send('There was a problem adding the staff information to the database.');
//                     }
//                     // Update Afffiliation Staff ids list
//                     affiliation.staff_ids.push(staff._id);
//                     staff.group_ids = req.body.group_ids;
//                     affiliation.save(function(err,updatedAffiliation){
//                         if(err){
//                             console.log(err)
//                             return res.status(500).send('Unable to update affiliation staff list');
//                         }
//                         return res.status(200).send(staff);
//                     })
//                 });
//             }
//                 })
 
//     }else{
//         return res.status(401).send("Unauthorized");
//     }
   
// })
router.post('/login', function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    StaffDB.findOne({username:req.body.username},function(err, user){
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
                    { /*email:user.username,*/ userId:user._id,user_type:StaffDB.modelName},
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
