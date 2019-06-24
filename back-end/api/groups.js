var express = require('express');
var router = express.Router();

var GroupDB = require('../models/group')
var StaffDB = require('../models/user_models/staff');
var ResidentDB = require('../models/user_models/resident');
var AffiliationDB = require('../models/affiliation')
const checkAuth = require('../middleware/check-auth')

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

function findAndPushAsyncLoop( s,r, staff_ids, resident_ids, push_group_id,res, callback ) {
        if( s < staff_ids.length ) {
             StaffDB.findOneAndUpdate({_id: staff_ids[s]}, { $push: {group_ids: push_group_id}}, function (err, user) {
                if (err) {
                    res.push(err);
                }
                else if(!user){
                    res.push(staff_ids[s] + ' not found!')
                }else{
                    res.push(user._id + 'updated groups successfully');
                }
                findAndPushAsyncLoop( s+1, r,staff_ids, resident_ids, push_group_id,res, callback );
            })
        } else if( r < resident_ids.length ) {
            ResidentDB.findOneAndUpdate({_id: resident_ids[r]}, { $push: {group_ids: push_group_id}}, function (err, user) {
                if (err) {
                    res.push(err);
                }
                else if(!user){
                    res.push(resident_ids[r] + ' not found!')
                }else{
                    res.push(user._id + 'updated groups successfully');
                }
                findAndPushAsyncLoop( s, r+1,staff_ids, resident_ids, push_group_id,res, callback );
            })
        } else {
            callback();
        }
}
function findAndPullAsyncLoop( s,r, staff_ids, resident_ids, push_group_id,res, callback ) {
    if( s < staff_ids.length ) {
         StaffDB.findOneAndUpdate({_id: staff_ids[s]}, { $pull: {group_ids: push_group_id}}, function (err, user) {
            if (err) {
                res.push(err);
            }
            else if(!user){
                res.push(staff_ids[s] + ' not found!')
            }else{
                res.push(user._id + 'updated groups successfully');
            }
            findAndPullAsyncLoop( s+1, r,staff_ids, resident_ids, push_group_id,res, callback );
        })
    } else if( r < resident_ids.length ) {
        ResidentDB.findOneAndUpdate({_id: resident_ids[r]}, { $pull: {group_ids: push_group_id}}, function (err, user) {
            if (err) {
                res.push(err);
            }
            else if(!user){
                res.push(resident_ids[r] + ' not found!')
            }else{
                res.push(user._id + 'updated groups successfully');
            }
            findAndPullAsyncLoop( s, r+1,staff_ids, resident_ids, push_group_id,res, callback );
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

function pushGroupIdAsyncLoop( i, WhichDB, push_group_id, the_ids, res, callback ) {
    if( i < the_ids.length ) {
        WhichDB.findOneAndUpdate({_id: the_ids[i]}, { $push: {group_ids: push_group_id}}, function (err, user) {
            if (err) {
                res.push('Cannot assign groupID: ' + push_group_id + ' to userID: ' + the_ids[i]);
            }else if(!user){
                res.push(the_ids[i] + ' not found!')
            }else{
                res.push( 'Assigned groupID: ' + push_group_id + ' to userID: ' + user._id);
            }
            asyncLoop( i+1, WhichDB, push_group_id, the_ids, res, callback );
        })
    } else {
        callback();
    }
}
// Routing
// PATH /api/groups
// router.post('/funstuff/fun',function(req,res){
//     // console.log(req.body.staff_ids[1]);
//     // for (var i = 0; i < req.body.staff_ids.length; i++) {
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
    // done for admin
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
                if (req.body.staff_ids && req.body.resident_ids) {
                    let allResAndErrors=[];
                    findAndPushAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,group._id, allResAndErrors,function(){
                        console.log(allResAndErrors);
                            //Update affliation
                        AffiliationDB.findByIdAndUpdate(group.affiliation_id,{$push:{group_ids:group._id}},function(err,affiliation){
                            if (err) {
                                allResAndErrors.push('Unable to update affiliation group ids');
                            }else{
                                allResAndErrors.push('Updated affiliation group ids succesfully');
                            }
                            return res.status(200).json({
                                allStaffAndErrors:allResAndErrors,
                                group: group
                            })
                        })
                    })
                    // for (var i = 0; i < req.body.staff_ids.length; i++) {
                    //     StaffDB.findOneAndUpdate({_id: req.body.staff_ids[i]}, { $push: {group_ids: group._id}}, function (err, user) {
                    //         if (err) {
                    //             return res.status(500).send('Cannot assign groupID: ' + group._id + ' to userID: ' + req.body.user_ids[i]);
                    //         }
                    //     })
                    // }
                }
                /* Update resident's groups array
                
                // if (req.body.resident_ids) {
                //     for (var i = 0; i < req.body.resident_ids.length; i++) {
                //         StaffDB.findOneAndUpdate({_id: req.body.resident_ids[i]}, { $push: {group_ids: group._id}}, function (err, staff) {
                //             if (err) {
                //                 return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                //             }
                //         })
                //     }
                // }
                // if(req.body.affiliation){
                //     //Update affliation
                //     AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$push:{group_ids:group._id}},function(err,affiliation){
                //         if (err) {
                //             return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                //         }
                //     })
                // }*/

            })
        }else if(req.userData.user_type==='Admin'){
            AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                // Verify if Admin is admin of affiliation to post group in 
                // if(!affiliation){
                //     return res.status(404).send('unable to find affiliation');
                // }

                GroupDB.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    staff_ids:req.body.staff_ids,
                    resident_ids:req.body.resident_ids,
                    affiliation_id: affiliation._id || null
                },
                function (err, group) {
                    if (err) {
                        return res.status(500).send(err);
                    }
                    let allResAndErrors=[];
                    findAndPushAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,group._id, allResAndErrors,function(){
                        console.log(allResAndErrors);
                        if(affiliation._id){
                            //Update affliation
                            AffiliationDB.findByIdAndUpdate(affiliation._id,{$push:{group_ids:group._id}},function(err,affiliation){
                                console.log('hi');
                                if (err) {
                                    allResAndErrors.push('Unable to update affiliation group ids');
                                }else{
                                    allResAndErrors.push('Updated affiliation group ids succesfully');
                                }
                                return res.status(200).json({
                                    allStaffAndErrors:allResAndErrors,
                                    group: group
                                })
                            })
                        }
                    })
                    //Update Staff group array
                    //     if (req.body.staff_ids) {
                    //         for (var i = 0; i < req.body.staff_ids.length; i++) {
                    //             StaffDB.findOneAndUpdate({_id: req.body.staff_ids[i]}, { $push: {group_ids: group._id}}, function (err, staff) {
                    //                 if (err) {
                    //                     return res.status(500).send('Cannot assign groupID: ' + group._id + ' to userID: ' + req.body.user_ids[i]);
                    //                 }
                    //             })
                    //         }
                    //     }
                    // // Update Resident group array
                    //     if (req.body.resident_ids) {
                    //         for (var i = 0; i < req.body.resident_ids.length; i++) {
                    //             ResidentDB.findOneAndUpdate({_id: req.body.resident_ids[i]}, { $push: {group_ids: group._id}}, function (err, resident) {
                    //                 if (err) {
                    //                     return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                    //                 }
                    //             })
                    //         }
                    //     }
                    // //Update affliation
                    // AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$push:{group_ids:group._id}},function(err,affiliation){
                    //     if (err) {
                    //         return res.status(500).send('Cannot assign groupID: ' + group._id + ' to residentID: ' + req.body.resident_ids[i]);
                    //     }
                    // })
                    // return res.status(200).send(group);
                })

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
            AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                if(!affiliation){
                    return res.status(404).send('Unable to fetch affiliation associated with your account')
                }
                //Verify if the Admin's affiliation is same as requested affiliation
                if(affiliation.group_ids.toString().includes(req.params.groupID)){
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
            GroupDB.findById(req.params.groupID),
                function (err, group) {
                    if (err) {
                        return res.status(500).send(err);
                    }
                    //Verify if the group's staff includes the Staff
                    if(group.staff_ids.toString().includes(req.userData.userID)){
                        return res.status(200).send(group);
                    }else{
                        return res.status(200).json({
                            message: 'Not within same group',
                            group_name: group.group_name
                        });
                    }
            }
        }else{
            return res.status(401).send('Unauthorized');
        }

    })
    .put(checkAuth,function(req, res) {
        delete req.body.affiliation_id;
        delete req.body.staff_ids;
        delete req.body.resident_ids;
        delete req.body._id;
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
    // done for admin
    .delete(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            // Delete Group
            GroupDB.findByIdAndRemove(req.params.groupID, function (err, group) {
                if (err) {
                    return res.status(500).send('There was a problem deleting the group,' + req.params.groupID + '.');
                }
                let allResAndErrors=[];
                findAndPullAsyncLoop(0,0,group.staff_ids, group.resident_ids,group._id, allResAndErrors,function(){
                    console.log(allResAndErrors);
                        //Update affliation
                    AffiliationDB.findByIdAndUpdate(group.affiliation_id,{$pull:{group_ids:group._id}},function(err,affiliation){
                        if (err) {
                            allResAndErrors.push('Unable to update affiliation group ids');
                        }else{
                            allResAndErrors.push('Updated affiliation group ids succesfully');
                        }
                        return res.status(200).json({
                            allStaffAndErrors:allResAndErrors,
                            group: group
                        })
                    })
                })
                // Update staff's group array
                // if (group.staff_ids) {
                //     for (var i = 0; i < group.staff_ids.length; i++) {
                //         StaffDB.findOneAndUpdate({_id: group.staff_ids[i]}, { $pull: {group_ids: group._id}}, function (err, staff) {
                //             if (err) {
                //                 return res.status(500).send('Cannot delete groupID: ' + group._id + ' from staffID: ' + staff._id);
                //             }
                //         })
                //     }
                // }
                // // Update resident's group array
                // if (group.resident_ids) {
                //     for (var i = 0; i < group.resident_ids.length; i++) {
                //         ResidentDB.findOneAndUpdate({_id: group.resident_ids[i]}, { $pull: {group_ids: group._id}}, function (err, resident) {
                //             if (err) {
                //                 return res.status(500).send('Cannot delete groupID: ' + group._id + ' from  residentID: ' + resident._id);
                //             }
                //         })
                //     }
                // }
                // //Update affliation
                // AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$pull:{group_ids:group._id}},function(err,affiliation){
                //     if (err) {
                //         return res.status(500).send('Cannot delete groupID: ' + group._id + ' to affiliationID: ' +affiliation._id);
                //     }
                // })
                // return res.status(200).send('Group: '+ req.params.groupID + ' was deleted.');
            });
        }else if(req.userData.user_type==='Admin'){
            AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                // Verify if the Admin's affiliation contains the group
                if(affiliation.group_ids.toString().includes(req.params.groupID)){
                    // Delete Group
                    GroupDB.findByIdAndRemove(req.params.groupID, function (err, group) {
                        if (err) {
                            return res.status(500).send('There was a problem deleting the group,' + req.params.groupID + '.');
                        }
                        if(!group){
                            return res.status(404).send("Unable to find groupID: " +  req.params.groupID);
                        }
                        let allResAndErrors=[];
                        findAndPullAsyncLoop(0,0,group.staff_ids, group.resident_ids,group._id, allResAndErrors,function(){
                            console.log(allResAndErrors);
                                //Update affliation
                            AffiliationDB.findByIdAndUpdate(group.affiliation_id,{$pull:{group_ids:group._id}},function(err,affiliation){
                                if (err) {
                                    allResAndErrors.push('Unable to update affiliation group ids');
                                }else{
                                    allResAndErrors.push('Updated affiliation group ids succesfully');
                                }
                                return res.status(200).json({
                                    allStaffAndErrors:allResAndErrors,
                                    group: group
                                })
                            })
                        })
                        // Update staff's group array
                        // if (group.staff_ids) {
                        //     for (var i = 0; i < group.staff_ids.length; i++) {
                        //         StaffDB.findOneAndUpdate({_id: group.staff_ids[i]}, { $pull: {group_ids: group._id}}, function (err, staff) {
                        //             if (err) {
                        //                 return res.status(500).send('Cannot delete groupID: ' + group._id + ' from staffID: ' + staff._id);
                        //             }
                        //         })
                        //     }
                        // }
                        // // Update resident's group array
                        // if (group.resident_ids) {
                        //     for (var i = 0; i < group.resident_ids.length; i++) {
                        //         ResidentDB.findOneAndUpdate({_id: group.resident_ids[i]}, { $pull: {group_ids: group._id}}, function (err, resident) {
                        //             if (err) {
                        //                 return res.status(500).send('Cannot delete groupID: ' + group._id + ' from  residentID: ' + resident._id);
                        //             }
                        //         })
                        //     }
                        // }
                        // //Update affliation
                        // AffiliationDB.findByIdAndUpdate(req.body.affiliation_id,{$pull:{group_ids:group._id}},function(err,affiliation){
                        //     if (err) {
                        //         return res.status(500).send('Cannot delete groupID: ' + group._id + ' to affiliationID: ' +affiliation._id);
                        //     }
                        // })
                        // return res.status(200).send('Group: '+ req.params.groupID + ' was deleted.');
                    });
                }else{
                    return res.status(404).send('Group not found');
                }
            })
        }else{
            return res.status(401).send('Unauthorized');
        }

    })
    .post(checkAuth,function(req,res){

    })
router.post('/:groupID/resident/:residentID',checkAuth,function(req,res){
    if(req.userData.user_type==='Admin'){
        AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(affiliation.group_ids.toString().includes(req.params.groupID)&&affiliation.resident_ids.toString().includes(req.params.residentID)){
                ResidentDB.findByIdAndUpdate(req.params.residentID, { $push: {group_ids: req.params.groupID}},function(err,resident){
                    if(err){
                        return res.status(500).send(err);
                    }
                    if(!resident){
                        return res.status(404).send("Unable to fetch resident");
                    }
                    if(!resident.group_ids.toString().includes(req.params.groupID)){
                        GroupDB.findByIdAndUpdate(req.params.groupID,{ $push: {resident_ids: req.params.residentID}},function(err,group){
                            if(err){
                                return res.status(500).send(err);
                            }
                            if(!group){
                                return res.status(404).send("Unable to fetch group");
                            }
                            return res.status(200).send("Successfully updated resident's groups and group's residents")
                        })
                    }else{
                        return res.status(404).send("This resident is already a part of this group");
                    }

                })
            }else{
                return res.status(401).send("Unauthorized")
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }
})
router.post('/:groupID/staff/:staffID',checkAuth,function(req,res){
    console.log('wtf')
    if(req.userData.user_type==='Admin'){
        AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            
            if(affiliation.group_ids.toString().includes(req.params.groupID)&&affiliation.staff_ids.toString().includes(req.params.staffID)){
                StaffDB.findById(req.params.staffID,function(err,staff){
                    if(err){
                        return res.status(500).send(err);
                    }
                    if(!staff){
                        return res.status(404).send("Unable to fetch staff");
                    }
                    if(!staff.group_ids.toString().includes(req.params.groupID)){
                        console.log('why')
                        staff.group_ids.push(req.params.groupID)
                        staff.save(function(err,updStaff){
                            if(err){
                                return res.status(500).send(err);
                            }
                            GroupDB.findByIdAndUpdate(req.params.groupID,{ $push: {staff_ids: req.params.staffID}},function(err,group){
                                if(err){
                                    return res.status(500).send(err);
                                }
                                if(!group){
                                    return res.status(404).send("Unable to fetch group");
                                }
                                return res.status(200).send("Successfully updated staff's groups and group's staffs")
                            })
                        })
                    }else{
                        console.log('wau')
                        return res.status(404).send("This staff is already a part of this group");
                    }

                })
            }else{
                return res.status(401).send("Unauthorized")
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }
})
router.delete('/:groupID/resident/:residentID',checkAuth,function(req,res){
    if(req.userData.user_type==='Admin'){
        AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(affiliation.group_ids.toString().includes(req.params.groupID)&&affiliation.resident_ids.toString().includes(req.params.residentID)){
                ResidentDB.findByIdAndUpdate(req.params.residentID, { $pull: {group_ids: req.params.groupID}},function(err,resident){
                    if(err){
                        return res.status(500).send(err);
                    }
                    if(!resident){
                        return res.status(404).send("Unable to fetch resident");
                    }
                    if(resident.group_ids.toString().includes(req.params.groupID)){
                        GroupDB.findByIdAndUpdate(req.params.groupID,{ $pull: {resident_ids: req.params.residentID}},function(err,group){
                            if(err){
                                return res.status(500).send(err);
                            }
                            if(!group){
                                return res.status(404).send("Unable to fetch group");
                            }
                            return res.status(200).send("Successfully updated resident's groups and group's residents")
                        })
                    }else{
                        return res.status(404).send("This resident is not apart of this group");
                    }

                })
            }else{
                return res.status(401).send("Unauthorized")
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }
})
router.delete('/:groupID/staff/:staffID',checkAuth,function(req,res){
    if(req.userData.user_type==='Admin'){
        AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(affiliation.group_ids.toString().includes(req.params.groupID)&&affiliation.staff_ids.toString().includes(req.params.staffID)){
                StaffDB.findByIdAndUpdate(req.params.staffID, { $pull: {group_ids: req.params.groupID}},function(err,staff){
                    if(err){
                        return res.status(500).send(err);
                    }
                    if(!staff){
                        return res.status(404).send("Unable to fetch staff");
                    }
                    if(staff.group_ids.toString().includes(req.params.groupID)){
                        GroupDB.findByIdAndUpdate(req.params.groupID,{ $pull: {staff_ids: req.params.staffID}},function(err,group){
                            if(err){
                                return res.status(500).send(err);
                            }
                            if(!group){
                                return res.status(404).send("Unable to fetch group");
                            }
                            return res.status(200).send("Successfully updated staff's groups and group's staffs")
                        })
                    }else{
                        return res.status(404).send("This staff is not apart of this group");
                    }

                })
            }else{
                return res.status(401).send("Unauthorized")
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }
})
module.exports = router;
