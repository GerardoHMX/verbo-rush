import type { Question } from '../core/questions'
import type { Round } from './types'

/** Partida de lista fija: un fallo vuelve a salir tres preguntas después, una sola vez. */
export function queueRound(questions: Question[], retry: (q: Question) => Question | null): Round {
  const queue = [...questions]
  const retried = new Set<string>()
  let at = 0
  return {
    seconds: null,
    total: () => queue.length,
    next: () => queue[at++] ?? null,
    report(q, ok) {
      const id = `${q.verb.id}:${q.form}`
      if (ok || retried.has(id)) return
      retried.add(id)
      const again = retry(q)
      if (again) queue.splice(Math.min(at + 2, queue.length), 0, again)
    },
  }
}
