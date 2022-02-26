import React from 'react';
import './GraphCard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCaretLeft,
  faCaretRight
} from '@fortawesome/free-solid-svg-icons';
import {
  Col
} from "react-bootstrap";

const GraphCard = ({title, children}) => {
  return (
    <Col xl={4} lg={6}>
      <div  className='card'>
      <h1 className='card-title'>{title}</h1>
      <div className='card-wrapper'>
        {children} 
      </div>
      </div>
    </Col>
  )
};
 
export const SelectTimeCard = ({handlePrev, handleNext, timeRange}) => {
  return (
    <div className='time-wrapper'>
      <FontAwesomeIcon className='time-icon' icon={faCaretLeft} onClick={handlePrev} />
      <span className='time-range'>
        {timeRange}
      </span>
      <FontAwesomeIcon className='time-icon' icon={faCaretRight} onClick={handleNext} />
    </div>
  )
}

export default GraphCard;