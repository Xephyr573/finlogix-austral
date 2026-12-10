# FinLogix Austral - LogixPortal + LogixPay-API (TI3062)

Plataforma en AWS (Multi-AZ) definida con CloudFormation y desplegada con un pipeline DevSecOps en GitHub Actions.

- `frontend/` - LogixPortal (Nginx sin root, puerto 8080)
- `backend/` - LogixPay-API (Node, puerto 3000)
- `template.yaml` - Infraestructura como codigo
- `.github/workflows/devsecops.yml` - Pipeline con 3 Security Gates (Gitleaks, Checkov, Trivy) y despliegue

## Secrets requeridos en GitHub (Settings > Secrets and variables > Actions)

`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN` (credenciales temporales del Learner Lab; se renuevan cada vez que se reinicia el laboratorio).
