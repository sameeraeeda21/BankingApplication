# NovaBank (complete version)

`backend/` comes from `Banking-Microservices (3).zip`, `frontend/` from `novabank-with-validations`.

## Run

Needs Java 17+, Maven, Node and MySQL.
First copy `secrets.env.example` to `secrets.env` and put your MySQL login and a random token key in it.
Kafka is started for you. In PowerShell, from this folder:

```powershell
.\start-all.ps1
```

If PowerShell blocks the script, run `powershell -ExecutionPolicy Bypass -File .\start-all.ps1`.
Wait a minute or two after it starts, then use http://localhost:3000.
Stop the frontend with Ctrl+C, then run `.\stop-all.ps1`.

## First admin

On a new, empty database the first user can be created without logging in (choose your own password):

```powershell
Invoke-RestMethod -Method Post http://localhost:8080/auth/users -ContentType application/json -Body '{"username":"admin","password":"CHANGE-ME","role":"ADMIN"}'
```

After that only an admin can create users. Customers get their login when an admin creates them on the Customers page.

## Who can do what

- The gateway checks the login token on every request.
- Admins can use everything. Customers can only see and use their own profile and accounts.
- The services listen on this computer only, so they cannot be called around the gateway.

## Not ready for real use

- The database login and token key are read from `secrets.env`, which git ignores.
- Everything runs over plain HTTP and is set up for one computer, not for hosting.

## Other limits

- A deactivated customer can still log in, but cannot move money.
- Customer search only looks at the customers on the current page.
- Audit reports were removed from the dashboard: no service provides them.
