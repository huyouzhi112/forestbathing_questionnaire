"use strict";

const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');
const global = require('../controllers/globals.js');
// Connect to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const AffiliationRequestSQL = require('../sql/src/models/long_term_care_models/affiliation_request')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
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
const videoSteamingController = require('../controllers/videostreaming')

// Routing
router.route('/affiliation-remove-many')
    .delete(checkAuth, async function (req, res) {
        try {
            if(!req.body.user_ids){
                return res.status(400).json({
                    success:false,
                    error:"Please provide user_ids to delete"
                })
            }

            let affiliation
            let requestor
            if (req.userData.user_type === global.admin) {
                // Verify if resident belongs to admin's affiliation
                requestor = await AdminSQL.findByPk(req.userData.userID);
                if (!requestor) {
                    return errors_list.your_account_not_found(res);
                }
                affiliation = await AffiliationSQL.findByPk(requestor.affiliationId)
                if (!affiliation) {
                    throw Error("Your staff account is not connected to an affiliation")
                }
            } else if (req.userData.user_type === global.staff) {

                // Verify if resident belonds to same affiliation
                requestor = await StaffSQL.findByPk(req.userData.userID);
                if (!requestor) {
                    return errors_list.your_account_not_found(res);
                }
                affiliation = await AffiliationSQL.findByPk(requestor.affiliationId)
                if (!affiliation) {
                    throw Error("Your staff account is not connected to an affiliation")
                }
                if (!affiliation.permission_staff_delete_resident) {
                    return errors_list.staff_unauthorized_to_delete_resident(res);
                }
            }
            else {
                return errors_list.unauthorized(res);
            }
            const residents = await ResidentSQL.findAll({
                where: {
                    id: req.body.user_ids,
                }
            })

            let promises = []
            req.body.user_ids.forEach((r)=>{
                promises.push(videoSteamingController.removeSession(r,global.resident))
            })
            await Promise.all(promises)
            //authorized: delete resident
            await affiliation.removeResident(req.body.user_ids)
            
            // await residents.destroy();
            return res.status(200).json({
                success: true,
                message: `The residents have been removed from your affiliation however their accounts still exist`
            });

        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
        }
    })
// Have to check for GET method
router.route('/:residentID/minimized')
    .get(checkAuth, async function (req, res) {
        try {

            //first try to get resident from database
            const resident = await ResidentSQL.findByPk(req.params.residentID,
                {
                    attributes: { exclude: ['updatedAt', 'salt', 'saltedHash'] },
                    include: [
                        { model: EPAUSQL, foreignKey: 'ResidentControllerId', as: 'ResidentController', attributes: ['id', 'first_name', 'last_name','email'] },
                    ]
                }
            );
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            return res.status(200).json({
                success: true,
                resident: resident,
            });


        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }

    })

router.route('/:residentID')
    .get(checkAuth, async function (req, res) {
        try {

            //first try to get resident from database
            const resident = await ResidentSQL.findByPk(req.params.residentID,
                {
                    attributes: { exclude: ['updatedAt', 'salt', 'saltedHash'] },
                    include: [
                        { model: EPAUSQL, foreignKey: 'ResidentControllerId', as: 'ResidentController', attributes: ['id', 'first_name', 'last_name'] },
                        { model:GroupSQL, as:global.group, through: { attributes: [] }, attributes: ['id', 'group_name', 'description'] },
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
                friendRequestsSentByUser: friendRequestsSentByUser,
                friendRequestsSentToUser: friendRequestsSentToUser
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
            try {
                // Prevent req.body to change sensitive information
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
                /* if (req.userData.user_type === global.system) {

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

                    if (!affiliation.permission_staff_edit_resident) {
                        return errors_list.staff_unauthorized_to_edit_resident(res);
                    }

                }
                else  */if (req.userData.user_type === global.EPAU) {
                    //check that epau id matches resident's ResidentControllerId
                    if (req.userData.userID != resident.ResidentControllerId) {
                        return res.status(401).json(
                            {
                                success: false,
                                error: 'Resident ' + req.params.residentID + ' is not under your paying account' + resident.id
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

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, ResidentSQL)
})


/* router.put('/edit/change_password', checkAuth, celebrate({ body: AuthenticateValidation.change_password }), function (req, res) {
    edit_account.change_password(req, res, ResidentDB);
}) */

module.exports = router;