import { z } from 'zod'
import { nuloSiVacio, textoObligatorio, textoOpcional } from '@/schemas/common'

export const proveedorSchema = z.object({
    nombre: textoObligatorio('El nombre', 150),
    contacto: textoOpcional('El contacto', 200),
    direccion: textoOpcional('La dirección', 500),
    condicionesGenerales: textoOpcional('Las condiciones generales', 1000),
})

export function getProveedorDefaultValues(proveedor) {
    return {
        nombre: proveedor?.nombre ?? '',
        contacto: proveedor?.contacto ?? '',
        direccion: proveedor?.direccion ?? '',
        condicionesGenerales: proveedor?.condicionesGenerales ?? '',
    }
}

export function toProveedorRequest(values) {
    return {
        nombre: values.nombre,
        contacto: nuloSiVacio(values.contacto),
        direccion: nuloSiVacio(values.direccion),
        condicionesGenerales: nuloSiVacio(values.condicionesGenerales),
    }
}
