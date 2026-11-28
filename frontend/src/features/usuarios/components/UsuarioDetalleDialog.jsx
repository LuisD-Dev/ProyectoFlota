import FormDialog from '@/components/shared/FormDialog'
import EstadoConsulta from '@/components/shared/EstadoConsulta'
import { Button } from '@/components/ui/button'
import { useApiQuery } from '@/hooks/useApiQuery'
import { usuarioService } from '@/services/usuarioService'
import { formatFechaHora } from '@/utils/format'

function Dato({ etiqueta, children }) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
            <dd className="font-medium break-words">{children}</dd>
        </div>
    )
}

export default function UsuarioDetalleDialog({ usuarioId, onClose }) {
    const { data: usuario, error, reload } = useApiQuery(
        (options) => usuarioService.getById(usuarioId, options),
        `usuario-${usuarioId}`,
    )

    return (
        <FormDialog title="Detalle del usuario" onClose={onClose}>
            <EstadoConsulta
                data={usuario}
                error={error}
                onRetry={reload}
                loadingText="Cargando usuario..."
            />

            {usuario && !error && (
                <dl className="grid gap-4 sm:grid-cols-2">
                    <Dato etiqueta="Login">{usuario.login}</Dato>
                    <Dato etiqueta="Nombre completo">{usuario.nombreCompleto}</Dato>
                    <Dato etiqueta="Correo">{usuario.correo}</Dato>
                    <Dato etiqueta="Rol">{usuario.rol}</Dato>
                    <Dato etiqueta="Estado">{usuario.activo ? 'Activo' : 'Inactivo'}</Dato>
                    <Dato etiqueta="Creado">{formatFechaHora(usuario.fechaCreacionUtc)}</Dato>
                    <Dato etiqueta="Último acceso">{formatFechaHora(usuario.ultimoAccesoUtc)}</Dato>
                </dl>
            )}

            <div className="flex justify-end">
                <Button variant="outline" onClick={onClose}>Cerrar</Button>
            </div>
        </FormDialog>
    )
}
