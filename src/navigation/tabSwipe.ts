import { motion } from '../theme/tokens/motion';

// Finger moves left to reveal the next tab, right to reveal the previous.
// A short intentional flick is allowed; diagonal/vertical drags never switch.
export function resolveTabSwipe(index:number,count:number,dx:number,dy:number,vx:number):number{
  const p=motion.tabSwipe;
  if(![index,count,dx,dy,vx].every(Number.isFinite)||count<1||index<0||index>=count||!Number.isInteger(index))return index;
  if(Math.abs(dx)<Math.abs(dy)*p.directionRatio)return index;
  const distance=Math.abs(dx);
  const deliberate=distance>=p.distance||(distance>=p.flickDistance&&Math.abs(vx)>=p.flickVelocity&&Math.sign(dx)===Math.sign(vx));
  if(!deliberate)return index;
  return Math.min(count-1,Math.max(0,index+(dx<0?1:-1)));
}
