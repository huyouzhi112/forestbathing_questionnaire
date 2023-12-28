export const initState = {
    partNum: '',
    seNum: '',
    gameTime: '',
    cp1quiz1:[],
    cp1quiz2:[],
    cp2quiz1:[],
    cp3quiz1:[],
    cp3quiz2:[],
    cp5quiz1:{},
    cp5quiz2:{},
    cp7quiz1:{}
};
  
export function reducer(state,{type, ...payload}){
    switch(type) {
        case 'SET_VALUE':{
            return {
                ...state,
                [payload.key]:[payload.value],
            };
        }
        default: {
            return state;
        }
    };
};