const Sequelize = require('sequelize')

module.exports= sequelize.define("affiliation",{
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
    affiliation_name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    address: Sequelize.STRING,
    num_of_units: Sequelize.INTEGER,
    num_of_ppl_dementia: Sequelize.INTEGER,
    // original_admin_id:{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Admin'
    // },
    // admin_id:[{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Admin'
    // }],
    // users who belong to this affiliation
    // staff_ids: [{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Staff'
    // }],
    // resident_ids: [{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Resident'
    // }],
    // group_ids:[{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'Group'
    // }],
    // linked_account_ids:[{
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'LinkedAccount'
    // }]
})

