const express = require('express');
const router = express.Router();
const checkAuth=require('../middleware/check-auth')
// Connect to database
const UserDB = require('../models/user_models/user');
// const ScoresDB = require('../models/score');
const cogDB = require('../models/cognitivecentivizer');
const LinkedAccountDB = require('../models/user_models/linked_accounts')

const helper = require('../functions/helper');
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const {Joi,celebrate} =require('celebrate');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')

  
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
    .put(checkAuth, celebrate({
        params: Joi.object().keys({ 
            userID :Joi.string().alphanum().length(24).required()
        }),
        body:SignupEditValidation.accounts_PUT_schema
    }),async function(req, res) {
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
                await LinkedAccountDB.update(
                    { _id: { $in: user.linked_account_ids } },
                    { $pull: {linked_account_ids:user._id } },
                    { multi: true }
                )
                return res.status(200).json({
                    success: true,
                    message: ' User ID: ' + user._id + " was deleted"
                });
                // let accountAndErrors = [];
                // pullAccountFromUserLinkedAccount(0, user._id, user.linked_account_ids, accountAndErrors, function() {
                //     return res.status(200).json({
                //         success: true,
                //         message: ' User ID: ' + user._id + " was deleted",
                //         linkedAccountMessages: accountAndErrors
                //     });
                // });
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


    function hasDuplicates(array) {
        var valuesSoFar = Object.create(null);
        for (var i = 0; i < array.length; ++i) {
            var value = array[i];
            if (value in valuesSoFar) {
                return true;
            }
            valuesSoFar[value] = true;
        }
        return false;
    }
router.post('/signup',celebrate({body:SignupEditValidation.users_POST_schema}), async function(req, res) {
    console.log(req.body);
    if (req.body.session_id_cognitive_centivizer&& hasDuplicates(req.body.session_id_cognitive_centivizer)) {
        return res.status(400).json({
            success: false,
            error:'Bad Request, cognitive sessions ids have duplicates'
        });
    }
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }
    const strongRegex= new RegExp(process.env.STRONG_REGEX);
    if(!strongRegex.test(req.body.password)){
        console.log('fail regex test')
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }
    newUser = helper.encryptUserPassword(req.body.password);
    try {    
         //Find cognitive centivizer sessions and attach to UserDB.session_ids
        if(req.body.session_id_cognitive_centivizer){
            let pre = await cogDB.find({_id:{$in:req.body.session_id_cognitive_centivizer}});
            let sessions=[]
            pre.forEach((session,i)=>{
                if(session.user_id===null){
                    console.log(session._id);
                    sessions.push(session._id);
                }
            })

            console.log(sessions);
            const user = await UserDB.create({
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
                    cognitive_centivizer:sessions||[],
                    personal_tv:[],
                    experiential_centivizer:[],
                    pedal_exerciser:[],         
                    travel_video:[]
                },
                status:req.body.status||'',
                // photo:[], //leave empty for now
                subscription_status:true,
                linked_accounts:[]
            })
            await cogDB.update({_id:{$in:sessions}},{user_id:user._id}, { multi: true });
            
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

router.post('/login',celebrate({body:AuthenticateValidation.login}),   async function(req, res) {
    login.login(req,res,UserDB);
})
router.put('/edit/change_password',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    edit_account.change_password(req,res,AdminDB);
})
module.exports = router;