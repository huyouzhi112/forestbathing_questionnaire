const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
const uuid = require('uuid/v4');

module.exports = sequelize.define("affiliation", {
        id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            allowNull:false,
            primaryKey: true,
        },
        affiliation_name: {
            type: Sequelize.STRING,
            allowNull: false
        },
        address: Sequelize.STRING,
        num_of_units: Sequelize.INTEGER,
        num_of_ppl_dementia: Sequelize.INTEGER,
        staff_can_view_all_residents: Sequelize.BOOLEAN,
        staff_can_edit_residents:Sequelize.BOOLEAN,
        createdAt: Sequelize.DATE,
        updatedAt: Sequelize.DATE,
    })
 