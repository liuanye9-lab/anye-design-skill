// Deterministic, fictional local scheduling exercise. No network, no real deliveries or authorization claims.
export const stores=[{id:"north",name:"北岸店",manager:"林店长",sales:16480,orders:172},{id:"south",name:"南桥店",manager:"周店长",sales:12720,orders:136}];
export function draft(){return {time:"08:00",zone:"Asia/Shanghai",report:"sales",scope:"own",recipients:["north","south"],fresh:true}}
export function initialState(){return {settings:draft(),phase:"draft",error:null,token:0,snapshot:null,events:[],commitCount:0}}
export function validate(c){
 const issues=[];
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time))issues.push("time");
 if(c.zone!=="Asia/Shanghai")issues.push("zone");
 if(c.report!=="sales")issues.push("report");
 if(!c.recipients.length||new Set(c.recipients).size!==c.recipients.length||c.recipients.some(id=>!stores.some(x=>x.id===id)))issues.push("recipient");
 if(c.scope!=="own")issues.push("scope");
 if(!c.fresh)issues.push("fresh");
 return issues
}
export function preview(c){
 if(validate(c).length)return [];
 return c.recipients.map(id=>{const s=stores.find(x=>x.id===id);return {recipient:s.manager,store:s.name,storeId:s.id,orders:s.orders,sales:s.sales,time:c.time,zone:c.zone}});
}
const event=(state,name,changes={})=>({...state,...changes,events:[...state.events,name]});
export function transition(state,action){
 switch(action.type){
  case "edit":
   if(!["draft","failed","review"].includes(state.phase))return state;
   if(!Object.keys(state.settings).includes(action.key))return state;
   return event(state,"edit:"+action.key,{settings:{...state.settings,[action.key]:action.value},phase:"draft",error:null,snapshot:null});
  case "review":{
   if(!["draft","failed"].includes(state.phase))return state;
   const issues=validate(state.settings);
   return issues.length?event(state,"review:blocked",{phase:"draft",error:issues.join(",")}):event(state,"review:ready",{phase:"review",error:null,snapshot:preview(state.settings)})
  }
  case "back":
   if(state.phase!=="review")return state;
   return event(state,"review:back",{phase:"draft",snapshot:null});
  case "start":
   if(!["review","failed"].includes(state.phase)||validate(state.settings).length||!state.snapshot)return state;
   return event(state,"save:start",{phase:"saving",error:null,token:state.token+1});
  case "settle":
   if(state.phase!=="saving"||action.token!==state.token)return state;
   return action.ok?event(state,"save:success",{phase:"scheduled",commitCount:state.commitCount+1}):event(state,"save:failure",{phase:"failed",error:"network"});
  case "cancel":
   if(state.phase!=="saving")return state;
   return event(state,"save:cancel",{phase:"review",token:state.token+1,error:null});
  case "pause":
   if(state.phase!=="scheduled")return state;
   return event(state,"schedule:pause",{phase:"paused"});
  case "resume":
   if(state.phase!=="paused")return state;
   return event(state,"schedule:resume",{phase:"scheduled"});
  default:return state
 }
}
