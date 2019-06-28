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

const helper = require('../functions/helper');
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
    .get(checkAuth, async function(req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
            try {
                const user = UserDB.find().select('-__v -_id -salt -saltedHash');
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch user(s)'
                    });
                }
                return res.status(200).json({
                    success: true,
                    user: user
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
    
// Have to check for GET method
router.route('/:userID')
    .get(checkAuth, async function(req, res) {
        // Check authorization
        if(req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'|| (req.userData.user_type==='User' && req.userData.userID==req.params.userID)) {
            try {    
                const user = await UserDB.findOne({_id: req.params.userID}).select('-__v -_id -salt -saltedHash');
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch userID: ' +  req.params.userID
                    });
                }
                return res.status(200).json({
                    success: true,
                    user: user
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'LinkedAccount'){
            try {    
                //Verify if user is getting himself
                const user = await UserDB.findOne({_id: req.params.userID}).select('-__v -_id -salt -saltedHash');
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch userID: ' +  req.params.userID
                    });
                }
                // Verify if the linked account is linked to user
                if (user.linked_account_ids.toString().includes(req.userData.userID)) {
                    return res.status(200).json({
                        success: true,
                        user: user
                    });
                } else {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized' 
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
    .put(checkAuth,async function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.session_ids;
        delete req.body.linked_account_ids;
        delete req.body.requests_to_link;
        delete req.body.linked_account_ids;

        if (req.userData.user_type === 'System' || (req.userData.user_type === 'User' && req.userData.userID == req.params.userID)) {
            try {    
                const user = await UserDB.findOneAndUpdate({ _id: req.params.userID}, req.body);
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update userID: ' +  req.params.userID
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'User ID: ' + user._id + ' successfully updated'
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
    .delete(checkAuth,async function(req, res) {
        if (req.userData.user_type === 'System'){
            try {    
                const user = await UserDB.findOneAndRemove({ _id: req.params.userID});
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and delete userID: ' +  req.params.userID
                    });
                }
                // Remove user from linked account linking
                let accountAndErrors = [];
                pullAccountFromUserLinkedAccount(0, user._id, user.linked_account_ids, accountAndErrors, function() {
                    return res.status(200).json({
                        success: true,
                        message: ' User ID: ' + user._id + " was deleted",
                        linkedAccountMessages: accountAndErrors
                    });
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


router.post('/signup', async function(req, res) {
    console.log(req.body);

    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }
    newUser = helper.encryptUserPassword(req.body.password);
    try {    
         //Find cognitive centivizer sessions and attach to UserDB.session_ids
        if(req.body.session_id_cognitive_centivizer){
            const session = await cogDB.findById(req.body.session_id_cognitive_centivizer);
            let user;
            if (session) {
                user = await UserDB.create({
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
                })
            } else {
                user = await UserDB.create({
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
                })
            }
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                id: user._id,
                username: user.username
            });
        } else {
            const user = await   UserDB.create({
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
            })
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                id: user._id,
                username: user.username
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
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
        const user = await UserDB.findOne({username: req.body.username});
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
                { email: user.username, userId: user._id, user_type: UserDB.modelName },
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