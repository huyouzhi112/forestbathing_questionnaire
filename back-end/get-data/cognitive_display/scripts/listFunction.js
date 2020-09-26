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
                id: "Id", studyId: "StudyId", sessionNumber: "Session Number", participantNumber: "Participant Number", language: "Language", misses: "# of Misses", interactions: "# of Interactions", trials: "# of Trials"
                , name: "Game Name", numHoles: "Number Of Holes", numRows: "Number Of Rows", holeLayout: "Hole layout", startTime: "Start Time", endTime: "End Time", finalScore: "Final Score"
            }
        }
        return {
             id: "Id", studyId: "StudyId", sessionNumber: "Session Number", participantNumber: "Participant Number", language: "Language", misses: "# of Misses", interactions: "# of Interactions", trials: "# of Trials"
            , name: "Game Name", numHoles: "Number Of Holes", numRows: "Number Of Rows", holeLayout: "Hole layout", startTime: "Start Time", endTime: "End Time", finalScore: "Final Score",
            congruentChance:"Congruent Chance",maxMoleNum:"Max Mole Num",totalTrials:"Total Trials",nBack:"N-Back",hatChange:"Hat Change",language:"Language",
            consecutiveCount:"Consecutive Count"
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