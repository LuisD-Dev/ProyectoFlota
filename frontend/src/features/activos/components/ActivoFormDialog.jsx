import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import ActivoForm from "@/features/activos/components/ActivoForm";
import { useActivo } from "@/hooks/useActivo";
import { useCategorias } from "@/hooks/useCategorias";
import { activoService } from "@/services/activoService";
import { toActivoRequest } from "@/schemas/activoSchema";
import { getErrorMessage } from "@/utils/apiError";

export default function ActivoFormDialog({ activoId, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [archivo, setArchivo] = useState(null);
  const [preview, setPreview] = useState("");
  const [creadoId, setCreadoId] = useState(null);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const {
    activo,
    loading: loadingActivo,
    error: errorActivo,
    reload: recargarActivo,
  } = useActivo(activoId);

  const {
    categorias,
    loading: loadingCategorias,
    error: errorCategorias,
    reload: recargarCategorias,
  } = useCategorias();

  const loading = loadingActivo || loadingCategorias;
  const error = errorActivo || errorCategorias;

  async function guardar(values) {
    setSaving(true);

    try {
      const request = toActivoRequest(values, activo);

      if (
        archivo &&
        (!/\.(png|jpe?g)$/i.test(archivo.name) ||
          archivo.size === 0 ||
          archivo.size > 2 * 1024 * 1024)
      )
        throw new Error("Seleccione una imagen PNG o JPEG de hasta 2 MiB.");
      let idDestino = activoId ?? creadoId;
      if (idDestino === null) {
        const registrado = await activoService.create(request);
        idDestino = registrado.id;
        setCreadoId(idDestino);
        toast.success("Activo registrado correctamente.");
      } else {
        await activoService.update(idDestino, request);
        toast.success("Activo actualizado correctamente.");
      }

      if (archivo) await activoService.uploadImage(idDestino, archivo);
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  function reintentar() {
    recargarCategorias();

    if (activoId !== null) {
      recargarActivo();
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        className="max-h-[90svh] overflow-y-auto sm:max-w-2xl"
        onEscapeKeyDown={(event) => {
          if (saving) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (saving) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {activoId === null ? "Nuevo activo" : "Editar activo"}
          </DialogTitle>

          <DialogDescription>
            Complete los datos del activo y seleccione una imagen PNG o JPEG
            opcional.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <p role="status">Cargando formulario...</p>
        ) : error ? (
          <div className="space-y-3" role="alert">
            <p>{getErrorMessage(error)}</p>
            <Button variant="outline" onClick={reintentar}>
              Reintentar
            </Button>
          </div>
        ) : categorias.length === 0 ? (
          <p>Debe registrar al menos una categoría antes de crear activos.</p>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="imagen-formulario">
                Imagen del activo (PNG o JPEG, máximo 2 MiB)
              </label>
              <input
                id="imagen-formulario"
                type="file"
                accept="image/png,image/jpeg"
                disabled={saving}
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setArchivo(f);
                  setPreview(f ? URL.createObjectURL(f) : "");
                }}
                className="block w-full rounded border p-2"
              />
              {preview && (
                <img
                  src={preview}
                  alt="Vista previa de la imagen seleccionada"
                  className="max-h-48 rounded-md object-contain"
                />
              )}
            </div>
            <ActivoForm
              activo={activo}
              categorias={categorias}
              onSubmit={guardar}
              onCancel={onClose}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
