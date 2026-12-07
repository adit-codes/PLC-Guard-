PROGRAM WaterTank
  VAR
    tank_level AT %MW0 : INT;
    pump AT %QX0.0 : BOOL;
    outlet_valve AT %QX0.1 : BOOL;
    alarm_light AT %QX0.2 : BOOL;
  END_VAR

  (* Normal rule: start pump when tank is low *)
  IF tank_level < 20 THEN
    pump := TRUE;
  END_IF;

  (* FAULT 1: Incorrect safety condition *)
  (* Pump remains ON even when tank is dangerously full *)
  IF tank_level > 90 THEN
    pump := TRUE;
  END_IF;

  (* FAULT 2: Outlet valve opens only at a low tank level *)
  IF tank_level > 95 THEN
    outlet_valve := FALSE;
  ELSIF tank_level < 50 THEN
    outlet_valve := TRUE;
  END_IF;

  (* FAULT 3: Alarm disabled *)
  alarm_light := FALSE;

END_PROGRAM


CONFIGURATION Config0
  RESOURCE Res0 ON PLC
    TASK Main(INTERVAL := T#50ms, PRIORITY := 0);
    PROGRAM Inst0 WITH Main : WaterTank;
  END_RESOURCE
END_CONFIGURATION