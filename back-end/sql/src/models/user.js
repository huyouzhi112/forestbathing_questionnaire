"use strict";

const {Sequelize, Model} = require('sequelize');
const sequelize = require('../../database/connection');

/**
 * Genertic User table
 */
class user extends Model {

}

module.exports = user.init({
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    username: {
        type: Sequelize.STRING,
        validate: {
            len: [4, 30]
        },
        unique: true,
        allowNull: true
    },
    email: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: true
    },
    salt: {
        type: Sequelize.STRING,
        allowNull: false
    },
    saltedHash: {
        type: Sequelize.STRING,
        allowNull: false
    },
    first_name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    middle_name: {
        type: Sequelize.STRING,
    },
    last_name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    phone: {
        type: Sequelize.STRING,
        unique: true
    },
    profilePicture: {
        type: Sequelize.UUID
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE
}, {sequelize, modelName: 'user', validate: {
    bothLoginCredNull() {
        if ((this.email === null) && (this.username === null)) {
            throw new Error('Email or Username cannot be null at the same time.');
        }
    }
}});
