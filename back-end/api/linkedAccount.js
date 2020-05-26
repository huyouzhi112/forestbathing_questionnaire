"use strict";

/*
GET /api/residents/:resident_id
System, admin, linkedAccounts(this), residents(this), staff(linked to resident)

PUT /api/linkedAccounts/:linkedAccount_id
System, admin

DELETE /api/linkedAccounts/:linkedAccount_id
System, admin
*/
const express = require('express');
const router = express.Router();
const { Joi, celebrate } = require('celebrate')
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const LinkedAccountDB = require('../models/user_models/linked_accounts');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation');
const UserDB = require('../models/user_models/user');
const AdminDB = require('../models/user_models/admin');
const StaffDB = require('../models/user_models/staff');
const checkAuth = require('../middleware/check-auth')
const GroupDB = require('../models/group')
const RequestValidation = require('../request-schemas/accounts/linked_accounts');
const helper = require('../functions/helper');
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const RequestSQL = require('../sql/src/models/request');
const errors_list = require('../controllers/errors');
/* router.get('/', checkAuth, async function (req, res) {
    if (req.userData.user_type === 'System') {
        try {
            const linked_acc = await LinkedAccountDB.find().select('-__v -_id -salt -saltedHash');
            if (!linked_acc) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked account(s)'
                });
            }
            return res.status(200).json({
                linked_accounts: linked_acc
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
 */
router.route('/:linkedAccountID')
    .get(checkAuth, async function (req, res) {
        try {
            // Check authorization
            if (req.userData.user_type === 'Systems' || (req.userData.user_type === 'LinkedAccounts' && req.userData.userID == req.params.linkedAccountID)) {
                const linkedAccount = await LinkedAccountSQL.findByPk(req.params.linkedAccountID,
                    {
                        attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                        include: [
                            { model: ResidentSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name', 'birth_date'] },
                            { model: RequestSQL}
                        ]
                    });
    
                if (!linkedAccount) { return errors_list.linkedAccount_not_found(res, req.params.linkedAccountID); }
                return res.status(200).json({
                    success: true,
                    linked_account: linkedAccount
                });
            }
            
            const linkedAccount = await LinkedAccountSQL.findByPk(req.params.linkedAccountID,
                {
                    attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                    // include: [{ model: ResidentSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name', 'birth_date'] }]
                });

            if (!linkedAccount) { return errors_list.linkedAccount_not_found(res, req.params.linkedAccountID); }
            if (req.userData.user_type === 'Admins') {


                // Permission to view
                if(!linkedAccount.allowRelatedAffiliationAccessToYourProfile){
                    return errors_list.unauthorized(res);
                }
                // Verify if admin and linkedAccount belong to same affiliation
                const linkedresident = await linkedAccount.getResidents()
                if(!linkedresident){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch residents linked to the caregiver account"
                    })
                } 
                const you = await AdminSQL.findByPk(req.userData.userID)
                if(!you){return errors_list.your_account_not_found(res)}
                let verified = false
                linkedresident.forEach((r)=>{
                    if(r.affiliationId == you.affiliationId ){
                        verified = true
                    }
                })
                if(!verified){
                    return res.status(401).json({
                        success:false,
                        error:"You are not authorized to fetch this user's account"
                    })
                }

            } else if (req.userData.user_type === 'Staffs') {
                // Permission to view
                if(!linkedAccount.allowRelatedAffiliationAccessToYourProfile){
                    return errors_list.unauthorized(res);
                }
                // Verify if admin and linkedAccount belong to same affiliation
                const linkedresident = await LinkedAccountSQL.getResidents()
                if(!linkedresident){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch residents linked to the caregiver account"
                    })
                } 
                const you = await StaffSQL.findByPk(req.userData.userID)
                if(!you){return errors_list.your_account_not_found(res)}

                let verified = false
                linkedresident.forEach((r)=>{
                    if(r.affiliationId == you.affiliationId ){
                        verified = true
                    }
                })
                if(!verified){
                    return res.status(401).json({
                        success:false,
                        error:"You are not authorized to fetch this user's account"
                    })
                }
            } else if (req.userData.user_type === 'Residents') {
                //Verify if resident is getting one of his own linkedAccounts
                const resident = await ResidentSQL.findByPk(req.userData.userID);
                let verified = false;
                const rl = await resident.getLinkedAccounts();
                rl.forEach((r) => {
                    if (r.id == req.params.linkedAccountID) {
                        verified = true
                    }
                })
                if (!verified) { return errors_list.unauthorized(res); }

            } else {
                return errors_list.unauthorized(res);
            }

            return res.status(200).json({
                success: true,
                linked_account: linkedAccount
            });
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    })

    .put(checkAuth,

        celebrate({
            params: Joi.object().keys({
                linkedAccountID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.accounts_PUT_schema
        }),

        async function (req, res) {
            try {
                // Prevent req.body to change senstive information
                delete req.body.affiliationId;
                delete req.body.username;
                delete req.body.password;
                delete req.body.createdAt;
                delete req.body.updatedAt

                const linkedAccount = await LinkedAccountSQL.findByPk(req.params.linkedAccountID)
                if (!linkedAccount) {
                    return errors_list.linkedAccount_not_found(res, req.params.linkedAccountID);
                }

                if (req.userData.user_type === 'Systems' || (req.userData.user_type == 'LinkedAccounts' && req.userData.userID == req.params.linkedAccountID)) {

                } /* else if (req.userData.user_type === 'Admins') {
                    console.log('multiple')
                    // Remove linkedAccount

                    //Remove linkedAccount from affiliation's list of linkedAccounts
                    const affiliation = await linkedAccount.getAffiliation()
                    if (!affiliation) {
                        return errors_list.linkedAccount_not_part_of_affiliation(res);
                    }

                    // Verify if linkedAccount belonds to admin's affiliation
                    const admin = await AdminSQL.findByPk(req.userData.userID);
                    if (!admin) {
                        return errors_list.your_account_not_found(res);
                    }

                    if (admin.affiliationId != affiliation.id) {
                        return errors_list.unauthorized(res);
                    }

                } else if (req.userData.user_type === 'Staffs') {
                    // Remove linkedAccount
                    //Remove linkedAccount from affiliation's list of linkedAccounts
                    const affiliation = await linkedAccount.getAffiliation();
                    if (!affiliation) {
                        return errors_list.linkedAccount_not_part_of_affiliation(res);
                    }

                    // Verify if linkedAccount belongs to admin's affiliation
                    const staff = await StaffSQL.findByPk(req.userData.userID);
                    if (!staff) {
                        return errors_list.your_account_not_found(res);
                    }

                    if (staff.affiliationId != affiliation.id) {
                        return errors_list.unauthorized(res);
                    }

                    //verify the affiliation allows staff to edit
                    if (!affiliation.permission_staff_edit_linked) {
                        return errors_list.staff_unauthorized_to_edit_linkedAccount(res);
                    }

                }  */else {
                    return errors_list.unauthorized(res);
                }

                await linkedAccount.update(req.body)
                return res.status(200).json({
                    success: true,
                    message: linkedAccount.id + " was updated"
                });

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }

        }
    )

    // Delete LinkedAccount
    .delete(checkAuth, async function (req, res) {
        const linkedAccount = await LinkedAccountSQL.findByPk(req.params.linkedAccountID)
        if (!linkedAccount) { return errors_list.linkedAccount_not_found(res, req.params.linkedAccountID); }

        //Remove linkedAccount from affiliation's list of linkedAccounts
        // const affiliation = await linkedAccount.getAffiliation()
        // if (!affiliation) { return errors_list.linkedAccount_not_part_of_affiliation(res); }

        if (req.userData.user_type === 'Systems') {

        }/*  else if (req.userData.user_type === 'Admins') {
            // Remove linkedAccount
            try {
                // Verify if linkedAccount belonds to admin's affiliation
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (!admin) { return errors_list.your_account_not_found(res); }

                if (admin.affiliationId != affiliation.id) { return errors_list.unauthorized(res); }

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }

        } else if (req.userData.user_type === 'Staffs') {
            // Remove linkedAccount
            try {
                // Verify if linkedAccount belonds to admin's affiliation
                const staff = await StaffSQL.findByPk(req.userData.userID);
                if (!staff) { return errors_list.your_account_not_found(res); }

                if (staff.affiliationId != affiliation.id) { return errors_list.unauthorized(res); }

                if (!affiliation.permission_staff_delete_linked) { return errors_list.staff_unauthorized_to_delete_linkedAccount(res); }

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }  */else {
            return errors_list.unauthorized(res);
        }

        try {
            await linkedAccount.destroy()
            // Update group's linkedAccount lists
            return res.status(200).json({
                success: true,
                message: linkedAccount.id + " was deleted and Affiliation's linkedAccount list updated successfuly"
            });
        } catch (error) {
            return errors_list.general(res, error);
        }
    })
router.get('/get-requests/:linkedAccountID/',async function(req,res){
    try{
        if(req.userData.user_type=='Systems'||req.userData.user_type=='LinkedAccount' && req.userData.userID == req.params.linkedAccountID){
            const requests = await RequestSQL.findAll({
                where:{linkedAccountId:req.params.linkedAccountID},
                include:[
                    {model:AdminSQL,attributes:['first_name','last_name'], include:[{model:AffiliationSQL}]},
                    {model:ResidentSQL,attributes:['first_name','last_name']},
                ]
            })
            return res.status(200).json({
                success:true,
                requests:requests
            })
        }else{
            return errors_list.unauthorized(res);
        }
    }catch(error){
        return errors_list.general(res, error);
    }
})
    
// Remove linking from two accounts
router.put('/remove/:linkedAccountID/:resUserID', checkAuth,
    celebrate({ params: RequestValidation.linked_accounts_PUT_remove_linkedAccountID_resUserID_schema }),
    async function (req, res) {
        const linkedAccount = await LinkedAccountSQL.findByPk(req.params.linkedAccountID)
        if (!linkedAccount) { return errors_list.linkedAccount_not_found(res, req.params.linkedAccountID); }

        const resident = await ResidentSQL.findByPk(req.params.resUserID)
        if (!resident) { return errors_list.resident_not_found(res, req.params.resUserID); }

        if (resident.affiliationId != linkedAccount.affiliationId) { return errors_list.accounts_not_same_affiliation(res); }

        const resident_linked = await resident.getLinkedAccounts()
        let exists = false
        resident_linked.forEach((l) => {
            if (l.id == req.params.linkedAccountID) {
                exists = true
            }
        })
        if (!exists) {
            return res.status(500).json({
                success: false,
                error: 'These accounts are not linked'
            });
        }
        if (req.userData.user_type === 'Systems') {
        } else if (req.userData.user_type === 'Admins') {
            try {
                // Verify if admin and linkedAccount belong to same affiliation
                const you = await AdminSQL.findByPk(req.userData.userID)
                if (you.affiliationId != linkedAccount.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of linkedAccount ID: ' + req.params.linkedAccountID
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
                const you = await StaffSQL.findByPk(req.userData.userID)
                if (you.affiliationId != linkedAccount.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                    });
                }
                const affiliation = await you.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Affiliation not found',
                    });
                }
                if (!affiliation.permission_staff_edit_linked) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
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
        await resident.removeLinkedAccounts(linkedAccount)
        return res.status(200).json({
            success: true,
            message: 'Resident and Linked Account are unlinked now.'
        });
        if (req.userData.user_type === 'User' && req.params.resUserID === req.userData.userID) {
            try {
                // Get user
                const user = await UserDB.findById(req.userData.userID);
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch user ID: ' + req.userData.userID
                    });
                }
                // Get linked account
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.params.linkedAccountID
                    });
                }
                // Check if linkedAccount exists in User and linkedAccount
                if (!user.linked_account_ids.toString().includes(req.params.linkedAccountID) || !linkedAccount.linked_account_ids.toString().includes(req.userData.userID)) {
                    return res.status(401).json({
                        success: false,
                        error: "These accounts are not linked"
                    });
                }
                // remove linkedAccount from user's linkedaccounts 
                /*             user.linked_account_ids.forEach(function(eachAccount, index) {
                                if (eachAccount.toString() === req.params.linkedAccountID) {
                                    user.linked_account_ids.splice(index, 1);
                                }
                            });
                            // remove user from linkedAccount's linkedaccounts
                            linkedAccount.linked_account_ids.forEach(function(eachAccount, index) {
                                if (eachAccount.toString() === req.userData.userID) {
                                    linkedAccount.linked_account_ids.splice(index, 1);
                                }
                            })
                            await linkedAccount.save();
                            await user.save(); */
                await UserDB.findByIdAndUpdate(user._id, { $pull: { linked_account_ids: linkedAccount._id } })
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id, { $pull: { linked_account_ids: user._id } })

                return res.status(200).json({
                    success: true,
                    message: 'Successfully removed linking between the accounts'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Resident' && req.params.resUserID === req.userData.userID) {
            try {
                // Get resident
                const resident = await ResidentDB.findById(req.userData.userID);
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.userData.userID
                    });
                }
                // Get linked account
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.params.linkedAccountID
                    });
                }
                // Check if linkedAccount exists in User and linkedAccount
                if (!resident.linked_account_ids.toString().includes(req.params.linkedAccountID) || !linkedAccount.linked_account_ids.toString().includes(req.userData.userID)) {
                    return res.status(401).json({
                        success: false,
                        error: "These accounts are not linked"
                    });
                }
                // remove linkedAccount from user's linkedaccounts 
                // resident.linked_account_ids.forEach(function(eachAccount, index) {
                //     if (eachAccount.toString() === req.params.linkedAccountID) {
                //         resident.linked_account_ids.splice(index, 1);
                //     }
                // })
                // // remove user from linkedAccount's linkedaccounts
                // linkedAccount.linked_account_ids.forEach(function(eachAccount, index) {
                //     if (eachAccount.toString() === req.userData.userID) {
                //         linkedAccount.linked_account_ids.splice(index, 1);
                //     }
                // })
                // await linkedAccount.save();
                // await resident.save();
                await ResidentDB.findByIdAndUpdate(resident._id, { $pull: { linked_account_ids: linkedAccount._id } })
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id, { $pull: { linked_account_ids: resident._id } })
                return res.status(200).json({
                    success: true,
                    message: 'Successfully removed linking between the accounts'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                //Verify if the Resident and LinkedAccount are under Admin's affiliation.
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch affiliation associated with your account'
                    });
                }
                //Verify if the Resident and LinkedAccount are under Admin's affiliation.
                if (!affiliation.linked_account_ids.toString().includes(req.params.linkedAccountID) || !affiliation.resident_ids.toString().includes(req.params.resUserID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized to link these two accounts'
                    });
                }
                // Get resident
                const resident = await ResidentDB.findById(req.params.resUserID);
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.params.resUserID
                    });
                }
                // Get linked account
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.params.linkedAccountID
                    });
                }

                // Check if linkedAccount exists in User and linkedAccount
                if (!resident.linked_account_ids.toString().includes(req.params.linkedAccountID) || !linkedAccount.linked_account_ids.toString().includes(req.params.resUserID)) {
                    return res.status(401).json({
                        success: false,
                        error: "These accounts are not linked"
                    });
                }
                // // remove linkedAccount from user's linkedaccounts 
                // resident.linked_account_ids.forEach((eachAccount, index)=> {

                //     if (eachAccount == req.params.linkedAccountID) {
                //         resident.linked_account_ids.splice(index, 1);
                //     }
                // })
                // // remove user from linkedAccount's linkedaccounts
                // linkedAccount.linked_account_ids.forEach((eachAccount, index)=> {
                //     if (eachAccount == req.params.resUserID) {
                //         linkedAccount.linked_account_ids.splice(index, 1);
                //     }
                // })
                // await linkedAccount.save();
                // await resident.save();
                await ResidentDB.findByIdAndUpdate(resident._id, { $pull: { linked_account_ids: linkedAccount._id } })
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id, { $pull: { linked_account_ids: resident._id } })
                return res.status(200).json({
                    success: true,
                    message: 'Successfully removed linking between the accounts'
                });
            } catch (error) {
                console.log(error);
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staff') {
            try {
                //Verify if the Resident and LinkedAccount are under Admin's affiliation.
                const group = await GroupDB.findOne({ staff_ids: req.userData.userID, resident_ids: req.params.resUserID });
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: 'Not witin same group as resident'
                    });
                }

                // Get resident
                const resident = await ResidentDB.findById(req.params.resUserID);
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.params.resUserID
                    });
                }
                // Get linked account
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.params.linkedAccountID
                    });
                }
                // Check if linkedAccount exists in User and linkedAccount
                if (!resident.linked_account_ids.toString().includes(req.params.linkedAccountID) || !linkedAccount.linked_account_ids.toString().includes(req.params.resUserID)) {
                    return res.status(401).json({
                        success: false,
                        error: "These accounts are not linked"
                    });
                }
                // remove linkedAccount from user's linkedaccounts 
                // resident.linked_account_ids.forEach(function(eachAccount, index) {
                //     if (eachAccount.toString() === req.params.linkedAccountID) {
                //         resident.linked_account_ids.splice(index, 1);
                //     }
                // })
                // // remove user from linkedAccount's linkedaccounts
                // linkedAccount.linked_account_ids.forEach(function(eachAccount, index) {
                //     if (eachAccount.toString() === req.params.resUserID) {
                //         linkedAccount.linked_account_ids.splice(index, 1);
                //     }
                // })
                // await linkedAccount.save();
                // await resident.save();
                await ResidentDB.findByIdAndUpdate(resident._id, { $pull: { linked_account_ids: linkedAccount._id } })
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id, { $pull: { linked_account_ids: resident._id } })
                return res.status(200).json({
                    success: true,
                    message: 'Successfully removed linking between the accounts'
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
                error: 'Error you should not have any linked accounts'
            });
        }
    })

router.post('/link-user-resident', checkAuth,
    celebrate({ body: RequestValidation.linked_accounts_POST_link_user_resident_schema }),
    async function (req, res) {
        const linkedAccount = await LinkedAccountSQL.findByPk(req.body.linked_account_id)
        if (!linkedAccount) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch linkedAccount ID: ' + req.body.linked_account_id
            });
        }
        const resident = await ResidentSQL.findByPk(req.body.resident_id)
        if (!resident) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch resident ID: ' + req.body.resident_id
            });
        }
        if (resident.affiliationId != linkedAccount.affiliationId) {
            return res.status(500).json({
                success: false,
                error: 'These accounts are not apart of the same affiliation'
            });
        }

        if (req.userData.user_type === 'Systems') {
        } else if (req.userData.user_type === 'Admins') {
            try {
                // Verify if admin and linkedAccount belong to same affiliation
                const you = await AdminSQL.findByPk(req.userData.userID)
                if (you.affiliationId != linkedAccount.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of linkedAccount ID: ' + req.params.linkedAccountID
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
                const you = await StaffSQL.findByPk(req.userData.userID)
                if (you.affiliationId != linkedAccount.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                    });
                }
                const affiliation = await you.getAffiliation()
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Affiliation not found',
                    });
                }
                if (!affiliation.permission_staff_edit_linked) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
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
        const linked_residents = await linkedAccount.getResidents()
        let alreadyWithin = false
        linked_residents.forEach((r) => {
            if (r.id == req.body.resident_id) {
                alreadyWithin = true
            }
        })
        if (alreadyWithin) {
            return res.status(400).json({
                success: false,
                message: 'These two accounts are already linked'
            });
        }
        await resident.addLinkedAccounts(linkedAccount)
        return res.status(200).json({
            success: true,
            message: 'Resident and LinkedAccount are both linked now.'
        });
        if (req.userData.user_type === 'Admin') {
            try {
                if (!req.body.resident_id || !req.body.linked_account_id) {
                    return res.status(404).json({
                        success: false,
                        error: 'Bad request'
                    });
                }
                //Verify if the Resident and LinkedAccount are under Admin's affiliation.
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch affiliation associated with your account'
                    });
                }
                //Verify if the Resident and LinkedAccount are under Admin's affiliation.
                if (!affiliation.linked_account_ids.toString().includes(req.body.linked_account_id) || !affiliation.resident_ids.toString().includes(req.body.resident_id)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized to link these two accounts'
                    });
                }
                //Find LinkedAccount
                const linkedAccount = await LinkedAccountDB.findById(req.body.linked_account_id);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.body.linked_account_id
                    });
                }
                //Find Resident
                const resident = await ResidentDB.findById(req.body.resident_id);
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.userData.userID
                    });
                }
                // Verify if already linked
                if (resident.linked_account_ids.toString().includes(linkedAccount._id) || linkedAccount.linked_account_ids.toString().includes(resident._id)) {
                    return res.status(500).json({
                        success: false,
                        error: 'These accounts are already linked'
                    });
                }
                /*             // Update resident's linked account's list
                            resident.linked_account_ids.push(linkedAccount);
                            // Update LinkedAccount's linkedaccount's list
                            linkedAccount.linked_account_ids.push(resident);
                            await resident.save();
                            await linkedAccount.save(); */
                await ResidentDB.findByIdAndUpdate(resident._id, { $push: { linked_account_ids: linkedAccount._id } })
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id, { $push: { linked_account_ids: resident._id } })
                return res.status(200).json({
                    success: true,
                    message: 'Resident and LinkedAccount are both linked now.'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staff') {
            try {
                if (!req.body.resident_id || !req.body.linked_account_id) {
                    return res.status(404).json({
                        success: false,
                        error: 'Bad request'
                    });
                }
                // Find a group that includes staff and resident in same place
                const group = await GroupDB.findOne({ staff_ids: req.userData.userID, resident_ids: req.body.resident_id });
                if (!group) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch group same as resident's group"
                    });
                }
                //Find LinkedAccount
                const linkedAccount = await LinkedAccountDB.findById(req.body.linked_account_id);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.body.linked_account_id
                    });
                }
                // Verify if linked account is under same affiliation
                console.log(linkedAccount.affiliation_id, group.affiliation_id)
                if (linkedAccount.affiliation_id.toString() != group.affiliation_id.toString()) {
                    return res.status(401).json({
                        success: false,
                        error: "Linked account not within your affiliation"
                    });
                }
                //Find Resident
                const resident = await ResidentDB.findById(req.body.resident_id);
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.userData.userID
                    });
                }
                // Verify if already linked
                if (resident.linked_account_ids.toString().includes(linkedAccount._id) || linkedAccount.linked_account_ids.toString().includes(resident._id)) {
                    return res.status(500).json({
                        success: false,
                        error: 'These accounts are already linked'
                    });
                }
                // Update resident's linked account's list
                // resident.linked_account_ids.push(linkedAccount);
                // // Update LinkedAccount's linkedaccount's list
                // linkedAccount.linked_account_ids.push(resident);
                // await resident.save();
                // await linkedAccount.save();
                await ResidentDB.findByIdAndUpdate(resident._id, { $push: { linked_account_ids: linkedAccount._id } })
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id, { $push: { linked_account_ids: resident._id } })
                return res.status(200).json({
                    success: true,
                    message: 'Resident and LinkedAccount are both linked now.'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'LinkedAccount') {
            try {
                if (!req.body.user_id) {
                    return res.status(404).json({
                        success: false,
                        error: 'Bad request'
                    });
                }
                // User   
                const user = await UserDB.findById(req.body.user_id);
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch userID: ' + req.body.user_id
                    });
                }
                // Linked account
                const linkedAccount = await LinkedAccountDB.findById(req.userData.userID);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' + req.userData.userID
                    });
                }
                // Check if accounts already linked
                if (linkedAccount.linked_account_ids.toString().includes(user._id)) {
                    return res.status(500).json({
                        success: false,
                        error: "These accounts are already linked"
                    });
                }
                // If part of affiliation dont send
                if (linkedAccount.affiliation_id || user.affiliation_id) {
                    console.log(linkedAccount.affiliation_id);
                    console.log(user.affiliation_id)
                    return res.status(500).json({
                        success: false,
                        error: "These accounts are apart of an affiliation, please speak to the supervisor of the affiliation"
                    });
                }
                // Check if already sent a request
                if (user.requests_to_link.toString().includes(req.userData.userID)) {
                    return res.status(500).json({
                        success: false,
                        error: "You have already sent a request to this user"
                    });
                }
                // user.requests_to_link.push(linkedAccount);
                // await user.save();
                await UserDB.findByIdAndUpdate(user._id, { $push: { requests_to_link: linkedAccount._id } })
                // await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$push:{linked_account_ids:resident._id}})

                return res.status(200).json({
                    success: true,
                    message: 'Successfully sent request to userID: ' + req.body.user_id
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

//  router.post('/user_accept/:accept/:request_to_link',checkAuth,
//     celebrate({params:RequestValidation.linked_accounts_POST_user_accept_request_to_link_schema}),
//     async function(req,res){
//     if (req.userData.user_type === 'User') {
//         try {    
//             // Find user and get their requests to match with the req.params.request_to_link
//             const user = await UserDB.findById(req.userData.userID);
//             if (!user) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch user ID: ' +  req.userData.userID
//                 });
//             }
//             const linkedAccount = await LinkedAccountDB.findById(req.params.request_to_link);
//             if (!linkedAccount) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch linked AccountID: ' + req.params.request_to_link
//                 });
//             }
//             // Check match
//             if (!user.requests_to_link.toString().includes(req.params.request_to_link)) {
//                 return res.status(404).json({
//                     success: false,
//                     error: "This user has not sent you a request"
//                 });
//             }
//             // If also they accepted
//             if (req.params.accept === 'accept') {
//                 // user.requests_to_link.forEach(function(eachReq, index) {
//                 //     //Remove the request from user's requests array
//                 //     if (eachReq.toString() === req.params.request_to_link) {
//                 //         user.requests_to_link.splice(index, 1);
//                 //         // Update user's linked accounts
//                 //         user.linked_account_ids.push(linkedAccount);
//                 //         // Save
//                 //     }
//                 // });
//                 // await user.save();
//                 await UserDB.findByIdAndUpdate(user._id,{$pull:{requests_to_link:req.params.request_to_link}})
//                 await UserDB.findByIdAndUpdate(user._id,{$push:{linked_account_ids:linkedAccount._id}})

//                 // Update linked account's Linkedaccounts
//                 // linkedAccount.linked_account_ids.push(user);
//                 // await linkedAccount.save();
//                 await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$push:{linked_account_ids:user._id}})

//                 return res.status(200).json({
//                     success: true,
//                     message:'Successfully accepted request, your accounts are now linked'
//                 });
//             } else if (req.params.accept === 'reject') {
//                 // If didn't accept, find the request and delete
//                 // user.requests_to_link.forEach(function(eachReq, index) {
//                 //     if (eachReq.toString() === req.params.request_to_link) {
//                 //         user.requests_to_link.splice(index, 1);
//                 //     }
//                 // });
//                 // await user.save();
//                 await UserDB.findByIdAndUpdate(user._id,{$pull:{requests_to_link:req.params.request_to_link}})

//                 return res.status(200).json({
//                     success: true,
//                     message:'Successfully rejected request'
//                 });
//             } else {
//                 return res.status(400).json({
//                     success: false,
//                     error: 'Your request can be either accept or reject'
//                 });
//             }
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     } else {
//         return res.status(401).json({
//             success: false,
//             error: 'Unauthorized' 
//         });
//     }
//     })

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
router.post('/signup', checkAuth, celebrate({ body: SignupEditValidation.linked_POST_schema }),
    async function (req, res) {
        if (req.body.linked_account_ids && hasDuplicates(req.body.linked_account_ids)) {
            return errors_list.linkedAccount_ids_have_duplicates(res);
        }
        //this needs to stay since joi does not mark password as required
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return errors_list.username_or_password_incorrect(res);
        }

        // Add this resident to User Database
        if (req.userData.user_type === 'Systems') {
            /*             try {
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
            
                            // Verify if linked_accounts are under the affiliation 
                            if (req.body.linked_account_ids) {
                                const residents = await affiliation.getResidents()
            
                                let verified = true;
                                req.body.linked_account_ids.forEach((link) => {
                                    let included = false;
                                    residents.forEach((l) => {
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
                            const linkedAccount = await LinkedAccountSQL.create({
                                username: req.body.username,
                                salt: newUser.salt || '',
                                saltedHash: newUser.saltedHash || '',
                                first_name: req.body.first_name,
                                middle_name: req.body.middle_name || '',
                                last_name: req.body.last_name,
                                // birth_date: new Date(req.body.birth_date),
                                // age: req.body.age || -1,
                                // gender: req.body.gender || '',
                                email: req.body.email || '',
                                // country: req.body.country || '',
                                // session_ids: [],
                                // status: req.body.status || '',
                                // subscription_status: true,
                            });
                            await affiliation.addLinkedAccounts(linkedAccount)
                            // Update affiliation resident list
                            // If no groups
                            if (req.body.linked_account_ids) {
                                // Update group's resident lists
                                if (req.body.linked_account_ids) {
                                    await linkedAccount.addResidents(req.body.linked_account_ids)
                                }
            
                                return res.status(201).json({
            
                                    id: linkedAccount.id,
                                    success: true,
                                    message: 'Caregiver created successfully',
                                    username: linkedAccount.username
            
                                });
            
                            }
                            return res.status(201).json({
                                success: true,
                                message: 'Caregiver created successfully',
                                id: linkedAccount.id,
                                username: linkedAccount.username
                            });
                        } catch (error) {
                            return res.status(500).json({
                                success: false,
                                error: error.message
                            });
                        } */
        } /* else if (req.userData.user_type === 'Admins') {
            try {
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return errors_list.admin_not_found(res, req.userData.userID);
                }
                const affiliation = await admin.getAffiliation()
                if (!affiliation) {
                    return errors_list.affiliation_admin_association_failure(res);
                }

                // Verify if linked_accounts are under the affiliation 
                if (req.body.linked_account_ids) {
                    const residents = await affiliation.getResidents()

                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        let included = false;
                        residents.forEach((l) => {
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
                const linkedAccount = await LinkedAccountSQL.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    // birth_date: new Date(req.body.birth_date),
                    // age: req.body.age || -1,
                    // gender: req.body.gender || '',
                    email: req.body.email || '',
                    // country: req.body.country || '',
                    // session_ids: [],
                    // status: req.body.status || '',
                    // subscription_status: true,
                    allowRelatedAffiliationAccessToYourProfile: req.body.allowRelatedAffiliationAccessToYourProfile || false,
                });
                // await affiliation.addLinkedAccounts(linkedAccount)
                // Update affiliation resident list
                // If no groups
                if (req.body.linked_account_ids) {
                    // Update group's resident lists
                    await linkedAccount.addResidents(req.body.linked_account_ids)
                }
                return res.status(201).json({
                    success: true,
                    message: 'Caregiver created successfully',
                    id: linkedAccount.id,
                    username: linkedAccount.username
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
                    return errors_list.staff_not_found(res, req.userData.userID);
                }

                const affiliation = await staff.getAffiliation()
                if (!affiliation) {
                    return errors_list.affiliation_staff_association_failure(res);
                }

                if (!affiliation.permission_staff_create_linked) {
                    return errors_list.staff_unauthorized_to_create_linkedAccount(res);
                }

                // Verify if linked_accounts are under the affiliation 
                if (req.body.linked_account_ids) {
                    const residents = await affiliation.getResidents()

                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        let included = false;
                        residents.forEach((l) => {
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
                const linkedAccount = await LinkedAccountSQL.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    // birth_date: new Date(req.body.birth_date),
                    // age: req.body.age || -1,
                    // gender: req.body.gender || '',
                    email: req.body.email || '',
                    // country: req.body.country || '',
                    // session_ids: [],
                    // status: req.body.status || '',
                    // subscription_status: true,
                    allowRelatedAffiliationAccessToYourProfile: req.body.allowRelatedAffiliationAccessToYourProfile || false,

                });
                // await affiliation.addLinkedAccounts(linkedAccount)
                // Update affiliation resident list
                // If no groups
                if (req.body.linked_account_ids) {
                    // Update group's resident lists
                    await linkedAccount.addResidents(req.body.linked_account_ids)
                }
                return res.status(201).json({
                    success: true,
                    message: 'Caregiver created successfully',
                    id: linkedAccount.id,
                    username: linkedAccount.username
                });

            } catch (error) {
                console.log(error)
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }

        }  */else /* if (req.userData.user_type === 'Unauthorized') */ {
            let newUser = helper.encryptUserPassword(req.body.password);
            const linkedAccount = await LinkedAccountSQL.create({
                username: req.body.username,
                salt: newUser.salt || '',
                saltedHash: newUser.saltedHash || '',
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                // birth_date: new Date(req.body.birth_date),
                // age: req.body.age || -1,
                // gender: req.body.gender || '',
                email: req.body.email || '',
                // country: req.body.country || '',
                // session_ids: [],
                // status: req.body.status || '',
                // subscription_status: true,
                allowRelatedAffiliationAccessToYourProfile: req.body.allowRelatedAffiliationAccessToYourProfile || true,
            });
            return res.status(201).json({
                success: true,
                message: 'Caregiver created successfully',
                id: linkedAccount.id,
                username: linkedAccount.username
            });
        }/*  else {
            return errors_list.unauthorized(res);
        } */

    })
// REDUNDANT: Just use /linked_accounts/:linkedAccountID
/* router.get('/linked_to/:userID/:user_type', async function (req, res) {
    const userType = ['residents', 'linked_accounts']
    if (!userType.includes(req.params.user_type)) {
        return res.status(400).json({
            success: false,
            err: "User type parameter is not correct"
        })
    }
    const type = req.params.user_type
    try {
        let linkedaccounts
        if (type == 'residents') {
            linkedaccounts = await LinkedAccountDB.find({ linked_account_ids: req.params.userID })

        } else if (type == 'linked_accounts') {
            linkedaccounts = await ResidentDB.find({ linked_account_ids: req.params.userID })

        } else {
            return res.status(500).json({
                success: false,
                err: "Unable to fetch associated linked_accounts"
            })
        }
        return res.status(200).json({
            success: true,
            linked_accounts: linkedaccounts
        })
    } catch (err) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}) */
router.post('/login', celebrate({ body: AuthenticateValidation.login }), async function (req, res) {
    login.login(req, res, LinkedAccountSQL);
})
// router.put('/edit/change_password',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
//     edit_account.change_password(req,res,LinkedAccountDB);
// })

router.post('/request-admin-link-to-resident/:residentID', checkAuth,
    celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().length(36).required()
        }),
    }),

    async function (req, res) {
        try {
            //1. check if resident exists, get resident---------------------------------------------------------------------------------
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //2. check that the linked account exists, this request must come from a linked account---------------------------------------
            if (req.userData.user_type !== 'LinkedAccounts') {
                return errors_list.unauthorized(res);
            }

            const linkedAccount = await LinkedAccountSQL.findByPk(req.userData.userID);
            if (!linkedAccount) {
                return errors_list.linkedAccount_not_found(res, req.userData.userID);
            }

            //3. get the admin in charge of the resident---------------------------------------------------------------------------------
            const affiliation = await AffiliationSQL.findByPk(resident.affiliationId);
            if (!affiliation) {
                return errors_list.affiliation_not_found(res, resident.affiliationId);
            }

            const admin = await affiliation.getAdmin();
            if (!admin) {
                return errors_list.affiliation_admin_association_failure(res);
            }

            //4. check that the resident is not already linked with the account-----------------------------------------------------------
            const linked_residents = await linkedAccount.getResidents()
            let already_linked = false;

            linked_residents.forEach((r) => {
                if (r.id == req.params.residentID) {
                    already_linked = true;
                }
            });
            if (already_linked) { return errors_list.resident_account_already_linked(res); }

            //5. check if a request has already been sent-------------------------------------------------------------------------------
            const admin_reqs = await RequestSQL.findAll({ where: { adminId: admin.id } });
            let already_sent = false;

            admin_reqs.forEach(r => {
                if (r.userId == req.params.residentID && r.linkedAccountId == req.userData.userID) {
                    already_sent = true;
                }
            })
            if (already_sent) { return errors_list.already_requested(res); }

            //6. send request!---------------------------------------------------------------------------------------------------------
            const newRequest = await RequestSQL.create({
                userId: req.params.residentID,
                adminId: admin.id,
                linkedAccountId: req.userData.userID,
                sender_type: "LinkedAccount",
                receiver_type: "Admin",
                status: "Pending",
                user_type: "Resident"
            })

            return res.status(200).json({
                success: true,
                message: 'Successfully sent request to userID: ' + admin.id
            });

        } catch (error) {
            return errors_list.general(res, error);
        }
    })
module.exports = router;