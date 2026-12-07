# Backend data

Backend-owned persistent data is kept here. The `approved/` subfolder contains the validated trusted ST baseline for each PLC, saved under a hash of its normalized PLC ID. That baseline is required by the live analysis endpoint and is intentionally ignored by Git as local trusted program data.

Do not copy active Docker source over an approved baseline. Use the approved-program upload flow to replace a baseline only when the new source has been reviewed and authorized.
