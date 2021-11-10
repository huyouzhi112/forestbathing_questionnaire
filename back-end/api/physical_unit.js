"use strict";
const { Op } = require('sequelize');
const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

//connections to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');
const client = require('../redis/connection')


const PhysicalUnitSQL = require('../sql/src/models/physical_unit');
const PhysicalUnitManagerSQL = require('../sql/src/models/physical_unit_manager')

const helper = require('../functions/helper');
const { Joi, celebrate } = require('celebrate');
const errors_list = require('../controllers/errors');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit');
const global = require('../controllers/globals');

//routes
router.route('/')
//gets all the units recorded in Centivizer database (external and affiliation)
.get(
    checkAuth,
    async function (req, res) {
        try{
            //check the authority of the user
            if (req.userData.user_type === global.system){

            }
            else{
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                })
            }

            //get all affiliation unit histories
            const physicalUnits = await PhysicalUnitSQL.findAll({
                attributes:{exclude:['createdAt', 'updatedAt']},
                include:[{ model: EPAUSQL, attributes: ['id','first_name','last_name','email']}, { model: AffiliationSQL}],
            });


            return res.status(200).json({
                success: true,
                units: physicalUnits,
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
.post(
    checkAuth,
    async function (req, res) {
        try{
            //check the authority of the user
            if (req.userData.user_type === global.system){

            }
            else{
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                })
            }

            //get all affiliation unit histories
            const newUnit = await PhysicalUnitSQL.create()


            return res.status(200).json({
                success: true,
                unit: newUnit,
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    } 
)
router.route('/:unitId')
.delete(
    checkAuth,
    async function (req, res) {
        try{
            const unit = await PhysicalUnitSQL.findByPk(req.params.unitId)
            if(!unit){
                return res.status(404).json({
                    success:false,
                    message:"Unable to fetch unitId: " + req.params.unitId
                })
            }
            //check the authority of the user
            if (req.userData.user_type === global.system){
            } else{
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                })
            }

            await unit.destroy()
            return res.status(200).json({
                success: true,
                message:"Unit successfully deleted"
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
router.route('/rent/:unitId/:renter_type/:renterId')
.put(
    checkAuth,
    async function (req, res) {
        try{
            //check the authority of the user
            if (req.userData.user_type === global.system){

            } else{
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized'
                })
            }
            if(!["affiliation","EPAU"].includes(req.params.renter_type)){
                return res.status(404).json({
                    success:false,
                    message:"Invalid renter_type"
                })
            }
            let renter
            if(req.params.renter_type == "affiliation"){
                renter = await AffiliationSQL.findByPk(req.params.renterId)

            }else{
                renter = await EPAUSQL.findByPk(req.params.renterId)

            }
            if(!renter){
                return res.status(404).json({
                    success:false,
                    message:"Unable to fetch renter"
                })
            }
            //get all affiliation unit histories
            const physicalUnit = await PhysicalUnitSQL.findByPk(req.params.unitId);
            if(!physicalUnit){
                return res.status(404).json({
                    success:false,
                    message:"Unable to fetch physical unit ID: " + req.params.unitId
                })
            }
            if(!physicalUnit.affiliationId && !physicalUnit.EPAUId ){

            }else{
                return res.status(400).json({
                    success:false,
                    message:"The unit is currently not available to be rented"
                })
            }
            if(req.params.renter_type == "affiliation"){
                await renter.addPhysicalUnit(physicalUnit)
            }else{
                await renter.addPhysicalUnit(physicalUnit)
            }
            return res.status(200).json({
                success: true,
                unit: physicalUnit,
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)

router.route('/register')
.post(
        checkAuth,
        async function (req, res) {
            try {
                //check the authority of the user
                if (req.userData.user_type !== global.admin & req.userData.user_type !== global.EPAU) {
                    return res.status(401).json({
                        success: false,
                        message: "Only an admin or EPAU can register a unit"
                    })
                }
                let { email, phone, unitId, managerId } = req.body;
                const createTableResponse = await PhysicalUnitManagerSQL.sync({ alter: true })
                const response = await PhysicalUnitManagerSQL.create({
                    id: unitId,
                    managerType: req.userData.user_type,
                    managerEmail: email,
                    managerPhone: phone,
                    managerId: managerId
                })
                await startSession(unitId,"unit");
                return res.status(200).json({
                    success: true,
                    message: "Unit registered successfully"
                })
            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
    )

const util = require('util');
const redis_hmset = util.promisify(client.hmset).bind(client);
const redis_exists = util.promisify(client.exists).bind(client);
async function startSession(userId, user_type){
    try{
        const session = await redis_exists(`session_${user_type}_${userId}`)
        if(session){
            console.log("Session Exists for " + userId)
            // 24 hours
            if(session.last_seen> Date.now()-1000*60*60*24){
                await redis_hmset(`session_${user_type}_${userId}`,
                {
                    userId:userId,
                    user_type:user_type, 
                    inCall:'false',
                    personCallingId:'null',
                    personCallingType:'null',
                    start_time:Date.now(),
                    last_seen:Date.now(),
                    socketId:"null"
                })
            }

        }else{
            await redis_hmset(`session_${user_type}_${userId}`,
            {
                userId:userId,
                user_type:user_type, 
                inCall:'false',
                personCallingId:'null',
                personCallingType:'null',
                start_time:Date.now(),
                last_seen:Date.now(),
                socketId:"null"
            })
        }

    }catch(e){
        throw e
    }


    // redis.hmget(`${user_type}_${userId}`,['userId', 'user_type','inCall'],function(err, object){
    //     console.log(object,err)
    // })
}

router.route('/manager')
    .get(
        checkAuth,
        async function (req, res) {
            try {
                console.log("Inside")
                if (!req.body.unitId) {
                    return res.status(400).json({
                        success: false,
                        message: "UnitId is a mandatory parameter."
                    })
                }
                const createTableResponse = await PhysicalUnitManagerSQL.sync({ alter: true })
                const unit = await PhysicalUnitManagerSQL.findByPk(req.body.unitId)
                if (!unit || unit.managerType !== global.EPAU) {
                    return res.status(500).json({
                        success: false,
                        message: "Unable to fetch deatils of unitId: " + req.params.unitId
                    })
                }
                return res.status(200).json({
                    success: true,
                    unit: unit
                })
            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
)

router.route('/set-user/:usertype/:unitid').post(checkAuth, async function (req, res) {
	try {
		console.log("setting user for unit without user id")
		await PhysicalUnitManagerSQL.sync({ alter: true })
		await PhysicalUnitManagerSQL.update(
			{ 'currentUserId': 1, 'currentUserType': "unit" }, { where: { id: req.params.unitid } })
        return res.status(200).json({
			success: true,
			message: 'Current user set successfully'
		});
	} catch (err) {
		console.log(err);
		return errors_list.general(res, err);
	}
});

// router.route('/set-user/:usertype/:unitid/:userid').post(checkAuth, async function (req, res) {
// 	try {
// 		console.log("setting user for unit")
// 		// await PhysicalUnitManagerSQL.sync({ alter: true })
// 		await PhysicalUnitManagerSQL.update(
// 			{ 'currentUserId': req.params.userid, 'currentUserType': req.params.usertype }, { where: { id: req.params.unitid } })
// 		return res.status(200).json({
// 			success: true,
// 			message: 'Current user set successfully'
// 		});
// 	} catch (err) {
// 		console.log(err);
// 		return errors_list.general(res, err);
// 	}
// });

router.route('/get-user/:unitid').get(checkAuth, async function (req, res) {
	try {
		await PhysicalUnitManagerSQL.sync({ alter: true })
		const unit = await PhysicalUnitManagerSQL.findByPk(req.params.unitid);
		if (unit === null) {
			return res.status(404).json({
				success: false,
				message: 'Unit not found'
			});
		} else {
			return res.status(200).json({
				unit: unit,
				success: true,
			});
		}
	} catch (err) {
		console.log(err);
		return errors_list.general(res, err);
	}
});

module.exports = router;