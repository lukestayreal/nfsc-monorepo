import { TranslateIcon } from '@sanity/icons/Translate'
import { EVENT_SYNC_FIELDS, eventSyncPatch } from '@nfsc/content'
import { useState } from 'react'
import { type DocumentActionComponent, useClient } from 'sanity'
import { apiVersion } from '../env'

// Every language version of a post, this one included.
const TRANSLATIONS_QUERY =
  '*[_type == "translation.metadata" && references($id)][0].translations[].value._ref'

/**
 * "Sync time, place & news": copy this post's date, precision, time zone,
 * city and news coverage to every other language version of it, published
 * and draft, in one transaction. Those fields describe the event, not the
 * text, so they must match across languages.
 */
export const SyncEventFieldsAction: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion })
  const [step, setStep] = useState<'idle' | 'confirm' | 'busy' | 'done'>('idle')
  const [message, setMessage] = useState('')
  const source = props.draft ?? props.published

  const close = () => {
    setStep('idle')
    props.onComplete()
  }

  const sync = async () => {
    setStep('busy')
    try {
      const ids: string[] =
        (await client.fetch(TRANSLATIONS_QUERY, { id: props.id })) ?? []
      const others = ids.filter((id) => id && id !== props.id)
      // Patch whichever of each translation's published and draft exist, so
      // a pending draft does not undo the sync when it is published.
      const targets: string[] = await client.fetch(
        `*[_id in $ids]._id`,
        { ids: others.flatMap((id) => [id, `drafts.${id}`]) },
      )
      const { set, unset } = eventSyncPatch(source ?? {})
      const tx = client.transaction()
      for (const id of targets) tx.patch(id, (p) => p.set(set).unset(unset))
      if (targets.length) await tx.commit()
      setMessage(
        targets.length
          ? `Synced to ${others.length} other language version(s). 已同步到其他 ${others.length} 个语言版本。`
          : 'No other language versions found. 没有找到其他语言版本。',
      )
    } catch (error) {
      setMessage(`Sync failed 同步失败: ${(error as Error).message}`)
    }
    setStep('done')
  }

  return {
    label: step === 'busy' ? 'Syncing… 同步中' : 'Sync time, place & news 同步时间地点和新闻',
    icon: TranslateIcon,
    disabled: !source || step === 'busy',
    title: 'Copy the date, precision, time zone and city to the other languages',
    onHandle: () => setStep('confirm'),
    dialog:
      step === 'confirm'
        ? {
            type: 'confirm',
            tone: 'caution',
            message: `Copy ${EVENT_SYNC_FIELDS.join(', ')} from this version to every other language version? It changes their published documents right away. 把本语言版本的日期、精度、时区、城市和新闻报道写入其他所有语言版本？会立即生效。`,
            onConfirm: sync,
            onCancel: close,
          }
        : step === 'done'
          ? {
              type: 'dialog',
              header: 'Sync time, place & news 同步时间地点和新闻',
              content: message,
              onClose: close,
            }
          : null,
  }
}
