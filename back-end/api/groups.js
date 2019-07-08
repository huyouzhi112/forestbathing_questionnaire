const express = require('express');
const router = express.Router();

const GroupDB = require('../models/group')
const StaffDB = require('../models/user_models/staff');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation')
const checkAuth = require('../middleware/check-auth')
const PeddlerDB = require('../models/pedalexerciser');
const ExperientialDB = require('../models/experientialcentivizer');
const CognitiveDB = require('../models/cognitivecentivizer');
// Connect to database

// function asyncLoop( i, staff_ids, res, callback ) {
//     if( i < staff_ids.length ) {
//         StaffDB.findOne({_id: staff_ids[i]}, function (err, user) {
//             if (err) {
//                 res.push(err);
//             }
//             else if(!user){
//                 res.push(staff_ids[i] + ' not found!')
//             }else{
//                 res.push(user);
//             }
//             asyncLoop( i+1, staff_ids, res, callback );
//         })
//     } else {
//         callback();
//     }
// }

function findAndPushAsyncLoop(s, r, staff_ids, resident_ids, push_group_id, res, callback) {
    if (s < staff_ids.length) {
        StaffDB.findOneAndUpdate({ _id: staff_ids[s] }, { $push: { group_ids: push_group_id } }, function (err, user) {
            if (err) {
                res.push(err);
            }
            else if (!user) {
                res.push(staff_ids[s] + ' not found!')
            } else {
                res.push(user._id + 'updated groups successfully');
            }
            findAndPushAsyncLoop(s + 1, r, staff_ids, resident_ids, push_group_id, res, callback);
        })
    } else if (r < resident_ids.length) {
        ResidentDB.findOneAndUpdate({ _id: resident_ids[r] }, { $push: { group_ids: push_group_id } }, function (err, user) {
            if (err) {
                res.push(err);
            }
            else if (!user) {
                res.push(resident_ids[r] + ' not found!')
            } else {
                res.push(user._id + 'updated groups successfully');
            }
            findAndPushAsyncLoop(s, r + 1, staff_ids, resident_ids, push_group_id, res, callback);
        })
    } else {
        callback();
    }
}
function findAndPullAsyncLoop(s, r, staff_ids, resident_ids, push_group_id, res, callback) {
    if (s < staff_ids.length) {
        StaffDB.findOneAndUpdate({ _id: staff_ids[s] }, { $pull: { group_ids: push_group_id } }, function (err, user) {
            if (err) {
                res.push(err);
            }
            else if (!user) {
                res.push(staff_ids[s] + ' not found!')
            } else {
                res.push(user._id + ' updated groups successfully');
            }
            findAndPullAsyncLoop(s + 1, r, staff_ids, resident_ids, push_group_id, res, callback);
        })
    } else if (r < resident_ids.length) {
        ResidentDB.findOneAndUpdate({ _id: resident_ids[r] }, { $pull: { group_ids: push_group_id } }, function (err, user) {
            if (err) {
                res.push(err);
            }
            else if (!user) {
                res.push(resident_ids[r] + ' not found!')
            } else {
                res.push(user._id + ' updated groups successfully');
            }
            findAndPullAsyncLoop(s, r + 1, staff_ids, resident_ids, push_group_id, res, callback);
        })
    } else {
        callback();
    }
}
//working
// function findAsyncLoop( i, db_count, WhichDB, the_ids, res, callback ) {
//     if(db_count<WhichDB.length){
//         if( i < the_ids.length ) {
//             WhichDB[db_count].findOne({_id: the_ids[i]}, function (err, user) {
//                 if (err) {
//                     res.push(err);
//                 }
//                 else if(!user){
//                     res.push(the_ids[i] + ' not found!')
//                 }else{
//                     res.push(user);
//                 }
//                 findAsyncLoop( i+1, db_count, WhichDB,the_ids, res, callback );
//             })
//         } else {
//             findAsyncLoop( 0, db_count+1, WhichDB,the_ids, res, callback );
//         }
//     }else{
//         callback();
//     }

// }
// function findAsyncLoop( i, db_count, WhichDB, the_ids, res, callback ) {
//     if(db_count<WhichDB.length){
//         if( i < the_ids.length ) {
//             WhichDB.findOne({_id: the_ids[i]}, function (err, user) {
//                 if (err) {
//                     res.push(err);
//                 }
//                 else if(!user){
//                     res.push(the_ids[i] + ' not found!')
//                 }else{
//                     res.push(user);
//                 }
//                 asyncLoop( i+1, WhichDB,the_ids, res, callback );
//             })
//         } else {
//             db_count++;
//         }
//     }else{
//         callback();
//     }

// }

function pushGroupIdAsyncLoop(i, WhichDB, push_group_id, the_ids, res, callback) {
    if (i < the_ids.length) {
        WhichDB.findOneAndUpdate({ _id: the_ids[i] }, { $push: { group_ids: push_group_id } }, function (err, user) {
            if (err) {
                res.push('Cannot assign groupID: ' + push_group_id + ' to userID: ' + the_ids[i]);
            } else if (!user) {
                res.push(the_ids[i] + ' not found!')
            } else {
                res.push('Assigned groupID: ' + push_group_id + ' to userID: ' + user._id);
            }
            asyncLoop(i + 1, WhichDB, push_group_id, the_ids, res, callback);
        })
    } else {
        callback();
    }
}
// Routing
// PATH /api/groups
// router.post('/funstuff/fun',function(req,res){
//     // console.log(req.body.staff_ids[1]);
//     // for (const i = 0; i < req.body.staff_ids.length; i++) {
//     //     StaffDB.findOne({_id: req.body.staff_ids[i]}, function (err, user) {
//     //         if (err) {
//     //             return res.status(500).send(err);
//     //         }
//     //         if(!user){
//     //             return res.status(404).send(req.body.staff_ids[i] + ' not found!')
//     //         }
//     //         console.log(user);
//     //     })
//     // }
//     // return res.status(200).send('All found')
//     // Solution 1
//     // StaffDB.find({'_id':{$in:req.body.staff_ids}},function(err,staffs){
//     //     if(err){
//     //         return res.status(500).json({
//     //             'err':err
//     //         });
//     //     }
//     //     return res.status(200).send(staffs);
//     // })

//     // Solution 2
//     let allStaffAndErrors=[];
//     findAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,allStaffAndErrors,function(){
//         console.log(allStaffAndErrors);
//         return res.status(200).send(allStaffAndErrors)
//     })

// })
// try {    
//     const err = new Error('Unable to fetch affiliationID: ' +  req.body.affiliation_id);
//     err.status = 404;
//     throw err;
// }catch(err){
//     console.log(err);
//     return res.status(err.status || 500).json({err:err.message});
// }

router.route('/')
    // Get all groups
    .get(async function (req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const group = await GroupDB.find();
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch group(s)'
                    });
                }
                return res.status(200).json({
                    success: true,
                    group: group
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
    // Create a group in an affiliation
    .post(async function (req, res) {
        if (!req.body.group_name) {
            return res.status(400).json({
                success: false,
                error: 'Missing group_name'
            });
        }
        if (!req.body.staff_ids || !req.body.resident_ids) {
            return res.status(400).json({
                success: false,
                error: 'Missing staff_ids or resident_ids'
            });
        }
/*         if (req.userData.user_type === 'System') {
            try {    
                const group = await GroupDB.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    staff_ids:req.body.staff_ids||[],
                    resident_ids:req.body.resident_ids||[],
                    affiliation_id: req.body.affiliation_id || null
                });
                const affiliation = await AffiliationDB.findByIdAndUpdate(group.affiliation_id, {$push:{group_ids:group._id}});
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch affiliation ID: ' +  req.body.affiliation_id
                    });
                }
                //Create Group
                //Update staff's groups array
                let allResAndErrors = [];
                findAndPushAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,group._id, allResAndErrors,function(){
                    //Update affliation
                    return res.status(201).json({
                        success: true,
                        message: 'Group created successfully',
                        message: allResAndErrors,
                        group: group
                    });
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else  */if (req.userData.user_type === 'Admin') {
            try {
                // Get admin's affiliation
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                // Check if resident and staff are within affiliation 
                let verified = true;
                req.body.staff_ids.forEach((id, index) => {
                    if (!affiliation.staff_ids.toString().includes(id)) {
                        verified = false;
                    }
                })
                req.body.resident_ids.forEach((id, index) => {
                    if (!affiliation.resident_ids.toString().includes(id)) {
                        verified = false;
                    }
                })
                if (!verified) {
                    return res.status(401).json({ err: "You are not authenticated to create this group" });
                }

                // Create group
                const group = await GroupDB.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    staff_ids: req.body.staff_ids,
                    resident_ids: req.body.resident_ids,
                    affiliation_id: affiliation._id || null
                });
                // Update affiliation of the admin
                affiliation.group_ids.push(group._id);
                affiliation.save();

                // Update resident and staffs

                // let allResAndErrors=[];
                // findAndPushAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,group._id, allResAndErrors,function(){
                //     return res.status(200).json({
                //         success: true,
                //         message: 'Group created successfully',
                //         message: allResAndErrors,
                //         group: group
                //     });
                // })
                console.log(req.body)
                await ResidentDB.update(
                    { _id: { $in: req.body.resident_ids } },
                    { $push: { group_ids: group._id } },
                    { multi: true }
                )
                await StaffDB.update(
                    { _id: { $in: req.body.staff_ids } },
                    { $push: { group_ids: group._id } },
                    { multi: true }
                )
                // Update sessions 
                await PeddlerDB.update(
                    { user_id: { $in: req.body.resident_ids } },
                    { $push: { group_ids: group._id } },
                    { multi: true }
                )
                await ExperientialDB.update(
                    { user_id: { $in: req.body.resident_ids } },
                    { $push: { group_ids: group._id } },
                    { multi: true }
                )
                await CognitiveDB.update(
                    { user_id: { $in: req.body.resident_ids } },
                    { $push: { group_ids: group._id } },
                    { multi: true }
                )
                return res.status(201).json({ message: "Group Created Successfully" })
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

router.route('/:groupID')
    //Get group
    .get(async function (req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const group = await GroupDB.findOne({ _id: req.params.groupID });
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch group ID: ' + req.params.groupID
                    });
                }
                return res.status(200).json({
                    success: true,
                    group: group
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const group = await GroupDB.findOne({ _id: req.params.groupID });
                // Verify if the Admin's affiliation is same as requested affiliation
                if (!group || !affiliation.group_ids.toString().includes(req.params.groupID)) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch group ID: ' + req.params.groupID
                    });
                }
                return res.status(200).json({
                    success: true,
                    group: group
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staff') {
            try {
                const group = await GroupDB.findById(req.params.groupID);
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch group ID: ' + req.params.groupID
                    });
                }
                // Verify if the group's staff includes the Staff
                if (group.staff_ids.toString().includes(req.userData.userID)) {
                    return res.status(200).json({
                        success: true,
                        group: group
                    });
                } else {
                    return res.status(200).json({
                        message: 'Not within same group',
                        group_name: group.group_name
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
    .put(async function (req, res) {
        delete req.body.affiliation_id;
        delete req.body.staff_ids;
        delete req.body.resident_ids;
        delete req.body._id;

        if (req.userData.user_type === 'System') {
            try {
                const group = await GroupDB.findByIdAndUpdate(req.params.groupID, req.body, { new: true });
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update group ID: ' + req.params.groupID
                    });
                }
                return res.status(200).json({
                    success: true,
                    group: group
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                // Verify if Admin's affiliation includes the Group that is requested for
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch the affiliation associated with your account'
                    });
                }
                if (!affiliation.group_ids.toString().includes(req.params.groupID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const group = await GroupDB.findByIdAndUpdate(req.params.groupID, req.body, { new: true });
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update group ID: ' + req.params.groupID
                    });
                }
                return res.status(200).json({
                    success: true,
                    group: group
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
    .delete(async function (req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const group = await GroupDB.findByIdAndRemove(req.params.groupID);
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and delete group ID: ' + req.params.groupID
                    });
                }
                const affiliation = await AffiliationDB.findByIdAndUpdate(group.affiliation_id, { $pull: { group_ids: group._id } }, { new: true });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and delete group ID: ' + req.params.groupID + ' from affiliation assocaited with'
                    })
                }
                // let allResAndErrors = [];
                // findAndPullAsyncLoop(0,0,group.staff_ids, group.resident_ids,group._id, allResAndErrors,function(){
                //     return res.status(200).json({
                //         success: true,
                //         message: allResAndErrors,
                //         group: group
                //     });
                // })
                await ResidentDB.update(
                    { _id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                await StaffDB.update(
                    { _id: { $in: group.staff_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                // Update sessions 
                await PeddlerDB.update(
                    { user_id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                await ExperientialDB.update(
                    { user_id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                await CognitiveDB.update(
                    { user_id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                return res.status(200).json({ message: "Group Deleted Successfully" })

            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });

                // Verify if the Admin's affiliation contains the group
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch the affiliation associated with your account'
                    });
                }
                if (!affiliation.group_ids.toString().includes(req.params.groupID)/*  || affiliation._id !=group.affiliation_id */) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const group = await GroupDB.findByIdAndRemove(req.params.groupID);
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and delete group ID: ' + req.params.groupID
                    });
                }
                affiliation.group_ids.forEach((id, index) => {
                    if (id.toString() == req.params.groupID) {
                        affiliation.group_ids.splice(index, 1);
                    }
                })
                await affiliation.save();
                // let allResAndErrors = [];
                // findAndPullAsyncLoop(0,0,group.staff_ids, group.resident_ids,group._id, allResAndErrors,function(){
                //     return res.status(200).json({
                //         success: true,
                //         message: allResAndErrors,
                //         group: group
                //     });
                // })
                await ResidentDB.update(
                    { _id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                await StaffDB.update(
                    { _id: { $in: group.staff_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                // Update sessions 
                await PeddlerDB.update(
                    { user_id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                await ExperientialDB.update(
                    { user_id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                await CognitiveDB.update(
                    { user_id: { $in: group.resident_ids } },
                    { $pull: { group_ids: group._id } },
                    { multi: true }
                )
                return res.status(200).json({ message: "Group Deleted Successfully" })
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

router.put('/:groupID/residents/:residentID', async function (req, res) {
    if (req.userData.user_type === 'Admin') {
        try {
            // Verify if the affiliation contains the group and resident ids
            const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch the affiliation associated with your account'
                });
            }
            if (!affiliation.group_ids.toString().includes(req.params.groupID) || !affiliation.resident_ids.toString().includes(req.params.residentID)) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            // Ensure the resident isn't already apart of the group
            const resident = await ResidentDB.findById(req.params.residentID);
            const group = await GroupDB.findById(req.params.groupID);

            if (resident.group_ids.toString().includes(req.params.groupID) && group.resident_ids.toString().includes(resident._id)) {
                return res.status(500).json({
                    success: false,
                    message: 'This resident is already apart of this group'
                });
            }
            // Update the resident and the group
            resident.group_ids.push(group._id);
            group.resident_ids.push(resident._id);
            await resident.save();
            await group.save();

            // Update session's group ids
            await PeddlerDB.update(
                { user_id: resident._id },
                { $push: { group_ids: group._id } },
                { multi: true }
            )
            await ExperientialDB.update(
                { user_id: resident._id },
                { $push: { group_ids: group._id } },
                { multi: true }
            )
            await CognitiveDB.update(
                { user_id: resident._id },
                { $push: { group_ids: group._id } },
                { multi: true }
            )
            return res.status(200).json({
                success: true,
                message: "Successfully updated resident's groups and group's residents"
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

router.delete('/:groupID/residents/:residentID', async function (req, res) {
    if (req.userData.user_type === 'Admin') {
        try {
            const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch the affiliation associated with your account'
                });
            }
            if (!affiliation.group_ids.toString().includes(req.params.groupID) || !affiliation.resident_ids.toString().includes(req.params.residentID)) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }

            const resident = await ResidentDB.findById(req.params.residentID);
            const group = await GroupDB.findById(req.params.groupID);

            if (!resident.group_ids.toString().includes(req.params.groupID) && !group.resident_ids.toString().includes(req.params.residentID)) {
                return res.status(500).json({
                    success: true,
                    message: "Resident does not belong to this group"
                });
            }

            resident.group_ids.forEach((grpID, index) => {
                if (grpID == req.params.groupID) {
                    resident.group_ids.splice(index, 1);
                }
            });

            group.resident_ids.forEach((resID, index) => {
                if (resID == req.params.residentID) {
                    group.resident_ids.splice(index, 1);
                }
            });
            console.log(group.resident_ids);
            await resident.save();
            await group.save();
            // Update session's group ids
            await PeddlerDB.update(
                { user_id: resident._id },
                { $pull: { group_ids: group._id } },
                { multi: true }
            )
            await ExperientialDB.update(
                { user_id: resident._id },
                { $pull: { group_ids: group._id } },
                { multi: true }
            )
            await CognitiveDB.update(
                { user_id: resident._id },
                { $pull: { group_ids: group._id } },
                { multi: true }
            )
            return res.status(200).json({
                success: true,
                message: "Successfully updated resident's groups and group's residents"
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

router.put('/:groupID/staffs/:staffID', async function (req, res) {
    if (req.userData.user_type === 'Admin') {
        try {
            // Verify if the affiliation contains the group and staff ids
            const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch the affiliation associated with your account'
                });
            }
            if (!affiliation.group_ids.toString().includes(req.params.groupID) || !affiliation.staff_ids.toString().includes(req.params.staffID)) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            // Ensure the staff isn't already apart of the group
            const staff = await StaffDB.findById(req.params.staffID);
            const group = await GroupDB.findById(req.params.groupID);

            if (staff.group_ids.toString().includes(req.params.groupID) && group.staff_ids.toString().includes(staff._id)) {
                return res.status(500).json({
                    success: false,
                    message: 'This staff is already apart of this group'
                });
            }
            // Update the staff and the group
            staff.group_ids.push(group._id);
            group.staff_ids.push(staff._id);
            await staff.save();
            await group.save();

            return res.status(200).json({
                success: true,
                message: "Successfully updated staff's groups and group's staffs"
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

router.delete('/:groupID/staffs/:staffID', async function (req, res) {
    if (req.userData.user_type === 'Admin') {
        try {
            // Verify if the affiliation contains the group and staff ids
            const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch the affiliation associated with your account'
                });
            }
            if (!affiliation.group_ids.toString().includes(req.params.groupID) || !affiliation.staff_ids.toString().includes(req.params.staffID)) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const staff = await StaffDB.findById(req.params.staffID);
            const group = await GroupDB.findById(req.params.groupID);
            if (!staff.group_ids.toString().includes(req.params.groupID) && !group.staff_ids.toString().includes(req.params.staffID)) {
                return res.status(500).json({
                    success: false,
                    message: 'Staff does not belong to this group'
                });
            }
            staff.group_ids.forEach((grpID, index) => {
                if (grpID == req.params.groupID) {
                    staff.group_ids.splice(index, 1);
                }
            });
            group.staff_ids.forEach((stfID, index) => {
                if (stfID == req.params.staffID) {
                    group.staff_ids.splice(index, 1);
                }
            });
            await staff.save();
            await group.save();

            return res.status(200).json({
                success: true,
                message: "Successfully updated staff's groups and group's staffs"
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

module.exports = router;