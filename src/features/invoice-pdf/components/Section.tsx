import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

/** A titled card. Fields inside sit in two columns on wider screens. */
export function Section({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle><h2>{title}</h2></CardTitle>
            </CardHeader>
            <CardContent className={cn('grid gap-3 sm:grid-cols-2', className)}>{children}</CardContent>
        </Card>
    )
}
