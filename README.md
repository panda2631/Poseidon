# AgenciaFront Next

Aplicación Next.js 14 (App Router) para las agencias `moya` y `vio`. El tenant activo se define con `NEXT_PUBLIC_TENANT` y todo el branding, endpoints y URLs se resuelven desde `src/tenants`.

## Requisitos

- Node.js 20
- npm

## Desarrollo local

```bash
copy .env.example .env.local
npm install
npm run dev
```

Variables importantes:

- `NEXT_PUBLIC_TENANT`: `moya` o `vio`.
- `API_KEY`: key del backend. Es **solo servidor**; no debe llevar prefijo `NEXT_PUBLIC_`.
- `NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_API_URL_CLOUD`: URLs internas y de Cloud Functions si se sobrescriben.
- `NEXT_PUBLIC_LOGIN_URL`, `NEXT_PUBLIC_STORAGE_URL` y URLs de servicios externos por tenant.
- `NEXT_PUBLIC_OPERATOR_ID`, `NEXT_PUBLIC_APP_VERSION`, `NEXT_PUBLIC_REALM_APP_ID`.

Las llamadas del navegador pasan por route handlers del servidor:

- `/api/backend/*` -> `tenant.api.baseURL`
- `/api/cloud/*` -> `tenant.api.cloudURL`
- `/api/auth/login` -> `tenant.endpoints.login`

El proxy agrega el header `api_key` usando `API_KEY` del servidor. Si falta, responde `500` sin llamar al backend. Las variables `NEXT_PUBLIC_*` se incorporan en tiempo de build.

## Scripts

```bash
npm run dev      # desarrollo
npm run lint     # ESLint (debe terminar sin errores)
npm run build    # build de producción
npm start        # servidor Next de producción
```

Actualmente `npm run lint` termina sin errores y conserva warnings preexistentes de `react-hooks/exhaustive-deps` y `<img>`.

## Despliegue en App Engine

El proyecto usa `app.yaml` con runtime Node.js 20 y `next start`; las rutas SSR y los proxies requieren un servidor Node, por lo que el `firebase.json` estático del proyecto CRA legacy no se utiliza aquí.

1. Configura `build_env_variables` y `env_variables` de `app.yaml` con el tenant y las variables públicas necesarias (`moya` o `vio`).
2. Inyecta `API_KEY` en el despliegue mediante CI/secretos; no guardes el valor real en el repositorio.
3. Verifica y despliega:

```bash
npm run lint
npm run build
gcloud app deploy app.yaml --project agenciamoya-qa
```

Para producción usa el proyecto correspondiente (`agenciamoya-1ef6b`) y confirma antes el tenant y las URLs de servicios externos. `NEXT_PUBLIC_*` debe estar presente al compilar porque se inlinea en el bundle cliente.
