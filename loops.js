// Overlap decoded samples so encoder padding never touches a loop boundary.
// At the splice the new head is already playing, then continues at the
// very next original sample when AudioBufferSourceNode wraps to frame 0.
export function loopBuffer(context,source,seconds,overlap){
 const sr=source.sampleRate
 const start=Math.round(.12*sr)
 const end=Math.min(source.length-start,Math.round(seconds*sr))
 const frames=Math.min(Math.round(sr*overlap),Math.floor((end-start)/3))
 if(frames<2)throw Error('Loop needs a longer source')
 const length=end-start-frames
 const out=context.createBuffer(source.numberOfChannels,length,sr)
 for(let c=0;c<out.numberOfChannels;c++){
  const data=source.getChannelData(c),dest=out.getChannelData(c)
  dest.set(data.subarray(start+frames,end))
  for(let i=0;i<frames;i++){
   const angle=.5*Math.PI*i/(frames-1)
   dest[length-frames+i]=data[end-frames+i]*Math.cos(angle)+data[start+i]*Math.sin(angle)
  }
 }
 return out
}
