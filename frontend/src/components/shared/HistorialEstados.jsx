import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatFechaHora } from '@/utils/format'

export default function HistorialEstados({ items, estados }) {
    if (items.length === 0) return <p className="text-sm text-muted-foreground">No hay cambios registrados disponibles.</p>
    return (
        <div className="overflow-x-auto rounded-md border">
            <Table>
                <TableHeader><TableRow>
                    <TableHead>Fecha y hora</TableHead><TableHead>Anterior</TableHead>
                    <TableHead>Nuevo estado</TableHead><TableHead>Responsable</TableHead><TableHead>Observación</TableHead>
                </TableRow></TableHeader>
                <TableBody>{items.map((item) => (
                    <TableRow key={item.id}>
                        <TableCell>{formatFechaHora(item.fechaUtc)}</TableCell>
                        <TableCell>{item.estadoAnterior == null ? 'Registro inicial' : estados[item.estadoAnterior] ?? 'Desconocido'}</TableCell>
                        <TableCell>{estados[item.estadoNuevo] ?? 'Desconocido'}</TableCell>
                        <TableCell>Usuario #{item.usuarioId}</TableCell>
                        <TableCell className="max-w-xs whitespace-pre-wrap">{item.observacion || '—'}</TableCell>
                    </TableRow>
                ))}</TableBody>
            </Table>
        </div>
    )
}
