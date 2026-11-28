import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

/** Contenedor de formularios en modal; no se puede cerrar mientras se guarda. */
export default function FormDialog({
    title,
    description,
    saving = false,
    onClose,
    children,
}) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !saving) onClose()
            }}
        >
            <DialogContent
                className="max-h-[90svh] overflow-y-auto"
                onEscapeKeyDown={(event) => {
                    if (saving) event.preventDefault()
                }}
                onInteractOutside={(event) => {
                    if (saving) event.preventDefault()
                }}
            >
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description && (
                        <DialogDescription>{description}</DialogDescription>
                    )}
                </DialogHeader>

                {children}
            </DialogContent>
        </Dialog>
    )
}
