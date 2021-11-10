import React, { useState, useRef } from 'react';
import ImageUploader from 'react-images-upload';
import { uploadFile } from '../api-calls/data-api-call'


export default function ImageUpload() {
    const [pictures, setPictures] = useState([]);
    const imageUploaderElement = useRef(null);

    const onDrop = (picture) => {
        setPictures(picture)
    };

    function clearImage(){
        imageUploaderElement.current.clearPictures()
        imageUploaderElement.current.setState({files: []})
        setPictures([])
    }

    const handleClickSubmit = async (e) => {
        console.log("upload images to s3 bucket")
        if (pictures.length <= 0) {
            alert("please upload image before submit")
            return;
        }

        let user_id = localStorage.getItem("_id");

        // upload images by loop over all pictures
        let res = null
        let picutures_copy = [...pictures]
        for (const picture of picutures_copy) {
            try {
                console.log("each picture", picture)

                const upload_time = Date.now().toString()
                const filename = picture.name.split('.')[0] + '_' + upload_time + '.' + picture.name.split('.')[1]
                console.log("filename:", filename)
                res = await uploadFile(picture.type, filename, "2racewithmePWA/public/images/" + user_id + "/", picture);
                
                // not get response here
                console.log("res", res);
            } catch (e) {
                console.log(e);
            }
        }

        // TODO: after for loop async, call some function e.g. ui reminder, clear data

        // clear both uploader preview and picture list
        clearImage()
    }

    return (
        <div className="image-upload-container">
            <ImageUploader style={{ maxWidth: '500px', margin: "20px auto" }}
                ref={imageUploaderElement}
                withIcon={true}
                withPreview={true}
                buttonText='Choose images'
                onChange={onDrop}
                imgExtension={[".jpg", ".png", "jpeg", ".gif"]}
                maxFileSize={5242880}
                fileSizeError=" file size is too big" />
            <div className="form-group">
                <input
                    type="submit"
                    value="submit"
                    className="btn btn-outline-primary btn-lg"
                    onClick={handleClickSubmit}
                />
            </div>
        </div>
    );
}
