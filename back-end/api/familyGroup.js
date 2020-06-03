"use strict";

const express = require('express');
const router = express.Router();

const checkAuth = require('../middleware/check-auth');
const RequestValidation = require('../request-schemas/groups/groups');
const { celebrate } = require('celebrate');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const GroupSQL = require('../sql/src/models/long_term_care_models/group');
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');

const EP = require('../sql/src/models/external_player');
const EPAU = require('../sql/src/models/external_paying_autonomous_user');
const ENPAU = require('../sql/src/models/external_non_paying_autonomous_user');
const FamilyGroupSQL = require('../sql/src/models/family_group');
const FamilyGroupRequestSQL = require('../sql/src/models/family_group_request');

function hasDuplicates(array) {
    let valuesSoFar = Object.create(null);
    for (let i = 0; i < array.length; ++i) {
        let value = array[i];
        if (value in valuesSoFar) {
            return true;
        }
        valuesSoFar[value] = true;
    }
    return false;
}

router.route('/')   // Get all family groups
    
    .get(async function (req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const family_groups = await FamilyGroupSQL.find();
                if (!family_groups) {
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
        body: RequestValidation.groups_POST_schema
    }), async function (req, res) {
        console.log(req.body)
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
        if(hasDuplicates(req.body.staff_ids)||hasDuplicates(req.body.resident_ids)){
            return res.status(400).json({
                success: false,
                error: 'Duplicate staff_ids or resident_ids'
            });
        }
        if (req.userData.user_type === 'Admins') {
            try {
                // Get admin's affiliation
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const affiliation = await admin.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID associated with your account "
                    });
                }

                // Check if resident and staff are within affiliation 
                let verified = true;
                let affiliation_staff = await affiliation.getStaffs()
                console.log(req.body.staff_ids)
                req.body.staff_ids.forEach((id, index) => {
                    let included = false
                    affiliation_staff.forEach((s) => {
                        if (s.id == id) {
                            included = true
                        }
                    })
                    if (!included) {
                        verified = false
                    }
                })
                let affiliation_residents = await affiliation.getResidents()
                req.body.resident_ids.forEach((id, index) => {
                    let included = false
                    affiliation_residents.forEach((r) => {
                        if (r.id == id) {
                            included = true
                        }
                    })
                    if (!included) {
                        verified = false
                    }
                })
                if (!verified) {
                    return res.status(401).json({ err: "You are not authenticated to create this group" });
                }

                // Create group
                const group = await GroupSQL.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    // staff_ids: req.body.staff_ids,
                    // resident_ids: req.body.resident_ids,
                    // affiliation_id: affiliation._id || null
                });

                // Update affiliation of the admin
                // await AffiliationDB.findByIdAndUpdate(affiliation._id,{$push:{group_ids:group._id}})
                await affiliation.addGroups(group)

                // Update resident and staffs
                await group.addStaffs(req.body.staff_ids)
                await group.addResidents(req.body.resident_ids)
                // await ResidentDB.update(
                //     { _id: { $in: req.body.resident_ids } },
                //     { $push: { group_ids: group._id } },
                //     { multi: true }
                // )
                // await StaffDB.update(
                //     { _id: { $in: req.body.staff_ids } },
                //     { $push: { group_ids: group._id } },
                //     { multi: true }
                // )
                // Update sessions  TODO: efficiency of searches
                /*   await PeddlerDB.update(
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
                ) */
                return res.status(201).json({
                    success: true,
                    message: "Group Created Successfully",
                    id: group.id
                })
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staffs') {
            try {
                // Get admin's affiliation
                const staff = await StaffSQL.findByPk(req.userData.userID)
                if (!staff) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const affiliation = await staff.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID associated with your account "
                    });
                }
                if(!affiliation.permission_staff_create_group){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized to create'
                    });
                }
                // Check if resident and staff are within affiliation 
                let verified = true;
                let affiliation_staff = await affiliation.getStaffs()
                req.body.staff_ids.forEach((id, index) => {
                    let included = false
                    affiliation_staff.forEach((s) => {
                        if (s.id == id) {
                            included = true
                        }
                    })
                    if (!included) {
                        verified = false
                    }
                })
                let affiliation_residents = await affiliation.getResidents()
                req.body.resident_ids.forEach((id, index) => {
                    let included = false
                    affiliation_residents.forEach((r) => {
                        // TODO CHange all to camel case
                        if (r.id == id) {
                            included = true
                        }
                    })
                    if (!included) {
                        verified = false
                    }
                })
                if (!verified) {
                    return res.status(401).json({ err: "You are not authenticated to create this group" });
                }

                // Create group
                const group = await GroupSQL.create({
                    group_name: req.body.group_name,
                    description: req.body.description || '',
                    // staff_ids: req.body.staff_ids,
                    // resident_ids: req.body.resident_ids,
                    // affiliation_id: affiliation._id || null
                });

                // Update affiliation of the admin
                // await AffiliationDB.findByIdAndUpdate(affiliation._id,{$push:{group_ids:group._id}})
                await affiliation.addGroups(group)

                // Update resident and staffs
                await group.addStaffs(req.body.staff_ids)
                await group.addResidents(req.body.resident_ids)
                // await ResidentDB.update(
                //     { _id: { $in: req.body.resident_ids } },
                //     { $push: { group_ids: group._id } },
                //     { multi: true }
                // )
                // await StaffDB.update(
                //     { _id: { $in: req.body.staff_ids } },
                //     { $push: { group_ids: group._id } },
                //     { multi: true }
                // )
                // Update sessions  TODO: efficiency of searches
                /*   await PeddlerDB.update(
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
                ) */
                return res.status(201).json({
                    success: true,
                    message: "Group Created Successfully",
                    id: group.id
                })
            } catch (error) {
                console.log(error)
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }else {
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
        const group = await GroupSQL.findByPk(req.params.groupID,
            {
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: ResidentSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name', 'birth_date', 'age'] },
                    { model: StaffSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name', 'birth_date', 'age'] }
                ]
            })
        if (!group) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch group ID: ' + req.params.groupID
            });
        }
        if (req.userData.user_type === 'Systems') {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admins') {
            try {
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (admin.affiliationId != group.affiliationId) {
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
        } else if (req.userData.user_type === 'Staffs') {
            try {
                const staff = await StaffSQL.findByPk(req.userData.userID);
                if (staff.affiliationId != group.affiliationId) {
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
        } else if (req.userData.user_type === 'Residents') {
            try {
                const residents = await group.getResidents()
                let verified = false
                residents.forEach((r) => {
                    if (r.id == req.userData.userID) {
                        verified = true
                    }
                })
                if (!verified) {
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
        return res.status(200).json({
            success: true,
            group: group
        });
    })
    .put(celebrate({
        body: RequestValidation.groups_PUT_groupID_schema
    }), async function (req, res) {
        const group = await GroupSQL.findByPk(req.params.groupID)
        if (!group) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch group ID: ' + req.params.groupID
            });
        }


        if (req.userData.user_type === 'Systems') {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admins') {
            console.log('multiple')
            // Remove group
            try {
                //Remove group from affiliation's list of groups
                const affiliation = await group.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "group not apart of an affiliation"
                    });
                }
                // Verify if group belonds to admin's affiliation
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (!admin) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (admin.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }

            } catch (error) {
                console.log(error);
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staffs') {
            console.log('multiple')
            // Remove group
            try {
                //Remove group from affiliation's list of groups
                const affiliation = await group.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "group not apart of an affiliation"
                    });
                }
                // Verify if group belonds to admin's affiliation
                const staff = await StaffSQL.findByPk(req.userData.userID);
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (staff.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                if(!affiliation.permission_staff_edit_group){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized to edit'
                    });
                }
            } catch (error) {
                console.log(error);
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
        try {
            await group.update(req.body)
            return res.status(200).json({
                success: true,
                message: group.id + " was updated",
                id:group.id
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })
    .delete(async function (req, res) {
        const group = await GroupSQL.findByPk(req.params.groupID)
        if (!group) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch group ID: ' + req.params.groupID
            });
        }

        //Remove group from affiliation's list of groups
        const affiliation = await group.getAffiliation()
        if (!affiliation) {
            return res.status(404).json({
                success: false,
                error: "group not apart of an affiliation"
            });
        }
        if (req.userData.user_type === 'Systems') {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admins') {
            // Remove group
            try {
                // Verify if group belonds to admin's affiliation
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (!admin) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (admin.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }

            } catch (error) {
                console.log(error);
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }  else if (req.userData.user_type === 'Staffs') {
            // Remove group
            try {
                // Verify if group belonds to admin's affiliation
                const staff = await StaffSQL.findByPk(req.userData.userID);
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (staff.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                if(!affiliation.permission_staff_delete_group){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized to Delete'
                    });
                }
            } catch (error) {
                console.log(error);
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
        try {
            await group.destroy()
            // Update group's group lists
            return res.status(200).json({
                success: true,
                message: group.id + " was deleted and Affiliation's group list updated successfuly"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })

router.put('/:groupID/residents/:residentID', celebrate({ params: RequestValidation.groups_PUT_DELETE_ResidentID_Schema }), async function (req, res) {
    if (req.userData.user_type === 'Admins') {
        try {
            const admin = await AdminSQL.findByPk(req.userData.userID)
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            const group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }
            const resident = await ResidentSQL.findByPk(req.params.residentID)
            if (!resident) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch res ID: ' + req.params.residentID
                });
            }
            if (admin.affiliationId != resident.affiliationId || admin.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const group_residents = await group.getResidents()
            let alreadyWithin = false
            group_residents.forEach((r) => {
                if (r.id == req.params.residentID) {
                    alreadyWithin = true
                }
            })
            if (alreadyWithin) {
                return res.status(400).json({
                    success: false,
                    message: 'This resident is already apart of this group'
                });
            }
            // Update the resident and the group
            await resident.addGroups(group)

            return res.status(200).json({
                success: true,
                message: "Successfully updated group and resident"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Staffs') {
        try {
            const staff = await StaffSQL.findByPk(req.userData.userID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            const group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }
            const resident = await ResidentSQL.findByPk(req.params.residentID)
            if (!resident) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch res ID: ' + req.params.residentID
                });
            }
            if (staff.affiliationId != resident.affiliationId || staff.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const affiliation = await resident.getAffiliation()
            if(!affiliation.permission_staff_edit_group){
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized to edit'
                }); 
            }
            const group_residents = await group.getResidents()
            let alreadyWithin = false
            group_residents.forEach((r) => {
                if (r.id == req.params.residentID) {
                    alreadyWithin = true
                }
            })
            if (alreadyWithin) {
                return res.status(400).json({
                    success: false,
                    message: 'This resident is already apart of this group'
                });
            }
            // Update the resident and the group
            await resident.addGroups(group)

            // Update session's group ids
            // await PeddlerDB.update(
            //     { user_id: resident._id },
            //     { $push: { group_ids: group._id } },
            //     { multi: true }
            // )
            // await ExperientialDB.update(
            //     { user_id: resident._id },
            //     { $push: { group_ids: group._id } },
            //     { multi: true }
            // )
            // await CognitiveDB.update(
            //     { user_id: resident._id },
            //     { $push: { group_ids: group._id } },
            //     { multi: true }
            // )
            return res.status(200).json({
                success: true,
                message: "Successfully updated group and resident"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }  else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    }
})

router.put('/:groupID/staffs/:staffID', celebrate({ params: RequestValidation.groups_PUT_DELETE_StaffID_Schema }), async function (req, res) {
    if (req.userData.user_type === 'Admins') {
        try {
            const admin = await AdminSQL.findByPk(req.userData.userID)
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            const group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }
            const staff = await StaffSQL.findByPk(req.params.staffID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff ID: ' + req.params.staffID
                });
            }
            if (admin.affiliationId != staff.affiliationId || admin.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            
            const group_staffs = await group.getStaffs()
            let alreadyWithin = false
            group_staffs.forEach((r) => {
                if (r.id == req.params.staffID) {
                    alreadyWithin = true
                }
            })
            if (alreadyWithin) {
                return res.status(400).json({
                    success: false,
                    message: 'This staff is already apart of this group'
                });
            }
            // Update the staff and the group
            await staff.addGroups(group)
            return res.status(200).json({
                success: true,
                message: "Successfully updated group and resident"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Staffs') {
        try {
            const you = await StaffSQL.findByPk(req.userData.userID)
            if (!you) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            const group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }
            const staff = await StaffSQL.findByPk(req.params.staffID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff ID: ' + req.params.staffID
                });
            }
            if (you.affiliationId != staff.affiliationId || you.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const affiliation = await you.getAffiliation()
            if(!affiliation.permission_staff_edit_group){
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized to edit'
                }); 
            }
            const group_staffs = await group.getStaffs()
            let alreadyWithin = false
            group_staffs.forEach((r) => {
                if (r.id == req.params.staffID) {
                    alreadyWithin = true
                }
            })
            if (alreadyWithin) {
                return res.status(400).json({
                    success: false,
                    message: 'This staff is already apart of this group'
                });
            }
            // Update the staff and the group
            await staff.addGroups(group)
            return res.status(200).json({
                success: true,
                message: "Successfully updated group and resident"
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