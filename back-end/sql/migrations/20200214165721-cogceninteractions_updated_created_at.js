'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([

      
      // queryInterface.addColumn('cognitive_centivizers','createdAt',Sequelize.DATE),
      queryInterface.addColumn('cognitive_centivizers','updatedAt',Sequelize.DATE),
      // queryInterface.addColumn('interactions','createdAt',Sequelize.DATE),
      // queryInterface.addColumn('interactions','updatedAt',Sequelize.DATE),
       
    ])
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
