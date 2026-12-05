PROGRAM WaterTankControl

VAR
    tank_level : REAL;
    pump : BOOL;
    high_level_alarm : BOOL;
END_VAR

IF tank_level <= 30.0 THEN
    pump := TRUE;
ELSIF tank_level >= 99.0 THEN
    pump := FALSE;
END_IF;

IF tank_level >= 99.0 THEN
    high_level_alarm := TRUE;
ELSE
    high_level_alarm := FALSE;
END_IF;

pump := TRUE;

END_PROGRAM
