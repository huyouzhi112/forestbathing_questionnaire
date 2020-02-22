const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')

module.exports= sequelize.define("group_relation",{

  // group_id: {
  //   type: Sequelize.INTEGER,
  //   references: {
  //     model: 'group',
  //     key: 'id'
  //   },
  //   allowNull:false
  // },
  // staff_id: {
  //   type: Sequelize.INTEGER,
  //   references: {
  //     model: 'staff',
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
    indexes:[{fields:['group_id']}]
})

