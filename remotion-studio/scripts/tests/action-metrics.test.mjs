import test from 'node:test';
import assert from 'node:assert/strict';
import {kneeFlexion, measurePose, checkIntent, checkArmAnatomy, checkActorOverlap, checkMoonwalk} from '../action-metrics.mjs';

const p=(x,y)=>({x,y});
const actor=(overrides={})=>({
  j:{hip:p(0,0),kneeL:p(-.5,1),kneeR:p(.5,1),ankleL:p(-1,2),ankleR:p(1,2),head:p(0,-2)},
  style:{headRadius:.5},pose:{torsoAngle:0},ground:3,sole:1,...overrides,
});
const camera={x:0,y:0,z:1};
const metric=(sampleActor=actor(),cam=camera)=>measurePose(sampleActor,cam,10);

test('kneeFlexion measures straight, right-angle, and rejects collapsed segments',()=>{
  assert.equal(kneeFlexion(p(0,0),p(0,1),p(0,2)),0);
  assert.equal(kneeFlexion(p(0,0),p(0,1),p(1,1)),90);
  assert.throws(()=>kneeFlexion(p(0,0),p(0,0),p(1,0)),/collapsed/i);
});

test('measurePose returns normalized framing, knee, lean, and planted metrics',()=>{
  const m=metric();
  assert.ok(Math.abs(m.top-0.25)<1e-12);
  assert.ok(Math.abs(m.bottom-0.8)<1e-12);
  assert.ok(Math.abs(m.frameShare-0.55)<1e-12);
  assert.equal(m.kneeL,0);
  assert.equal(m.kneeR,0);
  assert.equal(m.lean,0);
  assert.equal(m.planted,true);
});

test('measurePose accounts for zoom in normalized framing',()=>{
  const m=metric(actor(),{x:0,y:0,z:2});
  assert.ok(Math.abs(m.top-0)<1e-12);
  assert.ok(Math.abs(m.bottom-1.1)<1e-12);
  assert.ok(Math.abs(m.frameShare-1.1)<1e-12);
});

test('checkIntent rejects empty samples and requires every sample framed within maxShare',()=>{
  assert.ok(checkIntent([], {maxShare:.2}).length>0);
  const good=metric();
  assert.deepEqual(checkIntent([good],{maxShare:.7}),[]);
  const cropped=metric(actor({j:{...actor().j,head:p(0,-5.5)}}));
  assert.ok(checkIntent([good,cropped],{maxShare:.7}).length>0);
});

test('upright requires one simultaneously planted, straight-kneed, low-lean sample',()=>{
  const straight=metric();
  const bentActor=actor({j:{...actor().j,kneeL:p(-1.5,1)}});
  const bent=metric(bentActor);
  assert.ok(bent.planted);
  assert.ok(bent.kneeL>30);
  assert.ok(checkIntent([bent],{upright:true,maxKnee:10,maxLean:10}).length>0,
    'planted-but-bent pose must fail upright intent');
  const leaning=metric(actor({pose:{torsoAngle:25}}));
  assert.ok(checkIntent([bent,leaning],{upright:true,maxKnee:10,maxLean:10}).length>0,
    'different frames cannot combine planted/straight posture and low lean');
  assert.deepEqual(checkIntent([straight],{upright:true,maxKnee:10,maxLean:10}),[]);
});

test('airborne figure frameShare uses feet rather than ground',()=>{
  const jumping=actor({j:{hip:p(0,-2),kneeL:p(-.5,-1),kneeR:p(.5,-1),ankleL:p(-1,0),ankleR:p(1,0),head:p(0,-4)}});
  const m=metric(jumping);
  assert.ok(Math.abs(m.frameShare-0.55)<1e-12);
  assert.equal(m.planted,false);
});

test('checkHorizontal rejects off-screen X actor',()=>{
  const offRight=metric(actor({j:{hip:p(600,0),kneeL:p(599.5,1),kneeR:p(600.5,1),ankleL:p(599,2),ankleR:p(601,2),head:p(600,-2)}}));
  assert.equal(offRight.inFrameHorizontal,false);
  assert.ok(checkIntent([offRight],{maxShare:.7,checkHorizontal:true}).length>0);
});

test('maxNormalizedShare rejects zoomed-in kneeling actor',()=>{
  const kneeling=actor({j:{hip:p(0,1),kneeL:p(-.5,1.5),kneeR:p(.5,1.5),ankleL:p(-1,2),ankleR:p(1,2),head:p(0,0)}});
  const m=measurePose(kneeling,{x:0,y:0,z:0.5},10,1074);
  assert.ok(m.frameShare<0.45);
  assert.ok(m.normalizedScaleShare>1.0);
  assert.ok(checkIntent([m],{maxShare:.45,maxNormalizedShare:.50}).length>0);
});

test('minUprightFrames rejects 1-frame snap and accepts 4 consecutive upright frames',()=>{
  const straight=metric();
  const bent=metric(actor({j:{...actor().j,kneeL:p(-1.5,1)}}));
  assert.ok(checkIntent([bent,straight,bent,bent],{upright:true,maxKnee:10,maxLean:10,minUprightFrames:4}).length>0);
  assert.deepEqual(checkIntent([straight,straight,straight,straight],{upright:true,maxKnee:10,maxLean:10,minUprightFrames:4}),[]);
});

test('checkArmAnatomy rejects backward elbows and stomach-glued arms',()=>{
  const badElbow=actor({facing:1,j:{...actor().j,shoulder:p(0,0),elbowL:p(20,-30),wristL:p(50,0),elbowR:p(20,20),wristR:p(40,40)}});
  assert.ok(checkArmAnatomy(badElbow).length>0);
  const glued=actor({facing:1,j:{...actor().j,hip:p(0,90),shoulder:p(0,0),elbowL:p(-15,45),wristL:p(10,88),elbowR:p(15,45),wristR:p(15,88)}});
  assert.ok(checkArmAnatomy(glued,{requireActiveArms:true}).length>0);
  const good=actor({facing:1,j:{...actor().j,hip:p(0,90),shoulder:p(0,0),elbowL:p(-10,45),wristL:p(-16,105),elbowR:p(20,40),wristR:p(65,10)}});
  assert.deepEqual(checkArmAnatomy(good,{requireActiveArms:true}),[]);
  const invertedV=actor({facing:-1,j:{...actor().j,shoulder:p(0,0),elbowL:p(20,-28),wristL:p(45,15),elbowR:p(-20,20),wristR:p(-40,40)}});
  assert.ok(checkArmAnatomy(invertedV).some(m=>m.includes('Inverted-V upward elbow spike')));
});

test('checkActorOverlap and checkMoonwalk catch overlapping actors and backward sliding',()=>{
  const a=actor({id:'a',facing:-1,j:{...actor().j,hip:p(100,600)}});
  const b=actor({id:'b',facing:1,j:{...actor().j,hip:p(120,600)}});
  assert.ok(checkActorOverlap([a,b],{minSeparation:72}).length>0);
  assert.ok(checkMoonwalk(a,90).length>0);
  assert.deepEqual(checkMoonwalk(a,110),[]);
});
