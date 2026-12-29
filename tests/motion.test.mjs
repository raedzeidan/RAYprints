import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MotionPresence,motionDelta,reducedMotion,haptic} from '../src/motion.js';

test('motion delta ignores subpixel shifts and moves surviving cards from their previous position',()=>{
 assert.equal(motionDelta(null,{x:0,y:0}),null);
 assert.equal(motionDelta({x:10,y:20},{x:10.5,y:20.5}),null);
 assert.deepEqual(motionDelta({x:10,y:90},{x:10,y:30}),{x:0,y:60});
 assert.deepEqual(motionDelta({x:20,y:30},{x:70,y:40}),{x:-50,y:-10});
});
test('closed presence renders no interactive content; open presence keeps its child',()=>{
 const child=React.createElement('button',null,'إغلاق');
 assert.equal(renderToStaticMarkup(React.createElement(MotionPresence,{active:false},child)),'');
 assert.match(renderToStaticMarkup(React.createElement(MotionPresence,{active:true},child)),/<button>إغلاق<\/button>/);
});
test('motion and haptics safely degrade when browser capabilities are unavailable',()=>{
 assert.equal(reducedMotion(),false);
 assert.doesNotThrow(()=>haptic());
});
