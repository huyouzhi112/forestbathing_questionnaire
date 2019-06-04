/*
GET /api/residents/:resident_id
System, admin, caregivers(this), residents(this), staff(linked to resident)

PUT /api/caregivers/:caregiver_id
System, admin

DELETE /api/caregivers/:caregiver_id
System, admin
*/
var express = require('express');
var router = express.Router();

const LinkedAccountDB = require('../models/user_models.js/linked_accounts');
const ResidentDB = require('../models/resident.js/resident');
const AffiliationDB=require('../models/affiliation');
const UserDB = require('../models/user_models/user');
const AdminDB = require('../models/user_models/admin');
const checkAuth = require('../middleware/check-auth')

function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}

router.route('/:caregiver_id')
.put(checkAuth, function(req,res){
  if(req.userData.user_type==='System'||req.userData.user_type==='Admin'){
        LinkedAccountDB.findByIdAndUpdate(req.params.caregiver_id, req.body, function(err, caregiver) {
            if (err) {
                return res.status(500).send(err);
            }
                return res.status(200).send(caregiver._id + ' successfully updated.');
          })
  }else{
    return res.status(401).send('Unauthorized');
  }
})
.get(checkAuth, function(req,res){
  if(req.userData.user_type==='System'||req.userData.user_type==='Admin'){
    LinkedAccountDB.findById(req.params.caregiver_id, req.body, function(err,caregiver){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(caregiver)
    })
  }
  return res.status(401).send('Unauthorized');
})

// router.get('/residents', checkAuth, function(req,res)){
//   if(req.userData.user_type==='System'||req.userData.user_type==='Admin'||req.userData.user_type==='Caregiver'||req.userData.user_type==='Staff'||req.userData.user_type==='Resident'){
//     ResidentDB.find({}, function(err, residents) {
//         if (err) {
//             return res.status(500).send(err);
//         }
//         residents.forEach(function(resident){
//            resident = deleteSaltAndHash(resident);
//         })
//         return res.status(200).send(residents);
//     })
//   }
//   return res.status(401).send('Unauthorized');
// }
//
// router.get('/residents/:resident_id', checkAuth, function(req,res)){
//   if(req.userData.user_type==='System'){
//     ResidentDB.find({}, function(err, residents)){
//       if(err){
//         return res.status(500).send(err);
//       }
//       resident = deleteSaltAndHash(resident);
//       return res.status(200).send(resident);
//     }
//   }
// }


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
            linked_accounts: []
        },function(err,user){
            if(err){
                console.log(err);
                return res.status(500).send('Unable to create new caregiver');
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
            linked_accounts: []
        },function(err,user){
            if(err){
                console.log(err);
                return res.status(500).send('Unable to create new caregiver');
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
/*
  Caregiver can ask User for permission
      Caregiver sends request to User, User accepts
  Admin can give Caregiver permission for Resident as long as the resident and caregiver are under the admin
  Resident can give Caregiver permission maybe

  Can do it after creating account
*/

/*How will the LinkedAccount be able to find the resident's id? may need to expose a non detailed route of all 
  residents within an affiliation that  LinkedAccount is apart of
*/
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
            return res.status(404).send("Unable to find the caregiver's account");
          }
          //Find Resident
          ResidentDB.findById(req.body.resident_id,function(err,resident){
            if(err){
              return res.status(500).send(err)
            }
            if(!resident){
              return res.status(404).send("Unable to find the resident's account");
            }
            // Update resident's linked account's list
            resident.linked_accounts.push(linkedAccount);
            resident.save(function(err,updResident){
              if(err){
                return res.status(500).send(err)
              }
              // Update LinkedAccount's linkedaccount's list
              linkedAccount.linked_accounts.push(resident);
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
        // Save request to user account
        user.requests_to_link.push(linkedAccount);
        user.requests_to_link.save(function(err,updatedUser){
          if(err){
            return res.status(500).send(err)
          }
          return res.status(200).send('Successfully sent request to userID: ', req.body.user_id);
        })
      })
    })
  }else{
    return res.status(401).send('Unauthorized');
  }
})

router.post('/user_accept',checkAuth,function(req,res){
  if(req.userData.user_type==='User'){
    UserDB.findById(req.userData.userID,function(err,user){
      if(err){
        return res.status(500).send(err);
      }
      if(user.requests_to_link.toString().includes(req.body.request_to_link)){
        user.requests_to_link.find
      }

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
                  { expiresIn: "10h" }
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