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
const LoginValidation = require("../request-schemas/accounts/login")
const {celebrate} =require('celebrate');

const helper = require('../functions/helper');
const login = require('../controllers/login')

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

router.get('/', checkAuth, async function(req, res) {
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        try {
            const staff = await StaffDB.find().select('-__v -_id -salt -saltedHash');
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff(s)'
                });
            }
            return res.status(200).json({
                success: true,
                staff: staff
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

router.route('/:staffID')
    .get(checkAuth,async function(req, res) {
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Staff' && req.userData.userID === req.params.staffID)) {
            try {    
                const staff = await StaffDB.findOne({_id: req.params.staffID}).select('-__v -_id -salt -saltedHash');
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch staff ID: ' +  req.params.staffID
                    });
                }
                return res.status(200).send({
                    success: true,
                    staff: staff
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {    
                // Verify if admin and staff belong to same affiliation
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                }
                if (!affiliation.staff_ids.toString().includes(req.params.staffID)) {
                    return res.status(401).json({
                        success: false,
                        error: "Unauthorized"
                    });
                }
                const staff = await StaffDB.findOne({_id: req.params.staffID}).select('-__v -_id -salt -saltedHash');
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch staff ID: ' +  req.params.staffID
                    });
                }
                return res.status(200).send({
                    success: true,
                    staff: staff
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staff') {
            try {    
                // Verify if other staff and staffID belong to same affiliation
                // Get staff
                const staff = await StaffDB.findOne({_id: req.params.staffID}).select('-__v -_id -salt -saltedHash');
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch staff ID: ' +  req.params.staffID
                    });
                }
                // Get affiliation  and check
                const affiliation = await AffiliationDB.findById(staff.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                }
                if (!affiliation.staff_ids.toString().includes(req.userData.userID) ){
                    return res.status(401).json({
                        success: false,
                        error:"You are not apart of the same affiliation as this staff account"
                    });
                }

                return res.status(200).send({
                    success: true,
                    staff: staff
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }
        else {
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
        delete req.body.group_ids;
        
        if (req.userData.user_type === 'System' || (req.userData.user_type ==='Staff' && req.userData.userID===req.params.staffID)) {
            try {
                const staff = await StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}).select('-_id -salt -saltedHash');
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update staff ID: ' + req.params.staffID
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'Staff ID: ' + req.params.staffID + ' updated successfully.',
                    staff: staff
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                // Check whether the admin is in the affiliation
                const affiliation = await AffiliationDB.findOne({admin_id: req.userData.userID});
                if (!affiliation) {
                    res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                // Get the staff
                if (affiliation.staff_ids.toString().includes(req.params.staffID)) {
                    const staff = await StaffDB.findByIdAndUpdate(req.params.staffID, req.body, {new: true}).select('-_id -salt -saltedHash');
                    if (!staff) {
                        return res.status(404).json({
                            success: false,
                            error: 'Unable to fetch and update staff ID: ' + req.params.staffID
                        });
                    }
                    return res.status(200).json({
                        success: true,
                        message: 'Staff ID: ' + req.params.staffID + ' updated successfully.',
                        staff: staff
                    });
                } else {
                    return res.status(401).json({
                        success: false,
                        error: 'This staff is not in the same affiliation'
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
    .delete(checkAuth, async function(req, res) {
        if (req.userData.user_type === 'System') {
            // Remove staff
            try {    
                const staff = await StaffDB.findOneAndRemove({ _id: req.params.staffID});
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and delete staffID: ' +  req.params.staffID
                    });
                }
                //Remove staff from affiliation's list of staffs
                const affiliation = await AffiliationDB.findByIdAndUpdate(staff.affiliation_id,{ $pull: {staff_ids: staff._id}});
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Affiliation's staff list was not updated"
                    });
                }
                // Remove staff from groups and linked account linking
                if (staff.group_ids.length > 0) {
                    // Update group's staff lists
                    await GroupDB.update(
                        { _id: { $in: staff.group_ids } },
                        { $pull: {staff_ids: staff._id} },
                        { multi: true }
                    )
                    return res.status(200).json({
                        success: true,
                        message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.'
                    });
                    // let res_groups = [];
                    // pullStaffFromGroups(0, staff._id, staff.group_ids, res_groups, function() {
                    //     return res.status(200).json({
                    //         success: true,
                    //         message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.',
                    //         groups: res_groups,
                    //         affiliation: 'Staff ID: ' + staff._id + ' deleted from Group ID: ' + affiliation._id + ' successfully.'
                    //     });
                    // });
                }else{
                    return res.status(200).json({
                        success: true,
                        message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.'
                    });
                }

            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if ( req.userData.user_type === 'Admin'){
            // Remove staff
            try {    
                // Verify if staff belonds to admin's affiliation
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if(!affiliation){
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                }
                if(!affiliation.staff_ids||!affiliation.staff_ids.toString().includes(req.params.staffID)){
                    return res.status(401).json({
                        success: false,
                        error:'Unauthorized'
                    });                
                }
                const staff = await StaffDB.findOneAndRemove({ _id: req.params.staffID});
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and delete staffID: ' +  req.params.staffID
                    });
                }
                //Remove staff from affiliation's list of staffs
                affiliation.staff_ids.forEach((_id, index) => {
                    if (_id.toString() == req.params.staffID) {
                        console.log(index)
                        affiliation.staff_ids.splice(index, 1);
                        console.log(affiliation.staff_ids);
                    }
                })
                await affiliation.save();
                // Remove staff from groups and linked account linking
                // Remove staff from groups and linked account linking
                if (staff.group_ids.length > 0) {
                    // Update group's staff lists
                    await GroupDB.update(
                        { _id: { $in: staff.group_ids } },
                        { $pull: {staff_ids: staff._id} },
                        { multi: true }
                    )
                    return res.status(200).json({
                        success: true,
                        message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.'
                    });
                    // let res_groups = [];
                    // pullStaffFromGroups(0, staff._id, staff.group_ids, res_groups, function() {
                    //     return res.status(200).json({
                    //         success: true,
                    //         message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.',
                    //         groups: res_groups,
                    //         affiliation: 'Staff ID: ' + staff._id + ' deleted from Group ID: ' + affiliation._id + ' successfully.'
                    //     });
                    // });
                }else{
                    return res.status(200).json({
                        success: true,
                        message: 'Staff ID: ' + req.params.staffID + ' deleted successfully.'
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

function pushStaffToGroup(g, staff_id, group_ids, res, callback) {
    console.log(group_ids.length);
    console.log(g < group_ids.length)
    if(g < group_ids.length) {
        GroupDB.findByIdAndUpdate(group_ids[g], { $push: {staff_ids: staff_id}}, function (err, group) {
           if (err) {
               res.groupErrorToAdd.push("Unable to push to groupID: "+ group_ids[g]);
           }
           else if(!group){
               res.groupErrorToAdd.push(group_ids[g] + ' not found!')
           }else{
               res.groupSuccessfullyAddedTo.push(group._id/*  + ' updated staff_ids successfully' */);
           }
           pushStaffToGroup(g+1, staff_id, group_ids, res, callback );
       })
   } else {
       callback();
   }
}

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

router.post('/signup', checkAuth, async function(req, res) {
    if (req.body.group_ids&& hasDuplicates(req.body.group_ids)) {
        return res.status(400).json({
            success: false,
            error:'Bad Request, group_ids have duplicates'
        });
    }
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }

    // Add this staff to User Database
    if (req.userData.user_type === 'System') {
        try {
            if (!req.body.affiliation_id) {
                return res.status(400).json({
                    success: false,
                    error: "Missing affiliation id in request"
                });
            }
            const affiliation = await AffiliationDB.findById(req.body.affiliation_id);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: "Unable to fetch affiliationID: " + req.body.affiliation_id}
                );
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
            const staff = await StaffDB.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                birth_date: new Date(req.body.birth_date),
                age:req.body.age || -1,
                gender: req.body.gender || '',
                email: req.body.email || '',
                country: req.body.country || '',
                photo:[], //leave empty for now
                group_ids: req.body.group_ids|| [],
                affiliation_id: /* req.body.affiliation_id || */ null,
                subscription_status:true,
            });

            // Update affiliation staff list
            affiliation.staff_ids.push(staff._id);
            await affiliation.save();
            staff.affiliation_id = affiliation._id;

            // If no groups
            if (!req.body.group_ids) {
                await staff.save();
                return res.status(201).json({
                    success: true,
                    message: 'Staff created successfully',
                    id: staff._id,
                    username: staff.username
                });
            }
            await GroupDB.update(
                { _id: { $in: req.body.group_ids } },
                { $push: {staff_ids: staff._id} },
                { multi: true }
            )
            await staff.save();
            return res.status(200).json({
                staff: {
                    id: staff._id,
                    username: staff.username
                }
            })

            // let groupAndErrors = {
            //     groupSuccessfullyAddedTo:[],
            //     groupErrorToAdd:[]
            // };
            // await pushStaffToGroup(0, staff._id, req.body.group_ids, groupAndErrors,async function() {
            //     groupSuccessfullyAddedTo.forEach((_id)=>{
            //         staff.group_ids.push(_id);
            //     })
            //     await staff.save();
            //     return res.status(500).json({
            //         groupAndErrors: groupAndErrors,
            //         staff: {
            //             id: staff._id,
            //             username: staff.username
            //         }
            //     })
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
                    error: "Unable to fetch affiliationID associated with your account"}
                );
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
            //Create staff under affiliation of admin
            let staff = await StaffDB.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                birth_date: new Date(req.body.birth_date),
                age:req.body.age || -1,
                gender: req.body.gender || '',
                email: req.body.email || '',
                country: req.body.country || '',
                photo:[], //leave empty for now
                group_ids: req.body.group_ids|| [],
                affiliation_id: /* req.body.affiliation_id || */ null,
                subscription_status:true,
            });
            console.log(staff);
            // Update affiliation staff list
            affiliation.staff_ids.push(staff._id);
            await affiliation.save();
            staff.affiliation_id = affiliation._id;

            // If no groups
            if (!req.body.group_ids) {
                await staff.save();
                return res.status(201).json({
                    success: true,
                    message: 'Staff created successfully',
                    id: staff._id,
                    username: staff.username
                });
            }
            await GroupDB.update(
                { _id: { $in: req.body.group_ids } },
                { $push: {staff_ids: staff._id} },
                { multi: true }
            )
            await staff.save();
            return res.status(200).json({
                staff: {
                    id: staff._id,
                    username: staff.username
                }
            })
            // let groupAndErrors = {
            //     groupSuccessfullyAddedTo:[],
            //     groupErrorToAdd:[]
            // };
            // await pushStaffToGroup(0, staff._id, req.body.group_ids, groupAndErrors,async function() {
            //     groupAndErrors.groupSuccessfullyAddedTo.forEach((_id)=>{
            //         staff.group_ids.push(_id);
            //     })
            //     await staff.save();
            //     // staff=deleteSaltAndHash(staff);
            //     return res.status(500).json({
            //         groupAndErrors: groupAndErrors,
            //         staff: {
            //             id: staff._id,
            //             username: staff.username
            //         }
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

router.post('/login', celebrate({body:LoginValidation.login}),  function(req, res) {
    login.login(req,res,StaffDB)
})

module.exports = router;