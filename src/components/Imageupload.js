import React from 'react';
import ImageUploader from 'react-images-upload';


class App extends React.Component {
    constructor(props) {
        super(props);
        this.state = { pictures: [] };
        this.onDrop = this.onDrop.bind(this);
    }
    onDrop(pictureFiles, pictureDataURLs) {
        this.setState({
            pictures: pictureFiles
        });
    }
    render() {
        return (
            <ImageUploader
                withIcon={true}
                buttonText='Choose images'
                onChange={this.onDrop}
                imgExtension={['.jpg', '.gif', '.png', '.gif']}
                maxFileSize={5242880}
            />
            
        );
    }

}

export default class ImageUpload extends React.PureComponent {
    render() {
        return (
            <div className="page">
                <ImageUploader style={{ maxWidth: '500px', margin: "20px auto" }}
                               withPreview={true} />
                            <div className="form-group">
                                <input
                                    type="submit"
                                    value="submit"
                                    className="btn btn-outline-primary btn-lg"
                                />
                            </div>


               

            </div>
        );
    }
}
