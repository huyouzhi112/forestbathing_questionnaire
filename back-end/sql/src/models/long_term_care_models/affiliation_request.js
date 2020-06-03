"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("affiliationrequest",{
    // id: 
    /*affiliationId: {
        type:  Sequelize.UUID,
        references: {
          model: 'residents',
          key: 'id',
      }
  },*/
    residentId: {
          type:  Sequelize.UUID,
          references: {
            model: 'affiliations',
            key: 'id',
        }
    },
    
    status: Sequelize.STRING, //fulfilled/pending/rejected
    
})