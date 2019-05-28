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
const checkAuth = require('../middleware/check-auth')

function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}

router.route('/:caregiver_id')
.put(checkAuth, function(req,res)){
  if(req.userData.user_type==='System'||req.userData.user_type==='Admin'){
        LinkedAccountDB.findByIdAndUpdate(req.params.caregiver_id, req.body, function(err, caregiver) {
            if (err) {
                return res.status(500).send(err);
            }
                return res.status(200).send(caregiver._id + ' successfully updated.');
  }
}
return res.status(401).send('Unauthorized');
}
.get(checkAuth, function(req,res)){
  if(req.userData.user_type==='System'||req.userData.user_type==='Admin'){
    LinkedAccountDB.findById(req.params.caregiver_id, req.body, function(err,caregiver){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(caregiver)
    }
  }
  return res.status(401).send('Unauthorized');
}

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

router.post('/signup', checkAuth,function(req, res) {
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }
    if(req.userData.user_type==='System'||req.userData.user_type==='Admin'||req.userData.user_type==='Caregiver'){
        newUser = encryptUserPassword(req.body.username, req.body.password);
    // Admin created without affiliation
    LinkedAccountDB.create({
        username: newUser.username,
        salt: newUser.salt || '',
        saltedHash: newUser.saltedHash || '',
        first_name: newUser.body.first_name,
        middle_name: newUser.body.middle_name || '',
        last_name: newUser.body.last_name,
        birth_date: newUser.body.birth_date,
        age: newUser.body.age || '',
        gender: newUser.body.gender || '',
        email: newUser.body.email,
        status: newUser.body.status,
        country: newUser.body.country,
        affiliation: newUser.body.affiliation,
        subscription_status: newUser.body.subscriptionStatus,
        linked_accounts: newUser.body.linked_accounts,
        photo: newUser.body.photo,
    },function(err,user){
        if(err){
            console.log(err);
            return res.status(500).send('Unable to create new caregiver');
        }
        user=deleteSaltAndHash(user);
        return res.status(200).send(user);
    })
    }else{
        return res.status(401).send('Unauthorized');
    }
})
