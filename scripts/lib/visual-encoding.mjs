/** Quantitative visual encoding / crop geometry; no human perception claims. */
export function circleRadius(value,maxValue,maxRadius){
 if(![value,maxValue,maxRadius].every(Number.isFinite)||value<0||maxValue<=0||maxRadius<=0||value>maxValue)throw new RangeError("Invalid magnitude");
 return maxRadius*Math.sqrt(value/maxValue);
}
export function cropRect({sourceWidth,sourceHeight,boxWidth,boxHeight,positionX=.5,positionY=.5,fit="cover"}){
 if(![sourceWidth,sourceHeight,boxWidth,boxHeight,positionX,positionY].every(Number.isFinite)||Math.min(sourceWidth,sourceHeight,boxWidth,boxHeight)<=0||positionX<0||positionX>1||positionY<0||positionY>1||!["cover","contain"].includes(fit))throw new RangeError("Invalid crop");
 const s=(fit==="cover"?Math.max:Math.min)(boxWidth/sourceWidth,boxHeight/sourceHeight);
 const x=(boxWidth-sourceWidth*s)*positionX,y=(boxHeight-sourceHeight*s)*positionY;
 const left=Math.max(0,-x/s),top=Math.max(0,-y/s),right=Math.min(sourceWidth,(boxWidth-x)/s),bottom=Math.min(sourceHeight,(boxHeight-y)/s);
 return {scale:s,x,y,left,top,right,bottom,sourceAreaFraction:(right-left)*(bottom-top)/(sourceWidth*sourceHeight),note:"Visible source rectangle, not visual attention or subject recognition."};
}
export function rectCoverage(crop,subject){
 if(![subject.left,subject.top,subject.right,subject.bottom].every(Number.isFinite)||subject.right<=subject.left||subject.bottom<=subject.top)throw new RangeError("Invalid subject proxy");
 const overlap=Math.max(0,Math.min(crop.right,subject.right)-Math.max(crop.left,subject.left))*Math.max(0,Math.min(crop.bottom,subject.bottom)-Math.max(crop.top,subject.top));
 return overlap/((subject.right-subject.left)*(subject.bottom-subject.top));
}
