import type { AssetStatus, Priority, WorkOrderStatus } from '../types'
import { assetStatusLabels, priorityLabels, statusLabels } from '../lib/labels'

type BadgeKind = 'status' | 'priority' | 'asset'

interface BadgeProps {
  kind: BadgeKind
  value: WorkOrderStatus | Priority | AssetStatus
}

export function Badge({ kind, value }: BadgeProps) {
  const label =
    kind === 'status'
      ? statusLabels[value as WorkOrderStatus]
      : kind === 'priority'
        ? priorityLabels[value as Priority]
        : assetStatusLabels[value as AssetStatus]

  return (
    <span className={`badge badge-${kind} badge-${value}`}>{label}</span>
  )
}
