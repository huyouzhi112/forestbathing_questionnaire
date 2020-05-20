const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');

// Connect to database
const AdminDB = require('../models/user_models/admin')
const AffiliationDB = require('../models/affiliation');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const RequestSQL = require('../sql/src/models/request');
// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');

// Routing
/* router.get('/',checkAuth, async function(req, res) {
    if (req.userData.user_type !== 'System') {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    } else {
        try {
            const admin = await AdminDB.find().select('-__v -_id -salt -saltedHash');
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch admin(s)'
                });
            }
            return res.status(200).json({
                success: true,
                admin: admin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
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
            if (req.userData.user_type === 'Systems' || (req.userData.user_type === 'Admins' && req.userData.userID === req.params.adminID)) {
                try {
                    const admin = await AdminSQL.findByPk(
                        req.params.adminID,
                        {attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!admin) {
                        return res.status(404).json({
                            success: false,
                            error: 'Unable to fetch admin(s)'
                        });
                    }
                    return res.status(200).json({
                        success: true,
                        admin: admin
                    });
                } catch (error) {
                    return res.status(500).json({
                        success: false,
                        error: error.message
                    });
                }
            }
        /* 
        else if(req.userData.user_type === 'Admin'){
            try {
                const admin = await AdminSQL.findOne({where:{id:req.params.adminID},
                    attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']}})
                    
                if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch admin(s)'
                });
            }
            const you = await AdminDB.findById(req.userData.userID);
            if(you.affiliation_id.toString()!=admin.affiliation_id.toString()){
                console.log('does it work')
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            return res.status(200).json({
                success: true,
                admin: admin
            });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }

        }  
        */
            else {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
        }
    )

    .put(checkAuth, celebrate({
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
            delete req.body.ryan;
    
            if (req.userData.user_type === 'Systems' || (req.userData.user_type === 'Admins' && req.userData.userID === req.params.adminID)) {
                try {
                    const admin = await AdminSQL.findByPk(req.params.adminID);
                    if (!admin) {
                        return res.status(404).json({
                            success: false,
                            error: 'Unable to fetch admin ID: ' + req.params.adminID
                        });
                    }

                    await admin.update(req.body);

                    return res.status(200).json({
                        success: true,
                        admin: admin,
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
                     error: 'Unable to find admin ID: ' + req.params.adminID
                 });
             }
             return res.status(200).json({
                 success: true,
                 admin: admin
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
 .delete(checkAuth, async function(req, res) {
     if (req.userData.user_type === 'System') {
         try {
             const admin = await AdminDB.findById(req.params.adminID);
             if (!admin) {
                 return res.status(404).json({
                     success: false,
                     error: 'Unable to fetch the admin ID: ' + req.params.adminID
                 });
             }
             if(admin.original_admin){
                 return res.status(401).json({
                     success:false,
                     error:'Are you sure you want to delete the original admin of an affiliation?'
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
                 error: error.message
             });
         }
     } else {
         return res.status(401).json({
             success: false,
             error: 'Unauthorized' 
         });
     }
 }) */

router.post('/signup', checkAuth, celebrate({ body: SignupEditValidation.accounts_POST_schema }),
    async function (req, res) {
        console.log(req.userData)
        if (req.userData.user_type === 'Systems') {
            // get from middle ware the usertype
            // Add this user to User Database
            if (!req.body.username || !req.body.password) {
                return res.status(400).json({
                    success: false,
                    error: 'Username or Password is incorrect'
                });
            }
            const strongRegex = new RegExp(process.env.STRONG_REGEX);
            if (!strongRegex.test(req.body.password)) {
                console.log('fail regex test')
                return res.status(400).json({
                    success: false,
                    error: 'Password is too weak',
                });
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
                    isResearcher: false
                });
                return res.status(201).json({
                    success: true,
                    message: 'Admin created successfully',
                    id: admin.id,
                    username: admin.username
                });
            } catch (error) {
                console.log(error)
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return res.status(401).json({ success: false, error: "Unauthorized" })
        }

    })

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, AdminSQL);
})

router.post('/logout', checkAuth, function (req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    //return res.status(200).send('Success');
    return res.status(500).json({
        success: false,
        error: "log out is unsupported",
    });
})
// router.put('/edit/change_password',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
//     edit_account.change_password(req,res,AdminDB);
// })

router.post('/request-caregiver-link-to-resident/:residentID/:caregiverID', checkAuth,
    celebrate({ params: Joi.object().keys({ 
            residentID :Joi.string().length(36).required(),
            caregiverID :Joi.string().length(36).required(),
        }), 
    }),

    async function (req, res) {
        try{
            //1. check if resident exists, get resident---------------------------------------------------------------------------------
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //2. check that the admin exists and is in charge of resident, this request must come from an admin---------------------------------------
            if (req.userData.user_type !== 'Admins') {
                return errors_list.unauthorized(res);
            }

            const admin = await AdminSQL.findByPk(req.userData.userID);
            if (!admin) {
                return errors_list.admin_not_found(res, req.userData.userID);
            }

            if(resident.affiliationId !== admin.affiliationId){
                return errors_list.not_admin_of_resident(res, req.params.residentID);
            } 

            //3. get the primary caregiver in charge of the resident---------------------------------------------------------------------------------
            const caregiver = await LinkedAccountSQL.findByPk(req.params.caregiverID);
            if(!caregiver){
                return errors_list.linkedAccount_not_found(res, req.params.caregiverID);
            }

            //4. check that the resident is not already linked with the account-----------------------------------------------------------
            const linked_residents = await caregiver.getResidents();
            let already_linked = false;

            linked_residents.forEach((r) => {
                if (r.id == req.params.residentID) {
                    already_linked = true;
                }
            });
            if(already_linked){return errors_list.resident_account_already_linked(res);}
        
            //5. check if a request has already been sent-------------------------------------------------------------------------------
            const linkedAccount_reqs = await RequestSQL.findAll({where:{linkedAccountId:req.params.caregiverID}});
            let already_sent = false;

            linkedAccount_reqs.forEach(r => {
                if(r.userId == req.params.residentID){
                    already_sent = true;
                }
            });
            if(already_sent){return errors_list.already_requested(res);}

            //6. send request!---------------------------------------------------------------------------------------------------------
            const newRequest = await RequestSQL.create({
                userId: req.params.residentID,
                adminId: req.userData.userID,
                linkedAccountId: req.params.caregiverID,
                sender_type: "Admin",
                receiver_type:"LinkedAccount",
                status: "Pending",
                user_type: "Resident"
            })
    
            return res.status(200).json({
                success: true,
                message: 'Successfully sent request to userID: ' + caregiver.id
            });

        } catch (error) {
           return errors_list.general(res, error);
        }
    })
module.exports = router;