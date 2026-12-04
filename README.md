# Mantenimiento de Flota Vehicular — Avance 2

**Equipo 7:** Luis Diego Campos Murillo y Maria Belen Zuñiga Alvarado.

Sistema de mantenimiento de vehículos y equipos: activos, catálogos, usuarios por rol, solicitudes, diagnóstico, ejecución, técnicos, consumo de repuestos, costos e historial. El mantenimiento preventivo se basa en **kilómetros acumulados**, no en días.

## Arquitectura

- `src/MantenimientoFlota.Domain`: entidades, DTO, validaciones, contratos de repositorios, estados y reglas compartidas de transición/scoring.
- `src/MantenimientoFlota.Application`: casos de uso, permisos de negocio, evaluación preventiva y reportes.
- `src/MantenimientoFlota.Infrastructure`: EF Core, SQL Server, repositorios, migraciones, seeding y almacenamiento de imágenes.
- `src/MantenimientoFlota.Api`: HTTP, JWT, autorización, errores uniformes, registros y Scalar. SignalR es un módulo opcional de la investigación.
- `frontend/src`: páginas por funcionalidad, componentes reutilizables, hooks, esquemas Zod, servicios y cliente HTTP común.

Application depende solo de Domain y de sus bibliotecas de soporte; Infrastructure implementa los contratos definidos en Domain. La API compone ambas capas mediante inyección de dependencias.

El frontend consulta datos y acciones disponibles de la API; las reglas de transición, costos, preventivo y scoring se validan en el backend. Las agregaciones de reportes se ejecutan con LINQ traducido a SQL.

## Requisitos

.NET SDK 10, SQL Server accesible, Node.js vigente compatible con Vite y npm. Restaurar herramientas con `dotnet tool restore`. No se usa Create React App. Los archivos de configuración de ejemplo no contienen credenciales reales.

## Preparación desde una base vacía

Ejecutar desde la raíz del repositorio. Para la grabación usar **otra base**; conservar la base habitual. El ejemplo usa autenticación integrada de Windows y una instancia local; adaptar servidor/autenticación si es necesario.

```powershell
dotnet restore MantenimientoFlota.sln
dotnet tool restore
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=.;Database=MantenimientoFlotaDb_Avance2_Demo;Integrated Security=True;Encrypt=True;TrustServerCertificate=True" --project src/MantenimientoFlota.Api
dotnet user-secrets set "Seed:Admin:Password" "DemoFlota.2026!" --project src/MantenimientoFlota.Api
dotnet user-secrets set "Seed:Demo:Password" "DemoFlota.2026!" --project src/MantenimientoFlota.Api
dotnet user-secrets set "Jwt:Issuer" "MantenimientoFlota" --project src/MantenimientoFlota.Api
dotnet user-secrets set "Jwt:Audience" "MantenimientoFlota.Frontend" --project src/MantenimientoFlota.Api
dotnet user-secrets set "Jwt:ExpirationMinutes" "60" --project src/MantenimientoFlota.Api
dotnet user-secrets set "Cors:AllowedOrigins:0" "http://localhost:5173" --project src/MantenimientoFlota.Api

$claveBytes = New-Object byte[] 32
$generador = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $generador.GetBytes($claveBytes)
    dotnet user-secrets set "Jwt:Key" ([Convert]::ToBase64String($claveBytes)) --project src/MantenimientoFlota.Api
} finally { $generador.Dispose(); Remove-Variable claveBytes, generador }

$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet tool run dotnet-ef database update --project src/MantenimientoFlota.Infrastructure --startup-project src/MantenimientoFlota.Api
dotnet run --project src/MantenimientoFlota.Api --launch-profile https
```

API: `https://localhost:7090`. Scalar: `https://localhost:7090/scalar`. Al iniciar en Development se aplican las migraciones pendientes y los seeders idempotentes. Si el navegador pide confiar en el certificado local, configurar el certificado de desarrollo de .NET en el equipo; no desactivar la validación de TLS en código.

En otra terminal:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`. Reiniciar Vite después de modificar `.env`. No incluir claves JWT ni contraseñas en variables `VITE_`: se publican al navegador.

## Usuarios de demostración

En una base nueva, los ejemplos anteriores crean:

| Login | Rol | Contraseña del ejemplo |
|---|---|---|
| admin | Administrador | DemoFlota.2026! |
| coordinador | Coordinador/Técnico | DemoFlota.2026! |
| solicitante | Solicitante/Consulta | DemoFlota.2026! |

Son credenciales públicas de **demostración local**, no para producción. El seeder nunca reinicia contraseñas ni reactiva cuentas existentes. En una base anterior se conserva su contraseña original; cambiar el secreto no cambia el hash ya guardado.

Administrador mantiene catálogos y usuarios, aprueba/rechaza y gestiona el proceso. Coordinador consulta catálogos, diagnostica, ejecuta, registra trabajo/consumos y cierra. Solicitante consulta activos, crea solicitudes y solo ve sus propias órdenes e historiales relacionados. La API comprueba permisos aunque se escriba una URL manualmente. Token ausente/inválido: 401; rol o propietario no permitido: 403. El actor se obtiene del JWT, nunca del cuerpo HTTP.

## Datos para la defensa

Además de los datos base, `Avance2Seeder` crea `OM-AVANCE-ESTADO-0` a `OM-AVANCE-ESTADO-7`, una orden en cada estado. La orden de estado 5 tiene una línea pendiente para demostrar reposición y reanudación. `VEH-AVANCE-201` tiene preventivo Próximo (84%); `VEH-AVANCE-202` Vencido (106%). Otros activos no tienen lecturas y muestran Sin lecturas. Hay técnicos con distintas especialidades y repuestos con múltiples ofertas. Todos los cambios de las pruebas automáticas se realizan en bases QA nuevas; no se borran bases automáticamente.

## Matriz de transiciones

| Desde | Destinos | Permiso |
|---|---|---|
| Solicitada (0) | Diagnosticada (1), Cancelada (7) | Administrador / Coordinador |
| Diagnosticada (1) | Aprobada (2), Rechazada (3) | Solo Administrador |
| Diagnosticada (1) | Cancelada (7) | Administrador / Coordinador |
| Aprobada (2) | En ejecución (4), Cancelada (7) | Administrador / Coordinador |
| En ejecución (4) | Completada (6), Cancelada (7) | Administrador / Coordinador |
| En espera de repuesto (5) | En ejecución (4), Cancelada (7) | Administrador / Coordinador |
| Rechazada / Completada / Cancelada | Ninguno | Estados finales |

Diagnosticar requiere texto, especialidad y prioridad. Aprobar exige programación UTC que no sea anterior a la solicitud ni al día actual de Costa Rica. Crear una orden normal para un activo En mantenimiento responde 409; se admite Emergencia. Fuera de servicio y Dado de baja no admiten nuevas solicitudes. Solo Emergencia puede ejecutarse junto a otra orden activa del mismo activo.

Al ejecutar el activo pasa a En mantenimiento. Al completar/cancelar vuelve a Operativo solo si estaba En mantenimiento y no queda otra orden ejecutándose o esperando; un estado administrativo no se sobrescribe. Se conservan autor, fecha y observación; los cambios automáticos del activo identifican la orden origen.

## Transacciones y costos

Cambios de estado, historial, estado del activo, consumos y stock se guardan en transacciones serializables. Los bloqueos mutuos admiten hasta tres reintentos; cada intento empieza con datos y alertas nuevos. Si falla SQL se revierte la operación completa.

Un técnico debe estar disponible, poseer la especialidad y no estar duplicado. Horas positivas, hasta 400, con dos decimales. La tarifa se fija al asignarlo; el costo unitario se fija con el proveedor recomendado al registrar la línea. Cambios posteriores de tarifas/ofertas no alteran estos valores históricos. Importes en colones (CRC), cantidades y horas con dos decimales; subtotales redondeados a dos decimales alejándose del cero en los empates.

Si el stock no alcanza para todas las líneas de una solicitud, no se descuenta ninguna: quedan pendientes y la orden pasa a espera. La entrada de stock requiere Administrador y observación. Reanudar exige disponibilidad para todos los pendientes y los consume exactamente una vez. Cerrar exige técnicos/horas y ningún pendiente. Los pendientes se excluyen de subtotales y totales. El costo parcial se calcula al consultar; solo el total definitivo de Completada queda fijado al cierre.

**Cancelar durante ejecución o espera:** los consumos aplicados se conservan y no se reintegran; las líneas pendientes quedan como no consumidas. La cancelación requiere confirmación y no reabre la orden. Esta decisión conserva la trazabilidad de material realmente utilizado.

## Regla preventiva

Cada categoría tiene intervalo de mantenimiento en km y porcentaje de aviso (predeterminado 80%). El activo puede heredar ambos o definir excepciones. Uso = `max(0, kilometraje actual − base del último preventivo completado)`. Porcentaje = `uso / intervalo × 100`. Sin lecturas → Sin lecturas; sin intervalo positivo → Sin regla; desde el umbral hasta menos de 100% → Próximo; desde 100% → Vencido; antes → Al día.

Las lecturas son no decrecientes, con fecha UTC y autor del token. Evaluar es una consulta, no genera órdenes automáticamente. Solo Administrador genera desde Próximo/Vencido, únicamente para activos Operativos y sin otro preventivo abierto. Coordinador tiene consulta. Completar un preventivo actualiza la base al kilometraje actual dentro de la transacción. El paso del tiempo por sí solo no vence el preventivo: la variable elegida es **uso en kilómetros**.

## Scoring de proveedores

Se comparan precio y días de entrega de las ofertas del mismo repuesto. En ambos criterios menor es mejor. Normalización: `(máximo − valor) / (máximo − mínimo) × 100`. Si todos los valores del criterio son iguales, todos reciben 100 en ese criterio. Puntaje total = `70% precio + 30% plazo`; se muestra con dos decimales. Mayor puntaje gana. Desempates: menor precio, menor plazo y menor identificador. Sin ofertas no hay recomendado; con una oferta se recomienda esa oferta. Las consultas recalculan el resultado después de editar condiciones.

## Reportes escogidos

**Familia A: Dashboard general.** Inicio del Administrador y `/reportes/dashboard`: ocho estados, enlaces al listado filtrado, hasta diez alertas preventivas y repuestos bajo mínimo con faltante/proveedor recomendado. El filtro opcional de fechas afecta órdenes por fecha de solicitud; preventivos e inventario reflejan el momento actual. Las cuentas se agrupan en SQL, no en React. Intervalo sin resultados conserva las ocho tarjetas en cero y los mensajes vacíos.

**Familia B: Costos de la orden.** Acceso desde el detalle y `/ordenes/:id/costos`, para Administrador/Coordinador. Incluye cabecera, materiales, horas, tarifas/precios fijados, subtotales, porcentajes y total parcial/definitivo. Los pendientes no suman. Compara con otras órdenes Completadas del mismo tipo/prioridad, excluye la propia y obtiene cantidad/promedio con SQL. Diferencia = total actual − promedio. Banda esperada = promedio ±20%. Sin comparables se indica explícitamente; no se inventa promedio. Son criterios explicativos, no una predicción de costos.

Los reportes no escogidos son Carga técnica e Historial del activo como reporte analítico. Sí se conservan los historiales operativos del activo y de la orden.

## Diseño y accesibilidad

Paleta: azul petróleo para navegación/acción principal, fondo gris azulado claro, verde para éxito/operativo, ámbar para espera/próximo, rojo para bloqueo/vencido y gris para finales inactivos. Los estados combinan texto e icono. Misma tipografía Geist, texto auxiliar mínimo de 14 px, fechas `es-CR`, importes CRC. Menú agrupado y colapsable en tablet, tablas con desplazamiento horizontal. No hay una aplicación móvil ni modo oscuro separado. Formularios con etiquetas, validaciones y envío bloqueado; confirmaciones en acciones definitivas; errores de red con reintento y errores de negocio sin stack trace en pantalla.

## Investigación SignalR (opcional y separada del alcance del avance)

La tabla H18 del proyecto excluye notificaciones en tiempo real. Por eso `Research:SignalR:Enabled` es `false` por defecto: no se publica el Hub ni se muestra el acceso de alertas. La investigación conserva su demo integrada y se habilita **solo para esa demostración**, antes de iniciar la API:

```powershell
$env:Research__SignalR__Enabled = 'true'
dotnet run --project src/MantenimientoFlota.Api --launch-profile https
```

Para volver al perfil del proyecto, detener la API, quitar la variable y reiniciar:

```powershell
Remove-Item Env:Research__SignalR__Enabled -ErrorAction SilentlyContinue
```

Al habilitarse: `/hubs/stock` requiere JWT de Administrador/Coordinador; `SuscribirseStock` vuelve a comprobar la cuenta y registra la conexión en un grupo. Solo se publica al cruzar de stock normal a bajo mínimo y **después del commit**. El fallo de entrega no revierte el consumo confirmado. El cliente elimina eventos duplicados y conserva hasta veinte avisos de esa sesión. Al reconectar se suscribe y consulta inventario. No es una cola persistente: un desconectado recupera el estado actual, no los avisos perdidos. La conexión vive únicamente mientras está abierta la pantalla de alertas.

## Verificaciones y entrega

```powershell
dotnet build MantenimientoFlota.sln -c Release
cd frontend
npm run build
npm run lint
npm audit
```

Pruebas automatizadas: `tests/verificar_bloques_belen.py` (backend, permisos, atomicidad y concurrencia), `tests/verificar_signalr.py` (investigación, conexiones reales), y la prueba de cierre indicada en `docs/Cierre_Avance2.md`. Los scripts usan bases nuevas `MantenimientoFlotaDb_QA_Belen_*`; nunca ejecutar pruebas de escritura contra la base habitual. Compilar también `tests/SqlQa/SqlQa.csproj` en Release antes de correrlas. Python 3 y Node deben estar disponibles.

**Entrega:** Luis Diego prepara video, enlace GitLab y ZIP limpio; Maria Belen completa el Excel de verificación y sus evidencias. El tag `avance-2` debe apuntar al mismo commit del ZIP y del video. Excluir `bin`, `obj`, `node_modules`, `dist`, `.env`, secretos, logs y bases QA. Conservar `.env.example`, `package-lock.json` y todas las migraciones. No colocar contraseñas reales ni tokens en el video o en capturas. El tag se crea únicamente tras terminar las verificaciones del cierre.
