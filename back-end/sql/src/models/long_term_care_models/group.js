"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("group",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    group_name: {
        type: Sequelize.STRING,
        validate:{
            len:[3,50]
        },
        allowNull: false
    },
    description:{
        type:Sequelize.STRING,
        validate:{
            len:[3,20000]
        },
    },
    // affiliation_id: {
    //     type: Sequelize.INTEGER,
    //     references: {
    //       model: 'affiliation',
    //       key: 'id'
    //     },
    //     allowNull:false
    //   },
      createdAt:Sequelize.DATE,
      updatedAt:Sequelize.DATE,
},{
    // indexes:[{fields:['affiliation_id']}]
})


