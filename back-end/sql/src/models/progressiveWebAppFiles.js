"use strict";

const Sequelize = require("sequelize");
const sequelize = require("../../database/connection");

module.exports = sequelize.define("progressiveWebAppFiles", {
id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
    allowNull: false,
},
userEmail: {
    type: Sequelize.STRING,
    allowNull: false
},
userFirstName: {
    type: Sequelize.STRING,
    allowNull: false
},
userLastName: {
    type: Sequelize.STRING,
    allowNull: false
},
filename: {
    type: Sequelize.STRING,
    allowNull: false
},
path: {
    type: Sequelize.STRING,
    allowNull: false
},
date: Sequelize.DATE,
createdAt: Sequelize.DATE,
updatedAt: Sequelize.DATE,
recipientUserId: {
  type: Sequelize.STRING,
  allowNull: false
},
recipientUnitId: {
  type: Sequelize.STRING,
  allowNull: false
},
profileImgSource: {
  type: Sequelize.STRING,
  allowNull: true
},
isNew: {
  type: Sequelize.BOOLEAN,
  allowNull: false,
  defaultValue: true
},
title: {
    type: Sequelize.STRING,
    allowNull: true
}
});

"use strict";