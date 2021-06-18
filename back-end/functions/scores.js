'use strict';

const COG_SPEED_THRESHOLD = 2000;
const RES_INHIBIT_THRESHOLD = 2500;
const WORK_MEM_THRESHOLD = 100;

module.exports = {
    cognitiveSpeed: function (interactions) {
        let score = 0;
        let moles = 0;
        for (let i = 0; i < interactions.length; i++) {
            if (interactions[i].moleType == "normalMole") {
                if (interactions[i].responseTime >= COG_SPEED_THRESHOLD) {
                    interactions[i].responseTime = COG_SPEED_THRESHOLD;
                }
                score += COG_SPEED_THRESHOLD - interactions[i].responseTime;
                moles++;
            }
        }
        if (moles == 0) {
            return 0;
        }

        return score/moles;
    },

    responseInhibition: function (interactions) {
        let goodScore = 0;
        let badMoles = 0;
        let badMoleHit = 0;

        for (let i = 0; i < interactions.length; i++) {
            if (interactions[i].moleType == "normalMole") {
                if (interactions[i].responseTime >= RES_INHIBIT_THRESHOLD) {
                    interactions[i].responseTime = RES_INHIBIT_THRESHOLD;
                }
                goodScore += RES_INHIBIT_THRESHOLD - interactions[i].responseTime
            }
            if (interactions[i].moleType == "moleHat") {
                if (interactions[i].hitType == "hit") {
                    badMoleHit += 1;
                }
                badMoles += 1;
            }
        }

        if (badMoles == 0) {
            return goodScore;
        }
        
        return goodScore - (badMoleHit / badMoles);
    },

    workingMemory: function (interactions) {
        let correctHit = 0;
        let incorrectHit = 0;

        console.log(interactions);

        for (let i = 0; i < interactions.length; i++) {
            if (interactions[i].hitType == "hit") {
                correctHit += 1;
            }
            if (interactions[i].hitType == "bad") {
                incorrectHit += 1;
            }
        }

        return WORK_MEM_THRESHOLD * (correctHit - incorrectHit);
    }
}
