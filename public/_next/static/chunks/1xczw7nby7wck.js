;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="7efdfe5a-82ec-ecce-6567-5a40075fd57a")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,662012,e=>{e.q("/_next/static/media/editors-choice-phone-transparent.2qmgq842y50-d.svg")},584156,e=>{"use strict";var t=e.i(662012);e.s(["editorsChoicePhoneTransparent",()=>t.default])},369862,e=>{e.q("/_next/static/media/l1.3cdukjdlbfbm4.svg")},359309,e=>{e.q("/_next/static/media/l10.1v2vmjk1t0naw.svg")},203722,e=>{e.q("/_next/static/media/l2.0_kisilwvmmg5.svg")},563871,e=>{e.q("/_next/static/media/l3.34hg59w8y7boy.svg")},69049,e=>{e.q("/_next/static/media/l4.2bsqq335pffnm.svg")},853396,e=>{e.q("/_next/static/media/l5.35gnd0b514b1s.svg")},200112,e=>{e.q("/_next/static/media/l6.0kq6peng-6r_e.svg")},508609,e=>{e.q("/_next/static/media/l7.3h6dqvx42pu-e.svg")},407263,e=>{e.q("/_next/static/media/l8.0d1tvt_ipj2nw.svg")},269807,e=>{e.q("/_next/static/media/l9.3qmfwyf7iis9s.svg")},690043,e=>{e.q("/_next/static/media/koji-earning-xp.0tmvv52ve65i0.svg")},565989,e=>{"use strict";var t=e.i(690043);e.s(["kojiEarningXpSvg",()=>t.default])},123703,e=>{"use strict";var t=e.i(31581);e.s(["kojiHoldingABadgeSvg",()=>t.default])},875607,e=>{e.q("/_next/static/media/koji-holding-a-trophy.15aq0h9t-nywe.svg")},321254,e=>{"use strict";var t=e.i(875607);e.s(["kojiHoldingATrophySvg",()=>t.default])},10652,e=>{e.q("/_next/static/media/premium-video-ad-background.17odx2zo8xr45.svg")},231504,e=>{"use strict";var t=e.i(10652);e.s(["bgImage",()=>t.default])},30967,e=>{e.q("/_next/static/media/qr-code.0_unt_k9zg9sf.svg")},683112,e=>{"use strict";var t=e.i(30967);e.s(["appQrCode",()=>t.default])},159329,e=>{e.q("/_next/static/media/video-ad-poster-iridescent.0kgbv-335_ie-.jpg")},915473,e=>{"use strict";var t=e.i(159329);e.s(["videoPosterIridescent",()=>t.default])},814412,e=>{e.q("/_next/static/media/holiday-mobile.09g9j1zugahsa.svg")},997713,e=>{e.q("/_next/static/media/new-year-mobile.1xu8u7zjl8s75.svg")},874344,e=>{e.q("/_next/static/media/user_research_koji_feedback.380g3o67jkk-e.png")},335464,e=>{"use strict";var t=e.i(566806),n=e.i(130197),a=e.i(61739);e.i(135548);var r=e.i(77511),o=e.i(410006),i=e.i(791439);e.i(622015);var s=e.i(252333);let l=(0,t.jsx)(a.FormattedMessage,{defaultMessage:"We encountered an error while talking to our servers. Refresh the page and try again in a few seconds. If the problem persists, please {email}.",id:"JMXyMD",values:{email:(0,t.jsx)(i.SupportEmailLink,{children:(0,t.jsx)(a.FormattedMessage,{defaultMessage:"email us",id:"dA1CS3"})})}}),c=s.css.raw({left:"[calc(50% + (var(--safe-area-content-inset-left) - var(--safe-area-content-inset-right)) / 2)]",width:"calc(100% - 2rem - var(--safe-area-content-inset-left) - var(--safe-area-content-inset-right))"});e.s(["DefaultMessage",0,l,"ErrorModal",0,({children:e=l,hideCloseButton:i=!1,isOpen:d,modalContentProps:u,modalContentStyles:p,modalRootProps:m,onClose:g})=>{let h=(0,n.useId)(),y=u?.["aria-describedby"],v=y?`${h} ${y}`:h;return(0,t.jsxs)(o.Modal,{...m,open:d,onOpenChange:e=>!e&&g(),children:[(0,t.jsx)(o.ModalOverlay,{}),(0,t.jsxs)(o.ModalContent,{...u,"aria-describedby":v,styles:s.css.raw(c,p),children:[!i&&(0,t.jsx)(o.ModalClose,{}),(0,t.jsx)(o.ModalTitle,{styles:s.css.raw({textStyle:"heading.lg"}),children:(0,t.jsx)(a.FormattedMessage,{defaultMessage:"Error",id:"KN7zKn"})}),(0,t.jsx)(r.Box,{id:h,styles:s.css.raw({color:"text.primary"}),children:e})]})]})}])},524779,e=>{"use strict";var t=e.i(526719);e.i(441065);var n=e.i(480246);e.i(305826);var a=e.i(430815),r=e.i(755226),o=e.i(581068);e.s(["createInteractivePageIndexMap",0,function(e){let t={};return e.pages.forEach((e,a)=>{e.components.forEach(e=>{(0,n.getComponentInteractiveIds)(e).forEach(e=>{t[e]=a}),"LessonProblem"===e.__typename&&"LessonExplanationAsset"===e.explanation.__typename&&(t[e.explanation.asset.name]=a)})}),t},"createInteractiveTestId",0,e=>`interactive-${e.replace(/V\d+(?:[p.]\d+)*(?=_)/g,"")}`,"createProblemPositionMap",0,function({lessonContent:e,logger:a}){let r={},o=1;return e.pages.forEach((e,i)=>{if("check"===(0,t.getPageType)(e)){let t=e.components.find(e=>"LessonProblem"===e.__typename);t?(r[(0,n.getProblemId)(t)]={pageIndex:i,problemIndex:o},o+=1):a.warn("problem position map was unable to find the associated problem for a check page",{problemIndex:o})}}),r},"createProblemTestId",0,e=>`problem-${e.replace(/V\d+(?:[p.]\d+)*(?=_)/g,"")}`,"parseLearningExperience",0,function(e){let t=((0,o.normalizeParam)(e?.from)??"unknown").toUpperCase();return Object.values(a.LearningExperience).some(e=>e===t)?t:a.LearningExperience.Unknown},"toKey",0,function(e,t){switch(e.__typename){case"text":case"LessonText":return`${e.__typename}-${e.text}`;case"explorableInteractive":case"LessonInteractive":case"image":case"LessonImage":case"video":case"LessonVideo":case"problem":case"LessonProblem":return`${e.__typename}-${(0,n.getAssetId)(e)}`;case"conceptBox":case"LessonConceptBox":return`${e.__typename}-${e.icon?"icon":"no-icon"}-${t}`;case"table":case"LessonTable":return`${e.__typename}-${e.border?"border":"no-border"}-${t}`;case"choice":case"LessonChoice":return`${e.__typename}-${e.selectedChoice}-${t}`;case"continue":return`continue-${t}`;default:return(0,r.unreachableFallback)({destination:"axiom",unreachableValue:e}),`unknown-${t}`}}])},107049,84840,656819,952798,5510,380388,147819,583853,778150,10813,186286,60275,e=>{"use strict";var t=e.i(566806),n=e.i(130197),a=e.i(750852),r=e.i(891668),o=e.i(683112),i=e.i(584156),s=e.i(335464);let l=()=>{let[e,a]=(0,n.useState)(!0);return(0,t.jsx)(s.ErrorModal,{isOpen:e,onClose:()=>a(!1)})},c=e=>async()=>{try{let t=await e();if(t instanceof Error)throw t;return t}catch{return{default:l}}};e.s(["dynamicImportPrefetcherFactory",0,c],84840);var d=e.i(782209),u=e.i(608523);let p=async()=>{try{return(await e.A(889587)).AppDownloadNudgeScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("AppDownloadNudgeScreen")}},m=(0,r.default)(c(p),{ssr:!1}),g=async()=>{try{return(await e.A(141260)).AssignmentCompleteScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("AssignmentCompleteScreen")}},h=(0,r.default)(c(g),{ssr:!1});var y=e.i(511452);let v={component:h,condition:{description:"Was the finished lesson assigned while the next lesson is not?",isValid:e=>e.data.assignmentComplete},ctaOverrides:{primaryCtaButton:{description:'On click "Back to assignments", go to the assignments page',type:"redirect",variant:"assignments-return",getDestination:()=>({href:y.assignmentsUrl,mode:"web"})},secondaryCtaButton:{type:"goToNextStep",variant:"assignment-complete-continue"}},id:"assignmentCompleteScreen",label:"Assignment Complete",prefetcher:g};e.s(["assignmentCompleteNode",0,v],656819);var f=e.i(112677);let S=["course-complete","lesson-complete","level-failed","level-mastered","xp-tally-final","xp-tally-1","xp-tally-2","xp-tally-3","xp-tally-4","xp-tally-5"],C=async()=>{try{return(0,f.preloadSounds)(S),(await e.A(586878)).ContentCompletionScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("ContentCompletionScreen")}},w=(0,r.default)(c(C),{ssr:!1});e.s(["ContentCompletionScreen",0,w,"prefetcher",0,C],952798);let k=["lesson-complete","level-failed","level-mastered","level-passed","skill-check-failed"],L=async()=>{try{return(0,f.preloadSounds)(k),(await e.A(606969)).GamerKojiLessonCompletionScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("GamerKojiLessonCompletionScreen")}},E=(0,r.default)(c(L),{ssr:!1}),P=async()=>{try{return(await e.A(62563)).ReviewCompletionScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("ReviewCompletionScreen")}},b=(0,r.default)(c(P),{ssr:!1});var T=e.i(452102),x=e.i(485210),A=e.i(581068);let I=/^\/courses\/([^/]+)\/([^/]+)\/(practice|level-check)\/([^/]+)\/$/;function D(e){let t=e.match(I);if(!t)return null;let[,n,a,r,o]=t;return{contentSlug:o,courseSlug:n,isLevelCheck:"level-check"===r,levelSlug:a}}function R(){return(0,T.isNativeApp)()&&(0,x.fancyBridgeIsPresent)()&&(0,x.fancyBridgeIsReady)()&&(0,x.canSendFancyBridgeMessage)("openContent")}function N(e){return e.data.jumpAheadLevelCheckNudge?.destinationUrl??null}let B=`
- must be on desktop or mobile web, native apps and classroom users are excluded
- must not already have the mobile app installed
- shown on streak days 2, 3, 4, 5
- shown only if this is the first time seeing the streak screen today
`;var O=e.i(491027);function M(e){return e.data.completion.completionType===O.CompletionType.Lesson&&!!e.contentInfo.isCheckSetFlowLesson}function _(e){let{completion:t}=e.data,{completionType:n}=t;return n===O.CompletionType.LevelCheck}function F(e){return!M(e)&&!_(e)}function U(e){return e.contentInfo.levelCheck?.hasFinishedReview??!1}e.s(["shouldShowContentCompletionScreen",0,F,"shouldShowLevelCheck",0,_,"shouldShowReviewCompletionScreen",0,U,"shouldShowSkillCheck",0,M],5510);let j=`
- Notifications are not currently enabled (notificationPermissions.permitted === false)
- Streak screen must have been shown
- Current streak must equal 1 or be a multiple of 5 (5, 10, 15, 20, etc)

NATIVE ONLY: NOT CURRENTLY STORYBOOK PREVIEWABLE
`;var V=e.i(757230);let $=`
- Fancy bridge must be present and handshake between web and native must be established
- User must have joined more than 3 days ago
- User must have completed more than 5 lessons
- Current streak must be at least 2
- Last date prompted must be more than 30 days ago
- Has not been prompted 3 times in the last 365 days

NATIVE ONLY: NOT CURRENTLY STORYBOOK PREVIEWABLE
`;var H=e.i(723120);function q(e){let t=e.data.userResearchStudy;return null!==t&&(null===t.eligibleCompletionTypes||t.eligibleCompletionTypes.includes(e.data.completion.completionType))}e.s(["shouldShowUserResearchStudyScreen",0,q],380388);var K=e.i(317589);let z=async()=>{try{return(await e.A(791320)).HabitScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("HabitScreen")}},W=(0,r.default)(c(z),{ssr:!1});e.s(["HabitScreen",0,W,"prefetcher",0,z],147819);var Y=e.i(180462);let X=async()=>{try{return(await e.A(771105)).JumpAheadLevelCheckNudgeScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("JumpAheadLevelCheckNudgeScreen")}},Q=(0,r.default)(c(X),{ssr:!1});var G=e.i(565989),J=e.i(123703),Z=e.i(321254),ee=e.i(783792);let et=["continue","leagues-placement-medium","leagues-unlocked-partone","welcome-to-leagues","welcome-to-leagues-earn-xp-to-get-ahead","welcome-to-leagues-level-up-each-week"],en=async()=>{try{return(0,f.preloadSounds)(et),(await e.A(630732)).LeaguesScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("LeaguesScreen")}},ea=(0,r.default)(c(en),{ssr:!1}),er=async()=>{try{return(0,f.preloadSounds)(["lightweight-choice","leagues-unlocked-partone"]),(await e.A(688296)).LevelInsertionScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("LevelInsertionScreen")}},eo=(0,r.default)(c(er),{ssr:!1}),ei=async()=>{try{return(await e.A(423560)).ProgressPercentileScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("ProgressPercentileScreen")}},es=(0,r.default)(c(ei),{ssr:!1}),el=async()=>{try{return(await e.A(698222)).PushOptInScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("PushOptInScreen")}},ec=(0,r.default)(c(el),{ssr:!1}),ed=async()=>{try{return(await e.A(243514)).ReviewPromptScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("ReviewPromptScreen")}},eu=(0,r.default)(c(ed),{ssr:!1}),ep=["streak-charge"],em=async()=>{try{return(0,f.preloadSounds)(ep),(await e.A(975155)).StreakChargesScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("StreakChargesScreen")}},eg=(0,r.default)(c(em),{ssr:!1});e.s(["StreakChargesScreen",0,eg,"prefetcher",0,em],583853);let eh=["streak-celebration","welcome-to-leagues-level-up-each-week"],ey=async()=>{try{return(0,f.preloadSounds)(eh),(await e.A(11426)).StreaksScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("StreaksScreen")}},ev=(0,r.default)(c(ey),{ssr:!1});e.s(["StreaksScreen",0,ev,"prefetcher",0,ey],778150);let ef=async()=>{try{return(await e.A(845816)).ComparisonTableScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("ComparisonTableScreen")}},eS=(0,r.default)(c(ef),{ssr:!1}),eC=async()=>{try{return(await e.A(395056)).ContentMeterScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("ContentMeterScreen")}},ew=(0,r.default)(c(eC),{ssr:!1}),ek=async()=>{try{return(await e.A(219918)).DailyLessonLimitScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("DailyLessonLimitScreen")}},eL=(0,r.default)(c(ek),{ssr:!1}),eE=async()=>{try{return(await e.A(182078)).FirstLessonTrialPaywallScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("FirstLessonTrialPaywallScreen")}},eP=(0,r.default)(c(eE),{ssr:!1}),eb=async()=>{try{return(await e.A(149039)).FreeLevelCompleteScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("FreeLevelCompleteScreen")}},eT=(0,r.default)(c(eb),{ssr:!1}),ex=async()=>{try{return(await e.A(646047)).PersonalizedPracticeScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("PersonalizedPracticeScreen")}},eA=(0,r.default)(c(ex),{ssr:!1}),eI=async()=>{try{return(await e.A(584671)).MatureDiscountScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("MatureDiscountScreen")}},eD=(0,r.default)(c(eI),{ssr:!1}),eR=async()=>{try{return(await e.A(722260)).SaleScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("SaleScreen")}},eN=(0,r.default)(c(eR),{ssr:!1}),eB=async()=>{try{return(await e.A(438166)).TwentyXLongerStreaksScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("TwentyXLongerStreaksScreen")}},eO=(0,r.default)(c(eB),{ssr:!1});var eM=e.i(231504),e_=e.i(915473);let eF=async()=>{try{return(await e.A(951452)).VideoAdScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("VideoAdScreen")}},eU=(0,r.default)(c(eF),{ssr:!1});var ej=e.i(874344);let eV=()=>[{as:"image",href:ej.default,rel:"preload"}],e$=async()=>{try{return(await e.A(196034)).UserResearchStudyScreen}catch(e){return e instanceof Error?(0,d.castToDynamicComponentLoadError)(e):new d.DynamicComponentLoadError("UserResearchStudyScreen")}},eH=(0,r.default)(c(e$),{ssr:!1});e.s(["UserResearchStudyScreen",0,eH,"getPreloads",0,eV,"prefetcher",0,e$],10813);var eq=e.i(186775);let eK={exit:{label:"Exit to ICP",getDestination:e=>({href:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),mode:"nativeClose",nativeDestination:"icp"})},nodes:[{component:b,condition:{description:"Show review completion screen after finishing level check review",isValid:U},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"default"}},id:"reviewCompletionScreen",label:"Review Completion",prefetcher:P},{component:w,condition:{description:"Show the default content completion screen — only displays XP earned",isValid:e=>!U(e)&&F(e)},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"default"}},id:"contentCompletionScreen",label:"Content Completion",prefetcher:C},{component:E,condition:{description:"Content completion screen with score tiles — replaces the skipped ContentCompletionScreen for check-set lessons and level checks",isValid:e=>!U(e)&&!F(e)},id:"gamerKojiLessonCompletionScreen",label:"Gamer Koji Lesson Completion",prefetcher:L,ctaOverrides:e=>{if(!_(e))return{primaryCtaButton:{type:"goToNextStep",variant:"default"}};let t={type:"goToNextStep",variant:"level-check"},n=null!==e.data.xp.score&&e.data.xp.score.total>0&&e.data.xp.score.correct===e.data.xp.score.total;if(e.contentInfo.levelCheck?.reviewSetsEnabled===!1||n)return{primaryCtaButton:t};let a={description:"Escape hatch that pushes the user to the Review screen",type:"sideEffect",variant:"level-check"},r="mastered"===e.data.completion.levelCheckOutcome;return{primaryCtaButton:r?t:a,secondaryCtaButton:r?a:t}}},{component:eo,condition:{description:"The completed Level Check returned a diagnostic course insertion proposal",isValid:e=>null!==e.data.levelInsertion},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"level-insertion-decline",shouldRender:(e,t)=>"ready"===t.levelInsertion||"submitting"===t.levelInsertion},secondaryCtaButton:{description:"Accept the proposed diagnostic course insertion",type:"sideEffect",variant:"level-insertion-accept",shouldRender:(e,t)=>"ready"===t.levelInsertion||"submitting"===t.levelInsertion}},getPreloads:()=>[u.riveWasmPreload,(0,u.getPreloadForRiveAsset)(Y.levelInsertionIntroRiveHref),(0,u.getPreloadForRiveAsset)(Y.levelInsertionAcceptanceRiveHref)],id:"levelInsertionScreen",label:"Level Insertion",prefetcher:er},{component:eH,condition:{description:"Show an available user research study after content completion",isValid:q},ctaOverrides:{primaryCtaButton:{description:"Open the user research survey",type:"sideEffect",variant:"user-research-primary",shouldRender:(e,t)=>!t.userResearch.hasOpenedSurvey},secondaryCtaButton:{type:"goToNextStep",variant:"user-research-secondary",shouldRender:()=>!0}},getPreloads:eV,id:"userResearchStudyScreen",label:"User Research Study",prefetcher:e$},{component:es,condition:{description:"Has progress percentile data? No production source yet — creator/staff forced previews only",isValid:e=>null!==e.data.progressPercentile},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"default",shouldRender:(e,t)=>t.progressPercentile.ctaRevealed}},id:"progressPercentileScreen",label:"Progress Percentile",prefetcher:ei},{component:eu,condition:{description:"Should show review prompt screen?",tooltip:$,isValid:e=>(function(e){let t=(0,x.getFancyBridgeState)();if(!(0,x.fancyBridgeIsPresent)()||!t.handshakeHandledPayload)return!1;let{joinedAt:n,lessonsCompleted:a}=e.data,r=e.data.streak?.currentStreakCount??0;if(!n||3>=(0,V.differenceInDays)(new Date,new Date(n))||a<=5||r<2)return!1;let{ratingPrompt:o}=t.handshakeHandledPayload,{datesPrompted:i}=o,s=new Date;if(i&&i.length>0){let e=new Date([...i].sort((e,t)=>new Date(t).getTime()-new Date(e).getTime())[0]);if(30>=(0,V.differenceInDays)(s,e))return!1}let l=new Date(s.getTime()-31536e6);return!((i?.filter(e=>new Date(e)>=l).length??0)>=3)})(e)},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"not-now"},secondaryCtaButton:{bridgeEvent:{eventName:"showRatingPrompt",version:1},description:'On click "Rate us", trigger native app store review/rating prompt',type:"triggerNativeAction",variant:"rate-us",shouldRender:(e,t)=>!t.reviewPrompt.didSelectRateUs}},getPreloads:()=>[u.riveWasmPreload,(0,u.getPreloadForRiveAsset)(Y.endstateRefreshRiveAssetHref)],id:"reviewPromptScreen",label:"Review Prompt",prefetcher:ed},{component:ev,condition:{description:"User has a streak and has not seen the streak screen today?",isValid:e=>null!==e.data.streak},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"default"}},id:"streaksScreen",label:"Streaks",prefetcher:ey},{component:W,condition:{description:"Is new user and first lesson completed?",isValid:e=>e.data.isNewUser&&e.data.justCompletedFirstLesson},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"habit"}},id:"habitScreen",label:"Habit",prefetcher:z},{component:eg,condition:{description:"User earned a streak charge and hasn't yet viewed the Streak Charge screen for it?",isValid:e=>null!==e.data.streakChargesDisplay},id:"streakChargesScreen",label:"Streak Charges",prefetcher:em},{component:ec,condition:{description:"Should show push notification opt-in screen?",tooltip:j,isValid:e=>(function(e){let t=(0,x.getFancyBridgeState)();if(!(0,x.fancyBridgeIsPresent)()||!t.handshakeHandledPayload)return!1;let{notificationPermissions:n}=t.handshakeHandledPayload;if(n.permitted||!e.data.streak)return!1;let a=e.data.streak.currentStreakCount;return 1===a||a%5==0})(e)},ctaOverrides:{primaryCtaButton:{bridgeEventName:"showNotificationPrompt",description:'On click "Allow notifications", show push notification prompt',type:"nativeActionThenGoToNextStep",variant:"allow-notifications"},secondaryCtaButton:{type:"goToNextStep",variant:"maybe-later"}},id:"pushOptInScreen",label:"Push Opt In",prefetcher:el},{component:m,condition:{description:"Should show app download nudge screen?",tooltip:B,isValid:e=>(function(e){if((0,T.isNativeApp)()||e.data.isClassroomUser||e.data.isMobileAppInstalled||!e.data.streak)return!1;let t=e.data.streak.currentStreakCount;return!(t<2)&&!(t>5)})(e)},ctaOverrides:{primaryCtaButton:{description:"On click app store button, go to app store",type:"redirect",variant:"app-store-link",getDestination:e=>({href:(0,y.getAppDownloadUrl)(e.clientInfo.appStoreType),mode:"web"})},secondaryCtaButton:{type:"goToNextStep",variant:"continue-in-browser"}},getPreloads:()=>[(0,u.getPreloadForImage)(i.editorsChoicePhoneTransparent),(0,u.getPreloadForImage)(o.appQrCode)],id:"appDownloadNudgeScreen",label:"App Download Nudge",prefetcher:p},{component:ea,condition:{description:"Show leagues screen?",tooltip:"Shows if user has just unlocked leagues, has newly joined leagues, or has reached a milestone",isValid:e=>!!e.data.leagues},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"leagues-continue"},secondaryCtaButton:{type:"goToNextStep",variant:"what-are-leagues",shouldRender:(e,t)=>!!e.data.leagues?.justUnlockedLeagues&&null===t.leagues.welcomeToLeaguesSlideIndex}},getPreloads:e=>{if(null===e||null===e.ctx.data.leagues)return[];let{header:{level:t,previousCohortResults:n},justUnlockedLeagues:a}=e.ctx.data.leagues,r=[];return(n||a)&&r.push(u.riveWasmPreload,(0,u.getPreloadForRiveAsset)(Y.endstateLeagueBadgeRiveAssetHref)),r.push((0,u.getPreloadForImage)((0,ee.getLeaguesBackgroundImage)(t))),a&&r.push((0,u.getPreloadForImage)(J.kojiHoldingABadgeSvg),(0,u.getPreloadForImage)(G.kojiEarningXpSvg),(0,u.getPreloadForImage)(Z.kojiHoldingATrophySvg)),r},id:"leaguesScreen",label:"Leagues",prefetcher:en},{component:eP,condition:{description:"Eligible first lesson in the direct trial paywall treatment",isValid:e=>e.data.isFirstLessonTrialPaywallEligible&&"treatment"===e.experiments.firstLessonTrialPaywallArm},ctaOverrides:{primaryCtaButton:{type:"goToNextStep",variant:"default",shouldRender:()=>!1}},id:"firstLessonTrialPaywallScreen",label:"First Lesson Trial Paywall",prefetcher:eE},{component:eO,condition:{description:"Has not reached content limit and upsellVariant is 20xLongerStreaks",isValid:e=>!e.data.hasReachedContentLimit&&"20xLongerStreaks"===e.data.upsellVariant},id:"twentyXLongerStreaksScreen",label:"20x Longer Streaks Upsell",prefetcher:eB,ctaOverrides:e=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:'On click "Learn more", go to paywall',type:"redirect",variant:"upsell-learn-more",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closeButtonType:"x",closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"})}:{description:'On click "Learn more", open paywall modal',type:"sideEffect",variant:"upsell-learn-more"},secondaryCtaButton:{type:"goToNextStep",variant:"upsell-remind-me-later"}})},{component:eA,condition:{description:"Has not reached content limit and upsellVariant is personalizedPractice",isValid:e=>!e.data.hasReachedContentLimit&&"personalizedPractice"===e.data.upsellVariant},id:"personalizedPracticeScreen",label:"Personalized Practice Upsell",prefetcher:ex,ctaOverrides:e=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:'On click "Learn more", go to paywall',type:"redirect",variant:"upsell-learn-more",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closeButtonType:"x",closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"})}:{description:'On click "Learn more", open paywall modal',type:"sideEffect",variant:"upsell-learn-more"},secondaryCtaButton:{type:"goToNextStep",variant:"upsell-remind-me-later"}})},{component:eU,condition:{description:"Should render video upsell?",tooltip:"Upsell variant must be a valid video",isValid:e=>(0,K.isVideoPremiumNudgeVariant)(e.data.upsellVariant)},ctaOverrides:{primaryCtaButton:{description:"On video completion, long load time, autoplay blocked, or loss of focus, go to paywall or go to Keys Left",type:"redirect",variant:"default",getDestination:e=>({href:(0,y.buildMultiStepPremiumUrl)({closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"}),shouldRender:()=>!1}},getPreloads:()=>[(0,u.getPreloadForImage)(eM.bgImage),(0,u.getPreloadForImage)(e_.videoPosterIridescent)],id:"videoAdScreen",label:"Video Upsell",prefetcher:eF},{component:eL,condition:{description:"Has a learner on the daily lesson plan used today’s lessons?",isValid:e=>null!==e.data.dailyLessonLimit},id:"dailyLessonLimitScreen",label:"Daily Lesson Limit Upsell",prefetcher:ek,ctaOverrides:e=>e.data.dailyLessonLimit?.canUpgrade?{primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:'On click "Keep learning now", go to paywall',type:"redirect",variant:"keep-learning-now",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"})}:{description:'On click "Keep learning now", open paywall modal',type:"sideEffect",variant:"keep-learning-now"},secondaryCtaButton:{type:"goToNextStep",variant:"wait-until-tomorrow"}}:{primaryCtaButton:{description:'On click "Back to lessons", go to the course page',type:"redirect",variant:"daily-limit-back-to-lessons",getDestination:()=>({href:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),mode:"nativeClose",nativeDestination:"icp"})}}},{component:eT,condition:{description:"Did this completion finish the free level on the daily lesson plan?",isValid:e=>e.data.justCompletedFreeLevel},id:"freeLevelCompleteScreen",label:"Free Level Complete Upsell",prefetcher:eb,ctaOverrides:e=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:'On click "Learn more", go to paywall',type:"redirect",variant:"upsell-learn-more",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closeButtonType:"x",closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"})}:{description:'On click "Learn more", open paywall modal',type:"sideEffect",variant:"upsell-learn-more"},secondaryCtaButton:{type:"goToNextStep",variant:"maybe-later"}})},{component:ew,condition:{description:"Has user reached content limit?",isValid:e=>e.data.hasReachedContentLimit},id:"contentMeterScreen",label:"Content Meter Upsell",prefetcher:eC,ctaOverrides:e=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:'On click "Keep learning", go to paywall',type:"redirect",variant:"keep-learning-now",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"})}:{description:'On click "Keep learning now", open paywall modal',type:"sideEffect",variant:"keep-learning-now"},secondaryCtaButton:{type:"goToNextStep",variant:"wait-until-tomorrow"}})},{component:eS,condition:{description:"Show comparison table: (1) standalone when upsellVariant is comparisonTable, OR (2) after video ad for all users",isValid:e=>!e.data.hasReachedContentLimit&&("comparisonTable"===e.data.upsellVariant||(0,K.isVideoPremiumNudgeVariant)(e.data.upsellVariant))},id:"comparisonTableScreen",label:"Comparison Table Upsell",prefetcher:ef,ctaOverrides:e=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:"On click comparison table primary CTA, go to paywall",type:"redirect",variant:"comparison-table-primary",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closeButtonType:"x",closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0,skipMultiStepComparisonTable:!0}),mode:"nativeClose",nativeDestination:"paywallNextStep"})}:{description:"On click comparison table primary CTA, open paywall modal",type:"sideEffect",variant:"comparison-table-primary"},secondaryCtaButton:{type:"goToNextStep",variant:"comparison-table-secondary"}})},{component:eD,condition:{description:"Show the mature-user limited-time discount for free users",isValid:({data:e})=>"free"===e.userVariant&&"matureDiscount"===e.upsellVariant},id:"matureDiscountScreen",label:"Mature User Discount",prefetcher:eI,ctaOverrides:()=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{bridgeEvent:{eventName:"close",payload:{navigateTo:"paywall"},version:1},description:'On click "Claim 30% off Premium", go to native paywall',type:"triggerNativeAction",variant:"mature-discount-unlock-premium"}:{description:'On click "Claim 30% off Premium", open paywall modal',type:"sideEffect",variant:"mature-discount-unlock-premium"},secondaryCtaButton:{type:"goToNextStep",variant:"mature-discount-close"}})},{component:eN,condition:{description:"Has not reached content limit and a seasonal sale nudge is selected",tooltip:"Shows the active seasonal sale for eligible free users",isValid:e=>(({data:e})=>{let{discountName:t,hasReachedContentLimit:n,userVariant:a}=e;return"free"===a&&!n&&!!(0,H.getSaleCampaign)(t)&&"newYearSale"===e.upsellVariant})(e)},getPreloads:e=>{let t=(0,H.getSaleCampaign)(e?.ctx.data.discountName);return t?[u.riveWasmPreload,(0,u.getPreloadForRiveAsset)(t.riveHref)]:[]},id:"saleScreen",label:"Sale Promo",prefetcher:eR,ctaOverrides:e=>({primaryCtaButton:(0,x.nativeBridgeIsPresent)()?{description:'On click "Unlock Premium", go to paywall',type:"redirect",variant:"sale-unlock-premium",getDestination:()=>({href:(0,y.buildMultiStepPremiumUrl)({closePath:(0,y.buildCourseUrl)({courseSlug:e.contentInfo.courseSlug,learningPathSlug:e.contentInfo.learningPathSlug??null}),context:eq.PaywallLocation.ENDSTATE,isMultiStep:!0}),mode:"nativeClose",nativeDestination:"paywall"})}:{description:'On click "Unlock Premium", open paywall modal',type:"sideEffect",variant:"sale-unlock-premium"},secondaryCtaButton:{type:"goToNextStep",variant:"sale-skip"}})},{component:Q,condition:{description:"Should show jump-ahead level check nudge?",isValid:e=>{let t;return!!(t=N(e))&&e.data.jumpAheadLevelCheckNudge?.clientEligibility==="eligible"&&!!D(t)&&(!(0,T.isNativeApp)()||R())}},ctaOverrides:{primaryCtaButton:{description:'On click "Jump ahead", go straight to the level check node',type:"redirect",variant:"jump-ahead-start-level-check",getDestination:e=>(function(e){let t=N(e);if(!t)return{href:"/",mode:"web"};let n=D(t),a=n?.isLevelCheck?(0,A.updateQueryParams)(t,{[y.LEVEL_CHECK_JUMP_AHEAD_PARAM]:!0}):t;return n&&R()?{bridgeEvent:{eventName:"openContent",payload:{contentSlug:n.contentSlug,contentType:n.isLevelCheck?"level_check":"practice_set",courseSlug:n.courseSlug,levelSlug:n.levelSlug},version:1},href:a,mode:"nativeAction"}:{href:a,mode:"web"}})(e)},secondaryCtaButton:{type:"goToNextStep",variant:"jump-ahead-no-thanks"}},getPreloads:()=>[u.riveWasmPreload,(0,u.getPreloadForRiveAsset)(Y.endstateRefreshRiveAssetHref)],id:"jumpAheadLevelCheckNudgeScreen",label:"Jump Ahead Level Check Nudge",prefetcher:X},v]};e.s(["defaultEndstateFlow",0,eK],186286);let ez=["continue"],eW=async()=>{(0,f.preloadSounds)(ez)};e.s(["prefetcher",0,eW],60275),e.s(["Loading",0,()=>{if((0,n.useEffect)(()=>{eW()},[]),(0,n.useEffect)(()=>{let e=eK.nodes[0];e.prefetcher?.()},[]),(0,x.nativeBridgeIsPresent)())return null;let e=eK.nodes[0],r=e.getPreloads?.(null);return r&&0!==r.length?(0,t.jsx)(a.default,{children:r.map(e=>(0,t.jsx)("link",{...e},e.href))}):null}],107049)},491027,e=>{"use strict";var t,n=((t={}).Lesson="lesson",t.Level="level",t.Course="course",t.Practice="practice",t.PersonalizedPractice="personalized_practice",t.PreAssessment="pre_assessment",t.WarmUp="warm_up",t.LevelCheck="level_check",t.LevelTestOutFailed="level_test_out_failed",t);let a=["appDownloadNudgeScreen","assignmentCompleteScreen","saleScreen","matureDiscountScreen","bonusKeyScreen","comparisonTableScreen","contentCompletionScreen","contentCompletionScreenRedirect","contentMeterScreen","dailyLessonLimitScreen","firstLessonTrialPaywallScreen","freeLevelCompleteScreen","gamerKojiLessonCompletionScreen","habitScreen","jumpAheadLevelCheckNudgeScreen","levelInsertionScreen","kojiNextLessonScreen","leaguesScreen","preSignupScreen","progressPercentileScreen","pushOptInScreen","reviewCompletionScreen","reviewPromptScreen","streakChargesScreen","streaksScreen","twentyXLongerStreaksScreen","userResearchStudyScreen","personalizedPracticeScreen","videoAdScreen"];e.s(["CompletionType",()=>n,"isEndstateNodeId",0,function(e){return a.includes(e)},"isRedirectCTA",0,e=>"redirect"===e.type,"resolveCTAOverrides",0,function(e,t){return"function"==typeof e?e(t):e}])},994109,e=>{"use strict";var t=e.i(185322),n=e.i(130197),a=e.i(369124),r=e.i(524779);let o=["combining-terms-techdemo","identifying-regions-techdemo","finding-all-the-terms-techdemo"];e.i(305826);var i=e.i(430815);e.s(["useContentInfo",0,function(){let e=(0,t.useRouter)(),{chapterSlug:s,check_practice:l,courseSlug:c,from_llp:d,lessonSlug:u,levelCheckSlug:p,practiceSlug:m}=e.query,g=function(){let{checkPracticeSetSlug:e}=(0,n.useContext)(a.InContentEndstateContext);return e}(),h=function(){let{isCheckSetFlowLesson:e}=(0,n.useContext)(a.InContentEndstateContext);return e}(),y=function(){let{levelCheck:e}=(0,n.useContext)(a.InContentEndstateContext);return e}(),v=function(){let{practiceSetFlavor:e}=(0,n.useContext)(a.InContentEndstateContext);return e}();if(!e.isReady)return{contentInfo:null,error:null};if("string"!=typeof c||"string"!=typeof s||u&&"string"!=typeof u||m&&"string"!=typeof m||p&&"string"!=typeof p)return{contentInfo:null,error:Error(`Unexpected path for this page: ${e.query}`)};let f=u||m||p;if(!f)return{contentInfo:null,error:Error(`Missing content slug for this page: ${e.query}`)};let S=(0,r.parseLearningExperience)(e.query);return{contentInfo:{chapterSlug:s,checkPracticeSlug:g??("string"==typeof l?l:void 0),contentSlug:f,contentType:u?i.ContentType.Lesson:i.ContentType.PracticeSet,courseSlug:c,isAdaptivePracticeSet:"none"===s&&"none"!==c,isCheckSetFlowLesson:h,isDemo:o.includes(f),isPracticeFromLihp:!!(S===i.LearningExperience.LihpRecommendation&&!u&&m),learningExperience:S,learningPathSlug:"string"==typeof d?d:void 0,lessonSlug:u,levelCheck:y,practiceSetFlavor:v,practiceSlug:m},error:null}}],994109)},783792,e=>{"use strict";var t=e.i(489342),n=e.i(369862),a=e.i(203722),r=e.i(563871),o=e.i(69049),i=e.i(853396),s=e.i(200112),l=e.i(508609),c=e.i(407263),d=e.i(269807),u=e.i(359309);let p=[1,2,3,4,5,6,7,8,9,10],m={1:n.default,2:a.default,3:r.default,4:o.default,5:i.default,6:s.default,7:l.default,8:c.default,9:d.default,10:u.default};e.s(["formatTimeLeftMessage",0,(e,n)=>{if(!(e<0))return e>=t.secondsInDay?n.formatMessage({defaultMessage:"{days} {days, plural, =1 {day} other {days}} left",id:"sWajpx"},{days:Math.floor(e/t.secondsInDay)}):e>=t.secondsInHour?n.formatMessage({defaultMessage:"{hours} {hours, plural, =1 {hour} other {hours}} left",id:"9uVf7B"},{hours:Math.floor(e/t.secondsInHour)}):e>=t.secondsInMinute?n.formatMessage({defaultMessage:"{minutes} {minutes, plural, =1 {minute} other {minutes}} left",id:"Kpujap"},{minutes:Math.floor(e/t.secondsInMinute)}):n.formatMessage({defaultMessage:"{seconds} {seconds, plural, =1 {second} other {seconds}} left",id:"sghtb3"},{seconds:e})},"getLeaguesBackgroundImage",0,function(e){return m[p.includes(e)?e:1]}])},113344,433426,e=>{"use strict";var t=e.i(566806),n=e.i(130197),a=e.i(180462),r=e.i(147657);let o=(0,n.createContext)(null);e.s(["EndstateRiveFileProvider",0,({children:e})=>{let[i,s]=(0,n.useState)(!1),{riveFile:l,status:c}=(0,r.useRiveFileSafe)({src:i?a.endstateRefreshRiveAssetHref:void 0}),d=(0,n.useMemo)(()=>"success"===c&&l?{riveFile:l,status:"success"}:{riveFile:null,status:"success"===c?"failed":c},[l,c]),u=(0,n.useCallback)(()=>{s(!0)},[]),p=(0,n.useMemo)(()=>({endstateRive:d,startRiveLoading:u}),[d,u]);return(0,t.jsx)(o.Provider,{value:p,children:e})},"useEndstateRive",0,()=>{let e=(0,n.useContext)(o);if(!e)throw Error("useEndstateRive must be used within an EndstateRiveFileProvider");return e.endstateRive},"useStartEndstateRiveLoading",0,()=>{let e=(0,n.useContext)(o);if(!e)throw Error("useStartEndstateRiveLoading must be used within an EndstateRiveFileProvider");return e.startRiveLoading}],113344);var i=e.i(159726),s=e.i(397884),l=e.i(983455);let c="renderEndstate",d=(0,l.markStart)(c),u=(0,l.markEnd)(c),p=(0,l.measureEvent)(c),m=(0,s.createLogger)(`performance.measure-${c}`),g=null;e.s(["useMarkRenderEndstateEnd",0,function(){(0,n.useEffect)(()=>{if(g)try{var e;performance.mark(u);let t=performance.measure(p,d,u);e=t.duration,g&&(g.span.setAttribute("duration",e),g.extraAttributes={...g.extraAttributes,duration:e}),g.span.end();let{spanId:n,traceId:a}=g.span.spanContext();m.info("Time To Render Endstate",{duration:t.duration,spanId:n,traceId:a}),m.flush()}catch{}finally{g=null}},[])},"useMarkRenderEndstateStart",0,function({skip:e}){(0,n.useEffect)(()=>{if(!e){let e;return g={extraAttributes:e={...void 0,event:c},span:i.startInactiveSpan({attributes:e,name:c,op:"performance.measure"})},performance.mark(d),()=>{g=null}}},[e])}],433426)},723120,e=>{"use strict";var t=e.i(814412),n=e.i(997713),a=e.i(180462);let r={artboard:"MAIN_BlackFridayEndstate",fallbackSrc:"/images/endstate/nudges/black_friday_30_percent_off.svg",playAnimationTrigger:"playAnimation",riveHref:a.blackFridayEndstateRiveHref,stateMachine:"BlackFridayEndstate"},o=new Map([["Black Friday",{...r,seenStorageKey:"hasSeenSaleNudge:Black Friday"}],["Cyber Monday",{...r,seenStorageKey:"hasSeenSaleNudge:Cyber Monday"}],["Holiday",{artboard:"MAIN_HolidayEndstate",fallbackSrc:t.default,playAnimationTrigger:"playAnimation",riveHref:a.holidayEndstateRiveHref,seenStorageKey:"hasSeenSaleNudge:Holiday",stateMachine:"HolidayEndstate"}],["New Year",{artboard:"MAIN_NewYearsEndstate",fallbackSrc:n.default,playAnimationTrigger:"playAnimation",riveHref:a.newYearEndstateRiveHref,seenStorageKey:"hasSeenNewYearNudge",stateMachine:"NewYearsEndstate"}]]);e.s(["getSaleCampaign",0,e=>e?o.get(e):void 0],723120)},317589,e=>{"use strict";var t=e.i(723120),n=e.i(592518),a=e.i(407471);let r=["videoAd","natashaLoading","wesAndKeanu","natashaChair","archimedesFastForward","natashaBeach","archimedesKeys","amyAndAj"];[...r];let o=["newYearSale","comparisonTable","20xLongerStreaks","natashaLoading","wesAndKeanu","natashaChair","archimedesFastForward","amyAndAj","personalizedPractice"],i=["videoAd","natashaBeach","archimedesKeys","contentMeter"],s=(e,t)=>{let n=e.filter(e=>e!==t),a=Math.floor(Math.random()*n.length);return n[a]},l=["20xLongerStreaks","natashaLoading","wesAndKeanu","videoAd","amyAndAj","personalizedPractice"];e.s(["getPremiumNudgeVariant",0,function(e){let r,{discountId:c,discountName:d,hasReachedContentLimit:u,hidesFreeLevelNudges:p,justCompletedFirstLesson:m,lastSeenNudge:g,onDailyLessonPlan:h,user:y}=e;if(!(0,n.isUserEligibleForPremiumNudge)(y)||p)return null;let v=(0,t.getSaleCampaign)(d),f=!!v&&!u,S=v&&(0,a.safeStorage)("localStorage")?.getItem(v.seenStorageKey)==="true";return f&&!S?"newYearSale":m?"videoAd":h?s(f?[...l,"newYearSale"]:l,g):"mature-user-discount"===c?"matureDiscount":s((r=u?i:o,f?r:r.filter(e=>"newYearSale"!==e)),g)},"isVideoPremiumNudgeVariant",0,e=>r.some(t=>t===e)])},112677,e=>{"use strict";var t=e.i(60082),n=e.i(491027),a=e.i(681524);let r={continue:"unloaded","course-complete":"unloaded","leagues-placement-medium":"unloaded","leagues-unlocked-partone":"unloaded","lesson-complete":"unloaded","level-failed":"unloaded","level-mastered":"unloaded","level-passed":"unloaded","lightweight-choice":"unloaded","skill-check-failed":"unloaded","streak-celebration":"unloaded","streak-charge":"unloaded","streak-inlesson":"unloaded","welcome-to-leagues":"unloaded","welcome-to-leagues-earn-xp-to-get-ahead":"unloaded","welcome-to-leagues-level-up-each-week":"unloaded","xp-tally-1":"unloaded","xp-tally-2":"unloaded","xp-tally-3":"unloaded","xp-tally-4":"unloaded","xp-tally-5":"unloaded","xp-tally-final":"unloaded"};function o(e){if("unloaded"!==r[e])return;let n=new t.Howl({preload:!1,...(0,a.resolveSoundConfig)(e)});n.load(),r[e]="loading",n.on("load",()=>{r[e]="loaded"})}e.s(["getEndstateCompletionSoundAction",0,function({completion:e,isCheckSetFlowLesson:t=!1,score:a}){if(t)return a&&a.correct<a.total?"skill-check-failed":"lesson-complete";switch(e.completionType){case n.CompletionType.Course:return"course-complete";case n.CompletionType.Level:return"level-mastered";case n.CompletionType.Lesson:return"lesson-complete";case n.CompletionType.LevelCheck:switch(e.levelCheckOutcome){case"mastered":return"level-mastered";case"passed":return"level-passed";default:return"level-failed"}case n.CompletionType.LevelTestOutFailed:return"level-failed";case n.CompletionType.PersonalizedPractice:case n.CompletionType.Practice:case n.CompletionType.PreAssessment:case n.CompletionType.WarmUp:return"course-complete"}},"preloadSounds",0,function(e){e.forEach(o)}])},369124,e=>{"use strict";var t=e.i(130197);let n=()=>{},a={checkPracticeSetSlug:void 0,isCheckSetFlowLesson:void 0,optimisticEndstateQueryKey:null,practiceSetFlavor:void 0,preloadEndstate:n,setHasFinishedReview:n,showEndstate:n,updateOptimisticEndstate:n},r=(0,t.createContext)(a);e.s(["InContentEndstateContext",0,r,"defaultContext",0,a,"noop",0,n])},515132,e=>{"use strict";var t=e.i(882973);e.s(["differenceInMilliseconds",()=>t.default])},405018,e=>{"use strict";var t=e.i(437256);let n=t.gql`
    fragment PollerAndValidator on Endstate {
  localLastFetchTimestamp @client
  expiresAt
  isPreAssessment
  jumpAheadLevelCheckNudge {
    maxIncorrectOnCurrentSkillCheck
    minOverallSkillCheckSuccessRate
    priorCurrentLevelSkillCheckAnsweredCount
    priorCurrentLevelSkillCheckCorrectCount
    destinationUrl
  }
  userResearchStudy {
    studyId
    title
    subtitle
    surveyUrl
    eligibleCompletionTypes
  }
  dailyLessonLimit {
    actions
  }
  contentMeteringInfo {
    contentMetering {
      quotaRemaining
      quotaResetsAt
      quota
      endstate {
        options {
          action
          icon
          subtitle
          title
        }
        title
      }
      banner {
        subtitle
        title
      }
    }
  }
  completionInfo {
    courseCompleted
    currentLevel
    levelCompleted
    nextLevel
  }
  leaguesInfo {
    leagues {
      __typename
      ... on LeaguesLocked {
        xpToUnlockLeagues
      }
      ... on LeaguesInactive {
        advancementState
        advancementMessage
        advancementTitle
        currentLeague {
          iconUrl
          level
          name
        }
        currentWeek {
          endsAt
          joinBy
          startedAt
        }
        leagues {
          iconUrl
          level
          name
        }
        previousCohortResults {
          league {
            iconUrl
            level
            name
          }
          lottieAnimationUrl
          status
          subtitle
          title
        }
        welcomeToLeaguesDismissed
      }
      ... on LeaguesActive {
        advancementState
        advancementMessage
        advancementTitle
        currentLeague {
          iconUrl
          level
          name
        }
        currentWeek {
          endsAt
          joinBy
          startedAt
        }
        highestRankToDemote
        leaderboard {
          activeCohortXp
          avatarColor
          avatarUrl
          name
          prevRank
          rank
          uuid
        }
        lowestRankToPromote
        maxPlayers
        player {
          activeCohortXp
          avatarColor
          avatarUrl
          name
          prevRank
          rank
          uuid
        }
        previousCohortResults {
          league {
            iconUrl
            level
            name
          }
          lottieAnimationUrl
          status
          subtitle
          title
        }
        welcomeToLeaguesDismissed
      }
    }
    predictedLeagues {
      currentWeek {
        endsAt
        joinBy
        startedAt
      }
      leaderboard {
        activeCohortXp
        avatarColor
        avatarUrl
        name
        prevRank
        rank
        uuid
      }
      league {
        iconUrl
        level
        name
      }
      previousCohortResults {
        league {
          iconUrl
          level
          name
        }
        lottieAnimationUrl
        status
        subtitle
        title
      }
      highestRankToDemote
      lowestRankToPromote
      maxPlayers
      welcomeToLeaguesDismissed
    }
  }
  streakInfo {
    streakInfo {
      calendar {
        code
        currentDay
        highlighted
        streakChargeUsed
      }
      canIncreaseStreak
      canShowStreakAnimation
      currentStreakLength
      historicLongestStreakDays
      longestStreakDays
      maxNumStreakCharges
      numAvailableStreakCharges
      problemsAttemptedToday
      problemsAttemptedTotal
      problemsRequiredToday
      streakChargeEndstateDisplay
    }
  }
  xpInfo {
    bonuses {
      bonusXp
      description
    }
    canEarnLessonXp
    canEarnPracticeXp
  }
  isFirstLessonCompletion
  earnsKeyAction
  validate
}
    `;var a=e.i(531384),r=e.i(471001);e.i(893033),e.i(955992);let o={},i=t.gql`
    query GetOptimisticEndstate($courseSlug: String!, $chapterSlug: String!, $contentType: ContentType!, $contentSlug: String!, $learningPathSlug: String, $route: String!, $learningExperience: LearningExperience) {
  endstate(
    input: {contentSlug: $contentSlug, contentType: $contentType, context: {courseSlug: $courseSlug, chapterSlug: $chapterSlug, llpSlug: $learningPathSlug, learningExperience: $learningExperience}}
  ) {
    __typename
    ... on Endstate {
      ...PollerAndValidator
    }
    ... on APIErrorObjectNotFound {
      message
    }
    ... on APIErrorInvalidInput {
      fieldName
      message
    }
  }
  learningAccess {
    freeLevel {
      courseSlug
      levelSlug
    }
  }
  courseV2(input: {by: {slug: {slug: $courseSlug}}}) {
    __typename
    ... on Course {
      learningPathContext(learningPathSlug: $learningPathSlug) {
        learningPath {
          id
          colorScheme {
            s300
          }
        }
      }
    }
  }
  banner(route: $route) {
    countdownRemainingSeconds
    comparisonDiscount {
      percentOff
    }
    discountName
    discountPercentOff
    discountId
  }
  suggestedContent {
    recommendedCourseV4(slug: $courseSlug) {
      courseSlug
      contentItems {
        contentType
        chapterSlug
        contentSlug
        isContentComplete
      }
    }
  }
}
    ${n}`;e.s(["useGetOptimisticEndstateLazyQuery",0,function(e){let t={...o,...e};return r.useLazyQuery(i,t)},"useGetOptimisticEndstateQuery",0,function(e){let t={...o,...e};return a.useQuery(i,t)}],405018)},983455,e=>{"use strict";e.s(["isFPSEvent",0,function(e){return e.startsWith("FPS Snapshot ")||e.startsWith("FPS Monitor ")},"markEnd",0,function(e){return`${e}-end`},"markStart",0,function(e){return`${e}-start`},"measureEvent",0,function(e){return`${e}-duration`}])},147657,e=>{"use strict";e.i(212576);var t=e.i(130197),n=e.i(733373);e.s(["useRiveFileSafe",0,function(e){let[a,r]=(0,t.useState)({riveFile:null,status:"idle"});return((0,t.useEffect)(()=>{let t={buffer:e.buffer,src:e.src},a=null,o=!0;if(r({...t,riveFile:null,status:e.src?"loading":"idle"}),e.src)return(async()=>{try{(a=new n.RiveFile(e)).on(n.EventType.Load,()=>{o&&(a?.getInstance(),r({...t,riveFile:a,status:"success"}))}),a.on(n.EventType.LoadError,()=>{o&&r({...t,riveFile:null,status:"failed"})}),await a.init()}catch(e){if(!o)return;console.error(e),r({...t,riveFile:null,status:"failed"})}})(),()=>{o=!1,a?.cleanup()}},[e.src,e.buffer]),a.src!==e.src||a.buffer!==e.buffer)?{riveFile:null,status:e.src?"loading":"idle"}:{riveFile:a.riveFile,status:a.status}}])}]);

//# debugId=7efdfe5a-82ec-ecce-6567-5a40075fd57a