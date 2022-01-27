(this["webpackJsonpfrontend"] = this["webpackJsonpfrontend"] || []).push([[15],{

/***/ "./src/components/UserProfile.js":
/*!***************************************!*\
  !*** ./src/components/UserProfile.js ***!
  \***************************************/
/*! exports provided: default */
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* WEBPACK VAR INJECTION */(function(__react_refresh_utils__, __react_refresh_error_overlay__) {/* harmony export (binding) */ __webpack_require__.d(__webpack_exports__, "default", function() { return UserProfile; });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./node_modules/react/index.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react_native__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-native */ "./node_modules/react-native-web/dist/index.js");
/* harmony import */ var react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-dev-runtime */ "./node_modules/react/jsx-dev-runtime.js");
/* harmony import */ var react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__);
__webpack_require__.$Refresh$.runtime = __webpack_require__(/*! ./node_modules/react-refresh/runtime.js */ "./node_modules/react-refresh/runtime.js");
__webpack_require__.$Refresh$.setup(module.i);

var _jsxFileName = "/Users/Wendy/2racewithmePWA/src/components/UserProfile.js",
    _s = __webpack_require__.$Refresh$.signature();




function UserProfile(props) {
  _s();

  const [name, setName] = Object(react__WEBPACK_IMPORTED_MODULE_0__["useState"])("");
  const [relationship, setRelationship] = Object(react__WEBPACK_IMPORTED_MODULE_0__["useState"])("");
  const [birthday, setBirthday] = Object(react__WEBPACK_IMPORTED_MODULE_0__["useState"])("");
  const [description, setDescription] = Object(react__WEBPACK_IMPORTED_MODULE_0__["useState"])("");
  const [jointime, setJointime] = Object(react__WEBPACK_IMPORTED_MODULE_0__["useState"])("");
  const [status, setStatus] = Object(react__WEBPACK_IMPORTED_MODULE_0__["useState"])("offline");
  Object(react__WEBPACK_IMPORTED_MODULE_0__["useEffect"])(() => {
    // initialize the resident information
    // TODO: fetch from database
    setName("Brianna Nejati");
    setRelationship("Brenda's Granddaughter");
    setBirthday("1 January 1999");
    setDescription('"Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat."');
    setJointime("1 Octiber 2021");
    setStatus("online");
  });

  const onLogoutPressed = () => {
    console.log("logout button pressed");
  };

  return /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["View"], {
    style: styles.profile_container,
    children: [/*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["View"], {
      style: styles.header_container
    }, void 0, false, {
      fileName: _jsxFileName,
      lineNumber: 29,
      columnNumber: 13
    }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["View"], {
      style: styles.photo_container,
      children: [/*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Image"], {
        style: styles.photo,
        source: {
          uri: "/asset/resident.jpeg"
        }
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 33,
        columnNumber: 17
      }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["TouchableOpacity"], {
        style: styles.circle,
        onPress: onLogoutPressed,
        children: /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Image"], {
          style: styles.circle,
          source: {
            uri: "/asset/resident.jpeg"
          }
        }, void 0, false, {
          fileName: _jsxFileName,
          lineNumber: 41,
          columnNumber: 21
        }, this)
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 37,
        columnNumber: 17
      }, this)]
    }, void 0, true, {
      fileName: _jsxFileName,
      lineNumber: 32,
      columnNumber: 13
    }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["View"], {
      style: styles.resident_info_container,
      children: [/*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.name,
        children: name
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 50,
        columnNumber: 17
      }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.status,
        children: status
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 53,
        columnNumber: 17
      }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.relationship,
        children: relationship
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 56,
        columnNumber: 17
      }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.birthday,
        children: [/*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
          style: {
            fontWeight: "700"
          },
          children: "Birthday: "
        }, void 0, false, {
          fileName: _jsxFileName,
          lineNumber: 60,
          columnNumber: 21
        }, this), birthday]
      }, void 0, true, {
        fileName: _jsxFileName,
        lineNumber: 59,
        columnNumber: 17
      }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.description,
        children: description
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 62,
        columnNumber: 17
      }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.join_time,
        children: [/*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
          style: {
            fontWeight: "700"
          },
          children: "User since: "
        }, void 0, false, {
          fileName: _jsxFileName,
          lineNumber: 66,
          columnNumber: 21
        }, this), jointime]
      }, void 0, true, {
        fileName: _jsxFileName,
        lineNumber: 65,
        columnNumber: 17
      }, this)]
    }, void 0, true, {
      fileName: _jsxFileName,
      lineNumber: 49,
      columnNumber: 13
    }, this), /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["TouchableOpacity"], {
      style: styles.logoutButton,
      onPress: onLogoutPressed,
      children: /*#__PURE__*/Object(react_jsx_dev_runtime__WEBPACK_IMPORTED_MODULE_2__["jsxDEV"])(react_native__WEBPACK_IMPORTED_MODULE_1__["Text"], {
        style: styles.logoutButtonText,
        children: "Logout"
      }, void 0, false, {
        fileName: _jsxFileName,
        lineNumber: 74,
        columnNumber: 17
      }, this)
    }, void 0, false, {
      fileName: _jsxFileName,
      lineNumber: 70,
      columnNumber: 13
    }, this)]
  }, void 0, true, {
    fileName: _jsxFileName,
    lineNumber: 28,
    columnNumber: 9
  }, this);
}

_s(UserProfile, "bMU4+q5jQpZ/cb3w/zgHsaZ4AYI=");

_c = UserProfile;
const styles = react_native__WEBPACK_IMPORTED_MODULE_1__["StyleSheet"].create({
  profile_container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center"
  },
  header_container: {
    width: '100vw',
    height: '10vh',
    backgroundColor: 'red'
  },
  photo_container: {
    top: "2vh",
    position: 'relative'
  },
  photo: {
    width: "60vw",
    height: "60vw",
    borderRadius: "50%"
  },
  circle: {
    width: "8vw",
    height: "8vw",
    borderRadius: 100 / 2,
    position: 'absolute',
    bottom: "8%",
    left: "78%"
  },
  resident_info_container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    top: "3vh",
    width: "80vw",
    textAlign: 'center'
  },
  name: {
    fontSize: 28,
    fontWeight: "700"
  },
  status: {
    fontSize: 15,
    color: '#04CA47'
  },
  relationship: {
    fontSize: 18,
    marginTop: "2vh",
    fontWeight: "700"
  },
  birthday: {
    marginTop: "2vh"
  },
  description: {
    marginTop: "2vh"
  },
  join_time: {
    marginTop: "2vh"
  },
  logoutButton: {
    marginTop: "20%",
    backgroundColor: "#2B8D8D",
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 12,
    width: "35%",
    alignItems: "center",
    alignSelf: "center",
    justifyContent: "center"
  },
  logoutButtonText: {
    fontSize: 20,
    fontWeight: "700",
    color: "white"
  }
});

var _c;

__webpack_require__.$Refresh$.register(_c, "UserProfile");

const currentExports = __react_refresh_utils__.getModuleExports(module.i);
__react_refresh_utils__.registerExportsForReactRefresh(currentExports, module.i);

if (true) {
  const isHotUpdate = !!module.hot.data;
  const prevExports = isHotUpdate ? module.hot.data.prevExports : null;

  if (__react_refresh_utils__.isReactRefreshBoundary(currentExports)) {
    module.hot.dispose(
      /**
       * A callback to performs a full refresh if React has unrecoverable errors,
       * and also caches the to-be-disposed module.
       * @param {*} data A hot module data object from Webpack HMR.
       * @returns {void}
       */
      function hotDisposeCallback(data) {
        // We have to mutate the data object to get data registered and cached
        data.prevExports = currentExports;
      }
    );
    module.hot.accept(
      /**
       * An error handler to allow self-recovering behaviours.
       * @param {Error} error An error occurred during evaluation of a module.
       * @returns {void}
       */
      function hotErrorHandler(error) {
        if (
          typeof __react_refresh_error_overlay__ !== 'undefined' &&
          __react_refresh_error_overlay__
        ) {
          __react_refresh_error_overlay__.handleRuntimeError(error);
        }

        if (typeof __react_refresh_test__ !== 'undefined' && __react_refresh_test__) {
          if (window.onHotAcceptError) {
            window.onHotAcceptError(error.message);
          }
        }

        __webpack_require__.c[module.i].hot.accept(hotErrorHandler);
      }
    );

    if (isHotUpdate) {
      if (
        __react_refresh_utils__.isReactRefreshBoundary(prevExports) &&
        __react_refresh_utils__.shouldInvalidateReactRefreshBoundary(prevExports, currentExports)
      ) {
        module.hot.invalidate();
      } else {
        __react_refresh_utils__.enqueueUpdate(
          /**
           * A function to dismiss the error overlay after performing React refresh.
           * @returns {void}
           */
          function updateCallback() {
            if (
              typeof __react_refresh_error_overlay__ !== 'undefined' &&
              __react_refresh_error_overlay__
            ) {
              __react_refresh_error_overlay__.clearRuntimeErrors();
            }
          }
        );
      }
    }
  } else {
    if (isHotUpdate && __react_refresh_utils__.isReactRefreshBoundary(prevExports)) {
      module.hot.invalidate();
    }
  }
}
/* WEBPACK VAR INJECTION */}.call(this, __webpack_require__(/*! ./node_modules/@pmmmwh/react-refresh-webpack-plugin/lib/runtime/RefreshUtils.js */ "./node_modules/@pmmmwh/react-refresh-webpack-plugin/lib/runtime/RefreshUtils.js"), __webpack_require__(/*! ./node_modules/react-dev-utils/refreshOverlayInterop.js */ "./node_modules/react-dev-utils/refreshOverlayInterop.js")))

/***/ })

}]);
//# sourceMappingURL=15.chunk.js.map