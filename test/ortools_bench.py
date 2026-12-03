"""Benchmark: solve the same instances with Google OR-Tools and compare."""
import json, sys, os
from ortools.constraint_solver import pywrapcp, routing_enums_pb2

SECS = int(sys.argv[1]) if len(sys.argv) > 1 else 10
inst = json.load(open(os.path.join(os.path.dirname(__file__), 'instances.json')))
SVC = 120

def route_cost(r, D, closed):
    t = D[0][r[0]]
    for a, b in zip(r, r[1:]): t += D[a][b]
    return t + (D[r[-1]][0] if closed else 0)

def solve(I):
    D, k, closed, mode = I['D'], I['k'], I['closed'], I['mode']
    n = len(D) - 1
    M = [[int(D[i][j]) if (j != 0 or closed) else 0 for j in range(n + 1)] for i in range(n + 1)]
    man = pywrapcp.RoutingIndexManager(n + 1, k, 0)
    rt = pywrapcp.RoutingModel(man)
    cb = rt.RegisterTransitCallback(lambda a, b: M[man.IndexToNode(a)][man.IndexToNode(b)])
    rt.SetArcCostEvaluatorOfAllVehicles(cb)
    q, rem = divmod(n, k)
    if mode == 'stops':
        cnt = rt.RegisterUnaryTransitCallback(lambda a: 0 if man.IndexToNode(a) == 0 else 1)
        rt.AddDimension(cnt, 0, q + (1 if rem else 0), True, 'Count')
        dim = rt.GetDimensionOrDie('Count')
        for v in range(k): dim.CumulVar(rt.End(v)).SetMin(q)
    else:
        tcb = rt.RegisterTransitCallback(lambda a, b: M[man.IndexToNode(a)][man.IndexToNode(b)] + (SVC if man.IndexToNode(a) != 0 else 0))
        rt.AddDimension(tcb, 0, 10**7, True, 'Time')
        rt.GetDimensionOrDie('Time').SetGlobalSpanCostCoefficient(10)
        cnt = rt.RegisterUnaryTransitCallback(lambda a: 0 if man.IndexToNode(a) == 0 else 1)
        rt.AddDimension(cnt, 0, n, True, 'Count')
        for v in range(k): rt.GetDimensionOrDie('Count').CumulVar(rt.End(v)).SetMin(1)
    p = pywrapcp.DefaultRoutingSearchParameters()
    p.first_solution_strategy = routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    p.local_search_metaheuristic = routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    p.time_limit.seconds = SECS
    sol = rt.SolveWithParameters(p)
    if not sol: return None
    routes = []
    for v in range(k):
        i, r = rt.Start(v), []
        i = sol.Value(rt.NextVar(i))
        while not rt.IsEnd(i): r.append(man.IndexToNode(i)); i = sol.Value(rt.NextVar(i))
        routes.append(r)
    costs = [route_cost(r, D, closed) if r else 0 for r in routes]
    return costs, routes

print(f"OR-Tools guided local search, {SECS}s per case (ours: 2.5s)")
wins = ties = losses = 0; diffs = []
for I in inst:
    res = solve(I)
    if not res: print('  no solution', I['k'], I['mode']); continue
    costs, routes = res
    ours_t, ours_m = I['oursTotal'], I['oursMax']
    if I['mode'] == 'stops':
        ot, om = sum(costs), None
        d = (ours_t - ot) / ot * 100; metric = f"total {ours_t/60:6.1f} vs OR-Tools {ot/60:6.1f} min"
    else:
        om = max(c + len(r) * SVC for c, r in zip(costs, routes)); ot = sum(costs)
        ours_span = max(c + len(r) * SVC for c, r in zip([None]*0 or [0]*0, [])) if False else None
        d = None; metric = f"total {ours_t/60:6.1f} vs {ot/60:6.1f} min"
    diffs.append((I, d, ot, om, routes))
    if d is not None:
        if d < -0.05: wins += 1
        elif d > 0.05: losses += 1
        else: ties += 1
    print(f"  k={I['k']} {I['mode']:5} {'loop' if I['closed'] else 'open'}  {metric}" + (f"  ({d:+.1f}%)" if d is not None else ''))
ds = [d for _, d, *_ in diffs if d is not None]
print(f"\nEqual-stops cases: ours better {wins}, same {ties}, OR-Tools better {losses}; avg difference {sum(ds)/len(ds):+.2f}% (negative = ours shorter)")
json.dump([{'k': I['k'], 'mode': I['mode'], 'closed': I['closed'], 'orTotal': ot, 'orSpan': om, 'orRoutes': r} for I, d, ot, om, r in diffs], open(os.path.join(os.path.dirname(__file__), 'ortools_out.json'), 'w'))
