"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection');

module.exports = sequelize.define("braintaggerResearcherProjectAccess", {
    userId: {
        type: Sequelize.UUID,
        references: {
            model: "users",
            key: "id"
        },
        primaryKey: true
    },
    projectId: {
        type: Sequelize.UUID,
        references: {
            model: "braintaggerResearcherProjects",
            key: "id"
        },
        primaryKey: true
    },
    accessType: {
        type: Sequelize.STRING,
        validate: {
            isIn: {
                args: [['owner', 'co-owner', 'admin', 'viewer']],
                msg: "The access type must be owner, co-owner, admin, or viewer"
            }
        },
        defaultValue: "viewer"
    },
    invitationStatus: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
    },
    permissionEditProject: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
    },
    permissionEditGameConfig: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
    },
    permissionMemberManagement: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE  
});

