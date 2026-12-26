# Docker

Follow "Rules for the checklist" in `ONBOARDING.md`. If the checklist has items for Docker, mark
them. If it does not, only tell the user the result.

Use this file only if "Local environment" in `PROJECT.md` uses Docker, the hosting runs
containers, or the project uses Supabase on the computer. The `docker` skill explains how to
use it every day.

Official pages:
- Install: https://docs.docker.com/get-started/get-docker/
- License of Docker Desktop: https://docs.docker.com/subscription-billing/desktop-license/
- Memory on Windows: https://learn.microsoft.com/windows/wsl/wsl-config
- Memory on macOS and Linux: https://docs.docker.com/desktop/settings-and-maintenance/settings/

## Installed and running
| Check | If it fails |
|---|---|
| `docker --version` | Docker is not installed |
| `docker info --format "{{.ServerVersion}}"` | It is installed but not running. Ask the user to open Docker Desktop, or to start the service on Linux |
| `docker compose version --short` returns 2.24.4 or later | Propose updating Docker |

To install it, ask first and follow the `terminal` skill:

| System | Recommend |
|---|---|
| Windows and macOS | Docker Desktop. On Windows, with WSL 2 |
| WSL | Docker Desktop on Windows, with the integration for that distribution turned on |
| Linux | Docker Engine with the Compose plugin |

- Docker Desktop is free for personal use, education, and companies with fewer than 250
  employees and less than 10 million dollars of revenue a year. Larger companies and governments
  need a paid plan. Tell the user before installing it.
- On Linux, being in the `docker` group gives administrator rights. Say so before proposing it.

## Memory
Docker should use about half of the memory of the computer. That is already the default in
Docker Desktop and in WSL 2, so check before you change anything.

1. Read the memory that Docker has: `docker info --format "{{.MemTotal}}"`, in bytes.
2. Compare it with the memory of the computer:

   | System | Command |
   |---|---|
   | Windows | `(Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory` in PowerShell |
   | macOS | `sysctl -n hw.memsize` |
   | Linux | `free -b` |

3. If it is between 40% and 60%, it is right. If not, show both numbers and propose the change:

   | System | Where |
   |---|---|
   | Windows with WSL 2 | The WSL Settings application, or `memory` under `[wsl2]` in `%UserProfile%\.wslconfig` |
   | macOS, Windows with Hyper-V, and Docker Desktop on Linux | Docker Desktop, in Settings, Resources, Advanced |
   | Docker Engine on Linux | There is no general limit, and `MemTotal` shows all the memory. Set a limit for each service in `compose.yaml`, so that together they stay under half |

On Windows, the limit covers everything that runs in WSL, not only Docker. It applies after
`wsl --shutdown`, which closes every WSL window and stops the containers. Ask before changing the
file, because it is outside the project, and again before that command. Keep the other values of
the file.
