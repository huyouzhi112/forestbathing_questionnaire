function sortData(data, title) {
    try {
        if (["participantNumber", "name"].includes(title)) {
            data.sort((a, b) => {
                // console.log(a,b)
                let first = valueFromTitles(title, a)
                let second = valueFromTitles(title, b)
                if (first && second) {

                } else if (first && !second) {
                    return 2
                } else if (!first && second) {
                    return -1
                } else {
                    return 1
                }
                if (first.toLowerCase() > second.toLowerCase()) {
                    return 2
                } else if (first.toLowerCase() == second.toLowerCase()) {
                    return 1
                } else {
                    return -1
                }
            })
        } else {

            data.sort((a, b) => {
                let first = valueFromTitles(title, a)
                let second = valueFromTitles(title, b)
                if (first && second) {

                } else if (first && !second) {
                    return 2
                } else if (!first && second) {
                    return -1
                } else {
                    return 1
                }
                if (first > second) {
                    return 2
                } else if (first == second) {
                    return 1
                } else {
                    return -1
                }
            })
        }

    } catch (e) {
        console.log(e)
    }

}
function createTitlesForEntity(entity_type, minimized) {
    if (entity_type == global.cognitive_centivizer) {
        if (minimized) {
            return {
                type: "type", studyId: "studyId", cognitiveCentivizerId: "cognitiveCentivizerId", sessionNumber: "sessionNumber", participantNumber: "participantNumber", language: "language", participantId: "participantId", blockNumber: "blockNumber", congruentChance: "congruentChance", consecutiveCount: "consecutiveCount", createdAt: "createdAt", cryDuration: "cryDuration", endTime: "endTime", finalScore: "finalScore", greaterNumber: "greaterNumber", hatChange: "hatChange", highProbHole: "highProbHole", holeIds: "holeIds", holeLayout: "holeLayout", interactionType: "interactionType", maxMoleNum: "maxMoleNum", moleDuration: "moleDuration", moleInterval: "moleInterval", moleTypes: "moleTypes", nBack: "nBack", name: "name", numHoles: "numHoles", numRows: "numRows", orderNumber: "orderNumber", reactionTime: "reactionTime", rule: "rule", scoreChange: "scoreChange", startTime: "startTime", targetColour: "targetColour", time: "time", totalTrials: "totalTrials", trialNum: "trialNum", updatedAt: "updatedAt", waitTime: "waitTime"
            }
        }
        return {
            type: "type", studyId: "studyId", cognitiveCentivizerId: "cognitiveCentivizerId", sessionNumber: "sessionNumber", participantNumber: "participantNumber", language: "language", participantId: "participantId", blockNumber: "blockNumber", congruentChance: "congruentChance", consecutiveCount: "consecutiveCount", createdAt: "createdAt", cryDuration: "cryDuration", endTime: "endTime", finalScore: "finalScore", greaterNumber: "greaterNumber", hatChange: "hatChange", highProbHole: "highProbHole", holeIds: "holeIds", holeLayout: "holeLayout", interactionType: "interactionType", maxMoleNum: "maxMoleNum", moleDuration: "moleDuration", moleInterval: "moleInterval", moleTypes: "moleTypes", nBack: "nBack", name: "name", numHoles: "numHoles", numRows: "numRows", orderNumber: "orderNumber", reactionTime: "reactionTime", rule: "rule", scoreChange: "scoreChange", startTime: "startTime", targetColour: "targetColour", time: "time", totalTrials: "totalTrials", trialNum: "trialNum", updatedAt: "updatedAt", waitTime: "waitTime"
        }
    }else if(entity_type == global.interactions){
        if(minimized){

        }
        return {cognitiveCentivizerId:"Game ID", id:"Interaction #", trialNum:"Trial Number", time:"Time", reactionTime:"RT", interactionType:"Type of Interaction", scoreChange:"Score Change", moleType:"Mole Type"}
    }else if(entity_type == global.misses){
        if(minimized){

        }
        return {cognitiveCentivizerId:"Game ID", id:"Miss #", trialNum:"Trial Number", time:"Time", interactionType:"Type of Interaction", scoreChange:"Score Change"}
    }else if(entity_type == global.trials){
        if(minimized){

        }
        return {cognitiveCentivizerId:"Game ID", id:"Trial #", startTime:"Start Time", holeIds:"Hole Ids", moleTypes:"Mole Types",
        greaterNumber:"Greater Number",waitTime:"Wait Time",targetColour:"Target Colour",
        rule:"Rule",highProbHole:"High Prob Hole"
    }
    }
}
function valueFromTitles(title, entity) {
    // console.log(title,entity)
    if (title == "startTime" || title == "endTime") {
        if(entity['session']){
            return moment(entity['session'][title]).format('MM/DD/YY');
        }
        return moment(entity[title]).format('MM/DD/YY');
    } else if (title == 'misses' || title == 'trials' || title == 'interactions') {
        return entity[title].length
    } else if(entity['session']){
        return entity['session'][title]
    }else {
        return entity[title]
    }
}
let search_terms = ['sessionNumber', 'name', 'startTime']
function searchThroughData(inputData, data) {
    if (inputData == '') {
        return data
    }
    let matchingData = []
    let indexes = []
    inputData = inputData.toLowerCase()
    data.forEach((datapoint, index) => {
        for (let key in datapoint['session']) {
            // console.log(key)
            if (datapoint['session'][key] && search_terms.includes(key)) {
                if (datapoint['session'][key].toString().toLowerCase().includes(inputData)) {
                    if (!indexes.includes(index)) {
                        matchingData.push(datapoint)
                        indexes.push(index)
                    }
                }
            }

        }
    })
    return matchingData
}