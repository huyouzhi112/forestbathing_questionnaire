"use strict";

const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');
const global = require('../controllers/globals.js');
// Connect to database
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation');
const GroupDB = require('../models/group');
const StaffDB = require('../models/user_models/staff')
const LinkedAccountDB = require('../models/user_models/linked_accounts')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const AffiliationRequestSQL = require('../sql/src/models/long_term_care_models/affiliation_request')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const helper = require('../functions/helper');
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const { Joi, celebrate } = require('celebrate');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const permissionChecker = require('../controllers/permissionChecker')
const errors_list = require('../controllers/errors');
const friendHelper = require('../controllers/friend')

// Routing
router.route('/')
//Get all residents in database, non detailed
/*     .get(checkAuth, async function (req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher') {
            try {
                const resident = await ResidentDB.find().select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident(s)'
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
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
// Have to check for GET method
router.route('/:residentID')
    .get(checkAuth, async function (req, res) {
        try{
            
            //first try to get resident from database
            const resident = await ResidentSQL.findByPk(req.params.residentID,
                {
                    attributes: { exclude: ['updatedAt', 'salt', 'saltedHash'] },
                    include: [
                        // { model: LinkedAccountSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name'] },
                        { model: GroupSQL, through: { attributes: [] }, attributes: ['id', 'group_name', 'description'] },
                    ]
                }
            );
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //check authorization by role
            // if (req.userData.user_type === global.system ) {

            // } else if (req.userData.user_type === global.admin) {
            //     const error = await permissionChecker.checkPersonIsUnderAdmin(req,res,resident.affiliationId,req.userData.userID);
            //     if(error){
            //         return error;
            //     }
                
            // } else if (req.userData.user_type === global.staff) {
            //     try {
            //         const you = await StaffSQL.findByPk(req.userData.userID)
            //         if (you.affiliationId != resident.affiliationId) {
            //             return errors_list.accounts_not_same_affiliation(res);
            //         }

            //         const affiliation = await you.getAffiliation()
            //         if(affiliation.permission_staff_only_view_groups_and_residents_apart_of){
            //             const staffGroups = await you.getGroups()
            //             let withinSame = false
            //             staffGroups.forEach((s)=>{
            //                 resident.groups.forEach(r=>{
            //                     if(r.id == s.id){
            //                         withinSame = true
            //                     }
            //                 })
            //             })
            //             if(!withinSame){
            //                 delete resident.sessions
            //                 delete resident.groups// temporary
            //                 delete resident.last_name// temporary
            //                 return res.status(200).json({   //only show the staff public information of resident
            //                     success: false,
            //                     resident: resident
            //                 });
                        
            //             }
            //         }

            //     } catch (error) {
            //         return errors_list.general(res, error);
            //     }

            // } else if(req.userData.user_type === global.EPAU) {
            //     //check that epau id matches resident's ResidentControllerId
            //     if (req.userData.userID != resident.ResidentControllerId){
            //         return res.status(401).json(
            //             {
            //                 success: false,
            //                 error: 'Resident ' + req.params.residentID + ' is not under your paying account' +resident.id
            //             }
            //         )
            //     }
            // }  else {
            //     return errors_list.unauthorized(res);
            // }
            const friends = await friendHelper.getAllFriends(resident)
            // const requests = await enpau.getAllRequests()
            const friendRequestsSentByUser = await friendHelper.getAllRequestsSentByUser(resident)
            const friendRequestsSentToUser = await friendHelper.getAllRequestsSentToUser(resident)
            return res.status(200).json({
                success: true,
                resident: resident,
                friends: friends,
                friendRequestsSentByUser:friendRequestsSentByUser,
                friendRequestsSentToUser:friendRequestsSentToUser
            });


        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
        
    })

    .put(checkAuth, 
        
        celebrate({
            params: Joi.object().keys({
                residentID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.residents_PUT_schema
        }), 
    
        async function (req, res) {
            try{
                // Prevent req.body to change sensitive information
                delete req.body.affiliationId;
                delete req.body.username;
                delete req.body.password;
                delete req.body.createdAt;
                delete req.body.updatedAt;
                delete req.body.profile_status; 

                //try to fetch resident
                const resident = await ResidentSQL.findByPk(req.params.residentID)
                if (!resident) {
                    return errors_list.resident_not_found(res, req.params.residentID);
                }

                
                //check authorization by role
                if (req.userData.user_type === global.system) {
                    
                } else if (req.userData.user_type === global.admin) {
                    
                    console.log('multiple')

                        //find affiliation that resident belongs to 
                        const affiliation = await resident.getAffiliation()
                        if (!affiliation) {
                            return errors_list.resident_not_part_of_affiliation(res);
                        }

                        // Verify if resident belongs to admin's affiliation
                        const admin = await AdminSQL.findByPk(req.userData.userID);
                        if (!admin) {
                            return errors_list.your_account_not_found(res);
                        }

                        if (admin.affiliationId != affiliation.id) {
                            return errors_list.not_admin_of_resident(res, req.params.residentID);
                        }

                } else if (req.userData.user_type === global.staff) {
                    
                    //try to fetch affiliation of resident
                    const affiliation = await resident.getAffiliation()
                    if (!affiliation) {
                        return errors_list.resident_not_part_of_affiliation(res);
                    }

                    // Verify if resident belonds to admin's affiliation
                    const staff = await StaffSQL.findByPk(req.userData.userID);
                    if (!staff) {
                        return errors_list.your_account_not_found(res);
                    }

                    if (staff.affiliationId != affiliation.id) {
                        return errors_list.accounts_not_same_affiliation(res);
                    }

                    if(!affiliation.permission_staff_edit_resident){
                        return errors_list.staff_unauthorized_to_edit_resident(res);
                    }

                } 
                else if(req.userData.user_type === global.EPAU) {
                    //check that epau id matches resident's ResidentControllerId
                    if (req.userData.userID != resident.ResidentControllerId){
                        return res.status(401).json(
                            {
                                success: false,
                                error: 'Resident ' + req.params.residentID + ' is not under your paying account' +resident.id
                            }
                        )
                    }
                } else {
                    return errors_list.unauthorized(res);
                } 

               

                //authorized: update resident
                await resident.update(req.body);
                return res.status(200).json({
                    success: true,
                    message: resident.id + " was updated"
                });
                
            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }            
        })

    .delete(checkAuth, async function (req, res) {
        try{
            const resident = await ResidentSQL.findByPk(req.params.residentID)
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //Remove resident from affiliation's list of residents
            const affiliation = await resident.getAffiliation()
            if (!affiliation) {
                return errors_list.resident_not_part_of_affiliation(res);
            }

            
            if (req.userData.user_type === global.system) {
                
            } else if (req.userData.user_type === global.admin) {
                console.log('multiple')
                // Verify if resident belongs to admin's affiliation
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (!admin) {
                    return errors_list.your_account_not_found(res);
                }

                if (admin.affiliationId != affiliation.id) {
                    return errors_list.accounts_not_same_affiliation(res);
                }

            } else if (req.userData.user_type === global.staff) {
                
                // Verify if resident belonds to same affiliation
                const staff = await StaffSQL.findByPk(req.userData.userID);
                if (!staff) {
                    return errors_list.your_account_not_found(res);
                }

                if (staff.affiliationId != affiliation.id) {
                    return errors_list.accounts_not_same_affiliation(res);
                }

                if(!affiliation.permission_staff_delete_resident){
                    return errors_list.staff_unauthorized_to_delete_resident(res);
                }
                
            } 
            else if(req.userData.user_type === global.EPAU) {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != resident.ResidentControllerId){
                    return res.status(401).json(
                        {
                            success: false,
                            error: 'Resident ' + req.params.residentID + ' is not under your paying account' +resident.id
                        }
                    )
                }
            } else {
                return errors_list.unauthorized(res);
            } 
            
           
            //authorized: delete resident
            await resident.destroy();
            return res.status(200).json({
                success: true,
                message:`${resident.id} will be delete in ${2} days`
            });
        
        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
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
router.post('/new-subscription',
    celebrate({ body: SignupEditValidation.residents_POST_schema }),
    checkAuth,
    async function(req,res){
        //check for duplicates in body entries
        if (req.body.group_ids && hasDuplicates(req.body.group_ids)) {
            return errors_list.group_ids_have_duplicates(res);
        }

        console.log(req.body);
        //check that the user making a new resident profile is an EPAU
        if (req.userData.user_type != global.EPAU) {
            return errors_list.unauthorized(res)
        }
        //check username and password validity
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return errors_list.username_or_password_incorrect(res);
        }

        //add the new resident profile and update EPAU info accordingly
        try{
            // Check if the epau has enough subscriptions bought
            const epau = await EPAUSQL.findByPk(req.userData.userID)
            if (!epau) {
                return res.status(400).json({
                    success: false,
                    error: "Your account doesn't exist"
                })
            }
            const epauresidents = await epau.getResidents()
            const epauEPs = await epau.getEPs()
            if ((epauresidents.length + epauEPs.length) >= epau.numberOfSubscriptions) {
                return res.status(401).json({
                    success: false,
                    error: "You dont have enough subscriptions to create another resident account"
                })
            }
            //encrypt password and create new resident profile
            let newUser = helper.encryptUserPassword(req.body.password);
                const resident = await ResidentSQL.create({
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
                    canAccessData:true,
                    user_type:global.resident,
                    profile_status: "Subscribed"
                });
            await epau.addResidents(resident) //add new resident with epau as ResidentControllerId

            return res.status(201).json({
                success: true,
                message: 'Resident created successfully',
                resident_info: resident
            });
        }
        catch(error){
            console.log(error)
            return errors_list.general(res, error);
        }
    }
)
router.post('/signup',
    celebrate({ body: SignupEditValidation.residents_POST_schema }),
    checkAuth,
    async function(req,res){
        //check for duplicates in body entries
        if (req.body.group_ids && hasDuplicates(req.body.group_ids)) {
            return errors_list.group_ids_have_duplicates(res);
        }

        console.log(req.body);
        //check that the user making a new resident profile is an EPAU
        if (req.userData.user_type != global.admin) {
            return errors_list.unauthorized(res)
        }
        //check username and password validity
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return errors_list.username_or_password_incorrect(res);
        }

        //add the new resident profile and update EPAU info accordingly
        try{
            // Check if the epau has enough subscriptions bought
            const admin = await AdminSQL.findByPk(req.userData.userID)
            if (!admin) {
                return res.status(400).json({
                    success: false,
                    error: "Your account doesn't exist"
                })
            }
            const affiliation = await admin.getAffiliation()
            if(!affiliation){
                return res.status(400).json({
                    success: false,
                    error: `AdminID: ${admin.id} does not own an affiliation`
                })
            }

            //encrypt password and create new resident profile
            let newUser = helper.encryptUserPassword(req.body.password);
                const resident = await ResidentSQL.create({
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
                    canAccessData:true,
                    user_type:global.resident,
                    profile_status: "Subscribed"
                });
                await affiliation.addResidents(resident);

            return res.status(201).json({
                success: true,
                message: 'Resident created successfully',
                resident_info: resident
            });
        }
        catch(error){
            console.log(error)
            return errors_list.general(res, error);
        }
    }
)
/* 
router.post('/signup',  celebrate({ body: SignupEditValidation.residents_POST_schema }),checkAuth,
    async function (req, res) {

        //check for duplicates in body entries
        if (req.body.group_ids && hasDuplicates(req.body.group_ids)) {
            return errors_list.group_ids_have_duplicates(res);
        }

        if (req.body.linked_account_ids && hasDuplicates(req.body.linked_account_ids)) {
            return errors_list.linkedAccount_ids_have_duplicates(res);
        }

        console.log(req.body);

        //check username and password validity
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return errors_list.username_or_password_incorrect(res);
        }

        // Add this resident to User Database
        if (req.userData.user_type === global.system) {
            try {
                if (!req.body.affiliation_id) {
                    return errors_list.affiliation_id_missing(res);
                }

                const affiliation = await AffiliationSQL.findByPk(req.body.affiliation_id);
                if (!affiliation) {
                    return errors_list.affiliation_not_found(res, req.body.affiliation_id);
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
                        return errors_list.group_ids_out_of_affiliation(res);
                    }
                }

                // Verify if linked_accounts are under the affiliation 
/*                 if (req.body.linked_account_ids) {
                    const affiliation_linked = await affiliation.getLinkedAccounts()

                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        let included = false;
                        affiliation_linked.forEach((l) => {
                            if (l.id == link) {
                                included = true;
                            }
                        })
                        if (!included) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return errors_list.linkedAccount_ids_out_of_affiliation(res);
                    }
                } 
                let newUser = helper.encryptUserPassword(req.body.password);
                const resident = await ResidentSQL.create({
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
                    canAccessData:true,
                    user_type:global.resident
                });
                await affiliation.addResidents(resident);
                // Update affiliation resident list
                // await affiliation.findByIdAndUpdate(affiliation._id, { $push: { resident_ids: resident._id } })

                // await ResidentDB.findByIdAndUpdate(resident._id, { affiliation_id: affiliation._id })

                // If no groups
                if (req.body.group_ids || req.body.linked_account_ids) {
                    // Update group's resident lists
                    if (req.body.group_ids) {
                        await resident.addGroups(req.body.group_ids)
                        // await GroupDB.update(
                        // { _id: { $in: req.body.group_ids } },
                        // { $push: { resident_ids: resident._id } },
                        // { multi: true }
                        // )
                    }

                    // Update group's resident lists
                    if (req.body.linked_account_ids) {
                        await resident.addLinkedAccounts(req.body.linked_account_ids)

                        // await LinkedAccountDB.update(
                        // { _id: { $in: req.body.linked_account_ids } },
                        // { $push: { linked_account_ids: resident._id } },
                        // { multi: true }
                        // )
                    }
                    // await resident.save();
                    // resident = deleteSaltAndHash(resident);

                }
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident.id,
                    username: resident.username
                });

            } catch (error) {
                return errors_list.general(res, error);
            }
        } else if (req.userData.user_type === global.admin) {
            try {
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

                // Verify if linked_accounts are under the affiliation 
/*                 if (req.body.linked_account_ids) {
                    const affiliation_linked = await affiliation.getLinkedAccounts()

                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        let included = false;
                        affiliation_linked.forEach((l) => {
                            if (l.id == link) {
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
                            error: "Not all linked_account_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                } 

                let newUser = helper.encryptUserPassword(req.body.password);
                const resident = await ResidentSQL.create({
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
                    canAccessData:true,
                    user_type:global.resident
                });
                await affiliation.addResidents(resident)
                // Update affiliation resident list

                // If no groups
                if (req.body.group_ids || req.body.linked_account_ids) {
                    // Update group's resident lists
                    if (req.body.group_ids) {
                        await resident.addGroups(req.body.group_ids)
                        // await GroupDB.update(
                        // { _id: { $in: req.body.group_ids } },
                        // { $push: { resident_ids: resident._id } },
                        // { multi: true }
                        // )
                    }

                    // Update group's resident lists
                    if (req.body.linked_account_ids) {
                        await resident.addLinkedAccounts(req.body.linked_account_ids)

                        // await LinkedAccountDB.update(
                        // { _id: { $in: req.body.linked_account_ids } },
                        // { $push: { linked_account_ids: resident._id } },
                        // { multi: true }
                        // )
                    }

                    return res.status(201).json({

                        id: resident.id,
                        success: true,
                        message: 'Resident created successfully',
                        username: resident.username

                    });
                    // await resident.save();
                    // resident = deleteSaltAndHash(resident);

                }
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident.id,
                    username: resident.username
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }  else if (req.userData.user_type === global.staff) {
            try {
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
                if(!affiliation.permission_staff_create_resident){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized by Affiliation to create resident'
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

                // Verify if linked_accounts are under the affiliation 
/*                 if (req.body.linked_account_ids) {
                    const affiliation_linked = await affiliation.getLinkedAccounts()

                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        let included = false;
                        affiliation_linked.forEach((l) => {
                            if (l.id == link) {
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
                            error: "Not all linked_account_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                } 

                let newUser = helper.encryptUserPassword(req.body.password);
                const resident = await ResidentSQL.create({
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
                    canAccessData:true,
                    user_type:global.resident
                });
                await affiliation.addResidents(resident)
                // Update affiliation resident list

                // If no groups
                if (req.body.group_ids || req.body.linked_account_ids) {
                    // Update group's resident lists
                    if (req.body.group_ids) {
                        await resident.addGroups(req.body.group_ids)
                        // await GroupDB.update(
                        // { _id: { $in: req.body.group_ids } },
                        // { $push: { resident_ids: resident._id } },
                        // { multi: true }
                        // )
                    }

                    // Update group's resident lists
                    if (req.body.linked_account_ids) {
                        await resident.addLinkedAccounts(req.body.linked_account_ids)

                        // await LinkedAccountDB.update(
                        // { _id: { $in: req.body.linked_account_ids } },
                        // { $push: { linked_account_ids: resident._id } },
                        // { multi: true }
                        // )
                    }

                    return res.status(201).json({

                        id: resident.id,
                        success: true,
                        message: 'Resident created successfully',
                        username: resident.username

                    });
                    // await resident.save();
                    // resident = deleteSaltAndHash(resident);

                }
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident.id,
                    username: resident.username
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

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, ResidentSQL)
})


router.post('/:residentID/request-to-affiliation/:affiliationID',
    celebrate({
    params: Joi.object().keys({
        residentID: Joi.string().length(36).required(),
        affiliationID: Joi.string().length(36).required()
    })
    }),
    checkAuth,
    async function (req, res) {
        try{

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            //get resident SQL object
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }
            
            //get affiliation SQL object
            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if(req.userData.user_type === global.EPAU) {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != resident.ResidentControllerId){
                    return res.status(401).json(
                        {
                            success: false,
                            error: 'Resident ' + req.params.residentID + ' is not under your paying account' +resident.id
                        }
                    )
                }
                //check if a request already exists for specified resident

                var existingAffilReq = await AffiliationRequestSQL.findAll({where:{residentId: req.params.residentID}
                    ,attributes:{exclude:['createdAt', 'updatedAt']}
                });

                if (existingAffilReq[0]){
                    return errors_list.affiliation_request_exists(res,req.params.residentID,existingAffilReq[0].affiliationId);
                }
                        
            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }

            //Create an affiliation request
            const newAffilRequest = await AffiliationRequestSQL.create({
                status:'Pending'
            })
            //add affiliation request for the affiliation
            await affiliation.addAffiliationrequests(newAffilRequest);
            //add affiliation request for resident
            await resident.setAffiliationrequest(newAffilRequest);        
            return res.status(201).json({
                success: true,
                message: 'Affiliation request created successfully',
               affiliation_request_id: newAffilRequest.id
            });
                
        }
        catch (error){
            return errors_list.general(res, error);
        }
    }

)

router.post('/:residentID/revoke-request-to-affiliation/:affiliationID',
    celebrate({
    params: Joi.object().keys({
        residentID: Joi.string().length(36).required(),
        affiliationID: Joi.string().length(36).required()
    })
    }),
    checkAuth,
    async function (req, res) {
        try{

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            //get resident SQL object
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }
            
            //get affiliation SQL object
            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if(req.userData.user_type === global.EPAU) {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != resident.ResidentControllerId){
                    return res.status(401).json(
                        {
                            success: false,
                            error: 'Resident ' + req.params.residentID + ' is not under your paying account' +resident.id
                        }
                    )
                }
                //find the request for specified resident and affiliation that will be revoked

                var existingAffilReq = await AffiliationRequestSQL.findAll({
                    where:{
                        residentId: req.params.residentID,
                        affiliationId: req.params.affiliationID
                    }
                    ,attributes:{exclude:['createdAt', 'updatedAt']}
                });

                //if there is no request to be revoked
                if (!existingAffilReq.resident){
                    return errors_list.affiliation_request_does_not_exist(res,req.params.residentID,req.params.affiliationID);
                }
                
                //request can only be revoked if the status is 'Pending'
                if (!existingAffilReq[0].status === 'Pending'){
                    return errors_list.fail_to_revoke_affiliation_request(res)
                }
                        
            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized ' + req.userData.user_type
                });
            }

            //Create an affiliation request
            const newAffilRequest = await AffiliationRequestSQL.destroy({
               where:{
                residentId: req.params.residentID,
                affiliationId: req.params.affiliationID
               }
            })
               
            return res.status(201).json({
                success: true,
                message: 'Affiliation request deleted successfully'
            });
                
        }
        catch (error){
            return errors_list.general(res, error);
        }
    }

)

router.post('/:residentID/accept-subscription',
    celebrate({
    params: Joi.object().keys({
        residentID: Joi.string().length(36).required()
    })
    }),
    checkAuth,
    async function (req, res) {
        try{
             //find the resident

             const resident = await ResidentSQL.findByPk(req.params.residentID);
             if (!resident) {
                 return errors_list.resident_not_found(res, req.params.residentID);
             }
            //find the resident's request
            const resAffilRequest = await AffiliationRequestSQL.findAll(
                {
                    where:{
                        residentId: req.params.residentID
                    },
                    attributes:{exclude:['createdAt', 'updatedAt']}
                }
            );
            //if there is no request found for the specified resident 
            if (!resAffilRequest[0]){
                return errors_list.affiliation_request_does_not_exist(res,req.params.residentID,req.params.affiliationID);
            }
            
           
            var affiliation;
            //check that the user is a staff and their affiliation matches the resident's request
            if(req.userData.user_type === global.staff){
                 //find the staff's affiliation
                 const you = await StaffSQL.findByPk(req.userData.userID)
                
                    if (you.affiliationId != resAffilRequest[0].affiliationId) {
                        //console.log(resAffilRequest[0]);
                        return errors_list.accounts_not_same_affiliation(res);
                    }
                    //if request is already accepted, no need to accept subscription
                    if (resAffilRequest[0].status === 'Accepted'){
                        return errors_list.affiliation_request_already_accepted(res,req.params.residentID);
                    }

                    affiliation = await you.getAffiliation()
                
            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            //change the affiliation request's status to approved
            await AffiliationRequestSQL.update({status: 'Accepted'},{where:{id:resAffilRequest[0].id}})
            //add the Resident to the affiliation               
            await affiliation.addResidents(resident);

            return res.status(200).json({
                success: true,
                message: resident.id + "'s request to affiliation "+ affiliation.id+" was accepted"
            });

        } catch(error){
            console.log(error);
            return errors_list.general(res, error);
        }
        

    }
)

//unsubscribe a resident profile
router.route('/:residentID/unsubscribe').put( celebrate({
    params: Joi.object().keys({
        residentID: Joi.string().length(36).required()
    })
    }),
    checkAuth,
    async function (req, res) {
        try{
            //find the resident
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //check the authority of user who could change the resident profile status
            //check if the user type is epau
            if (req.userData.user_type === global.system){
            
            } else if(req.userData.user_type === global.EPAU) {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != resident.ResidentControllerId){
                    return res.status(401).json(
                        {
                            success: false,
                            error: 'Resident ' + req.params.residentID + ' is not under your paying account' +resident.id
                        }
                    )
                }

            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'unauthorized'
                })
            }

            //change the resident's status to "unsubscribed"
            await ResidentSQL.update(
                {
                    profile_status: 'Unsubscribed'
                },
                {
                    where:{
                        id:resident.id
                    }
                });

            //decrement number of  subscriptions for epau
            const epauToUpdate = await EPAUSQL.findByPk(req.userData.userID);
            var newNumSubscriptions = epauToUpdate.numberOfSubscriptions - 1;
            await EPAUSQL.update(
                {
                    numberOfSubscriptions: newNumSubscriptions
                },
                {
                    where:{
                        id: req.userData.userID
                    }
                }
            );


            return res.status(200).json({
                success: true,
                message: 'Resident ' + resident.id + " is now unsubscribed "
            });
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }

)
/* router.put('/edit/change_password', checkAuth, celebrate({ body: AuthenticateValidation.change_password }), function (req, res) {
    edit_account.change_password(req, res, ResidentDB);
}) */

module.exports = router;