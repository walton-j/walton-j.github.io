"""M/M/1 and M/M/c: exact averages and a small FIFO simulation."""

from heapq import heapreplace
from math import isfinite
from random import Random


def queue_metrics(arrival, service, servers=1):
    if not isfinite(arrival) or not isfinite(service) or arrival < 0 or service <= 0:
        raise ValueError("Use a nonnegative arrival rate and a positive service rate.")
    if not isinstance(servers, int) or isinstance(servers, bool) or servers < 1:
        raise ValueError("The server count must be a positive integer.")
    load = arrival / (servers * service)
    if load >= 1:
        raise ValueError("No finite steady-state averages when arrival >= capacity.")
    offered = arrival / service
    term, total = 1.0, 1.0
    for n in range(1, servers):
        term *= offered / n
        total += term
    tail = term * offered / servers / (1 - load)
    wait_probability = tail / (total + tail)
    wait = wait_probability / (servers * service - arrival)
    return {
        "utilization": load,
        "wait_probability": wait_probability,
        "queue_length": arrival * wait,
        "wait_hours": wait,
        "system_hours": wait + 1 / service,
        "system_length": arrival * (wait + 1 / service),
    }


def simulate_queue(arrival, service, servers=1, customers=100_000, warmup=5_000, seed=41):
    queue_metrics(arrival, service, servers)
    if arrival == 0 or customers <= 0 or warmup < 0:
        raise ValueError("Simulation needs positive arrivals/customers and nonnegative warmup.")
    rng = Random(seed)
    available = [0.0] * servers
    clock, total_wait = 0.0, 0.0
    for customer in range(customers + warmup):
        clock += rng.expovariate(arrival)
        start = max(clock, available[0])
        finish = start + rng.expovariate(service)
        heapreplace(available, finish)
        if customer >= warmup:
            total_wait += start - clock
    return total_wait / customers


if __name__ == "__main__":
    for servers in (1, 3):
        exact = queue_metrics(arrival=10, service=12, servers=servers)
        simulated = simulate_queue(arrival=10, service=12, servers=servers)
        print(f"M/M/{servers}")
        print(f"  Exact mean wait:     {60 * exact['wait_hours']:.3f} minutes")
        print(f"  Simulated mean wait: {60 * simulated:.3f} minutes")
