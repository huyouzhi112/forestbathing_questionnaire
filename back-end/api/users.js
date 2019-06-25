const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const jwt = require("jsonwebtoken");
const checkAuth=require('../middleware/check-auth')
// Connect to database
const UserDB = require('../models/user_models/user');
const AffiliationDB = require('../models/affiliation');
const GroupDB = require('../models/group');
const staffDB = require('../models/user_models/staff')
// const ScoresDB = require('../models/score');
const expDB = require('../models/experientialcentivizer');
const pedDB = require('../models/pedalexerciser');
const travDB = require('../models/travelvideo');
const cogDB = require('../models/cognitivecentivizer');
const perTVDB = require('../models/personaltv');
const LinkedAccountDB = require('../models/user_models/linked_accounts')
function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}

// Authentication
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
function pullAccountFromUserLinkedAccount(g, account_id, linked_account_ids, res, callback) {
    if(g < linked_account_ids.length) {
        LinkedAccountDB.findByIdAndUpdate(linked_account_ids[g], { $pull: {linked_account_ids: account_id}}, function (err, account) {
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
// Routing
router.route('/') 
    //Get all users in database, non detailed
    .get(checkAuth,function(req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
            UserDB.find({}, function(err, users) {
                if (err) {
                    return res.status(500).send(err);
                }
                users.forEach(function(user){
                   user = deleteSaltAndHash(user);
                })
                return res.status(200).send(users);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    

// Have to check for GET method
router.route('/:userID')
    .get(checkAuth,function(req, res) {
        // Check authorization
        if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
            UserDB.findOne({_id: req.params.userID}, function(err, user) {
                if (err) {
                    console.log(err);
                    return res.status(404).send('UserID: ' + req.params.userID + ' is not found.');
                }
                if(!user){
                    return res.status(404).send('Unable to find userID: ' + req.params.userID);
                }
                user=deleteSaltAndHash(user);
                return res.status(200).send(user);
            })
        }else if(req.userData.user_type==='User' && req.userData.userID==req.params.userID){
        //Verify if user is getting himself
        UserDB.findOne({_id: req.params.userID}, function(err, user) {
            if (err) {
                console.log(err);
                return res.status(404).send('UserID: ' + req.params.userID + ' is not found.');
            }
            if(!user){
                return res.status(404).send('Unable to find userID: ' + req.params.userID);
            }
            user=deleteSaltAndHash(user);
            return res.status(200).send(user);
        })
        }else if(req.userData.user_type==='LinkedAccount'){
            UserDB.findOne({_id: req.params.userID}, function(err, user) {
                if (err) {
                    console.log(err);
                    return res.status(404).send('UserID: ' + req.params.userID + ' is not found.');
                }
                if(!user){
                    return res.status(404).send('Unable to find userID: ' + req.params.userID);
                }
                // Verify if the linked account is linked to user
                if(user.linked_accounts.toString().includes(req.userData.userID)){
                    user=deleteSaltAndHash(user);
                    return res.status(200).send(user);
                }else{
                    return res.status(401).send('Unauthorized');
                }

            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    })
    .put(checkAuth,function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.session_ids;
        delete req.body.linked_account_ids;
        delete req.body.requests_to_link;
        delete req.body.linked_account_ids;
        if (req.userData.user_type === 'System'){
            UserDB.findOneAndUpdate({ _id: req.params.userID}, req.body, function (err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!user){
                    return res.status(404).send('Unable to find userID:' + req.params.user_id);
                }else{
                    return res.status(200).send(user._id + ' successfully updated.');
                }
            })
        }else if (req.userData.user_type === 'User' && req.userData.userID == req.params.userID) {
            //Verify if the user is changing himself
            UserDB.findOneAndUpdate({ _id: req.params.userID}, req.body, function (err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!user){
                    return res.status(404).send('Unable to find userID:' + req.params.user_id);
                }else{
                    return res.status(200).send(user._id + ' successfully updated.');
                }
            })
        }else {
            return res.status(401).send('Unauthorized');
        }
    })
    .delete(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System'){
            // Remove user
            UserDB.findOneAndRemove({ _id: req.params.userID}, function (err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!user){
                    return res.status(404).send("Unable to delete userID: "+ req.params.userID);
                }
                let accountAndErrors = [];
                pullAccountFromUserLinkedAccount(0, user._id, user.linked_account_ids, accountAndErrors, function() {
                    return res.status(200).json({
                      message:user._id + " was deleted",
                      linkedAccountMessages: accountAndErrors
                  });
                })
            })


        } else {
            return res.status(401).send('Unauthorized');
        }
    })


router.post('/signup', checkAuth, function(req, res) {
    console.log(req.body);

    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    } 
    newUser = encryptUserPassword(req.body.username, req.body.password);

    //Find cognitive centivizer sessions and attach to UserDB.session_ids
    if(req.body.session_id_cognitive_centivizer){
        cogDB.findById( req.body.session_id_cognitive_centivizer,function(err,session){
            if(session){
                UserDB.create({
                    username: req.body.username,
                    salt: newUser.salt,
                    saltedHash: newUser.saltedHash,
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age:req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids:{
                        cognitive_centivizer:[session],
                        personal_tv:[],
                        experiential_centivizer:[],
                        pedal_exerciser:[],         
                        travel_video:[]
                    },
                    status:req.body.status||'',
                    photo:[], //leave empty for now
                    subscription_status:true,
                    linked_accounts:[]
                },
                function (err, user) {
                    if (err) {
                        console.log(err);
                        return res.status(500).send('There was a problem adding the user information to the database.');
                    } else {

                        session.user_id = user._id;
                        session.save(function(err,updSess){
                            if(err){
                                return res.status(500).send("Error updating session's user");
                            }
                            user=deleteSaltAndHash(user);
                            return res.status(200).send(user);
                        })
                    }
                });
            }

        })
    }else{
        UserDB.create({
            username: req.body.username,
            salt: newUser.salt,
            saltedHash: newUser.saltedHash,
            first_name: req.body.first_name,
            middle_name: req.body.middle_name || '',
            last_name: req.body.last_name,
            birth_date: new Date(req.body.birth_date),
            age:req.body.age || -1,
            gender: req.body.gender || '',
            email: req.body.email || '',
            country: req.body.country || '',
            session_ids:{
                cognitive_centivizer:[],
                personal_tv:[],
                experiential_centivizer:[],
                pedal_exerciser:[],         
                travel_video:[]
            },
            status:req.body.status||'',
            photo:[], //leave empty for now
            subscription_status:true,
            linked_accounts:[]
        },
        function (err, user) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the user information to the database.');
            } else {
                user=deleteSaltAndHash(user);
                return res.status(200).send(user);
            }
        });
    }

})    

router.post('/login',function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    UserDB.findOne({username:req.body.username},function(err, user){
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
                    { /*email:user.username,*/ userId:user._id,user_type:UserDB.modelName},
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