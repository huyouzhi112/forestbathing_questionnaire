"use strict";

const express = require('express');
const router = express.Router();

const getipaddress = require('../../controllers/getIPaddress');
const race_with_me_session = require('../../sql/src/models/physical_centivizer/race_with_me_session')
const race_with_me_events = require('../../sql/src/models/physical_centivizer/race_with_me_events')
const global = require('../../controllers/globals');
const checkAuth = require('../../middleware/check-auth');
const sequelize = require('../../sql/database/connection')
const AdminSQL = require('../../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../../sql/src/models/long_term_care_models/affiliation')
const GroupSQL = require('../../sql/src/models/long_term_care_models/group')
const EPAUSQL = require('../../sql/src/models/external_paying_autonomous_user');

router.route('/')
    .post(async (req, res) => {
        try {
            const game_data = req.body
            const syncTableStructure = await race_with_me_session.sync({ alter: true })
            const session_data = await race_with_me_session.create({
                ip_address: getipaddress.getIp(req),
                user_id: game_data.userID,
                unit_id: game_data.unitID,
                start_time: game_data.start_time,
                end_time: game_data.end_time,
                video: game_data.videoPlayed.videoName
            });
            let events = [];
            game_data.eventList.forEach(event => {
                events.push({
                    session_id: session_data.dataValues.session_id,
                    interaction: event.interaction,
                    timestamp: event.timestamp,
                    typeOfInteraction: event.typeOfInteraction,
                    elapsedTime: event.elapsedTime
                })
            })
            const events_data = await race_with_me_events.bulkCreate(events);
            return res.status(201).json({
                success: true,
                message: "Data received successfully"
            })
        } catch (e) {
            console.log(e)
            return res.status(500).json({
                success: false,
            })
        }
    })

router.route('/game-data')
    .get(checkAuth, async (req, res) => {
        let query = "SELECT * FROM race_with_me_events JOIN race_with_me_session ON race_with_me_session.session_id = race_with_me_events.session_id"
        try {
            switch (req.userData.user_type) {

                case global.admin:
                    const admin = await AdminSQL.findByPk(req.userData.userID)
                    const affiliation = await AffiliationSQL.findByPk(admin.affiliationId)
                    const residents = await affiliation.getResident(
                        {
                            attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                            include: [
                                { model: GroupSQL, as: global.group, through: { attributes: [] }, attributes: ['id'] },
                                { model: EPAUSQL, foreignKey: 'ResidentControllerId', as: 'ResidentController', attributes: ['id', 'first_name', 'last_name', 'email'] },
                            ],
                        });
                    const residentIds = residents.map(resident => resident.id)
                    query += ` WHERE user_id IN (${residentIds.map(resident => `"${resident}"`).join(',')})`
                    break;
                case global.EPAU:
                    const epau = await EPAUSQL.findByPk(req.userData.userID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    const residentProfiles = await epau.getResidents();
                    const residentProfileIds = residentProfiles.map(resident => resident.id)
                    query += ` WHERE user_id IN (${residentProfileIds.map(resident => `"${resident}"`).join(',')})`
                    break;
                case global.system:
                default:
                    break

            }
            const gameData = await sequelize.query(query,
                {
                    type: sequelize.QueryTypes.SELECT
                }
            );
            return res.status(201).json({
                success: true,
                gameData
            })
        } catch (e) {
            console.log(e)
            return res.status(500).json({
                success: false,
            })
        }
    })
module.exports = router;