const Sequelize = require('sequelize')

module.exports= sequelize.define("group",{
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
    affiliation_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'affiliations',
          key: 'id'
        },
        allowNull:false
      },
},{
    indexes:[{fields:['affiliation_id']}]
})


