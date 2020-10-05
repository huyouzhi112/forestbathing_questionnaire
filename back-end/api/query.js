// Forgive me for I have sinned. This is the only way I could think of to join so many different tables with different columns
const query = `SELECT * FROM (SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch  
    FROM \`production_database\`.\`tagme-again-interactions\`
    union
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-bigger-interactions\`
    union
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-only-interactions\`
    union
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-quick-interactions\`
    union
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-same-interactions\`
    union
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-switch-interactions\`
    union
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-where-interactions\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-again-trials\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-bigger-trials\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-only-trials\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-quick-trials\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, targetColour, NULL AS time, trialNum, updatedAt, waitTime, NULL AS holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-same-trials\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, ruleSwitch 
    FROM \`production_database\`.\`tagme-switch-trials\`
    union
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS  time, trialNum, updatedAt, NULL AS waitTime, holeProb, NULL AS ruleSwitch 
    FROM \`production_database\`.\`tagme-where-trials\`
    union
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-again-misses\`
    union 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-bigger-misses\`
    union 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-only-misses\`
    union 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-quick-misses\`
    union 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-same-misses\`
    union 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-switch-misses\`
    union 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime, NULL AS holeProb, NULL AS ruleSwitch	  
    FROM \`production_database\`.\`tagme-where-misses\`) as data 
    JOIN
    (SELECT blockNumber, congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, maxMoleNum, moleDuration, moleInterval, name, nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-agains\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-biggers\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-onlies\`
    WHERE studyId=:studyId
    union
    SELECT blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-quicks\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-sames\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-switches\`
    WHERE studyId=:studyId
    union
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, NULL AS totalTrials, updatedAt
    FROM \`production_database\`.\`tagme-wheres\`
    WHERE studyId=:studyId
    ) AS game
    ON data.cognitiveCentivizerId=game.id
    ORDER BY cognitiveCentivizerId, trialNum;`

module.exports = query;