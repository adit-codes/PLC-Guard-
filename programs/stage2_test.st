
PROGRAM Stage2Test

VAR
    temperature : REAL := 25.0;
    pressure : INT := 10;
    counter : DINT := 0;
    alarm : BOOL := FALSE;
END_VAR

IF (temperature + 5.0) >= 30.0 AND NOT (pressure < 5) THEN
    counter := counter + 1;
    alarm := TRUE;
ELSIF temperature - 2.0 <= 20.0 OR pressure MOD 2 = 0 THEN
    alarm := FALSE;
ELSE
    counter := counter * 2;
END_IF;

END_PROGRAM
