"use strict";

const Sequelize = require('sequelize');
const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

//connections to database
const AffiliationDB = require('../models/affiliation');
const StaffDB = require('../models/user_models/staff');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');
const EPSQL = require('../sql/src/models/external_player');
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');


const AffiliationUnitSQL = require('../sql/src/models/long_term_care_models/affiliation_unit');
const AffiliationUnitHistorySQL = require('../sql/src/models/long_term_care_models/affiliation_unit_history');
const ExternalUnitSQL = require('../sql/src/models/external_unit');
const ExternalUnitHistorySQL = require('../sql/src/models/external_unit_history');

const helper = require('../functions/helper');
const { Joi, celebrate } = require('celebrate');
const errors_list = require('../controllers/errors');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit');

//routes
router.route('/')
//gets all the units recorded in Centivizer database (external and affiliation)
.get(
    checkAuth,
    async function (req, res) {
        try{
            //check the authority of the user
            if (req.userData.user_type === 'Systems'){

            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }

            //get all affiliation unit histories
            const affUnitHistories = await AffiliationUnitHistorySQL.findAll({
                attributes:{exclude:['createdAt', 'updatedAt']}
            });
            //get all external unit histories
            const extUnitHistories = await ExternalUnitHistorySQL.findAll({
                attributes:{exclude:['createdAt', 'updatedAt']}
            });

            return res.status(200).json({
                success: true,
                affiliation_unit_history: affUnitHistories,
                external_unit_history: extUnitHistories
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
//gets all the affiliation unit histories
router.get('/affiliation',
    checkAuth,
    async function (req, res) {
        try{
            //check the authority of the user
            if (req.userData.user_type === 'Systems'){

            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }

            //get all affiliation unit histories
            const affUnitHistories = await AffiliationUnitHistorySQL.findAll({
                attributes:{exclude:['createdAt', 'updatedAt']}
            });
            

            return res.status(200).json({
                success: true,
                affiliation_unit_history: affUnitHistories
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)

//get all external units 
router.get('/external',
    checkAuth,
    async function (req, res) {
        try{
            //check the authority of the user
            if (req.userData.user_type === 'Systems'){

            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }

            //get all external unit histories
            const extUnitHistories = await ExternalUnitHistorySQL.findAll({
                attributes:{exclude:['createdAt', 'updatedAt']}
            });

            return res.status(200).json({
                success: true,
                external_unit_history: extUnitHistories
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }

)

//get a single unit's history
router.route('/:unitID')
.get(
    celebrate({ 
        params: Joi.object().keys({
            unitID: Joi.string().length(36).required(),
        })
    }),
    checkAuth,
    async function (req, res) {
        try{
            //search for unitId in both affiliation and external unit relations
            let unit;
            let belongsToAffil = true;
            unit = await AffiliationUnitSQL.findByPk(req.params.unitID);

            if (!unit){
                //check to see if unitID belongs to an external unit
                belongsToAffil = false;
                unit = await ExternalUnitSQL.findByPk(req.params.unitID);

                // if the unitID does not match affiliation unit id or external unit id
                if (!unit){
                    return errors_list.cannot_find_unit(res,req.params.unitID);
                }

            }

             //check the authority of the user
             if (req.userData.user_type === 'Systems'){

            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }

            let unitHistory;
            //query the correct unity history relation based on boolean 'belongsToAffil'
            if (belongsToAffil){
                unitHistory = await AffiliationUnitHistorySQL.findAll(
                    {
                        where: {
                            affiliationunitId: req.params.unitID
                        },
        
                        attributes:{exclude:['createdAt', 'updatedAt']}
                    }
                );
            }
            else{
                unitHistory = await ExternalUnitHistorySQL.findAll(
                    {
                        where: {
                            externalunitId: req.params.unitID
                        },
                        attributes:{
                            exclude:['createdAt', 'updatedAt']
                        }
                    
                    });
            }

            return res.status(201).json({
                success: true,
                unit_history: unitHistory
            })

        } catch(error){
            console.log(error);
            return errors_list.general(res,error);
        }
    }
)



//register a new unit for an external player (ep)
router.route('/subscribe/external/:EPAUID/ep/:EPID')
    .post(
        celebrate({ 
            params: Joi.object().keys({
                EPID: Joi.string().length(36).required(),
                EPAUID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.externalunit_subscribe_POST_schema /*Joi.object().keys({
                unitID: Joi.string().length(36).required(),
                unitMaintainer: Joi.string().length(36),
                //bought: Joi.boolean(),
                rented: Joi.boolean()
            })*/
            
        }),
        checkAuth,
        async function (req, res) {
            try{
                //only centivizer admin is allowed to add a new external unit
                if (req.userData.user_type === 'Systems'){
                
                }
                else{
                    return res.status(401).json({
                        success:false,
                        error:'Unauthorized'
                    })
                }

                //check if ep exists
                const ep = await EPSQL.findByPk(
                    req.params.EPID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!ep) {
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch EP account"
                    })
                }
                
                //check if epau exists
                const epau = await EPAUSQL.findByPk(
                    req.params.EPAUID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!epau) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch EPAU account"
                    })
                }

                //see if there exists an enpau that will maintain the unit
                let enpau;
                if(req.body.unitMaintainer){
                    enpau = await ENPAUSQL.findByPk(
                        req.body.unitMaintainer,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!enpau) {
                        return res.status(404).json({
                            success:false,
                            error:"Unable to fetch ENPAU account"
                        })                    
                    }
                }
                
                //create a new external unit entity
                const extUnit = await ExternalUnitSQL.create(
                    {
                        id: req.body.unitID,
                    }
                );
                await epau.addExternalunits(extUnit);
                //await enpau.addExternalunits(extUnit); //TDO add enpau id check
                await ep.setExternalunit(extUnit);

                //set up its corresponding external unit history entity
                let extUnitHistory;
                if(!req.body.unitMaintainer){
                    extUnitHistory = await ExternalUnitHistorySQL.create({
                        rented: req.body.rented ,
                    // bought: req.body.bought,
                        dateReceived: req.body.dateReceived || null,
                        epauOwner: epau.id,
                        maintainedBy: epau.id,
                        playedOnBy: ep.id,
                        status: 'Unused'

                    });
                }
                else{
                    //connect the enpau and external unit
                    await enpau.addExternalunits(extUnit);
                    //create external unit history entry
                    extUnitHistory = await ExternalUnitHistorySQL.create({
                        rented: req.body.rented ,
                        //bought: req.body.bought,
                        dateReceived: req.body.dateReceived || null,
                        epauOwner: epau.id,
                        maintainedBy: req.body.unitMaintainer,
                        playedOnBy: ep.id,
                        status: 'Unused'

                    });
                }

                //set dateReceived to the createdAt field value if no value was specified in request body
                var extUnitHistoryId = extUnitHistory.id;
                if (!req.body.dateReceived) {
                    var newDate = extUnitHistory.createdAt;
                   
                    await ExternalUnitHistorySQL.update(
                    { 
                        dateReceived: newDate
                    },
                    {
                        where:{
                            id: extUnitHistoryId
                        }
                    }
                    );
                    //re-assign the external history object to the updated entity
                    extUnitHistory = await ExternalUnitHistorySQL.findByPk(extUnitHistoryId);
                }
                await extUnit.addExternalunithistories(extUnitHistory); 
                //put the external unit history entry with the external unit foreign key
                extUnitHistory = await ExternalUnitHistorySQL.findByPk(extUnitHistoryId);

                return res.status(201).json({
                    success: true,
                    message: 'External unit registered successfully',
                    id: extUnit.id,
                    unit_history: extUnitHistory
                    
                });
            } catch (error){
                console.log(error)
                return errors_list.general(res, error);
            }
        }
    )

    .put(
        celebrate({ 
            params: Joi.object().keys({
                EPID: Joi.string().length(36).required(),
                EPAUID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.externalunit_subscribe_PUT_schema 
            
        }),
        checkAuth,
        async function (req, res) {
            try{
                //only centivizer admin is allowed to add a new external unit
                if (req.userData.user_type === 'Systems'){
                
                }
                else{
                    return res.status(401).json({
                        success:false,
                        error:'Unauthorized'
                    })
                }

                //check if new ep exists
                const ep = await EPSQL.findByPk(
                    req.params.EPID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!ep) {
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch EP account"
                    })
                }
                
                //check if new epau exists
                const epau = await EPAUSQL.findByPk(
                    req.params.EPAUID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!epau) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch EPAU account"
                    })
                }

                //see if there exists a new enpau that will maintain the unit
                let enpau;
                if(req.body.unitMaintainer){
                    enpau = await ENPAUSQL.findByPk(
                        req.body.unitMaintainer,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!enpau) {
                        return res.status(404).json({
                            success:false,
                            error:"Unable to fetch ENPAU account"
                        })                    
                    }
                }
                //find the external unit to be updated with its new owners
                let usedUnit = await ExternalUnitSQL.findByPk(req.body.unitID);

                // if the unitID does not match external unit id
                if (!usedUnit){
                    return errors_list.cannot_find_unit(res,req.body.unitID);
                }
            
                
                ///======update the unit's associations======
                //remove the unit from previous owners
                let oldEPAU = await EPAUSQL.findByPk(usedUnit.EPAUId);
                await oldEPAU.removeExternalunits(usedUnit);

                //let oldEP = await EPSQL.findByPk(usedUnit.EPId);
               // await oldEP.removeExternalunit(usedUnit);

                if (usedUnit.ENPAUId){
                    let oldENPAU = await ENPAUSQL.findByPk(usedUnit.ENPAUId);
                    await oldENPAU.removeExternalunits(usedUnit);
                }
                
                //add the new unit owners
                await epau.addExternalunits(usedUnit);
                await ep.setExternalunit(usedUnit);
                
                //create a new external unit history entry
                let extUnitHistory;
                if(!req.body.unitMaintainer){
                    extUnitHistory = await ExternalUnitHistorySQL.create({
                        rented: req.body.rented ,
                    // bought: req.body.bought,
                        dateReceived: req.body.dateReceived || null,
                        epauOwner: epau.id,
                        maintainedBy: epau.id,
                        playedOnBy: ep.id,
                        status: 'Unused'

                    });
                }
                else{
                    //connect the enpau and external unit
                    await enpau.addExternalunits(usedUnit);
                    //create external unit history entry
                    extUnitHistory = await ExternalUnitHistorySQL.create({
                        rented: req.body.rented ,
                        //bought: req.body.bought,
                        dateReceived: req.body.dateReceived || null,
                        epauOwner: epau.id,
                        maintainedBy: req.body.unitMaintainer,
                        playedOnBy: ep.id,
                        status: 'Unused'

                    });
                }

                //set dateReceived to the createdAt field value if no value was specified in request body
                var extUnitHistoryId = extUnitHistory.id;
                if (!req.body.dateReceived) {
                    var newDate = extUnitHistory.createdAt;
                  
                    await ExternalUnitHistorySQL.update(
                    { 
                        dateReceived: newDate
                    },
                    {
                        where:{
                            id: extUnitHistoryId
                        }
                    }
                    );
                    //re-assign the external history object to the updated entity
                    extUnitHistory = await ExternalUnitHistorySQL.findByPk(extUnitHistoryId);
                }
                await usedUnit.addExternalunithistories(extUnitHistory); 
                //put updated external unit history entry in the reponse
                extUnitHistory = await ExternalUnitHistorySQL.findByPk(extUnitHistoryId);

                return res.status(200).json({
                    success: true,
                    message: 'Used external unit registered successfully',
                    id: usedUnit.id,
                    unit_history: extUnitHistory
                    
                });
            } catch (error){
                console.log(error)
                return errors_list.general(res, error);
            }
        }

    )

router.route('/subscribe/affiliation/:affiliationID')
    .post(
        celebrate({ 
            params: Joi.object().keys({
                affiliationID: Joi.string().length(36).required(),
            }),
            body: SignupEditValidation.affiliationunit_subscribe_schema
        }),
        checkAuth,
        async function (req, res) {
            try{
                //only centivizer admin is allowed to add a new external unit
                if (req.userData.user_type === 'Systems'){
                
                }
                else{
                    return res.status(401).json({
                        success:false,
                        error:'Unauthorized'
                    })
                }

                //find the affiliation that the unit will be assigned to
                const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);

                if(!affiliation){
                    return errors_list.affiliation_not_found(res,req.params.affiliationID);
                }

                //create affiliation unit 
                const affiliationUnit = await AffiliationUnitSQL.create({
                    id: req.body.unitID, 
                });

                affiliation.addAffiliationunits(affiliationUnit);

                //create new affiliation unit history entry
                var affiliationUnitHistory = await AffiliationUnitHistorySQL.create({
                    rented: req.body.rented ,
                    status: req.body.status ||'Unused',
                    dateReceived: req.body.dateReceived || null,
                    affiliationOwner: affiliation.id                   
                });
                var affilUnitHistoryId =  affiliationUnitHistory.id;
                //set dateReceived to the createdAt field value if no value was specified in request body
                if (!req.body.dateReceived) {
                    var newDate =  affiliationUnitHistory.createdAt;
                    
                    await AffiliationUnitHistorySQL.update(
                    { 
                        dateReceived: newDate
                    },
                    {
                        where:{
                            id: affilUnitHistoryId
                        }
                    });
                    //re-assign the external history object to the updated entity
                    affiliationUnitHistory = await AffiliationUnitHistorySQL.findByPk(affilUnitHistoryId, { attributes: { exclude: ['createdAt', 'updatedAt'] }} ) ;
                }
                await affiliationUnit.addAffiliationunithistories(affiliationUnitHistory); 
                //want to return the unit history after the affiliation unit established its foreign key
                affiliationUnitHistory = await AffiliationUnitHistorySQL.findByPk(affilUnitHistoryId, { attributes: { exclude: ['createdAt', 'updatedAt'] }} ) ;
                
                return res.status(201).json({
                    success: true,
                    message: 'Affiliation unit registered successfully',
                    id: affiliationUnit.id,
                    unit_history:affiliationUnitHistory
                    
                });
            } catch(error){
                console.log(error);
                return errors_list.general(res,error);
            }
        }
    )
    .put(
        celebrate({ 
            params: Joi.object().keys({
                affiliationID: Joi.string().length(36).required(),
            }),
            body: SignupEditValidation.affiliationunit_subscribe_schema
            
        }),
        checkAuth,
        async function (req, res) {
            try{
                //only centivizer admin is allowed to add a new external unit
                if (req.userData.user_type === 'Systems'){
                
                }
                else{
                    return res.status(401).json({
                        success:false,
                        error:'Unauthorized'
                    })
                }

                //check if new affiliation exists
                const affiliation = await AffiliationSQL.findByPk(req.params.affiliationID);

                if(!affiliation){
                    return errors_list.affiliation_not_found(res,req.params.affiliationID);
                }
                
                //find the affiliation unit to be updated with its new owner
                const usedUnit = await AffiliationUnitSQL.findByPk(req.body.unitID);

                // if the unitID does not match external unit id
                if (!usedUnit){
                    return errors_list.cannot_find_unit(res,req.body.unitID);
                }
            
                
                ///======update the unit's association======
                //remove the unit from previous owner
                let oldAffiliation= await AffiliationSQL.findByPk(usedUnit.affiliationId);
                await oldAffiliation.removeAffiliationunits(usedUnit);

                //add the new unit owners
                await affiliation.addAffiliationunits(usedUnit);
                
                //create new affiliation unit history entry
                var affiliationUnitHistory = await AffiliationUnitHistorySQL.create({
                    rented: req.body.rented ,
                    status: req.body.status ||'Unused',
                    dateReceived: req.body.dateReceived || null,
                    affiliationOwner: affiliation.id                   
                });
                var affilUnitHistoryId =  affiliationUnitHistory.id;
                //set dateReceived to the createdAt field value if no value was specified in request body
                if (!req.body.dateReceived) {
                    var newDate =  affiliationUnitHistory.createdAt;
                    
                    await AffiliationUnitHistorySQL.update(
                    { 
                        dateReceived: newDate
                    },
                    {
                        where:{
                            id: affilUnitHistoryId
                        }
                    });
                    //re-assign the external history object to the updated entity
                    affiliationUnitHistory = await AffiliationUnitHistorySQL.findByPk(affilUnitHistoryId, { attributes: { exclude: ['createdAt', 'updatedAt'] }} ) ;
                }
                await usedUnit.addAffiliationunithistories(affiliationUnitHistory); 
                //want to return the unit history after the affiliation unit established its foreign key
                affiliationUnitHistory = await AffiliationUnitHistorySQL.findByPk(affilUnitHistoryId, { attributes: { exclude: ['createdAt', 'updatedAt'] }} ) ;
                
                return res.status(200).json({
                    success: true,
                    message: 'Used affiliation unit registered successfully',
                    id: usedUnit.id,
                    unit_history:affiliationUnitHistory
                    
                });
            } catch (error){
                console.log(error)
                return errors_list.general(res, error);
            }
        }
    )

//use this route when an external player is being unsubscribed
router.put('/:unitID/unsubscribe-ep/:EPID',
    celebrate({ 
        params: Joi.object().keys({
            EPID: Joi.string().length(36).required(),
            unitID: Joi.string().length(36).required()
        }),
        body: SignupEditValidation.externalunit_PUT_schema  
    }),
    checkAuth,
    async function(req,res){
        try{
            //find external player and external unit first
            const ep = await EPSQL.findByPk(req.params.EPID);

            if (!ep){
                return errors_list.EP_not_found(res,req.params.EPID);
            }

            const unit = await ExternalUnitSQL.findByPk(req.params.unitID);

            // if the unitID does not match affiliation unit id or external unit id
            if (!unit){
                return errors_list.cannot_find_unit(res,req.params.unitID);
            }
            //check authorization 
            if (req.userData.user_type === 'Systems'){
                
            } else if(req.userData.user_type === 'EPAUs') {
                //check that epau id matches resident's ResidentControllerId
                if (req.userData.userID != ep.EPControllerId){
                    return res.status(401).json(
                        {
                            success: false,
                            error: 'External Player ' + req.params.EPID + ' is not under your paying account'
                        }
                    )
                }

            }
            else{
                return res.status(401).json({
                    success: false,
                    error: 'unauthorized'
                })
            }

            //update the external unit history entry
            await ExternalUnitHistorySQL.update(
            req.body,
                {
                    where:{
                        externalunitId: unit.id,
                        epauOwner: ep.EPControllerId,
                        playedOnBy: ep.id

                    }
                }
            );
            //change external player's profile status to unsubscribed
            await ep.update({profile_status: "Unsubscribed"})
            //decrement the EPAU's number of subscriptions
            console.log(req.userData.userID)
            const epau = await EPAUSQL.findByPk(ep.EPControllerId);
            var newNumOfSubscriptions = epau.numberOfSubscriptions - 1;

            await epau.update({numberOfSubscriptions:newNumOfSubscriptions});

            return res.status(200).json({
                success: true,
                message: "EP sucessfully unsubscribed"
            });
        } catch(error){
            console.log(error);
            return errors_list.general(res,error);
        }
    }

)

//This route will change the affiliation unit's status to 'Pickup' so centivizer staff will pick it up
router.put('/:unitID/return-unit-from-ltc',
    celebrate({ 
        params: Joi.object().keys({
            unitID: Joi.string().length(36).required()
        })
    }),
    checkAuth,
    async function(req,res){
        try{
            //find the affiliation unit history that needs to be changed
            const unit = await AffiliationUnitSQL.findByPk(req.params.unitID);

            if (!unit){
                return errors_list.cannot_find_unit(res,req.params.unitID);
            }
            //check authorization
            let you;
            if (req.userData.user_type === 'Admins') {
                you = await AdminSQL.findByPk(req.userData.userID)
                if (you.affiliationId != unit.affiliationId) {
                    return errors_list.unit_account_not_same_affiliation(res,unit.id);
                }
            } else if (req.userData.user_type === 'Staffs') {
                
                you = await StaffSQL.findByPk(req.userData.userID)
                if (you.affiliationId != unit.affiliationId) {
                    return errors_list.errors_list.unit_account_not_same_affiliation(res,unit.id);
                }
            } else{
                return res.status(401).json({
                    success: false,
                    error: 'unauthorized'
                })
            }
            
            //change the status of the affiliation unit to pickup
            await AffiliationUnitHistorySQL.update(
                {
                    status: "Pickup"
                },
                    {
                        where:{
                            affiliationunitId: unit.id,
                            affiliationOwner: you.affiliationId 
    
                        }
                    }
                );
            

            //TODO set up a notification that will notify Centivizer staff to pick up unit
            return res.status(200).json({
                success: true,
                message: "Centivizer has been notified for unit pickup"
            });
        } catch(error){
            console.log(error);
            return errors_list.general(res,error);
        }
    }

)
module.exports = router;