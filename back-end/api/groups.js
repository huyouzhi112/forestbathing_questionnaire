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
    .post(checkAuth,async function(req, res) {
        if(req.userData.user_type==='System'){
            try {    
                if (!req.body.staff_ids || !req.body.resident_ids) {
                    return res.status(400).send({err:'Missing staff_ids or resident_ids'})
                }
                const group = await GroupDB.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    staff_ids:req.body.staff_ids||[],
                    resident_ids:req.body.resident_ids||[],
                    affiliation_id: req.body.affiliation_id || null
                })
                const affiliation = await AffiliationDB.findByIdAndUpdate(group.affiliation_id,{$push:{group_ids:group._id}});
                if(!affiliation){
                    const err = new Error('Unable to fetch affiliationID: ' +  req.body.affiliation_id);
                    err.status = 404;
                    throw err;
                }
                //Create Group
                //Update staff's groups array
                let allResAndErrors=[];
                findAndPushAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,group._id, allResAndErrors,function(){
                    //Update affliation
                    return res.status(200).json({
                        allStaffAndErrors:allResAndErrors,
                        group: group
                    });
                });

            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }

        }else if(req.userData.user_type==='Admin'){

            try{
                if (!req.body.group_name) {
                    return res.status(400).send({err:'Missing group_name'});
                }
                if (!req.body.staff_ids || !req.body.resident_ids) {
                    return res.status(400).send({err:'Missing staff_ids or resident_ids'})
                }
                // Get admin's affiliation
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if(!affiliation){
                    const err = new Error('Unable to fetch affiliationID associated with your account.');
                    err.status = 404;
                    throw err;
                }
                // Create group
                const group = await GroupDB.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    staff_ids:req.body.staff_ids,
                    resident_ids:req.body.resident_ids,
                    affiliation_id: affiliation._id || null
                });
                // Update affiliation of the admin
                affiliation.group_ids.push(group._id);
                affiliation.save();
    
                // Update resident and staffs
                let allResAndErrors=[];
                findAndPushAsyncLoop(0,0,req.body.staff_ids, req.body.resident_ids,group._id, allResAndErrors,function(){
                    return res.status(200).json({
                        allStaffAndErrors:allResAndErrors,
                        group: group
                    })
                })

            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }
        }else{
            return res.status(401).send('Unauthorized');
        }

    })

router.route('/:groupID')
    //Get group
    .get(checkAuth, async function(req, res) {
        if(req.userData.user_type==='System'){
            try {  
                const group =  await GroupDB.findOne({_id: req.params.groupID});  
                if(!group){
                    const err = new Error('GroupID, ' + req.params.groupID + ' is not found.');
                    err.status = 404;
                    throw err;
                }
                return res.status(200).send(group);

            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }

        }else if(req.userData.user_type==='Admin'){
            try {  
                const group =  await GroupDB.findOne({_id: req.params.groupID});  
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if(!affiliation){
                    const err = new Error('Unable to fetch affiliation associated with your account');
                    err.status = 404;
                    throw err;
                }
                if(!group){
                    const err = new Error('GroupID, ' + req.params.groupID + ' is not found.');
                    err.status = 404;
                    throw err;
                }
                //Verify if the Admin's affiliation is same as requested affiliation
                if(affiliation.group_ids.toString().includes(req.params.groupID)){
                    return res.status(200).send(group);
                }else{
                    const err = new Error('Unable to find matching group within your affiliation');
                    err.status = 404;
                    throw err;
                }

            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }


        }else if(req.userData.user_type==='Staff'){
            try {
                const group = await GroupDB.findById(req.params.groupID);
                if(!group){
                    const err = new Error('GroupID, ' + req.params.groupID + ' is not found.');
                    err.status = 404;
                    throw err;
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
            } catch (err) {
                console.log(err);
                return res.status(err.status || 500).json({ err: err.message });
            }

        }else{
            return res.status(401).send('Unauthorized');
        }

    })
    .put(checkAuth,async function(req, res) {
        delete req.body.affiliation_id;
        delete req.body.staff_ids;
        delete req.body.resident_ids;
        delete req.body._id;
        if(req.userData.user_type==='System'){
            try {  
                const group = await GroupDB.findOneAndUpdate({_id: req.params.groupID}, req.body);
                if(!group){
                    const err = new Error('There was a problem updating the group,' + req.params.groupID + '.');
                    err.status = 404;
                    throw err;
                }
                return res.status(200).send(group);
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }
      
        }else if(req.userData.user_type==='Admin'){
            try {  
                //Verify if Admin's affiliation includes the Group that is requested for
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if(affiliation.group_ids.includes(req.params.groupID)){
                    return res.status(401).send('Unauthorized');
                }
                const group = await GroupDB.findOneAndUpdate({_id: req.params.groupID}, req.body);
                if(!group){
                    const err = new Error('There was a problem updating the group,' + req.params.groupID + '.');
                    err.status = 404;
                    throw err;
                }
                return res.status(200).json({group:group});
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }
        }else{
            return res.status(401).send('Unauthorized');
        }

    })
    .delete(checkAuth, async function(req, res) {
        if(req.userData.user_type==='System'){
            try {  
                const group = await GroupDB.findByIdAndRemove(req.params.groupID);
                if(!group){
                    const err = new Error('There was a problem deleting the group,' + req.params.groupID + '.');
                    err.status = 404;
                    throw err;
                }
                const affiliation = await AffiliationDB.findByIdAndUpdate(group.affiliation_id,{$pull:{group_ids:group._id}});
                if(!affiliation){
                    const err = new Error('Unable to fetch affiliation assocaited with this groupID');
                    err.status = 404;
                    throw err;
                }
                let allResAndErrors=[];
                findAndPullAsyncLoop(0,0,group.staff_ids, group.resident_ids,group._id, allResAndErrors,function(){
                    return res.status(200).json({
                        allStaffAndErrors:allResAndErrors,
                        group: group
                    })
                    
                })
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }
        }else if(req.userData.user_type==='Admin'){
            try {
                const group = await GroupDB.findById(req.params.groupID);
                if(!group){
                    const err = new Error('Unable to fetch groupID: ' + req.params.groupID + '.');
                    err.status = 404;
                    throw err;
                }  

                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if(!affiliation){
                    const err = new Error('Unable to fetch affiliation assocaited with your account');
                    err.status = 404;
                    throw err;
                }

                // Verify if the Admin's affiliation contains the group
                if(!affiliation.group_ids.toString().includes(req.params.groupID) || affiliation._id!=group.affiliation_id){
                    return res.status(401).send("Unauthorized")
                }

                let allResAndErrors=[];
                findAndPullAsyncLoop(0,0,group.staff_ids, group.resident_ids,group._id, allResAndErrors,function(){
                    return res.status(200).json({
                        allStaffAndErrors:allResAndErrors,
                        group: group
                })
                })
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }    
        }else{
            return res.status(401).send('Unauthorized');
        }

    })

router.put('/:groupID/residents/:residentID',checkAuth, async function(req,res){
    if(req.userData.user_type==='Admin'){
        try {    
            // Verify if the affiliation contains the group and resident ids
            const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
            if(!affiliation){
                const err = new Error('Unable to fetch affiliation associated with your account');
                err.status = 404;
                throw err;
            }
            if(!affiliation.group_ids.toString().includes(req.params.groupID)||!affiliation.resident_ids.toString().includes(req.params.residentID)){
                return res.status(401).send("Unauthorized");
            }
            // Ensure the resident isn't already apart of the group
            const resident = await ResidentDB.findById(req.params.residentID);
            if(resident.group_ids.toString().includes(req.params.groupID)){
                return res.status(500).send('This resident is already apart of this group');
            }
            const group = await GroupDB.findById(req.params.groupID);
            if(group.resident_ids.toString().includes(resident._id)){
                return res.status(500).send('This resident is already apart of this group');
            }
            // Update the resident and the group
            resident.group_ids.push(group._id);
            group.resident_ids.push(resident._id);
            await resident.save();
            await group.save();
            return res.status(200).send("Successfully updated resident's groups and group's residents")
        
        }catch(err){
            console.log(err);
            return res.status(err.status || 500).json({err:err.message});
        }
    }else{
        return res.status(401).send("Unauthorized");
    }
})
router.put('/:groupID/staffs/:staffID',checkAuth,async function(req,res){
    if(req.userData.user_type==='Admin'){
        try {    
            // Verify if the affiliation contains the group and staff ids
            const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
            if(!affiliation){
                const err = new Error('Unable to fetch affiliation associated with your account');
                err.status = 404;
                throw err;
            }
            if(!affiliation.group_ids.toString().includes(req.params.groupID)||!affiliation.staff_ids.toString().includes(req.params.staffID)){
                return res.status(401).send("Unauthorized");
            }
            // Ensure the staff isn't already apart of the group
            const staff = await StaffDB.findById(req.params.staffID);
            if(staff.group_ids.toString().includes(req.params.groupID)){
                return res.status(500).send('This staff is already apart of this group');
            }
            const group = await GroupDB.findById(req.params.groupID);
            if(group.staff_ids.toString().includes(staff._id)){
                return res.status(500).send('This staff is already apart of this group');
            }
            // Update the staff and the group
            staff.group_ids.push(group._id);
            group.staff_ids.push(staff._id);
            await staff.save();
            await group.save();
            return res.status(200).send("Successfully updated staff's groups and group's staffs")
        
        }catch(err){
            console.log(err);
            return res.status(err.status || 500).json({err:err.message});
        }
    }else{
        return res.status(401).send("Unauthorized");
    }
})
router.delete('/:groupID/residents/:residentID',checkAuth,async function(req,res){
    if(req.userData.user_type==='Admin'){
        const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
        if(!affiliation.group_ids.toString().includes(req.params.groupID)||!affiliation.resident_ids.toString().includes(req.params.residentID)){
            return res.status(401).send("Unauthorized");
        }
        const resident = await ResidentDB.findById(req.params.residentID);
        if(!resident.group_ids.toString().includes(req.params.groupID)){
            return res.status(500).send("Resident does not belong to this group");
        }
        const group = await GroupDB.findById(req.params.groupID);
        if(!group.resident_ids.toString().includes(req.params.residentID)){
            return res.status(500).send("Resident does not belong to this group");
        }
        resident.group_ids.forEach((grpID,index)=>{
            if(grpID==req.params.groupID){
                resident.group_ids.splice(index,1);
            }
        })
        group.resident_ids.forEach((resID,index)=>{
            if(resID==req.params.residentID){
                group.resident_ids.splice(index,1);
            }
        })
        await resident.save();
        await group.save();
        return res.status(200).send("Successfully updated resident's groups and group's residents");
    }else{
        return res.status(401).send("Unauthorized");
    }
})
router.delete('/:groupID/staffs/:staffID',checkAuth,async function(req,res){
    if(req.userData.user_type==='Admin'){
        const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
        if(!affiliation.group_ids.toString().includes(req.params.groupID)||!affiliation.staff_ids.toString().includes(req.params.staffID)){
            return res.status(401).send("Unauthorized");
        }
        const staff = await StaffDB.findById(req.params.staffID);
        if(!staff.group_ids.toString().includes(req.params.groupID)){
            return res.status(500).send("Staff does not belong to this group");
        }
        const group = await GroupDB.findById(req.params.groupID);
        if(!group.staff_ids.toString().includes(req.params.staffID)){
            return res.status(500).send("Staff does not belong to this group");
        }
        staff.group_ids.forEach((grpID,index)=>{
            if(grpID==req.params.groupID){
                staff.group_ids.splice(index,1);
            }
        })
        group.staff_ids.forEach((stfID,index)=>{
            if(stfID==req.params.staffID){
                group.staff_ids.splice(index,1);
            }
        })
        await staff.save();
        await group.save();
        return res.status(200).send("Successfully updated staff's groups and group's staffs");
    }else{
        return res.status(401).send("Unauthorized");
    }
})
module.exports = router;
