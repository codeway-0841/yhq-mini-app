;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="ef84da9b-c13f-312a-0336-7e8fc8d69653")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,305826,762681,63075,832531,872675,923123,97693,337044,e=>{"use strict";e.i(430815);var t=e.i(437256);let r=t.gql`
    fragment AnalyticsParts on Analytics {
  accountType
  analyticsIdentity
  anonIdentLatest
  client
}
    `;e.s(["AnalyticsPartsFragmentDoc",0,r],762681);let n=t.gql`
    fragment TrialOfferingParts on TrialOffering {
  expires
  lengthInDays
}
    `,a=t.gql`
    fragment StreakCalendarParts on StreakDay {
  code
  highlighted
  currentDay
  streakChargeUsed
}
    `,o=t.gql`
    fragment StreakParts on StreakInfo {
  currentStreakLength
  canIncreaseStreak
  problemsRequiredToday
  problemsAttemptedToday
  maxNumStreakCharges
  numAvailableStreakCharges
  longestStreakDays
  calendar {
    ...StreakCalendarParts
  }
}
    ${a}`;e.s(["StreakPartsFragmentDoc",0,o],63075);let s=t.gql`
    fragment ActivityParts on Activity {
  attemptsMade
  tries
  daysInactive
  lastLoginAt
  joinedAt
  lessonsCompleted
  streak {
    ...StreakParts
  }
}
    ${o}`,i=t.gql`
    fragment PaymentParts on PaymentInfo {
  canPurchasePremium
  canUpgradeToFamilyPlan
  isManagedSubscriptionOwner
  canUpgradeToProPlan
  hasBrilliantPremium
  shouldSeeNuxPaywall
}
    `,l=t.gql`
    fragment ActiveUserParts on ActiveUser {
  id
  email
  firstName
  lastName
  isStaff
  isCreator
  gradeLevel
  hideAdminFeatures
  profileUrl
  countryName
  isClassroomTeacher
  isClassroomStudent
  assignmentsOnly
  canAccessEducatorApp
  hasEducatorNextStep
  isMobileAppInstalled
  learningPathPinsInitialized
  hasBeenOnboardedToTutor
  needsKojiRecordingShortcutOnboarding
  accountType
  aiFeaturesEnabled
  canRetainChatUploads
  capabilities {
    billingSurfaces {
      allowed
    }
  }
  activity {
    ...ActivityParts
  }
  payment {
    ...PaymentParts
  }
  plan {
    entitlement {
      hasAccess
      origin
      tier
    }
    payment {
      provider
      recurring {
        interval
      }
      cancelAtPeriodEnd
      trialEnd
    }
    actions {
      type
    }
    group {
      ownerType
    }
  }
  timezone
}
    ${s}
${i}`,u=t.gql`
    fragment PrivacyParts on PrivacyProperties {
  thirdPartyCookiesDisabled
  viewedPrivacyBanner
  under17
  onetrustJwt
  onetrustUserId
  isMinorAge
}
    `,c=t.gql`
    fragment ExperimentParts on Experiment {
  experimentName
  treatmentName
  experimentState
  isUserInPopulation
}
    `,p=t.gql`
    fragment UTMParamParts on UTMParams {
  gaMatch
  gaMatchLatest
  gaReferrer
  gaReferrerLatest
  utmCampaign
  utmCampaignLatest
  utmContent
  utmContentLatest
  utmMedium
  utmMediumLatest
  utmSource
  utmSourceLatest
  utmTerm
  utmTermLatest
}
    `;e.s(["UtmParamPartsFragmentDoc",0,p],832531);let d=t.gql`
    fragment SessionParts on Session {
  sessionId
  enableSoundEffects
  motionPreference
  trialOffering {
    ...TrialOfferingParts
  }
  activeUser {
    ...ActiveUserParts
  }
  privacy {
    ...PrivacyParts
  }
  experiments {
    ...ExperimentParts
  }
  utmParams {
    ...UTMParamParts
  }
  flags {
    name
    value
  }
  featureSwitches {
    name
    value
  }
  provisionalUser {
    id
  }
}
    ${n}
${l}
${u}
${c}
${p}`;e.s(["SessionPartsFragmentDoc",0,d],872675);let m=t.gql`
    fragment ContentMeteringParts on ContentMetering {
  quota
  quotaRemaining
  quotaResetsAt
}
    `;e.s(["ContentMeteringPartsFragmentDoc",0,m],923123);var g=e.i(531384);e.i(471001),e.i(893033),e.i(955992);let f={},h=t.gql`
    fragment CommonData on Queries {
  contentLocale
  uiStringCatalogRef {
    url
    catalogHash
  }
  analytics {
    ...AnalyticsParts
  }
  session {
    ...SessionParts
  }
  contentMetering {
    ...ContentMeteringParts
  }
  learningAccess {
    __typename
  }
  tutorPreferences {
    enableSound
    voiceName
  }
}
    ${r}
${d}
${m}`,b=t.gql`
    query GetCommonData {
  ...CommonData
}
    ${h}`;function v(e){let t={...f,...e};return g.useQuery(b,t)}e.s(["GetCommonDataDocument",0,b,"useGetCommonDataQuery",0,v],97693);var y=e.i(947785);e.s(["useGetCommonDataQuery",0,e=>{let t=(0,y.usePathname)()?.startsWith("/screenshots/")??!1;return v({...e,skip:t||e?.skip})}],337044),e.s([],305826)},394188,e=>{"use strict";var t=e.i(165807),r=e.i(995683),n=e.i(306129),a=e.i(901826),o=e.i(305872),s=e.i(706020),i=e.i(540766),l=e.i(363967);e.s(["useMutation",0,function(e,u){var c=(0,i.useApolloClient)(null==u?void 0:u.client);(0,o.verifyDocumentType)(e,o.DocumentType.Mutation);var p=r.useState({called:!1,loading:!1,client:c}),d=p[0],m=p[1],g=r.useRef({result:d,mutationId:0,isMounted:!0,client:c,mutation:e,options:u});(0,l.useIsomorphicLayoutEffect)(function(){Object.assign(g.current,{client:c,options:u,mutation:e})});var f=r.useCallback(function(e){void 0===e&&(e={});var r=g.current,o=r.options,i=r.mutation,l=(0,t.__assign)((0,t.__assign)({},o),{mutation:i}),u=e.client||g.current.client;g.current.result.loading||l.ignoreResults||!g.current.isMounted||m(g.current.result={loading:!0,error:void 0,data:void 0,called:!0,client:u});var c=++g.current.mutationId,p=(0,n.mergeOptions)(l,e);return u.mutate(p).then(function(t){var r,n,o=t.data,i=t.errors,l=i&&i.length>0?new s.ApolloError({graphQLErrors:i}):void 0,d=e.onError||(null==(r=g.current.options)?void 0:r.onError);if(l&&d&&d(l,p),c===g.current.mutationId&&!p.ignoreResults){var f={called:!0,loading:!1,data:o,error:l,client:u};g.current.isMounted&&!(0,a.equal)(g.current.result,f)&&m(g.current.result=f)}var h=e.onCompleted||(null==(n=g.current.options)?void 0:n.onCompleted);return l||null==h||h(t.data,p),t},function(t){if(c===g.current.mutationId&&g.current.isMounted){var r,n={loading:!1,error:t,data:void 0,called:!0,client:u};(0,a.equal)(g.current.result,n)||m(g.current.result=n)}var o=e.onError||(null==(r=g.current.options)?void 0:r.onError);if(o)return o(t,p),{data:void 0,errors:t};throw t})},[]),h=r.useCallback(function(){if(g.current.isMounted){var e={called:!1,loading:!1,client:g.current.client};Object.assign(g.current,{mutationId:0,result:e}),m(e)}},[]);return r.useEffect(function(){var e=g.current;return e.isMounted=!0,function(){e.isMounted=!1}},[]),[f,(0,t.__assign)({reset:h},d)]}])},732342,e=>{"use strict";var t=e.i(841341);let r={};function n(e,r){return a(r)?r(e):function(e,r){if(!r)return e;for(let n in r){let a=r[n];switch(n){case"style":e[n]=(0,t.mergeObjects)(e.style,a);break;case"className":e[n]=i(e.className,a);break;default:!function(e,t){let r=e.charCodeAt(0),n=e.charCodeAt(1),a=e.charCodeAt(2);return 111===r&&110===n&&a>=65&&a<=90&&("function"==typeof t||void 0===t)}(n,a)?e[n]=a:e[n]=function(e,t){return t?e?r=>{var n;if(null!=(n=r)&&"object"==typeof n&&"nativeEvent"in n){s(r);let n=t(r);return r.baseUIHandlerPrevented||e?.(r),n}let a=t(r);return e?.(r),a}:t:e}(e[n],a)}}return e}(e,r)}function a(e){return"function"==typeof e}function o(e,t){return a(e)?e(t):e??r}function s(e){return e.preventBaseUIHandler=()=>{e.baseUIHandlerPrevented=!0},e}function i(e,t){return t?e?t+" "+e:t:e}e.s(["makeEventPreventable",0,s,"mergeClassNames",0,i,"mergeProps",0,function(e,t,a,s,i){let l={...o(e,r)};return t&&(l=n(l,t)),a&&(l=n(l,a)),s&&(l=n(l,s)),i&&(l=n(l,i)),l},"mergePropsN",0,function(e){if(0===e.length)return r;if(1===e.length)return o(e[0],r);let t={...o(e[0],r)};for(let r=1;r<e.length;r+=1)t=n(t,e[r]);return t}])},719402,185432,e=>{"use strict";var t=e.i(130197),r=e.i(665399),n=e.i(82876),a=e.i(779476),o=e.i(732342),s=e.i(566030);let i=t.createContext(void 0);function l(e=!1){let r=t.useContext(i);if(void 0===r&&!e)throw Error((0,s.default)(16));return r}e.s(["CompositeRootContext",0,i,"useCompositeRootContext",0,l],185432),e.s(["useButton",0,function(e={}){let{disabled:s=!1,focusableWhenDisabled:i,tabIndex:u=0,native:c=!0}=e,p=t.useRef(null),d=void 0!==l(!0),m=(0,n.useStableCallback)(()=>{let e=p.current;return!!(e?.tagName==="A"&&e?.href)}),{props:g}=function(e){let{focusableWhenDisabled:r,disabled:n,composite:a=!1,tabIndex:o=0,isNativeButton:s}=e,i=a&&!1!==r,l=a&&!1===r;return{props:t.useMemo(()=>{let e={onKeyDown(e){n&&r&&"Tab"!==e.key&&e.preventDefault()}};return a||(e.tabIndex=o,!s&&n&&(e.tabIndex=r?o:-1)),(s&&(r||i)||!s&&n)&&(e["aria-disabled"]=n),s&&(!r||l)&&(e.disabled=n),e},[a,n,r,i,l,s,o])}}({focusableWhenDisabled:i,disabled:s,composite:d,tabIndex:u,isNativeButton:c}),f=t.useCallback(()=>{var e;let t=p.current;e=t,(0,r.isHTMLElement)(e)&&"BUTTON"===e.tagName&&d&&s&&void 0===g.disabled&&t.disabled&&(t.disabled=!1)},[s,g.disabled,d]);return(0,a.useIsoLayoutEffect)(f,[f]),{getButtonProps:t.useCallback((e={})=>{let{onClick:t,onMouseDown:r,onKeyUp:n,onKeyDown:a,onPointerDown:i,...l}=e,u=c?"button":void 0;return(0,o.mergeProps)({type:u,onClick(e){s?e.preventDefault():t?.(e)},onMouseDown(e){s||r?.(e)},onKeyDown(e){if(s||((0,o.makeEventPreventable)(e),a?.(e)),e.baseUIHandlerPrevented)return;let r=e.target===e.currentTarget&&!c&&!m()&&!s,n="Enter"===e.key,i=" "===e.key;r&&((i||n)&&e.preventDefault(),n&&t?.(e))},onKeyUp(e){s||((0,o.makeEventPreventable)(e),n?.(e)),!e.baseUIHandlerPrevented&&(e.target!==e.currentTarget||c||s||" "!==e.key||t?.(e))},onPointerDown(e){s?e.preventDefault():i?.(e)}},c?void 0:{role:"button"},g,l)},[s,g,c,m]),buttonRef:(0,n.useStableCallback)(e=>{p.current=e,f()})}}],719402)},709012,513736,983114,e=>{"use strict";e.s(["getStateAttributesProps",0,function(e,t){let r={};for(let n in e){let a=e[n];if(t?.hasOwnProperty(n)){let e=t[n](a);null!=e&&Object.assign(r,e);continue}!0===a?r[`data-${n.toLowerCase()}`]="":a&&(r[`data-${n.toLowerCase()}`]=a.toString())}return r}],709012),e.s(["resolveClassName",0,function(e,t){return"function"==typeof e?e(t):e}],513736),e.s(["resolveStyle",0,function(e,t){return"function"==typeof e?e(t):e}],983114)},544741,e=>{"use strict";var t=e.i(566030),r=e.i(130197),n=e.i(98269),a=e.i(651259),o=e.i(841341),s=e.i(709012),i=e.i(513736),l=e.i(983114),u=e.i(732342),c=e.i(387592);let p=Symbol.for("react.lazy");e.s(["useRenderElement",0,function(e,d,m={}){let g=d.render,f=function(e,t={}){let{className:r,style:p,render:d}=e,{state:m=c.EMPTY_OBJECT,ref:g,props:f,stateAttributesMapping:h,enabled:b=!0}=t,v=b?(0,i.resolveClassName)(r,m):void 0,y=b?(0,l.resolveStyle)(p,m):void 0,P=b?(0,s.getStateAttributesProps)(m,h):c.EMPTY_OBJECT,U=b?(0,o.mergeObjects)(P,Array.isArray(f)?(0,u.mergePropsN)(f):f)??c.EMPTY_OBJECT:c.EMPTY_OBJECT;return("u">typeof document&&(b?Array.isArray(g)?U.ref=(0,n.useMergedRefsN)([U.ref,(0,a.getReactElementRef)(d),...g]):U.ref=(0,n.useMergedRefs)(U.ref,(0,a.getReactElementRef)(d),g):(0,n.useMergedRefs)(null,null)),b)?(void 0!==v&&(U.className=(0,u.mergeClassNames)(U.className,v)),void 0!==y&&(U.style=(0,o.mergeObjects)(U.style,y)),U):c.EMPTY_OBJECT}(d,m);return!1===m.enabled?null:function(e,n,a,o){if(n){if("function"==typeof n)return n(a,o);let e=(0,u.mergeProps)(a,n.props);e.ref=a.ref;let t=n;return t?.$$typeof===p&&(t=r.Children.toArray(n)[0]),r.cloneElement(t,e)}if(e&&"string"==typeof e){var s,i;return s=e,i=a,"button"===s?(0,r.createElement)("button",{type:"button",...i,key:i.key}):"img"===s?(0,r.createElement)("img",{alt:"",...i,key:i.key}):r.createElement(s,i)}throw Error((0,t.default)(8))}(e,g,f,m.state??c.EMPTY_OBJECT)}])},387592,e=>{"use strict";let t=Object.freeze([]),r=Object.freeze({});e.s(["EMPTY_ARRAY",0,t,"EMPTY_OBJECT",0,r,"NOOP",0,function(){}])},566030,e=>{"use strict";e.s(["default",0,function(e,...t){let r=new URL("https://base-ui.com/production-error");return r.searchParams.set("code",e.toString()),t.forEach(e=>r.searchParams.append("args[]",e)),`Base UI error #${e}; visit ${r} for the full message.`}])},651259,e=>{"use strict";var t=e.i(130197),r=e.i(356193);e.s(["getReactElementRef",0,function(e){if(!t.isValidElement(e))return null;let n=e.props;return((0,r.isReactVersionAtLeast)(19)?n?.ref:e.ref)??null}])},841341,e=>{"use strict";e.s(["mergeObjects",0,function(e,t){return e&&!t?e:!e&&t?t:e||t?{...e,...t}:void 0}])},356193,e=>{"use strict";let t=parseInt(e.i(130197).version,10);e.s(["isReactVersionAtLeast",0,function(e){return t>=e}])},779476,e=>{"use strict";var t=e.i(130197);let r="u">typeof document?t.useLayoutEffect:()=>{};e.s(["useIsoLayoutEffect",0,r])},98269,e=>{"use strict";var t=e.i(571056);function r(){return{callback:null,cleanup:null,refs:[]}}function n(e,t){if(e.refs=t,t.every(e=>null==e)){e.callback=null;return}e.callback=r=>{if(e.cleanup&&(e.cleanup(),e.cleanup=null),null!=r){let n=Array(t.length).fill(null);for(let e=0;e<t.length;e+=1){let a=t[e];if(null!=a)switch(typeof a){case"function":{let t=a(r);"function"==typeof t&&(n[e]=t);break}case"object":a.current=r}}e.cleanup=()=>{for(let e=0;e<t.length;e+=1){let r=t[e];if(null!=r)switch(typeof r){case"function":{let t=n[e];"function"==typeof t?t():r(null);break}case"object":r.current=null}}}}}}e.s(["useMergedRefs",0,function(e,a,o,s){var i,l,u,c,p;let d=(0,t.useRefWithInit)(r).current;return i=d,l=e,u=a,c=o,p=s,(i.refs[0]!==l||i.refs[1]!==u||i.refs[2]!==c||i.refs[3]!==p)&&n(d,[e,a,o,s]),d.callback},"useMergedRefsN",0,function(e){var a,o;let s=(0,t.useRefWithInit)(r).current;return a=s,o=e,(a.refs.length!==o.length||a.refs.some((e,t)=>e!==o[t]))&&n(s,e),s.callback}])},571056,e=>{"use strict";var t=e.i(130197);let r={};e.s(["useRefWithInit",0,function(e,n){let a=t.useRef(r);return a.current===r&&(a.current=e(n)),a}])},82876,e=>{"use strict";var t=e.i(130197),r=e.i(571056);let n=t[`useInsertionEffect${Math.random().toFixed(1)}`.slice(0,-3)],a=n&&n!==t.useLayoutEffect?n:e=>e();function o(){let e={next:void 0,callback:s,trampoline:(...t)=>e.callback?.(...t),effect:()=>{e.callback=e.next}};return e}function s(){}e.s(["useStableCallback",0,function(e){let t=(0,r.useRefWithInit)(o).current;return t.next=e,a(t.effect),t.trampoline}])},665399,e=>{"use strict";function t(){return"u">typeof window}function r(e){return o(e)?(e.nodeName||"").toLowerCase():"#document"}function n(e){var t;return(null==e||null==(t=e.ownerDocument)?void 0:t.defaultView)||window}function a(e){var t;return null==(t=(o(e)?e.ownerDocument:e.document)||window.document)?void 0:t.documentElement}function o(e){return!!t()&&(e instanceof Node||e instanceof n(e).Node)}function s(e){return!!t()&&(e instanceof Element||e instanceof n(e).Element)}function i(e){return!!t()&&(e instanceof HTMLElement||e instanceof n(e).HTMLElement)}function l(e){return!(!t()||"u"<typeof ShadowRoot)&&(e instanceof ShadowRoot||e instanceof n(e).ShadowRoot)}let u=new Set(["inline","contents"]);function c(e){let{overflow:t,overflowX:r,overflowY:n,display:a}=U(e);return/auto|scroll|overlay|hidden|clip/.test(t+n+r)&&!u.has(a)}let p=new Set(["table","td","th"]),d=[":popover-open",":modal"];function m(e){return d.some(t=>{try{return e.matches(t)}catch(e){return!1}})}let g=["transform","translate","scale","rotate","perspective"],f=["transform","translate","scale","rotate","perspective","filter"],h=["paint","layout","strict","content"];function b(e){let t=v(),r=s(e)?U(e):e;return g.some(e=>!!r[e]&&"none"!==r[e])||!!r.containerType&&"normal"!==r.containerType||!t&&!!r.backdropFilter&&"none"!==r.backdropFilter||!t&&!!r.filter&&"none"!==r.filter||f.some(e=>(r.willChange||"").includes(e))||h.some(e=>(r.contain||"").includes(e))}function v(){return!("u"<typeof CSS)&&!!CSS.supports&&CSS.supports("-webkit-backdrop-filter","none")}let y=new Set(["html","body","#document"]);function P(e){return y.has(r(e))}function U(e){return n(e).getComputedStyle(e)}function _(e){if("html"===r(e))return e;let t=e.assignedSlot||e.parentNode||l(e)&&e.host||a(e);return l(t)?t.host:t}function R(e){return e.parent&&Object.getPrototypeOf(e.parent)?e.frameElement:null}e.s(["getComputedStyle",0,U,"getContainingBlock",0,function(e){let t=_(e);for(;i(t)&&!P(t);){if(b(t))return t;if(m(t))break;t=_(t)}return null},"getDocumentElement",0,a,"getFrameElement",0,R,"getNodeName",0,r,"getNodeScroll",0,function(e){return s(e)?{scrollLeft:e.scrollLeft,scrollTop:e.scrollTop}:{scrollLeft:e.scrollX,scrollTop:e.scrollY}},"getOverflowAncestors",0,function e(t,r,a){var o;void 0===r&&(r=[]),void 0===a&&(a=!0);let s=function e(t){let r=_(t);return P(r)?t.ownerDocument?t.ownerDocument.body:t.body:i(r)&&c(r)?r:e(r)}(t),l=s===(null==(o=t.ownerDocument)?void 0:o.body),u=n(s);if(l){let t=R(u);return r.concat(u,u.visualViewport||[],c(s)?s:[],t&&a?e(t):[])}return r.concat(s,e(s,[],a))},"getParentNode",0,_,"getWindow",0,n,"isContainingBlock",0,b,"isElement",0,s,"isHTMLElement",0,i,"isLastTraversableNode",0,P,"isNode",0,o,"isOverflowElement",0,c,"isShadowRoot",0,l,"isTableElement",0,function(e){return p.has(r(e))},"isTopLayer",0,m,"isWebKit",0,v])},713055,38452,e=>{"use strict";var t=e.i(560623),r=e.i(703136),n=e.i(19519);function a(e,a){(0,n.default)(2,arguments);var o=(0,r.default)(e),s=(0,t.default)(a);return isNaN(s)?new Date(NaN):(s&&o.setDate(o.getDate()+s),o)}e.s(["default",0,a],38452),e.s(["subDays",0,function(e,r){return(0,n.default)(2,arguments),a(e,-(0,t.default)(r))}],713055)},575149,(e,t,r)=>{!function(){"use strict";var e={922:function(e){e.exports=function(e,r,n,a){r=r||"&",n=n||"=";var o={};if("string"!=typeof e||0===e.length)return o;var s=/\+/g;e=e.split(r);var i=1e3;a&&"number"==typeof a.maxKeys&&(i=a.maxKeys);var l=e.length;i>0&&l>i&&(l=i);for(var u=0;u<l;++u){var c,p,d,m,g=e[u].replace(s,"%20"),f=g.indexOf(n);(f>=0?(c=g.substr(0,f),p=g.substr(f+1)):(c=g,p=""),d=decodeURIComponent(c),m=decodeURIComponent(p),Object.prototype.hasOwnProperty.call(o,d))?t(o[d])?o[d].push(m):o[d]=[o[d],m]:o[d]=m}return o};var t=Array.isArray||function(e){return"[object Array]"===Object.prototype.toString.call(e)}},790:function(e){var t=function(e){switch(typeof e){case"string":return e;case"boolean":return e?"true":"false";case"number":return isFinite(e)?e:"";default:return""}};e.exports=function(e,o,s,i){return(o=o||"&",s=s||"=",null===e&&(e=void 0),"object"==typeof e)?n(a(e),function(a){var i=encodeURIComponent(t(a))+s;return r(e[a])?n(e[a],function(e){return i+encodeURIComponent(t(e))}).join(o):i+encodeURIComponent(t(e[a]))}).join(o):i?encodeURIComponent(t(i))+s+encodeURIComponent(t(e)):""};var r=Array.isArray||function(e){return"[object Array]"===Object.prototype.toString.call(e)};function n(e,t){if(e.map)return e.map(t);for(var r=[],n=0;n<e.length;n++)r.push(t(e[n],n));return r}var a=Object.keys||function(e){var t=[];for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.push(r);return t}}},r={};function n(t){var a=r[t];if(void 0!==a)return a.exports;var o=r[t]={exports:{}},s=!0;try{e[t](o,o.exports,n),s=!1}finally{s&&delete r[t]}return o.exports}n.ab="/ROOT/srv/next/node_modules/.pnpm/next@16.3.0_@babel+core@7.28.3_supports-color@8.1.1__@opentelemetry+api@1.9.1_@types+no_63b7e2f972a6949b59575dabdd329ff9/node_modules/next/dist/compiled/querystring-es3/";var a={};a.decode=a.parse=n(922),a.encode=a.stringify=n(790),t.exports=a}()},881574,(e,t,r)=>{"use strict";Object.defineProperty(r,"__esModule",{value:!0}),Object.defineProperty(r,"HeadManagerContext",{enumerable:!0,get:function(){return n}});let n=e.r(840769)._(e.r(130197)).default.createContext({})},922486,e=>{"use strict";var t,r=((t={}).ContentRouter="content_router",t.Deeplink="deeplink",t.IcpNode="icp_node",t.LearnCheckReward="learn_check_reward",t.LihpRecommendation="lihp_recommendation",t.LoggedOutLesson="logged_out_lesson",t.NuxRecs="nux_recs",t.OnDemandPractice="on_demand_practice",t.ReviewMistakesTutor="review_mistakes_tutor",t.Rux="rux",t.TestPrep="test_prep",t.TutorDemo="tutor_demo",t.Unknown="unknown",t);e.s(["LearningExperience",()=>r])},571587,e=>{"use strict";var t=e.i(112909),r=e.i(713055),n=e.i(681677),a=e.i(581068);let o=n.z.object({averageProblems:n.z.number().int().min(0),endDate:n.z.string().nullable(),metric:n.z.enum(["pace","ranking"]),percentile:n.z.number().min(0).max(100),startDate:n.z.string().nullable(),subject:n.z.string().nullable(),yourProblems:n.z.number().int().min(0)});function s(e){let t=o.safeParse(e);return t.success?t.data:null}function i(e){return null===e||""===e?NaN:Number(e)}e.s(["defaultProgressPercentileDemoConfig",0,function(){let e=new Date;return{averageProblems:80,endDate:(0,t.format)(e,"yyyy-MM-dd"),metric:"pace",percentile:87,startDate:(0,t.format)((0,r.subDays)(e,14),"yyyy-MM-dd"),subject:"Arithmetic Thinking",yourProblems:156}},"parseProgressPercentileDemoConfig",0,s,"parseProgressPercentileDemoConfigFromQuery",0,function(e){let t=t=>(0,a.normalizeParam)(e[t]);return null===t("pp_metric")?null:s({averageProblems:i(t("pp_average_problems")),endDate:t("pp_end_date"),metric:t("pp_metric"),percentile:i(t("pp_percentile")),startDate:t("pp_start_date"),subject:t("pp_subject"),yourProblems:i(t("pp_your_problems"))})},"progressPercentileDemoConfigToParams",0,function(e){return{pp_average_problems:e.averageProblems,pp_end_date:e.endDate??void 0,pp_metric:e.metric,pp_percentile:e.percentile,pp_start_date:e.startDate??void 0,pp_subject:e.subject??void 0,pp_your_problems:e.yourProblems}}])},919038,e=>{"use strict";let t=/^p(\d+)(?:-c(\d+))?$/;e.s(["formatLessonEditorSelection",0,function({componentIndex:e,pageIndex:t}){let r=t+1;return void 0!==e?`p${r}-c${e}`:`p${r}`},"parseLessonEditorSelection",0,function(e){let r=e.match(t);if(!r)return null;let n=Number.parseInt(r[1],10);if(n<1)return null;let a=n-1;return void 0===r[2]?{pageIndex:a}:{componentIndex:Number.parseInt(r[2],10),pageIndex:a}}])},581068,929508,e=>{"use strict";var t=e.i(575149);function r(e){if(!e||"string"!=typeof e)return!1;let t=e.trim();if(t.startsWith("/"))return!t.startsWith("//");try{let e=new URL(t),r="http:"===e.protocol||"https:"===e.protocol,n="brilliant.org"===e.hostname||e.hostname.endsWith(".brilliant.org");return r&&n}catch{return!1}}function n(e,t={}){let r,a="https://brilliant.org";if("string"==typeof e){if(!e.startsWith("/"))throw Error("URL must be relative");r=new URL(`${a}${e}`)}else{let t=e.toString();if(t.startsWith("/"))r=new URL(`${a}${t}`);else{let e=new URL(t);r=new URL(`${a}${e.pathname}${e.search}`)}}let o=new URLSearchParams(r.search);return Object.entries(t).forEach(([e,t])=>{o.has(e)&&o.delete(e),null!=t&&(Array.isArray(t)?t.forEach(t=>o.append(e,String(t))):o.set(e,String(t)))}),r.search=o.toString(),r.pathname+r.search+r.hash}e.s(["isSafeInternalRedirect",0,r],929508);let a=e=>e.pathname+e.search;function o(e,t){if(!e.startsWith("/"))return e;try{let r=new URL("https://classic.brilliant.org").origin,n=new URL(t).origin,a=new URL(t).hostname;if(r!==n&&("localhost"===a||"127.0.0.1"===a))return new URL(e,t).toString()}catch{}return e}function s(e,t){let n;if(!r(e))return t??null;let o=e.trim();n=o.startsWith("/")?new URL(o,"https://brilliant.org/graphql"):new URL(o);try{return a(n)}catch{return t??null}}let i=["","/login","/signup"];function l(e,t){let r=(e?s(e):null)??s(t);if(!r)return null;let n=r.split("?")[0].replace(/\/+$/,"");return i.includes(n)?null:r}let u=e=>new URLSearchParams((0,t.stringify)(e));e.s(["buildOneTapLoginUri",0,function({authType:e,baseUrl:t,currentPath:r,extraParams:n={},nextUrl:a}){let i="login"===e?l(a,r):(a?s(a):null)||r,u=new URL("/account/google_one_tap_login/",t);return i&&u.searchParams.append("next",o(i,t)),Object.keys(n).forEach(e=>{u.searchParams.append(e,n[e])}),u.toString()},"buildSafeInternalRedirectUrl",0,s,"buildSocialAuthNextUrl",0,o,"convertQueryToSearchParams",0,u,"deleteSearchParam",0,(e,t)=>{let r=u(e);return r.delete(t),r.toString()},"getSafeNextInternalRedirectUrl",0,function(e){let t=e?.get("next");return"string"==typeof t?s(t):null},"getUrlPathWithQuery",0,a,"maybeAppendFromLLP",0,({baseUrl:e,learningPathSlug:t})=>n(e,{from_llp:t}),"normalizeParam",0,function(e){return"string"==typeof e?e:Array.isArray(e)?e[0]:null},"resolveRequestedNext",0,l,"soleParam",0,function(e){return"string"==typeof e?e:null},"updateQueryParams",0,n],581068)},511452,e=>{"use strict";var t=e.i(425594);e.i(305826);var r=e.i(430815),n=e.i(922486),a=e.i(571587),o=e.i(919038),s=e.i(581068);let i="jump_ahead",l="review_all",u={from:"parent-dashboard"},c="/settings/groups/",p="/settings/family-management/",d=(0,s.updateQueryParams)(p,u);(0,s.updateQueryParams)(c,u);let m="/welcome/",g="https://brilliant.org/smarts",f=`${g}/narrate`,h=`${g}/chat`,b=`${g}/content-router`,v=`${b}/prepare-upload`,y=`${g}/logged-out/content-router`,P=`${g}/nux/parse`,U=`${g}/nux/plan`,_=`${g}/nux/path-overview-narration`,R="https://apps.apple.com/app/apple-store/id913335252?pt=105095803&ct=nux_qr_code&mt=8",S="https://play.google.com/store/apps/details?id=org.brilliant.android&listing=try-brilliant-app",C=({ignoreCompletion:e,lessonRuntime:t,lessonSlug:r,versionName:n})=>(0,s.updateQueryParams)(`/courses/none/none/${r}/`,{ignoreCompletion:e,lessonRuntime:t,version_name:n}),w=({chapterSlug:e,courseSlug:t,courseVersionName:r,from:n,learningPathSlug:a,page:o,slug:i,versionName:l})=>{let u=`/courses/${t}/${e}/${o}/${i}/`;return(0,s.updateQueryParams)(u,{course_version_name:r,from:n,from_llp:a,version:l})},E=({chapterSlug:e,courseSlug:t,courseVersionName:r,from:n,learningPathSlug:a,practiceSlug:o,versionName:s})=>w({chapterSlug:e,courseSlug:t,courseVersionName:r,from:n,learningPathSlug:a,page:"practice",slug:o,versionName:s}),A=(e,t)=>`/test-prep/${encodeURIComponent(e)}/${t?`?launch_source=${t}`:""}`,L={exit_to:"start_koji"},$=({chapterSlug:e,courseSlug:t,from:r,justCompletedContentSlugs:n,learningPathSlug:a,selectedLessonSlug:o})=>{let i=n&&n.length>0&&n.every(e=>!!e),l=e?`/courses/${t}/${e}/`:`/courses/${t}/`;return(0,s.updateQueryParams)(l,{from:r,from_llp:a||void 0,just_completed:i?n:void 0,lesson:o||void 0})},T=({courseSlug:e,versionName:t})=>(0,s.updateQueryParams)($({courseSlug:e,learningPathSlug:null}),{version_name:t}),k=({chapterSlug:e,courseSlug:t,courseVersionName:r,forceRuntime:n,from:a,learningPathSlug:o,lessonSlug:i,testPrepSlug:l,versionName:u})=>(0,s.updateQueryParams)((({chapterSlug:e,courseSlug:t,lessonSlug:r})=>`${$({courseSlug:t,learningPathSlug:null})}${e}/${r}/`)({chapterSlug:e,courseSlug:t,lessonSlug:i}),{course_version_name:r,from:a,from_llp:o,lessonRuntime:n,test_prep:l,version_name:u}),I=(e,{tab:t}={})=>(0,s.updateQueryParams)(`/authors/courses/${e}/`,{tab:t}),O=(e,t)=>`/authors/courses/${e}/${t}`;e.s(["APPLE_SUPPORT_SUBSCRIPTIONS_URL",0,"https://support.apple.com/en-us/HT202039/?newwindow=true","CHAT_URL",0,h,"CHILD_CREATED_PARAM",0,"child_created","CONTENT_ROUTER_PREPARE_UPLOAD_URL",0,v,"CONTENT_ROUTER_URL",0,b,"DOWNLOAD_APP_QR_URL",0,"https://brilliant.org/f/external/download-app","FAMILY_MANAGEMENT_SHOW_PAYWALL_PARAM",0,"show_paywall","GOOGLE_PLAY_STORE_URL",0,S,"GOOGLE_PLAY_SUBSCRIPTIONS_URL",0,"https://play.google.com/store/account/subscriptions/","IOS_APP_STORE_URL",0,R,"LEAGUES_QUERY_PARAM",0,"show_leagues","LEVEL_CHECK_JUMP_AHEAD_PARAM",0,i,"LEVEL_CHECK_REVIEW_ALL",0,l,"LOGGED_OUT_CONTENT_ROUTER_URL",0,y,"NARRATE_URL",0,f,"NUX_PATH_OVERVIEW_NARRATION_URL",0,_,"NUX_ROUTER_KOJI_PARSE_URL",0,P,"NUX_ROUTER_KOJI_PLAN_URL",0,U,"aboutUrl",0,"/about/","accountDeactivationUrl",0,"/settings/deactivate/","accountLoginUrl",0,"/account/login/","accountSettingsUrl",0,"/settings/account/","assessmentsUrl",0,"/assessments/","assignmentsUrl",0,"/assignments/","blogUrl",0,"https://blog.brilliant.org/","buildAccountSignupUrl",0,e=>`/account/signup/?signup=true&next=${encodeURIComponent(e)}`,"buildAllCanvasesUrl",0,({courseSlug:e}={})=>(0,s.updateQueryParams)("/authors/canvases",{course:e}),"buildAuthorCourseContextUrl",0,({courseSlug:e,courseVersionName:t})=>e?t?O(e,t):I(e):null,"buildAuthorCourseProbesUrl",0,()=>"/authors/course-sequences/probes/","buildAuthorCourseSequencesUrl",0,()=>"/authors/course-sequences/","buildAuthorCourseVersionsUrl",0,I,"buildAuthorLearningPathVersionsUrl",0,e=>`/authors/learning-paths/${e}/`,"buildAuthorLearningPathsUrl",0,()=>"/authors/learning-paths/","buildAuthorLessonsCatalogUrl",0,({search:e}={})=>(0,s.updateQueryParams)("/authors/lessons/",{search:e}),"buildAuthorPracticeSetsCatalogUrl",0,({search:e}={})=>(0,s.updateQueryParams)("/authors/practice-sets/browse/",{search:e}),"buildAuthorPracticeTestSpecUrl",0,e=>`/authors/practice-test-specs/${encodeURIComponent(e)}/`,"buildAuthorPracticeTestSpecsUrl",0,({create:e}={})=>(0,s.updateQueryParams)("/authors/practice-test-specs/",{create:e?"1":void 0}),"buildBugTriageUrl",0,({after:e,courseSlug:t})=>`https://retool.brilliant.org/rr/app/bug-triage?search=${encodeURIComponent(JSON.stringify({after:e,course:[t]}))}`,"buildBulkReviewUrl",0,({content:e,courseSlug:t,taskSlug:n})=>{let a=new URLSearchParams({taskSlug:n});return t&&a.set("course",t),e&&a.set(e.type===r.ContentType.PracticeSet?"practice":"lesson",e.slug),`/authors/bulk-review?${a}`},"buildContentReviewUrl",0,({taskSlug:e})=>{let t=new URLSearchParams({taskSlug:e});return`/authors/content-review?${t}`},"buildContentUrlFromLihpContentItem",0,(e,a)=>{switch(e.contentType){case r.ContentType.Lesson:return k({chapterSlug:e.chapterSlug,courseSlug:a,from:n.LearningExperience.LihpRecommendation,learningPathSlug:null,lessonSlug:e.contentSlug});case r.ContentType.PracticeSet:return w({chapterSlug:e.chapterSlug,courseSlug:a,from:n.LearningExperience.LihpRecommendation,learningPathSlug:null,page:e.practiceSetFlavor===r.PracticeSetFlavor.LevelCheckNode?"level-check":"practice",slug:e.contentSlug});default:{let r=e.contentType;return t.captureException(`Unhandled content type: ${r}`),$({courseSlug:a,learningPathSlug:null})}}},"buildCourseInfoAdminUrl",0,e=>`/nexus/admin/courses/courseinfo/${e}/change/`,"buildCoursePreviewUrl",0,T,"buildCourseUrl",0,$,"buildCourseVersionAdminUrl",0,e=>`/nexus/admin/courses/courseversion/${e}/change/`,"buildCreateLearningPathAdminUrl",0,()=>"/nexus/admin/categories/categoryinfo/add/","buildCreatorDashboardUrl",0,()=>"/creator","buildEditCourseVersion",0,O,"buildLearningPathInfoAdminUrl",0,e=>`/nexus/admin/categories/categoryinfo/${e}/change/`,"buildLearningPathVersionAdminUrl",0,e=>`/nexus/admin/categories/categoryversion/${e}/change/`,"buildLessonEditorUrl",0,({assetAlias:e,componentIndex:t,courseSlug:r,courseVersionName:n,lessonSlug:a,levelSlug:i,pageIndex:l,versionName:u})=>{let c;return void 0!==l&&void 0!==t?c=(0,o.formatLessonEditorSelection)({componentIndex:t,pageIndex:l}):void 0!==l&&(c=(0,o.formatLessonEditorSelection)({pageIndex:l})),(0,s.updateQueryParams)("/authors/lessons/edit/",{asset_alias:e,course_slug:r,course_version:n,lesson_slug:a,lesson_version:u,level_slug:i,selection:c})},"buildLessonInfoAdminUrl",0,e=>`/nexus/admin/courses/lessoninfo/${e}/change/`,"buildLessonPreviewUrl",0,C,"buildLessonScreenshotUrl",0,({lessonSlug:e,mode:t,problemId:r,versionName:n})=>`/staff/screenshots/lesson/${e}/${n}/${r}/${t}/`,"buildLessonUrl",0,k,"buildLevelCheckReviewAllUrl",0,e=>(0,s.updateQueryParams)(e,{[l]:!0}),"buildLevelCheckUrl",0,(e,{courseVersionName:t,from:r,isJumpAhead:n=!1})=>(0,s.updateQueryParams)(e,{course_version_name:t,from:r,[i]:!!n||void 0}),"buildLoginUrl",0,e=>`/login/?next=${encodeURIComponent(e)}`,"buildMultiStepPremiumUrl",0,({closeButtonType:e,closePath:t,context:r,isMultiStep:n,multiStepReferrer:a,skipMultiStepComparisonTable:o,...i})=>(0,s.updateQueryParams)("/subscribe/",{...e&&{close_button_type:e},close_path:t,context:r,is_multi_step:n,multi_step_referrer:a,skip_multi_step_comparison_table:o,...i}),"buildNuxWelcomeUrl",0,({ctaPersona:e,from:t,sem:r})=>(0,s.updateQueryParams)(m,{cta_persona:e,from:t,sem:r}),"buildPasswordResetUrl",0,e=>(0,s.updateQueryParams)("/password/reset/",e?{next:e}:{}),"buildPersonalizedPracticeUrl",0,({courseSlug:e,from:t,practiceSlug:r})=>{let n=`/courses/${e}/none/practice/${r}/`;return(0,s.updateQueryParams)(n,{from:t})},"buildPracticeScreenshotUrl",0,({mode:e,practiceSlug:t,questionIndex:r,versionName:n})=>`/staff/screenshots/practice/${t}/${n}/${r}/${e}/`,"buildPracticeSetAuthoringUrl",0,({courseSlug:e,courseVersionName:t,lessonSlug:r,lessonVersionName:n,levelSlug:a,practiceSetSlug:o,practiceSetVersion:i,problemIndex:l,terminalNodeType:u})=>(0,s.updateQueryParams)("/authors/practice-sets/",{course_slug:e,course_version:t,lesson_slug:r,lesson_version:n,level_slug:a,practice_set_slug:o,practice_set_version:i,problem_idx:l,terminal_node_type:u}),"buildPracticeSetUrl",0,(e,t)=>{let{host:r}=window.location,n=r.includes("localhost")?"http://":"https://",a=t?`?version=${t}`:"";return`${n}${r}/courses/none/none/practice/${e}${a}`},"buildPracticeTestUrl",0,(e,{courseVersionName:t,from:r,learningPathSlug:n})=>(0,s.updateQueryParams)(e,{course_version_name:t,from:r,from_llp:n}),"buildPracticeUrl",0,E,"buildPremiumSuccessUrl",0,({gift:e}={})=>{let t="/premium/success/";return e?(0,s.updateQueryParams)(t,{gift:e}):t},"buildPremiumUrl",0,({closePath:e,context:t,...r}={})=>(0,s.updateQueryParams)("/subscribe/",{close_path:e,context:t,...r}),"buildPreviewUrl",0,({forceRuntime:e,ignoreCompletion:t,lessonSlug:r,versionName:n})=>C({ignoreCompletion:t,lessonRuntime:e,lessonSlug:r,versionName:n}),"buildRedeemGiftSubscriptionUrl",0,({autoAccept:e,code:t,persona:r})=>(0,s.updateQueryParams)(`/accept-gift-subscription/${encodeURIComponent(t)}/`,{"auto-accept":e?"yes":void 0,persona:r}),"buildReviewedContentUrl",0,({kind:e,slug:t,versionName:r})=>{let n=r?.trim()||null;return"lesson"===e?k({chapterSlug:"none",courseSlug:"none",from:null,learningPathSlug:null,lessonSlug:t,versionName:n}):"practice"===e?E({chapterSlug:"none",courseSlug:"none",from:null,learningPathSlug:null,practiceSlug:t,versionName:n}):n?T({courseSlug:t,versionName:n}):$({courseSlug:t,learningPathSlug:null})},"buildScreenshotCanvasUrl",0,({canvasId:e})=>`/authors/canvases/${e}`,"buildScreenshotUrl",0,e=>{let{contentSlug:t,contentType:r,contentVersion:n,courseSlug:a,courseVersion:o,identifier:s,source:i}=e,l=`/staff/screenshots/course/${a}/${o}/${i}/${r}/${t}/${n}`;return"scenegraphs"===e.screenshotType?`${l}/scenegraphs/${s}/`:`${l}/${e.mode}/${e.screenshotType}/${s}/`},"buildSignupUrl",0,({skipNux:e,via:t,...r}={})=>(0,s.updateQueryParams)("/signup/",{...r,skip_nux:e||void 0,via:t}),"buildSinglePageLessonViewerUrl",0,({lessonSlug:e,versionName:t})=>(0,s.updateQueryParams)("/authors/single-page-lesson",{lesson_slug:e,version_name:t}),"buildSocialAuthUrl",0,(e,t,r)=>(0,s.updateQueryParams)(`/account/${e.toLowerCase()}/login/`,{intent:r,next:t}),"buildTestPrepIntakeUrl",0,({practiceSlug:e,testPrepSlug:t})=>`/test-prep/${encodeURIComponent(t)}/intake/${encodeURIComponent(e)}/`,"buildTestPrepPracticeUrl",0,({practiceSlug:e,testPrepSlug:t})=>`/test-prep/${encodeURIComponent(t)}/practice/${encodeURIComponent(e)}/`,"buildTestPrepReviewUrl",0,({clusterId:e,testPrepSlug:t})=>`/test-prep/${encodeURIComponent(t)}/review/${encodeURIComponent(e)}/`,"buildTestPrepUrl",0,A,"buildTriggerEndstateUrl",0,({contentUrl:e,demoConfig:t,endstateNodeIds:r})=>(0,s.updateQueryParams)(e,{blockId:9999,complete_all:!0,from:n.LearningExperience.IcpNode,skip_context:!0,trigger_endstate:r.join(","),...t?(0,a.progressPercentileDemoConfigToParams)(t):{}}),"buildUniViteContextUrl",0,({packageName:e,version:t})=>e&&t?`https://uni-vite.tailfcf7e.ts.net/${e}/${t}/Default`:null,"careersUrl",0,"/careers/","codingSkillsArticleUrl",0,"/coding-skills/","coursesUrl",0,"/courses","educatorsPrivacyUrl",0,"/educators/privacy/","educatorsUrl",0,"/educators/?from=brilliant","emailVerificationSuccessUrl",0,"/welcome/email-verification/success/","emailVerificationUrl",0,"/email/verify/","exitsToStartKoji",0,e=>e.exit_to===L.exit_to,"familyManagementUrl",0,p,"getAppDownloadUrl",0,e=>"apple"===e?R:"google"===e?S:"https://brilliant.org/download-app","getTestPrepReturnUrl",0,e=>"string"==typeof e.test_prep&&e.test_prep?A(e.test_prep,"return"):void 0,"giftPremiumUrl",0,"/gift-premium/","givePremiumMessageUrl",0,"/gift-premium/message","groupAddAdultUrl",0,"/settings/groups/add-adult/","groupAddChildUrl",0,"/settings/groups/add-child/","groupInviteProfileUrl",0,e=>`/settings/groups/invite/${e}/`,"groupManagementUrl",0,c,"groupMemberUrl",0,e=>`/settings/groups/member/${e}/`,"handCraftedMachineMadeBlogUrl",0,"https://blog.brilliant.org/hand-crafted-machine-made/","helpUrl",0,"/help/","homeUrl",0,"/home/","homeschoolUrl",0,"/start/homeschool/","isParentDashboardManagementEntry",0,e=>e.from===u.from,"isRedeemGiftSubscriptionUrl",0,e=>"string"==typeof e&&e.startsWith("/accept-gift-subscription/"),"kojiUrl",0,"/koji/","laterUrl",0,"/later/","loginUrl",0,"/login/","nuxRecommendationsUrl",0,"/welcome/recommendations/","nuxWelcomeUrl",0,m,"parentDashboardFamilyManagementUrl",0,d,"passwordResetCompleteUrl",0,"/password/reset/complete/","phoneUploadUrl",0,e=>`/phone-upload/#${e}`,"preferencesSettingsUrl",0,"/settings/preferences/","privacyPolicy20260209Url",0,"/privacy/02-09-2026/","privacyUrl",0,"/privacy/","rootUrl",0,"/","signupEmailVerificationUrl",0,"/signup/verification/","solvingEquationsBlogUrl",0,"https://blog.brilliant.org/solving-equations/","startKojiUrl",0,"/start/koji/","streakChargesFAQUrl",0,"https://brilliant.org/help/using-brilliant/what-is-a-streak-charge/","stripeUpgradeToFamilyProUrl",0,"/stripe-upgrade-to-family-pro/","subscriptionSettingsUrl",0,"/settings/subscription/","termsOfUseUrl",0,"/terms-of-use/","thinkingInCodeBlogUrl",0,"https://blog.brilliant.org/thinking-in-code/","tutorPreviewUrl",0,"/tutor-preview","viewedLeaguesPreviousWeekResults",0,"/api/v4/leagues/viewed_endstate/","viewedStreakAnimationApiUrl",0,"/api/v1/profile_card/streak-animation/","viewedStreakChargeApiUrl",0,"/api/v1/profile_card/viewed-streak-charge/","viewedWelcomeToLeaguesApiUrl",0,"/api/v4/leagues/welcome_to_leagues_dismissed/","withStartKojiExit",0,e=>(0,s.updateQueryParams)(e,L),"youUrl",0,"/you/"])}]);

//# debugId=ef84da9b-c13f-312a-0336-7e8fc8d69653