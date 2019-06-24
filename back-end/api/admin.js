const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');

// Connect to database
var AdminDB = require('../models/user_models/admin')
var AffiliationDB = require('../models/affiliation');

// Import helper function
const helper = require('../functions/helper');

// Routing

router.get('/',checkAuth, function(req, res) {
    if (req.userData.user_type !== 'System') {
        res.status(401).json({ error: 'Unauthorized' });
    } else {
        AdminDB.find().select('-_id -salt -saltedHash')
        .then(admin => {
            if (!admin) {
                res.status(404).json({ error: 'Unable to fetch admin(s)' });
            } else {
                res.status(200).json({
                    admin: admin
                });
            }
        })
        .catch(err => {
            res.status(500).json({ error: err });
        });
    }
    //     if(req.userData.user_type!=='System'){
    //         return res.status(401).send("Unauthorzied");
    //     }
    //     else{AdminDB.find({}, function(err, users) {
    //         if (err) {
    //             return res.status(500).send(err);
    //         }
    //         // let missing=[];
    //         users.forEach((user)=>{
    //             user = deleteSaltAndHash(user);
    //             /*AffiliationDB.findById(user.affiliation_id,function(err, affiliation){
    //                 if(err){
    //                     console.log(err);
    //                 }else if(!affiliation){
    //                     //Cannot do return within for loop, only return once
    //                     // return res.status(500).send('Could not match admin to affiliation');
    //                     // missing.push(user._id + 'is missing an affiliation');
    //                 }else{
    //                     user.affiliation_name=affiliation.affiliation_name;
    //                 }
    //             })*/
    //         })
    //         return res.status(200).send(users);
    //     })
    // }
})

router.route('/:adminID')
    .get(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Admin' && req.userData.userID === req.params.adminID)) {
            AdminDB.findById(req.params.adminID).select('-_id -salt -saltedHash')
            .then(admin => {
                if (!admin) {
                    return res.status(404).json({
                        error: 'Unable to find Admin ID: ' + req.params.adminID
                    });
                }
                return res.status(200).json({
                    admin: admin
                });
            })
            .catch(err => {
                return res.status(500).json({ error: err });
            });
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    // If system send back everything
        // if(req.userData.user_type==='System'){
        //     AdminDB.findById(req.params.adminID, function(err, user) {
        //         if (err) {
        //             return res.status(500).send(err);
        //         }
        //         if(!user){
        //             return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
        //         }
        //         user = deleteSaltAndHash(user);
        //         return res.status(200).send(user);
        //     })
            
        // }else if(req.userData.user_type==='Admin'){
        //     //Otherwise check authorization for admin, token admin must be same as parameter admin
        //     AdminDB.findById(req.params.adminID, function(err, user) {
        //         if (err) {
        //             return res.status(500).send(err);
        //         }
        //         if(req.userData.userID===req.params.adminID){
        //             user = deleteSaltAndHash(user);
        //             return res.status(200).send(user);
        //         }else{
        //             console.log(req.userData)
        //             console.log(req.params.adminID)
        //             return res.status(401).send("Unauthorized");
        //         }
        //     })
        // }else{
        //     return res.status(401).send("Unauthorized");
        // }
    })
    .put(checkAuth,function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.affiliation_id;
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.email;
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Admin' && req.userData.userID === req.params.adminID)) {
            AdminDB.findByIdAndUpdate(req.params.adminID, req.body, {new: true}).select('-_id -salt -saltedHash')
            .then(admin => {
                if (!admin) {
                    return res.status(404).json({
                        error: 'Unable to find admin ID: ' + req.params.adminID
                    });
                }
                return res.status(200).json({
                    admin: admin
                });
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        // if(req.userData.user_type==='System'){
        //     AdminDB.findByIdAndUpdate(req.params.adminID, req.body, {new: true}, function(err, admin) {
        //         if (err) {
        //             return res.status(500).send(err);
        //         }
        //         if (!admin) {
        //             return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
        //         }
        //         _user = deleteSaltAndHash(admin);
        //         return res.status(200).send(_user);
        //     })
        // }else if(req.userData.user_type==='Admin' && req.params.adminID === req.userData.userID){
        //     //If token is an admin type, user must be admin in the request params and admin of the affiliation
        //     // could replace by just if(req.userData.userID===req.params.adminID){update}
        //     AdminDB.findByIdAndUpdate(req.params.adminID, req.body, {new: true}, function(err, admin) {
        //         if (err) {
        //             return res.status(500).send(err);
        //         }
        //         if (!admin) {
        //             return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
        //         }
        //         _user = deleteSaltAndHash(admin);
        //         return res.status(200).send(_user);
        //     })
        // } else {
        //     return res.status(401).send("Unauthorized");
        // }
    })
    .delete(checkAuth,function(req, res) {
        if(req.userData.user_type === 'System'){
            AdminDB.findByIdAndDelete(req.params.adminID).select('-salt -saltedHash')
            .then(admin => {
                if (!admin) {
                    return res.status(404).json({
                        error: 'Unable to find the admin ID: ' + req.params.adminID
                    });
                }
                if (admin.affiliation_id) {
                    return AffiliationDB.findOneAndUpdate({admin_id: req.params.adminID}, {$pull: {admin_id: req.params.adminID}}, {new: true})
                }
                return res.status(200).json({
                    message: 'Admin ID: ' + req.params.adminID + ' deleted successfully'
                });
            })
            .then(affiliation => {
                if (!affiliation) {
                    return res.status(200).json({
                        message: 'Admin ID: ' + req.params.adminID + ' deleted successfully',
                        affiliation: 'Unable to delete admin ID: ' + req.params.adminID + ' from the affiliation'
                    });
                }
                return res.status(200).json({
                    message: 'Admin ID: ' + req.params.adminID + ' deleted successfully',
                    affiliation: 'Admin ID: ' + req.params.adminID + ' deleted from the affiliation successfully'
                });
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
        //     , function(err, admin) {
        //         if (err) {
        //             return res.status(500).send('There was a problem deleting the resident,' + req.params.adminID + '.');
        //         }
        //         if(!admin){
        //             return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
        //         }
        //     if(admin.affiliation_id){
        //         AffiliationDB.findOneAndUpdate({admin_id:req.params.adminID},{admin_id:''},function(err,affiliation){
        //             if(err){
        //                 return res.status(500).send('There was a problem updating admin of affiliationID: ' + affiliation._id);
        //             }
        //             if(!affiliation){
        //                 return res.status(404).send('Unable to find affiliationID: ' + admin.affiliation_id);
        //             }                })
        //         return res.status(200).send('Admin deleted and updated sucessfully affiliationID' + affiliation._id);
        //     }


        //     return res.status(200).send('Admin: '+ req.params.adminID + ' was deleted.');


        // })
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    })

router.post('/signup', function(req, res) {
    // get from middle ware the usertype
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({ error: 'Username or Password is incorrect' });
    }

    newUser = helper.encryptUserPassword(req.body.password);
    AdminDB.create({
        username: req.body.username,
        salt: newUser.salt,
        saltedHash: newUser.saltedHash,
        first_name: req.body.first_name,
        middle_name: req.body.middle_name || '',
        last_name: req.body.last_name,
        birth_date: req.body.birth_date || '',
        age: req.body.age || -1,
        gender: req.body.gender || '',
        email: req.body.email || '',
        country: req.body.country || '',
        photo: req.body.photo || '',
        affiliation_id: req.body.affiliation_id || null,
        subscription_status: true
    })
    .then(admin => {
        res.status(201).json({
            message: 'Admin created successfully.',
            id: admin._id,
            username: admin.username
        });
    })
    .catch(err => { 
        res.status(500).json({ error: err })
    });

    // newUser = encryptUserPassword(req.body.username, req.body.password);
    // Admin created without affiliation
    // AdminDB.create({
    //     username: newUser.username,
    //     salt: newUser.salt || '',
    //     saltedHash: newUser.saltedHash || '',
    //     first_name: req.body.first_name,
    //     middle_name: req.body.middle_name || '',
    //     last_name: req.body.last_name,
    //     birth_date:req.body.birth_date||'',
    //     age:req.body.age || -1,
    //     gender: req.body.gender || '',
    //     email: req.body.email || '',
    //     country: req.body.country || '',
    //     photo:req.body.photo||'',
    //     affiliation_id: null,
    //     subscription_status: true
    // },function(err,admin){
    //     if(err){
    //         console.log(err);
    //         return res.status(500).send('Unable to create new admin');
    //     }
    //     admin=deleteSaltAndHash(admin);
    //     return res.status(200).send(admin);
    // })
})


router.post('/login', function(req, res) {
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({ error: 'Username or Password is incorrect' });
    }
    AdminDB.findOne({username: req.body.username})
    .then(user => {
        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            })
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({ error: 'Password is incorrect' });
        } else {
            // Setup cookie and session for this user
            const token = jwt.sign(
                { email: user.username, userId: user._id, user_type: AdminDB.modelName },
                "secret_this_should_be_longer",
                { expiresIn: "100h" }
            );
            
            return res.status(200).json({
                token: token,
                expiresIn: 3600,
                userID: user._id
            });
        }
    })
    .catch(err => {
        return res.status(500).json({
            error: err
        });
    });

    // Encrypt password before query database
    // AdminDB.findOne({username:req.body.username},function(err, user){
    //     // There should only be one system
    //     if (err) {
    //         return res.status(500).send(err);
    //     } else if (user === null) {
    //         return res.status(404).send(req.body.username + ' is not found.');
    //     } else {
    //         if (!checkPassword(user, req.body.password)) {
    //             return res.status(401).send('Password is incorrect.');
    //         } else {
    //             console.log(user)
    //             // Setup cookie and session for this user
    //             const token = jwt.sign(
    //                 { /*email:user.username,*/ userId:user._id,user_type:AdminDB.modelName},
    //                 "secret_this_should_be_longer",
    //                 { expiresIn: "100h" }
    //               );
                  
    //              return res.status(200).json({
    //                 token: token,
    //                 expiresIn: 3600,
    //                 userId: user._id
    //               });
    //             // res.cookie("username", user.username);
    //             // res.cookie("userID", user._id);
                
    //         }
    //     }
    // })
})

router.post('/logout',checkAuth, function(req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    return res.status(200).send('Success');
})
module.exports = router;