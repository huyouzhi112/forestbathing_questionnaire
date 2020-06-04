"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
const uuid = require('uuid/v4');

module.exports = sequelize.define("affiliation", {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
    },
    affiliation_name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique:true
    },
    isResearchProject: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },






    address: Sequelize.STRING,
    num_of_units: Sequelize.INTEGER,
    num_of_ppl_dementia: Sequelize.INTEGER,
    permission_staff_create_group: {
        type: Sequelize.BOOLEAN,
        // allowNull: false

    },
    permission_staff_edit_group: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_delete_group: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    // if this is true: they can still see first name and last name of the residents in the groups,
    // see the groups descriptions and members but not their game data
    permission_staff_only_view_groups_and_residents_apart_of: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_create_linked: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_edit_linked: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_delete_linked: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },


    permission_staff_create_resident: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_edit_resident: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_delete_resident: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },

    permission_staff_create_staff: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_edit_staff: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    permission_staff_delete_staff: {
        type: Sequelize.BOOLEAN,
        // allowNull: false
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})
