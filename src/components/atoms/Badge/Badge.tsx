import * as React from "react"

import { Badge as BaseBadge } from "@/components/ui/badge"

export type BadgeProps = React.ComponentProps<typeof BaseBadge>
export type BadgeVariant = NonNullable<BadgeProps["variant"]>

/** Design-system badge (status labels, counters). */
function Badge(props: BadgeProps) {
  return <BaseBadge {...props} />
}

export { Badge }
