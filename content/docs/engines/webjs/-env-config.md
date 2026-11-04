<div></div>

You can use the following environment variables to configure the global behavior of the [**WEBJS**]({{< relref "/docs/how-to/engines#webjs" >}}) engine:
- `WAHA_WEBJS_PUPPETER_ARGS=--single-process` - Add custom puppeter arguments so you can test it affects without waiting a new release (use it with cation)
- `WAHA_WEBJS_BACKUP_INTERVAL=5m` - how often to back up the session to PostgreSQL or MongoDB storage. Default `60s`, minimum `60s`. A longer interval means fewer writes, but an older backup to restore after a crash.
