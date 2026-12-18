import data from '../examples/guild/guild-planning.json';
export const guildMaterials = data.materials;
export const guildRecipes = data.recipes;
export interface GuildInputs {
  attempts: number; doses: number; safetyPercent: number;
  players: Record<string, number>; ready: Record<string, number>;
  stock: Record<string, number>; rates: Record<string, number>;
}
export function guildPlan(input: GuildInputs, afterGathering = false) {
  const counts = [input.attempts, input.doses, input.safetyPercent, ...guildRecipes.flatMap(r=>[input.players[r.id],input.ready[r.id]]), ...guildMaterials.map(m=>input.stock[m.id])];
  if (!counts.every(n=>Number.isSafeInteger(n)&&n>=0) || input.attempts<1 || input.attempts>30 || input.doses<1 || input.doses>2 || input.safetyPercent<100 || input.safetyPercent>200 || guildRecipes.some(r=>input.players[r.id]>25) || guildMaterials.some(m=>input.stock[m.id]>100000) || guildRecipes.some(r=>input.ready[r.id]>100000)) throw new Error('Use whole, nonnegative quantities within the displayed limits. FoS must be 1.00–2.00.');
  if (guildMaterials.some(m=>m.rate!==null && (!Number.isFinite(input.rates[m.id]) || input.rates[m.id]<=0 || input.rates[m.id]>1000))) throw new Error('Each herb needs a farming rate greater than zero and no more than 1,000 units/hour.');
  const demand = guildRecipes.map(recipe=>{
    const base = input.players[recipe.id]*input.attempts*input.doses;
    const target = Math.ceil(base*input.safetyPercent/100);
    return {...recipe,base,target,need:Math.max(0,target-input.ready[recipe.id])};
  });
  const required: Record<string,number> = Object.fromEntries(guildMaterials.map(m=>[m.id,0]));
  for(const recipe of demand) for(const id of ['tea','vial',recipe.herb]) required[id]+=recipe.need;
  const materials = guildMaterials.map(material=>{
    const shortage = Math.max(0,required[material.id]-input.stock[material.id]);
    return {...material,stock:input.stock[material.id],rate:material.rate===null?null:input.rates[material.id],required:required[material.id],shortage,minutes:material.rate===null?0:60*shortage/input.rates[material.id]};
  });
  const priority = materials.filter(m=>m.rate!==null && m.shortage>0).sort((a,b)=>b.minutes-a.minutes||a.name.localeCompare(b.name));
  const available = Object.fromEntries(materials.map(m=>[m.id,m.stock+(afterGathering?m.shortage:0)]));
  const crafted = demand.map(()=>0);
  while(available.tea>0 && available.vial>0) {
    let selected=-1;
    for(let j=0;j<demand.length;j++) {
      const recipe=demand[j];
      if(crafted[j]>=recipe.need || available[recipe.herb]<=0) continue;
      const coverage=(input.ready[recipe.id]+crafted[j])/recipe.target;
      if(selected===-1 || coverage<(input.ready[demand[selected].id]+crafted[selected])/demand[selected].target) selected=j;
    }
    if(selected===-1) break;
    crafted[selected]++;available.tea--;available.vial--;available[demand[selected].herb]--;
  }
  const production=demand.map((recipe,j)=>({...recipe,ready:input.ready[recipe.id],craft:crafted[j],finished:input.ready[recipe.id]+crafted[j],unfilled:Math.max(0,recipe.need-crafted[j])}));
  return {demand,materials,priority,production,leftovers:available,totalMinutes:priority.reduce((sum,m)=>sum+m.minutes,0)};
}
