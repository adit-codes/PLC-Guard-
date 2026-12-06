PROGRAM WaterTank
  VAR
    tank_level AT %MW0 : INT;       (* 0 to 100 percent, written by the plant simulator *)
    pump AT %QX0.0 : BOOL;          (* TRUE = pump ON *)
    outlet_valve AT %QX0.1 : BOOL;  (* TRUE = valve OPEN *)
    alarm_light AT %QX0.2 : BOOL;   (* TRUE = light ON *)
  END_VAR

  (* Normal rule: start the pump when the tank is low *)
  IF tank_level < 20 THEN
    pump := TRUE;
  END_IF;

  (* Safety rule ONE: stop the pump when the tank is nearly full *)
  IF tank_level > 90 THEN
    pump := FALSE;
  END_IF;

  (* Safety rule 2: open the outlet if the tank is dangerously full *)
  IF tank_level > 95 THEN
    outlet_valve := TRUE;
  ELSIF tank_level < 50 THEN
    outlet_valve := FALSE;
  END_IF;

  (* Display rule: alarm light when the tank is high *)
  alarm_light := tank_level > 85;
END_PROGRAM


CONFIGURATION Config0
  RESOURCE Res0 ON PLC
    TASK Main(INTERVAL := T#50ms, PRIORITY := 0);
    PROGRAM Inst0 WITH Main : WaterTank;
  END_RESOURCE
END_CONFIGURATION
