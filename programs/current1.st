PROGRAM 

VAR
    temperature : REAL := 28.0;
    pressure : INT := 10;
    counter : DINT := 0;
    alarm : BOOL := FALSE;
END_VAR

IF (temperature + 5.0) > 30.0 AND NOT (pressure < 5) THEN
    counter := counter + 2;
    alarm := TRUE;
ELSIF temperature - 2.0 <= 20.0 AND pressure MOD 2 = 0 THEN
    alarm := FALSE;
    counter := counter + 1;
ELSE
    counter := counter * 3;
END_IF;

END_PROGRAM