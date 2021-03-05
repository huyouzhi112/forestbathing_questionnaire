"use strict";

const express = require('express');
const router = express.Router();

const checkAuth = require('../middleware/check-auth')
const RequestValidation = require('../request-schemas/groups/groups')
const { celebrate } = require('celebrate');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const global = require('../controllers/globals');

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

router.route('/affiliation-delete-many')
    .delete(checkAuth, async function (req, res) {
        try {
            if(!req.body.user_ids){
                return res.status(400).json({
                    success:false,
                    error:"Please provide user_ids to delete"
                })
            }
            let requestor
            if (req.userData.user_type === global.admin) {
                // Verify if group belongs to admin's affiliation
                requestor = await AdminSQL.findByPk(req.userData.userID);
                if (!requestor) {
                    return errors_list.your_account_not_found(res);
                }
            } else if (req.userData.user_type === global.staff) {

                // Verify if group belonds to same affiliation
                requestor = await StaffSQL.findByPk(req.userData.userID);
                if (!requestor) {
                    return errors_list.your_account_not_found(res);
                }
                const affiliation = await AffiliationSQL.findByPk(requestor.affiliationId)
                if (!affiliation) {
                    throw Error("Your staff account is not connected to an affiliation")
                }
                if (!affiliation.permission_staff_delete_group) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
            }
            else {
                return errors_list.unauthorized(res);
            }
            const groups = await GroupSQL.findAll({
                where: {
                    id: req.body.user_ids,
                    affiliationId: requestor.affiliationId
                }
            })
            if(groups.length!= req.body.user_ids.length){
                return res.status(400).json({
                    success:false,
                    error:"Some groups are not apart of your affiliation"
                })
            }
           

            //authorized: delete group
            await GroupSQL.destroy({
                where:{
                    id:req.body.user_ids
                }
            })
            // groups.destroy();
            return res.status(200).json({
                success: true,
                message: `The groups will be delete in ${2} days`
            });

        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
        }
    })
router.route('/')
    // Get all groups
    /*     .get(async function (req, res) {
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
        }) */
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
        if (hasDuplicates(req.body.staff_ids) || hasDuplicates(req.body.resident_ids)) {
            return res.status(400).json({
                success: false,
                error: 'Duplicate staff_ids or resident_ids'
            });
        }
        if (req.userData.user_type === global.admin) {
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
                let affiliation_residents = await affiliation.getResident()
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
                await group.addStaff(req.body.staff_ids)
                await group.addResident(req.body.resident_ids)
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
        } else if (req.userData.user_type === global.staff) {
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
                if (!affiliation.permission_staff_create_group) {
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
                let affiliation_residents = await affiliation.getResident()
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
                await group.addStaff(req.body.staff_ids)
                await group.addResident(req.body.resident_ids)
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
        const group = await GroupSQL.findByPk(req.params.groupID,
            {
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: ResidentSQL, as: global.resident, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name', 'birth_date', 'age','user_type'] },
                    { model: StaffSQL, as: global.staff, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name', 'birth_date', 'age','user_type'] }
                ]
            })
        if (!group) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch group ID: ' + req.params.groupID
            });
        }
        if (req.userData.user_type === global.system) {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === global.admin) {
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
        } else if (req.userData.user_type === global.staff) {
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
        } else if (req.userData.user_type === global.resident) {
            try {
                const residents = await group.getResident()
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


        if (req.userData.user_type === global.system) {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === global.admin) {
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
        } else if (req.userData.user_type === global.staff) {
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
                if (!affiliation.permission_staff_edit_group) {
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
                id: group.id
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
        if (req.userData.user_type === global.system) {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === global.admin) {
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
        } else if (req.userData.user_type === global.staff) {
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
                if (!affiliation.permission_staff_delete_group) {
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

router.put('/:groupID/resident/', async function (req, res) {
    try {
        let user
        let group
        if (req.userData.user_type === global.admin) {
            user = await AdminSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }



        } else if (req.userData.user_type === global.staff) {
            user = await StaffSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }

        }
        // Check if group is in same affiliation as you
        if (group.affiliationId != user.affiliationId) {
            throw ("This group does not belong in the same affiliation as you")
        }
        // Check if residents are in same affiliation
        let affiliation =  await AffiliationSQL.findByPk(group.affiliationId)

        const residents = await affiliation.getResident({
            where: {
                id: req.body.user_ids,
            },
        })
        if (residents.length != req.body.user_ids.length) {
            throw Error("Some resident ids aren't within your affiliation.")
        }

        // Check if group's residents already contain some residents to add

        const group_residents = await group.getResident()
        let alreadyWithinIds = []
        let alreadyWithin = false
        group_residents.forEach((gr) => {
            residents.forEach((r) => {
                if (gr.id == r.id) {
                    alreadyWithinIds.push(r.id)
                    alreadyWithin = true
                }
            })
        })
        if (alreadyWithin) {
            return res.status(400).json({
                success: false,
                error: 'Some residents are already apart of this group',
                alreadyWithinIds: alreadyWithinIds
            });
        }
        // Update the resident and the group
        await group.addResident(residents)

        return res.status(200).json({
            success: true,
            message: "Successfully updated group and resident",
            resident: residents
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
router.delete('/:groupID/resident/', async function (req, res) {
    try {
        let user
        let group
        if (req.userData.user_type === global.admin) {
            user = await AdminSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }


        } else if (req.userData.user_type === global.staff) {
            user = await StaffSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }

        }
        // Check if group is in same affiliation as you
        if (group.affiliationId != user.affiliationId) {
            throw ("This group does not belong in the same affiliation as you")
        }
        // Check if residents are in same affiliation
        let affiliation =  await AffiliationSQL.findByPk(group.affiliationId)

        const residents = await affiliation.getResident({
            where: {
                id: req.body.user_ids,
            },
        })
        if (residents.length != req.body.user_ids.length) {
            throw Error("Some resident ids aren't within your affiliation.")
        }

        // Check if group's residents already contain some residents to add

        const group_residents = await group.getResident()
        let alreadyWithinIds = []
        group_residents.forEach((gr) => {
            residents.forEach((r) => {
                if (gr.id == r.id) {
                    alreadyWithinIds.push(r.id)
                }
            })
        })
        if (alreadyWithinIds.length != residents.length) {
            return res.status(400).json({
                success: false,
                error: 'Some residents are not apart of this group',
                alreadyWithinIds: alreadyWithinIds
            });
        }
        // Update the resident and the group
        await group.removeResident(residents)

        return res.status(200).json({
            success: true,
            message: "Successfully updated group and resident",
            resident: residents,
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
router.put('/:groupID/staff/', async function (req, res) {
    try {
        let user
        let group
        if (req.userData.user_type === global.admin) {
            user = await AdminSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }


        } else if (req.userData.user_type === global.staff) {
            user = await StaffSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }

        }
        // Check if group is in same affiliation as you
        if (group.affiliationId != user.affiliationId) {
            throw ("This group does not belong in the same affiliation as you")
        }
        // Check if staffs are in same affiliation
        const staffs = await StaffSQL.findAll({
            where: {
                id: req.body.user_ids,
                affiliationId: user.affiliationId
            },
            attributes: ['id', 'username', 'first_name', 'last_name'],
        })
        if (staffs.length != req.body.user_ids.length) {
            throw Error("Some staff ids aren't within your affiliation.")
        }

        // Check if group's staffs already contain some staffs to add

        const group_staffs = await group.getStaff()
        let alreadyWithinIds = []
        let alreadyWithin = false
        group_staffs.forEach((gr) => {
            staffs.forEach((r) => {
                if (gr.id == r.id) {
                    alreadyWithinIds.push(r.id)
                    alreadyWithin = true
                }
            })
        })
        if (alreadyWithin) {
            return res.status(400).json({
                success: false,
                error: 'Some staffs are already apart of this group',
                staffIds: alreadyWithinIds
            });
        }
        // Update the staff and the group
        await group.addStaff(staffs)

        return res.status(200).json({
            success: true,
            message: "Successfully updated group and staffs",
            staff: staffs,
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
router.delete('/:groupID/staff/', async function (req, res) {
    try {
        let user
        let group
        if (req.userData.user_type === global.admin) {
            user = await AdminSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }


        } else if (req.userData.user_type === global.staff) {
            user = await StaffSQL.findByPk(req.userData.userID)
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account ID: ' + req.userData.userID
                });
            }
            group = await GroupSQL.findByPk(req.params.groupID)
            if (!group) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }

        }
        // Check if group is in same affiliation as you
        if (group.affiliationId != user.affiliationId) {
            throw ("This group does not belong in the same affiliation as you")
        }
        // Check if staffs are in same affiliation
        const staffs = await StaffSQL.findAll({
            where: {
                id: req.body.user_ids,
                affiliationId: user.affiliationId
            },
            attributes: ['id', 'username', 'first_name', 'last_name'],
        })
        if (staffs.length != req.body.user_ids.length) {
            throw Error("Some staff ids aren't within your affiliation.")
        }

        // Check if group's staffs already contain some staffs to add

        const group_staffs = await group.getStaff()
        let alreadyWithinIds = []
        group_staffs.forEach((gr) => {
            staffs.forEach((r) => {
                if (gr.id == r.id) {
                    alreadyWithinIds.push(r.id)
                }
            })
        })
        if (alreadyWithinIds.length != staffs.length) {
            return res.status(400).json({
                success: false,
                error: 'Some staffs are are not apart of this group',
                alreadyWithinIds: alreadyWithinIds
            });
        }
        // Update the staff and the group
        await group.removeStaff(staffs)

        return res.status(200).json({
            success: true,
            message: "Successfully updated group and staffs",
            staff: staffs,
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
/* router.put('/:groupID/resident/:residentID', celebrate({ params: RequestValidation.groups_PUT_DELETE_ResidentID_Schema }), async function (req, res) {
    if (req.userData.user_type === global.admin) {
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
            const affiliations = await resident.getAffiliation()
            let allowed = false
            affiliations.forEach((aff)=>{
                if(aff.id == admin.affiliationId){
                    allowed = true
                }
            })
            if(!allowed){
                return res.status(401).json({
                    success:false,
                    error:"Unauthorized"
                })
            }
            if (admin.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const group_residents = await group.getResident()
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
            await resident.addGroup(group)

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
    } else if (req.userData.user_type === global.staff) {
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
            const affiliations = await resident.getAffiliation()
            let allowed = false
            affiliations.forEach((aff)=>{
                if(aff.id == staff.affiliationId){
                    allowed = true
                }
            })
            if(!allowed){
                return res.status(401).json({
                    success:false,
                    error:"Unauthorized"
                })
            }
            if (staff.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const affiliation = await resident.getAffiliation()
            if (!affiliation.permission_staff_edit_group) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized to edit'
                });
            }
            const group_residents = await group.getResident()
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
            await resident.addGroup(group)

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
    } else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    }
})

router.delete('/:groupID/resident/:residentID', celebrate({ params: RequestValidation.groups_PUT_DELETE_ResidentID_Schema }), async function (req, res) {
    if (req.userData.user_type === global.admin) {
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
            const affiliations = await resident.getAffiliation()
            let allowed = false
            affiliations.forEach((aff)=>{
                if(aff.id == admin.affiliationId){
                    allowed = true
                }
            })
            if(!allowed){
                return res.status(401).json({
                    success:false,
                    error:"Unauthorized"
                })
            }
            if (admin.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const group_residents = await group.getResident()
            let within = false
            group_residents.forEach((r) => {
                if (r.id == req.params.residentID) {
                    within = true
                }
            })
            if (!within) {
                return res.status(400).json({
                    success: false,
                    message: 'This resident is not apart of this group'
                });
            }
            // Update the resident and the group
            await resident.removeGroup(group)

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
    } else if (req.userData.user_type === global.staff) {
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
            const affiliations = await resident.getAffiliation()
            let allowed = false
            affiliations.forEach((aff)=>{
                if(aff.id == staff.affiliationId){
                    allowed = true
                }
            })
            if(!allowed){
                return res.status(401).json({
                    success:false,
                    error:"Unauthorized"
                })
            }
            if (staff.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const affiliation = await staff.getAffiliation()
            if (!affiliation.permission_staff_edit_group) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized to delete'
                });
            }
            const group_residents = await group.getResident()
            let within = false
            group_residents.forEach((r) => {
                if (r.id == req.params.residentID) {
                    within = true
                }
            })
            if (!within) {
                return res.status(400).json({
                    success: false,
                    message: 'This resident is not apart of this group'
                });
            }
            // Update the resident and the group
            await resident.removeGroup(group)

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

router.put('/:groupID/staff/:staffID', celebrate({ params: RequestValidation.groups_PUT_DELETE_StaffID_Schema }), async function (req, res) {
    if (req.userData.user_type === global.admin) {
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

            const group_staffs = await group.getStaff()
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
            await staff.addGroup(group)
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
    } else if (req.userData.user_type === global.staff) {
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
            if (!affiliation.permission_staff_edit_group) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized to edit'
                });
            }
            const group_staffs = await group.getStaff()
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
            await staff.addGroup(group)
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

router.delete('/:groupID/staff/:staffID', celebrate({ params: RequestValidation.groups_PUT_DELETE_StaffID_Schema }), async function (req, res) {
    if (req.userData.user_type === global.admin) {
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
                    error: 'Unable to fetch res ID: ' + req.params.staffID
                });
            }
            if (admin.affiliationId != staff.affiliationId || admin.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const group_staffs = await group.getStaff()
            let within = false
            group_staffs.forEach((r) => {
                if (r.id == req.params.staffID) {
                    within = true
                }
            })
            if (!within) {
                return res.status(400).json({
                    success: false,
                    message: 'This staff is not apart of this group'
                });
            }
            // Update the staff and the group
            await staff.removeGroup(group)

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
    } else if (req.userData.user_type === global.staff) {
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
                    error: 'Unable to fetch res ID: ' + req.params.staffID
                });
            }
            if (you.affiliationId != staff.affiliationId || you.affiliationId != group.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const affiliation = await you.getAffiliation()
            if (!affiliation.permission_staff_edit_group) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const group_staffs = await group.getStaff()
            let within = false
            group_staffs.forEach((r) => {
                if (r.id == req.params.staffID) {
                    within = true
                }
            })
            if (!within) {
                return res.status(400).json({
                    success: false,
                    message: 'This staff is not apart of this group'
                });
            }
            // Update the staff and the group
            await staff.removeGroup(group)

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
}) */
// REDUNDANT (leave): Just call GET /usertype/:groupID
router.get('/associated_groups/:userID/:user_type', async function (req, res) {
    const userType = [global.resident, global.staff]
    if (!userType.includes(req.params.user_type)) {
        return res.status(400).json({
            success: false,
            err: "User type parameter is not correct"
        })
    }
    let user
    const type = req.params.user_type

    // If they are themself, then just give
    if (req.userData.user_type === global.system || req.userData.userID == req.params.userID) {
        try {
            if (type == global.resident) {
                // Verify if the Admin's affiliation is same as requested affiliation
                user = await ResidentSQL.findByPk(req.params.userID)
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch your account'
                    })
                }


            } else if (type == global.staff) {
                // Verify if the Admin's affiliation is same as requested affiliation
                user = await StaffSQL.findByPk(req.params.userID)
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch your account'
                    })
                }
            } else {
                return res.status(500).json({
                    success: false,
                    err: "Unable to fetch associated groups"
                })
            }

        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === global.staff) {
        try {
            const staff = await StaffSQL.findByPk(req.userData.userID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account'
                });
            }
            if (type == global.resident) {
                user = await ResidentSQL.findByPk(req.params.userID)
            } else if (type == global.staff) {
                user = await StaffSQL.findByPk(req.params.userID)
            }
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch accountID ' + req.params.userID
                });
            }
            if (user.affiliationId != staff.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'LinkedAccounts') {
        try {
            const linkedAccount = await LinkedAccountSQL.findByPk(req.userData.userID);
            if (!linkedAccount) {
                return res.status(401).json({
                    success: false,
                    error: 'Unable to fetch your account'
                });
            }
            let verified = false
            const resLinked = await linkedAccount.getResidents()
            resLinked.forEach((r) => {
                if (r.id == req.params.userID) {
                    verified = true
                }
                console.log(r.id)

            })
            console.log(verified, req.params.userID)
            if (!verified) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            if (type == global.resident) {
                user = await ResidentSQL.findByPk(req.params.userID)
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch accountID ' + req.params.userID
                    });
                }
            } else if (type == global.staff) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === global.admin) {
        try {
            const admin = await AdminSQL.findByPk(req.userData.userID)
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch your account'
                });
            }
            if (type == global.resident) {
                user = await ResidentSQL.findByPk(req.params.userID)
            } else if (type == global.staff) {
                user = await StaffSQL.findByPk(req.params.userID)
            }
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch accountID ' + req.params.userID
                });
            }
            if (user.affiliationId != admin.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }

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
        })
    }
    try {
        let groups_associated = await user.getGroups({
            attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash',] }
            , include: [
                { model: ResidentSQL, through: { attributes: [] }, attributes: ['id'] },
                { model: StaffSQL, through: { attributes: [] }, attributes: ['id'] }
            ],
            // through:{model:'GroupResident',attributes:[]}// GroupResident??? can't get rid of
        });
        if (!groups_associated) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch groups associated with the account'
            })
        }
        return res.status(200).json({
            success: true,
            groupsUserWithin: groups_associated
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
    // const type = req.params.user_type
    // try{
    //     let groups_associated
    //     if(type==global.resident){
    //         groups_associated = await GroupDB.find({resident_ids:req.params.userID})

    //     }else if(type==global.staff){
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

router.get('/staff_in_charge/:staffID/resident', async function (req, res) {
    if (req.userData.user_type === global.staff && (req.userData.userID == req.params.staffID)) {
        try {
            const staff = await StaffSQL.findByPk(req.params.staffID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch account' + req.params.staffID
                })
            }
            const groups = await staff.getGroup({
                include:
                    [{ model: ResidentSQL, as: global.resident, through: { attributes: [] }, attributes: ['id'] }],
            })
            if (!groups) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch groups associated with the account'
                })
            }
            let allRes = []
            groups.forEach((grp) => {
                grp.residents.forEach(r => {
                    allRes.push(r.id)
                })
                // allRes = allRes.concat(grp.residents)
            })
            const finalRes = await ResidentSQL.findAll({
                attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                where: {
                    id: allRes
                }
            })
            if (!finalRes) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch residents associated with the groups you are in'
                })
            }
            return res.status(200).json({
                success: true,
                residents: finalRes
            })
        } catch (err) {
            console.log(err)
            return res.status(500).json({
                success: false,
                error: err.message
            });
        }
    } else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        })
    }
})
module.exports = router;