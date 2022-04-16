"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const EquipmentTypeSQL = require('../../sql/src/models/battleShip/equipmentType')
const EquipmentSQL = require('../../sql/src/models/battleShip/equipment')

// Import helper function
const checkAuth = require('../../middleware/check-auth');
const global = require('../../controllers/globals');
const errors_list = require('../../controllers/errors');

/**
 * @swagger
 * /api/battle-ship/equipment/type:
 *   get:
 *     summary: Get existing equipment types
 *     description: Get the existing equipment types from the system. Accessable by BattleShip Admins
 *     tags:
 *       - Game Equipments
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       200:
 *         description: Equipment types fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                   coefficient:
 *                      type: number
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.get('/type', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.admin && req.userData.user_type != global.system) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            await EquipmentTypeSQL.sync({alter:true})
            const equipmentTypes = await EquipmentTypeSQL.findAll({attributes: { exclude: ['createdAt', 'updatedAt'] } })
            return res.status(200).json({
                success: true,
                message: 'Equipment types fetched successfully',
                equipmentTypes
            });
        } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

/**
 * @swagger
 * /api/battle-ship/equipment/type:
 *   post:
 *     summary: Create equipment type
 *     description: Add new group to the system
 *     tags:
 *       - Game Equipments
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               coefficient:
 *                 type: number
 *               bluetoothEnabled:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Equipment type created successfully
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.post('/type', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.admin && req.userData.user_type != global.system) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.body.name || !req.body.coefficient)
                return res.status(400).json({
                    success: false,
                    message:"Missing equipment name or coefficient"
                })
            const equipmentType = await EquipmentTypeSQL.create({name:req.body.name.toLowerCase(), coefficient: req.body.coefficient, bluetoothEnabled: req.body.bluetoothEnabled || false})
            return res.status(200).json({
                success: true,
                message: 'Equipment type created successfully',
                groups: equipmentType
            });
        } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

/**
 * @swagger
 * /api/battle-ship/equipment/:
 *   post:
 *     summary: Add equipments
 *     description: Used by admins to add equipments to the system
 *     tags:
 *       - Game Equipments
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *               unitId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Equipment added successfully
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.post('/', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.admin && req.userData.user_type != global.system) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.body.type || !req.body.unitId)
                return res.status(400).json({
                    success: false,
                    message:"Either type or unitId missing"
                })
            const newEquipment = await EquipmentSQL.create({
                type: req.body.type.toLowerCase(),
                unitId: req.body.unitId
            })
            return res.status(200).json({
                success: true,
                message: 'Equipment added successfully',
                equipment: newEquipment
            });
        } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

/**
 * @swagger
 * /api/battle-ship/equipment/type/{unitId}:
 *   get:
 *     summary: Get type of equipment when ID is given
 *     tags:
 *       - Game Equipments
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - name: unitId
 *       in: path
 *       description: ID of the equipment
 *       required: true
 *       type: string
 *     responses:
 *       200:
 *         description: Type fetched successfully
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.get('/type/:unitId', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.user && req.userData.user_type != global.battle_ship.admin && req.userData.user_type != global.system) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.params.unitId)
                return res.status(400).json({
                    success: false,
                    message:"Missing unitId"
                })
            let equipment = await EquipmentSQL.findByPk(req.params.unitId);
            const equipmentType = await EquipmentTypeSQL.findByPk(equipment.type)
            return res.status(200).json({
                success: true,
                message: 'Type fetched successfully',
                equipment,
                coefficient: equipmentType.coefficient,
                bluetoothEnabled: equipmentType.bluetoothEnabled
            });
        } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

module.exports = router;