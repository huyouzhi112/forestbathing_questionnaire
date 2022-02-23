import React, { Component, useState, useEffect } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSolid, faVideo } from '@fortawesome/free-solid-svg-icons';

export default function Call(props) {
    return (
        <div>
            <FontAwesomeIcon icon="fa-solid fa-circle-phone-hangup" />
        <p>call</p>
        </div>
    )
};