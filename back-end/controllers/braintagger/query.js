// Forgive me for I have sinned. This is the only way I could think of to join so many different tables with different columns
const query = `SELECT * FROM (
    SELECT 
      cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id,  moleTypes,  NULL AS rule,  startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_again_trials\`
    union
    SELECT 
      cognitiveCentivizerId, createdAt, greaterNumber, NULL AS highProbHole, holeIds, NULL AS id,  moleTypes,  NULL AS rule,  startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_bigger_trials\`
    union
    SELECT 
      cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id,  moleTypes,  NULL AS rule,  startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_only_trials\`
    union
    SELECT 
      cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id,  moleTypes,  NULL AS rule,  startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_quick_trials\`
    union
    SELECT 
      cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id,  moleTypes,  NULL AS rule,  startTime, targetColour, NULL AS time, trialNum, updatedAt, waitTime, NULL AS holeProb, NULL AS ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_same_trials\`
    union
    SELECT 
      cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id,  moleTypes,  rule,  startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_switch_trials\`
    union
    SELECT 
      cognitiveCentivizerId, createdAt, NULL AS greaterNumber, highProbHole, holeIds, NULL AS id,  moleTypes,  NULL AS rule,  startTime, NULL AS targetColour, NULL AS  time, trialNum, updatedAt, NULL AS waitTime, holeProb, NULL AS ruleSwitch, holeId, reactionTime, moleType, interactionType, scoreChange 
    FROM \`production_database\`.\`tagme_where_trials\`) as data 
    JOIN
    (SELECT blockNumber, congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, maxMoleNum, moleDuration, moleInterval, name, nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_agains\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_biggers\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_onlies\`
    WHERE studyId=:studyId
    union
    SELECT blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_quicks\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_sames\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_switches\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, NULL AS totalTrials, updatedAt
    FROM \`production_database\`.\`tagme_wheres\`
    WHERE studyId=:studyId
    ) AS game
    ON data.cognitiveCentivizerId=game.id
    ORDER BY cognitiveCentivizerId, trialNum;`

module.exports = query;