import React from 'react'
import './PhotoMessage.css';
import { FaCloudDownload, FaError } from 'react-icons/fa';
import { useState } from 'react'
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

const ProgressBar = require('react-progress-bar.js');
const Circle = ProgressBar.Circle;

function PhotoMessage(props) {
  const [click, setClick] = useState(false)

  const setFlag = () => {
    setClick(true)
  }

  const unsetFlag = () => {
    setClick(false)
  }

  var progressOptions = {
    strokeWidth: 2.3,
    color: '#efe',
    trailColor: '#aaa',
    trailWidth: 1,
    step: (state, circle) => {
      circle.path.setAttribute('trail', state.color);
      circle.path.setAttribute('trailwidth-width', state.width);

      var value = Math.round(circle.value() * 100);
      if (value === 0)
        circle.setText('');
      else
        circle.setText(value);
    }
  };
  const error = props.data.status && props.data.status.error === true;

  return (
    <div className='rce-mbox-photo'>
      <div
        className='rce-mbox-photo--img'
        style={props.data.width && props.data.height && {
          width: props.data.width,
          height: props.data.height,
        }}>
        {/* <img
          src={props.data.uri}
          alt={props.data.alt}
          onClick={props.onOpen}
          onLoad={props.onLoad}
          onError={props.onPhotoError}/> */}
        {click && (
          <div onClick={unsetFlag} className="lightbox show relative">
            <TransformWrapper>
              <TransformComponent>
                <img className="show_image"
                  src={props.data.uri}
                  alt={props.data.alt}
                  onLoad={props.onLoad}
                  onError={props.onPhotoError}
                  onClick={setFlag}
                ></img>
              </TransformComponent>
            </TransformWrapper>
          </div>
        )}
        <img
          src={props.data.uri}
          alt={props.data.alt}
          onLoad={props.onLoad}
          onError={props.onPhotoError}
          onClick={setFlag}></img>

        {
          error &&
          <div className='rce-mbox-photo--img__block'>
            <span
              className='rce-mbox-photo--img__block-item rce-mbox-photo--error'>
              <FaError />
            </span>
          </div>
        }
        {
          !error &&
          props.data.status &&
          !props.data.status.download &&
          <div className='rce-mbox-photo--img__block'>
            {
              !props.data.status.click &&
              <button
                onClick={props.onDownload}
                className='rce-mbox-photo--img__block-item rce-mbox-photo--download'>
                <FaCloudDownload />
              </button>
            }
            {
              typeof props.data.status.loading === 'number' &&
              props.data.status.loading !== 0 &&
              <Circle
                progress={props.data.status.loading}
                options={progressOptions}
                initialAnimate={true}
                containerClassName={'rce-mbox-photo--img__block-item'} />
            }
          </div>
        }
      </div>
      {
        props.text &&
        <div className='rce-mbox-text'>
          Image: {props.text}
        </div>
      }
    </div>
  );
}

PhotoMessage.defaultProps = {
  text: '',
  data: {},
  onDownload: null,
  onOpen: null,
  onLoad: null,
  onPhotoError: null,
};

export default PhotoMessage;