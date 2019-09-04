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
const RequestValidation = require('../request-schemas/groups/groups')
const {celebrate} =require('celebrate');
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
    .post(celebrate({
        body:RequestValidation.groups_POST_schema
    }),async function (req, res) {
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
                await AffiliationDB.findByIdAndUpdate(affiliation._id,{$push:{group_ids:group._id}})
                // affiliation.group_ids.push(group._id);
                // affiliation.save();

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
                return res.status(201).json({
                    success: true,
                    message: "Group Created Successfully",
                    id:group.id
                 })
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
        console.log(req.userData)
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
        } else if (req.userData.user_type === 'Resident') {
            try {
                const group = await GroupDB.findById(req.params.groupID);
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch group ID: ' + req.params.groupID
                    });
                }
                // Verify if the group's staff includes the Staff
                if (group.resident_ids.toString().includes(req.userData.userID)) {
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
            console.log('why me')
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }

    })
    .put(celebrate({
        body:RequestValidation.groups_PUT_groupID_schema
    }),async function (req, res) {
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
                    group: group,
                    message:'Group updated successfully',
                    id:group.id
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
                    group: group,
                    message:'Group updated successfully',
                    id:group.id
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
                return res.status(200).json({ success:true, message: "Group Deleted Successfully" })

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
                await AffiliationDB.findByIdAndUpdate(affiliation._id,{$pull:{group_ids:group._id}})

                // affiliation.group_ids.forEach((id, index) => {
                //     if (id.toString() == req.params.groupID) {
                //         affiliation.group_ids.splice(index, 1);
                //     }
                // })
                // await affiliation.save();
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
                return res.status(200).json({ success:true, message: "Group Deleted Successfully" })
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

router.put('/:groupID/residents/:residentID',celebrate({params:RequestValidation.groups_PUT_DELETE_ResidentID_Schema}), async function (req, res) {
    console.log(req.body);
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
                console.log('whyyu',affiliation.group_ids.toString().includes(req.params.groupID),affiliation.resident_ids.toString().includes(req.params.residentID))
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            // Ensure the resident isn't already apart of the group
            const resident = await ResidentDB.findById(req.params.residentID);
            const group = await GroupDB.findById(req.params.groupID);

            if (resident.group_ids.toString().includes(req.params.groupID) && group.resident_ids.toString().includes(resident._id)) {
                return res.status(400).json({
                    success: false,
                    message: 'This resident is already apart of this group'
                });
            }
            // Update the resident and the group
            await ResidentDB.findByIdAndUpdate(resident._id,{$push:{group_ids:group._id}})
            await GroupDB.findByIdAndUpdate(group._id,{$push:{resident_ids:resident._id}})

            // resident.group_ids.push(group._id);
            // group.resident_ids.push(resident._id);
            // await resident.save();
            // await group.save();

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

router.delete('/:groupID/residents/:residentID',celebrate({params:RequestValidation.groups_PUT_DELETE_ResidentID_Schema}), async function (req, res) {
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
                return res.status(400).json({
                    success: true,
                    message: "Resident does not belong to this group"
                });
            }

            // resident.group_ids.forEach((grpID, index) => {
            //     if (grpID == req.params.groupID) {
            //         resident.group_ids.splice(index, 1);
            //     }
            // });

            // group.resident_ids.forEach((resID, index) => {
            //     if (resID == req.params.residentID) {
            //         group.resident_ids.splice(index, 1);
            //     }
            // });
            // console.log(group.resident_ids);
            // await resident.save();
            // await group.save();
            await ResidentDB.findByIdAndUpdate(resident._id,{$pull:{group_ids:group._id}})
            await GroupDB.findByIdAndUpdate(group._id,{$pull:{resident_ids:resident._id}})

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

router.put('/:groupID/staffs/:staffID', celebrate({params:RequestValidation.groups_PUT_DELETE_StaffID_Schema}),async function (req, res) {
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
                return res.status(400).json({
                    success: false,
                    message: 'This staff is already apart of this group'
                });
            }
            // Update the staff and the group
            await StaffDB.findByIdAndUpdate(staff._id,{$push:{group_ids:group._id}})
            await GroupDB.findByIdAndUpdate(group._id,{$push:{staff_ids:staff._id}})

            // staff.group_ids.push(group._id);
            // group.staff_ids.push(staff._id);
            // await staff.save();
            // await group.save();

            return res.status(200).json({
                success: true,
                message: "Successfully updated staff's groups and group's staffs"
            });
        } catch (error) {
            console.log(error)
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

router.delete('/:groupID/staffs/:staffID', celebrate({params:RequestValidation.groups_PUT_DELETE_StaffID_Schema}),async function (req, res) {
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
                return res.status(400).json({
                    success: false,
                    message: 'Staff does not belong to this group'
                });
            }
            // staff.group_ids.forEach((grpID, index) => {
            //     if (grpID == req.params.groupID) {
            //         staff.group_ids.splice(index, 1);
            //     }
            // });
            // group.staff_ids.forEach((stfID, index) => {
            //     if (stfID == req.params.staffID) {
            //         group.staff_ids.splice(index, 1);
            //     }
            // });
            // await staff.save();
            // await group.save();
            await StaffDB.findByIdAndUpdate(staff._id,{$pull:{group_ids:group._id}})
            await GroupDB.findByIdAndUpdate(group._id,{$pull:{staff_ids:staff._id}})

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
router.get('/associated_groups/:userID/:user_type',async function(req,res){
    const userType = ['residents','staffs','linked_accounts']
    if(!userType.includes(req.params.user_type)){
        return res.status(400).json({
            success:false,
            err:"User type parameter is not correct"
        })
    }
    // If they are themself, then just give
    if(req.userData.user_type==='System'||req.userData.userID==req.params.userID){
        const type = req.params.user_type
        try{
            let groups_associated
            if(type=='residents'){
                // Verify if the Admin's affiliation is same as requested affiliation
                groups_associated = await GroupDB.find({resident_ids:req.params.userID})
            }else if(type=='staffs'){
                // Verify if the Admin's affiliation is same as requested affiliation
                groups_associated = await GroupDB.find({staff_ids:req.params.userID})
            }else{
                return res.status(500).json({
                    success:false,
                    err:"Unable to fetch associated groups"
                })
            }
            return res.status(200).json({
                success:true,
                groupsUserWithin:groups_associated
            })
        }catch(error){
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if(req.userData.user_type==='Staff'){
        const type = req.params.user_type
        try{
            const staff = await StaffDB.findById(req.userData.userID)
            if(!staff){
                return res.status(404).json({
                    success:false,
                    error:'Unable to fetch your account'
                })
            }
            const affiliation = await AffiliationDB.findById(staff.affiliation_id)
            if(!affiliation){
                return res.status(404).json({
                    success:false,
                    error:'Unable to fetch your affiliation you are within '
                })
            }
            let groups_associated
            if(type=='residents'){
                // Verify if the Admin's affiliation is same as requested affiliation
                if(!affiliation.resident_ids.toString().includes(req.params.userID)){
                    return res.status(401).json({
                        success:false,
                        error:'Unauthorized'
                    })
                }
                groups_associated = await GroupDB.find({resident_ids:req.params.userID})
            }else if(type=='staffs'){
                // Verify if the Admin's affiliation is same as requested affiliation
                if(!affiliation.staff_ids.toString().includes(req.params.userID)){
                    return res.status(401).json({
                        success:false,
                        error:'Unauthorized'
                    })
                }
                groups_associated = await GroupDB.find({staff_ids:req.params.userID})
            }else{
                return res.status(500).json({
                    success:false,
                    err:"Unable to fetch associated groups"
                })
            }
            return res.status(200).json({
                success:true,
                groupsUserWithin:groups_associated
            })
        }catch(error){
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if(req.userData.user_type==='LinkedAccount'){
        const type = req.params.user_type
        try{
            const linkedAccount = await LinkedAccountDB.findById(req.userData.userID);
            if (!linkedAccount) {
                return res.status(401).json({
                    success: false,
                    error: 'Unable to fetch your account'
                });
            }
            if(!linkedAccount.linked_account_ids.toString().includes(req.params.userID)){
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }

            let groups_associated
            if(type=='residents'){
                // Verify if the Admin's affiliation is same as requested affiliation
                groups_associated = await GroupDB.find({resident_ids:req.params.userID})
    
            }else if(type=='staffs'){
                // Verify if the Admin's affiliation is same as requested affiliation
                groups_associated = await GroupDB.find({staff_ids:req.params.userID})
    
            }else{
                return res.status(500).json({
                    success:false,
                    err:"Unable to fetch associated groups"
                })
            }
            return res.status(200).json({
                success:true,
                groupsUserWithin:groups_associated
            })
        }catch(error){
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if(req.userData.user_type==='Admin'){
        const type = req.params.user_type
        try{
            const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
            if (!affiliation) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }

            let groups_associated
            if(type=='residents'){
                // Verify if the Admin's affiliation is same as requested affiliation
                if (!affiliation.resident_ids.toString().includes(req.params.userID)) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                groups_associated = await GroupDB.find({resident_ids:req.params.userID})
    
            }else if(type=='staffs'){
                // Verify if the Admin's affiliation is same as requested affiliation
                if (!affiliation.staff_ids.toString().includes(req.params.userID)) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                groups_associated = await GroupDB.find({staff_ids:req.params.userID})
    
            }else{
                return res.status(500).json({
                    success:false,
                    err:"Unable to fetch associated groups"
                })
            }
            return res.status(200).json({
                success:true,
                groupsUserWithin:groups_associated
            })
        }catch(error){
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }else{
        return res.status(401).json({
            success:false,
            error:'Unauthorized'
        })
    }
    // const type = req.params.user_type
    // try{
    //     let groups_associated
    //     if(type=='residents'){
    //         groups_associated = await GroupDB.find({resident_ids:req.params.userID})

    //     }else if(type=='staffs'){
    //         groups_associated = await GroupDB.find({staff_ids:req.params.userID})

    //     }else{
    //         return res.status(500).json({
    //             success:false,
    //             err:"Unable to fetch associated groups"
    //         })
    //     }
    //     return res.status(200).json({
    //         success:true,
    //         groupsUserWithin:groups_associated
    //     })
    // }catch(err){
    //     console.log(error)
    //     return res.status(500).json({
    //         success: false,
    //         error: error.message
    //     });
    // }
})
router.get('/:groupID/residents',async function(req,res){
    // if(req.userData.user_type==='Staff'){
    //     try{
    //         const staff = await StaffDB.findById(req.userData.userID)
    //         if(!staff){
    //             return res.status(404).json({
    //                 success: false,
    //                 error: error.message
    //             });
    //         }
    //         const group_residents = await ResidentDB.find({group_ids:req.params.groupID}).select('-__v')
    
    //         return res.status(200).json({
    //             success:true,
    //             residents:group_residents
    //         })
    //     }catch(error){
    //         console.log(error)
    //         return res.status(500).json({
    //             success: false,
    //             error: error.message
    //         });
    //     }
    // } else if(req.userData.user_type==='LinkedAccount'){
    //     const type = req.params.user_type
    //     try{
    //         const linkedAccount = await LinkedAccountDB.findById(req.userData.userID);
    //         if (!linkedAccount) {
    //             return res.status(401).json({
    //                 success: false,
    //                 error: 'Unable to fetch your account'
    //             });
    //         }
    //         if(!linkedAccount.linked_account_ids.toString().includes(req.params.userID)){
    //             return res.status(401).json({
    //                 success: false,
    //                 error: 'Unauthorized'
    //             });
    //         }

    //         let groups_associated
    //         if(type=='residents'){
    //             // Verify if the Admin's affiliation is same as requested affiliation
    //             groups_associated = await GroupDB.find({resident_ids:req.params.userID})
    
    //         }else if(type=='staffs'){
    //             // Verify if the Admin's affiliation is same as requested affiliation
    //             groups_associated = await GroupDB.find({staff_ids:req.params.userID})
    
    //         }else{
    //             return res.status(500).json({
    //                 success:false,
    //                 err:"Unable to fetch associated groups"
    //             })
    //         }
    //         return res.status(200).json({
    //             success:true,
    //             groupsUserWithin:groups_associated
    //         })
    //     }catch(err){
    //         console.log(error)
    //         return res.status(500).json({
    //             success: false,
    //             error: error.message
    //         });
    //     }
    // } else if(req.userData.user_type==='Admin'){
    //     const type = req.params.user_type
    //     try{
    //         const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
    //         if (!affiliation) {
    //             return res.status(401).json({
    //                 success: false,
    //                 error: 'Unauthorized'
    //             });
    //         }

    //         let groups_associated
    //         if(type=='residents'){
    //             // Verify if the Admin's affiliation is same as requested affiliation
    //             if (!affiliation.resident_ids.toString().includes(req.params.userID)) {
    //                 return res.status(404).json({
    //                     success: false,
    //                     error: 'Unauthorized'
    //                 });
    //             }
    //             groups_associated = await GroupDB.find({resident_ids:req.params.userID})
    
    //         }else if(type=='staffs'){
    //             // Verify if the Admin's affiliation is same as requested affiliation
    //             if (!affiliation.staff_ids.toString().includes(req.params.userID)) {
    //                 return res.status(404).json({
    //                     success: false,
    //                     error: 'Unauthorized'
    //                 });
    //             }
    //             groups_associated = await GroupDB.find({staff_ids:req.params.userID})
    
    //         }else{
    //             return res.status(500).json({
    //                 success:false,
    //                 err:"Unable to fetch associated groups"
    //             })
    //         }
    //         return res.status(200).json({
    //             success:true,
    //             groupsUserWithin:groups_associated
    //         })
    //     }catch(err){
    //         console.log(error)
    //         return res.status(500).json({
    //             success: false,
    //             error: error.message
    //         });
    //     }
    // }else{
    //     return res.status(401).json({
    //         success:false,
    //         error:'Unauthorized'
    //     })
    // }
    try{
        const group_residents = await ResidentDB.find({group_ids:req.params.groupID}).select('-__v')

        return res.status(200).json({
            success:true,
            residents:group_residents
        })
    }catch(err){
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
router.get('/:groupID/staffs',async function(req,res){
    try{
        const group_staffs = await StaffDB.find({group_ids:req.params.groupID}).select('-__v')

        return res.status(200).json({
            success:true,
            staffs:group_staffs
        })
    }catch(err){
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
router.get('/staff_in_charge/:staffID/residents',async function(req,res){
    try{
        const staff = await StaffDB.findById(req.params.staffID)
        console.log('staff.groupsids', staff.group_ids)
        const groups = await GroupDB.find({_id:{ $in: staff.group_ids }}).select('-__v')
        let allRes=[]
        groups.forEach((grp)=>{
            allRes=allRes.concat(grp.resident_ids)
        })
        console.log('allres',allRes)
        const finalRes = await ResidentDB.find({_id:{$in:allRes}}).select('-__v')
        return res.status(200).json({
            success:true,
            residentsUnderStaff:finalRes
        })
    }catch(err){
        console.log(err)
        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
})
module.exports = router;