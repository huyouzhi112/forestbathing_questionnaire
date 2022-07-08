import React from 'react'
import './PhotoMessage.css';
import { FaCloudDownload, FaError } from 'react-icons/fa';
import { useState } from 'react'
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { AiOutlineDownload } from "react-icons/ai";
import { TouchableOpacity } from 'react-native'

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

  const download = () => {
    let link = document.createElement('a');
    link.download = "example.png";
    link.href = props.data.uri;
    link.click();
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
        {click && (
          <div onClick={unsetFlag} className="lightbox show relative">
            <TransformWrapper
              initialPositionX={0}
              initialPositionY={0}          
              initialScale={1}
              minScale={1}
              maxScale={4}
              centerOnInit={true}
              >
              <TransformComponent
                wrapperStyle={{
                  width: "100%",
                  height: "100%"
                }}>
                <img className="show_image"
                  src={props.data.uri}
                  alt={props.data.alt}
                  onLoad={props.onLoad}
                  onError={props.onPhotoError}
                  onClick={setFlag}
                ></img>
              </TransformComponent>
            </TransformWrapper>
            <TouchableOpacity
                style={{ 
                  display: "flex",
                  position: "absolute",
                  bottom: 25, 
                  right: 25, 
                  backgroundColor: "grey", 
                  height: "35px",
                  width: "35px",
                  borderRadius: "50%",
                  justifyContent: "center",
                  alignItems: "center"
                }}
                onPress={download}
            >
              <AiOutlineDownload size={25} color={"white"} ></AiOutlineDownload>
            </TouchableOpacity>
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