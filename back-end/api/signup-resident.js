"use strict";

const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');
const global = require('../controllers/globals.js');
// Connect to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const AffiliationRequestSQL = require('../sql/src/models/long_term_care_models/affiliation_request')
const OwnershipRequestSQL = require('../sql/src/models/long_term_care_models/ownership_request')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const helper = require('../functions/helper');
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const { Joi, celebrate } = require('celebrate');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const permissionChecker = require('../controllers/permissionChecker')
const errors_list = require('../controllers/errors');
const friendHelper = require('../controllers/friend')

const jwt = require("jsonwebtoken");
const videoSteamingController = require('../controllers/videostreaming')
const emailHelper = require("../controllers/email")
function hasDuplicates(array) {
    let valuesSoFar = Object.create(null);
    for (let i = 0; i < array.length; ++i) {
        let value = array[i];
        if (value in valuesSoFar) {
            return true;
        }
        valuesSoFar[value] = true;
    }
    return false;
}
router.post('/signup',
    celebrate({ body: SignupEditValidation.residents_POST_schema }),
    checkAuth,
    async function (req, res) {
        //check for duplicates in body entries
        if (req.body.group_ids && hasDuplicates(req.body.group_ids)) {
            return errors_list.group_ids_have_duplicates(res);
        }

        //check that the user making a new resident profile is an EPAU
        if (req.userData.user_type == global.admin || req.userData.user_type == global.EPAU) {
        }else{
            return errors_list.unauthorized(res)
        }
        //check username and password validity
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return errors_list.username_or_password_incorrect(res);
        }

        if(req.body.email){
            const existingEmail = await ResidentSQL.findAll({
                where:{
                    email:req.body.email
                }
            })
            if(existingEmail.length!=0){
                return res.status(400).json({
                    success:false,
                    message:"Email already exists"
                })
            }
        }

        //add the new resident profile and update EPAU info accordingly
        try {
            //encrypt password and create new resident profile
            let newUser = helper.encryptUserPassword(req.body.password);
            const resident = await ResidentSQL.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                birth_date: new Date(req.body.birth_date),
                age: req.body.age || -1,
                gender: req.body.gender || '',
                email: req.body.email || '',
                country: req.body.country || '',
                user_type: global.resident,
                profile_status: "Subscribed"
            });

            if(req.userData.user_type==global.admin){
                // Check if the epau has enough subscriptions bought
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return res.status(400).json({
                        success: false,
                        message: "Your account doesn't exist"
                    })
                }
                const affiliation = await admin.getAffiliation()
                if (!affiliation) {
                    return res.status(400).json({
                        success: false,
                        message: `AdminID: ${admin.id} does not own an affiliation`
                    })
                }
                await affiliation.addResident(resident);
                resident.TemporaryAffiliationControllerId = affiliation.id
                await resident.save()
            }else if(req.userData.user_type==global.EPAU){
                const epau = await EPAUSQL.findByPk(req.userData.userID)
                if (!epau) {
                    return res.status(400).json({
                        success: false,
                        message: "Your account doesn't exist"
                    })
                }
                await epau.addResidents(resident) //add new resident with epau as ResidentControllerId

            }else if(req.userData.user_type=="Unauthorized"){

            }

            await videoSteamingController.startSession(resident.id, resident.user_type)

            return res.status(201).json({
                success: true,
                message: 'Resident created successfully',
                resident: resident
            });
        }
        catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    }
)
router.route('/:residentID/request-for-ownership/:affiliationID')
.get(checkAuth,
    async function (req, res) {
        try {

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if (req.userData.user_type === global.admin) {
                let admin = await AdminSQL.findByPk(req.userData.userID)
                if (admin.affiliationId != affiliation.id){
                    return res.status(401).json({
                        success:false,
                        message:"Unauthorized"
                    })
                }
                if (resident.TemporaryAffiliationControllerId && affiliation.id != resident.TemporaryAffiliationControllerId) {
                    return res.status(401).json(
                        {
                            success: false,
                            message: 'Resident is not under your affiliation temporarily'
                        }
                    )
                }
            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }
            //check if a request already exists for specified resident
            var existingRequest = await resident.getOwnershiprequest()
            return res.status(200).json({
                success: true,
                ownership_request:existingRequest
            });
        }
        catch (error) {
            return errors_list.general(res, error);
        }
    })
.post(
    celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().length(36).required(),
            affiliationID: Joi.string().length(36).required()
        }),
        body:{
            EPAUEmail: Joi.string().email().required()
        }
    }),
    checkAuth,
    async function (req, res) {
        try {

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if (req.userData.user_type === global.admin) {
                let admin = await AdminSQL.findByPk(req.userData.userID)
                if (admin.affiliationId != affiliation.id){
                    return res.status(401).json({
                        success:false,
                        message:"Unauthorized"
                    })
                }
                if (resident.TemporaryAffiliationControllerId && affiliation.id != resident.TemporaryAffiliationControllerId) {
                    return res.status(401).json(
                        {
                            success: false,
                            message: 'Resident is not under your affiliation temporarily'
                        }
                    )
                }

            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }
            //check if a request already exists for specified resident
            var existingRequest = await resident.getOwnershiprequest()
            if (existingRequest) {
                return res.status(400).json(
                    {
                        success: false,
                        message: 'Resident already has an ownership request'
                    }
                )
            }
            //Create an affiliation request
            const newRequest = await OwnershipRequestSQL.create({
                EPAUEmail: req.body.EPAUEmail, 
            })
            await affiliation.addOwnershiprequests(newRequest);
            await resident.setOwnershiprequest(newRequest);
            
            const EXPIRATION_TIME_TOKEN = 1000*60*60*100
            let token = jwt.sign(
                { token_type: "Resident EPAU Ownership", residentId: resident.id, EPAUEmail: req.body.EPAUEmail, affiliationId: affiliation.id},
                process.env.JWT_KEY,
                { expiresIn: EXPIRATION_TIME_TOKEN }
            );
            let websiteLink = `https://braintagger.com:3001/family-dashboard/html/residentEPAU-signup.html?token=${token}`
            let message = `${affiliation.affiliation_name} has sent a request to you to make an account 
            to claim ownership over the 2RaceWithMe account your family member/friend has created. Please follow this link: ${websiteLink} to 
            create an account within the next 3 days. If you are unable to create an account within 3 days, please contact ${affiliation.name}
            to have them resend this invitation.`
            let htmlmessage =`<!DOCTYPE html>
                <html>
                <body style="margin:0;padding:0;">
                <p> Hello,</p><br>
                <p>  ${affiliation.affiliation_name} has sent a request to you to make an account 
                to claim ownership over the 2RaceWithMe account your family member/friend has created. Please follow this <a href=${websiteLink}>link: ${websiteLink}</a> to 
                create an account within the next 3 days. If you are unable to create an account within 3 days, please contact ${affiliation.name}
                to have them resend this invitation.
                </p>
                </body>
                </html>`
                
            emailHelper.sendEmail(req.body.EPAUEmail, message, htmlmessage)
            return res.status(201).json({
                success: true,
                message: 'Ownership request created successfully',
                ownership_request_id: newRequest.id
            });
        }
        catch (error) {
            return errors_list.general(res, error);
        }
    }

)
router.post('/accept-request-for-ownership',
    celebrate({
        body:{
            ResidentEPAUToken: Joi.string().required()
        }
    }),
    checkAuth,
    async function (req, res) {
        try {
            const decodedToken = jwt.verify(req.body.ResidentEPAUToken, process.env.JWT_KEY);
            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            const resident = await ResidentSQL.findByPk(decodedToken.residentId);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }
            if(!resident.TemporaryAffiliationControllerId){
                return res.status(404).json({
                    success: false,
                    message: 'The resident account has already been claimed'
                });
            }
            const affiliation = await AffiliationSQL.findByPk(decodedToken.affiliationId);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if (req.userData.user_type === global.EPAU ) {
                if(req.userData.email != decodedToken.EPAUEmail){
                    return res.status(401).json({
                        success:false,
                        message: "The account you're logged into does not have the same email as the access token"
                    })
                }

            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }
            let epau = await EPAUSQL.findByPk(req.userData.userID)
            //check if a request already exists for specified resident
            var existingRequest = await resident.getOwnershiprequest()
            if (!existingRequest) {
                return res.status(400).json(
                    {
                        success: false,
                        message: 'Resident does not have an ownership request'
                    }
                )
            }
            if(existingRequest.EPAUEmail != req.userData.email || existingRequest.affiliationId != affiliation.id){
                return res.status(400).json({
                    success:false,
                    message:"Your request has been revoked by the affiliation that sent you the email, please contact them to receive another ownership request"
                })
            }
            await existingRequest.destroy()
            resident.TemporaryAffiliationControllerId = null
            await epau.addResidents(resident)            
            await resident.save()
            return res.status(201).json({
                success: true,
                message: 'You have ownership over the account now',
            });
        }
        catch (error) {
            return errors_list.general(res, error);
        }
    }

)
router.post('/:residentID/revoke-request-for-ownership/:affiliationID',
    celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().length(36).required(),
            affiliationID: Joi.string().length(36).required()
        })
    }),
    checkAuth,
    async function (req, res) {
        try {

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if (req.userData.user_type === global.admin) {
                let admin = await AdminSQL.findByPk(req.userData.userID)
                if (admin.affiliationId != affiliation.id){
                    return res.status(401).json({
                        success:false,
                        message:"Unauthorized"
                    })
                }
                if (resident.TemporaryAffiliationControllerId && affiliation.id != resident.TemporaryAffiliationControllerId) {
                    return res.status(401).json(
                        {
                            success: false,
                            message: 'Resident is not under your affiliation temporarily'
                        }
                    )
                }

            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }
            //check if a request already exists for specified resident
            var existingRequest = await resident.getOwnershiprequest()
            if (!existingRequest) {
                return res.status(400).json(
                    {
                        success: false,
                        message: 'Resident does not have an ownership request'
                    }
                )
            }
            await existingRequest.destroy()
            return res.status(201).json({
                success: true,
                message: 'Ownership request successfully revoked',
            });
        }
        catch (error) {
            return errors_list.general(res, error);
        }
    }

)
router.post('/:residentID/request-to-affiliation/:affiliationID',
    celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().length(36).required(),
            affiliationID: Joi.string().length(36).required()
        })
    }),
    checkAuth,
    async function (req, res) {
        try {

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            //get resident SQL object
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //get affiliation SQL object
            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if (req.userData.user_type === global.EPAU) {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != resident.ResidentControllerId) {
                    return res.status(401).json(
                        {
                            success: false,
                            message: 'Resident ' + req.params.residentID + ' is not under your paying account' + resident.id
                        }
                    )
                }
                //check if a request already exists for specified resident

                var existingAffilReq = await AffiliationRequestSQL.findAll({
                    where: { residentId: req.params.residentID }
                    , attributes: { exclude: ['createdAt', 'updatedAt'] }
                });

                if (existingAffilReq[existingAffilReq.length - 1].status == global.REQUEST_STATUS_PENDING) {
                    return errors_list.affiliation_request_exists(res, req.params.residentID, existingAffilReq[0].affiliationId);
                }

            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }

            //Create an affiliation request
            const newAffilRequest = await AffiliationRequestSQL.create({
                status: global.REQUEST_STATUS_PENDING
            })
            //add affiliation request for the affiliation
            await affiliation.addAffiliationrequests(newAffilRequest);
            //add affiliation request for resident
            await resident.setAffiliationrequest(newAffilRequest);
            return res.status(201).json({
                success: true,
                message: 'Affiliation request created successfully',
                affiliation_request_id: newAffilRequest.id
            });

        }
        catch (error) {
            return errors_list.general(res, error);
        }
    }

)

router.post('/:residentID/revoke-request-to-affiliation/:affiliationID',
    celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().length(36).required(),
            affiliationID: Joi.string().length(36).required()
        })
    }),
    checkAuth,
    async function (req, res) {
        try {

            //Coding assumption: resident who is requesting to join an affiliation has affiliationId set to "NULL"
            //get resident SQL object
            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }

            //get affiliation SQL object
            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    message: 'Unable fetch affiliation ID: ' + req.params.affiliationID
                });
            }
            //check if the user type is epau
            if (req.userData.user_type === global.EPAU) {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != resident.ResidentControllerId) {
                    return res.status(401).json(
                        {
                            success: false,
                            message: 'Resident ' + req.params.residentID + ' is not under your paying account' + resident.id
                        }
                    )
                }
                //find the request for specified resident and affiliation that will be revoked

                var existingAffilReq = await AffiliationRequestSQL.findAll({
                    where: {
                        residentId: req.params.residentID,
                        affiliationId: req.params.affiliationID
                    }
                    , attributes: { exclude: ['createdAt', 'updatedAt'] }
                });

                //if there is no request to be revoked
                if (!existingAffilReq.resident) {
                    return errors_list.affiliation_request_does_not_exist(res, req.params.residentID, req.params.affiliationID);
                }

                //request can only be revoked if the status is global.REQUEST_STATUS_PENDING
                if (!existingAffilReq[0].status === global.REQUEST_STATUS_PENDING) {
                    return errors_list.fail_to_revoke_affiliation_request(res)
                }

            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized ' + req.userData.user_type
                });
            }

            await AffiliationRequestSQL.destroy({
                where: {
                    residentId: req.params.residentID,
                    affiliationId: req.params.affiliationID
                }
            })

            return res.status(201).json({
                success: true,
                message: 'Affiliation request deleted successfully'
            });

        }
        catch (error) {
            return errors_list.general(res, error);
        }
    }

)

router.post('/:residentID/accept-subscription',
    celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().length(36).required()
        })
    }),
    checkAuth,
    async function (req, res) {
        try {
            //find the resident

            const resident = await ResidentSQL.findByPk(req.params.residentID);
            if (!resident) {
                return errors_list.resident_not_found(res, req.params.residentID);
            }
            //find the resident's request
            const resAffilRequest = await AffiliationRequestSQL.findAll(
                {
                    where: {
                        residentId: req.params.residentID
                    },
                    attributes: { exclude: ['createdAt', 'updatedAt'] }
                }
            );
            //if there is no request found for the specified resident 
            if (!resAffilRequest[0]) {
                return errors_list.affiliation_request_does_not_exist(res, req.params.residentID, req.params.affiliationID);
            }


            var affiliation;
            //check that the user is a staff and their affiliation matches the resident's request
            if (req.userData.user_type === global.staff) {
                //find the staff's affiliation
                const you = await StaffSQL.findByPk(req.userData.userID)

                if (you.affiliationId != resAffilRequest[0].affiliationId) {
                    //console.log(resAffilRequest[0]);
                    return errors_list.accounts_not_same_affiliation(res);
                }
                //if request is already accepted, no need to accept subscription
                if (resAffilRequest[0].status === 'Accepted') {
                    return errors_list.affiliation_request_already_accepted(res, req.params.residentID);
                }

                affiliation = await you.getAffiliation()

            } else if (req.userData.user_type === global.admin) {
                //find the staff's affiliation
                const you = await AdminSQL.findByPk(req.userData.userID)

                if (you.affiliationId != resAffilRequest[0].affiliationId) {
                    //console.log(resAffilRequest[0]);
                    return errors_list.accounts_not_same_affiliation(res);
                }
                //if request is already accepted, no need to accept subscription
                if (resAffilRequest[0].status === 'Accepted') {
                    return errors_list.affiliation_request_already_accepted(res, req.params.residentID);
                }

                affiliation = await you.getAffiliation()

            }
            else {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                });
            }
            //change the affiliation request's status to approved
            await AffiliationRequestSQL.update({ status: 'Accepted' }, { where: { id: resAffilRequest[0].id } })
            //add the Resident to the affiliation               
            await affiliation.addResident(resident);

            return res.status(200).json({
                success: true,
                message: resident.id + "'s request to affiliation " + affiliation.id + " was accepted"
            });

        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
        }


    }
)
module.exports = router;