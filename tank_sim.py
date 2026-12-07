"""Pretend water tank for OpenPLC: reads pump/valve, moves the water, writes the level."""
import time
from pymodbus.client import ModbusTcpClient

PUMP_IN, OUTLET_OUT, DEMAND = 2.0, 1.2, 0.3
level = 50.0
client = ModbusTcpClient("localhost", port=502)
client.connect()
while True:
    coils = client.read_coils(0, count=2).bits          # coil 0 = pump, coil 1 = outlet valve
    pump, outlet = coils[0], coils[1]
    level += (PUMP_IN if pump else 0) - (OUTLET_OUT if outlet else 0) - DEMAND
    level = max(0.0, min(110.0, level))
    client.write_register(1024, int(level))              # %MW0 = tank_level
    print(f"level {level:5.1f}%  pump={'ON ' if pump else 'OFF'}  outlet={'OPEN' if outlet else 'shut'}")
    time.sleep(0.5)