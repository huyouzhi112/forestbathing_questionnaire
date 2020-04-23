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
const {Joi,celebrate}=require('celebrate')
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const LinkedAccountDB = require('../models/user_models/linked_accounts');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB=require('../models/affiliation');
const UserDB = require('../models/user_models/user');
const AdminDB = require('../models/user_models/admin');
const StaffDB = require('../models/user_models/staff');
const checkAuth = require('../middleware/check-auth')
const GroupDB = require('../models/group')
const RequestValidation=require('../request-schemas/accounts/linked_accounts');
const helper = require('../functions/helper');
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
router.get('/',checkAuth, async function(req,res){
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
                linked_accounts:linked_acc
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

router.route('/:linkedAccountID')
    .get(checkAuth, async function(req,res){
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'LinkedAccount' && req.params.linkedAccountID === req.userData.userID)) {
            try {    
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID).select('-__v -_id -salt -saltedHash');
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
                    });
                }
                return res.status(200).json({
                    success: true,
                    linked_account: linkedAccount
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Resident') {
            try {
                // Verify resident first
                const resident = await ResidentDB.findById(req.userData.userID);
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' +  req.userData.userID
                    });
                }
                // Check if accounts are linked then can fetch
                if (!resident.linked_account_ids.toString().includes(req.params.linkedAccountID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized' 
                    });
                }
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID).select('-__v -_id -salt -saltedHash');
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
                    });
                }
                return res.status(200).json({
                    success: true,
                    linked_account: linkedAccount
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'User') {
            try {    
                const user = await UserDB.findById(req.userData.userID);
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch user ID: ' +  req.userData.userID
                    });
                }
                // Check if accounts are linked then can fetch
                if (!user.linked_account_ids.toString().includes(req.params.linkedAccountID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized' 
                    });
                }
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID).select('-__v -_id -salt -saltedHash');
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
                    });
                }
                return res.status(200).json({
                    success: true,
                    linked_account: linkedAccount
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {    
                const affiliation = await AffiliationDB.findOne({admin_id:req.userData.userID});
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch affiliation associated with your account'
                    });
                }
                // Check if linkedAccount is under Admin's affiliation
                if (!affiliation.linked_account_ids.toString().includes(req.params.linkedAccountID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized' 
                    });
                }
                const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID).select('-__v -_id -salt -saltedHash');
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
                    });
                }
                return res.status(200).json({
                    success: true,
                    linked_account: linkedAccount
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
    .put(checkAuth, celebrate({
        params: Joi.object().keys({ 
            linkedAccountID :Joi.string().length(36).required()
        }),
        body:SignupEditValidation.accounts_PUT_schema
    }),async function(req,res){
        // Prevent req.body to change senstive information
        delete req.body.affiliation_id;
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.linked_account_ids;

        if (req.userData.user_type === 'System' || (req.userData.user_type==='LinkedAccount' && req.params.linkedAccountID === req.userData.userID)) {
            try {    
                const linkedAccount = await LinkedAccountDB.findByIdAndUpdate(req.params.linkedAccountID, req.body, {new: true}).select('-__v -_id -salt -saltedHash');
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update linked account ID: ' +  req.params.linkedAccountID
                    });
                }
                return res.status(200).json({
                    success: true,
                    linked_account: linkedAccount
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
    // Delete LinkedAccount
    .delete(checkAuth, async function(req,res){
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'LinkedAccount' && req.params.linkedAccountID === req.userData.userID)) {
            try {    
                const linkedAccount = await LinkedAccountDB.findByIdAndDelete(req.params.linkedAccountID);
                if (!linkedAccount) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch linked AccountID: ' +  req.params.linkedAccountID
                    });
                }
                //Remove resident from affiliation's list of residents
                if (linkedAccount.affiliation_id) {
                    const affiliation = await AffiliationDB.findByIdAndUpdate(linkedAccount.affiliation_id, { $pull: {linked_account_ids: linkedAccount._id}});
                    if (!affiliation) {
                        return res.status(404).json({
                            success: false,
                            error: "Linked account is deleted but, affiliation's linked account list could not updated"
                        });
                    }
                }
                // Update residents linked to linkedAccount
                await ResidentDB.update(
                    { _id: { $in: linkedAccount.linked_account_ids } },
                    { $pull: {linked_account_ids:linkedAccount._id } },
                    { multi: true }
                )
                return res.status(200).json({
                    success: true,
                    message: linkedAccount._id + " was deleted successfully"
                });
                // let accountAndErrors = [];
                // pullAccountFromResLinkedAccount(0, linkedAccount._id, linkedAccount.linked_account_ids, accountAndErrors, function() {
                //     return res.status(200).json({
                //         success: true,
                //         message: linkedAccount._id + " was deleted successfully",
                //         accountAndErrors: accountAndErrors
                //     });
                // })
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

// Remove linking from two accounts
router.put('/remove/:linkedAccountID/:resUserID',checkAuth,
celebrate({params:RequestValidation.linked_accounts_PUT_remove_linkedAccountID_resUserID_schema}),
async function(req,res){
    if (req.userData.user_type === 'User' && req.params.resUserID===req.userData.userID) {
        try {    
            // Get user
            const user = await UserDB.findById(req.userData.userID);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch user ID: ' +  req.userData.userID
                });
            }
            // Get linked account
            const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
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
            await UserDB.findByIdAndUpdate(user._id,{$pull:{linked_account_ids:linkedAccount._id}})
            await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$pull:{linked_account_ids:user._id}})

            return res.status(200).json({
                success: true,
                message:'Successfully removed linking between the accounts'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Resident'&& req.params.resUserID===req.userData.userID) {
        try {    
            // Get resident
            const resident = await ResidentDB.findById(req.userData.userID);
            if (!resident) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch resident ID: ' +  req.userData.userID
                });
            }
            // Get linked account
            const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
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
            await ResidentDB.findByIdAndUpdate(resident._id,{$pull:{linked_account_ids:linkedAccount._id}})
            await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$pull:{linked_account_ids:resident._id}})
            return res.status(200).json({
                success: true,
                message:'Successfully removed linking between the accounts'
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
            const affiliation = await AffiliationDB.findOne({admin_id: req.userData.userID});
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
                    error: 'Unable to fetch resident ID: ' +  req.params.resUserID
                });
            }
            // Get linked account
            const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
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
            await ResidentDB.findByIdAndUpdate(resident._id,{$pull:{linked_account_ids:linkedAccount._id}})
            await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$pull:{linked_account_ids:resident._id}})
            return res.status(200).json({
                success: true,
                message:'Successfully removed linking between the accounts'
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
            const group = await GroupDB.findOne({staff_ids: req.userData.userID, resident_ids: req.params.resUserID});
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
                    error: 'Unable to fetch resident ID: ' +  req.params.resUserID
                });
            }
            // Get linked account
            const linkedAccount = await LinkedAccountDB.findById(req.params.linkedAccountID);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked account ID: ' +  req.params.linkedAccountID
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
            await ResidentDB.findByIdAndUpdate(resident._id,{$pull:{linked_account_ids:linkedAccount._id}})
            await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$pull:{linked_account_ids:resident._id}})
            return res.status(200).json({
                success: true,
                message:'Successfully removed linking between the accounts'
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
            error: 'Error you should not have any linked accounts'
        });
    }
})

router.post('/link-user-resident', checkAuth, 
celebrate({body:RequestValidation.linked_accounts_POST_link_user_resident_schema}),
async function(req,res){
    if (req.userData.user_type === 'Admin') {
        try {    
            if(!req.body.resident_id||!req.body.linked_account_id){
                return res.status(404).json({
                    success: false,
                    error: 'Bad request'
                });
            }
            //Verify if the Resident and LinkedAccount are under Admin's affiliation.
            const affiliation = await AffiliationDB.findOne({admin_id: req.userData.userID});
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
                    error: 'Unable to fetch linked account ID: ' +  req.body.linked_account_id
                });
            }
            //Find Resident
            const resident = await ResidentDB.findById(req.body.resident_id);
            if (!resident) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch resident ID: ' +  req.userData.userID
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
            await ResidentDB.findByIdAndUpdate(resident._id,{$push:{linked_account_ids:linkedAccount._id}})
            await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$push:{linked_account_ids:resident._id}})
            return res.status(200).json({
                success: true,
                message:'Resident and LinkedAccount are both linked now.'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Staff') {
        try {    
            if(!req.body.resident_id||!req.body.linked_account_id){
                return res.status(404).json({
                    success: false,
                    error: 'Bad request'
                });
            }
            // Find a group that includes staff and resident in same place
            const group = await GroupDB.findOne({staff_ids: req.userData.userID, resident_ids: req.body.resident_id});
            if(!group){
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
                    error: 'Unable to fetch linked account ID: ' +  req.body.linked_account_id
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
                    error: 'Unable to fetch resident ID: ' +  req.userData.userID
                });
            }
            // Verify if already linked
            if(resident.linked_account_ids.toString().includes(linkedAccount._id) || linkedAccount.linked_account_ids.toString().includes(resident._id)){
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
            await ResidentDB.findByIdAndUpdate(resident._id,{$push:{linked_account_ids:linkedAccount._id}})
            await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$push:{linked_account_ids:resident._id}})
            return res.status(200).json({
                success: true,
                message:'Resident and LinkedAccount are both linked now.'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'LinkedAccount') {
        try { 
            if(!req.body.user_id){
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
                    error: 'Unable to fetch userID: ' +  req.body.user_id
                });
            }
            // Linked account
            const linkedAccount = await LinkedAccountDB.findById(req.userData.userID);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked account ID: ' +  req.userData.userID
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
            if(user.requests_to_link.toString().includes(req.userData.userID)){
                return res.status(500).json({
                    success: false,
                    error: "You have already sent a request to this user"
                });
            }
            // user.requests_to_link.push(linkedAccount);
            // await user.save();
            await UserDB.findByIdAndUpdate(user._id,{$push:{requests_to_link:linkedAccount._id}})
            // await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$push:{linked_account_ids:resident._id}})

            return res.status(200).json({
                success: true,
                message:'Successfully sent request to userID: ' + req.body.user_id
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

/* router.post('/user_accept/:accept/:request_to_link',checkAuth,
celebrate({params:RequestValidation.linked_accounts_POST_user_accept_request_to_link_schema}),
async function(req,res){
    if (req.userData.user_type === 'User') {
        try {    
            // Find user and get their requests to match with the req.params.request_to_link
            const user = await UserDB.findById(req.userData.userID);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch user ID: ' +  req.userData.userID
                });
            }
            const linkedAccount = await LinkedAccountDB.findById(req.params.request_to_link);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked AccountID: ' + req.params.request_to_link
                });
            }
            // Check match
            if (!user.requests_to_link.toString().includes(req.params.request_to_link)) {
                return res.status(404).json({
                    success: false,
                    error: "This user has not sent you a request"
                });
            }
            // If also they accepted
            if (req.params.accept === 'accept') {
                // user.requests_to_link.forEach(function(eachReq, index) {
                //     //Remove the request from user's requests array
                //     if (eachReq.toString() === req.params.request_to_link) {
                //         user.requests_to_link.splice(index, 1);
                //         // Update user's linked accounts
                //         user.linked_account_ids.push(linkedAccount);
                //         // Save
                //     }
                // });
                // await user.save();
                await UserDB.findByIdAndUpdate(user._id,{$pull:{requests_to_link:req.params.request_to_link}})
                await UserDB.findByIdAndUpdate(user._id,{$push:{linked_account_ids:linkedAccount._id}})

                // Update linked account's Linkedaccounts
                // linkedAccount.linked_account_ids.push(user);
                // await linkedAccount.save();
                await LinkedAccountDB.findByIdAndUpdate(linkedAccount._id,{$push:{linked_account_ids:user._id}})

                return res.status(200).json({
                    success: true,
                    message:'Successfully accepted request, your accounts are now linked'
                });
            } else if (req.params.accept === 'reject') {
                // If didn't accept, find the request and delete
                // user.requests_to_link.forEach(function(eachReq, index) {
                //     if (eachReq.toString() === req.params.request_to_link) {
                //         user.requests_to_link.splice(index, 1);
                //     }
                // });
                // await user.save();
                await UserDB.findByIdAndUpdate(user._id,{$pull:{requests_to_link:req.params.request_to_link}})

                return res.status(200).json({
                    success: true,
                    message:'Successfully rejected request'
                });
            } else {
                return res.status(400).json({
                    success: false,
                    error: 'Your request can be either accept or reject'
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
 */

router.post('/signup', checkAuth,  celebrate({body:SignupEditValidation.accounts_POST_schema}), 
async function (req, res) {
    if (req.body.linked_account_ids && hasDuplicates(req.body.linked_account_ids)) {
        return res.status(400).json({
            success: false,
            error: 'Bad Request, linked_account_ids have duplicates'
        });
    }
    console.log('sup')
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
    // Add this resident to User Database
    if (req.userData.user_type === 'Systems') {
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

            // Verify if linked_accounts are under the affiliation 
            if (req.body.linked_account_ids) {
            const residents =await  affiliation.getResidents()
               
                let verified = true;
                req.body.linked_account_ids.forEach((link) => {
                    let included = false;
                    residents.forEach((l)=>{
                        if(l.id==link){
                            included = true;
                        }
                    })
                    if(!included){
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
                if(req.body.linked_account_ids){
                    await linkedAccount.addLinkedAccounts(req.body.linked_account_ids)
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
        }
    } else if (req.userData.user_type === 'Admins') {
        try {
            const admin = await AdminSQL.findByPk(req.userData.userID)
            if(!admin){
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            const affiliation = await admin.getAffiliation()
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: "Unable to fetch affiliationID: " + req.body.affiliation_id
                });
            }

            // Verify if linked_accounts are under the affiliation 
            if (req.body.linked_account_ids) {
            const residents =await  affiliation.getResidents()
               
                let verified = true;
                req.body.linked_account_ids.forEach((link) => {
                    let included = false;
                    residents.forEach((l)=>{
                        if(l.id==link){
                            included = true;
                        }
                    })
                    if(!included){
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
                if(req.body.linked_account_ids){
                    await linkedAccount.addLinkedAccounts(req.body.linked_account_ids)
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
        }
    } else if (req.userData.user_type === 'Unauthorized'){
        return res.status(404).json({
            success:false,
            error:"Feature has yet to be implemented"
        })
    }else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    }

})
router.get('/linked_to/:userID/:user_type',async function(req,res){
    console.log('co')
    const userType = ['residents','linked_accounts']
    if(!userType.includes(req.params.user_type)){
        return res.status(400).json({
            success:false,
            err:"User type parameter is not correct"
        })
    }
    const type = req.params.user_type
    try{
        let linkedaccounts
        if(type=='residents'){
            linkedaccounts = await LinkedAccountDB.find({linked_account_ids:req.params.userID})

        }else if(type=='linked_accounts'){
            linkedaccounts = await ResidentDB.find({linked_account_ids:req.params.userID})

        }else{
            return res.status(500).json({
                success:false,
                err:"Unable to fetch associated linked_accounts"
            })
        }
        return res.status(200).json({
            success:true,
            linked_accounts:linkedaccounts
        })
    }catch(err){
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})
router.post('/login',celebrate({body:AuthenticateValidation.login}),  async function(req, res) {
    login.login(req,res,LinkedAccountDB);
})
// router.put('/edit/change_password',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
//     edit_account.change_password(req,res,LinkedAccountDB);
// })
module.exports = router;