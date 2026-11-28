import { z } from 'zod'
import { textoObligatorio } from '@/schemas/common'

const baseUsuario = {
    login: z
        .string()
        .max(50, 'El login no puede superar 50 caracteres.')
        .trim()
        .min(1, 'El login es obligatorio.')
        .regex(
            /^[a-zA-Z0-9._@-]+$/,
            'El login solo admite letras, números y . _ @ -',
        ),
    nombreCompleto: textoObligatorio('El nombre completo', 150),
    correo: z
        .string()
        .max(150, 'El correo no puede superar 150 caracteres.')
        .trim()
        .min(1, 'El correo es obligatorio.')
        .pipe(z.email('Ingresá un correo válido.')),
    rolId: z.string().min(1, 'Seleccioná un rol.'),
}

export const usuarioEdicionSchema = z.object(baseUsuario)

export const usuarioCreacionSchema = z.object({
    ...baseUsuario,
    password: z
        .string()
        .min(1, 'La contraseña es obligatoria.')
        .refine(
            (value) => new TextEncoder().encode(value).length >= 12,
            'La contraseña debe tener al menos 12 caracteres.',
        )
        .refine(
            (value) => new TextEncoder().encode(value).length <= 72,
            'La contraseña no puede superar 72 bytes.',
        ),
})

export function getUsuarioDefaultValues(usuario) {
    return {
        login: usuario?.login ?? '',
        nombreCompleto: usuario?.nombreCompleto ?? '',
        correo: usuario?.correo ?? '',
        rolId: usuario ? String(usuario.rolId) : '',
        password: '',
    }
}

export function toUsuarioRequest(values, { incluirPassword }) {
    const request = {
        login: values.login,
        nombreCompleto: values.nombreCompleto,
        correo: values.correo,
        rolId: Number(values.rolId),
    }

    if (incluirPassword) request.password = values.password

    return request
}
