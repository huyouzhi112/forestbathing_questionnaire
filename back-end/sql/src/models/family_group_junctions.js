"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../database/connection');
const FamilyGroupSQL = require('./family_group');

module.exports.FamilyGroupEP = sequelize.define('FamilyGroupEP', {}, { timestamps: false });

module.exports.FamilyGroupEPAU = sequelize.define('FamilyGroupEPAU', {}, { timestamps: false });

module.exports.FamilyGroupENPAU = sequelize.define('FamilyGroupENPAU', {}, { timestamps: false });

module.exports.FamilyGroupResident = sequelize.define('FamilyGroupResident', {}, { timestamps: false });