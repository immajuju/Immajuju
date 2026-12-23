// Alpha-trimmed cells. Feet remain on the path when switching poses.
const cells = [[26,8,319,398],[448,42,333,357],[834,44,414,339],
 [44,420,306,408],[445,450,343,364],[853,426,340,394],
 [42,836,318,401],[389,959,428,225],[823,833,416,402]];
export function pose207(c, sheet, index, x, y, width, angle=0, lift=0) {
  const [a,b,w,h]=cells[index];
  c.save();
  c.translate(x,y);
  c.fillStyle="rgba(83,40,16,.19)";
  c.beginPath();
  c.ellipse(0,0,width*.37,5,0,0,Math.PI*2);
  c.fill();
  c.translate(0,-lift);
  c.rotate(angle);
  c.drawImage(sheet,a,b,w,h,-width/2,-width*h/w,width,width*h/w);
  c.restore();
}
export function journey(actor) {
  return actor.path.reduce((d,p,i,arr)=>{
    const from=i?arr[i-1]:actor.at;
    return d+Math.hypot(p[0]-from[0],p[1]-from[1]);
  },0);
}
