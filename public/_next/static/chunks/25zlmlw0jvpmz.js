;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="42cb125a-89a7-d096-6979-d3f5a6523614")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,912338,e=>{"use strict";var a=e.i(566806),t=e.i(130197),r=e.i(744735);e.i(622015);var o=e.i(252333);e.s(["CircleCheckIcon",0,({isChecked:e=!0,styles:i,...n})=>{let s=(0,t.useId)();return(0,a.jsxs)(r.Icon,{viewBox:"0 0 24 24",width:"24px",height:"25px",fill:"none",styles:o.css.raw({color:"green.500"},i),...n,children:[(0,a.jsx)("rect",{width:"24",height:"24",rx:"12",fill:"currentColor"}),e&&(0,a.jsx)("g",{clipPath:`url(#${s})`,children:(0,a.jsx)("path",{d:"M19.0001 8.20021L17.306 6.5061L10.106 13.7061L6.29421 9.89433L4.6001 11.5884L10.106 17.0943L19.0001 8.20021Z",fill:"white"})}),(0,a.jsx)("defs",{children:(0,a.jsx)("clipPath",{id:s,children:(0,a.jsx)("rect",{width:"14.4",height:"14.4",fill:"white",transform:"translate(4.7998 4.80005)"})})})]})}])},4312,e=>{"use strict";var a,t=e.i(566806),r=e.i(130197),o=e.i(61739),i=e.i(506583),n=e.i(425594),s=e.i(383681),l=e.i(743043);e.i(135548);var d=e.i(77511),c=e.i(960176),u=e.i(882237),y=e.i(388970),p=e.i(837516),m=e.i(888967),b=e.i(870321),k=e.i(750350),g=e.i(303919),_=e.i(174464);e.i(622015);var f=e.i(252333),h=e.i(536622),w=e.i(733373),x=e.i(776636),v=e.i(180462),L=e.i(849963),M=e.i(925909),S=e.i(792493);let C=L.VIEW_MODELS.reviewMistakesVm.properties;var E=((a={}).KojiSpeech="KojiSpeech",a.SafeExit="safeExit",a.ExitAll="exit-all",a),P=e.i(266579);let j=f.css.raw({bg:"bg.primary",flexGrow:1,maxH:"852px",minH:0,my:"auto",overflowY:"auto",pt:{base:"[50px]",lg:"0"},w:"full"}),T=f.css.raw({flexShrink:0}),I=f.css.raw({alignItems:"center",flexGrow:1,justifyContent:"center",px:"4"}),R=f.css.raw({gap:"3"}),q=f.css.raw({color:"text.primary",textAlign:"center",textStyle:{base:"heading.md",md:"heading.xl"}}),A=f.css.raw({w:"full"}),N=f.css.raw({maxW:{base:"auto",lg:"392px"},w:"full"});e.s(["GamerKojiCheckResultsInterstitial",0,function({isReviewLoading:e,llpColorScheme:a,onContinue:F,onReview:V,playNarration:D=!0,score:O}){let K,B,[z,G]=(0,r.useState)(!1),H=(0,h.useResolvedColorMode)(),{event:$,isReady:Q,RiveComponent:U,setters:W}=(({autoPlayEnter:e=!0,color:a,correctNum:t,isDarkMode:o=!1,totalNum:i,...n})=>{let{rive:s,RiveComponent:l}=(0,x.useRiveObservable)({artboard:L.ARTBOARDS.mainReviewMistakes,autoplay:!1,src:v.lcrKojiTransitionHref,stateMachines:L.STATE_MACHINES.reviewMistakes,...n},{fitCanvasToArtboardHeight:!0}),d=(0,w.useViewModel)(s,{name:L.VIEW_MODELS.reviewMistakesVm.name}),c=(0,w.useViewModelInstance)(d,{rive:s,useDefault:!0}),{value:u}=(0,w.useViewModelInstanceString)(C.string.events,c),y=(0,S.useStableVmNumber)(C.number.color,c),p=(0,S.useStableVmNumber)(C.number.correctNum,c),m=(0,S.useStableVmBoolean)(C.boolean.darkMode,c),b=(0,S.useStableVmNumber)(C.number.glowSolidIntentsity,c),k=(0,S.useStableVmBoolean)(C.boolean.isTalking,c),g=(0,S.useStableVmNumber)(C.number.totalNum,c),_=(0,r.useMemo)(()=>({setColor:y,setCorrectNum:p,setDarkmode:m,setGlowIntensity:b,setTotalNum:g,startTalking:()=>k(!0),stopTalking:()=>k(!1)}),[y,p,m,b,g,k]),f=(0,S.useStableVmTrigger)(C.trigger.playAnimation,c),h=(0,S.useStableVmTrigger)(C.trigger.exitAnimation,c),E=(0,r.useMemo)(()=>({exit:()=>(0,M.safeTrigger)(h),play:()=>(0,M.safeTrigger)(f)}),[f,h]),P=!!(c&&s),[j,T]=(0,r.useState)("not-ready");return(0,r.useEffect)(()=>{"not-ready"===j&&P&&(y(a),m(o),p(t),g(i),T("initial-values-set"))},[a,t,o,P,j,y,p,m,g,i]),(0,r.useEffect)(()=>{"initial-values-set"===j&&P&&s&&!s.isPlaying&&(s.play(),T("playing"),e&&f())},[e,P,f,s,j]),(0,r.useEffect)(()=>{"playing"===j&&(y(a),m(o),p(t),g(i))},[a,t,o,j,y,p,m,g,i]),{event:u,isReady:!!s?.isPlaying&&"playing"===j,rive:s,RiveComponent:l,setters:_,triggers:E}})({autoPlayEnter:!0,color:(0,P.learningPathColorSchemeToRiveColorInput)(a),correctNum:O.correct,isDarkMode:"dark"===H,totalNum:O.total,onLoadError:e=>{G(!0),n.captureMessage(`GamerKojiCheckResultsInterstitial Rive failed to load, ${e.data?.toString()}`,{})}});(0,_.useKojiAudioGlow)({setGlowIntensity:W.setGlowIntensity,startTalking:W.startTalking,stopTalking:W.stopTalking});let Y=(K=(0,i.useIntl)(),(B=O.total>0?O.correct/O.total:0)<.5?K.formatMessage({defaultMessage:"That was tricky!",id:"47DvCe"}):B<=.6?K.formatMessage({defaultMessage:"Keep it up!",id:"7ouKTk"}):K.formatMessage({defaultMessage:"So close!",id:"7Lav3Z"})),[J,X]=(0,r.useState)(!1);(0,r.useEffect)(()=>{$===E.KojiSpeech&&X(!0)},[$]),(0,r.useEffect)(()=>{if(!Q||J)return;let e=setTimeout(()=>X(!0),2e3);return()=>clearTimeout(e)},[Q,J]);let{play:Z}=(0,m.useInterstitialNarration)(b.NarrationState.InterstitialCheckResults),ee=(0,r.useRef)(!1);(0,r.useEffect)(()=>{!ee.current&&D&&J&&!z&&(ee.current=!0,Z())},[J,Z,z,D]);let{stop:ea}=(0,g.useAudioActions)();return(0,r.useEffect)(()=>()=>ea({stoppedBy:"exit_gamer_koji_check_results"}),[ea]),(0,t.jsxs)(y.VStack,{styles:j,children:[(0,t.jsx)(d.Box,{styles:T,children:(0,t.jsx)(c.Center,{children:(0,t.jsx)(k.RiveContainer,{styles:f.css.raw({aspectRatio:"1 / 1",maxH:"clamp(240px, 50vh, 420px)",p:"0",w:"auto"}),children:(0,t.jsx)(U,{style:{display:"flex",flexDirection:"column",justifyContent:"center"}})})})}),(0,t.jsx)(u.Flex,{styles:I,children:(0,t.jsx)(l.Heading,{as:"h1",styles:q,children:Y})}),(0,t.jsx)(p.ActionButtonContainer,{isGamerKojiEnabled:!0,styles:f.css.raw({pt:"0"}),children:(0,t.jsxs)(y.VStack,{styles:[A,R],children:[(0,t.jsx)(s.Button3D,{colorPalette:"default",isLoading:e,onClick:V,styles:N,variant:"primary",children:(0,t.jsx)(o.FormattedMessage,{defaultMessage:"Review with Koji",id:"pNTZom"})}),(0,t.jsx)(s.Button3D,{colorPalette:"outline",disabled:e,onClick:F,styles:N,variant:"secondary",children:(0,t.jsx)(o.FormattedMessage,{defaultMessage:"Skip review",id:"C60mJi"})})]})})]})}],4312)},141273,e=>{"use strict";var a=e.i(130197),t=e.i(891668),r=e.i(782209);let o=(0,t.default)(()=>e.A(409937).then(e=>e.Practice),{loadableGenerated:{modules:[71010]},ssr:!1});async function i(){try{return(await e.A(182618)).Practice}catch(e){return e instanceof Error?(0,r.castToDynamicComponentLoadError)(e):new r.DynamicComponentLoadError("Practice")}}e.s(["Practice",0,o,"usePrefetchPracticeComponent",0,function({skip:e}){(0,a.useEffect)(()=>{e||i()},[e])}])},855568,e=>{"use strict";var a=e.i(566806),t=e.i(130197);e.i(135548);var r=e.i(882237),o=e.i(759676),i=e.i(756227),n=e.i(555474),s=e.i(799553),l=e.i(256257);e.i(622015);var d=e.i(252333),c=e.i(452102);let u=d.css.raw({bg:"bg.primary",display:"flex",flex:1,flexDirection:"column",minHeight:0,pl:"var(--safe-area-content-inset-left)",pr:"var(--safe-area-content-inset-right)",width:"full",'&[data-gamer="false"]':{overflow:"hidden","&[data-border]":{lg:{borderRadius:"xl",transform:"translate(0)"}},"&[data-dark-background]":{bg:"special.tutor.bg"},"&[data-fade]":{"& > *":{opacity:0}}},'&[data-gamer="true"]':{"&[data-fade]":{"& > *:not([data-navbar])":{opacity:0}}}}),y=(0,t.forwardRef)((e,t)=>(0,a.jsx)(n.EvaluationBorderedContainer,{ref:t,styles:s.transitionOverlayStyles,isGamerStyled:!0,evaluation:void 0}));y.displayName="TransitionOverlay",e.s(["InnerLessonContainer",0,function({children:e,useDarkBackground:t,wasLessonAlreadyCompleted:r,withBorder:o,withFade:i}){return(0,a.jsx)("div",{className:(0,d.css)(u,s.collapseSpringAnimationProperties,s.trainerSpringAnimationProperties),"data-border":o||void 0,"data-dark-background":t||void 0,"data-fade":i||void 0,"data-gamer":!r,children:e})},"OuterLessonContainer",0,function({children:e,wasLessonAlreadyCompleted:t,withBackground:n,withBorder:d}){let u=(0,o.useKojiContinuityStore)(o.selectIsOnChatRailJourney,!1);return(0,a.jsx)(r.Flex,{id:l.LESSON_OUTER_CONTAINER_ID,styles:[s.outerLessonContainerStyles,i.touchNoTextSelectionStyles],"data-with-background":n||void 0,"data-with-border":d||void 0,"data-gamer":!t,"data-outer-container":!0,style:{"--content-navbar-desktop-height":u?"96px":"64px","--content-tutor-width-2xl":"405px","--content-tutor-width-lg":"303px","--content-tutor-width-xl":"369px",height:(0,c.fullViewportHeight)()},children:e})},"TransitionOverlay",0,y])},950159,339792,e=>{"use strict";var a=e.i(566806),t=e.i(130197),r=e.i(891668),o=e.i(185322),i=e.i(965583),n=e.i(4312),s=e.i(855568),l=e.i(141273),d=e.i(129228),c=e.i(909374),u=e.i(561765);e.i(305826);var y=e.i(430815),p=e.i(613415);function m({fadeInContent:e,onProgressChange:r,onRetryComplete:o,practiceSet:n}){let{chapterSlug:s,course:b,courseSlug:k,lesson:g,lessonSlug:_}=(0,d.useLessonPagePropsContext)(),{showStaffFeatures:f}=(0,u.useShowStaffFeatures)(),{error:h,isLoading:w,result:x}=(0,p.useCompiledPractice)({cdnUrl:n.cdnUrl??void 0});(0,l.usePrefetchPracticeComponent)({skip:w});let v=(0,t.useCallback)((e,a)=>{o(e,n.questions.length,a)},[o,n.questions.length]);return h?(0,a.jsx)(c.PracticeError,{error:h.error,isStaff:f}):w||!x?(0,a.jsx)(i.ContentLoading,{variant:"practice"}):(0,a.jsx)(l.Practice,{addHorizontalSafeAreaInsets:!1,practiceSet:n,lcrLessonSlug:_,chapterSlug:s,contentCourse:g.contentCourse??void 0,course:b??void 0,courseSlug:k,compileInfo:x,interactivesManifest:x.interactivesManifest,compiledJs:x.compiledJs,defaultShowStaffTooling:f,fadeInContent:e,hideExplanation:!0,fillContainer:!0,onCheckResults:v,onProgressChange:r,learningExperience:y.LearningExperience.PostReviewSkillCheck,includeMathliveKeyboardOverridesStyles:!1,hideNavbar:!0})}var b=e.i(61739),k=e.i(425594),g=e.i(383681);e.i(862996);var _=e.i(463866);e.i(135548);var f=e.i(960176),h=e.i(882237),w=e.i(388970),x=e.i(837516),v=e.i(912338),L=e.i(555474),M=e.i(888967),S=e.i(412130),C=e.i(870321),E=e.i(303919),P=e.i(174464);e.i(622015);var j=e.i(252333),T=e.i(536622),I=e.i(197678),R=e.i(180462),q=e.i(304841),A=e.i(147657),N=e.i(266579);let F=j.css.raw({display:"flex",flexDir:"column",flexGrow:1,h:"full",w:"full"});function V({hasNextPracticeSet:e,llpColorScheme:r,onClose:o,onContinue:i,onSkip:n,stepEvaluations:s,stepProgress:l=0}){let[d,c]=(0,t.useState)(null),u=(0,T.useResolvedColorMode)(),y=(0,N.learningPathColorSchemeToRiveColorInput)(r),{playActionSound:p}=(0,I.useSoundPlayer)(),[m,D]=(0,t.useState)(!1),[O,K]=(0,t.useState)(!1),{riveFile:B,status:z}=(0,A.useRiveFileSafe)({src:R.lcrKojiTransitionHref}),{event:G,rive:H,RiveComponent:$,setters:Q,triggers:U}=(0,q.useLcrTransitionRive)({color:y,isDarkMode:"dark"===u,riveFile:B,onLoadError:e=>{let a=e.data?.toString();D(!0),k.captureMessage(`ReviewEndInterstitial Rive animation failed to load, ${a}`,{})}});(0,t.useEffect)(()=>{"failed"!==z||m||(D(!0),k.captureMessage("ReviewEndInterstitial Rive file failed to preload",{}))},[z,m]),(0,P.useKojiAudioGlow)({setGlowIntensity:Q.setGlowIntensity,startTalking:Q.startTalking,stopTalking:Q.stopTalking});let[W,Y]=(0,t.useState)(!1);(0,t.useEffect)(()=>{H?.isPlaying&&!W&&Y(!0)},[H?.isPlaying,W]);let[J,X]=(0,t.useState)(!1),[Z,ee]=(0,t.useState)(null),ea=e=>{(c(e),p("continue"),m)?("continue"===e?i:n)():ee(e)};(0,t.useEffect)(()=>{m&&Z&&("continue"===Z?i:n)()},[m,Z,i,n]);let[et,er]=(0,t.useState)(!1);(0,t.useEffect)(()=>{G===q.Event.SafeExit&&er(!0)},[G]),(0,t.useEffect)(()=>{if(!W||!Z||et)return;let e=setTimeout(()=>er(!0),2e3);return()=>clearTimeout(e)},[W,et,Z]);let[eo,ei]=(0,t.useState)(!1);(0,t.useEffect)(()=>{!eo&&H&&Z&&et&&(U.exit(),ei(!0))},[eo,et,Z,H,U]),(0,t.useEffect)(()=>{if(!eo)return;let e=setTimeout(()=>X(!0),2e3);return()=>clearTimeout(e)},[eo]),(0,t.useEffect)(()=>{G===q.Event.ExitAll&&X(!0)},[G]),(0,t.useEffect)(()=>{J&&("continue"===Z?i:n)()},[Z,i,n,J]);let en=null!=d,es=e?"continue":"skip",{play:el}=(0,M.useInterstitialNarration)(C.NarrationState.InterstitialReviewRetry);(0,t.useEffect)(()=>{G===q.Event.KojiSpeech&&K(!0)},[G]),(0,t.useEffect)(()=>{m&&K(!0)},[m]),(0,t.useEffect)(()=>{if(!W||O)return;let e=setTimeout(()=>K(!0),2e3);return()=>clearTimeout(e)},[W,O]);let ed=(0,t.useRef)(!1);(0,t.useEffect)(()=>{!ed.current&&e&&O&&(ed.current=!0,el())},[e,O,el]);let{stop:ec}=(0,E.useAudioActions)();(0,t.useEffect)(()=>()=>ec({stoppedBy:"exit_review_end_interstitial"}),[ec]);let eu=e?(0,a.jsx)(b.FormattedMessage,{defaultMessage:"Retry skill check",id:"om5iEq"}):(0,a.jsx)(b.FormattedMessage,{defaultMessage:"Continue",id:"acrOoz"});return(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(S.InContentNavbar,{hideLeftButton:!0,hideXpCounter:!0,hideStreakButton:!0,onClose:o,showProgress:!0,shouldUpdateStreak:!1,hideProgressBar:!s?.length,stepEvaluations:s,stepProgress:l,steps:s?.length}),(0,a.jsxs)(L.EvaluationBorderedContainer,{evaluation:void 0,isGamerStyled:!0,styles:F,children:[(0,a.jsx)(f.Center,{styles:j.css.raw({flex:"1",minH:"0",px:"5",w:"full"}),children:m?(0,a.jsxs)(w.VStack,{styles:j.css.raw({gap:"3"}),children:[(0,a.jsx)(v.CircleCheckIcon,{styles:j.css.raw({boxSize:"12",color:"blue.500"}),isChecked:!0}),(0,a.jsx)(_.P,{styles:j.css.raw({color:"text.primary",textStyle:"heading.lg"}),children:(0,a.jsx)(b.FormattedMessage,{defaultMessage:"Skill check",id:"jCZkv1"})})]}):(0,a.jsx)(h.Flex,{styles:j.css.raw({h:"360px",w:"360px"}),children:(0,a.jsx)($,{})})}),(0,a.jsx)(x.ActionButtonContainer,{isGamerKojiEnabled:!0,children:(0,a.jsxs)(w.VStack,{styles:j.css.raw({gap:"3",maxW:{base:"auto",lg:"392px"},w:"full"}),children:[(0,a.jsx)(g.Button3D,{disabled:en&&d!==es,isLoading:d===es,loadingText:eu,onClick:()=>ea(es),variant:"primary",colorPalette:"default",styles:j.css.raw({w:"full"}),children:eu}),e?(0,a.jsx)(g.Button3D,{disabled:en&&"skip"!==d,isLoading:"skip"===d,loadingText:(0,a.jsx)(b.FormattedMessage,{defaultMessage:"Skip retry",id:"Sc5LcR"}),onClick:()=>ea("skip"),variant:"secondary",colorPalette:"outline",styles:j.css.raw({w:"full"}),children:(0,a.jsx)(b.FormattedMessage,{defaultMessage:"Skip retry",id:"Sc5LcR"})}):null]})})]})]})}e.i(692922);var D=e.i(810850);function O(e){return Object.values(e).flatMap((e,a)=>"correct"===e?[]:[a])}e.s(["getMissedProblemIndices",0,O,"getSessionResults",0,function(e,a){return Object.fromEntries(e.map(({slug:e})=>{let t=a[e];return t?.skipped?[e,"skipped"]:[e,t?.evaluation==="correct"?"correct":"incorrect"]}))},"getSubmissionResult",0,function(e){switch(e.tag){case"MarkCorrect":return"correct";case"MarkIncorrect":case"MarkIncorrectLastTry":case"ShowEphemeralHint":return"incorrect";case"MarkInvalid":return"invalid";default:return null}},"usesSessionFeedback",0,function(e,a){return a&&(e===y.PracticeSetFlavor.LessonNode||e===y.PracticeSetFlavor.Personalized||e===y.PracticeSetFlavor.WarmUp||"AD_HOC"===e)}],339792);var K=e.i(825881),B=e.i(382667),z=e.i(710339),G=e.i(956561),H=e.i(369124),$=e.i(437256),Q=e.i(893125);e.i(531384);var U=e.i(471001);e.i(893033),e.i(955992);let W={},Y=$.gql`
    query GetNextCheckPracticeSet($lessonSlug: String!, $excludePracticeSetSlug: String!, $locale: LocaleCode) {
  nextCheckPracticeSet(
    lessonSlug: $lessonSlug
    excludePracticeSetSlug: $excludePracticeSetSlug
  ) {
    ...PracticeSetParts
  }
}
    ${Q.PracticeSetPartsFragmentDoc}`;var J=e.i(20319),X=e.i(967069),Z=e.i(111147);let ee=(0,r.default)(()=>e.A(98214).then(e=>e.ReviewLesson),{loadableGenerated:{modules:[145948]},ssr:!1}),ea={display:"flex",flex:"1 1 0%",flexDirection:"column",minHeight:0};function et({children:e,standalone:t}){return t?(0,a.jsx)(s.OuterLessonContainer,{withBackground:!0,withBorder:!0,wasLessonAlreadyCompleted:!1,children:(0,a.jsx)(s.InnerLessonContainer,{withBorder:!0,withFade:!1,useDarkBackground:!1,wasLessonAlreadyCompleted:!1,children:e})}):e}function er({allowRetry:r=!0,checkPracticeSetSlug:s,checkResults:l,children:c,completeSessionRef:u,lessonSlug:y,llpColorScheme:p,onClose:b,onProgressChange:k,proceedToEndstate:g,proceedToRetry:_,proceedToReviewEnd:f,proceedToReviewLesson:h,score:w,step:x}){let v,L=(0,t.useContext)(H.InContentEndstateContext),M=(0,X.parseLocaleParamOrNull)((0,o.useRouter)().query.locale),{chapterSlug:S,courseSlug:C,lessonSlug:E,lessonVersionName:P}=(0,d.useLessonPagePropsContext)(),j=(0,K.useTutorCourseVersionName)(),[T,I]=(0,t.useState)(null),[R]=(0,J.useGetReviewLessonLazyQuery)({fetchPolicy:"no-cache"}),[q,{data:A,loading:N}]=(v={...W,...void 0},U.useLazyQuery(Y,v)),[F,$]=(0,t.useState)(!1),[Q,eo]=(0,t.useState)(!1),ei=(0,t.useMemo)(()=>{let e=A?.nextCheckPracticeSet?.questions.length;return e?Array.from({length:e}).fill("unsubmitted"):void 0},[A]),en=(0,t.useMemo)(()=>T?{...T.content,__typename:"LessonContent"}:null,[T]);(0,t.useEffect)(()=>{("review-lesson"===x||"review-end"===x)&&!F&&($(!0),r&&s&&q({variables:{excludePracticeSetSlug:s,lessonSlug:y,locale:M}}))},[x,F,q,y,s,M,r]),(0,t.useEffect)(()=>{"results"===x&&e.A(120739)},[x]);let es=(0,t.useCallback)(()=>{let e=A?.nextCheckPracticeSet?.questions.length;null!=e&&k(a=>{a.currentProblem=1,a.problemCount=e,a.evaluations=Array.from({length:e},()=>"unsubmitted")}),_()},[A,k,_]),el=F&&!N&&!!A?.nextCheckPracticeSet,ed=(0,t.useCallback)(()=>{g();let e=u.current;u.current=null,e?e():L.showEndstate()},[g,L,u]),ec=(0,t.useCallback)(()=>{if("native"!==(0,z.getEndstateExperience)())return;let e=u.current;u.current=null,e?.()},[u]),eu=(0,t.useCallback)((e,a,t)=>{if(L.optimisticEndstateQueryKey){let t=Object.values(e).filter(e=>"correct"===e).length;(0,G.updateOptimisticEndstateCheckSetScore)(L.optimisticEndstateQueryKey,{correct:t,total:a});let r=(w?.correct??0)*Z.PRACTICE_XP_PER_CORRECT;(0,G.addToOptimisticEndstateTotalPracticeXp)(L.optimisticEndstateQueryKey,r)}let r=u.current??t;u.current=null,g(),r()},[u,L,g,w]),ey=(0,t.useMemo)(()=>l?O(l):null,[l]),ep=(0,t.useMemo)(()=>new Set(en?.pages.flatMap((e,a)=>l&&ey&&"skipped"===Object.values(l)[ey[a]]?e.components.flatMap(e=>"LessonProblem"===e.__typename?[e.solvable.name]:[]):[])??[]),[l,ey,en]),em=(0,t.useCallback)(async()=>{if(l&&s&&ey?.length){eo(!0);try{let e=await R({variables:{locale:M,practiceSetSlug:s,problemIndices:ey,tutorAccessContext:{chapterSlug:S,courseSlug:C,courseVersionName:j,parentLessonSlug:E,parentLessonVersionName:P}}}),a=e.data?.reviewLesson;if(e.error||!a||"ReviewLesson"!==a.__typename){I(null),ed();return}I(a),h()}catch{ed()}finally{eo(!1)}}},[S,s,l,C,j,R,ed,M,E,P,h,ey]);if("review-lesson"===x)return T&&en&&s&&null!=ey?(0,a.jsx)(et,{standalone:!E,children:(0,a.jsx)(B.SourceLocaleToggle,{translationCatalogRef:T.inlineTranslationCatalog??null,children:(0,a.jsx)(ee,{slug:T.slug,versionName:T.versionName,content:en,onReviewComplete:r?f:ed,onReviewExit:ec,practiceSetSlug:s,practiceSetVersionName:T.practiceSetVersionName,problemIndices:ey,reviewSetId:T.reviewSetId,tutorAccessStatus:T.tutorInteractionAccess.status,tutorSetting:"check_set_review",skippedProblemNames:ep})})}):null;if("results"===x&&w)return(0,a.jsx)(et,{standalone:!E,children:(0,a.jsx)(n.GamerKojiCheckResultsInterstitial,{isReviewLoading:Q,playNarration:!!E,llpColorScheme:p,onContinue:ed,onReview:em,score:w})});if("review-end"===x||"retry"===x){if(N||!F)return(0,a.jsx)(i.ContentLoading,{variant:"practice"});let e=A?.nextCheckPracticeSet,t="retry"===x;return(0,a.jsxs)(a.Fragment,{children:[t?null:(0,a.jsx)(V,{hasNextPracticeSet:el,llpColorScheme:p,onClose:b,onContinue:es,onSkip:ed,stepEvaluations:ei,stepProgress:0}),e?(0,a.jsx)("div",{style:t?ea:(0,D.hiddenContainerStyles)({isVisible:!1}),children:(0,a.jsx)(m,{fadeInContent:t,onProgressChange:k,onRetryComplete:eu,practiceSet:e})}):null]})}return"complete"===x?null:c}let eo={checkResults:null,score:null,step:"checking"};e.s(["useCheckSetFlow",0,function({allowRetry:e=!0,checkPracticeSetSlug:r,enabled:o,lessonSlug:i,llpColorScheme:n,onClose:s,onProgressChange:l,problemCount:d,reviewComplete:c}){let[u,y]=(0,t.useState)(()=>c?{...eo,step:"review-end"}:eo),p=(0,t.useContext)(H.InContentEndstateContext),m=(0,t.useRef)(null),b=(0,t.useCallback)(()=>{y(e=>({...e,step:"retry"}))},[]),k=(0,t.useCallback)(()=>{y(e=>({...e,step:"review-lesson"}))},[]),g=(0,t.useCallback)(()=>{y(e=>({...e,step:"review-end"}))},[]),_=(0,t.useCallback)(()=>{y(e=>({...e,step:"complete"}))},[]),f=(0,t.useCallback)((e,a)=>{m.current=a;let t=Object.values(e).filter(e=>"correct"===e).length,r={correct:t,total:d};p.optimisticEndstateQueryKey&&(0,G.updateOptimisticEndstateCheckSetScore)(p.optimisticEndstateQueryKey,r),t===d?(m.current=null,_(),a()):y({checkResults:e,score:r,step:"results"})},[p.optimisticEndstateQueryKey,d,_]),h=(0,t.useCallback)(t=>o?(0,a.jsx)(er,{checkPracticeSetSlug:r,checkResults:u.checkResults,completeSessionRef:m,allowRetry:e,lessonSlug:i,llpColorScheme:n,onClose:s,onProgressChange:l,proceedToEndstate:_,proceedToRetry:b,proceedToReviewLesson:k,proceedToReviewEnd:g,score:u.score,step:u.step,children:t}):t,[r,e,o,u.checkResults,u.score,u.step,i,n,s,l,_,b,k,g]);return{isActive:o,isResultsInterstitialActive:o&&"results"===u.step,isReviewEndInterstitialActive:o&&"review-end"===u.step,isReviewLessonActive:o&&"review-lesson"===u.step,onCheckResults:o?f:void 0,wrapCheckPhase:h}}],950159)},843564,e=>{"use strict";var a=e.i(566806),t=e.i(61739);e.i(862996);var r=e.i(743043),o=e.i(463866);e.i(135548);var i=e.i(960176),n=e.i(388970);e.i(622015);var s=e.i(252333);let l=s.css.raw({minHeight:"100dvh",paddingX:"6"}),d=s.css.raw({gap:"3",maxWidth:"360px"}),c=s.css.raw({color:"text.primary",textAlign:"center",textStyle:"heading.lg"}),u=s.css.raw({color:"text.secondary",textAlign:"center",textStyle:"body.base"});e.s(["EmptyDraftContent",0,function(){return(0,a.jsx)(i.Center,{styles:l,children:(0,a.jsxs)(n.VStack,{styles:d,children:[(0,a.jsx)(r.Heading,{as:"h1",styles:c,children:(0,a.jsx)(t.FormattedMessage,{defaultMessage:"This draft is empty",id:"L0YNvJ"})}),(0,a.jsx)(o.P,{styles:u,children:(0,a.jsx)(t.FormattedMessage,{defaultMessage:"Add content to preview it here.",id:"LIuv5f"})})]})})}])},916907,e=>{"use strict";var a=e.i(566806),t=e.i(130197),r=e.i(627902),o=e.i(311284);e.s(["SettingsProvider",0,({children:e})=>{let{hydrated:{isDesktop:i,isLoading:n}}=(0,o.useViewport)(),s=(0,t.useRef)(!1),l=(0,t.useRef)(null);return l.current||(l.current=(0,r.createSettingsStore)(!!i||(0,r.getPersistedCollapsed)())),(0,t.useEffect)(()=>{!l.current||s.current||n||null===i||(i&&l.current.getState().closeTrainer(),s.current=!0)},[i,i,n]),(0,a.jsx)(r.SettingsStoreContext.Provider,{value:l.current,children:e})}])},382667,787464,e=>{"use strict";var a=e.i(566806),t=e.i(130197),r=e.i(425594),o=e.i(681677),i=e.i(517001);let n=o.z.record(o.z.string(),o.z.string()),s="Translation catalog response did not match the expected shape";function l(e){let a=n.safeParse(e);return a.success?a.data:null}function d({children:e,onCatalogResolved:o,translationCatalogRef:n}){let c=n?.catalogHash??null,u=n&&"url"in n?n.url:null,y=n&&"catalog"in n?n.catalog:null,p=(0,t.useRef)(null),m=(0,t.useRef)(o);m.current=o;let[b,k]=(0,t.useState)(null),g=(0,t.useCallback)(e=>{k(e),m.current?.(e)},[]);return(0,t.useEffect)(()=>{if(null!==y){if(p.current===c)return;let e=l(y);if(null===e){(0,r.captureException)(Error(s)),p.current=null,g({});return}p.current=c,g(e);return}if(null===u){p.current=null,g({});return}if(p.current===c)return;let e=new AbortController;return p.current=null,g(null),fetch(u,{signal:e.signal}).then(async a=>{if(e.signal.aborted)return;if(!a.ok)return void g({});let t=await a.json().catch(()=>null);if(e.signal.aborted)return;let o=l(t);if(null===o){(0,r.captureException)(Error(s)),g({});return}p.current=c,g(o)}).catch(()=>{e.signal.aborted||g({})}),()=>e.abort()},[c,u,y,g]),(0,a.jsx)(i.TranslationCatalogProvider,{catalog:b,children:e})}e.s(["TranslationCatalogLoader",0,d],787464);var c=e.i(990409),u=e.i(988020);let y=(0,t.createContext)(null);function p(){return(0,t.useContext)(y)}e.s(["SourceLocaleToggle",0,function({children:e,onCatalogResolved:r,translationCatalogRef:o}){let i=(0,t.useContext)(y),n=null!==i,s=null!=o,[l,c]=(0,t.useState)(!1),[u,p]=(0,t.useState)(0),m=o?.catalogHash??null,[b,k]=(0,t.useState)(m);b!==m&&(k(m),c(!1));let g=i?.registerTranslation;(0,t.useEffect)(()=>{if(n&&s&&g)return g()},[n,s,g]);let _=(0,t.useCallback)(()=>(p(e=>e+1),()=>p(e=>e-1)),[]),f=s||u>0,h=(0,t.useMemo)(()=>({hasTranslation:f,registerTranslation:_,setViewingSource:c,viewingSource:l}),[f,_,l]),w=(n?i.viewingSource:l)?null:o,x=(0,a.jsx)(d,{onCatalogResolved:r,translationCatalogRef:w,children:e});return n?x:(0,a.jsx)(y.Provider,{value:h,children:x})},"useSourceLocaleToggle",0,p,"useSourceLocaleToggleShortcut",0,function(e){let a=p(),r=e&&(a?.hasTranslation??!1);(0,t.useEffect)(()=>{if(r&&a)return document.addEventListener("keydown",e,!0),()=>document.removeEventListener("keydown",e,!0);function e(e){(0,c.primaryModifier)(e)&&e.shiftKey&&e.code===u.KEY_E_CODE&&a&&(e.preventDefault(),a.setViewingSource(!a.viewingSource))}},[r,a])}],382667)},414377,e=>{"use strict";var a=e.i(437256);let t=a.gql`
    fragment LessonContentFields on LessonContent {
  glossary {
    term
    label
    definition
  }
  pages {
    components {
      __typename
      ... on LessonText {
        text
        type
      }
      ... on LessonImage {
        caption
        forceLightMode
        width
        alt
        type
        url
      }
      ... on LessonVideo {
        forceLightMode
        poster
        behavior
        type
        url
      }
      ... on LessonProblem {
        difficulty
        explanation {
          __typename
          ... on LessonExplanationSteps {
            content {
              __typename
              ... on LessonText {
                text
                type
              }
              ... on LessonImage {
                caption
                forceLightMode
                width
                alt
                type
                url
              }
              ... on LessonVideo {
                forceLightMode
                poster
                behavior
                type
                url
              }
              ... on LessonTable {
                border
                rows
                type
              }
              ... on LessonInteractive {
                asset {
                  forceLightMode
                  name
                }
                type
              }
            }
            type
          }
          ... on LessonExplanationAsset {
            asset {
              forceLightMode
              name
            }
            type
          }
        }
        name
        prompt {
          __typename
          ... on LessonText {
            text
            type
          }
          ... on LessonImage {
            caption
            forceLightMode
            width
            alt
            type
            url
          }
          ... on LessonVideo {
            forceLightMode
            poster
            behavior
            type
            url
          }
          ... on LessonTable {
            border
            rows
            type
          }
          ... on LessonInteractive {
            asset {
              forceLightMode
              name
            }
            type
          }
        }
        solvable {
          forceLightMode
          name
        }
        type
      }
      ... on LessonInteractive {
        asset {
          forceLightMode
          name
        }
        type
      }
      ... on LessonChoice {
        choices {
          label
          response
        }
        type
      }
      ... on LessonConceptBox {
        contents {
          __typename
          ... on LessonText {
            text
            type
          }
          ... on LessonInteractive {
            asset {
              forceLightMode
              name
            }
            type
          }
        }
        icon {
          alt
          url
        }
        type
      }
      ... on LessonTable {
        border
        rows
        type
      }
    }
  }
}
    `;e.s(["LessonContentFieldsFragmentDoc",0,t])},893125,e=>{"use strict";var a=e.i(437256);let t=a.gql`
    fragment PracticeSetContentParts on PracticeSet {
  id
  slug
  cdnUrl
  translationCatalogRef(locale: $locale) {
    url
    catalogHash
  }
  inlineTranslationCatalog(locale: $locale) {
    catalogHash
    catalog
  }
  context {
    authoredName
    componentAsset {
      slug
      assetType
    }
    heading
    description
    attribution
  }
  versionInfo {
    versionName
    state
  }
  questions {
    id
    slug
    name
    explanation {
      ... on PracticeSteppableInteractiveExplanation {
        __typename
        authoredName
        componentAsset {
          slug
          assetType
          forceLightMode
        }
      }
      ... on PracticeAuthoredExplanation {
        __typename
        steps {
          id
          authoredName
          componentAsset {
            slug
            assetType
            forceLightMode
          }
          text
        }
      }
    }
    prompt {
      authoredName
      componentAsset {
        slug
        assetType
        forceLightMode
      }
    }
    questionSubtext
    questionText
    description
    solvable {
      authoredName
      componentAsset {
        slug
        assetType
        forceLightMode
      }
    }
    metadata {
      group
      origin
      originator
      executionIds
      personalizedTag
      surveyConfig
    }
  }
  flavor
}
    `,r=a.gql`
    fragment PracticeSetParts on PracticeSet {
  ...PracticeSetContentParts
  practiceTestInfo {
    slug
    title
    assessmentType
    section
  }
}
    ${t}`;e.s(["PracticeSetPartsFragmentDoc",0,r],893125)},20319,e=>{"use strict";var a=e.i(437256),t=e.i(414377);e.i(531384);var r=e.i(471001);e.i(893033),e.i(955992);let o={},i=a.gql`
    query GetReviewLesson($practiceSetSlug: String!, $problemIndices: [Int!]!, $locale: LocaleCode, $tutorAccessContext: ReviewTutorAccessContext!) {
  reviewLesson(
    practiceSetSlug: $practiceSetSlug
    problemIndices: $problemIndices
    context: $tutorAccessContext
  ) {
    __typename
    ... on ReviewLesson {
      slug
      versionName
      tutorInteractionAccess(context: $tutorAccessContext) {
        status
      }
      content {
        ...LessonContentFields
      }
      reviewSetId
      practiceSetSlug
      practiceSetVersionName
      inlineTranslationCatalog(locale: $locale) {
        catalogHash
        catalog
      }
    }
    ... on APIErrorInvalidInput {
      __typename
      message
      fieldName
    }
    ... on APIError {
      __typename
      message
    }
  }
}
    ${t.LessonContentFieldsFragmentDoc}`;e.s(["useGetReviewLessonLazyQuery",0,function(e){let a={...o,...e};return r.useLazyQuery(i,a)}])},516360,e=>{"use strict";var a=e.i(566806),t=e.i(33821);e.s(["MathliveKeyboardOverrides",0,function(){return(0,a.jsx)(t.default,{id:"38f2380c9a0bf55",children:'.ML__keyboard{z-index:2000;--keyboard-zindex:2000;--keyboard-background:transparent!important;--keyboard-background-border:none!important}.ML__keyboard .ML__keyboard--plate{pointer-events:auto;cursor:default!important;width:fit-content!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;left:50%!important;transform:translate(-50%)!important}.ML__keyboard.is-visible .ML__keyboard--plate{transform:translate(-50%, calc(var(--keyboard-height) * -1))!important;transition-duration:.5s!important;transition-timing-function:cubic-bezier(.16,1,.3,1)!important}.ML__keyboard [data-layer=custom-keyboard-layer-default]{--keycap-width:56px;--keycap-spacing:10px;--keyboard-padding:15px;border-radius:6px;padding:var(--keyboard-padding)!important;--keycap-background:#fff!important;--keycap-modifier-background:#e5e5e5!important;--keycap-background-active:#fff!important;--keycap-background-border:transparent!important;--keycap-text:#000!important;--keycap-height:50px!important;background:#f2f2f2!important;box-shadow:0 0 40px #0003!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows{z-index:1;align-items:flex-start!important}@media only screen and (width<=590px){.ML__keyboard [data-layer=custom-keyboard-layer-default]{--keycap-spacing:5px;--keyboard-padding:5px;--keycap-width:calc((100vw - var(--keyboard-padding) * 2) / 10);padding-bottom:max(var(--safe-area-inset-bottom), 5px)!important}}.ML__keyboard [data-layer=custom-keyboard-layer-default] .keyboard-toolbar{width:auto!important;min-width:auto!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .control-keyboard-action-image img{scale:1.8}@media only screen and (width>=572px){.ML__keyboard [data-layer=custom-keyboard-layer-default] .control-keyboard-action-image img{scale:2}}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul{height:auto!important;margin:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul:first-child{width:100%;display:flex}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul:first-child .separator{flex:1}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul:first-child .done{color:#2c6fef;font-size:16px;font-weight:700;width:auto!important;padding:0 8px!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul:first-child .done.is-pressed.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul:first-child .done.is-pressed:active{transform:none!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li{cursor:pointer;width:var(--keycap-width)!important;height:var(--keycap-height)!important;background-color:#0000!important;border:0!important;margin-right:0!important;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li .ML__base{cursor:inherit!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.keycap:after{content:"";width:calc(100% - var(--keycap-spacing));height:calc(100% - var(--keycap-spacing));background-color:var(--keycap-background);z-index:-1;border-radius:4px;position:absolute;left:50%;transform:translate(-50%);box-shadow:0 1px #00000040}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.action{font-weight:300!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.action:after{background-color:var(--keycap-modifier-background)}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.no-bg:after{box-shadow:none;background-color:#0000}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.w5{width:calc(var(--keycap-width) * .5)!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.w15{width:calc(var(--keycap-width) * 1.5)!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.w20{width:calc(var(--keycap-width) * 2)!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li img{margin:0}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li .action-icon{width:16px;height:16px}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.font-glyph{font-weight:300}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.divider{pointer-events:none!important;width:calc(var(--keycap-width) * 10)!important;background-color:#fff!important;height:1px!important;margin:5px 0!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li:active{z-index:auto!important;transform:none!important}.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.is-pressed.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.is-pressed:active{transform:translateY(calc(-.2 * var(--keycap-height))) scale(1.4, 1.4)!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]{-webkit-backdrop-filter:blur(40px);backdrop-filter:blur(40px);--grid-group-spacing:12px;--keycap-width:56px;--keycap-height:44px;--keycap-spacing:6px;--keyboard-padding:15px;border-top:2px solid #fff;border-radius:0;width:100vw!important;box-shadow:none!important;--keycap-background:#fff!important;--keycap-modifier-background:#e5e5e5!important;--keycap-background-active:#fff!important;--keycap-background-border:transparent!important;--keycap-text:#000!important;--keyboard-text-active:#000!important;background:#f2f2f2!important;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows{align-items:flex-start!important;margin:0!important}@media only screen and (width<=590px){.ML__keyboard [data-layer=custom-keyboard-layer-numpad]{padding-bottom:max(var(--safe-area-inset-bottom), 5px)!important}}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .keyboard-toolbar{width:auto!important;min-width:auto!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul{grid-template-columns:repeat(6,1fr);justify-content:space-between;align-items:center;gap:0;width:100%;display:grid;height:auto!important;margin:0!important;padding:2px 11px!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:nth-last-child(5){border-bottom:1px solid #e5e5e5;justify-content:center;display:flex;height:56px!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:nth-last-child(5)>li{width:20%!important;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:nth-last-child(4){padding-top:8px!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:last-child{grid-template-columns:repeat(6,1fr)}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:last-child>li:first-child{grid-column:1}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li{cursor:pointer;width:auto!important;height:var(--keycap-height)!important;background-color:#0000!important;border:0!important;margin-right:0!important;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li:first-child{grid-column:1}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li .ML__base{cursor:inherit!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.keycap:after{content:"";width:calc(100% - var(--keycap-spacing));height:calc(100% - var(--keycap-spacing) + 2px);background-color:var(--keycap-background);z-index:-1;border-radius:6px;position:absolute;left:50%;transform:translate(-50%);box-shadow:0 2px #0000001a}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action{font-size:1rem!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action:after{background:#e5e5e5;box-shadow:0 2px #0000001a}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-active:after{background:#b3b3b3;box-shadow:0 2px #0006}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.dark:after{background:#ccc;box-shadow:0 2px #0000004d}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.dark:hover:after{background:#b3b3b3;box-shadow:0 2px #0006}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.dark.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.dark.is-active:after{background:#999;box-shadow:0 2px #00000080}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.semibold{font-weight:200}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.no-bg:after{box-shadow:none;background-color:#0000}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.no-bg.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.no-bg.is-active:after{box-shadow:none;background:#0000001a}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable{color:#000}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable:after{background:#d5e2fc;border-radius:20px;box-shadow:0 2px #6193f3}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable.is-active:after{background:#6193f3;box-shadow:0 2px #2c6fef}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li img{margin:0}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.font-glyph{font-weight:300}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li:active{z-index:auto!important;transform:none!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.is-active:after,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li:active:after{background:#ccc;box-shadow:0 2px #0003}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.is-pressed.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.is-pressed:active{transform:translateY(0)!important}@media only screen and (width>=572px){.ML__keyboard [data-layer=custom-keyboard-layer-numpad]{--grid-group-spacing:14px;border-radius:6px 6px 0 0;width:572px!important;padding-bottom:24px!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul{padding:4px 14px!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]>li{border:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]>li.action:hover:after{background:#ccc;box-shadow:0 2px #0000004d}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]>li.action.dark:hover:after{background:#b3b3b3;box-shadow:0 2px #0006}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]>li.no-bg:hover:after{box-shadow:none;background:#0000000d}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]>li.variable:hover:after{background:var(--blue-600,#2761d2);box-shadow:0 2px #1a428f}.ML__keyboard [data-layer=custom-keyboard-layer-numpad]>li:hover:after{background:#f2f2f2}}.ML__keyboard [data-layer=custom-keyboard-layer-tworow]{-webkit-backdrop-filter:blur(40px);backdrop-filter:blur(40px);--keycap-width:56px;--keycap-height:44px;--keycap-spacing:8px;--keyboard-padding:15px;border-radius:0;width:100vw!important;box-shadow:none!important;--keycap-background:#fff!important;--keycap-modifier-background:#e5e5e5!important;--keycap-background-active:#fff!important;--keycap-background-border:transparent!important;--keycap-text:#000!important;--keyboard-text-active:#000!important;background:#0000001a!important;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows{align-items:flex-start!important;margin:0!important}@media only screen and (width<=590px){.ML__keyboard [data-layer=custom-keyboard-layer-tworow]{padding-bottom:max(var(--safe-area-inset-bottom), 5px)!important}}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .keyboard-toolbar{width:auto!important;min-width:auto!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul{justify-content:space-between;align-items:center;width:100%;display:flex;height:auto!important;margin:0!important;padding:4px 5px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child{background:#fff9;height:56px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child>li{flex:none;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child .variable{color:#2c6fef;padding:0 19px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child .variable.is-pressed,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child .variable.is-active{color:#2c6fef}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child .action{width:auto;font-size:1rem;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child .action.icon{width:40px!important;height:40px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:nth-child(2){padding:4px 5px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:nth-child(2)>li{height:40px!important;padding:0 8px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:nth-child(2)>li:after{display:none}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:nth-child(2)>li:hover{background:#0000000d!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:nth-child(2)>li.is-pressed,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:nth-child(2)>li.is-active{background:#0000001a!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li{cursor:pointer;flex:1;width:auto!important;height:var(--keycap-height)!important;background-color:#0000!important;border:0!important;margin-right:0!important;padding:0!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li .ML__base{cursor:inherit!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.keycap:after{content:"";width:calc(100% - var(--keycap-spacing));height:calc(100% - var(--keycap-spacing) + 4px);background-color:var(--keycap-background);z-index:-1;border-radius:6px;position:absolute;left:50%;transform:translate(-50%);box-shadow:0 2px #0000001a}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action{font-weight:300!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action:after{background-color:#ccc;box-shadow:0 2px #0000004d}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action:hover:after{background:#b3b3b3;box-shadow:0 2px #0006}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-active:after{background:#999;box-shadow:0 2px #00000080}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.no-bg:after{box-shadow:none;background-color:#0000}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.no-bg:hover:after{box-shadow:none;background:#0000000d}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.no-bg.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.no-bg.is-active:after{box-shadow:none;background:#0000001a}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.variable:after{box-shadow:none;background-color:#6193f333}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.variable:hover:after{background:#6193f340}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.variable.is-pressed:after,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.variable.is-active:after{background:#6193f380}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.separator{flex:2}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li img{margin:0}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.font-glyph{font-weight:300}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li:hover:after{background:#f2f2f2}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li:active{z-index:auto!important;transform:none!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.is-active:after,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li:active:after{background:#ccc;box-shadow:0 2px #0003}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.is-pressed.is-active,.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.is-pressed:active{transform:translateY(0)!important}@media only screen and (width>=572px){.ML__keyboard [data-layer=custom-keyboard-layer-tworow]{border-radius:6px 6px 0 0;width:572px!important;padding-bottom:24px!important}.ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul{padding:4px 9px!important}}@media (prefers-color-scheme:dark){body:not([theme=light]) .ML__keyboard{--keyboard-text:#d0d7e1!important;--keycap-secondary-text:#d0d7e1!important}body:not([theme=light]) .ML__keyboard [data-layer^=custom-keyboard-layer-]{--keycap-background:#384957!important;--keycap-modifier-background:#2d3d49!important;--keycap-background-active:#42596c!important;--keycap-text:#d0d7e1!important;--keyboard-text-active:#f4f7fb!important}body:not([theme=light]) .ML__keyboard [data-layer^=custom-keyboard-layer-] .rows>ul>li img{filter:brightness(0)saturate()invert(90%)sepia(8%)saturate(325%)hue-rotate(180deg)brightness(96%)contrast(90%)}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-default]{background:#242f38!important}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.divider{background-color:#435460!important}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-numpad]{background:#242f38!important;border-top:2px solid #435460!important}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:nth-last-child(5){border-bottom:1px solid #435460}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action:after,body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action:after{background:#2d3d49}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-pressed:after,body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-active:after,body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-pressed:after,body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-active:after{background:#3a4f5f}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable{color:#d9e6ff}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-tworow]{background:#242f38!important}body:not([theme=light]) .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child{background:#313f49}}body[theme=dark] .ML__keyboard,[data-theme=dark] .ML__keyboard{--keyboard-text:#d0d7e1!important;--keycap-secondary-text:#d0d7e1!important}body[theme=dark] .ML__keyboard [data-layer^=custom-keyboard-layer-],[data-theme=dark] .ML__keyboard [data-layer^=custom-keyboard-layer-]{--keycap-background:#384957!important;--keycap-modifier-background:#2d3d49!important;--keycap-background-active:#42596c!important;--keycap-text:#d0d7e1!important;--keyboard-text-active:#f4f7fb!important}body[theme=dark] .ML__keyboard [data-layer^=custom-keyboard-layer-] .rows>ul>li img,[data-theme=dark] .ML__keyboard [data-layer^=custom-keyboard-layer-] .rows>ul>li img{filter:brightness(0)saturate()invert(90%)sepia(8%)saturate(325%)hue-rotate(180deg)brightness(96%)contrast(90%)}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-default],[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-default]{background:#242f38!important}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.divider,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-default] .rows>ul>li.divider{background-color:#435460!important}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad],[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad]{background:#242f38!important;border-top:2px solid #435460!important}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:nth-last-child(5),[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul:nth-last-child(5){border-bottom:1px solid #435460}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action:after,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action:after,body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action:after,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action:after{background:#2d3d49}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-pressed:after,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-pressed:after,body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-active:after,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.action.is-active:after,body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-pressed:after,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-pressed:after,body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-active:after,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul>li.action.is-active:after{background:#3a4f5f}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-numpad] .rows>ul>li.variable{color:#d9e6ff}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow],[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow]{background:#242f38!important}body[theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child,[data-theme=dark] .ML__keyboard [data-layer=custom-keyboard-layer-tworow] .rows>ul:first-child{background:#313f49}'})}])},357206,778799,e=>{"use strict";e.s(["clickedExitCancel",0,{name:"clicked_exit_cancel",queue:"student_action",flag:"is_student_action",destinations:["amplitude","kinesis"],props:{blockId:{name:"block_id",type:"string",required:!1},blockIndex:{name:"block_index",type:"integer",required:!1},blockType:{name:"block_type",type:"enum",required:!1,values:["context","solvable"]},chapterSlug:{name:"chapter_slug",type:"string",required:!1},contentLoadingState:{name:"content_loading_state",type:"enum",required:!1,values:["error","loaded","loading"]},contentSlug:{name:"content_slug",type:"string",required:!0},contentType:{name:"content_type",type:"enum",required:!0,values:["lesson","practice","review"]},contentVersion:{name:"content_version",type:"string",required:!0},courseName:{name:"course_name",type:"string",required:!1},courseSlug:{name:"course_slug",type:"string",required:!1},courseVersionName:{name:"course_version_name",type:"string",required:!1},currentStepIndex:{name:"current_step_index",type:"integer",required:!1},draft:{name:"draft",type:"boolean",required:!0},isReviewLesson:{name:"is_review_lesson",type:"boolean",required:!0},learningExperience:{name:"learning_experience",type:"enum",required:!1,values:["content_router","deeplink","icp_node","learn_check_reward","lesson_landing_page","lihp_recommendation","logged_out_lesson","nux_recs","on_demand_practice","post_review_skill_check","review_mistakes_tutor","rux","test_prep","tutor_demo","unknown"]},lessonFormat:{name:"lesson_format",type:"enum",required:!1,values:["diagrammar","v3","v4"]},levelCheckAttemptId:{name:"level_check_attempt_id",type:"string",required:!1},maxBlockIndexDepth:{name:"max_block_index_depth",type:"integer",required:!1},maxStepIndexDepth:{name:"max_step_index_depth",type:"integer",required:!1},practiceSetFlavor:{name:"practice_set_flavor",type:"enum",required:!1,values:["ad_hoc","lesson_node","level_check_node","level_review_node","personalized","practice_test","test_prep_assessment","test_prep_practice","warm_up","warmup_level_check"]},reviewSetId:{name:"review_set_id",type:"string",required:!1},stepId:{name:"step_id",type:"string",required:!1},testPrepSlug:{name:"test_prep_slug",type:"string",required:!1},widgetType:{name:"widget_type",type:"enum",required:!0,values:["explorable","lesson","mcq","practice","review","solvable"],const:"solvable"}}}],357206),e.s(["clickedTryExit",0,{name:"clicked_try_exit",queue:"student_action",flag:"is_student_action",destinations:["amplitude","kinesis"],props:{contentSlug:{name:"content_slug",type:"string",required:!0},contentType:{name:"content_type",type:"enum",required:!0,values:["lesson","practice","review"]},contentVersion:{name:"content_version",type:"string",required:!0},draft:{name:"draft",type:"boolean",required:!0},chapterSlug:{name:"chapter_slug",type:"string",required:!1},courseName:{name:"course_name",type:"string",required:!1},courseSlug:{name:"course_slug",type:"string",required:!1},courseVersionName:{name:"course_version_name",type:"string",required:!1},blockId:{name:"block_id",type:"string",required:!1},blockIndex:{name:"block_index",type:"integer",required:!1},blockType:{name:"block_type",type:"enum",required:!1,values:["context","solvable"]},currentStepIndex:{name:"current_step_index",type:"integer",required:!1},maxBlockIndexDepth:{name:"max_block_index_depth",type:"integer",required:!1},maxStepIndexDepth:{name:"max_step_index_depth",type:"integer",required:!1},stepId:{name:"step_id",type:"string",required:!1},contentLoadingState:{name:"content_loading_state",type:"enum",required:!1,values:["error","loaded","loading"]},isReviewLesson:{name:"is_review_lesson",type:"boolean",required:!0},learningExperience:{name:"learning_experience",type:"enum",required:!1,values:["content_router","deeplink","icp_node","learn_check_reward","lesson_landing_page","lihp_recommendation","logged_out_lesson","nux_recs","on_demand_practice","post_review_skill_check","review_mistakes_tutor","rux","test_prep","tutor_demo","unknown"]},lessonFormat:{name:"lesson_format",type:"enum",required:!1,values:["diagrammar","v3","v4"]},levelCheckAttemptId:{name:"level_check_attempt_id",type:"string",required:!1},practiceSetFlavor:{name:"practice_set_flavor",type:"enum",required:!1,values:["ad_hoc","lesson_node","level_check_node","level_review_node","personalized","practice_test","test_prep_assessment","test_prep_practice","warm_up","warmup_level_check"]},reviewSetId:{name:"review_set_id",type:"string",required:!1},testPrepSlug:{name:"test_prep_slug",type:"string",required:!1},widgetType:{name:"widget_type",type:"enum",required:!0,values:["explorable","lesson","mcq","practice","review","solvable"],const:"solvable"}}}],778799)},138705,e=>{"use strict";e.s(["shouldPlayPracticeEndstateSound",0,function({endstateExperience:e,isPreview:a}){return a||"native"===e},"shouldWaitForEndstateSoundBeforeContentComplete",0,function({nativeEndstate:e,nativeSfxAvailable:a}){return e&&!a}])},167022,573133,e=>{"use strict";var a=e.i(484483);let t={className:a.default.className,style:{fontFamily:"'sourceCodeProFont', monospace"}};null!=a.default.variable&&(t.variable=a.default.variable),e.s([],167022),e.s(["sourceCodeProFont",0,t],573133)},484483,e=>{e.v({className:"sourcecodeprofont_7145ba2a-module__U0ndGa__className"})}]);

//# debugId=42cb125a-89a7-d096-6979-d3f5a6523614