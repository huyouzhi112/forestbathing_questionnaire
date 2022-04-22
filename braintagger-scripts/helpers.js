function createModal(id, title, body, footer){
    let new_modal = document.createElement('div');
    new_modal.setAttribute('class', 'modal errorMessageOnTop');
    new_modal.setAttribute('data-backdrop', 'false');
    new_modal.setAttribute('id', id);
    new_modal.setAttribute('role', 'dialog');
    new_modal.setAttribute('style', "background-color: rgba(0, 0, 0, 0.5);");

    new_modal.addEventListener('click', function(event){
        $(event.target).modal('hide');
    });

    let modal_dialog = document.createElement('div');
    modal_dialog.setAttribute('class', 'modal-dialog');
    modal_dialog.setAttribute('role', 'document');
    
    let modal_content = document.createElement('div');
    modal_content.setAttribute('class', 'modal-content');
    
    let modal_header = document.createElement('div');
    modal_header.setAttribute('class', 'modal-header');

    let modal_title = document.createElement('h5');
    modal_title.setAttribute('class', 'modal-title');
    modal_title.textContent = title;

    let close_button = document.createElement('button');
    close_button.setAttribute('class', 'close');
    close_button.setAttribute('data-dismiss', 'modal');
    close_button.setAttribute('aria-label', 'Close');
    close_button.textContent = 'x';
    
    // let modal_body = document.createElement('div');
    // modal_body.setAttribute('class', 'modal-body');

    // let modal_text = document.createElement('p');
    // modal_text.textContent = text;

    // let modal_footer = document.createElement('div');
    // modal_footer.setAttribute('class', 'modal-footer');

    // buttons_array.forEach(element => {
    //     modal_footer.appendChild(element);
    // });

    // modal_body.appendChild(modal_text);

    modal_header.appendChild(modal_title);
    modal_header.appendChild(close_button);

    modal_content.appendChild(modal_header);
    modal_content.appendChild(body);
    modal_content.appendChild(footer);

    modal_dialog.appendChild(modal_content);

    new_modal.appendChild(modal_dialog);

    return new_modal;
}

function createButton(text, class_name){
    let new_button = document.createElement('button');
    new_button.setAttribute('class', class_name);
    new_button.textContent = text;
    return new_button;
}

function createMessageModal(){
    //body
    let modal_body = document.createElement('div');
    modal_body.setAttribute('class', 'modal-body');

    let modal_text = document.createElement('p');  //the confirmation text will be set when the modal is called
    modal_text.setAttribute('id', 'message_modal_text');
    
    modal_body.appendChild(modal_text);

    //footer
    let modal_footer = document.createElement('div');
    modal_footer.setAttribute('class', 'modal-footer');

    let confirm_button = document.createElement('button');
    confirm_button.setAttribute('class', 'btn btn-light');
    confirm_button.textContent = 'Confirm';
    confirm_button.setAttribute('data-dismiss', 'modal');

    modal_footer.appendChild(confirm_button);
    
    let new_modal = createModal('message_modal', 'Default Title', modal_body, modal_footer);
    let new_modal_title_element = new_modal.children[0].children[0].children[0].children[0];    //im sorry this is hard-coded
    // console.log(new_modal_title_element)
    new_modal_title_element.setAttribute('id', 'message_modal_title');
    return new_modal;
}

function displayModalMessage(title, message){
    try{
        let modal_title_box = document.getElementById('message_modal_title');
        modal_title_box.textContent = title;

        let modal_text_box = document.getElementById('message_modal_text');
        modal_text_box.textContent = message;

        window.$('#message_modal').modal();
    }catch(e){
        console.log(e);
        throw e
    }

}

//write new helper function for name overflow



//Parameter descriptions:
////// friendContainerIdList: array that contains the ids of the containers that holds the element that will be changed
////// elementNodeName: the type of HTML element that needs to be changed (eg H5)
////  decrease factor: a value that is < 1 so that the font-size can shrink by that factor
//Assumptions:
/////  there is only ONE elemnt that is of type ${elementNodeName}
////   font-size will be in 'em' units
function formatNameOverflow(friendContainerIdList,elementNodeName,decreaseFactor){
    //error check if decreaseFactor is bigger than 1
    if(decreaseFactor > 1){
        decreaseFactor = 0.9; //set it to a decrease factor of 0.9
    }
    
    for(let i = 0; i < friendContainerIdList.length; i++){
        
        //Working code for the formatting of long name
        var friend_container = document.getElementById(friendContainerIdList[i]);
        let container_width = friend_container.getBoundingClientRect().width;
        if(container_width == 0){
            continue;
        }
        // console.log('friendContainerIdList[i] '+ friendContainerIdList[i]);
        // console.log('container_width '+ container_width);
        // console.log('friend_container.style.padding '+ friend_container.style.paddingRight);
        let container_children = friend_container.children;
        //there is padding on both sides of the friend container so set both initial values to friendContainerPadding*2 = friendContainerPadding*2
        let friendContainerPadding = 0;
        if(window.screen.width > global.max_mobile_screen_width){
            friendContainerPadding = global.basic_container_padding;
        }
        else{
            friendContainerPadding = global.basic_container_padding_mobile;
        }
        
        var width_sum = friendContainerPadding*2; 
        var width_sum_CONSTANT = friendContainerPadding*2;  //this is the sum of all the container children excluding the changing elements (eg the picture and button width)
        
        let h5Holder_index = 0;
       
        for (var j = 0; j <  container_children.length; j++){
            
            //if the element to be changed is found
            //save the children index so we can retrieve it later in the code
            if (container_children[j].nodeName == elementNodeName){
                h5Holder_index = j;
            }
            else{
                //calculate the constant width of the children elements of the container
                width_sum_CONSTANT += container_children[j].getBoundingClientRect().width;

            }
            
            width_sum += container_children[j].getBoundingClientRect().width;
            
        }
    //    console.log('width_sum '+ width_sum);
    //    console.log('width_sum_CONSTANT '+ width_sum_CONSTANT);
        //check if the name is overflowing 
        //this block of code will shrink the font size until all the contents fit inside the container outline
        if(width_sum > container_width){
           console.log('yes there is overflow');
            let fontSize_EM = global.basic_container_h5_font_size_EM; //check the global.js file for this value
            let new_width_sum = width_sum; //initial value for the current width of all elements and padding
            let h5Holder = container_children[h5Holder_index]; //the element whose font-size will be changed
            
            //decreases fontSize by a factor of ${decreaseFactor} 
            //until the width of all container children is smaller than the container
            //original logic with the while loop solution
            h5Holder.setAttribute('style','visibility:hidden; font-size: ' + fontSize_EM+'em; ');
           
            while (new_width_sum > container_width){
                fontSize_EM = fontSize_EM*decreaseFactor;
                // h5Holder.setAttribute('style',elementStaticStyle+'font-size: ' + fontSize_EM+'em; ');
                h5Holder.setAttribute('style','font-size: ' + fontSize_EM+'em; ');
             
                new_width_sum = width_sum_CONSTANT + h5Holder.getBoundingClientRect().width;
                // console.log('h5Holder.getBoundingClientRect().width '+ h5Holder.getBoundingClientRect().width);
                // console.log('fontSize_EM '+fontSize_EM );
               console.log('    new width_sum '+ new_width_sum,new_width_sum,container_width);
               
               
            }
            h5Holder.setAttribute('style','visibility:visible; font-size: ' + fontSize_EM+'em; ');
           

        }


    }
}