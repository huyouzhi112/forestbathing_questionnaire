"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');

// Connect to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');
const global = require('../controllers/globals');

// Routing
/* router.get('/',checkAuth, async function(req, res) {
    if (req.userData.user_type !== 'System') {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized'
        });
    } else {
        try {
            const admin = await AdminDB.find().select('-__v -_id -salt -saltedHash');
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable to fetch admin(s)'
                });
            }
            return res.status(200).json({
                success: true,
                admin: admin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
})
 */
router.route('/:adminID')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth, 
        
        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({ 
                adminID :Joi.string().length(36).required()
            }),
        }),
    
        async function (req, res) {
            if (req.userData.user_type === global.system || (req.userData.user_type === global.admin && req.userData.userID === req.params.adminID)) {
                try {
                    const admin = await AdminSQL.findByPk(
                        req.params.adminID,
                        {attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!admin) {
                        return errors_list.admin_not_found(res, req.params.adminID);
                    }
                
                    return res.status(200).json({
                        success: true,
                        admin: admin
                    });
                    
                } catch (error) {
                    return errors_list.general(res, error);
                }   

            } else {
                return errors_list.unauthorized(res);
            }
        }
    )

    .put(checkAuth, 
        
        celebrate({
            params: Joi.object().keys({ 
                adminID :Joi.string().length(36).required()
            }),
            body:SignupEditValidation.accounts_PUT_schema
        }),

        async function(req, res) {
            // Prevent req.body to change senstive information
            delete req.body.affiliation_id;
            delete req.body.username;
            delete req.body.password;
            delete req.body.salt;
            delete req.body.saltedHash;
            delete req.body.subscription_status;
            
            if (req.userData.user_type === global.system || (req.userData.user_type === global.admin && req.userData.userID === req.params.adminID)) {
                try {
                    const admin = await AdminSQL.findByPk(req.params.adminID);
                    if (!admin) {
                        return errors_list.admin_not_found(res, req.params.adminID);
                    }

                    await admin.update(req.body);

                    return res.status(200).json({
                        success: true,
                        admin: admin,
                    });
                } catch (error) {
                    return errors_list.general(res, error);
                }

            } else {
                return errors_list.unauthorized(res);
            }
        }
    );

    
/*  .put(checkAuth, celebrate({
     params: Joi.object().keys({ 
         adminID :Joi.string().length(36).required()
     }),
     body:SignupEditValidation.accounts_PUT_schema
 }),
 async function(req, res) {
     // Prevent req.body to change senstive information
     delete req.body.affiliation_id;
     delete req.body.username;
     delete req.body.password;
     delete req.body.subscription_status;
     delete req.body.email;

     if (req.userData.user_type === 'System' || (req.userData.user_type === 'Admin' && req.userData.userID === req.params.adminID)) {
         try {
             const admin = await AdminDB.findByIdAndUpdate(req.params.adminID, req.body, {new: true}).select('-_id -salt -saltedHash');
             if (!admin) {
                 return res.status(404).json({
                     success: false,
                     message: 'Unable to find admin ID: ' + req.params.adminID
                 });
             }
             return res.status(200).json({
                 success: true,
                 admin: admin
             });
         } catch (error) {
             return res.status(500).json({
                 success: false,
                 message: error.message
             });
         }
     } else {
         return res.status(401).json({
             success: false,
             message: 'Unauthorized'
         });
     }
 })
 .delete(checkAuth, async function(req, res) {
     if (req.userData.user_type === 'System') {
         try {
             const admin = await AdminDB.findById(req.params.adminID);
             if (!admin) {
                 return res.status(404).json({
                     success: false,
                     message: 'Unable to fetch the admin ID: ' + req.params.adminID
                 });
             }
             if(admin.original_admin){
                 return res.status(401).json({
                     success:false,
                     message:'Are you sure you want to delete the original admin of an affiliation?'
                 })
             }
             await AdminDB.findByIdAndDelete(admin._id)
             // await admin.remove();
             if (admin.affiliation_id){
                 const affiliation = await AffiliationDB.findOneAndUpdate({admin_id: req.params.adminID}, {$pull: {admin_id: req.params.adminID}}, {new: true});
                 //  if(affiliation.original_admin.toString()==admin._id){
                 //     affiliation.original_admin=null;
                 //     await affiliation.save();
                 // } 
                 if (!affiliation) {
                     return res.status(500).json({
                         success: false,
                         message: 'Admin ID: ' + req.params.adminID + ' deleted successfully',
                         affiliation: 'Unable to delete admin ID: ' + req.params.adminID + ' from the affiliation'
                     });
                 }
                 return res.status(200).json({
                     success: true,
                     message: 'Admin ID: ' + req.params.adminID + ' deleted successfully',
                     affiliation: 'Admin ID: ' + req.params.adminID + ' deleted from the affiliation successfully'
                 });
             }
             return res.status(200).json({
                 success: true,
                 message: 'Admin ID: ' + req.params.adminID + ' deleted successfully'
             });
         } catch (error) {
             return res.status(500).json({
                 success: false,
                 message: error.message
             });
         }
     } else {
         return res.status(401).json({
             success: false,
             message: 'Unauthorized' 
         });
     }
 }) */

router.post('/signup', checkAuth, 

    celebrate({ body: SignupEditValidation.accounts_POST_schema }),

    async function (req, res) {
        console.log(req.userData)
        if (req.userData.user_type === global.system) {
            // get from middle ware the usertype
            // Add this user to User Database
            if (!req.body.username || !req.body.password) {
                return errors_list.username_or_password_missing(res);
            }

            const strongRegex = new RegExp(process.env.STRONG_REGEX);
            if (!strongRegex.test(req.body.password)) {
                console.log('fail regex test')
                return errors_list.password_too_weak(res);
            }

            const newUser = helper.encryptUserPassword(req.body.password);
            try {
                const admin = await AdminSQL.create({
                    username: req.body.username,
                    salt: newUser.salt,
                    saltedHash: newUser.saltedHash,
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    user_type: global.admin,
                });
                return res.status(201).json({
                    success: true,
                    message: 'Admin created successfully',
                    id: admin.id,
                    username: admin.username
                });
            } catch (error) {
                console.log(error)
                return errors_list.general(res, error);
            }
        } else {
            return errors_list.unauthorized(res);
        }

    });

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, AdminSQL);
});

router.post('/logout', checkAuth, function (req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    //return res.status(200).send('Success');
    return res.status(500).json({
        success: false,
        message: "log out is unsupported",
    });
});
router.put('/edit/change_password/:userId',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    if(req.userData.userID === req.params.userId && req.userData.user_type==global.admin){
        edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password,res,AdminSQL);
    }else{
        return res.status(401).json({
            success:false,
            message:"Unauthorized"
        })
    }
})
router.post('/migration', function(req, res) {
    let profiles =[
        {
            id: '06424769-e894-4119-98b7-8b4e91b8e71a',
            username: 'EP1976',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: 'bc1ac27c-261a-4ef0-86b5-b23ec583f7cd',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: '0a137207-fbc3-4391-9f01-3876cfa12177',
            username: 'EP5391',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '7848a31d-e38e-4ce2-af88-5a59c33f59b6',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: '0afa23fa-f2ab-45d4-a6db-e28d35ad48c4',
            username: 'EP7229',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '1994744f-dfe6-41db-9891-ae7c573d0188',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },

        {
            id: '0ea23fcd-4cee-4b04-ba64-6776532d3bc7',
            username: 'EP9755',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '92226c96-6960-4a1e-816d-fa9d648424ae',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: '17d067bb-8dee-4e34-9fef-2324672748c0',
            username: 'EP2828',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: 'eb4b8a83-0485-4110-b9e8-8e7c4334f48a',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: '300775d6-83cf-4879-96e1-8bdf03d3f233',
            username: 'EP2378',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '2dad79ee-e61f-4dae-a438-423047615040',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: '715646df-8ffb-42a7-b3c7-a7c2294fa417',
            username: 'EP4219',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '2f95c228-fb97-4170-b200-a564a448c092',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: '7d1106dc-2c45-44e9-911c-7b820de0a6e4',
            username: 'EP2343',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '22331dd1-cf46-409b-8e97-34860d6b09f1',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: 'a634b8fb-59c6-40df-9687-fd3f311b471b',
            username: 'EP748',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '74355b51-a635-4b7d-8a29-6c323d414faf',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: 'aec47603-f690-408a-99fd-157132309f1c',
            username: 'EP1808',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: 'aa4d5362-09a5-48bc-b6ac-0fd31b245b81',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: 'e9568b84-43d6-4bc4-a4fc-1ee583525795',
            username: 'EP2147',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: 'f2e6c45d-cc2d-4d07-bac1-455f24b979fa',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: 'f1e6a750-d02f-4f1f-ba2f-98b5a35e19e5',
            username: 'EP7919',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '680c2dc3-d752-43cd-bf63-0180ff64fa52',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
        {
            id: 'f43a8b10-9b4d-4c0c-a161-1a0ef147f79a',
            username: 'EP8431',
            first_name: 'Profile',
            last_name: 'Profile', 
            ResidentControllerId: '41b3cecc-dc36-45ec-9b60-3efddfeb80ff',
            user_type: global.resident,
            birth_date: new Date(),
            gender: "Unknown", 
            profile_status: "Subscribed",
            age: -1,
            // salt:, 
            // saltedHash:, 
        },
    ]
    let promises = []
    profiles.forEach((p)=>{
        let newUser = helper.encryptUserPassword("Pass1@");
        p.salt = newUser.salt
        p.saltedHash = newUser.saltedHash
        console.log(newUser)
        promises.push(ResidentSQL.create(p))
    })
    Promise.all(promises).then((residents)=>{
        return res.status(200).json(residents);

    }).catch((err)=>{
        console.log(err)
    })

});
module.exports = router;