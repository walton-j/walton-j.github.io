import listing from '../examples/gogrocery/sample-listing.html?raw';

export interface GroceryItem { name: string; group: string; portions: number; prices: number[]; }
export const groceryItems: GroceryItem[] = [...listing.matchAll(/<article\s+([^>]+)>/g)].map(match => {
  const fields = Object.fromEntries([...match[1].matchAll(/(data-[\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]));
  return { name: fields['data-name'], group: fields['data-group'], portions: Number(fields['data-portions']), prices: fields['data-prices'].split(',').map(Number) };
});
export const groceryGroups = ['Grains', 'Protein', 'Produce'];

export function chooseBasket(days: number, budget: number, week: number) {
  const needs: Record<string, number> = { Grains: 2 * days, Protein: days, Produce: days };
  let best: { cost: number; portions: number; quantities: number[] } | null = null;
  for (let code = 0; code < 4 ** groceryItems.length; code++) {
    const quantities = groceryItems.map((_, i) => Math.floor(code / 4 ** (groceryItems.length - i - 1)) % 4);
    const cost = quantities.reduce((sum, q, i) => sum + q * groceryItems[i].prices[week], 0);
    const portions = quantities.reduce((sum, q, i) => sum + q * groceryItems[i].portions, 0);
    if (cost > budget || portions > 70) continue;
    if (!groceryGroups.every(group => quantities.reduce((sum, q, i) => sum + (groceryItems[i].group === group ? q * groceryItems[i].portions : 0), 0) >= needs[group])) continue;
    if (!best || cost < best.cost || (cost === best.cost && portions < best.portions)) best = { cost, portions, quantities };
  }
  return best;
}

export function categoryPrices(group: string) {
  const items = groceryItems.filter(item => item.group === group);
  const index = Array.from({ length: 8 }, (_, week) => items.reduce((sum, item) => sum + 100 * item.prices[week] / item.prices[0], 0) / items.length);
  const mean = index.reduce((sum, p) => sum + p, 0) / index.length;
  const variability = 100 * Math.sqrt(index.reduce((sum, p) => sum + (p - mean) ** 2, 0) / index.length) / mean;
  return { index, variability };
}

export function queueMetrics(arrival: number, service: number, servers: number) {
  if (!Number.isFinite(arrival) || !Number.isFinite(service) || arrival < 0 || service <= 0 || !Number.isInteger(servers) || servers < 1) throw new Error('Use nonnegative arrivals, positive service, and a whole server count.');
  const utilization = arrival / (servers * service);
  if (utilization >= 1) return null;
  const offered = arrival / service;
  let term = 1, total = 1;
  for (let n = 1; n < servers; n++) { term *= offered / n; total += term; }
  const tail = term * offered / servers / (1 - utilization);
  const waitProbability = tail / (total + tail);
  const waitHours = waitProbability / (servers * service - arrival);
  return { utilization, waitProbability, waitHours, systemHours: waitHours + 1 / service, queueLength: arrival * waitHours, systemLength: arrival * (waitHours + 1 / service) };
}

export interface InventoryRow { day: number; demand: number; packs: number; remaining: number; expired: number; missing: number; cost: number; }
export function inventoryPlan(shelfLife: number, wasteCost: number, demand = [2, 1, 3, 2, 4, 1, 2]) {
  const capacity = 12, packSize = 4;
  function step(stock: number[], packs: number, needed: number) {
    const inventory = [...stock, packs * packSize];
    if (inventory.reduce((a, b) => a + b, 0) > capacity) return null;
    let missing = needed;
    for (let age = 0; age < shelfLife; age++) { const used = Math.min(inventory[age], missing); inventory[age] -= used; missing -= used; }
    const expired = inventory[0], remaining = inventory.slice(1);
    const cost = packs * packSize * 100 + (packs ? 150 : 0) + expired * wasteCost + missing * 600 + remaining.reduce((a, b) => a + b, 0) * 15;
    return { remaining, cost, expired, missing };
  }
  const memo = new Map<string, { cost: number; orders: number[] }>();
  function solve(day: number, stock: number[]): { cost: number; orders: number[] } {
    if (day === demand.length) return { cost: 0, orders: [] };
    const key = `${day}:${stock.join(',')}`;
    if (memo.has(key)) return memo.get(key)!;
    let best = { cost: Infinity, orders: [] as number[] };
    for (let packs = 0; packs <= 3; packs++) {
      const result = step(stock, packs, demand[day]);
      if (!result) continue;
      const future = solve(day + 1, result.remaining);
      if (result.cost + future.cost < best.cost) best = { cost: result.cost + future.cost, orders: [packs, ...future.orders] };
    }
    memo.set(key, best); return best;
  }
  const initial = Array(shelfLife - 1).fill(0) as number[];
  function replay(orders: number[]) {
    let stock = [...initial];
    return orders.map((packs, day): InventoryRow => {
      const result = step(stock, packs, demand[day])!; stock = result.remaining;
      return { day: day + 1, demand: demand[day], packs, remaining: stock.reduce((a, b) => a + b, 0), expired: result.expired, missing: result.missing, cost: result.cost };
    });
  }
  const optimized = replay(solve(0, initial).orders);
  let stock = [...initial];
  const baselineOrders = demand.map(needed => {
    const packs = Number(stock.reduce((a, b) => a + b, 0) + packSize <= capacity);
    stock = step(stock, packs, needed)!.remaining; return packs;
  });
  return { optimized, dailyPack: replay(baselineOrders) };
}
