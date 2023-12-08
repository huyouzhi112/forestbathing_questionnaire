import { Navigate } from 'react-router-dom';
import Welcome from '../pages/Welcome';
import Main from '../pages/Main';
import Save from '../pages/Save';
import NewConfirm from '../pages/NewConfirm';
import CP1 from '../pages/CheckPoints/CheckPoint1/Begin';
import CP1Ins1 from '../pages/CheckPoints/CheckPoint1/ins1';
import CP1Ins2 from '../pages/CheckPoints/CheckPoint1/ins2';
import CP1Quiz1 from '../pages/CheckPoints/CheckPoint1/quiz1';
import CP1Quiz2 from '../pages/CheckPoints/CheckPoint1/quiz2';
import CP2 from '../pages/CheckPoints/CheckPoint2/Begin';
import CP2Ins1 from '../pages/CheckPoints/CheckPoint2/ins1';
import CP2Ins2 from '../pages/CheckPoints/CheckPoint2/ins2';
import CP2Ins3 from '../pages/CheckPoints/CheckPoint2/ins3';
import CP2Quiz1 from '../pages/CheckPoints/CheckPoint2/quiz1';
import CP3 from '../pages/CheckPoints/CheckPoint3/Begin';
import CP3Ins1 from '../pages/CheckPoints/CheckPoint3/ins1';
import CP3Ins2 from '../pages/CheckPoints/CheckPoint3/ins2';
import CP3Ins3 from '../pages/CheckPoints/CheckPoint3/ins3';
import CP3Quiz1 from '../pages/CheckPoints/CheckPoint3/quiz1';
import CP3Quiz2 from '../pages/CheckPoints/CheckPoint3/quiz2';
import CP4 from '../pages/CheckPoints/CheckPoint4/Begin';
import CP4Ins1 from '../pages/CheckPoints/CheckPoint4/ins1';
import CP5 from '../pages/CheckPoints/CheckPoint5/Begin';
import CP5Ins1 from '../pages/CheckPoints/CheckPoint5/ins1';
import CP5Ins2 from '../pages/CheckPoints/CheckPoint5/ins2';
import CP5Ins3 from '../pages/CheckPoints/CheckPoint5/ins3';
import CP5Ins4 from '../pages/CheckPoints/CheckPoint5/ins4';
import CP5Quiz1 from '../pages/CheckPoints/CheckPoint5/quiz1';
import CP5Quiz2 from '../pages/CheckPoints/CheckPoint5/quiz2';
import CP6 from '../pages/CheckPoints/CheckPoint6/Begin';
import CP6Ins1 from '../pages/CheckPoints/CheckPoint6/ins1';
import CP7 from '../pages/CheckPoints/CheckPoint7/Begin';
import CP7Ins1 from '../pages/CheckPoints/CheckPoint7/ins1';
import CP7Ins2 from '../pages/CheckPoints/CheckPoint7/ins2';
import CP7Quiz1 from '../pages/CheckPoints/CheckPoint7/quiz1';
import CP8 from '../pages/CheckPoints/CheckPoint8/Begin';
import CP8Ins1 from '../pages/CheckPoints/CheckPoint8/ins1';
import CP8Ins2 from '../pages/CheckPoints/CheckPoint8/ins2';
import CP8Ref from '../pages/CheckPoints/CheckPoint8/reflection';


// eslint-disable-next-line import/no-anonymous-default-export
export default [
    {
        path:'/NonVRForestbathing/Welcome',
        element:<Welcome />
    },
    {
        path:'/NonVRForestbathing/',
        element:<Main />
    },
    {
        path:'/NonVRForestbathing/Save/:cp',
        element:<Save />
    },
    {
        path:'/NonVRForestbathing/NewConfirm',
        element:<NewConfirm />
    },
    {
        path:'/NonVRForestbathing/CheckPoint1',
        element:<CP1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint1/ins1',
        element:<CP1Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint1/ins2',
        element:<CP1Ins2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint1/quiz1',
        element:<CP1Quiz1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint1/quiz2',
        element:<CP1Quiz2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint2',
        element:<CP2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint2/ins1',
        element:<CP2Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint2/ins2',
        element:<CP2Ins2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint2/ins3',
        element:<CP2Ins3 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint2/quiz1',
        element:<CP2Quiz1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint3',
        element:<CP3 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint3/ins1',
        element:<CP3Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint3/ins2',
        element:<CP3Ins2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint3/ins3',
        element:<CP3Ins3 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint3/quiz1',
        element:<CP3Quiz1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint3/quiz2',
        element:<CP3Quiz2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint4',
        element:<CP4 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint4/ins1',
        element:<CP4Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5',
        element:<CP5 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5/ins1',
        element:<CP5Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5/ins2',
        element:<CP5Ins2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5/ins3',
        element:<CP5Ins3 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5/ins4',
        element:<CP5Ins4 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5/quiz1',
        element:<CP5Quiz1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint5/quiz2',
        element:<CP5Quiz2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint6',
        element:<CP6 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint6/ins1',
        element:<CP6Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint7',
        element:<CP7 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint7/ins1',
        element:<CP7Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint7/ins2',
        element:<CP7Ins2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint7/quiz1',
        element:<CP7Quiz1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint8',
        element:<CP8 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint8/ins1',
        element:<CP8Ins1 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint8/ins2',
        element:<CP8Ins2 />
    },
    {
        path:'/NonVRForestbathing/CheckPoint8/reflection',
        element:<CP8Ref />
    },
    {
        path:'/',
        element:<Navigate to='/NonVRForestbathing/Welcome'/>
    },
]