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

const AffiliationUnitSQL = require('../sql/src/models/long_term_care_models/affiliation_unit');
const AffiliationUnitHistorySQL = require('../sql/src/models/long_term_care_models/affiliation_unit_history');
const ExternalUnitSQL = require('../sql/src/models/external_unit');
const ExternalUnitHistorySQL = require('../sql/src/models/external_unit_history');

const helper = require('../functions/helper');
const { Joi, celebrate } = require('celebrate');
const errors_list = require('../controllers/errors');

//routes
router.route('/')

router.route('/test').post(
    async function(req,res){
        return res.status(201).json({
            message: 'Hello World'
        })
    }
)
router.post('/subscribe/external/:EPAUID/ep/:EPID',
celebrate({ 
    params: Joi.object().keys({
        EPID: Joi.string().length(36).required(),
        EPAUID: Joi.string().length(36).required()
    }),
    body: Joi.object().keys({
        unitID: Joi.string().length(36).required(),
        bought: Joi.boolean(),
        rented: Joi.boolean()
    })
    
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
                error:"Unable to fetch account"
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
                error: "Unable to fetch account"
            })
        }
        //create a new external unit entity
        const extUnit = await ExternalUnitSQL.create(
            {
                id: req.body.unitID,
            }
        );
        epau.addExternalunits(extUnit);
        ep.setExternalunit(extUnit);

        //set up its corresponding external unit history entity
        const extUnitHistory = await ExternalUnitHistorySQL.create({
            rented: req.body.rented ,
            bought: req.body.bought,
            dateReceived: sequelize.DATE((Date.now().toString()).toISOString()),//TODO figure out how to get current date
            status: 'Deployed to EPAU'

        });

        extUnit.setExternalunithistory(extUnitHistory); 

        return res.status(201).json({
            success: true,
            message: 'External unit registed successfully',
            id: extUnit.id
            
        });
    } catch (error){
        console.log(error)
        return errors_list.general(res, error);
    }
}
)
module.exports = router;