import { catalogoService } from "@/services/catalogoService";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { avanceService } from "@/services/avanceService";
import { repuestoService } from "@/services/repuestoService";
import { especialidadService } from "@/services/especialidadService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Campo from "@/components/shared/Campo";
import FormDialog from "@/components/shared/FormDialog";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ordenOperacionSchema } from "@/schemas/ordenProcesoSchema";
import { ordenProcesoService } from "@/services/ordenProcesoService";
import { applyServerErrors, getErrorMessage } from "@/utils/apiError";

export default function OrdenOperacionDialog({
  orden,
  operacion,
  onClose,
  onSaved,
}) {
  const opciones = useApiQuery(catalogoService.getOrdenes, "opciones-orden");

  const { tipo, estado, titulo } = operacion;
  const [saving, setSaving] = useState(false);
  const necesitaCatalogo = tipo !== "estado" || estado === 1;
  const recurso =
    tipo === "tecnico"
      ? "Tecnico"
      : tipo === "repuesto"
        ? "Repuesto"
        : "Especialidad";
  const {
    data: catalogo,
    loading,
    error,
    reload,
  } = useApiQuery(
    (options) =>
      tipo === "tecnico"
        ? avanceService.elegibles(orden.id, options)
        : tipo === "repuesto"
          ? repuestoService
              .search(
                {
                  page: 1,
                  pageSize: 100,
                  sortBy: "nombre",
                  sortDirection: "asc",
                },
                options,
              )
              .then((r) => r.items)
          : especialidadService.getAll(options),
    recurso,
    necesitaCatalogo,
  );
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ordenOperacionSchema(tipo, estado)),
    defaultValues: {
      especialidadRequeridaId: "",
      fechaProgramada: "",
      observacion: "",
      prioridad: orden.prioridad,
      tecnicoId: "",
      horasTrabajadas: "",
      repuestoId: "",
      cantidad: "",
    },
  });

  async function guardar(values) {
    setSaving(true);
    try {
      let result;
      if (tipo === "tecnico") {
        result = await ordenProcesoService.asignarTecnico(orden.id, values);
      } else if (tipo === "repuesto") {
        result = await ordenProcesoService.registrarRepuestos(orden.id, [
          values,
        ]);
      } else {
        const datos = {
          estado,
          observacion: values.observacion?.trim() || null,
        };
        if (estado === 1) {
          datos.especialidadRequeridaId = values.especialidadRequeridaId;
          datos.diagnostico = values.observacion;
          datos.prioridad = values.prioridad;
        }
        if (estado === 2)
          datos.fechaProgramada = new Date(
            values.fechaProgramada,
          ).toISOString();
        result = await ordenProcesoService.cambiarEstado(orden.id, datos);
      }
      toast.success(result.detail || "Operación completada.");
      onSaved();
    } catch (err) {
      if (
        !applyServerErrors(err, setError, [
          "especialidadRequeridaId",
          "fechaProgramada",
          "observacion",
          "tecnicoId",
          "horasTrabajadas",
          "repuestoId",
          "cantidad",
        ])
      ) {
        setError("root", { message: getErrorMessage(err) });
      }
    } finally {
      setSaving(false);
    }
  }

  const bloqueado =
    saving ||
    (necesitaCatalogo && (loading || Boolean(error) || !catalogo?.length));
  function seleccion(campo, etiqueta) {
    return (
      <Campo id={campo} label={etiqueta} error={errors[campo]}>
        {(props) => (
          <select
            {...props}
            {...register(campo)}
            className="h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Seleccione una opción</option>
            {(catalogo ?? []).map((item) => (
              <option key={item.id} value={String(item.id)}>
                {tipo === "tecnico"
                  ? `${item.nombreCompleto}${item.disponible ? "" : " (no disponible)"}`
                  : tipo === "repuesto"
                    ? `${item.codigo} — ${item.nombre} (stock: ${item.stockActual})`
                    : item.nombre}
              </option>
            ))}
          </select>
        )}
      </Campo>
    );
  }
  return (
    <FormDialog
      title={titulo}
      description={`Orden ${orden.codigo}`}
      saving={saving}
      onClose={onClose}
    >
      {necesitaCatalogo && loading && <p role="status">Cargando opciones...</p>}
      {error && (
        <div role="alert">
          <p>{getErrorMessage(error)}</p>
          <Button variant="outline" onClick={reload}>
            Reintentar
          </Button>
        </div>
      )}
      {necesitaCatalogo && catalogo?.length === 0 && (
        <p>No hay opciones disponibles en el catálogo.</p>
      )}
      <form onSubmit={handleSubmit(guardar)} noValidate className="space-y-4">
        <fieldset disabled={bloqueado} className="space-y-4">
          {tipo === "estado" && estado === 1 && (
            <>
              {seleccion("especialidadRequeridaId", "Especialidad requerida *")}
              <label htmlFor="prioridad-diagnostico">Prioridad *</label>
              <select
                id="prioridad-diagnostico"
                {...register("prioridad")}
                className="w-full rounded border p-2"
              >
                {(opciones.data?.prioridades ?? []).map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </>
          )}
          {tipo === "estado" && estado === 2 && (
            <Campo
              id="fechaProgramada"
              label="Fecha y hora programadas"
              error={errors.fechaProgramada}
              hint="Ingrese la hora local. Se enviará a la API convertida a UTC."
            >
              {(props) => (
                <Input
                  type="datetime-local"
                  {...props}
                  {...register("fechaProgramada")}
                />
              )}
            </Campo>
          )}
          {tipo === "tecnico" && (
            <>
              {seleccion("tecnicoId", "Técnico *")}
              <Campo
                required
                id="horasTrabajadas"
                label="Horas trabajadas"
                error={errors.horasTrabajadas}
              >
                {(props) => (
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    {...props}
                    {...register("horasTrabajadas")}
                  />
                )}
              </Campo>
              <p className="text-sm text-muted-foreground">
                El técnico debe estar disponible y tener la especialidad del
                diagnóstico. La tarifa se toma del catálogo.
              </p>
            </>
          )}
          {tipo === "repuesto" && (
            <>
              {seleccion("repuestoId", "Repuesto *")}
              <Campo
                required
                id="cantidad"
                label="Cantidad"
                error={errors.cantidad}
              >
                {(props) => (
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    {...props}
                    {...register("cantidad")}
                  />
                )}
              </Campo>
              <p className="text-sm text-muted-foreground">
                El repuesto necesita un proveedor con precio registrado. Si
                falta stock, el consumo queda pendiente y la orden pasa a
                espera.
              </p>
            </>
          )}
          {tipo === "estado" && (
            <>
              {estado === 7 && (
                <p className="rounded-md bg-muted p-3 text-sm">
                  La cancelación es definitiva. Los repuestos ya consumidos no
                  se devuelven al inventario.
                </p>
              )}
              {estado === 6 && (
                <p className="text-sm">
                  Se comprobarán los técnicos, horas y repuestos pendientes; el
                  servidor calculará el costo final.
                </p>
              )}
              {estado === 4 && orden.estadoActual === 5 && (
                <p className="text-sm">
                  La reanudación consumirá todos los repuestos pendientes si
                  existe stock suficiente.
                </p>
              )}
              <Campo
                id="observacion"
                label={
                  estado === 1
                    ? "Diagnóstico *"
                    : [3, 7].includes(estado)
                      ? "Observación *"
                      : "Observación (opcional)"
                }
                error={errors.observacion}
              >
                {(props) => (
                  <Textarea
                    maxLength={1000}
                    {...props}
                    {...register("observacion")}
                  />
                )}
              </Campo>
            </>
          )}
        </fieldset>
        {errors.root && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root.message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={onClose}
          >
            Volver
          </Button>
          <Button type="submit" disabled={bloqueado}>
            {saving ? "Procesando..." : "Confirmar"}
          </Button>
        </div>
      </form>
    </FormDialog>
  );
}
