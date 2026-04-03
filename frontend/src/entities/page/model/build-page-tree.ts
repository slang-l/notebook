import type { PageId } from '@/shared/types'
import type { PageMeta, PageTreeNode } from '../types'

/**
 * 将平铺的 PageMeta[] 构建为树状结构。
 *
 * 规则：
 * - 仅展示未删除页面
 * - 根据 parentId 构建层级
 * - 若某页面的 parentId 指向不存在的活跃页面，则降级为根节点
 * - 子节点按 sortOrder 升序排列
 */
export function buildPageTree(
  pages: PageMeta[],
  expandedIds: Set<PageId>,
): PageTreeNode[] {
  const activePages = pages.filter((p) => !p.isDeleted)
  const activeIdSet = new Set(activePages.map((p) => p.id))

  const childrenMap = new Map<PageId | '__root__', PageMeta[]>()

  for (const page of activePages) {
    const parentKey =
      page.parentId && activeIdSet.has(page.parentId) ? page.parentId : '__root__'
    if (!childrenMap.has(parentKey)) {
      childrenMap.set(parentKey, [])
    }
    childrenMap.get(parentKey)!.push(page)
  }

  for (const children of childrenMap.values()) {
    children.sort((a, b) => a.sortOrder - b.sortOrder)
  }

  function build(parentKey: PageId | '__root__'): PageTreeNode[] {
    const children = childrenMap.get(parentKey) ?? []
    return children.map((meta) => ({
      meta,
      children: build(meta.id),
      isExpanded: expandedIds.has(meta.id),
    }))
  }

  return build('__root__')
}
