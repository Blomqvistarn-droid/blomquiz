import type { Participant } from '@/types/game'
import { ArrowIcon, Delay, StatPill } from '@/components/ui'
import { useQRCode } from 'next-qrcode'
import { memo, useRef, useState } from 'react'

const qrOptions = { errorCorrectionLevel: 'M' as const, margin: 2, width: 320 }
const JoinCode = memo(function JoinCode({ url }: { url: string }) {
  const { Canvas } = useQRCode()
  return <Canvas text={url} options={qrOptions} />
})

function canScan(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol) &&
      !['localhost', '127.0.0.1', '0.0.0.0', '[::1]'].includes(parsed.hostname)
  } catch {
    return false
  }
}

export default function Lobby({ participants, gameId, quizName, defaultJoinUrl, onStart, onCancel, cancelling }: {
  participants: Participant[]; gameId: string; quizName: string; defaultJoinUrl: string | null; onStart: () => void
  onCancel: () => void; cancelling: boolean
}) {
  const [joinUrl, setJoinUrl] = useState(defaultJoinUrl ?? '')
  const [copied, setCopied] = useState(false)
  const [copyHint, setCopyHint] = useState('')
  const linkInput = useRef<HTMLInputElement>(null)
  const qrUrl = canScan(joinUrl) ? joinUrl : ''

  const copySelectedLink = () => {
    const input = linkInput.current
    if (!input) return false

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    input.focus()
    input.select()
    try {
      const copied = document.execCommand('copy')
      if (copied) previousFocus?.focus()
      return copied
    } catch {
      return false
    }
  }

  const copyLink = async () => {
    let didCopy = false
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(joinUrl)
        didCopy = true
      } catch {
        didCopy = copySelectedLink()
      }
    } else {
      didCopy = copySelectedLink()
    }

    if (didCopy) {
      setCopied(true)
      setCopyHint('')
      window.setTimeout(() => setCopied(false), 1800)
    } else {
      setCopied(false)
      linkInput.current?.focus()
      linkInput.current?.select()
      setCopyHint('Åtkomst till urklipp är blockerad. Tryck Ctrl+C eller Cmd+C för att kopiera den markerade länken.')
    }
  }

  return <div className="container-game pb-16">
    <div className="mb-8 animate-in">
      <p className="eyebrow">      Redo när du är det</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-[-.05em] sm:text-5xl">Ditt rum är <span className="gradient-text">öppet.</span></h1>
            <p className="text-muted mt-3 max-w-xl leading-relaxed">Bjud in alla till <strong className="text-white">{quizName}</strong> och starta när rummet känns redo.</p>
    </div>

    <div className="grid gap-5 lg:grid-cols-2">
      <Delay index={1}>
        <section className="glass h-full p-6 sm:p-8" aria-labelledby="players-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">              Rummet</p>
                            <h2 id="players-title" className="mt-2 text-2xl font-bold">Deltagare som ansluter</h2>
            </div>
            <StatPill accent="cyan">{participants.length} {participants.length === 1 ? 'spelare' : 'spelare'}</StatPill>
          </div>
          <div className="rule my-6" />
          <div className="glass-soft mb-6 flex items-center justify-between gap-4 px-5 py-4">
            <div><p className="eyebrow">Rumskod</p><p className="text-muted mt-1 text-sm">De sista fyra siffrorna i anslutningslänken.</p></div>
            <strong className="font-mono text-4xl font-extrabold tracking-[.08em] text-white sm:text-5xl">{gameId}</strong>
          </div>
          {participants.length === 0 ? <div className="glass-soft flex min-h-52 flex-col items-center justify-center px-4 text-center">
            <span className="waiting-orbit mb-5" aria-hidden="true"><span /></span>
            <p className="font-semibold">            Väntar på den första spelaren</p>
                        <p className="text-muted mt-1 text-sm">Dela länken eller låt dem skanna koden.</p>
          </div> : <div className="flex min-h-52 content-start flex-wrap gap-3" aria-live="polite">
            {participants.map((participant, index) => <span key={participant.id} className="player-chip animate-in" style={{ animationDelay: `${index * 65}ms` }}>
              <span className="player-avatar">{participant.nickname.slice(0, 1).toUpperCase()}</span>
              {participant.nickname}
            </span>)}
          </div>}
          <div className="rule my-6" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-muted text-sm">            Du kan starta med hur många deltagare som helst.</p>
                        <button className="btn-primary btn-success min-w-44" onClick={onStart}>Starta quizet <ArrowIcon /></button>
          </div>
        </section>
      </Delay>

      <Delay index={2}>
        <section className="glass h-full p-6 sm:p-7" aria-labelledby="share-title">
          <p className="eyebrow">          Bjud in dina deltagare</p>
                    <h2 id="share-title" className="mt-2 text-2xl font-bold">Skanna för att gå med</h2>
          <div className="qr-frame mx-auto mt-6 flex aspect-square w-full max-w-[360px] items-center justify-center p-4">
            {qrUrl ? <JoinCode url={qrUrl} />
              : <p className="max-w-56 text-center text-sm font-semibold text-slate-700">Ange en nätverksadress nedan för att skapa QR-koden.</p>}
          </div>
          <label className="mt-6 block">
            <span className="label">Deltagarlänk</span>
            <input ref={linkInput} className="field text-sm" value={joinUrl} onChange={(event) => { setJoinUrl(event.target.value); setCopied(false); setCopyHint('') }} aria-label="Anslutningslänk för spelare" />
          </label>
          <p className="text-muted mt-2 text-xs">Dela den här länken med spelarna. Vid lokal värdning måste deras telefoner vara på samma nätverk.</p>
          <button className="btn-secondary mt-4 w-full" type="button" onClick={copyLink} disabled={!qrUrl} aria-live="polite">{copied ? 'Kopierad!' : 'Kopiera anslutningslänk'}</button>
          {copyHint && <p role="status" className="text-muted mt-2 text-xs">{copyHint}</p>}
        </section>
      </Delay>
    </div>
    <div className="mt-8 flex justify-center animate-in">
      <button className="btn-cancel" type="button" onClick={onCancel} disabled={cancelling}>
        {cancelling ? 'Avbryter quizet…' : 'Avbryt quiz'}
      </button>
    </div>
  </div>
}
