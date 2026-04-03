/**
 * BlockSuite 文档序列化与反序列化。
 *
 * 策略：使用 Y.js 的 encodeStateAsUpdate / applyUpdate 做二进制快照，
 * 再将二进制转为 base64 字符串以便存入 localStorage/JSON。
 *
 * 优点：紧凑、可靠、与 Y.js CRDT 语义兼容（未来可直接用于增量同步）。
 * 缺点：不可人读 —— 若需 JSON 可读格式，可改用 Job.docToSnapshot。
 *
 * 注意：doc.spaceDoc 是 BlockSuite 内部的 Y.Doc 实例。
 * 若未来版本更改了此属性名，只需在此文件内调整。
 */
import type { Doc } from '@blocksuite/store'
import * as Y from 'yjs'

/**
 * 将 Doc 的完整 Y.js 状态序列化为 base64 字符串。
 */
export function serializeDocToBase64(doc: Doc): string {
  const ydoc = getYDoc(doc)
  const binary = Y.encodeStateAsUpdate(ydoc)
  return uint8ArrayToBase64(binary)
}

/**
 * 将 base64 字符串反序列化并应用到已创建的 Doc 上。
 * 调用前需确保 doc 已经 load() 但尚未填充内容。
 */
export function applyBase64ToDoc(doc: Doc, base64: string): void {
  const ydoc = getYDoc(doc)
  const binary = base64ToUint8Array(base64)
  Y.applyUpdate(ydoc, binary)
}

function getYDoc(doc: Doc): Y.Doc {
  // BlockSuite 内部：doc.spaceDoc 是底层 Y.Doc 实例
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (doc as any).spaceDoc
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
