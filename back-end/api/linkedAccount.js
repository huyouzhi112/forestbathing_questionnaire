/*
GET /api/residents/:resident_id
System, admin, linkedAccounts(this), residents(this), staff(linked to resident)

PUT /api/linkedAccounts/:linkedAccount_id
System, admin

DELETE /api/linkedAccounts/:linkedAccount_id
System, admin
*/
var express = require('express');
var router = express.Router();

const LinkedAccountDB = require('../models/user_models/linked_accounts');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB=require('../models/affiliation');
const UserDB = require('../models/user_models/user');
const AdminDB = require('../models/user_models/admin');
const StaffDB = require('../models/user_models/staff');
const checkAuth = require('../middleware/check-auth')
const GroupDB = require('../models/group')
var crypto = require('crypto');
const jwt = require("jsonwebtoken");

const helper = require('../functions/helper');

function pullAccountFromResLinkedAccount(g, account_id, linked_account_ids, res, callback) {
    if(g < linked_account_ids.length) {
        ResidentDB.findByIdAndUpdate(linked_account_ids[g], { $pull: {linked_account_ids: account_id}}, function (err, account) {
            if (err) {
                res.push(err);
            }
            else if(!account){
                res.push(linked_account_ids[g] + ' not found!')
            }else{
                res.push(account._id + ' updated linked accounts successfully');
            }
            pullAccountFromResLinkedAccount(g+1, account_id, linked_account_ids, res, callback );
        })
    } else {
        callback();
    }
}
function pullAccountFromUserLinkedAccount(g, account_id, linked_account_ids, res, callback) {
    if(g < linked_account_ids.length) {
        UserDB.findByIdAndUpdate(linked_account_ids[g], { $pull: {linked_account_ids: account_id}}, function (err, account) {
            if (err) {
                res.push(err);
            }
            else if(!account){
                res.push(linked_account_ids[g] + ' not found!')
            }else{
                res.push(account._id + ' updated linked accounts successfully');
            }
            pullAccountFromUserLinkedAccount(g+1, account_id, linked_account_ids, res, callback );
        })
    } else {
        callback();
    }
}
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
    .put(checkAuth, async function(req,res){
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
                let accountAndErrors = [];
                pullAccountFromResLinkedAccount(0, linkedAccount._id, linkedAccount.linked_account_ids, accountAndErrors, function() {
                    return res.status(200).json({
                        success: true,
                        message: linkedAccount._id + " was deleted successfully",
                        accountAndErrors: accountAndErrors
                    });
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

// Remove linking from two accounts
router.put('/remove/:linkedAccountID/:resUserID',checkAuth,async function(req,res){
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
            user.linked_account_ids.forEach(function(eachAccount, index) {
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
            await user.save();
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
            resident.linked_account_ids.forEach(function(eachAccount, index) {
                if (eachAccount.toString() === req.params.linkedAccountID) {
                    resident.linked_account_ids.splice(index, 1);
                }
            })
            // remove user from linkedAccount's linkedaccounts
            linkedAccount.linked_account_ids.forEach(function(eachAccount, index) {
                if (eachAccount.toString() === req.userData.userID) {
                    linkedAccount.linked_account_ids.splice(index, 1);
                }
            })
            await linkedAccount.save();
            await resident.save();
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
            // remove linkedAccount from user's linkedaccounts 
            resident.linked_account_ids.forEach((eachAccount, index)=> {

                if (eachAccount == req.params.linkedAccountID) {
                    resident.linked_account_ids.splice(index, 1);
                }
            })
            // remove user from linkedAccount's linkedaccounts
            linkedAccount.linked_account_ids.forEach((eachAccount, index)=> {
                if (eachAccount == req.params.resUserID) {
                    linkedAccount.linked_account_ids.splice(index, 1);
                }
            })
            await linkedAccount.save();
            await resident.save();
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
            resident.linked_account_ids.forEach(function(eachAccount, index) {
                if (eachAccount.toString() === req.params.linkedAccountID) {
                    resident.linked_account_ids.splice(index, 1);
                }
            })
            // remove user from linkedAccount's linkedaccounts
            linkedAccount.linked_account_ids.forEach(function(eachAccount, index) {
                if (eachAccount.toString() === req.params.resUserID) {
                    linkedAccount.linked_account_ids.splice(index, 1);
                }
            })
            await linkedAccount.save();
            await resident.save();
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

/*
  Caregiver can ask User for permission
      Caregiver sends request to User, User accepts
  Admin can give Caregiver permission for Resident as long as the resident and linkedAccount are under the admin
  Resident can give Caregiver permission maybe

  Can do it after creating account
*/

/*How will the LinkedAccount be able to find the resident's id? may need to expose a non detailed route of all 
  residents within an affiliation that  LinkedAccount is apart of
*/
function StaffWithinSameGroupAsResidentAsyncLoop( i, userID, resident_id, group_ids, callback ) {
    if( i < group_ids.length ) {
        GroupDB.findById(group_ids[i],function(err,group){
            if(err){
                console.log(err); //only log error do not need to return it
                // return res.status(500).send(err);
            }else if(!group){
                console.log('Group not found'); //only log error do not need to return it
            }else{
                // If includesstaff and resident then send
                const includesStaff = group.staff_ids.toString().includes(userID);
                const includesResident = group.resident_ids.toString().includes(resident_id);
                // Base case 1, if the staff and resident are in the same group
                if(includesStaff&&includesResident){
                    return callback(true)
                }
            }
            StaffWithinSameGroupAsResidentAsyncLoop( i+1, userID, resident_id, group_ids, callback  );
        })
    }else{
        // Base case 2, if the staff and resident are not in the same group
        return callback(false);
    }
}

router.post('/link-user-resident', checkAuth, async function(req,res){
    if (req.userData.user_type === 'Admin') {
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
            // Update resident's linked account's list
            resident.linked_account_ids.push(linkedAccount);
            // Update LinkedAccount's linkedaccount's list
            linkedAccount.linked_account_ids.push(resident);
            await resident.save();
            await linkedAccount.save();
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
            resident.linked_account_ids.push(linkedAccount);
            // Update LinkedAccount's linkedaccount's list
            linkedAccount.linked_account_ids.push(resident);
            await resident.save();
            await linkedAccount.save();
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
            user.requests_to_link.push(linkedAccount);
            await user.save();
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

router.post('/user_accept/:accept',checkAuth,async function(req,res){
    if (req.userData.user_type === 'User') {
        try {    
            // Find user and get their requests to match with the req.body.request_to_link
            const user = await UserDB.findById(req.userData.userID);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch user ID: ' +  req.userData.userID
                });
            }
            const linkedAccount = await LinkedAccountDB.findById(req.body.request_to_link);
            if (!linkedAccount) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked AccountID: ' + req.body.request_to_link
                });
            }
            // Check match
            if (!user.requests_to_link.toString().includes(req.body.request_to_link)) {
                return res.status(404).json({
                    success: false,
                    error: "This user has not sent you a request"
                });
            }
            // If also they accepted
            if (req.params.accept === 'accept') {
                user.requests_to_link.forEach(function(eachReq, index) {
                    //Remove the request from user's requests array
                    if (eachReq.toString() === req.body.request_to_link) {
                        user.requests_to_link.splice(index, 1);
                        // Update user's linked accounts
                        user.linked_account_ids.push(linkedAccount);
                        // Save
                    }
                });
                await user.save();
                // Update linked account's Linkedaccounts
                linkedAccount.linked_account_ids.push(user);
                await linkedAccount.save();
                return res.status(200).json({
                    success: true,
                    message:'Successfully accepted request, your accounts are now linked'
                });
            } else if (req.params.accept === 'reject') {
                // If didn't accept, find the request and delete
                user.requests_to_link.forEach(function(eachReq, index) {
                    if (eachReq.toString() === req.body.request_to_link) {
                        user.requests_to_link.splice(index, 1);
                    }
                });
                await user.save();
                return res.status(200).json({
                    success: true,
                    message:'Successfully rejected request'
                });
            } else {
                return res.status(400).json({
                    success: false,
                    error: 'You request can be either accept or reject'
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

/*
  Sign up for Resident Caregiver done by admin
  Sign up for User Caregiver no permissions

*/
router.post('/signup', checkAuth, async function(req, res) {
  // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }
    if (req.userData.user_type === 'Unauthorized'){
        try {   
            // Create linked account without affiliation
            newUser = helper.encryptUserPassword(req.body.password);
            const user = await LinkedAccountDB.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                birth_date: req.body.birth_date || '',
                age: req.body.age || '',
                gender: req.body.gender || '',
                email: req.body.email || '',
                country: req.body.country || '',
                photo: req.body.photo || '',
                affiliation_id: null,
                linked_account_ids: []
            });
            return res.status(201).json({
                success: true,
                message: 'Linked account created successfully',
                id: user._id,
                username: user.username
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
                    error: 'Unable to fetch affiliation associated with your admin account'
                });
            }
            // Create linked account without affiliation
            newUser = helper.encryptUserPassword(req.body.password);
            const user = await LinkedAccountDB.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                birth_date: req.body.birth_date || '',
                age: req.body.age || '',
                gender: req.body.gender || '',
                email: req.body.email || '',
                country: req.body.country || '',
                photo: req.body.photo || '',
                affiliation_id: affiliation._id,
                linked_account_ids: []
            });
            
            // Update affiliation linked accounts 
            affiliation.linked_account_ids.push(user._id);
            await affiliation.save();
            return res.status(201).json({
                success: true,
                message: 'Linked account created successfully',
                id: user._id,
                username: user.username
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

router.post('/login', async function(req, res) {
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }

    try {
        const user = await LinkedAccountDB.findOne({username: req.body.username});
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({
                success: false,
                error: 'Password is incorrect'
            });
        } else {
            // Setup cookie and session for this user
            const token = jwt.sign(
                { email: user.username, userId: user._id, user_type: LinkedAccountDB.modelName },
                "secret_this_should_be_longer",
                { expiresIn: "100h" }
            );
            
            return res.status(200).json({
                success: true,
                token: token,
                expiresIn: 3600,
                userID: user._id
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})

module.exports = router;