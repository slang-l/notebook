/**
 * BlockSuite 编辑器适配器 —— 管理 Doc 生命周期与编辑器实例。
 *
 * 职责：
 * 1. 创建/获取/销毁 Doc（每个页面一个 Doc）
 * 2. 创建 AffineEditorContainer Web Component
 * 3. 序列化/反序列化文档内容
 * 4. 注册文档变更监听器
 *
 * 整个应用只创建一个 EditorAdapter 实例（单例）。
 * 所有 BlockSuite 特定 API 调用都封装在此文件中，
 * 业务层通过此 adapter 间接操作编辑器。
 *
 * 注意：若 BlockSuite 版本 API 有变化，只需修改此文件及 serialize.ts。
 */

import '@toeverything/theme/style.css'

import { effects as blocksEffects } from '@blocksuite/blocks/effects'
import { effects as presetsEffects } from '@blocksuite/presets/effects'
import { AffineEditorContainer } from '@blocksuite/presets'
import type { Doc, DocCollection } from '@blocksuite/store'
import type { PageId } from '@/shared/types'
import { getDocCollection } from './schemas'
import { applyBase64ToDoc, serializeDocToBase64 } from './serialize'

let effectsInitialized = false

class BlockSuiteEditorAdapter {
  private collection: DocCollection
  private activeDocs = new Map<PageId, Doc>()

  constructor() {
    if (!effectsInitialized) {
      blocksEffects()
      presetsEffects()
      effectsInitialized = true
    }
    this.collection = getDocCollection()
  }

  /**
   * 创建 AffineEditorContainer Web Component（可多次调用创建多个实例）。
   */
  createEditorElement(): AffineEditorContainer {
    return new AffineEditorContainer()
  }

  /**
   * 为指定页面获取已有的 Doc，若不存在则返回 null。
   */
  getDoc(pageId: PageId): Doc | null {
    return this.activeDocs.get(pageId) ?? null
  }

  /**
   * 为指定页面创建全新 Doc（带默认块结构）。
   */
  createFreshDoc(pageId: PageId): Doc {
    this.disposeDoc(pageId)

    const docId = `page:${pageId}`
    const doc = this.collection.createDoc({ id: docId })
    doc.load(() => {
      const pageBlockId = doc.addBlock('affine:page', {})
      doc.addBlock('affine:surface', {}, pageBlockId)
      const noteId = doc.addBlock('affine:note', {}, pageBlockId)
      doc.addBlock('affine:paragraph', {}, noteId)
    })

    this.activeDocs.set(pageId, doc)
    return doc
  }

  /**
   * 为指定页面创建 Doc 并从已保存的 base64 内容还原。
   * 若还原失败，回退为创建全新 Doc。
   */
  createDocWithSavedContent(pageId: PageId, base64Content: string): Doc {
    this.disposeDoc(pageId)

    const docId = `page:${pageId}`
    try {
      const doc = this.collection.createDoc({ id: docId })
      doc.load()
      applyBase64ToDoc(doc, base64Content)
      this.activeDocs.set(pageId, doc)
      return doc
    } catch (err) {
      console.warn(`[EditorAdapter] Failed to restore content for ${pageId}, creating fresh doc:`, err)
      return this.createFreshDoc(pageId)
    }
  }

  /**
   * 将指定页面的 Doc 序列化为 base64 字符串。
   */
  serializeDoc(pageId: PageId): string | null {
    const doc = this.activeDocs.get(pageId)
    if (!doc) return null

    try {
      return serializeDocToBase64(doc)
    } catch (err) {
      console.error(`[EditorAdapter] Failed to serialize doc for ${pageId}:`, err)
      return null
    }
  }

  /**
   * 监听指定页面 Doc 的内容变更。
   * 返回取消监听的函数。
   *
   * 使用 Y.js 的 update 事件以捕获所有变更（包括内联文本编辑）。
   */
  onDocChange(pageId: PageId, callback: () => void): () => void {
    const doc = this.activeDocs.get(pageId)
    if (!doc) return () => {}

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ydoc = (doc as any).spaceDoc
      if (ydoc && typeof ydoc.on === 'function') {
        ydoc.on('update', callback)
        return () => ydoc.off('update', callback)
      }
    } catch {
      // fallback: 无法监听
    }

    // 回退：使用 BlockSuite slots（可能不捕获所有文本编辑）
    try {
      const disposable = doc.slots.blockUpdated.on(callback)
      return () => disposable.dispose()
    } catch {
      return () => {}
    }
  }

  /**
   * 销毁指定页面的 Doc，释放资源。
   */
  disposeDoc(pageId: PageId): void {
    const doc = this.activeDocs.get(pageId)
    if (!doc) return

    try {
      this.collection.removeDoc(doc.id)
    } catch {
      // 忽略 —— doc 可能已被移除
    }
    this.activeDocs.delete(pageId)
  }

  /**
   * 销毁所有 Doc。
   */
  disposeAll(): void {
    for (const pageId of [...this.activeDocs.keys()]) {
      this.disposeDoc(pageId)
    }
  }
}

export const editorAdapter = new BlockSuiteEditorAdapter()
