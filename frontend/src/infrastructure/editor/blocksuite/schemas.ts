/**
 * BlockSuite Schema 与 DocCollection 单例管理。
 *
 * 整个应用共享一个 DocCollection，所有页面 Doc 都注册在其中。
 * 未来多工作区场景可扩展为每个 workspace 一个 collection。
 *
 * 注意：此处 API 基于 @blocksuite/store canary 版本。
 * 若实际安装版本不同，可能需要调整 Schema/DocCollection 的初始化方式。
 */
import { AffineSchemas } from '@blocksuite/blocks'
import { DocCollection, Schema } from '@blocksuite/store'

let _collection: DocCollection | null = null

export function getDocCollection(): DocCollection {
  if (!_collection) {
    const schema = new Schema().register(AffineSchemas)
    _collection = new DocCollection({ schema })
    _collection.meta.initialize()
  }
  return _collection
}
