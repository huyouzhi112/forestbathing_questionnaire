'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    // return Promise.all([
    //   // queryInterface.addColumn('cognitive_centivizers','interactions_id',{
    //   //     type: Sequelize.INTEGER,
    //   //     references: {
    //   //       model: 'interactions',
    //   //       key: 'id'
    //   //     }
    //   //   }),
    //   //   queryInterface.addColumn('interactions','game_id',{
    //   //       type: Sequelize.INTEGER,
    //   //       reference: {
    //   //         model: 'cognitive_centivizer',
    //   //         key: 'id'
    //   //       },
    //   //       allowNull: false
    //   //     }),
    // ])
  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
