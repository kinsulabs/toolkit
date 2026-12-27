# Dates in the database

The examples are for PostgreSQL. `database` says how to create the migrations.

## 1. Fields
```sql
CREATE TABLE appointments (
  id           uuid PRIMARY KEY,
  starts_local timestamp  NOT NULL, -- what the person chose: 2027-03-15 09:00
  time_zone    text        NOT NULL, -- America/Santiago
  starts_at    timestamptz NOT NULL, -- calculated, to order and to search
  created_at   timestamptz NOT NULL DEFAULT now()
);
```

- **`timestamptz` does not save a zone.** It converts to UTC and keeps only the moment. That is why an appointment also
  needs `time_zone`.
- **`timestamp` without zone is only for the local hour of an appointment.** Never use it for a moment, and never use
  `timetz`.
- The backend calculates `starts_at` when it saves. `starts_local` and `time_zone` are the truth.
- Name the moments with `_at` and the days with `_date`: `paid_at`, `due_date`. The limits of a period can say it with
  their name, such as `valid_from`, `valid_until`, and `period_start`.
- Validate `time_zone` in the backend with `isTimeZoneName`. The database can use a different version of the list.
- `companies` has its own `time_zone`. The one of each user is in `user_preferences`, as `database` says.
- Keep the database, the server, and the logs in UTC.

## 2. Searching and grouping by day
Calculate the start and the end in the backend, and search with them. An index on `paid_at` works this way:
```sql
SELECT currency, sum(total_amount) FROM payments
WHERE paid_at >= $1 AND paid_at < $2
GROUP BY currency;
```

To group by day, give the zone of the owner to the database:
```sql
SELECT (paid_at AT TIME ZONE $1)::date AS day, currency, sum(total_amount)
FROM payments
WHERE paid_at >= $2 AND paid_at < $3
GROUP BY day, currency
ORDER BY day;
```
Two currencies are never added, as `money` says.

Without the zone, a sale of December 31 at 8:00 p.m. in Bogotá appears in January.

## 3. When a country changes its clock
1. Update the packages of the system, Node.js, and the database, because each one has its own copy of the time zones.
2. Calculate `starts_at` again for the future appointments of that zone, from `starts_local` and `time_zone`.
3. This changes data, so follow "Changing or deleting data" of `database`. Do not touch past appointments.

Do not prepare a job for this before the product has appointments.

Official pages:
- https://www.postgresql.org/docs/current/datatype-datetime.html
- https://wiki.postgresql.org/wiki/Don't_Do_This
- https://supabase.com/docs/guides/database/managing-timezones
- https://data.iana.org/time-zones/tzdb/NEWS
- https://www.w3.org/TR/timezone/
