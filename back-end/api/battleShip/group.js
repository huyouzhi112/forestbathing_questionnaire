"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const GroupSQL = require('../../sql/src/models/battleShip/group')
const AdminSQL = require('../../sql/src/models/battleShip/admin')
const UserSQL = require('../../sql/src/models/battleShip/user')

// Import helper function
const checkAuth = require('../../middleware/check-auth');
const global = require('../../controllers/globals');
const errors_list = require('../../controllers/errors');

/**
 * @swagger
 * /api/battle-ship/group:
 *   get:
 *     summary: Get existing groups
 *     description: Get the existing groups from the system
 *     tags:
 *       - Game Group
 *     security:
 *     - bearerAuth: []
 *     responses:
 *       200:
 *         description: Groups fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                   id:
 *                     type: string
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.get('/', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.user && req.userData.user_type != global.battle_ship.admin) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            const groups = await GroupSQL.findAll({attributes: { exclude: ['createdAt', 'updatedAt'] } })
            return res.status(200).json({
                success: true,
                message: 'Groups fetched successfully',
                groups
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
 * /api/battle-ship/group:
 *   post:
 *     summary: Create Group
 *     description: Add new group to the system
 *     tags:
 *       - Game Group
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
 *     responses:
 *       200:
 *         description: Groups created successfully
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.post('/', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.user && req.userData.user_type != global.battle_ship.admin) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.body.name)
                return res.status(400).json({
                    success: false,
                    message:"Missing group name"
                })
            const groups = await GroupSQL.create({name:req.body.name})
            return res.status(200).json({
                success: true,
                message: 'Groups created successfully',
                groups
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
 * /api/battle-ship/group/{groupId}:
 *   delete:
 *     summary: Delete group
 *     description: Deletes an existing group if there are no users associated with it
 *     tags:
 *       - Game Group
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - name: groupId
 *       in: path
 *       description: ID of the group
 *       required: true
 *       type: string
 *     responses:
 *       200:
 *         description: Groups deleted successfully
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.delete('/:groupId', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.user && req.userData.user_type != global.battle_ship.admin) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.params.groupId)
                return res.status(400).json({
                    success: false,
                    message:"Missing groupId"
                })
            const groupDetails = await GroupSQL.findByPk(req.params.groupId);
            if(!groupDetails){
                return res.status(500).json({
                    success: false,
                    messages: "Group does not exist."
                })
            }
            const users = await UserSQL.findAll({where: {groupId: req.params.groupId}})
            if(users.length != 0){
                return res.status(500).json({
                    success: false,
                    message: 'Group cannot be deleted as there are users associated with it',
                });
            }
            await GroupSQL.destroy({where: {id: req.params.groupId}})
            return res.status(200).json({
                success: true,
                message: 'Group deleted successfully',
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