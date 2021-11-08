"use strict";


module.exports = class DistractorLengthError extends Error {
    constructor() {
      super("distractor locations and distractor expressions must have the same length");
      this.name = this.constructor.name;
    }
}
