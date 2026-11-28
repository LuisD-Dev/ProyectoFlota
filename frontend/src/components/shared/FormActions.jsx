import { Button } from '@/components/ui/button'

export default function FormActions({ rootError, submitting, onCancel }) {
    return (
        <>
            {rootError && (
                <p role="alert" className="text-sm text-destructive">
                    {rootError.message}
                </p>
            )}

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancelar
                </Button>

                <Button type="submit">
                    {submitting ? 'Guardando...' : 'Guardar'}
                </Button>
            </div>
        </>
    )
}
