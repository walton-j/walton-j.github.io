export type Point = [number, number];
export const capacities = [[5, 6], [1, 2], [1, 0], [0, 1]];
export const bounds = [100, 30, 6, 12];
export const variableNames = ['x', 'y', 's₁', 's₂', 's₃', 's₄'];
export const objectives = [
  { id: 'original', label: 'Original objective · 80x + 129y', coefficients: [80, 129] as Point },
  { id: 'x-weight', label: 'More weight on x · 150x + 129y', coefficients: [150, 129] as Point },
  { id: 'parallel', label: 'Multiple optima · 5x + 6y', coefficients: [5, 6] as Point },
];
const EPS = 1e-9;
export function feasible(point: Point) {
  return point.every(v=>v>=-EPS) && capacities.every((row,i)=>row[0]*point[0]+row[1]*point[1]<=bounds[i]+EPS);
}
export function cornerPoints(): Point[] {
  const lines = [...capacities.map((row,i)=>[...row,bounds[i]]), [-1,0,0], [0,-1,0]];
  const vertices: Point[]=[];
  for(let i=0;i<lines.length;i++) for(let j=i+1;j<lines.length;j++) {
    const [a,b,r]=lines[i], [c,d,s]=lines[j], determinant=a*d-b*c;
    if(Math.abs(determinant)<EPS) continue;
    const point:Point=[(r*d-b*s)/determinant,(a*s-r*c)/determinant];
    if(feasible(point) && !vertices.some(v=>Math.hypot(v[0]-point[0],v[1]-point[1])<EPS)) vertices.push(point);
  }
  const center=vertices.reduce((sum,v)=>[sum[0]+v[0]/vertices.length,sum[1]+v[1]/vertices.length] as Point,[0,0] as Point);
  return vertices.sort((a,b)=>Math.atan2(a[1]-center[1],a[0]-center[0])-Math.atan2(b[1]-center[1],b[0]-center[0]));
}
export function geometricSolution(c:Point) {
  const vertices=cornerPoints();
  const value=Math.max(...vertices.map(v=>c[0]*v[0]+c[1]*v[1]));
  return {vertices,value,optima:vertices.filter(v=>Math.abs(c[0]*v[0]+c[1]*v[1]-value)<1e-7)};
}
export interface SimplexStep {
  rows:number[][]; objective:number[]; basis:number[]; point:Point; value:number;
  entering:number|null; leaving:number|null; ratios:(number|null)[];
  optimal:boolean; alternate:boolean;
}
function pivot(rows:number[][],objective:number[],basis:number[],row:number,column:number) {
  const value=rows[row][column];rows[row]=rows[row].map(v=>v/value);
  for(let i=0;i<rows.length;i++) if(i!==row) {
    const factor=rows[i][column];rows[i]=rows[i].map((v,j)=>v-factor*rows[row][j]);
  }
  const factor=objective[column];for(let j=0;j<objective.length;j++) objective[j]-=factor*rows[row][j];
  basis[row]=column;
}
function leavingRow(rows:number[][],column:number) {
  let selected:number|null=null,ratio=Infinity;
  for(let i=0;i<rows.length;i++) if(rows[i][column]>EPS) {
    const current=rows[i][6]/rows[i][column];
    if(current<ratio-EPS){ratio=current;selected=i;}
  }
  return selected;
}
export function simplexSteps(c:Point):SimplexStep[] {
  const rows=capacities.map((row,i)=>[...row,...bounds.map((_,j)=>Number(i===j)),bounds[i]]);
  const objective=[-c[0],-c[1],0,0,0,0,0],basis=[2,3,4,5],steps:SimplexStep[]=[];
  const snapshot=(entering:number|null,leaving:number|null,optimal:boolean,alternate=false)=>{
    const point:Point=[0,0];basis.forEach((variable,i)=>{if(variable<2)point[variable]=rows[i][6];});
    steps.push({rows:rows.map(r=>[...r]),objective:[...objective],basis:[...basis],point,value:objective[6],entering,leaving,optimal,alternate,ratios:rows.map(r=>entering!==null && r[entering]>EPS?r[6]/r[entering]:null)});
  };
  for(let iteration=0;iteration<20;iteration++) {
    let entering:number|null=null;
    for(let j=0;j<6;j++) if(objective[j]<-EPS && (entering===null || objective[j]<objective[entering]-EPS)) entering=j;
    if(entering===null) {
      let alternateColumn:number|null=null,alternateRow:number|null=null;
      for(let j=0;j<6;j++) if(!basis.includes(j)&&Math.abs(objective[j])<EPS) {
        const row=leavingRow(rows,j);
        if(row!==null && rows[row][6]/rows[row][j]>EPS){alternateColumn=j;alternateRow=row;break;}
      }
      snapshot(alternateColumn,alternateRow,true);
      if(alternateColumn!==null && alternateRow!==null){pivot(rows,objective,basis,alternateRow,alternateColumn);snapshot(null,null,true,true);}
      return steps;
    }
    const leaving=leavingRow(rows,entering);
    if(leaving===null)throw new Error('The selected objective is unbounded.');
    snapshot(entering,leaving,false);pivot(rows,objective,basis,leaving,entering);
  }
  throw new Error('The lesson exceeded its pivot limit.');
}
