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

function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}
var checkPassword = function(username, password){
  var hash = crypto.createHmac('sha512', username.salt);
  hash.update(password);
  var value = hash.digest('base64');
  return (username.saltedHash === value);
};
// Encrypt a new user's password
function encryptUserPassword(username, password) {
  user = {};
  if (password) {
      var salt = crypto.randomBytes(16).toString('base64');
      var hash = crypto.createHmac('sha512', salt);
      hash.update(password);
      user.salt = salt;
      user.saltedHash = hash.digest('base64');
  } else {
      user.salt = null;
      user.saltedHash = null;
  }
  user.username = username;

  return user;
};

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
router.get('/',checkAuth,function(req,res){
  if(req.userData.user_type==='System'){
    LinkedAccountDB.find({},function(err,accounts){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(accounts)
    })
  }else{
    return res.status(401).send('Unauthorized');
  }
})
router.route('/:linkedAccountID')
.put(checkAuth, function(req,res){
 // Prevent req.body to change senstive information
  delete req.body.affiliation_id;
  delete req.body.username;
  delete req.body.password;
  delete req.body.subscription_status;
  delete req.body.linked_account_ids;
  if(req.userData.user_type==='System'){
    LinkedAccountDB.findByIdAndUpdate(req.params.linkedAccountID, req.body, {new: true}, function(err, linkedAccount) {
        if (err) {
            return res.status(500).send(err);
        }
            return res.status(200).send(linkedAccount._id + ' successfully updated.');
      })
  }else if(req.userData.user_type==='LinkedAccount'&&req.params.linkedAccountID===req.userData.userID){
    LinkedAccountDB.findByIdAndUpdate(req.params.linkedAccountID, req.body, {new: true}, function(err, linkedAccount) {
      if (err) {
          return res.status(500).send(err);
      }
          return res.status(200).send(linkedAccount._id + ' successfully updated.');
    })
  }else{
    return res.status(401).send('Unauthorized');
  }
})
.get(checkAuth, function(req,res){
  if(req.userData.user_type==='System'){
    LinkedAccountDB.findById(req.params.linkedAccountID, function(err,linkedAccount){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(linkedAccount)
    })
  }else if(req.userData.user_type==='LinkedAccount'&&req.params.linkedAccountID===req.userData.userID){
    LinkedAccountDB.findById(req.params.linkedAccountID,function(err,linkedAccount){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(linkedAccount)
    })
  }else if(req.userData.user_type==='Resident'){
        // Check if accounts are linked then can fetch
      ResidentDB.findById(req.userData.userID,function(err,resident){
        if(err){
          return res.status(500).send(err);
        }
        if(resident.linked_account_ids.toString().includes(req.params.linkedAccountID)){
          LinkedAccountDB.findById(req.params.linkedAccountID, function(err,linkedAccount){
            if(err){
              return res.status(500).send(err);
            }
            return res.status(200).send(linkedAccount)
          })
        }else{
          return res.status(401).send('Unauthorized');
        }
      })
  }else if(req.userData.user_type==='User'){
    // Check if accounts are linked then can fetch
    UserDB.findById(req.userData.userID,function(err,user){
      if(err){
        return res.status(500).send(err);
      }
      if(user.linked_account_ids.toString().includes(req.params.linkedAccountID)){
        LinkedAccountDB.findById(req.params.linkedAccountID,  function(err,linkedAccount){
          if(err){
            return res.status(500).send(err);
          }
          return res.status(200).send(linkedAccount)
        })
      }else{
        return res.status(401).send('Unauthorized');
      }
    })
  }else if(req.userData.user_type==='Admin'){
    // Check if linkedAccount is under Admin's affiliation
    AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
      if(err){
          return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(404).send('Unable to fetch affiliation that you are connected to');
      }
      if(affiliation.linked_account_ids.toString().includes(req.params.linkedAccountID)){
        LinkedAccountDB.findById(req.params.linkedAccountID,  function(err,linkedAccount){
          if(err){
            return res.status(500).send(err);
          }
          return res.status(200).send(linkedAccount)
        })
      }else{
        return res.status(404).send('Unauthorized');
      }
    })
  }else{
    return res.status(401).send('Unauthorized');
  }
})
// Delete LinkedAccount
.delete(checkAuth,function(req,res){
  if(req.userData.user_type==='System'){
    LinkedAccountDB.findByIdAndDelete(req.params.linkedAccountID, function(err,linkedAccount){
      if(err){
        return res.status(500).send(err);
      }
      // if apart of an affiliation Resident Linked Accounts
      if(linkedAccount.affiliation_id){
        let accountAndErrors = [];
        pullAccountFromResLinkedAccount(0, linkedAccount._id, linkedAccount.linked_account_ids, accountAndErrors, function() {
            //Remove resident from affiliation's list of residents
            AffiliationDB.findByIdAndUpdate(linkedAccount.affiliation_id,{ $pull: {linked_account_ids: linkedAccount._id}},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(!affiliation){
                return res.status(404).send("Affiliation's linked account list not updated");
                // console.log("Affiliation's resident list not updated");
            }else{
                return res.status(200).json({
                    message:linkedAccount._id + " was deleted and Affiliation's linked account list updated successfuly",
                    accountAndErrors: accountAndErrors
                });
            }
            })
        })
      }else{
        let accountAndErrors = [];
        pullAccountFromUserLinkedAccount(0, linkedAccount._id, linkedAccount.linked_account_ids, accountAndErrors, function() {
            return res.status(200).json({
              message:linkedAccount._id + " was deleted",
              accountAndErrors: accountAndErrors
          });
        })
      }


      // Update Affiliation's linked account list
      // if(linkedAccount.affiliation_id){
      //   AffiliationDB.findById(linkedAccount.affiliation_id,function(err,affiliation){
      //     if(err){
      //       return res.status(500).send(err);
      //     }
          
      //     affiliation.linked_account_ids.find(function(eachLinkedAccount,index){
      //       if(eachLinkedAccount.toString()===req.params.linkedAccountID){
      //         affiliation.linked_account_ids.splice(index,1);
      //         affiliation.save(function(err,updatedAffiliation){
      //           if(err){
      //             return res.status(500).send("unable to update affiliation linked account is apart of")
      //           }
      //           return res.status(200).send('Account successfully deleted')

      //         })
      //       }
      //     })

      //   })
      // }


    })
  }else if(req.userData.user_type==='LinkedAccount'&&req.params.linkedAccountID===req.userData.userID){
    LinkedAccountDB.findByIdAndDelete(req.params.linkedAccountID, function(err,linkedAccount){
      if(err){
        return res.status(500).send(err);
      }
      if(!linkedAccount){
        return res.status(404).send("Unable to fetch this linked account in params")
      }
      // if apart of an affiliation Resident Linked Accounts
      console.log(linkedAccount.affiliation_id);
      if(linkedAccount.affiliation_id){
        let accountAndErrors = [];
        pullAccountFromResLinkedAccount(0, linkedAccount._id, linkedAccount.linked_account_ids, accountAndErrors, function() {
            //Remove resident from affiliation's list of residents
            AffiliationDB.findByIdAndUpdate(linkedAccount.affiliation_id,{ $pull: {linked_account_ids: linkedAccount._id}},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(!affiliation){
                return res.status(404).send("Affiliation's linked account list not updated");
                // console.log("Affiliation's resident list not updated");
            }else{
                return res.status(200).json({
                    message:linkedAccount._id + " was deleted and Affiliation's linked account list updated successfuly",
                    groupUpdateMessage: accountAndErrors
                });
            }
            })
        })
      }else{
        let accountAndErrors = [];
        pullAccountFromUserLinkedAccount(0, linkedAccount._id, linkedAccount.linked_account_ids, accountAndErrors, function() {
            return res.status(200).json({
              message:linkedAccount._id + " was deleted",
              groupUpdateMessage: accountAndErrors
          });
        })
      }
      // Update Affiliation's linked account list
      // if(linkedAccount.affiliation_id){
      //   AffiliationDB.findById(linkedAccount.affiliation_id,function(err,affiliation){
      //     if(err){
      //       return res.status(500).send(err);
      //     }
      //     affiliation.linked_account_ids.find(function(eachLinkedAccount,index){
      //       if(eachLinkedAccount.toString()===req.params.linkedAccountID){
      //         affiliation.linked_account_ids.splice(index,1);
      //         affiliation.save(function(err,updatedAffiliation){
      //           if(err){
      //             return res.status(500).send("unable to update affiliation linked account is apart of")
      //           }
      //           return res.status(200).send('Account successfully deleted')

      //         })
      //       }
      //     })

      //   })
      // }
    })
  }else{
    return res.status(401).send('Unauthorized')
  }
})


// Remove linking from two accounts
router.delete('/remove/:linkedAccountID',checkAuth,function(req,res){
  if(req.userData.user_type==='User'){
    // Get user
    UserDB.findById(req.userData.userID,function(err,user){
      if(err){
        return res.status(500).send(err);
      }
      // Get linked account
      LinkedAccountDB.findById(req.params.linkedAccountID,function(err,linkedAccount){
        if(err){
          return res.status(500).send(err)
        }
        if(!linkedAccount){
          return res.status(404).send('Unable to fetch linkedaccount in params')
        }
        // Check if linkedAccount exists in User and linkedAccount
        if(user.linked_account_ids.toString().includes(req.params.linkedAccountID)
        &&linkedAccount.linked_account_ids.toString().includes(req.userData.userID)){
          // remove linkedAccount from user's linkedaccounts 
          user.linked_account_ids.find(function(eachAccount,index){
            if(eachAccount.toString()===req.params.linkedAccountID){
              user.linked_account_ids.splice(index,1);
            }
          })
          // remove user from linkedAccount's linkedaccounts
          linkedAccount.linked_account_ids.find(function(eachAccount,index){
            if(eachAccount.toString()===req.userData.userID){
              linkedAccount.linked_account_ids.splice(index,1);
            }
          })
          user.save(function(err,updUser){
            if(err){
              return res.status(500).send(err);
            }
            linkedAccount.save(function(err,updLinkedAccount){
              if(err){
                return res.status(500).send(err);
              }
              return res.status(200).send('Successfully removed linking between the accounts')

              // // Update Affiliation's linked account list
              // if(linkedAccount.affiliation_id){
              //   AffiliationDB.findById(linkedAccount.affiliation_id,function(err,affiliation){
              //     if(err){
              //       return res.status(500).send(err);
              //     }
              //     affiliation.linked_account_ids.find(function(eachLinkedAccount,index){
              //       if(eachLinkedAccount.toString()===req.params.linkedAccountID){
              //         affiliation.linked_account_ids.splice(index,1);
              //         affiliation.save(function(err,updatedAffiliation){
              //           if(err){
              //             return res.status(500).send("Unable to update affiliation linked account is apart of")
              //           }
              //           return res.status(200).send('Successfully removed linking between the accounts')

              //         })
              //       }
              //     })

              //   })
              // }
            })
          })
        }else{
          return res.status(500).send("Unable to delink these two accounts");
        }
      })

    })
  }else if(req.userData.user_type==='Resident'){
    // Get user
    ResidentDB.findById(req.userData.userID,function(err,user){
      if(err){
        return res.status(500).send(err);
      }
      // Get linked account
      LinkedAccountDB.findById(req.params.linkedAccountID,function(err,linkedAccount){
        if(err){
          return res.status(500).send(err)
        }
        if(!linkedAccount){
          return res.status(404).send('Unable to fetch linkedaccount in params')
        }
        // Check if linkedAccount exists in User and linkedAccount
        if(user.linked_account_ids.toString().includes(req.params.linkedAccountID)
        &&linkedAccount.linked_account_ids.toString().includes(req.userData.userID)){
          // remove linkedAccount from user's linkedaccounts 
          user.linked_account_ids.find(function(eachAccount,index){
            if(eachAccount.toString()===req.params.linkedAccountID){
              user.linked_account_ids.splice(index,1);
            }
          })
          // remove user from linkedAccount's linkedaccounts
          linkedAccount.linked_account_ids.find(function(eachAccount,index){
            if(eachAccount.toString()===req.userData.userID){
              linkedAccount.linked_account_ids.splice(index,1);
            }
          })
          user.save(function(err,updUser){
            if(err){
              return res.status(500).send(err);
            }
            linkedAccount.save(function(err,updLinkedAccount){
              if(err){
                return res.status(500).send(err);
              }
              return res.status(200).send('Successfully removed linking between the accounts')

              // // Update Affiliation's linked account list
              // if(linkedAccount.affiliation_id){
              //   AffiliationDB.findById(linkedAccount.affiliation_id,function(err,affiliation){
              //     if(err){
              //       return res.status(500).send(err);
              //     }
              //     affiliation.linked_account_ids.find(function(eachLinkedAccount,index){
              //       if(eachLinkedAccount.toString()===req.params.linkedAccountID){
              //         affiliation.linked_account_ids.splice(index,1);
              //         affiliation.save(function(err,updatedAffiliation){
              //           if(err){
              //             return res.status(500).send("Unable to update affiliation linked account is apart of")
              //           }
              //           return res.status(200).send('Successfully removed linking between the accounts')

              //         })
              //       }
              //     })

              //   })
              // }              
            })
          })
        }else{
          return res.status(500).send("Unable to delink these two accounts");
        }
      })

    })
  }else{
    return res.status(401).send('Error you should not have any linked accounts')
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
router.post('/link_user_resident',checkAuth,function(req,res){
  if(req.userData.user_type==='Admin'){
    //Verify if the Resident and LinkedAccount are under Admin's affiliation.
    AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
      if(err){
        return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(404).send('Unable to fetch affiliation associated with your admin account');
      }
      //Verify if the Resident and LinkedAccount are under Admin's affiliation.
      if(affiliation.linked_account_ids.toString().includes(req.body.linked_account_id)
        && affiliation.resident_ids.toString().includes(req.body.resident_id)
      ){
        //Find LinkedAccount
        LinkedAccountDB.findById(req.body.linked_account_id,function(err,linkedAccount){
          if(err){
            return res.status(500).send(err)
          }
          if(!linkedAccount){
            return res.status(404).send("Unable to find the linkedAccount's account");
          }
          //Find Resident
          ResidentDB.findById(req.body.resident_id,function(err,resident){
            if(err){
              return res.status(500).send(err)
            }
            if(!resident){
              return res.status(404).send("Unable to find the resident's account");
            }
            if(resident.linked_account_ids.toString().includes(linkedAccount._id) || linkedAccount.linked_account_ids.toString().includes(resident._id)){
              return res.status(500).send('These accounts are already linked')
            }
            // Update resident's linked account's list
            resident.linked_account_ids.push(linkedAccount);
            resident.save(function(err,updResident){
              if(err){
                return res.status(500).send(err)
              }
              // Update LinkedAccount's linkedaccount's list
              linkedAccount.linked_account_ids.push(resident);
              linkedAccount.save(function(err,updLinkedAccount){
                if(err){
                  return res.status(500).send(err);
                }
                return res.status(200).send('Resident and LinkedAccount are both linked now.')
              })
            })
          })
        })
      }else{
        return res.status(401).send('Unauthorized to link these two accounts');
      }
    })
  }else if(req.userData.user_type==='Staff'){
        //Verify if the Resident and LinkedAccount are under Staff's affiliation.
        StaffDB.findById(req.userData.userID,function(err,staff){

          StaffWithinSameGroupAsResidentAsyncLoop(0,req.userData.userID, req.body.resident_id,staff.group_ids,function(inSameGroup){
                       
            if(inSameGroup){
               //Find LinkedAccount
               LinkedAccountDB.findById(req.body.linked_account_id,function(err,linkedAccount){
                if(err){
                  return res.status(500).send(err)
                }
                if(!linkedAccount){
                  return res.status(404).send("Unable to find the linkedAccount's account");
                }
                if(!linkedAccount.affiliation_id==staff.affiliation_id){
                  return res.status(401).send("Linked account not within your affiliation")
                }
                //Find Resident
                ResidentDB.findById(req.body.resident_id,function(err,resident){
                  if(err){
                    return res.status(500).send(err)
                  }
                  if(!resident){
                    return res.status(404).send("Unable to find the resident's account");
                  }
                  if(resident.linked_account_ids.toString().includes(linkedAccount._id) || linkedAccount.linked_account_ids.toString().includes(resident._id)){
                    return res.status(500).send('These accounts are already linked')
                  }
                  // Update resident's linked account's list
                  resident.linked_account_ids.push(linkedAccount);
                  resident.save(function(err,updResident){
                    if(err){
                      return res.status(500).send(err)
                    }
                    // Update LinkedAccount's linkedaccount's list
                    linkedAccount.linked_account_ids.push(resident);
                    linkedAccount.save(function(err,updLinkedAccount){
                      if(err){
                        return res.status(500).send(err);
                      }
                      return res.status(200).send('Resident and LinkedAccount are both linked now.')
                    })
                  })
                })
              })

            }else{
              return res.status(401).send("Not within same group as resident")
            }

        })

        })

  }else if(req.userData.user_type==='LinkedAccount'){
    // Find User
    UserDB.findById(req.body.user_id,function(err,user){
      if(err){
        return res.status(500).send(err)
      }
      if(!user){
        return res.status(404).send('Unable to fetch the user');
      }
      // Find linked account
      LinkedAccountDB.findById(req.userData.userID,function(err,linkedAccount){
        if(err){
          return res.status(500).send(err)
        }
        if(!linkedAccount){
          return res.status(404).send('Unable to fetch linkedAccount');
        }
        if(linkedAccount.linked_account_ids.toString().includes(user._id)){
          return res.status(500).send("These accounts are already linked")
        }
        // If part of affiliation dont send
        if(linkedAccount.affiliation_id || user.affiliation_id){
          console.log(linkedAccount.affiliation_id);
          console.log(user.affiliation_id)
          return res.status(500).send("These accounts are apart of an affiliation, please speak to the supervisor of the affiliation");
        }
        if(user.requests_to_link.toString().includes(req.userData.userID)){
          return res.status(500).send("You have already sent a request to this user")
        }
        // Save request to user account
        user.requests_to_link.push(linkedAccount);
        user.save(function(err,updatedUser){
          if(err){
            return res.status(500).send(err)
          }
          return res.status(200).send('Successfully sent request to userID: ' + req.body.user_id);
        })
      })
    })
  }else{
    return res.status(401).send('Unauthorized');
  }
})

router.post('/user_accept/:accept',checkAuth,function(req,res){
  if(req.userData.user_type==='User'){
    // Find user and get their requests to match with the req.body.request_to_link
    UserDB.findById(req.userData.userID,function(err,user){
      if(err){
        return res.status(500).send(err);
      }
      
      LinkedAccountDB.findById(req.body.request_to_link,function(err,linkedAccount){
        if(err){
          return res.status(500).send(err);
        }
        if(!linkedAccount){
          return res.status(404).send('Unable to fetch user that you want to link with or not')
        }
         // If matches
        if(user.requests_to_link.toString().includes(req.body.request_to_link)){
          // If also they accepted
          if(req.params.accept==='accept'){
            user.requests_to_link.find(function(eachReq,index){
              //Remove the request from user's requests array
              if(eachReq.toString()===req.body.request_to_link){
                user.requests_to_link.splice(index,1);
                // Update user's linked accounts
                user.linked_account_ids.push(linkedAccount);
                // Save
                user.save(function(err,updUser){
                  if(err){
                    return res.status(500).send(err);
                  }
                  // Update linked account's Linkedaccounts
                  linkedAccount.linked_account_ids.push(user);
                  linkedAccount.save(function(err,updLinkedAccount){
                    if(err){
                      return res.status(500).send(err);
                    }
                    return res.status(200).send('Successfully accepted request, your accounts are now linked');
                  });
                })
              }
            })
          }else{
            // If didn't accept, find the request and delete
            user.requests_to_link.find(function(eachReq,index){
              if(eachReq.toString()===req.body.request_to_link){
                user.requests_to_link.splice(index,1);
                user.save(function(err,updUser){
                  if(err){
                    return res.status(500).send(err);
                  }
                  return res.status(200).send('Successfully rejected request');
                })
              }
            })
          }
        }else{
          return res.status(404).send("This user has not sent you a request")
        }
      })
    })
  }else{
    return res.status(401).send('Unauthorized');
  }
})

/*
  Sign up for Resident Caregiver done by admin
  Sign up for User Caregiver no permissions

*/
router.post('/signup', checkAuth,function(req, res) {
  // Add this user to User Database
  if (!req.body.username || !req.body.password) {
      return res.status(400).send('Bad Request');
  }
  if(req.userData.user_type==='Unauthorized'){
      newUser = encryptUserPassword(req.body.username, req.body.password);
        // Create linked account without affiliation
        LinkedAccountDB.create({
          username: newUser.username,
          salt: newUser.salt,
          saltedHash: newUser.saltedHash,
          first_name: req.body.first_name,
          middle_name: req.body.middle_name || '',
          last_name: req.body.last_name,
          birth_date: req.body.birth_date||'',
          age: req.body.age || '',
          gender: req.body.gender || '',
          email: req.body.email||'',
          country: req.body.country||'',
          photo: req.body.photo||'',
          affiliation_id: null,
          linked_account_ids: []
      },function(err,user){
          if(err){
              console.log(err);
              return res.status(500).send('Unable to create new linkedAccount');
          }
          user=deleteSaltAndHash(user);
          return res.status(200).send(user);
      })
  }else if(req.userData.user_type==='Admin'){
      // Create linked account with Admin's affiliation
    AffiliationDB.findOne({admin_id:req.userData.userID},function(err,affiliation){
      if(err){
        return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(404).send('Unable to fetch affiliation associated with your admin account');
      }
      newUser = encryptUserPassword(req.body.username, req.body.password);
      LinkedAccountDB.create({
          username: newUser.username,
          salt: newUser.salt,
          saltedHash: newUser.saltedHash,
          first_name: req.body.first_name,
          middle_name: req.body.middle_name || '',
          last_name: req.body.last_name,
          birth_date: req.body.birth_date||'',
          age: req.body.age || '',
          gender: req.body.gender || '',
          email: req.body.email||'',
          country: req.body.country||'',
          photo: req.body.photo||'',
          affiliation_id: affiliation._id,
          linked_account_ids: []
      },function(err,user){
          if(err){
              console.log(err);
              return res.status(500).send('Unable to create new linkedAccount');
          }
          // Update affiliation linked accounts 
          affiliation.linked_account_ids.push(user._id);
          affiliation.save(function(err,updAffiliation){
            if(err){
              return res.status(500).send(err);
            }
            user=deleteSaltAndHash(user);
            return res.status(200).send(user);
          })
      })
    })
  }else{
      return res.status(401).send('Unauthorized');
  }  
})

router.post('/login', function(req, res) {
  // Check request body
  console.log(req.body);
  if (!req.body.username || !req.body.password) {
      return res.status(400).send('Bad Request');
  }

  // Encrypt password before query database
  LinkedAccountDB.findOne({username:req.body.username},function(err, user){
      // There should only be one system
      if (err) {
          return res.status(500).send(err);
      } else if (user === null) {
          return res.status(404).send(req.body.username + ' is not found.');
      } else {
          if (!checkPassword(user, req.body.password)) {
              return res.status(401).send('Password is incorrect.');
          } else {
              console.log(user)
              // Setup cookie and session for this user
              const token = jwt.sign(
                  { /*email:user.username,*/ userId:user._id,user_type:LinkedAccountDB.modelName},
                  "secret_this_should_be_longer",
                  { expiresIn: "100h" }
                );
                
               return res.status(200).json({
                  token: token,
                  expiresIn: 3600,
                  userId: user._id
                });
              // res.cookie("username", user.username);
              // res.cookie("userID", user._id);
              
          }
      }
  })
})
module.exports = router;