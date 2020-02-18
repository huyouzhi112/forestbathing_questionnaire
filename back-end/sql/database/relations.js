module.exports = () => {
    const CognitiveCentivizer = require('../src/models/CognitiveCentivizer')
    const Interaction = require('../src/models/interaction')

    CognitiveCentivizer.hasMany(Interaction, { as: "interactions", foreignKey: "game_id" })
    Interaction.belongsTo(CognitiveCentivizer, { as: "cognitive_centivizers", foreignKey: "game_id" })
}