"use strict";
const { Op } = require('sequelize');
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


const PhysicalUnitSQL = require('../sql/src/models/physical_unit');
const PhysicalUnitHistorySQL = require('../sql/src/models/physical_unit_history');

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
                    error: 'Unauthorized'
                })
            }

            //get all affiliation unit histories
            const physicalUnits = await PhysicalUnitSQL.findAll({
                attributes:{exclude:['createdAt', 'updatedAt']},
                include:[{model: PhysicalUnitHistorySQL,include:[{ model: EPAUSQL, attributes: ['id','first_name','last_name','email']},
                { model: AffiliationSQL}]}],
            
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
                    error: 'Unauthorized'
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
                    error: 'Unauthorized'
                })
            }
            if(!["affiliation","EPAU"].includes(req.params.renter_type)){
                return res.status(404).json({
                    success:false,
                    error:"Invalid renter_type"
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
                    error:"Unable to fetch renter"
                })
            }
            //get all affiliation unit histories
            const physicalUnit = await PhysicalUnitSQL.findByPk(req.params.unitId,{
                include:[{model: PhysicalUnitHistorySQL,include:[{ model: EPAUSQL, attributes: ['id','first_name','last_name','email']},
                { model: AffiliationSQL}]}],
            });
            if(!physicalUnit){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch physical unit ID: " + req.params.unitId
                })
            }
            if(!physicalUnit.physicalUnitHistories[physicalUnit.physicalUnitHistories.length - 1] || physicalUnit.physicalUnitHistories[physicalUnit.physicalUnitHistories.length - 1].status == global.physical_unit_status_returned){

            }else{
                return res.status(400).json({
                    success:false,
                    error:"The unit is currently not available to be rented"
                })
            }
            let historyObj = {
                status:global.physical_unit_status_renter_awaiting_receival,
                ownerType:req.params.renter_type,
                rented:true,
                dateReceived:null,
                dateReturned:null
            }
            historyObj[req.params.renter_type+"Id"] = req.params.renterId
            let newHistory = await PhysicalUnitHistorySQL.create(historyObj)
            await physicalUnit.addPhysicalUnitHistories(newHistory)
            return res.status(200).json({
                success: true,
                unit: physicalUnit,
                newHistory:newHistory
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
router.route('/received-unit/:unitId')
.put(
    checkAuth,
    async function (req, res) {
        try{
            const unit = await PhysicalUnitSQL.findByPk(req.params.unitId)
            if(!unit){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch unitId: " + req.params.unitId
                })
            }
            //check the authority of the user
            let ownerType
            let ownerId
            if (req.userData.user_type === global.admin){
                const user = await AdminSQL.findByPk(req.userData.userID)
                if(!user){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch userId: " + req.userData.userID
                    })
                }
                ownerType = 'affiliation'
                ownerId = user.affiliationId
            } else if(req.userData.user_type === global.staff){
                const user = await StaffSQL.findByPk(req.userData.userID)
                if(!user){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch userId: " + req.userData.userID
                    })
                }
                ownerType = 'affiliation'
                ownerId = user.affiliationId
            }else if (req.userData.user_type === global.EPAU){
                const user = await EPAUSQL.findByPk(req.userData.userID)
                if(!user){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch userId: " + req.userData.userID
                    })
                }
                ownerType = 'EPAU'
                ownerId = user.affiliationId
            } else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }
            const whereObject = {
                physicalUnitId:req.params.unitId,
                status: global.physical_unit_status_renter_awaiting_receival,
                ownerType:ownerType,
                
            }
            whereObject[ownerType+"Id"] = ownerId
            const unitHistory = await PhysicalUnitHistorySQL.findOne({
                where:whereObject
            })
            if(!unitHistory){
                return res.status(404).json({
                    success:false,
                    error:"This unit is not under your affiliation or your account."
                })
            }
            unitHistory.status = global.physical_unit_status_being_rented
            unitHistory.dateReceived = new Date().toISOString()
            await unitHistory.save()
            return res.status(200).json({
                success: true,
                newHistory:unitHistory
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
router.route('/return-unit/:unitId')
.put(
    checkAuth,
    async function (req, res) {
        try{
            const unit = await PhysicalUnitSQL.findByPk(req.params.unitId)
            if(!unit){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch unitId: " + req.params.unitId
                })
            }
            //check the authority of the user
            let ownerType
            let ownerId
            if (req.userData.user_type === global.admin){
                const user = await AdminSQL.findByPk(req.userData.userID)
                if(!user){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch userId: " + req.userData.userID
                    })
                }
                ownerType = 'affiliation'
                ownerId = user.affiliationId
            } else if(req.userData.user_type === global.staff){
                const user = await StaffSQL.findByPk(req.userData.userID)
                if(!user){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch userId: " + req.userData.userID
                    })
                }
                ownerType = 'affiliation'
                ownerId = user.affiliationId
            }else if (req.userData.user_type === global.EPAU){
                const user = await EPAUSQL.findByPk(req.userData.userID)
                if(!user){
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch userId: " + req.userData.userID
                    })
                }
                ownerType = 'EPAU'
                ownerId = user.affiliationId
            } else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }
            const whereObject = {
                physicalUnitId:req.params.unitId,
                status: global.physical_unit_status_being_rented,
                ownerType:ownerType,
                
            }
            whereObject[ownerType+"Id"] = ownerId
            const unitHistory = await PhysicalUnitHistorySQL.findOne({
                where:whereObject
            })
            if(!unitHistory){
                return res.status(404).json({
                    success:false,
                    error:"This unit is not under your affiliation or your account."
                })
            }
            unitHistory.status = global.physical_unit_status_awaiting_return
            await unitHistory.save()
            return res.status(200).json({
                success: true,
                newHistory:unitHistory
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
router.route('/make-available-unit/:unitId')
.put(
    checkAuth,
    async function (req, res) {
        try{
            const unit = await PhysicalUnitSQL.findByPk(req.params.unitId)
            if(!unit){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch unitId: " + req.params.unitId
                })
            }
            //check the authority of the user
            if (req.userData.user_type === global.system){
            } else{
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                })
            }
            const unitHistory = await PhysicalUnitHistorySQL.findOne({
                where:{
                    physicalUnitId:req.params.unitId,
                    status: global.physical_unit_status_awaiting_return,
                }
            })
            if(!unitHistory){
                return res.status(404).json({
                    success:false,
                    error:"This unit is not under your affiliation or your account."
                })
            }
            unitHistory.status = global.physical_unit_status_returned
            unitHistory.dateReturned = new Date().toISOString()
            await unitHistory.save()
            return res.status(200).json({
                success: true,
                newHistory:unitHistory
            })
        } catch (error){
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)
router.get('/affiliation-physical-units/:affiliationId',
checkAuth,
async function (req, res) {
    try{
        //check the authority of the user
        let affiliation  = await AffiliationSQL.findByPk(req.params.affiliationId)
        if(!affiliation){
            return res.status(404).json({
                success:false,
                error:"Unable to fetch affiliationId: " + req.params.affiliationId
            })
        }

        if (req.userData.user_type === global.system){

        }else if(req.userData.user_type === global.admin){
            let user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
               return errors_list.admin_not_found(res,req.userData.userID)
            }
        }else if(req.userData.user_type === global.staff){
            let user = await StaffSQL.findByPk(req.userData.userID)
            if(!user){
               return errors_list.staff_not_found(res,req.userData.userID)
            }
        }
        else{
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            })
        }

        //get all affiliation unit histories
        const histories = await PhysicalUnitHistorySQL.findAll({where:{
            ownerType:"affiliation",
            affiliationId:affiliation.id,
            [Op.or]:[
                {status:global.physical_unit_status_renter_awaiting_receival},
                {status:global.physical_unit_status_being_rented},
                {status:global.physical_unit_status_awaiting_return}
           ]        
        }})
/*         let unitIds = []
        histories.forEach(h=>{
            unitIds.push(h.physicalUnitId)
        })
        const units = await PhysicalUnitSQL.findAll({where:{id:unitIds}})
 */
        return res.status(200).json({
            success: true,
            units: histories,
        })
    } catch (error){
        console.log(error);
        return errors_list.general(res, error);
    }
} )
router.get('/external-physical-units',
checkAuth,
async function (req, res) {
    try{
        //check the authority of the user
        if (req.userData.user_type === global.EPAU){
            let user = await EPAUSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        } else{
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            })
        }

        //get all affiliation unit histories
        const histories = await PhysicalUnitHistorySQL.findAll({where:{
            ownerType:"EPAU",
            EPAUId:req.userData.userID,
            [Op.or]:[
                {status:global.physical_unit_status_renter_awaiting_receival},
                {status:global.physical_unit_status_being_rented},
                {status:global.physical_unit_status_awaiting_return}
           ]  
        }})
        let unitIds = []
        histories.forEach(h=>{
            unitIds.push(h.physicalUnitId)
        })
        const units = await PhysicalUnitSQL.findAll({where:{id:unitIds}})

        return res.status(200).json({
            success: true,
            units: units,
        })
    } catch (error){
        console.log(error);
        return errors_list.general(res, error);
    }
} )
module.exports = router;