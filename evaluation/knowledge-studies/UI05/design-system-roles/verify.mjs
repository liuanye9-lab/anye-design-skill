import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {Hct,SchemeTonalSpot,MaterialDynamicColors,argbFromHex,hexFromArgb} from '@material/material-color-utilities';
import {webLightTheme,webDarkTheme,teamsHighContrastTheme} from '@fluentui/react-theme';
import {white,g100,buttonTokens} from '@carbon/themes';
import {theme} from 'antd';

// A deliberately small audit adapter, not a new design system. For the tested
// opaque sRGB surfaces, alpha is composited before WCAG 2.x relative luminance.
function rgba(s){
  if(/^#[0-9a-f]{3}$/i.test(s))s='#'+s.slice(1).split('').map(x=>x+x).join('');
  if(/^#[0-9a-f]{6}$/i.test(s))return [...s.slice(1).match(/../g).map(x=>parseInt(x,16)),1];
  const m=s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/);
  if(!m)throw new Error('Unsupported color: '+s);
  return [Number(m[1]),Number(m[2]),Number(m[3]),m[4]===undefined?1:Number(m[4])];
}
function luminance(rgb){return rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*v,0)}
function contrast(fg,bg){
  const f=rgba(fg),b=rgba(bg);assert.equal(b[3],1,'background must be opaque');
  const composite=f.slice(0,3).map((v,i)=>f[3]*v+(1-f[3])*b[i]);
  const a=luminance(composite),c=luminance(b);return (Math.max(a,c)+.05)/(Math.min(a,c)+.05);
}
assert.equal(contrast('#000','#fff'),21);assert.equal(contrast('rgba(0,0,0,0)','#fff'),1);
const roles=['reading text','secondary text','action label','error message'];
const mk=(system,mode,variant,tokens,source)=>{
  const {canvas,body,secondary,action,onAction,error}=tokens;
  const pairs=[[body,canvas],[secondary,canvas],[onAction,action],[error,tokens.errorSurface??canvas]];
  return {system,mode,variant,source,tokens,pairs:pairs.map(([fg,bg],i)=>{
    const value=contrast(fg,bg);return {role:roles[i],fg,bg,ratio:Number(value.toFixed(4)),pass:value>=4.5};
  })};
};
const material=(dark,level=0)=>{
  const s=new SchemeTonalSpot(Hct.fromInt(argbFromHex('#356a53')),dark,level);
  const get=k=>hexFromArgb(MaterialDynamicColors[k].getArgb(s));
  return mk('Material 3',dark?'dark':'light',level?'higher contrast':'generated brand',{canvas:get('surface'),body:get('onSurface'),secondary:get('onSurfaceVariant'),action:get('primary'),onAction:get('onPrimary'),error:get('error')},'SchemeTonalSpot with seed #356a53; onSurfaceVariant on surface is our chosen text placement');
};
const fluent=(t,mode)=>mk('Fluent 2',mode,'upstream theme',{canvas:t.colorNeutralBackground1,body:t.colorNeutralForeground1,secondary:t.colorNeutralForeground2,action:t.colorBrandBackground,onAction:t.colorNeutralForegroundOnBrand,error:t.colorStatusDangerForeground1},'Fluent v9 web themes; Teams high-contrast sample separately');
const carbon=(t,mode,k)=>mk('Carbon',mode,'upstream theme',{canvas:t.background,body:t.textPrimary,secondary:t.textSecondary,action:buttonTokens.buttonPrimary[k],onAction:t.textOnColor,error:t.textError},'Carbon core themes + actual primary-button component token');
const spectrumData=Object.assign({},...['color-palette','semantic-color-palette','color-aliases'].map(f=>JSON.parse(readFileSync(new URL('node_modules/@adobe/spectrum-tokens/src/'+f+'.json',import.meta.url),'utf8'))));
function resolveToken(key,mode,visited=new Set()){
  assert.ok(!visited.has(key),'alias cycle '+key);visited.add(key);
  const d=spectrumData[key];assert.ok(d,'missing token '+key);
  const v=(d.sets?d.sets[mode]:d)?.value;
  assert.equal(typeof v,'string','unresolved token '+key);
  return v.startsWith('{')?resolveToken(v.slice(1,-1),mode,visited):v;
}
const spectrum=mode=>{
  const g=k=>resolveToken(k,mode);
  return mk('Spectrum',mode,'upstream aliases',{canvas:g('background-base-color'),body:g('neutral-content-color-default'),secondary:g('neutral-subdued-content-color-default'),action:g('accent-background-color-default'),onAction:g('static-white-text-color'),error:g('negative-content-color-default')},'Spectrum generated compatibility tokens, recursive mode-aware aliases');
};
const ant=(mode,custom=false)=>{
  const t=theme.getDesignToken({algorithm:mode==='dark'?theme.darkAlgorithm:theme.defaultAlgorithm,...(custom?{token:{colorPrimary:mode==='dark'?'#215aaa':'#2457a7',colorError:mode==='dark'?'#e66b6b':'#a51f22'}}:{})});
  return mk('Ant Design',mode,custom?'task-specific seed':'upstream theme',{canvas:t.colorBgContainer,body:t.colorText,secondary:t.colorTextSecondary,action:t.colorPrimary,onAction:t.colorTextLightSolid,error:t.colorErrorText},'Ant getDesignToken; authored custom button and error placements, not full Ant component styles');
};
const base=[material(false),material(true),fluent(webLightTheme,'light'),fluent(webDarkTheme,'dark'),fluent(teamsHighContrastTheme,'high contrast'),carbon(white,'light','whiteTheme'),carbon(g100,'dark','g100'),spectrum('light'),spectrum('dark'),ant('light'),ant('dark')];
const fluentPaired=mk('Fluent 2','dark','paired status surface',
  {...base[3].tokens,errorSurface:webDarkTheme.colorStatusDangerBackground1},
  'Authored alternate placement with Fluent danger foreground and danger background aliases');
const probes=[material(false,1),material(true,1),fluentPaired,ant('light',true),ant('dark',true)];
const rows=[...base,...probes];
for(const row of rows)assert.equal(row.pairs.length,4);
assert.equal(new Set(base.map(r=>r.system)).size,5);
assert.ok(base.some(r=>r.pairs.some(p=>!p.pass)),'a contrast boundary should be visible');
assert.ok(probes.every(r=>r.pairs.every(p=>p.pass)),'all tested alternate bindings meet the authored threshold');
assert.equal(base.flatMap(r=>r.pairs).filter(p=>!p.pass).length,4,'retain expected authored boundary observations');
const crossMode=contrast(base[0].tokens.onAction,base[1].tokens.action);
const results={scope:'Four authored normal-text placements on solid sRGB surfaces, not a system certification or aesthetic score. Native Apple HIG is reference only, not an installed web theme.',standard:'WCAG 2.2 SC 1.4.3, 4.5:1 for normal text',rows,negativeControl:{description:'Material light onPrimary copied onto the dark primary background (role is not transferable independently)',fg:base[0].tokens.onAction,bg:base[1].tokens.action,ratio:Number(crossMode.toFixed(4)),pass:crossMode>=4.5}};
assert.ok(!results.negativeControl.pass,'mixing modes should fail for this seed');
writeFileSync(new URL('results.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
for(const r of rows)console.log(r.system,r.mode,r.variant,r.pairs.map(p=>p.role+': '+p.ratio+(p.pass?'':' FAIL')).join(' | '));
console.log('cross-mode negative control',results.negativeControl);
console.log('PASS: '+rows.length+' actual theme/variant combinations, '+rows.length*4+' calculated pairs.');
