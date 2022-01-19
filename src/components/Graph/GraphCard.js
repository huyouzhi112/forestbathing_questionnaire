import React from 'react';
import './GraphCard.css';;


const GraphCard = ({title, children}) => {
  return (
    <div className='card'>
      <h1 className='card-title'>{title}</h1>
      <div className='card-wrapper'>
        {children} 
      </div>
    </div>
  )
};

export default GraphCard;