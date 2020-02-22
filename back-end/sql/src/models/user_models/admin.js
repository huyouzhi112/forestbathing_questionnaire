const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
const uuid = require('uuid/v4');
module.exports= sequelize.define("admin",{
  id: {
    type: Sequelize.UUID,
    defaultValue:()=>uuid(),
    primaryKey: true,
  },
  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30]
    },
    unique: true,
    allowNull: false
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
  middle_name: Sequelize.STRING,
  last_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  birth_date: {
    type: Sequelize.STRING,
    allowNull: false
  },
  age:{
    type: Sequelize.INTEGER,
    validate:{
      min:0,
      max:150
    }
  },
  gender: Sequelize.STRING,
  email: {
    type: Sequelize.STRING,
    unique: true
  },
  country: Sequelize.STRING,
  education: Sequelize.STRING,
  // affiliation_id: {
  //   type: Sequelize.INTEGER,
  //   references: {
  //     model: 'affiliation',
  //     key: 'id'
  //   },
  //   allowNull:false
  // },
 original_admin:Sequelize.BOOLEAN,
 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,
},
{
  // indexes:[{fields:['affiliation_id']}]
})


