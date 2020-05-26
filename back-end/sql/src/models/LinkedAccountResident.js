const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports= sequelize.define("LinkedAccountResident",{
    // id: 
    residentId: {
          type:  Sequelize.UUID,
          references: {
            model: 'residents',
            key: 'id'
        }
    },
    linkedAccountId:{
        type:  Sequelize.UUID,
        references: {
          model: 'linkedaccounts',
          key: 'id'
      }   
    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})