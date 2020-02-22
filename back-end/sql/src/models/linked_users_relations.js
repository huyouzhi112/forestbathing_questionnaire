const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')

module.exports= sequelize.define("linked_users_relations",{
  // // user_id: {
  // //   type: Sequelize.INTEGER,
  // //   references: {
  // //     model: 'user',
  // //     key: 'id'
  // //   },
  // //   allowNull:false
  // // },
  // linked_account_id: {
  //   type: Sequelize.INTEGER,
  //   references: {
  //     model: 'linked_account',
  //     key: 'id'
  //   },
  //   allowNull:false
  // },
  // resident_id: {
  //   type: Sequelize.INTEGER,
  //   references: {
  //     model: 'resident',
  //     key: 'id'
  //   },
  //   allowNull:false
  // },
  createdAt:Sequelize.DATE,
  updatedAt:Sequelize.DATE,
},
{
    indexes:[{fields:['linked_account_id']}]
})

