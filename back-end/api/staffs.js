"use strict";

const express = require('express');
const router = express.Router();

const checkAuth = require('../middleware/check-auth');
const global = require('../controllers/globals.js');
// Connect to database
const GroupDB = require('../models/group');
const StaffDB = require('../models/user_models/staff');
const AdminDB = require('../models/user_models/admin');
const AffiliationDB = require('../models/affiliation')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const { Joi, celebrate } = require('celebrate');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const helper = require('../functions/helper'); ``
const login = require('../controllers/login')
const permissionChecker = require('../controllers/permissionChecker')

// Routing

/* router.get('/', checkAuth, async function(req, res) {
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
}) */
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
                // Verify if staff belongs to admin's affiliation
                requestor = await AdminSQL.findByPk(req.userData.userID);
                if (!requestor) {
                    return errors_list.your_account_not_found(res);
                }
            } else if (req.userData.user_type === global.staff) {

                // Verify if staff belonds to same affiliation
                requestor = await StaffSQL.findByPk(req.userData.userID);
                if (!requestor) {
                    return errors_list.your_account_not_found(res);
                }
                const affiliation = await AffiliationSQL.findByPk(requestor.affiliationId)
                if (!affiliation) {
                    throw Error("Your staff account is not connected to an affiliation")
                }
                if (!affiliation.permission_staff_delete_staff) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
            }
            else {
                return errors_list.unauthorized(res);
            }
            const staffs = await StaffSQL.findAll({
                where: {
                    id: req.body.user_ids,
                    affiliationId: requestor.affiliationId
                }
            })
            if(staffs.length!= req.body.user_ids.length){
                return res.status(400).json({
                    success:false,
                    error:"Some staffs are not apart of your affiliation"
                })
            }
           

            //authorized: delete staff
            await StaffSQL.destroy({
                where:{
                    id:req.body.user_ids
                }
            })
            return res.status(200).json({
                success: true,
                message: `The staffs will be delete in ${2} days`
            });

        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
        }
    })
router.route('/:staffID')
    .get(checkAuth, async function (req, res) {
        // Check authorization

        const staff = await StaffSQL.findByPk(req.params.staffID,
            {
                attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                include: [
                    { model: GroupSQL, as:global.group, through: { attributes: [] }, attributes: ['id', 'group_name', 'description'] },
                ]
            })
        if (!staff) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch staff ID: ' + req.params.staffID
            });
        }
        if (req.userData.user_type === global.system || (req.userData.user_type === global.staff && req.userData.userID == req.params.staffID)) {

        } else if (req.userData.user_type === global.admin) {
            try {
                // Verify if admin and staff belong to same affiliation
                const error = await permissionChecker.checkPersonIsUnderAdmin(req,res, staff.affiliationId, req.userData.userID)
                if(error){
                    return res.status(401).json({

                        success:false,
                        error:"Unauthorized"
                    })
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === global.staff) {
            try {
                const you = await StaffSQL.findByPk(req.userData.userID)
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch account ID: ' + req.userData.userID
                    });
                }
                if (you.affiliationId != staff.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of staff ID: ' + req.params.staffID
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
            staff: staff
        });

    })
    .put(checkAuth, celebrate({
        params: Joi.object().keys({
            staffID: Joi.string().length(36).required()
        }),
        body: SignupEditValidation.accounts_PUT_schema
    }), async function (req, res) {
        // Prevent req.body to change senstive information
        delete req.body.affiliationId;
        delete req.body.username;
        delete req.body.password;
        delete req.body.createdAt;
        delete req.body.updatedAt
        const staff = await StaffSQL.findByPk(req.params.staffID)
        if (!staff) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch staff ID: ' + req.params.staffID
            });
        }


        if (req.userData.user_type === global.system || (req.userData.user_type == global.staff && req.userData.userID == req.params.staffID)) {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === global.admin) {
            // Remove staff
            try {
                //Remove staff from affiliation's list of staffs
                const affiliation = await staff.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "staff not apart of an affiliation"
                    });
                }
                // Verify if staff belonds to admin's affiliation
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
            // Remove staff
            try {
                //Remove staff from affiliation's list of staffs
                const affiliation = await staff.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Staff not apart of an affiliation"
                    });
                }
                // Verify if staff belonds to admin's affiliation
                const you = await StaffSQL.findByPk(req.userData.userID);
                if (!you) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (you.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                if (!affiliation.permission_staff_edit_staff) {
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
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
        try {
            await staff.update(req.body)
            return res.status(200).json({
                success: true,
                message: staff.id + " was updated"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })
    .delete(checkAuth, async function (req, res) {
        const staff = await StaffSQL.findByPk(req.params.staffID)
        if (!staff) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch staff ID: ' + req.params.staffID
            });
        }

        //Remove staff from affiliation's list of staffs
        const affiliation = await staff.getAffiliation()
        if (!affiliation) {
            return res.status(404).json({
                success: false,
                error: "staff not apart of an affiliation"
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
            // Remove staff
            try {
                // Verify if staff belonds to admin's affiliation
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
            // Remove staff
            try {
                // Verify if staff belonds to admin's affiliation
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
                if (!affiliation.permission_staff_delete_staff) {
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
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
        try {
            await staff.destroy()
            // Update group's staff lists
            return res.status(200).json({
                success: true,
                message: staff.id + " was deleted and Affiliation's staff list updated successfuly"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })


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

router.post('/signup', checkAuth, celebrate({ body: SignupEditValidation.staffs_POST_schema }),
    async function (req, res) {
        if (req.body.group_ids && hasDuplicates(req.body.group_ids)) {
            return res.status(400).json({
                success: false,
                error: 'Bad Request, group_ids have duplicates'
            });
        }
        if (!req.body.username || !req.body.password) {
            return res.status(400).json({
                success: false,
                error: 'Username or Password is missing from request'
            });
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return res.status(400).json({
                success: false,
                error: 'Username or Password is incorrect'
            });
        }
        // Add this staff to User Database
        if (req.userData.user_type === global.system) {
            try {
                if (!req.body.affiliation_id) {
                    return res.status(400).json({
                        success: false,
                        error: "Missing affiliation id in request"
                    });
                }
                const affiliation = await AffiliationSQL.findByPk(req.body.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID: " + req.body.affiliation_id
                    });
                }
                if (req.body.group_ids) {
                    const affiliation_groups = await affiliation.getGroups()

                    // Verify if groups are under the affiliation 
                    let verified = true;
                    req.body.group_ids.forEach((group) => {
                        let included = false;
                        affiliation_groups.forEach((g) => {
                            if (g.id == group) {
                                included = true;
                            }
                        })
                        if (!included) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all group_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }

                let newUser = helper.encryptUserPassword(req.body.password);
                const staff = await StaffSQL.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age: req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids: [],
                    status: req.body.status || '',
                    subscription_status: true,
                    user_type:global.staff

                });
                await affiliation.addStaffs(staff)
                // Update affiliation Staff list

                // If no groups
                if (req.body.group_ids) {
                    // Update group's staff lists
                    if (req.body.group_ids) {
                        await staff.addGroup(req.body.group_ids)
                    }

                    return res.status(201).json({
                        id: staff.id,
                        success: true,
                        message: 'Staff created successfully',
                        username: staff.username
                    });

                }
                return res.status(201).json({
                    success: true,
                    message: 'Staff created successfully',
                    id: staff.id,
                    username: staff.username
                });

            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === global.admin) {
            try {
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unable to fetch your admin account'
                    });
                }
                const affiliation = await admin.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID associated with your account "
                    });
                }
                if (req.body.group_ids) {
                    const affiliation_groups = await affiliation.getGroups()

                    // Verify if groups are under the affiliation 
                    let verified = true;
                    req.body.group_ids.forEach((group) => {
                        let included = false;
                        affiliation_groups.forEach((g) => {
                            if (g.id == group) {
                                included = true;
                            }
                        })
                        if (!included) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all group_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }



                let newUser = helper.encryptUserPassword(req.body.password);
                const staff = await StaffSQL.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age: req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids: [],
                    status: req.body.status || '',
                    subscription_status: true,
                    user_type:global.staff

                });
                await affiliation.addStaffs(staff)
                // Update affiliation Staff list

                // If no groups
                if (req.body.group_ids) {
                    // Update group's staff lists
                    if (req.body.group_ids) {
                        await staff.addGroup(req.body.group_ids)
                    }

                    return res.status(201).json({
                        id: staff.id,
                        success: true,
                        message: 'Staff created successfully',
                        username: staff.username
                    });

                }
                return res.status(201).json({
                    success: true,
                    message: 'Staff created successfully',
                    id: staff.id,
                    username: staff.username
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
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const affiliation = await you.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID associated with your account "
                    });
                }
                if (!affiliation.permission_staff_create_staff) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                if (req.body.group_ids) {
                    const affiliation_groups = await affiliation.getGroups()

                    // Verify if groups are under the affiliation 
                    let verified = true;
                    req.body.group_ids.forEach((group) => {
                        let included = false;
                        affiliation_groups.forEach((g) => {
                            if (g.id == group) {
                                included = true;
                            }
                        })
                        if (!included) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all group_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }



                let newUser = helper.encryptUserPassword(req.body.password);
                const staff = await StaffSQL.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age: req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids: [],
                    status: req.body.status || '',
                    subscription_status: true,
                    user_type:global.staff
                });
                await affiliation.addStaffs(staff)
                // Update affiliation Staff list

                // If no groups
                if (req.body.group_ids) {
                    // Update group's staff lists
                    if (req.body.group_ids) {
                        await staff.addGroup(req.body.group_ids)
                    }

                    return res.status(201).json({
                        id: staff.id,
                        success: true,
                        message: 'Staff created successfully',
                        username: staff.username
                    });

                }
                return res.status(201).json({
                    success: true,
                    message: 'Staff created successfully',
                    id: staff.id,
                    username: staff.username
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



router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, StaffSQL)
})
router.put('/edit/change_password/:userId', checkAuth, celebrate({ body: AuthenticateValidation.change_password }), async function (req, res) {
    try{
        const user = await StaffSQL.findByPk(req.params.userId)
        if(!user){
            return res.status(404).json({
                success:false,
                error:"Unable to fetch userID: " + req.params.userId
            })
        }
        if(req.userData.user_type === global.staff && req.userData.userID==req.params.userId){
            edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password, res, StaffSQL);

        }else if(req.userData.user_type === global.admin){
            const admin = await AdminSQL.findByPk(req.userData.userID)
            if(!admin){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userID: " + req.userData.userID
                })
            }
            if(admin.affiliationId != user.affiliationId){
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            let newUser = helper.encryptUserPassword(req.body.new_password);

            await user.update({salt:newUser.salt,saltedHash:newUser.saltedHash})

            return res.status(200).json({
              success:true,
              message:"Password successfully updated"
            });
        }else{
            return res.status(401).json({
                success:false,
                error:'Unauthorized'
            })
        }
        // edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password, res, StaffSQL);

    }catch(error){
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
module.exports = router;