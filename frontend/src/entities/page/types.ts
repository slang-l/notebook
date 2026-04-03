export type {
  PageMeta,
  PageContent,
  CreatePageInput,
  UpdatePageInput,
} from '@noteflow/shared'

import type { PageMeta } from '@noteflow/shared'

/** 前端专用：页面树节点（含 UI 展开状态） */
export interface PageTreeNode {
  meta: PageMeta
  children: PageTreeNode[]
  isExpanded: boolean
}
