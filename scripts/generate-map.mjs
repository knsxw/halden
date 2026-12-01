import fs from 'node:fs';
import {geoConicConformal,geoPath,geoArea} from 'd3-geo';
import {feature,merge,mesh} from 'topojson-client';
const us=JSON.parse(fs.readFileSync('data/us.json')),world=JSON.parse(fs.readFileSync('data/world.json')),lakes=JSON.parse(fs.readFileSync('data/lakes.json'));
const projection=geoConicConformal().parallels([29.5,45.5]).rotate([106,0]).center([0,40]).scale(1).translate([0,0]);
const anchors=[[-123,49,539,343],[-117.16,32.72,539,600],[-80.5,25.1,1009,733],[-67,45,1107,402]].map(([x,y,u,v])=>[...projection([x,y]),u,v]);
const mean=k=>anchors.reduce((s,p)=>s+p[k],0)/anchors.length, mx=mean(0),my=mean(1),mu=mean(2),mv=mean(3);
const scale=anchors.reduce((s,p)=>s+(p[0]-mx)*(p[2]-mu)+(p[1]-my)*(p[3]-mv),0)/anchors.reduce((s,p)=>s+(p[0]-mx)**2+(p[1]-my)**2,0);
projection.scale(scale).translate([mu-scale*mx,mv-scale*my]).precision(.2);
function simplify(a,t=.35){if(a.length<3)return a;const [x,y]=a[0],[u,v]=a.at(-1);let max=0,idx=0;for(let i=1;i<a.length-1;i++){const [p,q]=a[i],n=(u-x)**2+(v-y)**2,r=n?Math.max(0,Math.min(1,((p-x)*(u-x)+(q-y)*(v-y))/n)):0,d=Math.hypot(p-x-r*(u-x),q-y-r*(v-y));if(d>max){max=d;idx=i;}}return max>t?[...simplify(a.slice(0,idx+1),t).slice(0,-1),...simplify(a.slice(idx),t)]:[a[0],a.at(-1)];}
function path(g){let parts=[],points=[];const flush=closed=>{if(!points.length)return;let area=Math.abs(points.reduce((s,p,i)=>{const q=points[(i+1)%points.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);if(!closed||area>=1.6){let p=simplify(points);parts.push(p.map((a,i)=>(i?'L':'M')+a.map(v=>v.toFixed(2)).join(',')).join('')+(closed?'Z':''));}points=[]};geoPath(projection,{moveTo(x,y){flush(false);points=[[x,y]]},lineTo(x,y){points.push([x,y])},closePath(){flush(true)}})(g);flush(false);return parts.join('');}
const groups={west:[2,4,6,8,15,16,30,32,35,41,49,53,56],midwest:[17,18,19,20,26,27,29,31,38,39,46,55],south:[1,5,10,11,12,13,21,22,24,28,37,40,45,47,48,51,54],northeast:[9,23,25,33,34,36,42,44,50]};
const states=us.objects.states.geometries;const regions=Object.fromEntries(Object.entries(groups).map(([key,ids])=>[key,path(merge(us,states.filter(s=>ids.includes(+s.id)&&![2,15].includes(+s.id))))]));
regions.canada=path(feature(world,world.objects.countries.geometries.find(g=>+g.id===124)));
const regionOf=id=>Object.keys(groups).find(k=>groups[k].includes(+id));
const borders=path(mesh(us,us.objects.states,(a,b)=>a!==b&&regionOf(a.id)!==regionOf(b.id)));
const coast=path(mesh(world,world.objects.countries,(a,b)=>a===b&&[124,840].includes(+a.id)));
const lakeFeatures=lakes.features.filter(f=>{let c=f.geometry.coordinates.flat(Infinity);return c.some((v,i)=>i%2===0&&v< -50&&v> -170)&&c.some((v,i)=>i%2===1&&v>25&&v<80)});
const lakePath=path({type:'FeatureCollection',features:lakeFeatures});
const data={regions,borders,coast,lakes:lakePath,anchors:anchors.map((a,i)=>({target:a.slice(2)}))};
fs.writeFileSync('data/map.json',JSON.stringify(data));
let html=fs.readFileSync('index.html','utf8');html=html.replace(/\/\* MAP_DATA_START \*\/[\s\S]*?\/\* MAP_DATA_END \*\//,'/* MAP_DATA_START */'+JSON.stringify(data)+'/* MAP_DATA_END */');fs.writeFileSync('index.html',html);console.log('Generated geographic paths from US Atlas, World Atlas, and Natural Earth.');
