import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Campo from "@/components/shared/Campo";
import FormActions from "@/components/shared/FormActions";
import FormDialog from "@/components/shared/FormDialog";
import { proveedorService } from "@/services/proveedorService";
import {
  getProveedorDefaultValues,
  proveedorSchema,
  toProveedorRequest,
} from "@/schemas/proveedorSchema";
import { applyServerErrors, getErrorMessage } from "@/utils/apiError";

const CAMPOS = ["nombre", "contacto", "direccion", "condicionesGenerales"];

export default function ProveedorFormDialog({ proveedor, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const editando = proveedor != null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(proveedorSchema),
    defaultValues: getProveedorDefaultValues(proveedor),
  });

  async function enviar(values) {
    setSaving(true);

    try {
      const request = toProveedorRequest(values);

      if (editando) {
        await proveedorService.update(proveedor.id, request);
        toast.success("Proveedor actualizado correctamente.");
      } else {
        await proveedorService.create(request);
        toast.success("Proveedor registrado correctamente.");
      }

      onSaved();
    } catch (error) {
      if (!applyServerErrors(error, setError, CAMPOS)) {
        setError("root", { message: getErrorMessage(error) });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormDialog
      title={editando ? "Editar proveedor" : "Nuevo proveedor"}
      description="Complete los datos del proveedor."
      saving={saving}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(enviar)} className="space-y-4" noValidate>
        <fieldset disabled={saving} className="space-y-4">
          <Campo required id="nombre" label="Nombre" error={errors.nombre}>
            {(props) => (
              <Input maxLength={150} {...props} {...register("nombre")} />
            )}
          </Campo>

          <Campo
            id="contacto"
            label="Contacto (opcional)"
            error={errors.contacto}
          >
            {(props) => (
              <Input maxLength={200} {...props} {...register("contacto")} />
            )}
          </Campo>

          <Campo
            id="direccion"
            label="Dirección (opcional)"
            error={errors.direccion}
          >
            {(props) => (
              <Textarea
                rows={2}
                maxLength={500}
                {...props}
                {...register("direccion")}
              />
            )}
          </Campo>

          <Campo
            id="condicionesGenerales"
            label="Condiciones generales (opcional)"
            error={errors.condicionesGenerales}
          >
            {(props) => (
              <Textarea
                rows={3}
                maxLength={1000}
                {...props}
                {...register("condicionesGenerales")}
              />
            )}
          </Campo>

          <FormActions
            rootError={errors.root}
            submitting={saving}
            onCancel={onClose}
          />
        </fieldset>
      </form>
    </FormDialog>
  );
}
