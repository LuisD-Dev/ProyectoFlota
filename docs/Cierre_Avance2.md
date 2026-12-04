# Cierre técnico del Avance 2 — Equipo 7

Fecha: 03/12/2026. Autores: Luis Diego Campos Murillo y Maria Belen Zuñiga Alvarado.

Este documento registra cambios y verificaciones. La tabla oficial la completa Maria Belen con evidencia real del video o rutas del repositorio; no se han inventado minutos ni modificado el Excel externo.

## Cambios incluidos

- Contratos de persistencia y archivos en `Domain/Repositories`; Application ya no referencia Infrastructure. Se conservan los cuatro proyectos y la separación frontend en páginas/componentes/hooks/esquemas/servicios.
- Reglas de transición en `Domain/Constants/FlujoOrden.cs`; la API devuelve acciones disponibles, permisos de registro y totales. La interfaz no mantiene otra matriz de transiciones.
- Bloqueos de solicitudes por estado del activo, excepción de Emergencia, programación no anterior a hoy, diagnóstico/prioridad obligatorios y observación en rechazo/cancelación y estados administrativos.
- Estado operativo conservado correctamente si existe otra orden activa; historial automático relacionado con la orden origen.
- Lecturas no decrecientes con fecha/autor; reglas preventivas por categoría y excepciones por activo; evaluación Al día/Próximo/Vencido/Sin lecturas/Sin regla; generación sin duplicados y reinicio de base al completar.
- Entrada administrativa de stock trazable; consumo pendiente atómico, reanudación con stock suficiente, cantidades disponibles/faltantes y costos parciales/finales en API.
- Scoring precio/plazo normalizado con ponderación 70/30, desempates estables, recomendación visible y precio fijado según la oferta recomendada.
- Reporte Familia A Dashboard general y Familia B Costos de la orden. Agregaciones SQL y comparación de costos con muestra/tolerancia documentadas en README.
- Órdenes filtradas/paginadas en SQL; días en estado actual; historiales paginados del más reciente al anterior, nombres de responsables y aislamiento por propietario.
- Filtros de usuarios y técnicos, cantidad de especialidades, protección visual de la propia cuenta, cantidad de activos/umbral en categorías, estado preventivo en activos y faltante en repuestos.
- Vista previa y carga de imagen en formularios de activos; estado y kilometraje no se cambian desde la edición general.
- Menú agrupado, datos de sesión visibles, estados con iconos, progreso de órdenes, texto auxiliar legible y revisión de tablet a 768 px. Carga de páginas por demanda sin advertencia de paquete grande.
- README actualizado, `.env.example`, dos migraciones incrementales y seeder adicional con tres roles, ocho estados, stock insuficiente y preventivos próximos/vencidos.
- SignalR conservado para investigación, deshabilitado por defecto en el perfil del proyecto por H18; se habilita explícitamente con `Research__SignalR__Enabled=true`.

## Verificaciones

- Backend: **185 verificaciones correctas**, con HTTP real y SQL Server en base QA nueva.
- SignalR: **49 verificaciones correctas**, con cliente Node y conexiones reales; su runner habilita el módulo de investigación.
- Compilación Release y de la configuración QA: correcta, sin advertencias ni errores.
- Build y lint del frontend: correctos. Auditoría npm: cero vulnerabilidades. NuGet no reportó paquetes vulnerables en la revisión.
- Migraciones desde vacío comprobadas en los runners; el modelo coincide con el snapshot.
- Prueba visual real: login, dashboard y enlace a filtro, orden en espera con faltante, entrada de stock, reanudación, asignación elegible, horas, cierre, costos definitivos, usuario actual protegido y menú a 768 px.

Las bases QA se conservan para revisión y no se borran automáticamente. No se modificaron los secretos ni la base habitual para ejecutar estas pruebas. El éxito de los casos no sustituye la defensa ni garantiza ausencia absoluta de defectos.

## Rutas de evidencia para la tabla de Maria Belen

| Rubros | Dónde comprobar |
|---|---|
| A1–A3, A6–A7, A15 | `Domain/Repositories`, `Domain/Constants/FlujoOrden.cs`, `Application/Implementation/OrdenProcesoService.cs`, `OrdenMantenimientoService.cs`, `AvanceService.cs` |
| A4–A5 | `Api/Middleware`, `Api/Controllers`, `Api/Common`, Scalar y registros con TraceId |
| A8 | `Infrastructure/Data/Migrations`, `Infrastructure/Data/Seed/Avance2Seeder.cs` |
| A9–A14, A16 | proyectos y package-lock, `frontend/src/api`, `services`, `hooks`, `routes`, `features`, `components/shared` |
| B1–B19 | `AuthService`, `UsuarioService`, `UsuarioController`, `Authorization`, frontend auth/usuarios y runner backend |
| C1–C33 | frontend activos/categorias/tecnicos/especialidades/proveedores/repuestos; servicios correspondientes; lecturas/entradas/scoring en `AvanceService` |
| D1–D25 | `FlujoOrden`, `OrdenMantenimientoService`, `OrdenProcesoService`, repositorios correspondientes, frontend ordenes e historiales |
| E1–E18 | elegibles y costos en `AvanceService`; participaciones/consumo en `OrdenProcesoService`; `tests/verificar_avance2.py` |
| F1–F15 | `Domain/Constants/ScoringProveedores.cs`, `Application/Common/CalculosAvance.cs`, `AvanceService`, frontend preventivo y complemento de inventario |
| G1–G10 | Dashboard: `AvanceRepository.ConteosAsync`, `AvanceService.DashboardAsync`, `DashboardPage.jsx` |
| G17–G22 | Costos: `AvanceRepository.CompararAsync`, `AvanceService.CostosAsync`, `CostosPage.jsx` |
| H1–H18 | AppLayout, estados/progreso, componentes compartidos, index.css, formularios, `.env.example` y configuración de investigación |

Los reportes no escogidos corresponden a **Carga técnica (G11–G16)** e **Historial del activo como reporte analítico (G23–G28)**. Esos rubros se marcan No escogido; los historiales operativos siguen implementados. La tabla debe reflejar lo demostrado en la versión entregada, sin marcar todo automáticamente por esta guía.

## Guía breve para el video de Luis Diego

Duración máxima indicada: 35 minutos. Los siguientes son bloques sugeridos, no tiempos de evidencia ya grabada:

1. Mostrar autores, contexto, estructura y arranque con una base de demostración vacía según README; comprobar frontend y Scalar.
2. Ingresar por separado con los tres roles. Usar perfiles de navegador diferentes si se muestran sesiones simultáneas; las pestañas del mismo perfil comparten almacenamiento.
3. Mostrar catálogos, validaciones, imágenes y relaciones de técnico/especialidad y repuesto/proveedor. Demostrar protección del propio administrador y lectura del coordinador.
4. Crear una solicitud y recorrer diagnóstico, aprobación, ejecución, técnico elegible/horas, consumo y cierre. Comparar costo parcial y definitivo, estado del activo e historial.
5. Demostrar stock insuficiente: todos los consumos de ese envío quedan pendientes, no hay descuento parcial. Registrar entrada como administrador, reanudar y comprobar que se consume una sola vez.
6. Mostrar rechazo y cancelación con observación/confirmación; explicar que cancelar conserva consumos aplicados y no devuelve stock.
7. Registrar lectura y evaluar preventivo; comparar Próximo/Vencido/Sin lecturas, generar, intentar duplicar y completar para reiniciar la base. Mostrar cambio de condiciones que cambia la recomendación de proveedor.
8. Mostrar Dashboard con los ocho estados, filtros/enlaces y mensajes sin datos; abrir Costos desde una orden y explicar porcentajes, muestra comparable y banda ±20%.
9. En Scalar demostrar 401 sin JWT, 403 por rol/propietario, 409 de negocio y un TraceId coincidente con el registro. No mostrar claves, contraseñas reales ni JWT completos en la grabación.

La demo de SignalR se graba aparte como investigación con su configuración habilitada; no hace falta dejarla encendida en el video del proyecto.

## Responsables y cierre de entrega

- **Luis Diego:** video, enlace al repositorio GitLab y ZIP limpio del mismo commit que el tag `avance-2`.
- **Maria Belen:** datos de equipo, selección de reportes, estados y evidencias reales de todos los rubros del Excel; revisar que Resumen calcule correctamente.
- **Código:** este cierre integra y corrige la funcionalidad; las modificaciones posteriores requieren volver a comprobar la versión que se va a entregar.

Antes de comprimir, comprobar el commit con `git rev-parse avance-2^{commit}`. Excluir bin, obj, node_modules, dist, .env, secretos, logs y resultados QA. Conservar código, migraciones, package-lock, README y .env.example. No editar el código entre la grabación y el ZIP sin repetir las partes afectadas. El hash final se consulta en Git después del commit; este documento no contiene un hash inventado ni autorreferente.
